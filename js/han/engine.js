
'use strict';
// 逻辑场地和时间不随屏幕、刷新率变化
const W=900,H=640,WALL=300,STEP=1/20;
const schema=[["开局与上限","silver","国库",300,0.0,100000.0,1.0],["开局与上限","capital","长安城防",1000,1.0,100000.0,1.0],["开局与上限","mount","狼居胥城防",2000,1.0,100000.0,1.0],["开局与上限","years","对局年数",10,1.0,100.0,1.0],["开局与上限","season","每季秒数",24,4.0,240.0,1.0],["开局与上限","seed","固定种子（0随机）",0,0.0,4294967295.0,1.0],["开局与上限","people","平民人数",10,0.0,90.0,1.0],["开局与上限","value","初始身价",10,1.0,100000.0,1.0],["开局与上限","sheep","羊群数量",8,0.0,200.0,1.0],["开局与上限","han","汉军每队兵力",30,1.0,100000.0,1.0],["开局与上限","x","匈奴每队兵力",26,1.0,100000.0,1.0],["开局与上限","families","每田人口上限",6,1.0,30.0,1.0],["开局与上限","farmCap","每田兵额",100,1.0,100000.0,1.0],["开局与上限","baseX","匈奴基础兵额",80,4.0,100000.0,1.0],["开局与上限","sheepCap","羊群上限",40,1.0,200.0,1.0],["开局与上限","hanBalls","汉军球数上限",12,2.0,40.0,1.0],["开局与上限","xBalls","匈奴球数上限",10,4.0,40.0,1.0],["开局与上限","postCount","屯田上限",2,1.0,3.0,1.0],["清零救济","aidC","补发平民（0关闭）",3,0.0,90.0,1.0],["清零救济","aidV","救济平民身价",36,1.0,100000.0,1.0],["清零救济","aidS","补发羊群（0关闭）",4,0.0,200.0,1.0],["清零救济","aidX","匈奴全灭重聚兵力",48,0.0,100000.0,1.0],["清零救济","cdC","平民冷却（年）",1,0.0,20.0,0.05],["清零救济","cdS","羊群冷却（年）",1,0.0,20.0,0.05],["农田与人口","p4","第四田价格",200,1.0,100000.0,1.0],["农田与人口","p5","第五田价格",400,1.0,100000.0,1.0],["农田与人口","p6","第六田价格",800,1.0,100000.0,1.0],["农田与人口","settle","招民费用",60,0.0,100000.0,1.0],["农田与人口","settled","招民身价",36,1.0,100000.0,1.0],["农田与人口","spring","春季秒产",1.5,0.0,100.0,0.001],["农田与人口","summer","夏季秒产",0.6,0.0,100.0,0.001],["农田与人口","fall","秋季秒产",2,0.0,100000.0,0.1],["农田与人口","winter","冬季秒产",0.3,0.0,100.0,0.001],["农田与人口","rich","身价上限",100,1.0,100000.0,1.0],["农田与人口","birth","生育门槛",75,1.0,100000.0,1.0],["农田与人口","parent","生育扣款",35,0.0,100000.0,1.0],["农田与人口","baby","新生身价",28,1.0,100000.0,1.0],["农田与人口","flee","平民逃跑速度",37,0.0,100000.0,1.0],["农田与人口","farm","归田速度",62,0.0,100000.0,1.0],["农田与人口","walk","田内速度",14,0.0,100000.0,1.0],["农田与人口","free","田外速度",32,0.0,100000.0,1.0],["羊群与秋收","breed","春季产仔概率",0.99,0.0,1.0,0.001],["羊群与秋收","overflow","满羊每仔增兵",5,0.0,100000.0,1.0],["羊群与秋收","growth","每羊每秒增兵",0.05,0.0,10.0,0.001],["羊群与秋收","kill","杀羊增兵",12,1.0,100000.0,1.0],["羊群与秋收","burn","清野每羊增兵",8,0.0,100000.0,1.0],["羊群与秋收","flock","每聚落目标羊数",10,1.0,50.0,1.0],["羊群与秋收","run","羊逃跑速度",38,0.0,100000.0,1.0],["羊群与秋收","graze","羊游走速度",24,0.0,100000.0,1.0],["羊群与秋收","autumn","秋季每羊增兵",2,0.0,100000.0,1.0],["羊群与秋收","autumnMax","秋季增兵上限",60,0.0,100000.0,1.0],["羊群与秋收","split","秋季分队最低兵数",40,2.0,100000.0,1.0],["羊群与秋收","loot","战利品换羊单价",18,1.0,100000.0,1.0],["羊群与秋收","bonus","归营奖励比例",0.15,0.0,100.0,0.001],["羊群与秋收","bonusMax","归营增兵上限",12,0.0,100000.0,1.0],["战斗与将领","combat","野战秒伤系数",0.35,0.0,100.0,0.001],["战斗与将领","siege","攻城秒伤系数",0.15,0.0,100.0,0.001],["战斗与将领","power","非秋南下攻击倍率",0.9,0.0,100.0,0.001],["战斗与将领","heroPrice","霍去病召唤费",400,0.0,100000.0,1.0],["战斗与将领","heroCap","霍去病统兵上限",200,1.0,100000.0,1.0],["战斗与将领","normal","正态集中程度",4,1.0,10.0,0.1],["战斗与将领","focus","集中分布权重",1.5,0.1,20.0,0.001],["战斗与将领","guard","协防目标兵力比（至少1倍）",1.3,0.0,100.0,0.001],["战斗与将领","danger","城防告急线",260,0.0,100000.0,1.0],["屯田与恢复","post","屯田费用",200,0.0,100000.0,1.0],["屯田与恢复","reduction","驻军减伤比例",0.4,0.0,0.99,0.001],["屯田与恢复","defTime","离田保护秒数",6,0.05,300.0,0.05],["屯田与恢复","recovery","屯田补满秒数",2,0.05,120.0,0.05],["屯田与恢复","wound","战损转伤兵比例",0.4,0.0,1.0,0.001],["屯田与恢复","heal","每秒伤兵恢复比例",0.02,0.0,1.0,0.001],["屯田与恢复","restCost","屯田每兵费用",1,0.01,100.0,0.01],["速度与疾退","hanSpeed","汉军速度",70,1.0,100000.0,1.0],["速度与疾退","heroSpeed","霍去病速度",84,1.0,100000.0,1.0],["速度与疾退","ret","匈奴回程速度",79,1.0,100000.0,1.0],["速度与疾退","south1","春季南下速度",54,1.0,100000.0,1.0],["速度与疾退","south2","夏季南下速度",62,1.0,100000.0,1.0],["速度与疾退","south3","秋季南下速度",94,1.0,100000.0,1.0],["速度与疾退","south4","冬季南下速度",58,1.0,100000.0,1.0],["速度与疾退","north1","春季草原速度",91,1.0,100000.0,1.0],["速度与疾退","north2","夏季草原速度",106,1.0,100000.0,1.0],["速度与疾退","north3","秋季草原速度",128,1.0,100000.0,1.0],["速度与疾退","north4","冬季草原速度",96,1.0,100000.0,1.0],["速度与疾退","sprintLoss","疾退损失比例",0.12,0.0,0.99,0.001],["速度与疾退","sprintSpeed","疾退速度",135,1.0,100000.0,1.0],["速度与疾退","sprintDist","疾退距离",120,1.0,100000.0,1.0],["速度与疾退","sprintNear","疾退触发距离",30,0.0,100000.0,1.0],["速度与疾退","sprintMin","疾退最低兵力",2,1.0,100000.0,1.0],["开局与上限","perSheep","每羊兵额",10,0,1000,1],["补给与劫掠","monthsX","匈奴携粮月数（汉军八成）",5,1,30,1],["补给与劫掠","home","本土汉军每兵秒耗",0.008,0.0,100.0,0.001],["补给与劫掠","monthX","匈奴每兵月耗（汉军1.5倍）",1,0.001,100.0,0.001],["补给与劫掠","winterCost","冬季消耗倍数",2,0.1,10.0,0.1],["补给与劫掠","hunger","断粮秒损比例",0.1,0.0,1.0,0.001],["补给与劫掠","noSheep","无羊秒损比例",0.05,0.0,1.0,0.001],["补给与劫掠","trips","常规运粮人数",5,1.0,100.0,1.0],["补给与劫掠","rush","紧急运粮人数",10,1.0,100.0,1.0],["补给与劫掠","carry","每人运粮上限",50,1.0,100000.0,1.0],["补给与劫掠","deliver","运粮速度",128,1.0,100000.0,1.0],["补给与劫掠","supplyMonths","余粮送粮线（月）",1,0.0,100.0,0.001],["补给与劫掠","urgent","紧急每兵余粮线",0.08,0.0,100.0,0.001],["补给与劫掠","reserveTime","返程预留秒数",1,0.0,30.0,0.1],["补给与劫掠","mutton","羊身价与补粮",30,1.0,100000.0,1.0],["补给与劫掠","base","劫掠基础秒数",0.3,0.0,100.0,0.001],["补给与劫掠","capture","劫掠耗时系数",0.6,0.0,100.0,0.001],["补给与劫掠","minTime","最短劫掠秒数",0.5,0.05,60.0,0.05],["补给与劫掠","maxTime","最长劫掠秒数",5,0.05,120.0,0.05],["汉军AI","dangerH","紧急征兵线",150,0.0,100000.0,1.0],["汉军AI","settleMin","招民人口线",10,0.0,100000.0,1.0],["汉军AI","settleCash","招民银两线",120,0.0,100000.0,1.0],["汉军AI","taxLow","低人口税率",0.4,0.0,1.0,0.001],["汉军AI","taxHigh","高人口税率",0.6,0.0,1.0,0.001],["汉军AI","taxLine","高税人口线",12,0.0,100000.0,1.0],["汉军AI","landCash","开田留银",90,0.0,100000.0,1.0],["汉军AI","draft","紧急征兵次数",3,1.0,30.0,1.0],["汉军AI","draftMin","紧急征兵留民",6,0.0,100000.0,1.0],["汉军AI","draftSafe","常规征兵留民",10,0.0,100000.0,1.0],["汉军AI","heroCash","拜将国库线",1460,0.0,100000.0,1.0],["汉军AI","heroArmy","拜将兵力线",260,0.0,100000.0,1.0],["汉军AI","postCash","屯田国库线",500,0.0,100000.0,1.0],["汉军AI","heroPct","霍去病带兵百分数",65,0.0,100.0,1.0],["汉军AI","warH","汉军出征兵力线",180,0.0,100000.0,1.0],["汉军AI","waitH","北伐间隔秒数",32,1.0,100000.0,1.0],["汉军AI","warMin","北伐最少派兵",120,1.0,100000.0,1.0],["汉军AI","safeH","北伐预留国库",60,0.0,100000.0,1.0],["汉军AI","press","受袭出兵比例",0.52,0.01,1.0,0.001],["汉军AI","finish","决胜出兵比例",0.95,0.01,1.0,0.001],["汉军AI","normalH","常规出兵比例",0.8,0.01,1.0,0.001],["汉军AI","groupH","目标队规模",100,1.0,100000.0,1.0],["匈奴AI","keep","AI保羊数",4,0.0,100000.0,1.0],["匈奴AI","killX","杀羊兵力线",170,0.0,100000.0,1.0],["匈奴AI","killMin","杀羊羊群线",19,0.0,100000.0,1.0],["匈奴AI","firstX","首次南下秒数",12,0.0,100000.0,1.0],["匈奴AI","waitX","南下间隔秒数",22,1.0,100000.0,1.0],["匈奴AI","fallX","秋季出兵门槛",20,0.0,100000.0,1.0],["匈奴AI","normalX","日常出兵门槛",45,0.0,100000.0,1.0],["匈奴AI","snowX","冬季出兵门槛",120,0.0,100000.0,1.0],["匈奴AI","guardX","受袭出兵门槛",150,0.0,100000.0,1.0],["匈奴AI","weak","汉军空虚判断比",0.65,0.0,100.0,0.001],["匈奴AI","strong","汉军强势判断比",1.25,0.0,100.0,0.001],["匈奴AI","invade1","受袭且敌弱出兵比例",0.48,0.01,1.0,0.001],["匈奴AI","invade2","受袭常规出兵比例",0.3,0.01,1.0,0.001],["匈奴AI","invade3","秋季出兵比例",0.78,0.01,1.0,0.001],["匈奴AI","invade4","敌弱出兵比例",0.8,0.01,1.0,0.001],["匈奴AI","invade5","敌强出兵比例",0.88,0.01,1.0,0.001],["匈奴AI","invade6","首年出兵比例",0.38,0.01,1.0,0.001],["匈奴AI","invade7","日常出兵比例",0.68,0.01,1.0,0.001],["匈奴AI","groupX","目标队规模",260,1.0,100000.0,1.0],["国策与行动","raidCD","绕后冷却秒数",16,0.0,100000.0,1.0],["国策与行动","lureCD","佯退冷却秒数",30,0.0,100000.0,1.0],["国策与行动","lure","佯退持续秒数",12,0.0,100000.0,1.0],["国策与行动","lureDist","佯退吸引范围",180,0.0,100000.0,1.0],["国策与行动","heroSight","霍去病接敌范围",80,0.0,100000.0,1.0],["国策与行动","sight","普通接敌范围",120,0.0,100000.0,1.0],["国策与行动","avoid","双方防守避敌距离",105,0.0,100000.0,1.0],["国策与行动","flank","绕后避敌距离",78,0.0,100000.0,1.0],["国策与行动","flankSpeed","绕后侧移系数",0.72,0.0,100.0,0.001],["国策与行动","prepare","集结等粮秒数",18,0.0,100000.0,1.0],["国策与行动","targetBias","主力目标距离权重",0.15,0.0,100.0,0.001],["国策与行动","groupLimit","聚落容纳数",16,1.0,200.0,1.0],["国策与行动","lambFlee","羊群警戒范围",100,0.0,100000.0,1.0],["国策与行动","civFlee","平民警戒范围",95,0.0,100000.0,1.0],["国策与行动","burnDist","清野触发距离",80,0.0,100000.0,1.0],["国策与行动","burnArmy","清野触发兵力",80,0.0,100000.0,1.0],["国策与行动","cargoMax","战利品容量倍数",2,1.0,20.0,0.1],["国策与行动","orders","将领决策间隔（秒）",0.25,0.05,5.0,0.05],["国策与行动","easy","简单AI决策秒数",4,1.0,60.0,1.0],["国策与行动","standard","普通AI决策秒数",2,1.0,60.0,1.0],["国策与行动","hard","困难AI决策秒数",1,1.0,60.0,1.0],["进阶规则","spawnTime","春季产仔时点占比",0.3333,0.01,0.99,0.0001],["进阶规则","draftRate","征兵身价转化倍率",1,0.01,10.0,0.01],["进阶规则","taxBase","默认税率百分数",40,0.0,100.0,1.0],["进阶规则","fields","初始农田数",2,1.0,6.0,1.0],["进阶规则","fieldLimit","农田上限",6,3.0,9.0,1.0],["进阶规则","extraCost","第七田起价格倍数",2,1.0,10.0,0.1],["进阶规则","garrison","屯田半径",61,32.0,120.0,1.0],["进阶规则","orbit","驻军环绕半径",42,1.0,105.0,1.0],["进阶规则","delay","断粮前夺羊秒数",6,0.0,100000.0,1.0],["进阶规则","foodRetreat","战利品撤退容量比例",0.5,0.01,1.0,0.001],["进阶规则","sheepMin","分散牧群数量线",6,0.0,100000.0,1.0],["进阶规则","clearLimit","清野聚落半径",70,0.0,100000.0,1.0],["进阶规则","minForce","单队消亡兵力线",1,0.01,50.0,0.01],["进阶规则","reportCD","军报最短间隔秒数",4,0.0,100000.0,1.0],["进阶规则","defenseRatio","汉军受袭判定比例",0.4,0.0,100.0,0.001],["进阶规则","finishLine","决胜攻城血量线",350,0.0,100000.0,1.0],["进阶规则","supplyReserve","预留兵额",15,0.0,100000.0,1.0],["进阶规则","campGap","AI屯田缺额线",15,0.0,100000.0,1.0],["进阶规则","plantMin","AI每田开田人口线",4,0.0,100000.0,1.0],["进阶规则","counterCap","受袭杀羊兵力上限",310,0.0,100000.0,1.0],["进阶规则","counterMin","受袭保羊线",5,0.0,100000.0,1.0],["进阶规则","counterSpare","强敌保羊线",6,0.0,100000.0,1.0],["守备与掠夺","campCap","每处屯田兵力容量",200,1,200,1],["守备与掠夺","reliefSpeed","救民移速倍率",1.4,1,4,0.05],["守备与掠夺","raidShare","劫掠身价转兵比例",0.3,0,1,0.01],["守备与掠夺","burnCount","单次清野最多羊数",2,0,30,1],["守备与掠夺","burnCD","清野冷却秒数",12,1,300,1],["守备与掠夺","rally","全军覆没后重聚秒数",8,0,120,1],["守备与掠夺","rallyYears","重聚冷却年数",1,0.1,10,0.1],["守备与掠夺","heroBoost","霍去病满编野战加成",0.6,0,3,0.05],["守备与掠夺","avoidTime","夺羊受阻避让秒数",3,0.5,30,0.5],["守备与掠夺","aidTime","救民加速持续秒数",2,0,20,0.5],["农田与人口","farmYield","每新增农田全境增产比例",0.05,0,1,0.01],["屯田、城防与远征","teamCap","屯田单队上限",100,1,100,1],["屯田、城防与远征","twin","首年双胎概率",0,0,1,0.01],["屯田、城防与远征","twinStep","双胎每年增加",0.05,0,1,0.01],["屯田、城防与远征","twinMax","双胎概率上限",0.45,0,1,0.01],["屯田、城防与远征","cityBase","满城防每损一点增兵",0.05,0,2,0.01],["屯田、城防与远征","cityExtra","城防耗尽时额外比例",0.2,0,2,0.01],["屯田、城防与远征","duration","境外每秒额外耗粮比例",0.02,0,1,0.001],["屯田、城防与远征","durationMax","境外耗粮倍率上限",3,1,10,0.1]];
const defaults=schema.reduce((out,row)=>{out[row[1]]=row[3];return out},{}),storeKey='hanwu-user-2e7c4ae9-v2';
function validate(p){
 for(const [,k,title,,min,max,step] of schema)if(!Number.isFinite(p[k])||p[k]<min||p[k]>max||step===1&&!Number.isInteger(p[k]))return title+' 范围 '+min+' ~ '+max+(step===1?'，请填整数':'');
 if(p.people>p.fields*p.families||p.sheep>p.sheepCap)return '初始人口或羊群超出容量';
 if(Math.max(p.han,p.x,p.heroCap,p.teamCap)>200)return '单球上限 200 兵';if(p.han*2>p.farmCap*p.fields||p.x*4>p.baseX+p.perSheep*p.sheep)return '初始兵力超过兵额';
 if(p.twin>p.twinMax)return "首年双胎率超过上限";
 if(p.fields>p.fieldLimit)return '初始农田数超过上限';
 if(p.orbit+14>p.garrison)return '屯田半径须比环绕半径至少大 14';
 if(p.seed&&!Number.isInteger(p.seed))return '开局编号需为整数';
 if(p.minTime>p.maxTime)return '最短耗时不能超过最长耗时';
 if(p.parent>p.birth||p.birth>p.rich||Math.max(p.value,p.settled,p.baby,p.aidV)>p.rich)return '生育扣款、门槛或身价超出上限';
 return ''
}
const P={...defaults};
function readConfig(src){const obj=JSON.parse(src),p={...defaults};if(!obj||!Object.keys(defaults).some(k=>Object.hasOwn(obj,k)))throw Error('未识别到参数');for(const k of Object.keys(p))if(Object.hasOwn(obj,k))p[k]=obj[k];const err=validate(p);if(err)throw Error(err);return p}

