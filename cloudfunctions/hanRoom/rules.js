'use strict'
const {makeGame}=require('./engine'),{pack,unpack}=require('./snapshot')
function allowed(side,a){
 if(!Array.isArray(a)||a.length!==3)return false
 const [k,v,z]=a
 if(typeof k!=='string'||!Number.isInteger(v)||!Number.isInteger(z)||z<0||z>2)return false
 const opts=side?{keep:[0,3,5,8,12],allow:[0],kill:[0]}:{tax:[20,40,60,80],hero:[0],post:[0],settle:[0],land:[0],recruit:[0],hu:[0,25,50,75,100],supply:[0,1,2,4],reserve:[0,100,200,400]}
 return k==='war'?v>=1&&v<=2000:k==='reform'?v>=1&&v<=(side?10:12):k==='days'?v>=1&&v<=(side?10:8):k==='loss'?[20,40,60,80,100].includes(v):k==='strategy'?v>=0&&v<=3:Object.prototype.hasOwnProperty.call(opts,k)&&opts[k].includes(v)
}
function act(game,i,[k,v,z]){
 const s=game.s
 if(k==='days'&&!game.busy(i))s.days[i]=v/2
 else if(k==='supply')s.resupply=v/2
 else if(k==='loss')s.lossPct[i]=v
 else if(k==='hu'&&!game.busy(i))s.huPct=v
 else if(k==='land'&&!game.price())return false
 else return game.command(i,k,k==='tax'?v/100:v,z)
 return true
}
function masked(state,i){
 const s=unpack(state).s,j=1-i
 for(const k of ['strategy','mission','layout','days','lossPct','lastBack'])s[k][j]=null
 s.log=s.log.filter(v=>v[2]<0||v[2]===i).slice(0,4)
 for(const k of i?['silver','tax','reserve','huPct','resupply','goods','healed','rested']:['keep','allow','bank','cd','pending','loot','burnUntil'])delete s[k]
 if(i)for(const c of s.civ){c.hp=1;c.carry=0;c.to=null}
 for(const v of [...s.x,...s.han,...(s.hero?[s.hero]:[])]){
  delete v.goal;delete v.divert;delete v.escape;delete v.gate
  if(v.i===j)for(const k of ['food','ration','cargo','wound','gap','backReason','raid','foraging','start','quota','lure'])delete v[k]
 }
 return pack({s})
}
function reset(r,seed,now){
 Object.assign(r,{seed,round:(r.round||0)+1,ready:[false,false],again:[null,null],seq:[0,0],accepted:[true,true],seen:[now,now],start:0,clock:0,paused:0,absent:-1,result:null,state:'',expires:now+3600000})
}
function update(r,seat,e,now,seed){
 if(e.round&&e.round!==r.round)return
 const i=seat^r.hostSide
 if(!r.start){
  if(e.op==='leave'){r.closed=true;return}
  if(e.op==='ready'&&r.guest)r.ready[seat]=true
  r.seen[seat]=now
  if(r.ready.every(Boolean)&&Math.min(...r.seen)>=now-6000){
   r.start=r.clock=now+3000;r.state=pack(makeGame(r.seed,3).snapshot())
  }
  return
 }
 if(r.result){
  if(e.op==='again'&&[0,1].includes(e.swap)){
   r.again[seat]=e.swap
   if(r.again[0]===r.again[1]){
    r.hostSide^=e.swap;reset(r,seed,now)
   }
  }
  return
 }
 const g=makeGame(r.seed,3);g.restore(unpack(r.state))
 const s=g.s
 let reason='',winner
 if(!r.paused&&now>r.start){
  const earliest=Math.min(...r.seen)+6000
  const end=Math.min(now,earliest)
  while(!s.over&&r.clock+50<=end){g.tick();r.clock+=50}
  if(s.over){reason=s.over==='draw'?'两城同陷':s.capital.hp<=0?'长安失守':s.mount.hp<=0?'封狼居胥':'守满十年';winner=s.over}
  else if(now>=earliest){r.paused=earliest;r.absent=r.seen.indexOf(Math.min(...r.seen))}
 }
 if(!winner&&r.paused&&now>=r.paused+30000){
  winner=Math.max(...r.seen)<now-6000?'draw':(r.absent^r.hostSide)?'han':'x'
  reason=winner==='draw'?'双方离线':'断线超时'
 }
 r.seen[seat]=now
 if(r.paused&&!winner&&Math.min(...r.seen)>now-6000){
  r.clock=now;r.paused=0;r.absent=-1
 }
 if(!winner&&e.op==='resign'){reason='主动认输';winner=i?'han':'x'}
 if(!winner&&e.op==='act'&&e.seq===r.seq[seat]+1){
  r.seq[seat]++
  r.accepted[seat]=!!(now>=r.start&&!r.paused&&allowed(i,e.a)&&act(g,i,e.a))
 }
 if(winner){
  s.over=winner;r.result={winner,reason,time:s.time}
 }
 r.state=pack(g.snapshot())
}
module.exports={update,reset,masked}