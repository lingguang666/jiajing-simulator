'use strict'
const E=require('./engine.js')
const online=true
const connect=online?require('./room.js'):null
module.exports=function(ctx,canvas,landW,landH,dpr){
 let difficulty=1,friends=false,round=0
 let view='',side=0,game,room,buttons=[],tab=0,amount=75,teams=2,shape=0,paused=false,prev=0,acc=0,notice='',until=0,poster,report=false,rate=1
 let scale,w,height,top,base,rotated=false,virtualWidth=landW
 const ink='#233d34',paper='#f6e9ca',red='#913b25',gold='#eac77d'
 const names=['汉武帝','单于'],sides=['汉军','匈奴']
 function bg(x,y,b,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,b,h)}
 function txt(t,x,y,size=14,c=ink,width=w,bold=false){
  ctx.fillStyle=c;ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.font=(bold?'bold ':'')+size+'px sans-serif';ctx.fillText(String(t),x,y,width)
 }
 function button(x,y,b,h,label,fn,active=false,small=''){
  bg(x,y,b,h,active?red:'#dfc798');bg(x+1,y+1,b-2,h-2,active?red:'#fff6e2')
  txt(label,x+b/2,y+h/2-(small?7:0),14,active?'#fff4d7':ink,b-6,true)
  if(small)txt(small,x+b/2,y+h/2+10,11,active?paper:'#785e3c',b-5)
  buttons.push({x,y,b,h,fn})
 }
 function hint(t){notice=t;until=Date.now()+2500}
 // Keep the host game's original landscape dimensions and touch space.
 function resize(event){
  const info=wx.getSystemInfoSync()
  const a=event&&event.windowWidth||info.windowWidth||landW
  const b=event&&event.windowHeight||info.windowHeight||landH
  const portrait=!!view
  rotated=portrait&&a>b
  virtualWidth=a
  const pw=portrait?a:landW,ph=portrait?b:landH
  if(canvas.width!==Math.floor(pw*dpr))canvas.width=Math.floor(pw*dpr)
  if(canvas.height!==Math.floor(ph*dpr))canvas.height=Math.floor(ph*dpr)
  if(!portrait)return
  const W=Math.min(a,b),H=Math.max(a,b),safe=rotated?null:info.safeArea
  const safeTop=safe?Math.min(108,Math.max(50,safe.top+40)):Math.min(92,H*.105)
  const bottom=safe?Math.max(12,Math.min(54,H-safe.bottom+6)):Math.min(40,H*.045)
  scale=Math.min(W/360,(H-safeTop-bottom)/565)
  w=W/scale;height=H/scale;top=safeTop/scale;base=height-bottom/scale
 }
 if(wx.onWindowResize)wx.onWindowResize(resize)
 function switchView(portrait){
  buttons=[];resize()
  if(wx.setDeviceOrientation){
   try{wx.setDeviceOrientation({value:portrait?'portrait':'landscape',complete:()=>{resize();setTimeout(()=>resize(),250)}})}catch(e){resize()}
  }
 }
 function open(){const entering=!view;view='lobby';if(entering)switchView(true);room=null;game=null;report=false;prev=0;notice=''}
 function exit(){
  if(room){room.leave();room=null}
  open()
 }
 function confirmExit(){
  const current=room
  wx.showModal({title:room?'确认认输？':'退出对局？',content:room?'对手将获得本局胜利。':'当前进度将结束。',success:r=>{if(r.confirm&&current===room){if(room){if(!room.queue.length)room.control('resign');else hint('请等军令同步后再确认')}else exit()}}})
 }
 function start(seed,i){
  popup=null;notice='';buttons=[];game=E.makeGame(seed,room?3:i,room?4:[8,4,2][difficulty]);side=i;view='play';tab=0;amount=75;paused=false;prev=0;acc=0;poster=null;report=false;rate=1;teams=i?4:2;shape=0
 }
 function join(id){
  if(!/^\d{8}$/.test(id)){hint('请输入八位房间号');return}
  network({op:'join',id})
 }
 function network(req){
  view='room';notice=''
  round=0;friends=true
  room=connect(req,(r,data)=>{
   if(!data){game=null;view='room';return}
   if(!game||r.round!==round){round=r.round;start(data.s.seed,r.side)}
   r.load(game,data)
  },t=>{open();hint(t)})
 }
 function invite(args){
  const id=args&&args.query&&args.query.hanRoom
  if(id&&/^\d{8}$/.test(id)&&!room&&view!=='play'){
   wx.showModal({title:'汉武帝模拟器',content:'加入好友房间 '+id+'？',success:r=>{if(r.confirm&&!room){open();join(id)}}})
  }
 }
 if(online&&wx.onShow)wx.onShow(args=>{if(room)room.resume();else invite(args)})
 if(online&&wx.getLaunchOptionsSync)invite(wx.getLaunchOptionsSync())
 if(wx.onHide)wx.onHide(()=>{if(room)room.hide();else if(view==='play')paused=true})
 function lobby(){
  bg(0,0,w,height,ink)
  const x=w/2,y=(base+top)/2-248
  bg(x-168,y,336,496,paper);bg(x-168,y,336,4,gold)
  txt('汉 武 帝 模 拟 器',x,y+48,28,red,310,true)
  txt('十年之内，汉破狼居胥，匈奴守山或取长安',x,y+87,13)
  if(!online||!friends){
   txt('单 人 对 战  ·  选择阵营',x,y+125,15,ink,290,true)
   button(x-149,y+153,298,70,'汉武帝 · 大汉',()=>start(Date.now()>>>0,0),true,'开田征兵，十年内攻破狼居胥山')
   button(x-149,y+235,298,70,'单于 · 匈奴',()=>start(Date.now()>>>0,1),false,'养羊南下，攻破长安或守山十年')
   txt('对手难度',x,y+332,14)
   ;['简单','普通','困难'].forEach((v,i)=>button(x-149+i*101,y+349,96,40,v,()=>difficulty=i,difficulty===i))
   button(x-149,y+419,144,48,'好友对战',()=>friends=true,true)
   button(x+4,y+419,145,48,'返回嘉靖模拟器',()=>{buttons=[];view='';switchView(false)})
   return
  }
  for(let i=0;i<2;i++){
   const a=x-154+158*i
   button(a,y+120,150,82,'执掌'+sides[i],()=>network({op:'create',side:i}),true,'好友开房 · '+names[i])
   button(a,y+216,150,50,names[i]+' · 练习',()=>start(Date.now()>>>0,i))
  }
  button(x-154,y+284,308,46,'输入房间号',()=>wx.showModal({title:'加入好友房',editable:true,placeholderText:'输入八位数字',success:r=>{if(r.confirm)join((r.content||'').trim())}}))
  const last=wx.getStorageSync('hanLast')
  button(x-154,y+342,308,46,last?'重连 '+last:'对战说明',()=>last?join(last):wx.showModal({title:'好友对战',content:'选择阵营开房，邀请好友。好友加入后自动开战，双方分别经营、整军和出征。',showCancel:false}))
  button(x-154,y+420,308,46,'返回单机大厅',()=>friends=false)

 }
 function waiting(){
  const x=w/2,y=(top+base-360)/2
  txt('好友对战 · '+names[room.side||0],x,y+70,25,red)
  txt(room.id||'正在创建房间',x,y+129,34,ink)
  txt(room.status,x,y+174)
  if(room.id&&room.status==='等待好友加入')button(x-115,y+202,230,48,'邀请微信好友',()=>wx.shareAppMessage({title:'来汉武帝模拟器，执掌'+sides[1-room.side]+'与我对战',query:'hanRoom='+room.id}),true)
  if(room.joined){
   const me=room.seat,st=room.stats
   txt(room.ready[1-me]?'对方已准备':'对方未准备',x,y+202,14)
   button(x-115,y+227,230,43,room.ready[me]?'已准备 · 等待开战':'准备开战',()=>room.control('ready'),true)
   if(st)txt('好友战绩 '+st.win+'胜 '+st.loss+'负 '+st.draw+'平 · 最快攻城 '+(st.best?st.best.toFixed(1)+'秒':'暂无'),x,y+292,12)
  }
  button(x-90,y+312,180,38,'取消并返回',exit)
 }
 function apply(i,a){
  const [k,v,z]=a,s=game.s
  let ok=true
  if(k==='days')s.days[i]=v/2
  else if(k==='supply')s.resupply=v/2
  else if(k==='loss')s.lossPct[i]=v
  else if(k==='hu')s.huPct=v
  else if(k==='land'&&!game.price())ok=false
  else ok=game.command(i,k,k==='tax'?v/100:v,z)
  if(!ok&&i===side){
   const why={war:game.plan(i,v).err,land:game.price()?'开田需要 '+game.price()+' 两':'农田已满',reform:'请先结束交战或调整队数',recruit:game.roomForDraft()<1?'兵额已满':'没有符合兵额的空闲平民',hero:s.fallen?'霍去病已战死':s.hero?'已拜将':'拜将需要 400 两',post:s.posts.length>=E.P.postCount?'屯田已满':'设置屯田需要 '+E.P.post+' 两',kill:'请检查保种下限、兵额及留守部队'}
   hint(why[k]||'当前条件不足')
  }
 }
 function act(k,v=0,z=0){
  if(room){hint(room.send([k,v,z])?'已提交军令':'等待同步或开战');return}
  apply(side,[k,v,z])
 }
 let popup=null
 function select(title,items,current,label,choose){
  popup={title,items,current,label,choose}
 }
 function settings(){
  const items=room?['认输']: [paused?'继续':'暂停','倍速 · '+rate+'×','退出对局']
  select('对局设置',items,null,v=>v,v=>{
   if(v.startsWith('倍速'))select('游戏倍速',[1,2,4],rate,n=>n+' 倍',n=>rate=n)
   else if(v==='退出对局'||v==='认输')confirmExit()
   else paused=!paused
  })
 }
 function gear(){
  const x=23,y=top+12
  ctx.save();ctx.translate(x,y);ctx.fillStyle=gold
  for(let j=0;j<8;j++){ctx.rotate(Math.PI/4);ctx.fillRect(-2,-12,4,6)}
  for(const [radius,col] of [[9,gold],[4,ink]]){ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()}
  ctx.restore();buttons.push({x:1,y:y-21,b:44,h:42,fn:settings})
 }
 function dialog(){
  const q=popup,cols=q.items.length>3?2:1,rows=Math.ceil(q.items.length/cols)
  const width=308,left=(w-width)/2,h=111+rows*51,y=(base+top-h)/2
  buttons=[];bg(0,0,w,height,'rgba(10,23,20,.62)');bg(left,y,width,h,paper)
  bg(left,y,width,4,gold);txt(q.title,w/2,y+30,18,ink,width-28,true)
  const size=(width-24)/cols
  q.items.forEach((v,j)=>button(left+15+j%cols*size,y+54+Math.floor(j/cols)*51,size-6,45,q.label(v),()=>{popup=null;q.choose(v)},v===q.current))
  button(left+15,y+h-49,width-30,39,'返回',()=>popup=null)
  buttons.push({x:0,y:0,b:w,h:height,fn:(a,b)=>{if(a<left||a>left+width||b<y||b>y+h)popup=null}})
 }
 function play(t){
  if(!Number.isFinite(t))t=Date.now()
  let s=game.s
  if(room)room.advance()
  else if(!paused&&!popup){
   acc+=prev?Math.max(0,Math.min(150,t-prev))*rate:0
   while(acc>=50&&!s.over){game.tick();acc-=50}
  }
  prev=t
  if(s.over){popup=null;end();return}
  const bw=Math.min(440,w-16),x=(w-bw)/2
  const fy=top+27,left=x+6,b=bw-8
  const panel=Math.min(226,Math.max(198,(base-top)*.32))-36
  const oy=base-panel,mapBottom=oy-24,mh=mapBottom-fy,mw=Math.min(w-8,mh*900/640),mx=(w-mw)/2
  bg(0,0,w,height,ink)
  txt('第'+s.year+'年 · '+['春','夏','秋','冬'][s.season]+' '+Math.ceil(E.P.season-s.phase)+'秒   长安 '+Math.ceil(s.capital.hp)+'    狼居胥 '+Math.ceil(s.mount.hp),w/2+20,top+11,14,paper,w-55,true);gear()
  ctx.save()
  try{
   ctx.beginPath();ctx.rect(mx,fy,mw,mh);ctx.clip()
   ctx.translate(mx,fy);ctx.scale(mw/900,mh/640)
   E.draw(ctx,game,side,!paused,mh*900/(mw*640))
  }finally{ctx.restore()}
  const log=s.log.find(a=>a[2]===side||a[2]<0)
  txt(log?log[1]:'经营本土，整军出征',w/2,mapBottom+12,12,gold,w-16)
  bg(0,oy,w,height-oy,paper)
  const status=names[side]+'  '+(side?'羊 '+s.sheep.length:'银 '+Math.floor(s.silver)+' · 民 '+s.civ.length)+'  兵 '+Math.floor(game.total(side))+'/'+game.limit(side)
  txt(status,w/2,oy+13,14,ink,b,true)
  const ty=oy+27,tw=b/3
  ;['经营','军务','出征'].forEach((v,j)=>button(left+j*tw,ty,tw-3,36,v,()=>{tab=j},j===tab))
  const step=(panel-66)/2
  function cell(j,label,fn,sub,active=false){
   const cols=tab===2?3:4
   button(left+j%cols*b/cols,oy+66+Math.floor(j/cols)*step,b/cols-3,step-4,label,fn,active,sub)
  }
  function cycle(j,label,k,val,opts,suffix='',display){
   const format=n=>k==='days'?n/2+' 个月':k==='supply'?(n?'剩 '+n/2+' 月':'不送粮'):n+suffix
   cell(j,label,()=>select(label,opts,val,format,n=>act(k,n)),display||format(val))
  }
  const i=side,n=Math.floor(game.total(i)*amount/100+1e-7),plan=game.plan(i,n)
  if(tab===0){
   if(!i){
    cell(0,'开垦农田',()=>act('land'),game.price()?game.price()+' 两':'已开满')
    cell(1,'招民',()=>act('settle'),E.P.settle+' 两')
    cell(2,'随机征兵',()=>act('recruit'),'可征 '+game.candidates().length+' 人')
    cell(3,'设置屯田',()=>act('post'),s.posts.length+'/'+E.P.postCount+' · '+E.P.post+' 两')
    cycle(4,'税率','tax',Math.round(100*s.tax),[20,40,60,80],'%')
    cycle(5,'留银','reserve',s.reserve,[0,100,200,400],' 两')
    cell(6,'拜将',()=>act('hero'),s.hero?(s.hero.mode==='home'?'霍去病在营':'霍去病出征中'):s.fallen?'已战死':'霍去病 400 两')
    cycle(7,'霍去病领兵','hu',s.huPct==null?45:s.huPct,[0,25,50,75,100],'%')
   }else{
    cell(0,'杀羊增兵',()=>act('kill'),'每羊最多 '+E.P.kill+' 兵')
    cycle(1,'保种下限','keep',s.keep,[0,3,5,8,12],' 羊')
    cell(2,'坚壁清野',()=>select('坚壁清野',[true,false],s.allow,v=>v?'授权':'不授权',v=>{if(v!==game.s.allow)act('allow')}),s.allow?'已授权':'未授权')
    cell(3,'归营余资',()=>tab=2,Math.floor(s.bank)+' / '+E.P.loot)
    txt('每羊 +'+E.P.perSheep+' 兵额 · 秋季南下提速',w/2,oy+66+step*1.46,13,ink,b)
   }
  }else if(tab===1){
   const list=game.layout(i,teams,shape)
   const kinds=['平均','正态','集中']
   const half=b/3
   button(left,oy+66,half-3,step-4,'队伍数量',()=>select('队伍数量',Array.from({length:game.cap(i)},(_,j)=>j+1),teams,n=>n+' 队',n=>teams=n),false,teams+' 队')
   button(left+half,oy+66,half-3,step-4,'分布方式',()=>select('分布方式',[0,1,2],shape,n=>kinds[n],n=>shape=n),false,kinds[shape])
   button(left+2*half,oy+66,half-3,step-4,'确认整编',()=>act('reform',teams,shape),true,list.length?'每队最多200':'请调整队数')
   txt(list.length?'预分配  '+list.map(Math.round).join(' / '):'请调整队数',w/2,oy+66+step*1.24,13,ink,b)
   txt('实有 '+game.all(i).length+' 队 · 境外 '+game.pool(i,true).length+' 队',w/2,oy+66+step*1.67,12,red,b)
  }else{
   cell(0,'出动 '+amount+'%',()=>select('出动兵力',[25,50,75,100],amount,v=>v+'% · '+Math.floor(game.total(i)*v/100)+' 兵',v=>amount=v),n+' 兵')
   cell(1,'战略目标',()=>select('战略目标',[0,1,2,3],s.strategy[i],v=>E.strategies[i][v],v=>act('strategy',v)),E.strategies[i][s.strategy[i]])
   cycle(2,'口粮','days',Math.round(s.days[i]*2),Array.from({length:i?10:8},(_,j)=>j+1),'',s.days[i]+' 个月')
   cycle(3,'战损撤回','loss',s.lossPct[i],[20,40,60,80,100],'%')
   if(!i)cycle(4,'送粮线','supply',s.resupply*2,[0,1,2,4],'',s.resupply?'剩 '+s.resupply+' 月':'不送粮')
   else cell(4,'军粮',()=>tab=0,'接触羊群补足')
   cell(5,'开启战争',()=>plan.err?hint(plan.err):act('war',n),game.busy(i)?'将领指挥中':plan.cost+' 两',true)
   bg(0,mapBottom,w,24,ink);txt(game.busy(i)?'出征中 · 境外 '+game.pool(i,true).length+' 队':plan.err||'出征 '+plan.k+' 队'+(plan.hu?' · 霍去病 '+plan.hu+' 兵':'')+(s.lastBack[i]?' · '+s.lastBack[i]:''),w/2,mapBottom+12,12,gold,w-16)
  }
  if(room&&room.status!=='已同步'){bg(0,mapBottom,w,24,ink);txt(room.id+' · '+room.status,w/2,mapBottom+12,12,gold,w-16)}
  if(popup)dialog()
 }
 function end(){
  const s=game.s

  const special=room&&room.result&&['主动认输','断线超时','双方离线'].includes(room.result.reason)
  if(!poster&&!special){poster=wx.createImage();poster.src='images/han'+(s.mount.hp<=0?1:s.capital.hp<=0?2:0)+'.png'}
  bg(0,0,w,height,ink)
  const x=w/2,h=Math.min(base-top-106,w*1.8)
  if(special)txt(room.result.reason,x,top+62,22,paper)
  if(poster&&poster.width)ctx.drawImage(poster,x-h/4,top,h/2,h)
  if(report){
   bg(x-158,top+90,316,220,paper)
   txt('本局战报',x,top+123,21,red)
   ;['长安 '+Math.ceil(s.capital.hp)+' · 狼居胥 '+Math.ceil(s.mount.hp),'出塞 '+s.wars[0]+' 次 · 南下 '+s.wars[1]+' 次','夺羊 '+s.taken+' · 掠民 '+s.raided,'汉军 '+Math.floor(game.total(0))+' · 匈奴 '+Math.floor(game.total(1))].forEach((t,j)=>txt(t,x,top+166+j*30,15))
  }
  txt(s.over==='draw'?'两城同陷 · 平局':(s.over==='han')===(side===0)?'大获全胜':'兵败而归',x,top+h+24,20,gold)
  if(room){
   const stats=room.stats,me=room.seat,their=room.again[1-me]
   bg(x-165,top+h-119,330,119,ink)
   txt(stats.win+' 胜 '+stats.loss+' 负 '+stats.draw+' 平 · 最快攻城 '+(stats.best?stats.best.toFixed(1)+'秒':'暂无'),x,top+h-98,14,paper)
   txt(their==null?'双方选择一致后进入准备':'对方选择 '+(their?'交换阵营':'原阵营再战'),x,top+h-72,13,gold)
   ;['原阵营再战','交换阵营'].forEach((v,j)=>button(x-151+j*156,top+h-53,146,43,v,()=>room.control('again',j),room.again[me]===j))
  }
  button(x-151,top+h+50,146,44,report?'关闭战报':'查看战报',()=>report=!report)
  button(x+5,top+h+50,146,44,'返回大厅',()=>{if(room)room.leave();open()},true)
 }
 return {active:()=>!!view,open,tap(x,y){
  if(rotated){const original=x;x=y;y=virtualWidth-original}
  const b=buttons.find(r=>x/scale>=r.x&&x/scale<=r.x+r.b&&y/scale>=r.y&&y/scale<=r.y+r.h)
  if(b){buttons=[];b.fn(x/scale,y/scale)}
 },frame(t){
  buttons=[];const z=dpr*scale;if(rotated)ctx.setTransform(0,z,-z,0,virtualWidth*dpr,0);else ctx.setTransform(z,0,0,z,0,0);bg(0,0,w,height,paper)
  if(view==='lobby')lobby();else if(view==='room')waiting();else play(t)
  if(room&&view==='play'&&!game.s.over&&(room.wait||room.pause||room.status==='网络重连中')){
   bg(w/2-137,height*.35,274,50,ink);txt(room.status,w/2,height*.35+25,19,gold)
  }
  if(!popup&&until>Date.now()){bg(45,top,w-48,26,red);txt(notice,w/2+21,top+13,13,paper,w-56)}
 }}
}
