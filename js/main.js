'use strict';
const sim = require('./sim.js');
const state = sim.state;

// —— 画布初始化 ——
let sys = null;
try { sys = wx.getSystemInfoSync(); } catch (e) { sys = null; }
const W = (sys && sys.windowWidth) || 667;
const H = (sys && sys.windowHeight) || 375;
const dpr = (sys && sys.pixelRatio) || 2;

const canvas = wx.createCanvas();
canvas.width = Math.floor(W * dpr);
canvas.height = Math.floor(H * dpr);
const ctx = canvas.getContext('2d');

const raf = typeof requestAnimationFrame === 'function'
  ? requestAnimationFrame
  : canvas.requestAnimationFrame.bind(canvas);

// —— 封面立绘 ——
let coverImg = null;
try {
  coverImg = wx.createImage();
  coverImg.src = 'images/cover.jpg';
} catch (e) { coverImg = null; }

// —— 结局立绘（Q 版嘉靖：飞升 / 驾崩）——
let qingImg = null;
let failImg = null;
try {
  qingImg = wx.createImage();
  qingImg.src = 'images/feisheng.jpg';
} catch (e) { qingImg = null; }
try {
  failImg = wx.createImage();
  failImg.src = 'images/jiabeng.jpg';
} catch (e) { failImg = null; }

// —— 配色（与原型一致）——
const COLORS = {
  bg: '#eae1cf', paper: '#f5efe2', ink: '#29281f', muted: '#655f50',
  line: '#c9baa1', red: '#9e4035', green: '#256c62', gold: '#9c6a12',
  darkBtn: '#323b32', btnText: '#fff7e6',
  fieldPad: '#303930', fieldBorder: '#1b271e'
};

// —— 布局：横屏，左侧大场地 + 右侧栏（还原原型桌面布局）——
const layout = { buttons: [], speedOpts: [] };
let screen = 'cover'; // 'cover' 封面 | 'game' 游戏
let helpOpen = false;
let speedOpen = false;
let endingAt = 0;
let lastEnding = '';
const SPEEDS = [0.5, 1, 2, 4, 8, 16];
let speedIdx = 2; // 默认二倍速

// —— 好友排行榜（开放数据域）——
// 排名规则：飞升后剩余时间多者高 → 相同则国库银两多者高 → 再相同先完成者高
let rankOpen = false;
let odctx = null;
try { odctx = wx.getOpenDataContext(); } catch (e) { odctx = null; }

function reportScore() {
  const record = {
    r: Math.max(0, (sim.reignLifetime - state.tick) / sim.rate),  // 剩余秒数
    m: Math.floor(state.silver + 1e-8),                            // 飞升时国库银两
    t: Math.floor(Date.now() / 1000)                               // 完成时间戳
  };
  try {
    wx.setUserCloudStorage({
      KVDataList: [{ key: 'jiajing_score', value: JSON.stringify(record) }]
    });
  } catch (e) {}
}

function openRank() {
  rankOpen = true;
  if (odctx) { try { odctx.postMessage({ type: 'refresh' }); } catch (e) {} }
}

