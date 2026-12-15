'use strict';

// —— 场地与规则常量（与原型一致，逻辑坐标系 800×600）——
const FIELD_H = 600;
// 场地逻辑宽度：按屏幕可用区域宽高比动态加宽，让画面严丝合缝无横向空白
// （清流半径上限 = 短边 1/3 的设定不受影响，短边恒为 600）
let FIELD_W = 800;
try {
  const sysInfo = wx.getSystemInfoSync();
  const availW = sysInfo.windowWidth - 162;  // 减去侧栏与两侧空隙
  const availH = sysInfo.windowHeight - 8;
  if (availH > 0) {
    const need = Math.round(FIELD_H * availW / availH);
    if (need > FIELD_W) FIELD_W = Math.min(need, 1600);
  }
} catch (e) {}
const rate = 60;                       // 模拟帧率（tick/秒）
const reignLifetime = 10 * 60 * rate;  // 寿命 10 分钟
const citizenLimit = 150;
const baseBirthChance = 0.8;
const palaceBirthReduction = 0.3;
const recoveryDelay = 3;
const recoveryPopulation = 4;
const haiLifetime = 18;
// 海瑞离场冷却：10.37 秒起步，每座宫殿 +2.59 秒（宫殿越多，清官来得越慢）
const haiCooldownBase = 10.37;
const haiCooldownPerPalace = 2.59;
const yanGrowth = 2;
const yanMaxRadius = 40 * Math.cbrt(2);
const yanSplitRadius = 28;
// 分裂财富阈值：严阁老私银需 ≥ 清流持银 × (10% + 3% × 宫殿数)，总比例最高 20%
const yanSplitBaseRatio = 0.1;
const yanSplitPalaceRatio = 0.03;
const yanSplitRatioCap = 0.2;
// 分裂代价：成功分裂时本体私银的 30% 由子体继承（子体以此私银起步）
const yanSplitCostRatio = 0.3;
// 阈值保底：清流持银尚少的前期，分裂至少需要攒够这个数的私银
const yanSplitFloorSilver = 300;
// 严党灭绝（全部被查办）后，间隔该秒数会有新的严阁老死灰复燃
const yanRespawnDelay = 8;
const yanParentRadius = 22;
const palacePrices = [300, 4700, 45000, 450000, 1500000, 2000000];
const alchemyPrices = [1000000, 2000000, 3000000];
const silverPerCitizen = 10;
const qingRadiusFractions = [0.8, 0.84, 0.88, 0.92, 0.96, 1, 1];
const qingMaxRadius = Math.min(FIELD_W, FIELD_H) / 3;
const protectedBirthCooldown = 3 * rate;
const protectionFeeCooldown = 3 * rate;
const citizenWealthCaps = [30, 750, 3750, 18750, 33000, 66000, 100000];
const daoStartingCooldown = 12.5 * rate;
const daoCooldownReduction = 1.5 * rate;
const overflowRetention = 0.26;
const shelterTheftRate = 0.2;
const shelterTakeAllBelow = 100;
const shelterRadius = 26;
const shelterNewcomers = 10;
const startingSilver = 15;
const shrinkPerSecond = 0.9;
const recoveryFraction = 0.35;
const palaceOrbitRadius = 108;

const roles = {
  civ: { radius: 12, speed: 2, fill: '#82c2ac', ink: '#163d35', label: '民', line: '#256c62' },
  yan: { radius: 16, speed: 2.5, fill: '#cb6b58', ink: '#43251f', label: '严', line: '#9e4035' },
  hai: { radius: 20, speed: 3.9, fill: '#f0c978', ink: '#493219', label: '海', line: '#9c6a12' }
};
const policies = {
  palace: { name: '造宫殿', duration: 10 * rate, cooldown: 10 * rate },
  dao: { name: '倒严', duration: 10 * rate }
};
const roleNames = Object.keys(roles);

