'use strict'
const {unpack}=require('./snapshot.js')
const env='cloud1-d3gpv0qhh76d48128'
let initialized=false
async function call(data){
 if(!wx.cloud)throw Error('当前微信不支持云开发')
 if(!initialized){wx.cloud.init({env});initialized=true}
 const response=await wx.cloud.callFunction({name:'hanRoom',data:{...data,ver:2}})
 return response.result
}
module.exports=function connect(request,onUpdate,onError){
 const room={id:request.id||'',side:request.side||0,round:0,start:0,seq:0,queue:[],stopped:false,status:'连接中',ready:[false,false],again:[null,null]}
 let timer,pending=false,failures=0,hidden=false,moves=[],stamp=0
 function schedule(ms){clearTimeout(timer);if(!room.stopped&&!hidden)timer=setTimeout(sync,ms)}
 async function sync(){
  if(pending||room.stopped||hidden)return
  pending=true
  const item=room.queue[0]
  const data=request||{op:'poll',id:room.id,round:room.round,...item}
  try{
   const res=await call(data)
   if(room.stopped)return
   if(res.error){room.stop();wx.removeStorageSync('hanLast');onError(res.error);return}
   if(request)wx.setStorageSync('hanLast',res.id)
   request=null;failures=0
   if(res.round!==room.round||res.result&&!room.result)room.queue.length=0
   else if(item)room.queue.shift()
   const rejected=item&&item.op==='act'&&!res.accepted
   Object.assign(room,res)
   room.status=res.pause?'断线暂停 '+res.pause+'秒':res.wait?'倒数 '+Math.ceil(res.wait/1000):rejected?'条件不足':res.start?'已同步':res.joined?'双方已入房':'等待好友加入'
   onUpdate(room,res.state?unpack(res.state):null)
   schedule(room.queue.length?50:room.result?2000:room.start?450:1200)
  }catch(e){
   console.warn('hanRoom',e);room.status='网络重连中'
   if(++failures>=4&&!room.start){room.stop();onError('连接失败，请检查微信云环境');return}
   schedule(Math.min(3500,failures*850))
  }finally{pending=false}
 }
 room.control=(op,swap)=>{if(!room.queue.length){room.queue.push(swap==null?{op}:{op,swap});if(!pending)schedule(0)}}
 room.send=a=>{
  if(!room.start||room.wait||room.pause||room.result||room.queue.length>=6||failures)return false
  room.queue.push({op:'act',a,seq:room.seq+room.queue.length+1})
  if(!pending)schedule(0);return true
 }
 room.hide=()=>{hidden=true;clearTimeout(timer)}
 room.resume=()=>{hidden=false;schedule(0)}
 room.stop=()=>{room.stopped=true;clearTimeout(timer)}
 room.leave=()=>{room.stop();wx.removeStorageSync('hanLast');if(room.id&&!room.result)call({op:'leave',id:room.id,round:room.round}).catch(()=>{})}
 const bodies=s=>[...s.han,...s.x,...s.sheep,...s.civ,...(s.hero?[s.hero]:[])]
 room.load=(game,data)=>{
  const old=new Map(bodies(game.s).map(v=>[v.id,v]))
  moves=[];stamp=Date.now()
  if(!data.s.over&&!room.pause&&game.s.tick)for(const v of bodies(data.s)){
   const p=old.get(v.id)
   if(p&&Math.hypot(v.x-p.x,v.y-p.y)<180)moves.push([v,p.x,p.y,v.x,v.y])
  }
  game.restore(data)
 }
 room.advance=()=>{
  const f=Math.min(1,Math.max(0,(Date.now()-stamp)/560))
  for(const [v,x,y,a,b] of moves){v.x=x+(a-x)*f;v.y=y+(b-y)*f}
 }
 sync();return room
}