function computeLayout() {
  const pad = 4;   // 场地与屏幕左缘的小空隙
  const gap = 5;   // 场地与右侧菜单的空隙
  const edge = 4;  // 菜单与屏幕右缘的小空隙

  const sidebarW = Math.min(150, Math.max(120, W * 0.23));
  layout.sidebar = { x: W - edge - sidebarW, y: pad, w: sidebarW, h: H - pad * 2 };

  // 场地：顶天立地、左贴屏幕（留 pad 空隙），与右菜单隔 gap 空隙，保持 800×600 比例
  const fw = layout.sidebar.x - pad - gap;
  const fh = H - pad * 2;
  const scale = Math.min(fw / sim.FIELD_W, fh / sim.FIELD_H);
  const fw2 = sim.FIELD_W * scale;
  const fh2 = sim.FIELD_H * scale;
  layout.field = {
    x: pad,
    y: pad + (fh - fh2) / 2,
    w: fw2, h: fh2, scale: scale, pad: 4
  };

  // —— 侧栏：国策按钮先自下而上定位 ——
  const sx = layout.sidebar.x, sw = layout.sidebar.w;
  const btnHs = [34, 26, 26, 26, 26]; // 宫殿两行 + 其余单行
  let btnTotal = 0;
  for (const h of btnHs) btnTotal += h + gap;
  btnTotal -= gap;
  const ctrlH = 28;
  layout.controls = { x: sx, y: layout.sidebar.y + layout.sidebar.h - ctrlH, w: sw, h: ctrlH };
  const btnBottom = layout.controls.y - gap - 4;
  let by = btnBottom - btnTotal;
  const ids = ['palace', 'dao', 'relief', 'recruit', 'alchemy'];
  layout.buttons = [];
  for (let i = 0; i < ids.length; i++) {
    layout.buttons.push({ id: ids[i], x: sx, y: by, w: sw, h: btnHs[i] });
    by += btnHs[i] + gap;
  }

  // —— 文字块整体下移：贴在造宫殿按钮上方 ——（stats1..info2 总高 126）
  let y = layout.buttons[0].y - gap - 126;
  layout.stats1 = { x: sx, y: y, w: sw, h: 13 }; y += 17; // 寿命 + 国库
  layout.stats2 = { x: sx, y: y, w: sw, h: 13 }; y += 17; // 严私银 + 清流
  layout.counts = { x: sx, y: y, w: sw, h: 16 }; y += 20;
  layout.hai = { x: sx, y: y, w: sw, h: 12 };    // 条件显示
  layout.relief = { x: sx, y: y, w: sw, h: 12 }; // 条件显示（与海瑞行互斥使用）
  y += 16;
  layout.goalBar = { x: sx, y: y, w: sw, h: 6 }; y += 8;
  layout.goalText = { x: sx, y: y, w: sw, h: 12 }; y += 16;
  layout.info1 = { x: sx, y: y, w: sw, h: 12 }; y += 16;
  layout.info2 = { x: sx, y: y, w: sw, h: 12 }; y += 16;

  // 底部控制：倍速 / 暂停 / 返回 / 重开
  const cw = (sw - 3 * gap) / 4;
  layout.speedBtn = { x: sx, y: layout.controls.y, w: cw, h: ctrlH };
  layout.pauseBtn = { x: sx + (cw + gap), y: layout.controls.y, w: cw, h: ctrlH };
  layout.backBtn = { x: sx + 2 * (cw + gap), y: layout.controls.y, w: cw, h: ctrlH };
  layout.resetBtn = { x: sx + 3 * (cw + gap), y: layout.controls.y, w: cw, h: ctrlH };

  // 倍速弹窗（居中横条）
  const optW = 52, optH = 36;
  const panelW = SPEEDS.length * optW + (SPEEDS.length + 1) * gap;
  layout.speedPanel = { x: (W - panelW) / 2, y: H / 2 - 30, w: panelW, h: optH + 2 * gap };
  layout.speedOpts = [];
  for (let i = 0; i < SPEEDS.length; i++) {
    layout.speedOpts.push({
      x: layout.speedPanel.x + gap + i * (optW + gap),
      y: layout.speedPanel.y + gap, w: optW, h: optH, v: SPEEDS[i]
    });
  }

  // 结局按钮：右侧竖排，避开居中文字
  const ebw = 130, ebh = 40;
  layout.endReset = { x: W - ebw - 16, y: H / 2 - ebh - 8, w: ebw, h: ebh };
  layout.endHome = { x: W - ebw - 16, y: H / 2 + 8, w: ebw, h: ebh };

  // 封面布局：左侧立绘 + 右侧标题与按钮
  const imgW = W * 0.56;
  const cx0 = imgW + (W - imgW) / 2;           // 右侧中线
  const bw = Math.min(210, W - imgW - 36);     // 按钮宽
  const startY = H * 0.36, row = Math.min(53,H*.149);
  layout.cover = {
    imgW: imgW,
    title: { x: cx0, y: H * 0.18 },
    sub: { x: cx0, y: H * 0.28 },
    start: { x: cx0-bw/2, y: startY+row*0, w:bw, h:row-6 },
    help: { x: cx0-bw/2, y: startY+row*1, w:bw, h:row-6 },
    han: { x: cx0-bw/2, y: startY+row*2, w:bw, h:row-6 },
    rank: { x: cx0-bw/2, y: startY+row*3, w:bw, h:row-6 }
  };
}
computeLayout();