const state = {
  balls: [], tick: 0, policy: null, policyEnd: 0,
  ready: { palace: 0, dao: 0 },
  haiReady: 0, history: [], silver: startingSilver, yanRespawnAt: 0,
  lowPopulationSince: null, palacesBuilt: 0,
  alchemySteps: 0, palaceSpent: 0, alchemySpent: 0,
  shelters: [], placingShelter: false,
  qing: null, protectedContacts: new Map(),
  speed: 2, paused: false, reliefStatus: ''
};

function spawn(type, x, y, newborn, worth) {
  if (newborn === undefined) newborn = false;
  if (worth === undefined) worth = silverPerCitizen;
  if (type === 'civ' && ballsOf('civ').length >= citizenLimit) return null;
  const role = roles[type];
  const angle = Math.random() * Math.PI * 2;
  const ball = {
    type: type,
    radius: role.radius, pace: role.speed,
    x: x === undefined ? role.radius + Math.random() * (FIELD_W - 2 * role.radius) : x,
    y: y === undefined ? role.radius + Math.random() * (FIELD_H - 2 * role.radius) : y,
    vx: Math.cos(angle) * role.speed, vy: Math.sin(angle) * role.speed,
    mature: newborn ? state.tick + 1.5 * rate : state.tick, loot: 0,
    worth: Math.min(worth, citizenWealthCap()),
    nextProtectedBirth: 0, nextProtectionFee: 0,
    expires: type === 'hai' ? state.tick + haiLifetime * rate : Infinity
  };
  contain(ball);
  state.balls.push(ball);
  return ball;
}

function ballsOf(type) {
  const out = [];
  for (const b of state.balls) if (b.type === type) out.push(b);
  return out;
}

function reset() {
  state.balls = [];
  state.tick = 0;
  state.silver = startingSilver;
  state.palacesBuilt = 0;
  const angle = Math.random() * Math.PI * 2;
  state.qing = {
    x: FIELD_W / 2, y: FIELD_H / 2, radius: 12, silver: 0, pace: roles.yan.speed,
    vx: Math.cos(angle) * roles.yan.speed, vy: Math.sin(angle) * roles.yan.speed
  };
  state.protectedContacts = new Map();
  state.alchemySteps = 0;
  state.palaceSpent = 0;
  state.alchemySpent = 0;
  state.shelters = [];
  state.placingShelter = false;
  state.lowPopulationSince = null;
  state.policy = null;
  state.policyEnd = 0;
  state.ready = { palace: 0, dao: 0 };
  state.reliefStatus = '';
  state.haiReady = 0;
  state.yanRespawnAt = 0;
  state.history = [];
  state.speed = 2;
  state.paused = false;
  for (let i = 0; i < 15; i++) spawn('civ');
  for (let i = 0; i < 2; i++) spawn('yan');
  state.history.push(population());
}

function contain(ball) {
  const r = ball.radius;
  if (ball.x < r || ball.x > FIELD_W - r) {
    ball.x = Math.max(r, Math.min(FIELD_W - r, ball.x));
    ball.vx = ball.x === r ? Math.abs(ball.vx) : -Math.abs(ball.vx);
  }
  if (ball.y < r || ball.y > FIELD_H - r) {
    ball.y = Math.max(r, Math.min(FIELD_H - r, ball.y));
    ball.vy = ball.y === r ? Math.abs(ball.vy) : -Math.abs(ball.vy);
  }
}

function population() {
  const counts = { civ: 0, yan: 0, hai: 0 };
  for (const ball of state.balls) counts[ball.type]++;
  return counts;
}

