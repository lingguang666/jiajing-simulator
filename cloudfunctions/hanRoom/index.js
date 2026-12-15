'use strict'
const cloud=require('wx-server-sdk'),crypto=require('crypto'),rules=require('./rules')
cloud.init({env:cloud.DYNAMIC_CURRENT_ENV})
const db=cloud.database(),rooms='hanRoomsV2',records='hanPairsV2'
const hash=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,32)
let prepared=false
async function prepare(){
 if(prepared)return
 for(const name of [rooms,records]){
  try{await db.collection(name).limit(1).get()}catch(e){
   try{await db.createCollection(name)}catch(err){await db.collection(name).limit(1).get()}
  }
 }
 prepared=true
}
const random=()=>crypto.randomInt(1,2147483647)
exports.main=async e=>{
 const openid=cloud.getWXContext().OPENID
 if(!openid||e.ver!==2)return {error:'请使用相同版本的微信小游戏'}
 const uid=hash(openid)
 await prepare()
 if(e.op==='create'){
  const id=String(crypto.randomInt(10000000,100000000))
  const r={host:uid,hostSide:e.side===1?1:0,guest:'',closed:false}
  rules.reset(r,random(),Date.now())
  await db.collection(rooms).add({data:{_id:id,expires:r.expires,body:JSON.stringify(r)}})
  return {id,side:r.hostSide,round:1,start:0}
 }
 if(typeof e.id!=='string'||!/^\d{8}$/.test(e.id))return {error:'房间号应为八位数字'}
 if(!['poll','ready','join','act','again','resign','leave'].includes(e.op))return {error:'无效操作'}
 try{
  return await db.runTransaction(async t=>{
   const ref=t.collection(rooms).doc(e.id),doc=(await ref.get()).data,now=Date.now()
   if(!doc||doc.expires<=now)return {error:'房间已过期'}
   const r=JSON.parse(doc.body)
   if(r.closed)return {error:'房间已关闭'}
   if(e.op==='join'&&!r.guest&&uid!==r.host){
    r.guest=uid;r.pair=hash([uid,r.host].sort().join(':'))
   }
   const seat=uid===r.host?0:uid===r.guest?1:-1
   if(seat<0)return {error:'房间已满或无权访问'}
   const before=r.result
   if(e.op==='join'||e.round===r.round)rules.update(r,seat,e,now,random())
   if(r.pair&&(!r.stats||(!before&&r.result))){
    const statsRef=t.collection(records).doc(r.pair)
    const found=await statsRef.get().catch(err=>{
     if(/not exist|not found|不存在|-502005/i.test(err.message))return {data:null}
     throw err
    })
    const stats=found.data?JSON.parse(found.data.body):{wins:[0,0],draws:0,best:[0,0]}
    if(!before&&r.result){
     const {winner,time,reason}=r.result
     if(winner==='draw')stats.draws++
     else{
      const winSeat=(winner==='han'?0:1)^r.hostSide
      const k=Number([r.host,r.guest][winSeat]!==[r.host,r.guest].sort()[0])
      stats.wins[k]++
      if(['长安失守','封狼居胥'].includes(reason))stats.best[k]=Math.min(stats.best[k]||Infinity,time)
     }
     await statsRef.set({data:{body:JSON.stringify(stats)}})
    }
    r.stats=stats
   }
   const side=seat^r.hostSide,k=Number(uid!==[r.host,r.guest].sort()[0])
   const stats=r.stats&&{win:r.stats.wins[k],loss:r.stats.wins[1-k],draw:r.stats.draws,best:r.stats.best[k]}
   const body=JSON.stringify(r)
   if(body!==doc.body)await ref.update({data:{body,expires:r.expires}})
   return {id:e.id,round:r.round,side,seat,joined:!!r.guest,ready:r.ready,again:r.again,
    start:r.start,wait:Math.max(0,r.start-now),pause:r.paused?Math.ceil((r.paused+30000-now)/1000):0,
    seq:r.seq[seat],accepted:r.accepted[seat],state:r.state?rules.masked(r.state,side):'',result:r.result,stats:stats||null}
  })
 }catch(err){if(/not exist|not found|不存在/i.test(err.message))return {error:'没有找到房间'};throw err}
}