// —— 工具 ——
function hit(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitFont(text, maxW, basePx, weight) {
  let px = basePx;
  ctx.font = weight + ' ' + px + 'px sans-serif';
  while (ctx.measureText(text).width > maxW && px > 8) {
    px--;
    ctx.font = weight + ' ' + px + 'px sans-serif';
  }
}

function drawButton(rect, label, opts) {
  opts = opts || {};
  ctx.save();
  if (opts.disabled) ctx.globalAlpha = 0.54;
  const active = opts.pressed || opts.primary;
  ctx.fillStyle = active ? COLORS.darkBtn : COLORS.paper;
  roundRect(rect.x, rect.y, rect.w, rect.h, 6);
  ctx.fill();
  ctx.strokeStyle = active ? COLORS.darkBtn : COLORS.line;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (opts.line2) {
    ctx.fillStyle = active ? COLORS.btnText : COLORS.ink;
    fitFont(label, rect.w - 10, 12, 'bold');
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h * 0.32);
    ctx.fillStyle = active ? '#e8dcc0' : COLORS.muted;
    fitFont(opts.line2, rect.w - 10, 10, 'normal');
    ctx.fillText(opts.line2, rect.x + rect.w / 2, rect.y + rect.h * 0.72);
  } else {
    fitFont(label, rect.w - 10, opts.small ? 11 : 13, 'bold');
    ctx.fillStyle = active ? COLORS.btnText : COLORS.ink;
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  }
  ctx.restore();
}

function drawSmallText(rect, text, color, align, fontPx) {
  if (!text) return;
  ctx.save();
  fitFont(text, rect.w, fontPx || 11, 'normal');
  ctx.fillStyle = color || COLORS.muted;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, align === 'right' ? rect.x + rect.w : rect.x, rect.y + rect.h / 2);
  ctx.restore();
}

function wrapText(text, maxW, fontPx) {
  const lines = [];
  let line = '';
  ctx.font = (fontPx || 12) + 'px sans-serif';
  for (const ch of text) {
    if (ch === '\n') { lines.push(line); line = ''; continue; }
    if (ctx.measureText(line + ch).width > maxW) { lines.push(line); line = ch; }
    else line += ch;
  }
  if (line) lines.push(line);
  return lines;
}