function bounce(a, b, nx, ny, overlap, approach) {
  a.x -= nx * overlap / 2;
  a.y -= ny * overlap / 2;
  b.x += nx * overlap / 2;
  b.y += ny * overlap / 2;
  if (approach > 0) {
    a.vx -= approach * nx;
    a.vy -= approach * ny;
    b.vx += approach * nx;
    b.vy += approach * ny;
    const pair = [a, b];
    for (const ball of pair) {
      const pace = Math.hypot(ball.vx, ball.vy);
      if (pace > 0) {
        ball.vx *= ball.pace / pace;
        ball.vy *= ball.pace / pace;
      } else {
        ball.vx = (ball === a ? -nx : nx) * ball.pace;
        ball.vy = (ball === a ? -ny : ny) * ball.pace;
      }
    }
  }
  contain(a);
  contain(b);
}

function qingRadius() {
  return qingMaxRadius * qingRadiusFractions[state.palacesBuilt];
}

function isProtected(citizen) {
  const q = state.qing;
  return Math.hypot(citizen.x - q.x, citizen.y - q.y) <= qingRadius() + citizen.radius;
}

function inheritanceRatio() {
  const s = state.qing.silver;
  return 1.5 + 8.5 * s / (s + 150);
}

function citizenWealthCap() {
  return citizenWealthCaps[state.palacesBuilt];
}

function addCitizenWealth(citizen, amount) {
  citizen.worth = Math.min(citizen.worth + amount, citizenWealthCap());
}