const pct=x=>+(x*100).toFixed(2)+'%',cooldown=(s,i)=>Math.max(0,s.aidAt[i]+(i?P.cdS:P.cdC)*4*P.season-s.time);
const K={mount:P.mount,capital:P.capital,maxFam:P.families,postRadius:P.garrison,orbit:P.orbit};
const raidPower=v=>v.i===1&&v.away&&v.y>=WALL&&[0,1,3].includes(v.launchSeason)?P.power:1;
const guardActive=(h,s)=>!h.i&&!h.hero&&!h.away&&h.mode==='home'&&h.y>=WALL&&h.guardUntil>s.tick;
const cover=v=>Math.min(1,(v.shelter||0)/Math.max(1,v.hp));
const fieldPower=h=>h.hero?1+P.heroBoost*Math.min(1,h.hp/P.heroCap):1;
const guardLabel=(h,s)=>guardActive(h,s)?'守 · 减伤'+pct(P.reduction*cover(h))+''+(h.inCamp?'':' · 余'+((h.guardUntil-s.tick)*STEP).toFixed(1)+'秒'):'';
const arrived=h=>!!h.post&&h.mode==='home'&&dist(h,h.post)<=K.postRadius-h.r+.001;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),TAU=Math.PI*2;
const sumHP=list=>list.reduce((s,u)=>s+u.hp,0);
const nearest=(a,u,fn)=>{let best=null,d=Infinity;for(const item of a){if(fn&&!fn(item))continue;let dd=dist(item,u);if(dd<d){best=item;d=dd}}return best};
const contact=(u,v,extra=0)=>dist(u,v)<u.r+v.r+extra;
function seedRandom(n){const f=()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296};f.state=()=>n;f.restore=x=>{n=x};return f}
function bounds(u,low=0,high=H){
  if(u.x<u.r||u.x>W-u.r)u.a=Math.PI-u.a;
  if(u.y<low+u.r||u.y>high-u.r)u.a=-u.a;
  u.x=clamp(u.x,u.r,W-u.r);u.y=clamp(u.y,low+u.r,high-u.r)
}
function go(u,v,len){
 const dx=v.x-u.x,dy=v.y-u.y,d=Math.hypot(dx,dy);
 if(d<1e-7)return 0;
 const step=Math.min(len,d);u.a=Math.atan2(dy,dx);u.x+=dx/d*step;u.y+=dy/d*step;return step
}
function drift(u,len){u.x+=Math.cos(u.a)*len;u.y+=Math.sin(u.a)*len}
function seasonText(s){return ['羊群静止产仔，留兵守田防劫。','羊群恢复游走，匈奴加紧南下。','平民归田，匈奴按羊群增兵南下。','羊群集结，境外耗粮翻倍。'][s]}
const strategies=[
 ['将领自主','直取狼居胥','夺取羊群','消耗匈奴主力'],
 ['将领自主','直取长安','劫掠人口','消耗汉军主力']
];
const directives=['将领根据战况选择目标。','直奔敌城，沿途不停留抢掠。','分队寻找目标，不攻城。目标耗尽后撤回。','优先迎击敌境兵力较强的部队，无守军后撤回。'];
const twinRate=year=>Math.min(P.twinMax,P.twin+(year-1)*P.twinStep);
const monthSeconds=()=>P.season/3,monthRate=i=>P.monthX*(i?1:1.5),maxDays=i=>P.monthsX*(i?1:.8);
const maxFood=i=>monthRate(i)*maxDays(i),pack=(s,i)=>Math.min(maxFood(i),s.days[i]*monthRate(i));
const foodFactor=(v,s)=>v.away?Math.min(P.durationMax,1+P.duration*Math.max(0,s.time-(v.enter??s.time))):1;
function foodLife(v,s){
 const budget=v.food/((monthRate(v.i)/monthSeconds())*v.hp*(s.season===3?P.winterCost:1)),m=foodFactor(v,s);
 if(!P.duration||m>=P.durationMax)return budget/m;
 const ramp=(P.durationMax-m)/P.duration,used=ramp*(m+P.durationMax)/2;
 return budget>used?ramp+(budget-used)/P.durationMax:2*budget/(m+Math.sqrt(m*m+2*P.duration*budget))
}
const farmFactor=n=>1+Math.max(0,n-P.fields)*P.farmYield;
function makeGame(seed=Date.now(),mode=0,level=4){
 const rng=seedRandom(seed),rr=(a,b)=>a+rng()*(b-a),pick=a=>a[Math.floor(rng()*a.length)];
 let id=0;
 const s={seed,time:0,tick:0,season:0,year:1,phase:0,taken:0,silver:P.silver,
   capital:{x:450,y:554,r:53,hp:K.capital,max:K.capital},mount:{x:450,y:73,r:51,hp:K.mount,max:K.mount},
   civ:[],han:[],x:[],sheep:[],farms:[],posts:[],hero:null,fallen:false,over:null,
   escapes:0,escapeCost:0,reward:0,returns:0,log:[],tax:P.taxBase/100,reserve:0,keep:3,allow:false,goods:0,loot:0,bank:0,starve:[0,0],wars:[0,0],cd:[0,0],summon:null,mode,level};
 function body(x,y,r,hp){return {id:++id,x,y,r,hp,a:rr(0,TAU),contacts:0,think:0}}
 const count=f=>s.civ.reduce((p,c)=>p+Number(c.home===f),0);
 const freeFarm=()=>s.farms.filter(f=>count(f)<K.maxFam).sort((a,b)=>count(a)-count(b))[0];
 const slots=[[100,413],[275,411],[450,408],[625,410],[800,412],[103,561],[280,558],[620,558],[800,563]].map(([x,y],i)=>({x:x+rr(-9,9),y:y+rr(-10,10),slot:i}));
 s.slots=slots;
 function land(a){const f={...a,rx:77,ry:52};s.farms.push(f);return f}
 function citizen(home,hp=P.value,origin=home){
  let c=body(origin.x+rr(-28,28),origin.y+rr(-21,21),11,hp);
  c.home=home;c.trip='work';c.cd=0;c.to=null;c.clock=0;c.carry=0;
  keepHome(c);s.civ.push(c);return c
 }
 function keepHome(c){
  const f=c.home,dx=c.x-f.x,dy=c.y-f.y,d=Math.hypot(dx/(f.rx-c.r),dy/(f.ry-c.r));
  if(d>1){c.x=f.x+dx/d;c.y=f.y+dy/d;c.a=Math.atan2(-dy,-dx)+rr(-1,1)}
  bounds(c,WALL+8)
 }
 function army(x,y,hp){const h=body(x,y,14,hp);Object.assign(h,{mode:'home',cap:hp,hero:false,post:null,slot:-1,siege:false});s.han.push(h);return h}
 function enemy(hp=12){
  const v=body(s.mount.x,155,14,hp);
  for(let i=0;i<24;i++){v.x=rr(275,625);v.y=rr(112,181);if(Math.abs(v.x-450)<84&&v.y<171)continue;if(!s.x.some(a=>dist(a,v)<44)&&!s.sheep.some(o=>dist(o,v)<30))break}
  Object.assign(v,{state:'graze',cargo:false,think:rr(0,2),rest:0,goal:null});s.x.push(v);return v
 }
 function lamb(x,y){
  const a=body(0,0,9,1);
  for(let i=0;i<30;i++){
   const t=rr(0,TAU),d=rr(22,48);
   a.x=x===undefined?rr(50,W-50):x+(i?Math.cos(t)*d:0);a.y=y===undefined?rr(50,WALL-35):y+(i?Math.sin(t)*d:0);
   bounds(a,5,WALL-9);
   if(Math.abs(a.x-450)<83&&a.y<157||s.sheep.some(o=>dist(o,a)<22)||s.x.some(o=>dist(o,a)<27))continue;
   break
  }
  s.sheep.push(a);return a
 }
 function nextField(){
  const free=slots.filter(o=>!s.farms.some(f=>f.slot===o.slot)),lower=free.filter(o=>o.slot>=5);
  return pick(lower.length?lower:free)
 }
 while(s.farms.length<P.fields)land(nextField());
 for(let i=0;i<P.people;i++){
  const f=s.farms[i%P.fields],c=citizen(f),n=Math.floor(i/P.fields);
  c.x=f.x+[-39,0,38,4][n%4]+rr(-4,4);c.y=f.y+[-6,-21,1,16][n%4]+rr(-2,2);keepHome(c)
 }
 army(363,501,P.han);army(537,501,P.han);
 for(let i=0;i<4;i++)enemy(P.x);
 for(let i=0;i<P.sheep;i++)lamb();

 Object.assign(s,{burnUntil:0,burned:0,slain:0,raided:0,raidFood:0,raidMen:0,alarm:0,nextRally:0,emptySince:null,rallies:0,blocked:0});
 s.twins=0;s.levies=[0,0];s.waiting=[0,0];s.aidAt=[-Infinity,-Infinity];s.gifts=[0,0];s.modified=false;
 function aid(){
  if(!s.civ.length&&P.aidC&&cooldown(s,0)<=0){
   for(let j=0;j<P.aidC&&freeFarm();j++)citizen(freeFarm(),P.aidV);
   s.aidAt[0]=s.time;s.gifts[0]++;msg(-1,'流民归田 · 补入 '+s.civ.length+' 人')
  }
  if(!s.sheep.length&&P.aidS&&cooldown(s,1)<=0){
   for(let j=0;j<Math.min(P.aidS,P.sheepCap);j++)lamb();
   clusters();
   for(const o of s.sheep){o.x=o.nest.x;o.y=o.nest.y}

   s.aidAt[1]=s.time;s.gifts[1]++;msg(-1,'牧群重聚 · 补入 '+s.sheep.length+' 只')
  }
 }
 function rally(){
  if(s.x.length){s.emptySince=null;return}
  if(s.emptySince===null)s.emptySince=s.time;
  s.pending=0;if(!s.sheep.length||!P.aidX||s.time+1e-7<s.nextRally||s.time-s.emptySince+1e-7<P.rally)return;
  grow(1,Math.min(P.aidX,limit(1)));s.rallies++;
  s.nextRally=s.time+P.rallyYears*4*P.season;s.emptySince=null;
  msg(-1,'匈奴散部重聚 · '+Math.ceil(total(1))+' 兵')
 }
 function editStock(civ,sheep){
  for(const h of [...all(0),...s.x])if(h.prize&&(h.i?civ!==s.civ.length:sheep!==s.sheep.length)){
   h.prize.claimed=false;h.prize=null;h.progress=0
  }
  if(civ<s.civ.length)s.civ.length=civ;
  while(s.civ.length<civ&&freeFarm())citizen(freeFarm(),P.aidV);
  if(sheep!==s.sheep.length){
   if(sheep<s.sheep.length)s.sheep.length=sheep;
   while(s.sheep.length<sheep)lamb();
   clusters()
  }
  aid()
 }
 s.strategy=[0,0];s.mission=[null,null];
 s.layout=[{count:2,kind:0},{count:4,kind:0}];s.healed=0;s.rested=0;s.days=[Math.min(2,maxDays(0)),maxDays(1)];s.resupply=P.supplyMonths;s.lossPct=[60,60];s.lastBack=['',''];
 const sides=[s.han,s.x],ceil=n=>Math.ceil(n-1e-8),home=i=>i?s.mount:s.capital,all=i=>i?s.x:s.hero?[...s.han,s.hero]:s.han;
 const hist=[],msg=(i,t)=>{if(i===mode||mode===2||i<0||mode===3){s.log.unshift([s.time,t,i]);s.log.length=Math.min(50,s.log.length)}};
 function init(h,i){Object.assign(h,{wound:0,gap:0,i,away:false,mode:'home',food:0,cargo:0,post:null,quota:0,goal:null,hero:false});return h}
 sides.forEach((a,i)=>a.forEach(h=>init(h,i)));
 // 区域只用于统计，每队独立保存兵力。
 const pool=(i,b=false)=>sides[i].filter(h=>h.away===b&&h.hp>0);
 const total=i=>sumHP(all(i)),limit=i=>i?P.baseX+s.sheep.length*P.perSheep:s.farms.length*P.farmCap;
 function grow(i,n){
  const a=sides[i],group=pool(i).filter(v=>v.mode==='home');
  n=Math.min(n,limit(i)-total(i));
  while(n>1e-8){
   let v=group.filter(h=>h.hp<200).sort((a,b)=>a.hp-b.hp)[0];
   if(a.length<cap(i)&&(!v||(!busy(i)&&a.length<s.layout[i].count&&n>=1))){
    const u=home(i);v=init(body(u.x,u.y,14,0),i);a.push(v);group.push(v)
   }
   if(!v)break;
   const q=Math.min(n,200-v.hp);if(v.post){v.post=null;v.inCamp=null;}v.hp+=q;v.gap=Math.max(0,v.gap-q);n-=q
  }
 }
 const roomForDraft=()=>Math.min(limit(0)-total(0),200*(cap(0)-s.han.length)+pool(0).reduce((n,h)=>n+(h.mode==='home'?200-h.hp:0),0));
 const busy=i=>all(i).some(h=>h.mode!=='home'),price=()=>s.farms.length>=P.fieldLimit?0:s.farms.length<6?[P.p4,P.p5,P.p6][Math.max(0,s.farms.length-3)]:Math.round(P.p6*P.extraCost**(s.farms.length-5)),candidates=()=>s.civ.filter(c=>c.trip==='work'&&!c.claimed&&c.hp*P.draftRate<=roomForDraft()+1e-7&&c.hp>=1&&c.y>300);
 const cap=i=>i?P.xBalls:P.hanBalls;
 function layout(i,count,kind){
  const t=sumHP(sides[i]);
  if(!Number.isInteger(count)||count<1||count>cap(i)||t<count||![0,1,2].includes(kind))return [];
  const weights=Array.from({length:count},(_,j)=>kind===1?Math.exp(-.5*((j-(count-1)/2)/(count/P.normal))**2):kind===2&&j===0?P.focus*(count-1)||1:1);
  const sum=weights.reduce((a,b)=>a+b,0);
  const raw=weights.map(w=>1+(t-count)*w/sum),out=raw.map(Math.floor);
  let rem=t-out.reduce((a,b)=>a+b,0);
  for(const j of raw.map((_,j)=>j).sort((a,b)=>(raw[b]-out[b])-(raw[a]-out[a]))){
   if(rem<=1e-8)break;
   const q=Math.min(1,rem);out[j]+=q;rem-=q
  }
  if(t>200*count+1e-7)return [];
  let extra=0;
  for(let j=0;j<count;j++)if(out[j]>200){extra+=out[j]-200;out[j]=200}
  while(extra>1e-8){
   const share=extra/out.filter(q=>q<200).length;
   for(let j=0;j<count;j++){const add=Math.min(200-out[j],share);out[j]+=add;extra-=add}
  }
  return out
 }
 function reform(i,count,kind,custom){
  const a=sides[i];let list=layout(i,count,kind);
  if(custom){
   if(!list.length||custom.length!==count||custom.some(q=>!Number.isFinite(q)||q>200||q<1-1e-8)||Math.abs(custom.reduce((x,y)=>x+y,0)-sumHP(a))>1e-7)return false;
   list=custom
  }
  if(busy(i)||!list.length||a.some(v=>v.contacts))return false;
  const old=a.slice(),t=sumHP(a),u=home(i);
  const sum=k=>old.reduce((n,v)=>n+v[k],0),food=sum('food'),gap=sum('gap'),wound=sum('wound');
  a.length=0;
  list.forEach((q,j)=>{
   const src=old[j]||u,v=init(body(src.x,src.y,14,q),i);
   v.food=Math.min(q*maxFood(i),food*q/t);v.gap=gap*q/t;v.wound=wound*q/t;
   a.push(v)
  });
  s.layout[i]={count,kind,manual:!!custom};msg(i,'整编完成 · '+count+' 队');return true
 }
 function plan(i,n){
  const a=sumHP(sides[i]),h=i?null:s.hero,old=h?.hp||0;
  const pct=s.huPct??45,use=h&&pct>0&&old<=n,hu=use?Math.max(old,Math.min(P.heroCap,Math.round(n*pct/100))):0;
  const reg=n-hu,left=a+(use?old:0)-n;
  let need=reg,transfer=use?hu-old:0,extra=0;
  const parts=[...sides[i]].sort((a,b)=>b.hp-a.hp).map(v=>{
   const q=Math.min(need,v.hp);need-=q;
   const give=Math.min(transfer,v.hp-q);transfer-=give;
   const stay=v.hp-q-give;
   extra+=(q>1e-7)+(stay>1e-7)-1;
   return {v,q,give,stay}
  });
  const teams=parts.filter(x=>x.q>1e-7).map(x=>x.q);
  const autumn=i&&s.season===2&&s.fallYear!==s.year&&n>=P.split&&sides[i].length+extra<cap(i)&&teams[0]>=2;
  if(autumn){teams[0]/=2;teams.push(teams[0])}
  const cost=i?0:n*pack(s,i);
  let err=busy(i)?'战役进行中':!Number.isInteger(n)||n<1||left<-.000001?'可用兵力不足':sides[i].length+extra>cap(i)?'球位已满，请整队出动或先减少球数':cost>s.silver-s.reserve+1e-7?'可用国库不足':i&&!s.sheep.length?'无羊补给':'';
  return {n,hu,reg,k:teams.length,teams,parts,autumn,left,cost,err}
 }
 function launch(i,n){
  const p=plan(i,n);if(p.err)return false;
  const a=sides[i];let j=0;
  for(const {v,q,stay,give} of p.parts){
   if(q<=1e-7&&give<=1e-7)continue;
   const base=v.hp;
   if(q>1e-7&&stay>1e-7){
    const r=init(body(v.x,v.y,14,stay),i);
    for(const k of ['food','gap','wound'])r[k]=v[k]*stay/base;
    r.parent=v.id;a.push(r)
   }
   if(give>0){s.hero.gap+=v.gap*give/base;s.hero.wound+=v.wound*give/base}
   v.hp=q>1e-7?q:stay;
   for(const k of ['food','gap','wound'])v[k]*=v.hp/base;

   if(v.hp<=1e-7){a.splice(a.indexOf(v),1);continue}
   if(q<=1e-7)continue;
   if(p.autumn&&j===0){
    v.hp/=2;v.food/=2;
    const r=init(body(v.x,v.y,14,v.hp),i);r.food=v.food;r.parent=v.id;a.push(r);send(r,r.hp,p.k-1)
   }
   send(v,v.hp,j++)
  }
  function send(v,q,j){Object.assign(v,{mode:'cross',launchSeason:s.season,guardUntil:0,inCamp:null,restTicks:0,unit:i?'匈':'汉',quota:q,start:q,post:null,siege:false,gate:{x:clamp(v.x+rr(-70,70),30,870),y:i?335:265},ration:pack(s,i),food:i?Math.min(v.food,q*pack(s,i)):q*pack(s,i),rank:j,backReason:'',march:s.time})}
  if(p.hu){s.hero.hp=p.hu;send(s.hero,p.hu,-1)}
  s.silver=Math.max(0,s.silver-p.cost);if(i&&s.time>=s.cd[1]){a.filter(v=>v.mode==='cross').forEach((v,j)=>v.raid=j%2===0);s.cd[1]=s.time+P.raidCD;msg(1,'绕后抢掠')}
 if(i&&s.season===2&&s.fallYear!==s.year){s.fallYear=s.year;s.autumn=(s.autumn||0)+1} s.mission[i]={paid:p.cost,season:s.season,goal:s.strategy[i],damage:0,city:0,taken:0};s.lastBack[i]='';s.wars[i]++;s['start'+i]=n;s['last'+i]=s.time;msg(-1,(i?'匈奴南下':'汉军出塞')+' · '+n+' 兵');return true
 }
 function command(i,k,v,z,custom){
  if(s.over)return false;
  if(k==='strategy'){
   if(![0,1,2,3].includes(v)||(mode!==3&&i!==mode)||i>1)return false;
   s.strategy[i]=v;
   if(busy(i)){
    s.mission[i].goal=v;
    msg(i,'变更目标 · '+strategies[i][v])
   }
   return true
  }
  if(k==='war')return launch(i,v);
  if(k==='reform')return reform(i,v,z,custom);
  if(i){
   if(k==='keep')s.keep=clamp(+v,0,P.sheepCap);
   else if(k==='allow')s.allow=!s.allow;
   else if(k==='kill'&&s.sheep.some(o=>!o.claimed)&&s.sheep.length>s.keep&&total(1)<limit(1)-P.perSheep&&pool(1).some(v=>v.mode==='home')){s.sheep.splice(Math.max(0,s.sheep.findIndex(o=>!o.claimed)),1);s.slain++;const before=total(1);grow(1,P.kill);msg(1,'杀羊增兵 '+(total(1)-before).toFixed(1))}
   else return false;return true
  }
  if(k==='tax')s.tax=v;
  else if(k==='reserve')s.reserve=v;
  else if(k==='land'&&s.silver>=price()){
   s.silver-=price();let f=land(nextField());
   let c=s.civ.find(c=>c.trip==='work'&&count(c.home)>1);if(c)c.home=f
  }else if(k==='settle'&&freeFarm()&&s.silver>=P.settle){s.silver-=P.settle;citizen(freeFarm(),P.settled)}
  else if(k==='recruit'&&candidates().length&&(pool(0).some(v=>v.mode==="home")||s.han.length<P.hanBalls)){
   const c=pick(candidates());s.civ.splice(s.civ.indexOf(c),1);grow(0,c.hp*P.draftRate);msg(0,'随机征兵 · 新增 '+(c.hp*P.draftRate).toFixed(1)+' 兵')
  }else if(k==='hero'&&!s.hero&&!s.fallen&&s.silver>=P.heroPrice){s.silver-=P.heroPrice;s.hero=init(body(450,554,18,0),0);s.hero.hero=true;s.summon=s.time}
  else if(k==='post'&&s.silver>=P.post&&s.posts.length<P.postCount){s.silver-=P.post;s.posts.push({x:[450,220,680][s.posts.length],y:393,enabled:true})}
  else return false;return true
 }
 function herdCount(){return s.sheep.length>=P.sheepMin?Math.max(2,Math.ceil(s.sheep.length/P.flock)):Math.ceil(s.sheep.length/P.flock)}
 function clusters(){
  const n=herdCount();
  s.villages=Array.from({length:n},(_,j)=>({x:clamp((j+.5)*900/n+rr(-65,65),76,824),y:rr(145,208)}));
  s.sheep.forEach((o,j)=>{o.town=s.villages[j%n];o.nest={x:o.town.x+Math.cos(j*2.4)*rr(16,50),y:o.town.y+Math.sin(j*2.4)*rr(16,50)}})
 }
 clusters();
 for(const o of s.sheep){o.x=o.nest.x;o.y=o.nest.y}
 function breed(o){
  if(s.sheep.length>=P.sheepCap){if(s.x.length)grow(1,Math.max(0,Math.min(P.overflow,limit(1)-total(1))));return}
  const t=s.villages.find(t=>t===o?.town&&s.sheep.filter(a=>a.town===t).length<P.groupLimit)||s.villages.find(t=>s.sheep.filter(a=>a.town===t).length<P.groupLimit);
  const l=lamb(t?.x,t?.y);l.town=t;l.nest={x:(t?.x||l.x)+rr(-35,35),y:(t?.y||l.y)+rr(-35,35)}
 }
 function loot(c,v){

  const val=c.hp+c.carry;
  const men=Math.min(200-v.hp,Math.max(0,limit(1)-total(1)),c.hp*P.raidShare);
  v.hp+=men;
  const available=val-men,gap=u=>Math.max(0,u.hp*maxFood(1)-u.food),need=s.x.reduce((z,u)=>z+gap(u),0);
  const food=Math.min(available,need);
  if(need)for(const u of s.x)u.food+=gap(u)*food/need;
  v.cargo+=Math.max(0,Math.min(v.hp*P.cargoMax-v.cargo,available-food));
  s.loot+=val;s.raided++;s.raidFood+=food;s.raidMen+=men;
  s.civ.splice(s.civ.indexOf(c),1);msg(-1,'平民被掳 · 匈奴增兵 '+men.toFixed(1)+'，补粮 '+food.toFixed(1))
 }
 // 一队一次只处理一个目标。战斗先结算，撤退或失去接触会放弃进度。
 function capture(v){
  const targets=v.i?s.civ:s.sheep;
  const active=v.away&&v.mode==='out'&&v.hp>0&&(v.foraging||[0,2].includes(s.strategy[v.i]));
  let t=v.prize;
  if(t&&(!active||!targets.includes(t)||!contact(v,t))){
   t.claimed=false;v.prize=null;v.progress=0;return
  }
  if(!active)return;
  if(!v.i&&v.damage>0&&(!(s.time<v.avoidUntil)||t||v.divert&&contact(v,v.divert))&&(t||targets.includes(v.goal)||targets.some(o=>contact(v,o)))){
   if(t)t.claimed=false;
   v.prize=null;v.progress=0;v.avoidUntil=s.time+P.avoidTime;s.blocked++;
   const safe=nearest(targets,v,o=>!o.claimed&&dist(o,v)>65&&!s.x.some(u=>!u.away&&dist(u,o)<85));
   if(!safe){v.divert=null;if(!v.hero)withdraw(v,'夺羊受阻，无安全羊群');else v.goal=home(1);return}
   v.divert=safe;v.goal=safe;msg(0,'夺羊受阻 · 转向其他羊群');return
  }
  if(!v.i&&s.time<v.avoidUntil&&(!v.divert||!targets.includes(v.divert)||!contact(v,v.divert)))return;
  if(!t){
   t=nearest(targets,v,o=>!o.claimed&&contact(v,o));
   if(!t)return;
   v.prize=t;t.claimed=true;v.progress=0
  }
  if(v.i&&t.y>WALL)s.alarm=s.time+P.aidTime;
  const value=v.i?t.hp:P.mutton;
  const seconds=clamp(P.base+P.capture*value/v.hp,P.minTime,P.maxTime);
  v.progress+=STEP/seconds;
  if(v.progress<1-1e-9)return;
  t.claimed=false;v.prize=null;v.progress=0;
  if(s.mission[v.i])s.mission[v.i].taken++;
  if(v.i)loot(t,v);
  else{
   s.sheep.splice(s.sheep.indexOf(t),1);
   const men=v.hero?Math.max(0,Math.min(P.mutton*.3,P.heroCap-v.hp,limit(0)-total(0))):0;
   v.hp+=men;v.gap=Math.max(0,v.gap-men);
   const food=Math.max(0,Math.min(P.mutton-men,v.hp*maxFood(0)-v.food));v.food+=food;
   s.taken++;msg(0,(v.hero?'霍去病增兵 '+men.toFixed(1):'夺羊完成')+' · 补粮 '+food.toFixed(1))
  }
 }
 function farm(c){
  const v=nearest(s.x,c,u=>u.hp>0);
  if(c.claimed)return
  if(c.trip!=='work'){
   if(!c.to?.hp||!c.to.away||c.to.mode==='back'||c.carry<=dist(c,c.home)/P.deliver)c.trip='back';
   c.carry=Math.max(0,c.carry-STEP);
   go(c,c.trip==='out'?c.to:c.home,P.deliver*STEP);
   if(c.trip==='out'&&contact(c,c.to)){
    let n=Math.max(0,Math.min(c.carry-dist(c,c.home)/P.deliver,c.to.hp*c.to.ration-c.to.food));c.carry-=n;c.to.food+=n;s.goods+=n;c.trip='back'
   }
   if(c.trip==='back'&&dist(c,c.home)<2){s.silver+=c.carry;c.carry=0;c.to=null;c.trip='work'}
   return
  }
  let f=c.home,bound=s.season%2===0,inside=Math.hypot((c.x-f.x)/66,(c.y-f.y)/41)<1.01;
  if(v&&v.away&&dist(v,c)<P.civFlee){const guard=nearest([...pool(0),s.capital],c);c.a=Math.atan2(c.y-v.y,c.x-v.x);if(dist(guard,c)>40&&dist(v,guard)>dist(v,c))go(c,guard,STEP*P.flee);else drift(c,STEP*P.flee)}
  else if(bound&&!inside)go(c,f,STEP*P.farm);
  else{
   const gain=[P.spring,P.summer,P.fall,P.winter][s.season]*STEP*farmFactor(s.farms.length),personal=Math.max(0,Math.min(P.rich-c.hp,gain*(1-s.tax)));s.silver+=gain-personal;c.hp+=personal;
   if(c.hp>=P.birth&&freeFarm()){c.hp-=P.parent;citizen(count(f)<K.maxFam?f:freeFarm(),P.baby)}
   if((c.think-=STEP)<=0){c.think=rr(.5,2);c.a+=rr(-1.4,1.4)}
   drift(c,STEP*(bound?P.walk:P.free));if(bound)keepHome(c)
  }
  bounds(c,310)
 }
 function supply(){
  const need=all(0).filter(h=>h.mode==='out'&&s.resupply>0&&foodLife(h,s)<=s.resupply*monthSeconds()).sort((a,b)=>a.food/a.hp-b.food/b.hp);
  let trips=s.civ.filter(c=>c.trip!=='work');
  s.focus=need.some(h=>h.food<h.hp*P.urgent||h.hero);
  for(let h of need){
   if(trips.length>=(s.focus?P.rush:P.trips))break;
   let c=nearest(s.civ,h,c=>c.trip==='work'&&!c.claimed);if(!c)break;
   let trip=(dist(c,h)+dist(h,c.home))/P.deliver,gap=h.hp*h.ration-h.food-trips.filter(a=>a.to===h&&a.trip==='out').reduce((a,c)=>a+Math.max(0,c.carry-trip),0);
   let n=Math.min(P.carry,s.silver-s.reserve,gap+trip);
   if(gap<1||n<=trip+1)continue;
   s.silver-=n;c.carry=n;c.to=h;c.trip='out';trips.push(c)
  }
 }

 // 出境按授权份额，回境按存活份额。
 function cross(v,out){
  const qReturned=v.hp;let award=0;
  const i=v.i;
  v.away=out;
  v.mode=out?'out':'home';v.avoidUntil=0;v.divert=null;v.siege=false;v.goal=null;
  if(out){v.scored=false;v.start=v.hp;v.enter=s.time;return}
  if(!i){s.silver+=v.food;v.food=0}
  else {
   // 以实际生还份额计算，不因拆成多个球重复领取固定奖励。
   const bonus=v.scored?Math.min(200-v.hp,P.bonusMax,qReturned*P.bonus,Math.max(0,limit(1)-total(1))):0;
   s.returns++;s.reward+=bonus;award=bonus;v.scored=false;v.sprint=0;
   if(bonus>0)v.hp+=bonus;
   s.bank+=v.cargo;v.cargo=0;while(s.bank>=P.loot){s.bank-=P.loot;breed()}}
  msg(i,'已回境 · '+Math.ceil(qReturned)+' 兵'+(award?' · 本队增兵 +'+award.toFixed(1):''))
 }
 function withdraw(v,t){
  if(v.mode==='back')return;
  v.backReason=t;s.lastBack[v.i]=(v.hero?'霍去病':v.unit||'部队')+' · '+t;v.mode='back';v.siege=false;v.goal=home(v.i);msg(v.i,(v.hero?'霍去病':'将领')+'撤回 · '+t)
 }
 function splitGarrison(v,max=Math.min(P.teamCap,P.campCap)){
  if(v.hp<=max+1e-7)return null;
  const spare=v.hp-max,ratio=spare/v.hp;
  let other=null;
  if(s.han.length>=cap(0)||spare<1)other=s.han.find(h=>h!==v&&h.hp+spare<=200&&h.mode==='home'&&!h.post&&!h.parent&&!h.contacts);
  if(!other&&s.han.length>=cap(0))return null;
  const fresh=!other;
  if(fresh){other=init(body(v.x,v.y,v.r,0),0);s.han.push(other)}
  other.hp+=spare;v.hp=max;
  for(const k of ['food','gap','wound']){
   const moved=v[k]*ratio;v[k]-=moved;other[k]+=moved
  }
  v.restTicks=other.restTicks=0;
  if(fresh)msg(0,'屯田分队 · 余兵 '+spare.toFixed(1)+' 自成一队');
  return fresh?other:null
 }
 function siegeHit(i,amount){
  const city=home(i),old=city.hp,loss=Math.min(old,amount);
  city.hp-=loss;
  if(city.hp>0)s.waiting[i]+=loss*(P.cityBase+P.cityExtra*(1-(old+city.hp)/(2*city.max)));
  return loss
 }
 function mobilize(i){
  if(!s.waiting[i]||home(i).hp<=0)return;
  const before=total(i),n=Math.min(s.waiting[i],Math.max(0,limit(i)-before));
  if(n>0&&(pool(i).some(v=>v.mode==='home')||n>=1))grow(i,n);
  const actual=Math.max(0,total(i)-before);
  s.levies[i]+=actual;
  s.waiting[i]=Math.max(0,n-actual)
 }
 function orders(i){
  let foes=all(1-i).filter(h=>h.hp>0),intruders=foes.filter(h=>h.away);if(i)intruders.unshift(...s.civ.filter(c=>c.trip!=='work'&&c.y<300));let guards=all(i).filter(v=>v.mode==='home'&&!v.away&&v.hp>0);
  for(const v of guards){v.goal=null;v.post=null;v.escape=null}
  const threats=intruders.filter(h=>!h.trip);
  const priority=h=>h.siege?3:h.prize?2:1;
  threats.sort((a,b)=>priority(b)-priority(a)||dist(a,home(i))-dist(b,home(i)));
  // 先为每处威胁凑齐兵力，余队再增援。远处援军未到时先保持距离。
  const groups=[];
  for(const h of threats){
   const free=guards.filter(v=>!v.goal).sort((a,b)=>dist(a,h)-dist(b,h));
   let power=0,team=[];
   for(const v of free){team.push(v);power+=v.hp;if(power>=h.hp)break}
   if(power<h.hp)continue;
   for(const v of team)v.goal=h;
   groups.push({h,team,power})
  }
  for(const g of groups){
   const {h,team}=g;
   while(g.power<h.hp*Math.max(1,P.guard)){
    const v=nearest(guards,h,u=>!u.goal);if(!v)break;
    team.push(v);g.power+=v.hp;v.goal=h
   }
   const ready=sumHP(team.filter(v=>dist(v,h)<=v.r+h.r+42))>=h.hp;
   for(const v of team){
    v.lure=0;
    if(!ready&&dist(v,h)<v.r+h.r+20){v.goal=null;v.escape=avoidPoint(v,h)}
   }
  }
  function avoidPoint(v,h){
   let a=Math.atan2(v.y-h.y,v.x-h.x),best=v;
   for(const turn of [0,1,-1,1.57,-1.57]){
    const p={x:clamp(v.x+90*Math.cos(a+turn),v.r,900-v.r),y:clamp(v.y+90*Math.sin(a+turn),(i?0:300)+v.r,(i?300:H)-v.r)};
    if(dist(p,h)>dist(best,h))best=p
   }
   return best
  }
  for(const v of guards){
   if(v.goal||v.escape)continue;
   const danger=nearest(threats,v);
   if(danger&&dist(v,danger)<P.avoid&&!groups.some(g=>g.h===danger))v.escape=avoidPoint(v,danger);
   else if(i)v.goal=nearest(intruders,v,h=>!!h.trip)
  }
  let j=0;
  for(const v of guards){
   if(v.goal||v.escape||v.hero)continue;
   if(!i&&s.posts.length){
    const free=p=>P.campCap-sumHP(guards.filter(g=>g.post===p));
    const p=s.posts.filter(t=>t.enabled&&free(t)>=Math.min(1,v.hp)).sort((a,b)=>free(b)-free(a))[0];
    if(p){
     const max=Math.min(P.teamCap,free(p)),extra=splitGarrison(v,max);
     if(extra)guards.push(extra);
     if(v.hp<=max+1e-7){v.post=p;v.slot=guards.filter(g=>g.post===p).length-1;continue}
    }
   }
   if(!v.goal&&i&&foes.some(h=>h.mode==='cross')&&s.time>=s.cd[0]&&v===guards[0]){v.lure=s.time+P.lure;s.cd[0]=s.time+P.lureCD;msg(1,'佯退诱敌 · '+P.lure+' 秒')}
  }
  const purpose=s.strategy[i],assigned=new Set();
  for(const v of all(i)){
   if(v.mode!=='out'||v.hp<=0)continue;
   const life=foodLife(v,s),returnTime=Math.abs(v.y-300)/(i?P.ret:v.hero?P.heroSpeed:P.hanSpeed);

   const prey=(purpose===0||purpose===2)?nearest(i?s.civ:s.sheep,v,c=>!i||c.y>300):null;
   let threat=nearest(foes,v,h=>!h.away&&dist(v,h)<(h.lure>s.time?P.lureDist:v.hero?P.heroSight:P.sight));
   const available=i?s.civ:s.sheep;
   const foodTarget=v.prize||nearest(available,v,c=>!c.claimed&&(!i||c.y>300)&&!assigned.has(c));
   v.foraging=false;
   const loss=100*(1-v.hp/v.start);
   const relief=!i&&s.civ.some(c=>c.trip==='out'&&c.to===v&&dist(c,v)/P.deliver+.3<life&&c.carry>(dist(c,v)+dist(v,c.home))/P.deliver+1);
   if(s.lossPct[i]<100&&loss+1e-7>=s.lossPct[i])withdraw(v,'战损 '+Math.round(loss)+'% / 设定 '+s.lossPct[i]+'%');
   else if(i&&v.cargo>=v.hp*P.cargoMax*P.foodRetreat)withdraw(v,'战利品达到 '+pct(P.foodRetreat));
   else if(!relief&&foodTarget&&(life<=P.reserveTime+.5||v.prize)&&(!v.hero||s.time>=v.avoidUntil)){
    v.foraging=true;v.goal=foodTarget;assigned.add(foodTarget)
   }
   else if(!v.hero&&!relief&&!foodTarget&&life<returnTime+P.reserveTime&&(!prey||dist(v,prey)>Math.min(90,life*50))&&home(1-i).hp>v.hp*.3)withdraw(v,'随粮余 '+life.toFixed(1)+' 秒 · 返程需 '+returnTime.toFixed(1)+' 秒，另留 '+P.reserveTime+' 秒');
   else if(!v.hero&&intruders.length&&home(i).hp<P.danger&&intruders.some(h=>h.siege))withdraw(v,'本土告急');
   else {
    let objective=home(1-i);
    if(v.hero&&((purpose===2&&!prey)||(purpose===3&&!foes.some(h=>!h.away&&h.hp>0))||s.time<v.avoidUntil))objective=v.divert&&s.sheep.includes(v.divert)?v.divert:home(1);else if(purpose===2){
     if(!prey){withdraw(v,i?'无可劫掠人口':'羊群已清空');continue}
     objective=v.prize||nearest(i?s.civ:s.sheep,v,c=>(!i||c.y>300)&&!c.claimed&&!assigned.has(c))||prey;
     assigned.add(objective)
    }else if(purpose===3){
     const defenders=foes.filter(h=>!h.away&&h.hp>0);
     if(!defenders.length){withdraw(v,'敌境已无守军');continue}
     objective=defenders.sort((a,b)=>(b.hp-P.targetBias*dist(v,b))-(a.hp-P.targetBias*dist(v,a)))[0]
    }else if(!purpose){
    if(i&&v.raid&&prey){
     objective=s.civ.filter(c=>c.y>300).sort((a,b)=>(dist(a,v)-a.hp*2)-(dist(b,v)-b.hp*2))[0]||prey
    }else if(!i&&prey&&(life<P.delay||v.rank%4===2&&s.time-v.enter<3))objective=prey;
    if(threat&&!v.siege&&(!i||!v.raid)&&dist(v,objective)>80)objective=threat;
    }
    if(!i&&s.time<v.avoidUntil&&s.sheep.includes(v.divert)&&[0,2].includes(purpose))objective=v.divert;
    if(v.goal!==objective){
     const action=objective===home(1-i)?'攻城':(purpose===3||threat===objective)?'接敌':i?'抢掠':'夺羊';
     if(v.action!==action&&(!v.reportAt||s.time-v.reportAt>P.reportCD)){msg(i,(v.hero?'霍去病':v.unit+'队')+' · '+action);v.reportAt=s.time}
     v.action=action
    }
    v.goal=objective;
   }
  }
 }
 function escape(v){
  if(!v.away||v.y<=WALL||v.sprint>0||v.hp<P.sprintMin)return;
  const h=nearest(all(0),v,u=>!u.away&&ceil(u.hp)>ceil(v.hp));
  if(!h||dist(v,h)>v.r+h.r+P.sprintNear)return;
  const cost=v.hp*P.sprintLoss;
  v.hp-=cost;s.escapeCost+=cost;s.escapes++;
  v.sprint=P.sprintDist;
  v.side=v.x>W-80?-1:v.x<80?1:v.x<h.x?-1:1;
  withdraw(v,'避强脱离');
  msg(1,'疾退 · 减员 '+cost.toFixed(1)+'，向北加速');
 }
 function move(v){
  const i=v.i;if(v.hp<=0)return;
  if(i)escape(v);
  let speed=i?(v.away?(v.mode==='back'?P.ret:[P.south1,P.south2,P.south3,P.south4][s.season]):[P.north1,P.north2,P.north3,P.north4][s.season]):v.hero?P.heroSpeed:P.hanSpeed;
  if(!i&&v.mode==='home'&&!v.away&&v.y>=WALL&&s.time<s.alarm)speed*=P.reliefSpeed;
  if(i&&v.away&&s.season===2&&v.mode==='back')speed=Math.max(speed,P.south3);
  const len=speed*STEP,base=home(i),enemyBase=home(1-i);
  v.siege=false;
  if(v.mode==='cross'){
   if(i&&s.time-v.march>P.prepare&&v.food<v.quota*v.ration-.001){v.mode='home';msg(1,'集结中止 · 未能接触羊群');return}
   let sheep=i&&v.food+.001<v.quota*v.ration?nearest(s.sheep,v):null;
   if(sheep&&contact(v,sheep))v.food=v.quota*v.ration;
   if(i&&!s.sheep.length){v.mode='home';v.goal=null;return}
   else go(v,sheep||v.gate,len);
   if(i?v.y>=300:v.y<300)cross(v,true)
  }else if(v.mode==='back'){
   if(i&&v.sprint>0){
    const step=Math.min(v.sprint,P.sprintSpeed*STEP);
    v.sprint-=go(v,{x:v.x+v.side*60,y:v.y-100},step);
    if(v.sprint<.001)v.sprint=0;
   }else go(v,{x:v.x,y:i?260:340},len);
   if(i?v.y<300:v.y>=300)cross(v,false)
  }else if(v.mode==='out'){
   const dest=v.goal||enemyBase;
   if(!v.prize){
   if(dest===enemyBase&&contact(v,dest,2)){
    const damage=siegeHit(1-i,v.hp*P.siege*STEP*raidPower(v));
    if(s.mission[i])s.mission[i].city+=damage;
    v.siege=true
   }else{
    const d=go(v,dest,len);
    if(i&&(s.strategy[i]===2||!s.strategy[i]&&v.raid)&&d&&dest!==enemyBase){
     let g=nearest(s.han,v);if(g&&dist(g,v)<P.flank){v.x+=Math.sign(v.x-g.x)*len*P.flankSpeed}
    }
   }
   }
   bounds(v,i?300:0,i?H:300)
  }else{
   const target=v.goal;
   if(v.hero)go(v,target?.away?target:v.escape||base,len);
   else if(v.lure>s.time&&target){
    if(dist(v,target)<115)go(v,{x:v.x<450?30:870,y:50},len);else go(v,target,len)
   }else if(target&&target.hp>0&&(target.away||target.trip&&target.y<300))go(v,target,len);
   else if(v.escape&&!target)go(v,v.escape,len);else if(v.post){const a=s.time*.9+v.slot*TAU/Math.max(1,s.han.filter(g=>g.post===v.post).length);go(v,{x:v.post.x+P.orbit*Math.cos(a),y:v.post.y+P.orbit*Math.sin(a)},len)}
   else{
    let point=i?nearest(s.sheep,v):s.farms[v.id%s.farms.length];
    if(point&&dist(v,point)>145)go(v,point,len);
    else{if((v.think-=STEP)<0){v.think=rr(.4,2);v.a+=rr(-1.6,1.6)}drift(v,len)}
   }
   bounds(v,i?0:300,i?300:H)
  }
  bounds(v);
  if(i&&!v.away&&v.mode==='home'&&s.sheep.some(o=>contact(v,o)))v.food=v.hp*maxFood(1);
  let short=0;
  if(v.hp<=0)return;
  if(v.away){
   const cost=v.hp*foodFactor(v,s)*(monthRate(i)/monthSeconds())*STEP*(s.season===3?P.winterCost:1);
   short=Math.max(0,1-v.food/cost);v.food=Math.max(0,v.food-cost)
  }else if(!i){
   const cost=v.hp*P.home*STEP*(arrived(v)?1-cover(v):1);short=cost>0?Math.max(0,1-s.silver/cost):0;s.silver=Math.max(0,s.silver-cost)
  }
  if(short>0||i&&!s.sheep.length){
   const lost=v.hp*(1-Math.pow(1-P.hunger,STEP*short)*Math.pow(i&&!s.sheep.length?1-P.noSheep:1,STEP));v.hp-=lost;if(!i)v.gap+=lost;s.starve[i]+=lost;
   if(v.hp<P.minForce)v.hp=0
  }
 }
 function clean(i){
  const a=sides[i];
  if(!busy(i))for(const v of [...a].reverse())if(v.parent){
   const parent=a.find(h=>h.id===v.parent&&h.hp>0);delete v.parent;
   if(parent&&v.hp>0&&parent.hp+v.hp<=200){
    for(const k of ['hp','food','gap','wound'])parent[k]+=v[k];
    a.splice(a.indexOf(v),1)
   }
  }
  for(let j=a.length-1;j>=0;j--)if(a[j].hp<=1e-7)a.splice(j,1);
  if(!i&&s.hero&&s.hero.hp<=0&&(s.hero.mode!=='home'||s.hero.start>0)){s.hero=null;s.fallen=true;msg(-1,'霍去病战死，本局无法再拜将')}
 }
 function updateGuard(h){
  if(h.mode!=='home'||h.away||h.y<WALL){
   h.inCamp=null;h.guardUntil=0;return
  }
  if(h.post&&h.hp>P.teamCap){splitGarrison(h);if(h.hp>P.teamCap)h.post=null}
  if(arrived(h)){
   h.inCamp=h.post;
   const demand=s.han.reduce((n,v)=>n+(v.post===h.post&&arrived(v)?v.hp+v.gap+v.wound:0),0);
   h.shelter=Math.min(1,P.campCap/Math.max(1,demand))*(h.hp+h.gap+h.wound)
  }
  if(h.inCamp){
   h.guardUntil=s.tick+Math.round(P.defTime/STEP);
   if(dist(h,h.inCamp)>K.postRadius-h.r+.001)h.inCamp=null
  }
 }
 function recover(){
  let room=Math.max(0,limit(0)-total(0));
  for(const v of all(0)){
   const rest=arrived(v)&&!v.away&&!v.contacts&&v.hp>0;
   if(!rest||room<=0||v.gap+v.wound<=0)v.restTicks=0;
   if(v.mode!=='home'||v.contacts||v.hp<=0||room<=0)continue;
   if(rest&&v.gap+v.wound>0){
    const allowed=Math.min(P.teamCap,P.campCap-sumHP(s.han.filter(g=>g!==v&&g.post===v.post)));if(v.hp>=allowed){v.restTicks=0;continue}
    if(!v.restTicks)v.restTicks=Math.round(P.recovery/STEP*Math.max(1,(v.hp+v.gap+v.wound)/Math.max(1,v.shelter||P.campCap)));
    const heal=Math.min(room,Math.max(0,allowed-v.hp),v.wound/v.restTicks);
    v.hp+=heal;room-=heal;v.wound-=heal;s.healed+=heal;
    const target=v.gap/v.restTicks;
    const q=Math.min(target,room,Math.max(0,allowed-v.hp),Math.max(0,s.silver-s.reserve)/P.restCost);
    v.hp+=q;v.gap-=q;s.rested+=q;s.silver-=q*P.restCost;room-=q;
    v.restTicks=q+1e-9<target&&v.wound<=0?0:v.restTicks-1;
    continue
   }
   const full=v.hp+v.wound+v.gap;
   const heal=Math.min(v.wound,full*P.heal*STEP,room,v.post?Math.max(0,P.campCap-sumHP(s.han.filter(g=>g.post===v.post))):room,v.hero?Math.max(0,P.heroCap-v.hp):200-v.hp);
   v.wound-=heal;v.hp+=heal;room-=heal;s.healed+=heal;
  }
 }
 function fight(){
  const han=all(0),units=[...han,...s.x];
  for(const v of units){v.contacts=0;v.damage=0}
  const pairs=[];
  for(const h of han)for(const v of s.x){
   if(h.hp<=0||v.hp<=0||!contact(v,h))continue;
   if(guardActive(h,s))h.guardUntil=s.tick+Math.round(P.defTime/STEP);
   if(v.away&&v.y>WALL&&h.y>WALL)v.scored=true;
   h.contacts++;v.contacts++;pairs.push([h,v])
  }
  // 按接触前的兵力同时结算，避免先遍历的一方占优。
  for(const [h,v] of pairs){
   h.damage+=v.hp*P.combat*STEP*raidPower(v)/v.contacts*(guardActive(h,s)?1-P.reduction*cover(h):1);
   v.damage+=h.hp*fieldPower(h)*P.combat*STEP/h.contacts
  }
  for(const [h,v] of pairs){
   if(h.away&&v.damage>0&&s.mission[0])s.mission[0].damage+=h.hp*fieldPower(h)*P.combat*STEP/h.contacts*Math.min(1,v.hp/v.damage);
   if(v.away&&h.damage>0&&s.mission[1])s.mission[1].damage+=v.hp*P.combat*STEP*raidPower(v)/v.contacts*(guardActive(h,s)?1-P.reduction*cover(h):1)*Math.min(1,h.hp/h.damage)
  }
  for(const v of units)if(v.damage>0){
   if(!v.i){v.wound+=P.wound*v.damage;v.gap+=(1-P.wound)*v.damage}
   v.hp-=v.damage;
   if(v.hp<P.minForce)v.hp=0
  }
 }
 function separate(a){
  for(let j=0;j<a.length;j++)for(let k=0;k<j;k++){
   const u=a[j],v=a[k];if(u.claimed||v.claimed||u.prize||v.prize||u.away!==v.away||u.mode==='cross'||v.mode==='cross'||u.trip&&u.trip!=='work'||v.trip&&v.trip!=='work')continue;
   let d=dist(u,v);if(d>=u.r+v.r+3)continue;
   let f=Math.min(1,(u.r+v.r+3-d)/2),x=d?(u.x-v.x)/d*f:1,y=d?(u.y-v.y)/d*f:0;
   u.x+=x;u.y+=y;v.x-=x;v.y-=y;
   for(const h of [u,v]){
    // 撤回时只限制场地边界，避免相邻队伍被反复推回墙外。
    if(h.mode==="back"){bounds(h);continue}
    const north=h.i==null?h.r===9:h.away?!h.i:!!h.i;
    bounds(h,north?0:300,north?300:H)
   }
  }
 }
 function ai(i){
  if(i===0){
   const danger=busy(1)||total(0)<P.dangerH;
   if(!s.civ.length||s.civ.length<P.settleMin&&s.silver>P.settleCash)command(0,'settle');
   s.tax=s.civ.length<P.taxLine?P.taxLow:P.taxHigh;
   if(s.farms.length<P.fieldLimit&&s.silver>price()+P.landCash&&s.civ.length>=s.farms.length*P.plantMin)command(0,'land');
   for(let j=0;j<(danger?P.draft:1)&&s.civ.length>(danger?P.draftMin:P.draftSafe)&&total(0)<limit(0)-P.supplyReserve;j++)if(!command(0,'recruit'))break;
   if(!s.hero&&!s.fallen&&s.silver>=P.heroCash&&total(0)>=P.heroArmy)command(0,'hero');
   if(!s.posts.length&&s.silver>P.postCash&&s.han.some(v=>v.gap>P.campGap))command(0,'post');
   s.huPct=P.heroPct;
   if(!busy(0)&&total(0)>=P.warH&&s.time-(s.last0||0)>=P.waitH&&s.season!==3){
    const defended=busy(1)&&sumHP(pool(1,true))>total(0)*P.defenseRatio;
    const n=Math.floor(total(0)*(defended?P.press:s.mount.hp<P.finishLine?P.finish:P.normalH));
    if(n>=P.warMin&&s.silver>=n*pack(s,0)+P.safeH){reform(0,Math.max(1,Math.ceil(sumHP(s.han)/P.groupH)),0);command(0,'war',n)}
   }
   return;
  }else{
   s.allow=true;s.keep=P.keep;
   if(!s.sheep.some(o=>o.claimed)&&total(1)<P.killX&&s.sheep.length>P.killMin)command(1,'kill')
  }
  const fall=s.season===2&&s.fallYear!==s.year;
  const t=total(1),incursion=busy(0);
  if(!s.sheep.some(o=>o.claimed)&&incursion&&pool(1).length&&t<Math.min(P.counterCap,total(0))&&s.sheep.length>P.counterMin)command(1,'kill');
  if(s.sheep.some(o=>o.claimed)||busy(1)||(!fall&&s.time-(s.last1||0)<(s.wars[1]?P.waitX:P.firstX)))return;
  if(t<(fall?P.fallX:P.normalX)||s.season===3&&t<P.snowX||incursion&&t<P.guardX)return;
  const exposed=sumHP(pool(0))<t*P.weak;
  const strong=total(0)>t*P.strong;
  if(strong&&!incursion&&s.sheep.length>P.counterSpare&&total(1)+P.kill<=limit(1))command(1,'kill');
  const n=Math.floor(total(1)*(incursion?(exposed?P.invade1:P.invade2):fall?P.invade3:exposed?P.invade4:strong?P.invade5:s.year===1?P.invade6:P.invade7));
  reform(1,Math.max(1,Math.ceil(t/P.groupX)),2);command(1,'war',n)
 }
 function tick(){
  if(s.over)return;
  s.time=++s.tick*STEP;const ticks=P.season*20;s.phase=(s.tick%ticks)*STEP;s.year=Math.min(P.years,1+Math.floor(s.tick/(4*ticks)));s.season=Math.floor(s.tick/ticks)%4;
  if(s.tick%(4*ticks)===2*ticks){
   const add=!s.x.length?0:Math.max(0,Math.min(P.autumnMax,s.sheep.length*P.autumn,limit(1)-total(1)));
   if(add>0&&s.x.length)grow(1,add);
   msg(1,'秋季集结 · 本土增兵 '+Math.floor(add)+' · 宜南下')
  }
  if(s.tick%ticks===0){if(s.season===3||!s.season&&herdCount()!==s.villages.length)clusters();hist.push([s.time,total(0),total(1),s.civ.length,s.sheep.length,s.silver].map(Math.floor))}
  if(s.season===0&&s.tick%ticks===Math.max(1,Math.min(ticks-1,Math.round(ticks*P.spawnTime))))for(const o of [...s.sheep])if(rng()<P.breed){breed(o);if(rng()<twinRate(s.year)){breed(o);s.twins++}}
  for(const o of s.sheep){
   if(o.claimed)continue;
   if((!s.season||s.season===3)&&o.nest)go(o,o.nest,STEP*(s.season?23:52));
   else{
    const h=nearest(all(0),o,v=>v.away);
    if(h&&dist(h,o)<P.lambFlee)o.a=Math.atan2(o.y-h.y,o.x-h.x);
    else if((o.think-=STEP)<0){o.a+=rr(-1,1);o.think=rr(1,3)}
    drift(o,STEP*(h?P.run:P.graze))
   }
   bounds(o,0,287)
  }













  for(const c of [...s.civ])farm(c);
  if(s.sheep.length&&s.x.length){
    s.pending=(s.pending||0)+s.sheep.length*P.growth*STEP;
    if(s.pending>=1&&pool(1).some(v=>v.mode==="home")||s.pending>=16&&s.x.length<cap(1)){grow(1,Math.max(0,Math.min(limit(1)-total(1),s.pending)));s.pending=0}
  }
  if(s.tick%(20*({8:P.easy,4:P.standard,2:P.hard}[s.level]||s.level))===0)for(const i of [0,1])if(mode!==3&&mode!==i)ai(i);
  if((s.tick-1)%Math.round(20*P.orders)===0){
   if(s.allow&&s.time>=s.burnUntil&&P.burnCount&&pool(1).some(v=>v.mode==='home'))for(const t of s.villages){
    const g=s.sheep.filter(o=>o.town===t&&dist(o,t)<P.clearLimit&&!o.claimed).slice(0,Math.max(0,Math.min(P.burnCount,s.sheep.length-s.keep)));
    if(g.length&&s.sheep.length-g.length>=s.keep&&all(0).some(h=>h.away&&dist(h,t)<P.burnDist&&h.hp>P.burnArmy)){
     s.sheep=s.sheep.filter(o=>!g.includes(o));const add=Math.min(P.burn*g.length,Math.max(0,limit(1)-total(1)));grow(1,add);s.burned+=g.length;s.burnUntil=s.time+P.burnCD;msg(-1,'坚壁清野 · 消耗 '+g.length+' 羊，增兵 '+add.toFixed(1));break
    }
   }
   orders(0);orders(1);supply()
  }
  for(const v of [...all(0),...s.x])move(v);
  for(const h of s.han)updateGuard(h);
  fight();
  for(const v of [...all(0),...s.x])capture(v);
  clean(0);clean(1);
  mobilize(0);mobilize(1);
  recover();
  for(const v of [...s.han])if(v.post&&v.hp>P.teamCap)splitGarrison(v);
  aid();rally();
  if(s.tick%2===0)for(const a of [s.han,s.x,s.sheep,s.civ])separate(a);
  for(const v of [...all(0),...s.x,...s.civ,...s.sheep])bounds(v);
  s.over=s.capital.hp<=0?(s.mount.hp<=0?'draw':'x'):s.mount.hp<=0?'han':s.tick>=ticks*4*P.years?'x':null
 }
 function restore(data){
  Object.assign(s,data.s);sides[0]=s.han;sides[1]=s.x
  if(data.rng!=null){rng.restore(data.rng);id=data.id}
 }
 return {s,restore,snapshot:()=>({s,id,rng:rng.state()}),roomForDraft,editStock,tick,command,plan,layout,cap,pool,total,all,price,count,busy,candidates,hist,limit,campCount:p=>s.han.filter(h=>h.post===p&&arrived(h)).length}
}
let cx;const cvs={width:1350,height:960};
function path(x,y,w,h,r){
 // 微信部分基础库只接受半径序列。统一使用与嘉靖相同的 arcTo 路径。
 r=Math.max(0,Math.min(w/2,h/2,r));
 if(!r){g.rect(x,y,w,h);return}
 g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()
}
const kai='"STKaiti",KaiTi,"Songti SC",SimSun,serif';
const font='"Microsoft YaHei",sans-serif';
const shade={green:'#285b37',gold:'#9a571a',blue:'#164663',red:'#922e20'};
let g,back=null;
function circle(x,y,r,col,stroke,w=1){g.beginPath();g.arc(x,y,r,0,TAU);if(col){g.fillStyle=col;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function ellipse(x,y,rx,ry,col,stroke,w=1){g.beginPath();if(g.ellipse)g.ellipse(x,y,rx,ry,0,0,TAU);else{g.save();g.translate(x,y);g.scale(rx,ry);g.arc(0,0,1,0,TAU);g.restore()}g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function box(x,y,w,h,r,col,border){g.beginPath();path(x,y,w,h,r);g.fillStyle=col;g.fill();if(border){g.lineWidth=1;g.strokeStyle=border;g.stroke()}}
function poly(p,col,st,w=1){
 g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
 if(col){g.closePath();g.fillStyle=col;g.fill()}if(st){g.lineWidth=w;g.strokeStyle=st;g.stroke()}
}
function ink(x,y,text,size,col,f=kai,bold=600,align='center',halo=''){
 g.font=bold+' '+size+'px '+f;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
 if(halo){g.lineWidth=3;g.strokeStyle=halo;g.strokeText(text,x,y)}
 g.fillStyle=col;g.fillText(text,x,y)
}
function stroke(x,y,a,b,c,w=1){poly([x,y,a,b],null,c,w)}
function flag(x,y,h,cl,dir=1){
 stroke(x,y,x,y-h,'#624426',1.6);circle(x,y-h-1,1.8,'#d5a653');
 poly([x,y-h,x+dir*17,y-h+3,x+dir*12,y-h+7,x+dir*19,y-h+13,x,y-h+10],cl);
 stroke(x+dir*2,y-h+2,x+dir*2,y-h+8,'#e9bd79',1.6)
}
function roof(x,y,w,h,c){
 poly([x-w*.52,y-3,x-w*.33,y-2,x-w*.18,y-h,x+w*.18,y-h,x+w*.33,y-2,x+w*.52,y-3,x+w*.43,y+2,x-w*.43,y+2],c,'#473a29',.9);
 stroke(x-w*.23,y-h-.5,x+w*.23,y-h-.5,'#5d4731',1.5);
 for(let j=-2;j<=2;j++)stroke(x+w*.07*j,y-h+1,x+w*.13*j,y,'#dfbc7f64',.9);
 stroke(x-w*.43,y+1.8,x+w*.43,y+1.8,'#b47943',1.5)
}
function gate(x,y,sc,colors){
 g.save();g.translate(x,y);g.scale(sc,sc);
 poly([-18,6,-15,-8,15,-8,18,6],'#8e7751','#5b492f');
 rect(-14,-7,28,11,'#bca17a');circle(0,-.3,4,'#564334');rect(-4,0,8,6,'#564334');
 rect(-12,-21,24,13,'#803e2c');for(let j=-2;j<3;j++)rect(j*4-1,-19,2,8,'#ebc479');
 roof(0,-10,39,6,colors);roof(0,-21,34,8,colors);g.restore()
}
function peak(x,y,wide,h,base,high){
 const tip=x+wide*.43;
 poly([x,y,x+.17*wide,y-h*.32,tip-8,y-h*.88,tip,y-h,tip+13,y-h*.71,x+.76*wide,y-h*.42,x+wide,y],base);
 poly([x+wide*.08,y-1,tip,y-h,tip-1,y-h*.6,tip-7,y-h*.47,tip+1,y-h*.35,tip-6,y-3],high);
 poly([tip,y-h,tip+13,y-h*.71,tip+4,y-h*.75,tip,y-h*.66,tip-4,y-h*.79,tip-12,y-h*.73],'#f4e4bbab')
}
function mountain(){
 ellipse(450,98,78,14,'#63533033');
 peak(397,92,122,77,'#51483d','#9a886b');
 peak(356,98,105,53,'#716650','#afa080');
 peak(457,102,99,62,'#685745','#aa9473');
 for(const [x,y,k] of [[419,88,.76],[480,88,.76],[450,94,1.12]]){
  g.save();g.translate(x,y);g.scale(k,k);
  ellipse(0,4,19,4,'#503b2666');rect(-15,-10,30,12,'#d4b68b');
  poly([-16,-9,0,-22,16,-9,16,-6,-16,-6],'#ecdbb0','#5d4833');rect(-15,-7,30,3,'#9d4530');rect(-4,-6,8,9,'#47352a');g.restore()
 }
 flag(450,71,37,'#9a3024',1)
}
function capital(){
 ellipse(450,571,79,14,'#7d572a30');poly([378,567,392,537,505,537,522,567,512,574,390,574],'#967658','#6b5139',1);
 rect(390,555,122,14,'#ceb184');rect(396,535,105,20,'#bd8a56');
 rect(421,514,58,35,'#995338');for(let i=-3;i<=3;i++)rect(447+i*8,519,5,22,'#e9c085');
 roof(450,523,77,16,'#3c5d58');roof(450,537,92,11,'#375350');
 for(const x of [394,506])gate(x,563,.88,'#2c5157');gate(450,571,1.2,'#284d4d');flag(418,536,32,'#345a79',-1);flag(482,536,32,'#345a79')
}
function fortBar(b,name,good){
 const x=b.x,y=b.y+(good?31:39),v=b.hp/b.max;
 box(x-65,y,130,33,5,'#2b2c21ed','#c8a965');
 ink(x-57,y+12,name,15,'#fff5d8',kai,600,'left');ink(x+56,y+12,Math.ceil(b.hp),13,'#ffe3a3','Georgia',700,'right');
 box(x-56,y+23,112,4,2,'#ffffff33');if(v>0)rect(x-56,y+23,112*v,4,good?'#8cd6c4':'#ec9270')
}
function makeMap(s){
 back=wx.createCanvas();back.width=cvs.width;back.height=cvs.height;g=back.getContext('2d');g.scale(back.width/W,back.height/H);
 const rand=seedRandom(9431),r=(a,b)=>a+rand()*(b-a);
 const bg=g.createLinearGradient(0,0,0,H);
 for(const [p,c] of [[0,'#c2c19f'],[.25,'#d8cf9d'],[.467,'#c9c195'],[.47,'#e2cc99'],[.8,'#ead6a8'],[1,'#d7bf93']])bg.addColorStop(p,c);
 rect(0,0,W,H,bg);
 for(let i=0;i<160;i++){
  const x=r(0,W),y=r(0,H),d=r(24,116),a=g.createRadialGradient(x,y,0,x,y,d);
  a.addColorStop(0,i%3?'#fff3cd25':'#6766361c');a.addColorStop(1,'#eadab000');rect(x-d,y-d,d*2,d*2,a)
 }
 g.save();g.globalAlpha=.35;
 for(let j=0;j<26;j++){let x=r(-60,W);if(x>300&&x<502)continue;peak(x,r(24,65),r(45,121),r(20,64),'#677057','#c5c39f')}
 g.restore();
 for(let i=0;i<145;i++){
  let x=r(4,898),y=r(45,280);
  stroke(x,y,x-3,y-4,'#6e723656');stroke(x,y,x+3,y-4,'#6e723656');stroke(x,y,x,y-5,'#6e723656')
 }
 for(let i=0;i<58;i++){
  const x=r(8,W),y=r(330,H);
  stroke(x,y,x+r(31,148),y+r(-6,6),'#a8834536',.8)
 }
 for(const f of s.farms){
  g.save();g.lineWidth=5;g.beginPath();g.moveTo(450,564);
  g.quadraticCurveTo(f.x+45,504,f.x,f.y);g.strokeStyle='#b58e4d55';g.stroke();
  g.strokeStyle='#fff1bc9e';g.lineWidth=3;g.stroke();g.restore()
 }
 for(let j=0;j<79;j++){
  const x=r(0,W),y=r(336,H);if(dist({x,y},s.capital)<76||s.farms.some(f=>dist(f,{x,y})<75))continue;
  const h=r(4,9);stroke(x,y,x,y-h,'#8a713b',1.5);
  ellipse(x+1,y,.8*h,2,'#735d3833');circle(x-.5,y-h,h*.63,j%2?'#79834799':'#8c974f96');circle(x+1,y-h-2,h*.48,'#b2ad696e')
 }
 ink(23,83,'塞',23,'#665c3c8d');ink(23,112,'北',23,'#665c3c8d');ink(23,493,'汉',23,'#87663890');ink(23,523,'地',23,'#87663890');
 for(const f of s.farms){
  g.save();g.translate(f.x,f.y);
  ellipse(0,0,f.rx+5,f.ry+5,'#e6d8ad65','#b59057',1.4);
  ellipse(0,0,f.rx,f.ry,['#bcc287','#bdc58c','#d2b968','#b4b18a'][s.season],'#8a874d',1.3);g.clip();
  for(let j=-90;j<120;j+=9){
   stroke(-96,j+25,96,j-25,'#85874777',2.2);
   stroke(-96,j+26.8,96,j-23.2,'#f5edaa84',1.3);
   for(let i=-8;i<9;i++){let x=i*10,y=j-x*.26;stroke(x,y,x+1.6,y-2.8,'#73752c88',1.1)}
  }
  g.restore();
  box(f.x-27,f.y-f.ry-9,54,16,4,'#737243','#f3e2aa')
 }
 rect(0,WALL-10,W,25,'#67513a4d');rect(0,WALL-9,W,17,'#826c52');rect(0,WALL-6,W,10,'#b09975');rect(0,WALL+7,W,3,'#62513a');
 for(let j=0;j<900;j+=18){rect(j,WALL-12,11,7,'#786349');rect(j,WALL-12,11,2,'#d2b68a');rect(j,WALL,1,5,'#786b52');rect(j+9,WALL+4,1,4,'#67543d')}
 for(const x of [68,258,450,642,832]){gate(x,WALL+5,.86,'#44493e');flag(x,WALL-20,19,'#8b402b')}
 box(412,312,76,21,3,'#725339','#efd698');ink(450,322,'长  城',15,'#fae8bc');
 mountain();capital();
 for(let i=0;i<14000;i++){rect(r(0,W),r(0,H),r(.35,1.65),.65,i%2?'#ffeab54a':'#65572712')}
 g=cx
}
// Warp terrain only. Units retain circular silhouettes in the portrait viewport.
let aspect=1
function marker(u,size,paint){
 const z=Math.min(1.85,Math.max(1.24,aspect))*size
 const margin=u.r&&u.r<25?(u.r+2)*z:0
 g.save();g.translate(clamp(u.x,margin,W-margin),clamp(u.y,margin/aspect,H-margin/aspect));g.scale(z,z/aspect);g.translate(-u.x,-u.y)
 paint();g.restore()
}
function token(u,key,word){marker(u,key==='c'?0.9:1.08,()=>drawToken(u,key,word))}
function drawToken(u,key,word){
 const x=u.x,y=u.y,r=u.r,pal={
   x:['#cd5e3f','#8e271b','#68251e'],c:['#52885b','#296345','#214633'],h:['#4d8cb1','#21547d','#193f64'],
   hu:['#f3c25e','#c6801b','#6d3f11'],food:['#bf8145','#86512a','#5a3d24']
 }[key];
 if(u.contacts)circle(x,y,r+4,"#ffe59a55","#f98b24",2.2);
 ellipse(x+1.5,y+3,r+1,r,'#3c291938');circle(x,y,r+1.4,'#fff2cd',pal[2],.9);
 const gr=g.createLinearGradient(x-r,y-r,x+r/2,y+r);gr.addColorStop(0,pal[0]);gr.addColorStop(1,pal[1]);circle(x,y,r,gr);
 if(key==='hu')circle(x,y,r-2,null,'#fff3b8',1.3);
 ink(x,y+.5,word,key==='hu'?21:key==='c'?15:17,key==='hu'?'#40270e':'#fff8df',kai,700);
 if(!(mode===1&&(key==='c'||key==='food'))&&(u.hp>0||key==='c'||key==='food')){
  const value=Math.max(0,Math.ceil((key==='food'?u.carry:u.hp)-1e-8)),wide=value>=100?33:25;
  let ty=y+r+5;if(ty>H-7)ty=y-r-6;
  const tx=clamp(x,wide/2+1,W-wide/2-1);box(tx-wide/2,ty-7,wide,14,3,pal[2]);ink(tx,ty+.6,value,14,'#fff9e5','Arial',600)
 }
}
function showSheep(u){
 const {x,y}=u;ellipse(x+1,y+4,10,7,'#493e2828');
 circle(x,y,9.8,'#fffbe7','#85704d',1);
 for(let i=0;i<6;i++)circle(x+Math.cos(i*TAU/6)*5.5,y+Math.sin(i*TAU/6)*5.5,4.5,'#fffae4');
 ellipse(x-5,y-1,3,1.6,'#66513a');ellipse(x+5,y-1,3,1.6,'#66513a');ellipse(x,y+1,4.4,5.6,'#564835');
 circle(x-1.8,y,.7,'#fff');circle(x+1.8,y,.7,'#fff')
}
function dotted(a,b,c,d=1){
 g.save();if(g.setLineDash)g.setLineDash([6,5]);g.lineDashOffset=-sim.s.time*15;stroke(a.x,a.y,b.x,b.y,c,d);g.restore()
}
function roundZone(u,paint){
 g.save();g.translate(u.x,u.y);g.scale(1,1/aspect);g.translate(-u.x,-u.y)
 paint();g.restore()
}
function campVisual(p,s){
 const x=p.x,y=p.y,active=p.enabled,col=active?'#255f69':'#706149';
 g.save();
 circle(x,y,K.postRadius,active?'#548b802a':'#80754c12','#fff4c1a0',4.2);
 circle(x,y,K.postRadius,null,col,1.6);
 if(g.setLineDash)g.setLineDash([6,5]);g.lineDashOffset=-s.time*13;
 circle(x,y,K.orbit,null,active?'#205b63ac':'#7b715785',1.6);g.restore();
 if(active)for(let i=0;i<4;i++){
  const a=i*TAU/4+s.time*.9+.78;
  g.save();g.translate(x+Math.cos(a)*K.orbit,y+Math.sin(a)*K.orbit);g.rotate(a);
  poly([-3,-4,0,3,3,-4],col);g.restore()
 }
}
function campBadge(p){
 const n=Math.round(sumHP(sim.s.han.filter(h=>h.post===p&&arrived(h))));
 box(p.x-25,p.y-14,50,28,4,p.enabled?'#194e53':'#6b6251','#ffe1a4');
 ink(p.x,p.y-5,p.enabled?'屯 田':'撤 驻',13,'#fff1cd');
 ink(p.x,p.y+7,p.enabled?n+'/'+P.campCap:'点按复驻',10,p.enabled&&n?'#bcf5ce':'#ffe1a4',font)
}
function render(){
 const s=sim.s;
 if(!back)makeMap(s);g=cx;g.drawImage(back,0,0,W,H);
 marker(s.mount,1,()=>fortBar(s.mount,'狼居胥山',false));marker(s.capital,1,()=>fortBar(s.capital,'长 安',true));
 for(const f of s.farms)ink(f.x,f.y-f.ry,'田 '+sim.count(f)+'/'+K.maxFam,11,'#fff8d3',font);
 for(const f of s.posts)roundZone(f,()=>campVisual(f,s));
 for(const h of s.han)if(h.post&&!arrived(h))dotted(h,h.post,'#2f606d99',1.5);

 if(!s.season||s.season===3)for(const t of s.villages)roundZone(t,()=>circle(t.x,t.y,65,'#ffe06b18','#79633388',1.3));
 if(mode!==1)for(const c of s.civ)if(c.trip!=='work')dotted(c,c.trip==='out'?c.to:c.home,'#835528b0',1.6);
 for(const v of [...s.han,...s.x])if(v.mode==='back'&&mode!==1-v.i)dotted(v,{x:v.x,y:300},'#9b421e',1.6);
 for(const o of s.sheep)marker(o,0.85,()=>showSheep(o));
 for(const c of s.civ)token(c,c.trip==='work'?'c':'food',c.trip==='work'?'民':c.trip==='out'?'粮':'返');
 for(const f of s.posts)marker(f,1,()=>campBadge(f));
 for(const v of s.x){
  if(v.sprint>0&&v.away){
   for(let j=-1;j<=1;j++)stroke(v.x-8*v.side+6*j,v.y+10,v.x-24*v.side+6*j,v.y+35,'#ba562bc2',2.6);
   ink(clamp(v.x,24,W-24),v.y-24,'疾退',15,'#a5331c',kai,700,'center','#fff3d4')
  }
  token(v,'x',v.mode==='home'?'匈':v.unit);if(mode!==0&&v.cargo)circle(v.x+11,v.y-10,4.5,'#ffe398','#7f4226')}
 for(const h of s.han){
  token(h,'h',h.mode==='home'?'汉':h.unit);
  if(guardActive(h,s)){
   const x=h.x-12,y=h.y-12;
   circle(x,y,8,'#1e594b','#ffdc85',1.4);
   ink(x,y+.4,'守',11,'#fff4c7',kai,700);
   if(!h.inCamp)ink(h.x+10,h.y-19,Math.ceil((h.guardUntil-s.tick)*STEP)+'s',11,'#173e34','Arial',700,'center','#ffedc9')
  }
 }
 if(s.hero)token(s.hero,'hu','霍');
 for(const v of [...sim.all(0),...s.x])if(v.prize){
  const x=clamp(v.x,24,W-24),y=v.y<40?v.y+32:v.y-27;
  box(x-21,y-6,42,13,3,'#302b22');
  ink(x,y,v.i?'劫掠中':'夺羊中',10,'#fff4d2',kai,700);
  box(x-20,y+7,40,4,2,'#392e23');box(x-20,y+7,40*v.progress,4,2,'#fbd258')
 }
 if(!running&&!s.over){
   box(10,10,101,24,4,'#26372ec7');ink(60,22,started?'推 演 暂 停':'尚 未 开 战',14,'#ffefca')
 }
}
let sim,running=false,started=false,speed=1,stamp=0,acc=0,mode=0,ratio=75,accept,resume,timer,last=0;
const fmt=n=>Math.floor(n+1e-7),one=n=>n.toFixed(1),time=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>('0'+n).slice(-2)).join(':');
function draw(context,game,side,playing,ratio=1){
 aspect=ratio;
 cx=context;mode=side;running=playing;started=true;
 if(game!==sim||game.s.season!==draw.season||game.s.farms.length!==draw.fields)back=null;
 sim=game;draw.season=game.s.season;draw.fields=game.s.farms.length;render()
}
module.exports={makeGame,draw,P,strategies,foodLife}