// —— 模拟场地绘制（逻辑坐标 800×600，缩放到屏幕）——
function drawField(f) {
  const s = f.scale;
  ctx.save();
  ctx.fillStyle = COLORS.fieldPad;
  roundRect(f.x - f.pad, f.y - f.pad, f.w + f.pad * 2, f.h + f.pad * 2, 8);
  ctx.fill();
  ctx.strokeStyle = COLORS.fieldBorder;
  ctx.stroke();

  ctx.translate(f.x, f.y);
  ctx.scale(s, s);
  const width = sim.FIELD_W, height = sim.FIELD_H;
  const qing = state.qing;

  // 网格点
  ctx.fillStyle = '#516055';
  for (let x = 20; x < width; x += 20)
    for (let y2 = 20; y2 < height; y2 += 20) ctx.fillRect(x, y2, 1, 1);

  // 清流保护圈（半径上限 = 场地短边 1/3，保持原型设定）
  ctx.fillStyle = '#67b7cf26';
  ctx.strokeStyle = '#94d0e5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(qing.x, qing.y, sim.qingRadius(), 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b0d9e5';
  ctx.beginPath();
  ctx.arc(qing.x, qing.y, qing.radius, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#183c4a';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('清', qing.x, qing.y);

  // 宫殿（造宫殿国策生效时）
  if (state.policy === 'palace') {
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.strokeStyle = '#bfa676';
    ctx.setLineDash([4, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#d5ad68';
    ctx.fillRect(-42, -12, 84, 46);
    ctx.fillStyle = '#a54f3b';
    ctx.beginPath();
    ctx.moveTo(-57, -9);
    ctx.lineTo(-28, -31);
    ctx.lineTo(28, -31);
    ctx.lineTo(57, -9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6c3f31';
    const pillars = [-28, -11, 6, 23];
    for (const x of pillars) ctx.fillRect(x, 0, 6, 30);
    ctx.fillStyle = '#e8c984';
    ctx.fillRect(-51, 31, 102, 7);
    ctx.restore();
  }

  // 粮棚
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 13px sans-serif';
  for (const shelter of state.shelters) {
    ctx.beginPath();
    ctx.arc(shelter.x, shelter.y, sim.shelterRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#c49248';
    ctx.fill();
    ctx.fillStyle = '#222f28';
    ctx.fillText('粮', shelter.x, shelter.y - 3);
    ctx.fillText(sim.formatSilver.format(shelter.silver) + ' 两', shelter.x, shelter.y + 13);
  }
  ctx.restore();

  // 种群弹球
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const ball of state.balls) {
    const role = sim.roles[ball.type];
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius - 1, 0, 2 * Math.PI);
    ctx.fillStyle = role.fill;
    ctx.fill();
    ctx.fillStyle = role.ink;
    ctx.fillText(role.label, ball.x, ball.y);
  }

  // 平民身价标签
  ctx.font = 'bold 10px sans-serif';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#222f28';
  ctx.fillStyle = '#fff3dc';
  for (const ball of state.balls) {
    if (ball.type !== 'civ') continue;
    const label = sim.compactWorth(ball.worth);
    const x = Math.max(16, Math.min(width - 16, ball.x));
    const y = ball.y + (ball.y < height - 21 ? 17 : -17);
    ctx.strokeText(label, x, y);
    ctx.fillText(label, x, y);
  }
  ctx.restore();

  // 放粮模式金色描边
  if (state.placingShelter && !sim.currentEnding()) {
    ctx.save();
    ctx.strokeStyle = '#dec087';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.strokeRect(f.x - f.pad + 1, f.y - f.pad + 1, f.w + f.pad * 2 - 2, f.h + f.pad * 2 - 2);
    ctx.restore();
  }
}


// —— 结局覆盖层 ——
function drawDeathOverlay() {
  ctx.save();
  const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, Math.max(W, H) * 0.7);
  g.addColorStop(0, 'rgba(48,42,39,0.93)');
  g.addColorStop(1, 'rgba(23,26,23,0.98)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // 背身龙袍立绘（转身甩袖）
  if (failImg && failImg.width) {
    const iw = Math.min(W * 0.5, H * 0.6);
    const ih = iw * (failImg.height / failImg.width);
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 24;
    ctx.drawImage(failImg, W / 2 - iw / 2, H * 0.04, iw, ih);
    ctx.shadowBlur = 0;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3dc';
  ctx.font = '13px sans-serif';
  ctx.fillText('嘉 靖 驾 崩', W / 2, H * 0.72);
  fitFont('三花聚顶本是幻，脚下腾云亦非真', W - 40, 22, 'bold');
  ctx.fillText('三花聚顶本是幻，脚下腾云亦非真', W / 2, H * 0.79);
  drawButton(layout.endReset, '重 开', { primary: true });
  drawButton(layout.endHome, '返回首页', {});
  ctx.restore();
}

function drawAscendOverlay(now) {
  const t = Math.min(1, (now - endingAt) / 2800);
  const p = 1 - Math.pow(1 - t, 2);
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#fff1bd');
  g.addColorStop(0.2, '#d4a263');
  g.addColorStop(0.55, '#57574a');
  g.addColorStop(1, '#243128');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // 光环
  const haloR = W * 0.17;
  ctx.strokeStyle = '#fff1c4';
  ctx.lineWidth = 1;
  ctx.shadowColor = '#ffd387';
  ctx.shadowBlur = 46;
  ctx.beginPath();
  ctx.arc(W / 2, H * 0.08 + haloR, haloR, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // 云雾（两团，反向漂移）
  const drift = Math.sin(now / 1400) * W * 0.03;
  for (const mist of [{ y: H * 0.42, dir: 1 }, { y: H * 0.62, dir: -1 }]) {
    ctx.save();
    ctx.translate(W / 2 + drift * mist.dir, mist.y);
    ctx.scale(1, 0.32);
    const mg = ctx.createRadialGradient(0, 0, 10, 0, 0, W * 0.62);
    mg.addColorStop(0, 'rgba(255,243,207,0.72)');
    mg.addColorStop(1, 'rgba(255,243,207,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(0, 0, W * 0.62, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  }

  // Q 版嘉靖飞升（整幅立绘升起淡入）
  if (qingImg && qingImg.width) {
    const ih = W;
    const iy = (H - ih) / 2 + (1 - p) * H * 0.14;
    ctx.globalAlpha = Math.min(1, p * 1.4);
    ctx.drawImage(qingImg, 0, iy, W, ih);
    ctx.globalAlpha = 1;
  }

  // 文案
  if (t > 0.43) {
    ctx.globalAlpha = Math.min(1, (t - 0.43) / 0.57);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3dc';
    ctx.shadowColor = '#251b10';
    ctx.shadowBlur = 8;
    fitFont('悟透玄门众妙章，朕与天道共长存', W - 40, 34, 'bold');
    ctx.fillText('悟透玄门众妙章，朕与天道共长存', W / 2, H * 0.72);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
  if (t >= 1) {
    drawButton(layout.endReset, '重 开', { primary: true });
    drawButton(layout.endHome, '返回首页', {});
  }
  ctx.restore();
}

// —— 倍速弹窗 ——
function drawSpeedPopup() {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, W, H);
  const p = layout.speedPanel;
  ctx.fillStyle = COLORS.paper;
  roundRect(p.x, p.y, p.w, p.h, 8);
  ctx.fill();
  ctx.strokeStyle = COLORS.line;
  ctx.stroke();
  for (let i = 0; i < layout.speedOpts.length; i++) {
    const o = layout.speedOpts[i];
    drawButton(o, SPEEDS[i] + '×', { primary: i === speedIdx, small: true });
  }
  ctx.restore();
}

// —— 封面 ——
function drawCover() {
  const c = layout.cover;
  // 左：立绘 cover-fit 裁切铺满
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, c.imgW, H);
  ctx.clip();
  if (coverImg && coverImg.width) {
    const s = Math.max(c.imgW / coverImg.width, H / coverImg.height);
    const dw = coverImg.width * s;
    const dh = coverImg.height * s;
    ctx.drawImage(coverImg, (c.imgW - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = COLORS.fieldPad;
    ctx.fillRect(0, 0, c.imgW, H);
    ctx.fillStyle = '#bfa676';
    ctx.font = 'bold 22px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('嘉 靖 模 拟 器', c.imgW / 2, H / 2);
  }
  // 右缘渐变衔接
  const g = ctx.createLinearGradient(c.imgW - 70, 0, c.imgW, 0);
  g.addColorStop(0, 'rgba(234,225,207,0)');
  g.addColorStop(1, 'rgba(234,225,207,0.95)');
  ctx.fillStyle = g;
  ctx.fillRect(c.imgW - 70, 0, 70, H);
  ctx.restore();

  // 右：标题 + 按钮
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(c.imgW, 0, W - c.imgW, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 34px serif';
  ctx.fillText('嘉靖模拟器', c.title.x, c.title.y);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '12px sans-serif';
  ctx.fillText('朕四季常服不过八套，食不求五味，卧不过一塌', c.sub.x, c.sub.y);
  drawButton(c.start, '开 始', { primary: true });
  drawButton(c.help, '国策说明（点击展开）', { small: true });
  drawButton(c.han, '汉武帝模拟器', { primary:true, small:true });
  drawButton(c.rank, '排行榜 · 好友', { small: true });
}

// —— 主渲染 ——
function render(now) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);

  // 封面屏
  if (screen === 'cover') {
    drawCover();
    if (rankOpen) drawRank();
    if (helpOpen) drawHelp();
    return;
  }

  const ending = sim.currentEnding();
  if (ending && ending !== lastEnding) {
    endingAt = now;
    lastEnding = ending;
    if (ending === 'ascended') reportScore();  // 飞升瞬间上报成绩
  }
  if (!ending) { lastEnding = ''; endingAt = 0; }

  const counts = sim.population();
  const fmtN = sim.formatNumber.format;

  // —— 场地 ——
  drawField(layout.field);

  // —— 侧栏 ——
  const sx = layout.sidebar;
  // 财政与寿命（原顶栏信息移入侧栏，场地借此全高展开）
  let loot = 0;
  for (const ball of state.balls) loot += ball.loot;
  const remaining = Math.max(0, Math.ceil((sim.reignLifetime - state.tick) / sim.rate));
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  drawSmallText(layout.stats1,
    '寿命 ' + mm + ':' + ss + ' · 国库 ' + fmtN(state.silver) + ' 两',
    remaining <= 60 ? COLORS.red : COLORS.ink, 'left', 11);
  drawSmallText(layout.stats2,
    '严私银 ' + fmtN(loot) + ' · 清流 ' + fmtN(state.qing.silver),
    COLORS.muted, 'left', 10);
  // —— 种群计数（使用自身行坐标，超宽自动缩字号防止遮挡）——
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const chips = [
    [sim.roles.civ.line, '民 ' + counts.civ + '/' + sim.citizenLimit],
    [sim.roles.yan.line, '严 ' + counts.yan],
    [sim.roles.hai.line, '海 ' + counts.hai]
  ];
  ctx.font = 'bold 11px sans-serif';
  let total = 0;
  for (const c of chips) total += 10 + ctx.measureText(c[1]).width + 7;
  const shrink = total > sx.w ? (sx.w - 4) / total : 1;
  ctx.font = 'bold ' + Math.max(8, Math.floor(11 * shrink)) + 'px sans-serif';
  let cx = sx.x;
  const chipY = layout.counts.y + 9;
  for (const c of chips) {
    ctx.fillStyle = c[0];
    ctx.beginPath();
    ctx.arc(cx + 4, chipY, 3.5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillText(c[1], cx + 10, chipY);
    cx += (10 + ctx.measureText(c[1]).width + 7) * shrink;
  }
  ctx.restore();

  // 海瑞状态（仅在场 / 冷却时显示；无“待命”文案）
  let hai = null;
  for (const ball of state.balls) if (ball.type === 'hai') { hai = ball; break; }
  const haiText = hai ? '海瑞在场 · 剩余 ' + sim.seconds(hai.expires)
    : (state.tick < state.haiReady ? '海瑞冷却 ' + sim.seconds(state.haiReady) : '');
  const reliefText = state.reliefStatus ||
    (state.placingShelter ? '点击场地放粮 · 点「赈粮开棚」取消' : '');
  if (haiText) drawSmallText(layout.hai, haiText, COLORS.gold, 'left', 10);
  else if (reliefText) drawSmallText(layout.relief, reliefText, COLORS.gold, 'left', 10);

  // 长生大计
  const totalSpent = state.palaceSpent + state.alchemySpent;
  ctx.save();
  ctx.fillStyle = COLORS.paper;
  roundRect(layout.goalBar.x, layout.goalBar.y, layout.goalBar.w, layout.goalBar.h, 3);
  ctx.fill();
  ctx.strokeStyle = COLORS.line;
  ctx.stroke();
  const frac = Math.min(1, totalSpent / 10000000);
  if (frac > 0) {
    ctx.fillStyle = '#9c6a12';
    roundRect(layout.goalBar.x, layout.goalBar.y, Math.max(3, layout.goalBar.w * frac), layout.goalBar.h, 3);
    ctx.fill();
  }
  ctx.restore();
  drawSmallText(layout.goalText,
    '长生 ' + fmtN(totalSpent) + '/10,000,000 · 宫 ' + state.palacesBuilt + '/6',
    COLORS.muted, 'left', 10);
  drawSmallText(layout.info1,
    '清流半径 ' + fmtN(sim.qingRadius()) + ' · 严裂阈 ' + fmtN(sim.yanSplitThreshold()) + ' 两',
    COLORS.muted, 'left', 10);
  drawSmallText(layout.info2,
    '身价上限 ' + fmtN(sim.citizenWealthCap()) + ' 两 · 继承 ' +
    Math.round(sim.inheritanceRatio() * 100) + '%',
    COLORS.muted, 'left', 10);

  // —— 国策按钮 ——
  for (const b of layout.buttons) {
    let label = '';
    let line2 = null;
    const opts = { disabled: false, pressed: false };
    if (b.id === 'palace') {
      const built = state.palacesBuilt;
      if (built >= sim.palacePrices.length) {
        label = '造宫殿 · 已修完';
        line2 = built + '/6 座';
      } else {
        label = '造宫殿 · 本座 ' + fmtN(sim.palacePrice()) + ' 两';
        if (built >= sim.palacePrices.length - 1) line2 = '下一座 · 末座';
        else line2 = '下一座 ' + fmtN(sim.palacePrices[built + 1]) + ' 两';
        if (state.policy === 'palace') line2 += ' · 生效 ' + sim.seconds(state.policyEnd);
        else if (state.tick < state.ready.palace) line2 += ' · 冷却 ' + sim.seconds(state.ready.palace);
      }
      opts.disabled = !sim.canEnactPolicy('palace');
    } else if (b.id === 'dao') {
      label = '倒严';
      if (state.policy === 'dao') label += ' · 生效 ' + sim.seconds(state.policyEnd);
      else if (state.tick < state.ready.dao) label += ' · 冷却 ' + sim.seconds(state.ready.dao);
      opts.disabled = !sim.canEnactPolicy('dao');
    } else if (b.id === 'relief') {
      opts.pressed = state.placingShelter;
      label = state.placingShelter ? '点场地放粮·再点取消' : '赈粮开棚 · ' + fmtN(sim.shelterPrice()) + ' 两';
      opts.disabled = !state.placingShelter && !sim.canSpend(sim.shelterPrice());
    } else if (b.id === 'recruit') {
      label = '增补严阁老 · ' + fmtN(sim.recruitCost()) + ' 两';
      opts.disabled = state.paused || Boolean(ending) || !counts.civ || !sim.canSpend(sim.recruitCost());
    } else if (b.id === 'alchemy') {
      const won = ending === 'ascended';
      if (won) label = '不死丹已炼成';
      else if (state.palacesBuilt < sim.palacePrices.length) label = '修完六宫后开炉';
      else label = '炼丹 ' + (state.alchemySteps + 1) + '/3 · ' + fmtN(sim.alchemyPrice()) + ' 两';
      opts.disabled = won ? false :
        state.palacesBuilt < sim.palacePrices.length || !sim.canSpend(sim.alchemyPrice());
    }
    drawButton(b, label, opts);
  }

  // —— 底部控制 ——
  drawButton(layout.speedBtn, SPEEDS[speedIdx] + '×', { disabled: Boolean(ending), small: true });
  drawButton(layout.pauseBtn, state.paused ? '继续' : '暂停',
    { primary: !state.paused, disabled: Boolean(ending), small: true });
  drawButton(layout.backBtn, '返回', { small: true });
  drawButton(layout.resetBtn, '重开', { small: true });

  // —— 结局覆盖层 ——
  if (ending === 'died') drawDeathOverlay();
  else if (ending === 'ascended') drawAscendOverlay(now);

  // —— 弹层 ——
  if (speedOpen) drawSpeedPopup();
  if (rankOpen) drawRank();
  if (helpOpen) drawHelp();
}

// —— 排行榜弹窗（渲染开放数据域 sharedCanvas）——
function drawRank() {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, W, H);
  const pw = Math.min(W - 30, 470);
  const ph = Math.min(H - 26, 420);
  const px = (W - pw) / 2;
  const py = (H - ph) / 2;
  ctx.fillStyle = COLORS.paper;
  roundRect(px, py, pw, ph, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.line;
  ctx.stroke();
  const sc = odctx && odctx.sharedCanvas;
  if (sc && sc.width) {
    const iw = pw - 20;
    const ih = ph - 76;
    const s = Math.min(iw / sc.width, ih / sc.height);
    const dw = sc.width * s;
    const dh = sc.height * s;
    ctx.drawImage(sc, px + (pw - dw) / 2, py + 6, dw, dh);
  } else {
    ctx.fillStyle = COLORS.muted;
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('好友排行需在正式环境（真机预览）查看', W / 2, py + ph / 2);
  }
  // 排名规则（榜单内部底部）
  ctx.fillStyle = COLORS.muted;
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('剩余时间多者高 → 国库多者高 → 先完成者高', W / 2, py + ph - 56);
  drawButton({ x: W / 2 - 60, y: py + ph - 36, w: 120, h: 30 }, '关闭', { primary: true, small: true });
  layout.rankClose = { x: W / 2 - 60, y: py + ph - 36, w: 120, h: 30 };
  ctx.restore();
}

function drawHelp() {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, W, H);
  const pw = Math.min(W - 30, 660);
  const px = (W - pw) / 2;
  const sections = [
    ['目标', '寿命 10:00 内累计拨银 1000 万两（修满六座宫殿＋炼成三炉不死丹）即飞升；否则嘉靖驾崩。'],
    ['造宫殿', '前五座扩大清流保护圈。营建 10 秒：严阁老绕宫巡游、平民繁殖率 80%→56%，每秒随机征用 1~5 名平民（随造价递增），被征用者财富清零。'],
    ['倒严', '10 秒内按缩减体积比例查抄私银充公；期间平民繁殖时有 50% 概率生双胞胎。结束后冷却 = max(10, 12.5 − 宫殿数×1.5) 秒。'],
    ['赈粮开棚', '点按钮后点场地放棚（价格 = 下一座宫殿造价÷2）。平民每次最多领棚内总额 2%、新增最多 10 人；严阁老截走余款 20%（不足 100 两拿完）。'],
    ['增补严阁老', '花费下一座宫殿造价的 1/5 新增一位严阁老（场上需有平民、身价为 0）；六座宫殿盖完后按第六座造价的 1/5 收取。严阁老吞食平民长大，半径达标且私银足够时分裂繁殖。'],
    ['海瑞', '严党总私银 ≥ 平民总身价×50% 时登场 18 秒，接触即查办：按体积救回平民，其私银一半退还百姓、一半损耗。离场冷却 = 10.4 秒 + 2.6 秒×宫殿数。'],
    ['清流', '圈内平民受保护：遇袭交一半身价（同一人每 3 秒最多一次）；双亲每 3 秒可传一次身价，继承比例 = 1.5+8.5×清流持银/(持银+150)。平民身价上限随宫殿数提高；平民不足 2 人持续 3 秒会有流民迁入至 4 人。'],
    ['严阁老分裂', '半径≥28 且私银 ≥ max(300, 清流持银×min(20%, 10%+3%×宫殿数)) 时才分裂，分裂时本体 30% 私银由子体继承。分裂出的新严阁老与增补的严阁老初始身价均为 0，私银须自行吞食积累；倒严与海瑞可削减其私银。严党被全部查办后约 8 秒会有新的严阁老死灰复燃。']
  ];
  const colW = pw / 2 - 26;
  const mid = 4; // 前 4 条放左栏，其余右栏
  const cols = [sections.slice(0, mid), sections.slice(mid)];
  // 预测量各栏高度
  const measured = cols.map(function (col) {
    let h = 0;
    for (const s of col) {
      const body = wrapText(s[1], colW, 11);
      h += 15 + body.length * 13 + 6;
    }
    return h;
  });
  const contentH = Math.max(measured[0], measured[1]);
  const ph = Math.min(contentH + 74, H - 26);
  const py = (H - ph) / 2;
  ctx.fillStyle = COLORS.paper;
  roundRect(px, py, pw, ph, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.line;
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 15px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('国 策 说 明', W / 2, py + 18);
  const colXs = [px + 14, px + pw / 2 + 12];
  for (let c = 0; c < 2; c++) {
    let ty = py + 36;
    for (const s of cols[c]) {
      if (ty > py + ph - 44) break;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = COLORS.red;
      ctx.textAlign = 'left';
      ctx.fillText(s[0], colXs[c], ty);
      ty += 15;
      ctx.font = '11px sans-serif';
      ctx.fillStyle = COLORS.muted;
      for (const line of wrapText(s[1], colW, 11)) {
        ctx.fillText(line, colXs[c], ty);
        ty += 13;
      }
      ty += 6;
    }
  }
  drawButton({ x: W / 2 - 60, y: py + ph - 36, w: 120, h: 30 }, '知道了', { primary: true, small: true });
  layout.helpClose = { x: W / 2 - 60, y: py + ph - 36, w: 120, h: 30 };
  ctx.restore();
}

// —— 输入 ——
function onButton(id) {
  if (id === 'palace' || id === 'dao') sim.enactPolicy(id);
  else if (id === 'relief') sim.toggleRelief();
  else if (id === 'recruit') {
    const counts = sim.population();
    if (!state.paused && !sim.currentEnding() && counts.civ) sim.recruitYan();
  }
  else if (id === 'alchemy') sim.doAlchemy();
}

const hanMenu = require('./han/menu.js')(ctx,canvas,W,H,dpr);
function handleTap(x, y) {
  if(hanMenu.active())return hanMenu.tap(x,y);
  if (helpOpen) {
    if (hit(x, y, layout.helpClose)) helpOpen = false;
    else if (x < W * 0.1 || x > W * 0.9) helpOpen = false;
    return;
  }
  // 倍速弹窗打开时优先处理
  if (speedOpen) {
    for (let i = 0; i < layout.speedOpts.length; i++) {
      if (hit(x, y, layout.speedOpts[i])) {
        speedIdx = i;
        sim.setSpeed(SPEEDS[i]);
        speedOpen = false;
        return;
      }
    }
    if (!hit(x, y, layout.speedPanel)) speedOpen = false;
    return;
  }
  if (rankOpen) {
    if (hit(x, y, layout.rankClose)) rankOpen = false;
    else if (x < W * 0.08 || x > W * 0.92) rankOpen = false;
    return;
  }
  if (screen === 'cover') {
    if (hit(x, y, layout.cover.start)) { sim.reset(); screen = 'game'; }
    else if (hit(x, y, layout.cover.help)) helpOpen = true;
    else if (hit(x, y, layout.cover.han)) hanMenu.open();
    else if (hit(x, y, layout.cover.rank)) openRank();
    return;
  }
  const ending = sim.currentEnding();
  if (ending) {
    if (hit(x, y, layout.endReset)) { sim.reset(); screen = 'game'; }
    else if (hit(x, y, layout.endHome)) { sim.reset(); screen = 'cover'; }
    return;
  }
  for (const b of layout.buttons) {
    if (hit(x, y, b)) { onButton(b.id); return; }
  }
  if (hit(x, y, layout.speedBtn)) { speedOpen = true; return; }
  if (hit(x, y, layout.pauseBtn)) { sim.togglePause(); return; }
  if (hit(x, y, layout.backBtn)) { screen = 'cover'; return; }
  if (hit(x, y, layout.resetBtn)) { sim.reset(); return; }
  const f = layout.field;
  if (state.placingShelter && x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h) {
    sim.placeShelter((x - f.x) / f.scale, (y - f.y) / f.scale);
  }
}

wx.onTouchEnd(function (res) {
  const t = res.changedTouches && res.changedTouches[0];
  if (t) handleTap(t.clientX, t.clientY);
});

// —— 主循环 ——
let lastTime = null;
let accumulator = 0;

function frame(now) {
  try {
    if (!hanMenu.active() && lastTime !== null && screen === 'game' && !state.paused && !sim.currentEnding()) {
      accumulator += Math.min(now - lastTime, 50) * state.speed;
      while (accumulator >= 1000 / sim.rate && state.tick < sim.reignLifetime) {
        sim.step();
        accumulator -= 1000 / sim.rate;
      }
    }
    if(hanMenu.active())hanMenu.frame(now);else render(now);
  } catch (e) {
    // 渲染异常不允许打断主循环，否则画面会整个冻住
    console.error('frame error: ' + (e && e.stack || e));
  }
  lastTime = now;
  raf(frame);
}

sim.reset();
raf(frame);