function collisions() {
  const births = [];
  const purges = [];
  const nextContacts = new Map();
  const cellSize = Math.ceil(2 * yanMaxRadius);
  const columns = Math.ceil(FIELD_W / cellSize);
  const rows = Math.ceil(FIELD_H / cellSize);
  const cells = [];
  for (let i = 0; i < columns * rows; i++) cells.push([]);
  const locations = state.balls.map(function (ball, index) {
    const column = Math.floor(ball.x / cellSize);
    const row = Math.floor(ball.y / cellSize);
    if (!ball.dead) cells[row * columns + column].push(index);
    return { column: column, row: row };
  });
  const balls = state.balls;
  for (let i = 0; i < balls.length; i++) {
    const a = balls[i];
    if (a.dead) continue;
    const loc = locations[i];
    const nearby = [];
    for (let y = Math.max(0, loc.row - 1); y <= Math.min(rows - 1, loc.row + 1); y++) {
      for (let x = Math.max(0, loc.column - 1); x <= Math.min(columns - 1, loc.column + 1); x++) {
        const cell = cells[y * columns + x];
        for (const j of cell) if (j > i) nearby.push(j);
      }
    }
    nearby.sort(function (p, q) { return p - q; });
    for (const j of nearby) {
      if (a.dead) break;
      const b = balls[j];
      if (b.dead) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const touching = a.radius + b.radius;
      const distanceSquared = dx * dx + dy * dy;
      if (distanceSquared > touching * touching) continue;
      const yan = a.type === 'yan' ? a : b.type === 'yan' ? b : null;
      if (yan && a.type !== b.type) {
        const other = yan === a ? b : a;
        if (other.type === 'hai') {
          yan.dead = true;
          purges.push(yan);
        }
        else if (isProtected(other)) {
          if (!nextContacts.has(other)) nextContacts.set(other, new Set());
          nextContacts.get(other).add(yan);
          const contacted = state.protectedContacts.get(other);
          if (state.tick >= other.nextProtectionFee && !(contacted && contacted.has(yan))) {
            const payment = other.worth / 2;
            other.worth -= payment;
            state.qing.silver += payment;
            other.nextProtectionFee = state.tick + protectionFeeCooldown;
          }
          const distance = Math.sqrt(distanceSquared);
          const nx = distance ? dx / distance : 1;
          const ny = distance ? dy / distance : 0;
          const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          bounce(a, b, nx, ny, touching - distance, approach);
        }
        else {
          other.dead = true;
          yan.loot += other.worth;
          yan.radius = Math.min(yanMaxRadius, yan.radius + yanGrowth);
          // 50% 概率吞食后保持原方向，避免严阁老被挤在边缘遭海瑞团灭
          if (Math.random() < 0.5) {
            const length = Math.hypot(other.x - yan.x, other.y - yan.y);
            if (length) {
              const nx = (other.x - yan.x) / length;
              const ny = (other.y - yan.y) / length;
              const projection = yan.vx * nx + yan.vy * ny;
              yan.vx -= 2 * projection * nx;
              yan.vy -= 2 * projection * ny;
            } else {
              yan.vx *= -1;
              yan.vy *= -1;
            }
          }
          contain(yan);
        }
        continue;
      }
      if (a.type === 'hai' || b.type === 'hai') continue;
      const distance = Math.sqrt(distanceSquared);
      const nx = distance ? dx / distance : 1;
      const ny = distance ? dy / distance : 0;
      const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (a.type === 'civ' && b.type === 'civ' && approach > 0 &&
          state.tick >= a.mature && state.tick >= b.mature) {
        const twins = state.policy === 'dao' && Math.random() < 0.5;
        const chance = state.policy === 'palace' ? baseBirthChance * (1 - palaceBirthReduction) : baseBirthChance;
        if (twins || Math.random() < chance) births.push({ a: a, b: b, twins: twins });
      }
      bounce(a, b, nx, ny, touching - distance, approach);
    }
  }
  state.protectedContacts = nextContacts;
  state.balls = state.balls.filter(function (ball) { return !ball.dead; });
  for (const yan of purges) {
    const sizeRatio = yan.radius / roles.civ.radius;
    const restored = Math.max(1, Math.round(recoveryFraction * sizeRatio * sizeRatio * sizeRatio));
    const recipients = [];
    for (let index = 0; index < restored; index++) {
      const angle = index * 2 * Math.PI / restored;
      const distance = yan.radius + roles.civ.radius;
      const citizen = spawn('civ', yan.x + Math.cos(angle) * distance, yan.y + Math.sin(angle) * distance, true);
      if (!citizen) break;
      recipients.push(citizen);
    }
    if (!recipients.length) {
      const near = ballsOf('civ').sort(function (p, q) {
        return Math.hypot(p.x - yan.x, p.y - yan.y) - Math.hypot(q.x - yan.x, q.y - yan.y);
      }).slice(0, restored);
      for (const c of near) recipients.push(c);
    }
    const refund = yan.loot * 0.5 / recipients.length;
    for (const citizen of recipients) addCitizenWealth(citizen, refund);
  }
  if (!births.length) return;
  const citizens = ballsOf('civ');
  for (const item of births) {
    const a = item.a, b = item.b, twins = item.twins;
    const inherit = !a.dead && !b.dead && isProtected(a) && isProtected(b) &&
      state.tick >= a.nextProtectedBirth && state.tick >= b.nextProtectedBirth;
    const worth = inherit ? Math.min(citizenWealthCap(), (a.worth + b.worth) * inheritanceRatio()) : silverPerCitizen;
    settleBirth(a, worth, citizens);
    if (inherit) { a.nextProtectedBirth = state.tick + protectedBirthCooldown; b.nextProtectedBirth = state.tick + protectedBirthCooldown; }
    if (twins) settleBirth(b, worth, citizens);
  }
}

function settleBirth(parent, worth, citizens) {
  if (citizens.length < citizenLimit) {
    const baby = spawn('civ', parent.x, parent.y, true, worth);
    if (baby) citizens.push(baby);
    return;
  }
  const share = Math.floor(worth * overflowRetention / citizens.length);
  if (!share) return;
  for (const citizen of citizens) addCitizenWealth(citizen, share);
}

// 分裂阈值换算：变量为清流持银与宫殿数；宫殿系数 3%/座、总比例封顶 20%
// 前期清流持银接近 0 时由保底金额（300 两）兜底
function yanSplitThreshold() {
  const ratio = Math.min(yanSplitRatioCap, yanSplitBaseRatio + yanSplitPalaceRatio * state.palacesBuilt);
  return Math.max(yanSplitFloorSilver, state.qing.silver * ratio);
}

// 海瑞登场判定用：严党总私银 与 平民总身价（身价只算积累的私银，不含出生本体）
function yanTotalWorth() {
  let sum = 0;
  for (const ball of state.balls) if (ball.type === 'yan') sum += ball.loot;
  return sum;
}

function civTotalWorth() {
  let sum = 0;
  for (const ball of state.balls) if (ball.type === 'civ') sum += ball.worth;
  return sum;
}

function reproduceYan() {
  const snapshot = state.balls.slice();
  for (const parent of snapshot) {
    if (parent.type !== 'yan' || parent.radius < yanSplitRadius) continue;
    if (parent.loot < yanSplitThreshold()) continue;
    const spacing = yanParentRadius + roles.yan.radius + 2;
    const offsetX = -parent.vy * spacing / parent.pace;
    const offsetY = parent.vx * spacing / parent.pace;
    const r = roles.yan.radius;
    const sideFits = parent.x + offsetX >= r && parent.x + offsetX <= FIELD_W - r &&
      parent.y + offsetY >= r && parent.y + offsetY <= FIELD_H - r;
    const side = sideFits ? 1 : -1;
    const child = spawn('yan', parent.x + side * offsetX, parent.y + side * offsetY);
    if (!child) continue;
    // 分裂代价：本体私银的 30% 由子体继承，子体以此私银起步
    child.loot = parent.loot * yanSplitCostRatio;
    parent.loot -= child.loot;
    parent.radius = yanParentRadius;
  }
}

function shrinkYan(ball) {
  const initialRadius = roles.yan.radius;
  const nextRadius = ball.radius - shrinkPerSecond / rate;
  const remainingRadius = nextRadius < initialRadius ? 0 : nextRadius;
  const seized = ball.loot * (1 - Math.pow(remainingRadius / ball.radius, 3));
  state.silver += seized;
  ball.loot -= seized;
  if (remainingRadius) ball.radius = remainingRadius;
  else ball.dead = true;
}

function steerAroundPalace(ball) {
  const dx = ball.x - FIELD_W / 2;
  const dy = ball.y - FIELD_H / 2;
  const distance = Math.hypot(dx, dy);
  const nx = distance ? dx / distance : 1;
  const ny = distance ? dy / distance : 0;
  const correction = Math.max(-1.4, Math.min(1.4, (palaceOrbitRadius - distance) / 42));
  const target = Math.atan2(nx + ny * correction, -ny + nx * correction);
  const heading = Math.atan2(ball.vy, ball.vx);
  const turn = Math.atan2(Math.sin(target - heading), Math.cos(target - heading));
  const next = heading + Math.max(-0.13, Math.min(0.13, turn));
  ball.vx = Math.cos(next) * ball.pace;
  ball.vy = Math.sin(next) * ball.pace;
}

function recoverCitizens(counts) {
  if (counts.civ >= 2) {
    state.lowPopulationSince = null;
    return;
  }
  if (state.lowPopulationSince === null) state.lowPopulationSince = state.tick;
  if (state.tick - state.lowPopulationSince < recoveryDelay * rate) return;
  moveInCitizens(recoveryPopulation - counts.civ);
  counts.civ = recoveryPopulation;
  state.lowPopulationSince = null;
}

function moveInCitizens(newcomers) {
  const predators = ballsOf('yan');
  const q = state.qing;
  let safest = { x: q.x, y: q.y, clearance: -Infinity };
  for (let x = 64; x <= FIELD_W - 64; x += 96) {
    for (let y = 64; y <= FIELD_H - 64; y += 96) {
      if (Math.hypot(x - q.x, y - q.y) > qingRadius() - 27) continue;
      let clearance = Infinity;
      for (const ball of predators) clearance = Math.min(clearance, Math.hypot(ball.x - x, ball.y - y) - ball.radius);
      if (clearance > safest.clearance) safest = { x: x, y: y, clearance: clearance };
    }
  }
  spawnCitizenGroup(newcomers, safest.x, safest.y, 27);
}

function spawnCitizenGroup(newcomers, x, y, spread) {
  for (let index = 0; index < newcomers; index++) {
    const angle = index * 2 * Math.PI / newcomers;
    spawn('civ', x + spread * Math.cos(angle), y + spread * Math.sin(angle), true);
  }
}

function updateShelters(counts) {
  if (!state.shelters.length) return;
  const visitors = state.balls.slice();
  for (const shelter of state.shelters) {
    const contacts = new Set();
    for (const ball of visitors) {
      if (shelter.silver <= 1e-8) break;
      if (ball.type === 'hai' ||
          Math.hypot(ball.x - shelter.x, ball.y - shelter.y) > ball.radius + shelterRadius) continue;
      contacts.add(ball);
      if (shelter.contacts.has(ball) || state.tick < ball.mature) continue;
      if (ball.type === 'yan') {
        const stolen = shelter.silver < shelterTakeAllBelow ? shelter.silver : shelter.silver * shelterTheftRate;
        shelter.silver -= stolen;
        ball.loot += stolen;
        state.reliefStatus = '严阁老截走 ' + formatSilver.format(stolen) + ' 两银子，棚内余 ' + formatSilver.format(shelter.silver) + ' 两';
      } else {
        const newcomers = Math.min(shelterNewcomers, citizenLimit - counts.civ);
        spawnCitizenGroup(newcomers, shelter.x, shelter.y, 44);
        counts.civ += newcomers;
        const payment = distributeShelterSilver(shelter);
        if (!payment && !newcomers) continue;
        ball.mature = state.tick + 1.5 * rate;
        state.reliefStatus = '平民领取赈粮，新增 ' + newcomers + ' 人 · 棚内支出 ' + formatSilver.format(payment) + ' 两';
      }
    }
    shelter.contacts = contacts;
  }
  state.shelters = state.shelters.filter(function (shelter) { return shelter.silver > 1e-8; });
}

function distributeShelterSilver(shelter) {
  const cap = citizenWealthCap();
  const recipients = state.balls.filter(function (ball) {
    return ball.type === 'civ' && !ball.dead && ball.worth < cap;
  }).sort(function (a, b) { return b.worth - a.worth; });
  let capacity = 0;
  for (const citizen of recipients) capacity += cap - citizen.worth;
  const payment = Math.min(shelter.total * 0.02, shelter.silver, capacity);
  let remaining = payment;
  for (let i = 0; i < recipients.length; i++) {
    const citizen = recipients[i];
    const share = Math.min(cap - citizen.worth, remaining / (recipients.length - i));
    addCitizenWealth(citizen, share);
    remaining -= share;
  }
  shelter.silver -= payment;
  return payment;
}

function collideQingWithHai() {
  let hai = null;
  for (const ball of state.balls) if (ball.type === 'hai' && !ball.dead) { hai = ball; break; }
  if (!hai) return;
  const q = state.qing;
  const dx = hai.x - q.x;
  const dy = hai.y - q.y;
  const distance = Math.hypot(dx, dy);
  const overlap = q.radius + hai.radius - distance;
  if (overlap < 0) return;
  const nx = distance ? dx / distance : 1;
  const ny = distance ? dy / distance : 0;
  const approach = (q.vx - hai.vx) * nx + (q.vy - hai.vy) * ny;
  bounce(q, hai, nx, ny, overlap, approach);
}

function currentEnding() {
  if (state.alchemySteps === alchemyPrices.length) return 'ascended';
  return state.tick >= reignLifetime ? 'died' : '';
}

function canSpend(cost) {
  return !state.paused && !currentEnding() && cost !== undefined && state.silver + 1e-8 >= cost;
}

function palacePrice() {
  return palacePrices[state.palacesBuilt];
}

function palaceDraftRate(price) {
  const firstPrice = palacePrices[0];
  const lastPrice = palacePrices[palacePrices.length - 1];
  const costScale = Math.log(price / firstPrice) / Math.log(lastPrice / firstPrice);
  return Math.round(1 + 4 * costScale);
}

function draftCitizens(limit) {
  const citizens = ballsOf('civ');
  const count = Math.min(limit, citizens.length);
  for (let i = 0; i < count; i++) {
    const picked = Math.floor(Math.random() * citizens.length);
    citizens[picked].dead = true;
    citizens[picked] = citizens[citizens.length - 1];
    citizens.pop();
  }
}

function shelterPrice() {
  const price = palacePrice();
  return (price === undefined ? palacePrices[palacePrices.length - 1] : price) / 2;
}

function alchemyPrice() {
  return alchemyPrices[state.alchemySteps];
}

function canEnactPolicy(id) {
  return !state.policy && state.tick >= state.ready[id] && canSpend(id === 'palace' ? palacePrice() : 0);
}

function daoCooldown() {
  return Math.max(policies.dao.duration, daoStartingCooldown - state.palacesBuilt * daoCooldownReduction);
}

function enactPolicy(id) {
  if (!canEnactPolicy(id)) return false;
  if (id === 'palace') {
    const cost = palacePrice();
    state.silver = Math.max(0, state.silver - cost);
    state.palaceSpent += cost;
    const previousDaoCooldown = daoCooldown();
    state.palacesBuilt++;
    if (state.ready.dao > state.tick) {
      state.ready.dao = Math.max(state.tick, state.ready.dao - (previousDaoCooldown - daoCooldown()));
    }
  }
  const details = policies[id];
  state.policy = id;
  state.policyEnd = state.tick + details.duration;
  state.ready[id] = state.policyEnd + (id === 'dao' ? daoCooldown() : details.cooldown);
  return true;
}

function toggleRelief() {
  if (!state.placingShelter && !canSpend(shelterPrice())) return false;
  state.placingShelter = !state.placingShelter;
  return true;
}

function placeShelter(x, y) {
  const cost = shelterPrice();
  if (!state.placingShelter || !canSpend(cost)) return false;
  state.shelters.push({
    x: Math.max(shelterRadius, Math.min(FIELD_W - shelterRadius, x)),
    y: Math.max(shelterRadius, Math.min(FIELD_H - shelterRadius, y)),
    silver: cost, total: cost, contacts: new Set()
  });
  state.silver = Math.max(0, state.silver - cost);
  state.placingShelter = false;
  state.reliefStatus = '已开棚 · 拨入 ' + formatSilver.format(cost) + ' 两银子';
  return true;
}

function doAlchemy() {
  const cost = alchemyPrices[state.alchemySteps];
  if (state.palacesBuilt < palacePrices.length || !canSpend(cost)) return false;
  state.silver = Math.max(0, state.silver - cost);
  state.alchemySpent += cost;
  state.alchemySteps++;
  return true;
}

function recruitYan() {
  const cost = recruitCost();
  if (!canSpend(cost)) return false;
  if (!spawn('yan', undefined, undefined, false, 0)) return false;
  state.silver = Math.max(0, state.silver - cost);
  return true;
}

// 增补严阁老价格：下一座宫殿造价的 1/5；六座宫殿全部盖完后按第六座造价的 1/5 收取
function recruitCost() {
  const base = state.palacesBuilt < palacePrices.length
    ? palacePrices[state.palacesBuilt]
    : palacePrices[palacePrices.length - 1];
  return base / 5;
}

function setSpeed(v) {
  state.speed = v;
}

function togglePause() {
  state.paused = !state.paused;
}

function step() {
  state.tick++;
  const q = state.qing;
  q.x += q.vx;
  q.y += q.vy;
  contain(q);
  for (const ball of state.balls) {
    if (state.tick >= ball.expires) {
      ball.dead = true;
      state.haiReady = state.tick + (haiCooldownBase + haiCooldownPerPalace * state.palacesBuilt) * rate;
      continue;
    }
    if (ball.type === 'yan' && state.policy === 'dao') {
      shrinkYan(ball);
      if (ball.dead) continue;
    }
    if (ball.type === 'yan' && state.policy === 'palace') steerAroundPalace(ball);
    ball.x += ball.vx;
    ball.y += ball.vy;
    contain(ball);
  }
  if (state.policy === 'palace' && (state.policyEnd - state.tick) % rate === 0) {
    draftCitizens(palaceDraftRate(palacePrices[state.palacesBuilt - 1]));
  }
  if (state.policy && state.tick >= state.policyEnd) state.policy = null;
  collideQingWithHai();
  collisions();
  reproduceYan();
  const counts = population();
  updateShelters(counts);
  recoverCitizens(counts);
  if (!counts.hai && state.tick >= state.haiReady && counts.civ >= 1) {
    // 价值判定：严党总私银 ≥ 平民总身价 × 50% 时海瑞登场（原 30%，加严后更难触发）
    const yanWorth = yanTotalWorth();
    if (yanWorth > 0 && yanWorth * 10 >= civTotalWorth() * 5) {
      spawn('hai');
      counts.hai = 1;
    }
  }
  // 严党灭绝后死灰复燃（国库收入依赖查抄严党，灭绝即死局）
  if (!counts.yan) {
    if (!state.yanRespawnAt) {
      state.yanRespawnAt = state.tick + yanRespawnDelay * rate;
    } else if (state.tick >= state.yanRespawnAt) {
      if (spawn('yan')) state.yanRespawnAt = 0;
    }
  } else {
    state.yanRespawnAt = 0;
  }
  if (state.tick % rate === 0) {
    state.history.push(counts);
    if (state.history.length > 61) state.history.shift();
  }
}

// —— 数字格式化（小游戏环境无 Intl，手动实现）——
function groupDigits(str) {
  return str.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
const formatNumber = {
  format: function (v) { return groupDigits(String(Math.floor(v))); }
};
const formatSilver = {
  format: function (v) {
    const rounded = Math.round(v * 100) / 100;
    let s = rounded.toFixed(2);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return groupDigits(s);
  }
};
function compactWorth(worth) {
  if (worth < 1000) return String(Math.floor(worth));
  const expStr = worth.toExponential();
  const parts = expStr.split('e+');
  const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  let out = parts[0][0] + '×10';
  for (const digit of parts[1]) out += superscripts[Number(digit)];
  return out;
}

function seconds(until) {
  return (Math.max(0, until - state.tick) / rate).toFixed(1) + ' 秒';
}

module.exports = {
  FIELD_W: FIELD_W, FIELD_H: FIELD_H, rate: rate,
  reignLifetime: reignLifetime, citizenLimit: citizenLimit,
  palacePrices: palacePrices, alchemyPrices: alchemyPrices,
  shelterRadius: shelterRadius, shelterNewcomers: shelterNewcomers,
  shelterTheftRate: shelterTheftRate, recoveryDelay: recoveryDelay,
  roles: roles, policies: policies, roleNames: roleNames,
  state: state,
  spawn: spawn, reset: reset, step: step, population: population,
  currentEnding: currentEnding, canSpend: canSpend,
  canEnactPolicy: canEnactPolicy, palacePrice: palacePrice,
  shelterPrice: shelterPrice, alchemyPrice: alchemyPrice,
  palaceDraftRate: palaceDraftRate, daoCooldown: daoCooldown,
  qingRadius: qingRadius, citizenWealthCap: citizenWealthCap,
  inheritanceRatio: inheritanceRatio, yanSplitThreshold: yanSplitThreshold,
  enactPolicy: enactPolicy, toggleRelief: toggleRelief,
  placeShelter: placeShelter, doAlchemy: doAlchemy,
  recruitYan: recruitYan, recruitCost: recruitCost, setSpeed: setSpeed, togglePause: togglePause,
  seconds: seconds, formatNumber: formatNumber, formatSilver: formatSilver,
  compactWorth: compactWorth
};
