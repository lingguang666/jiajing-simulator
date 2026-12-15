'use strict';
// 开放数据域：好友飞升排行榜
// 排名规则：剩余时间多者高 → 相同则国库银两多者高 → 再相同则先完成者高

var KEY = 'jiajing_score';

var sharedCanvas = wx.getSharedCanvas();
var ctx = sharedCanvas.getContext('2d');
sharedCanvas.width = 420;
sharedCanvas.height = 380;

function parseScore(kv) {
  try {
    var v = JSON.parse(kv.value);
    if (!v || typeof v.r !== 'number' || typeof v.m !== 'number') return null;
    return { r: v.r, m: v.m, t: v.t || 0 };
  } catch (e) { return null; }
}

function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  var m = Math.floor(sec / 60);
  var s = sec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

function fmtNum(n) {
  return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function drawList(rows) {
  var w = sharedCanvas.width;
  var h = sharedCanvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#f5efe2';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#29281f';
  ctx.font = 'bold 17px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('飞 升 排 行 榜 · 好 友', w / 2, 24);

  if (!rows.length) {
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#655f50';
    ctx.fillText('还没有人飞升，快去当第一个！', w / 2, h / 2);
    return;
  }

  var rowH = 46;
  var top = 46;
  var badge = ['#d4a017', '#9aa5b1', '#b0763c'];
  for (var i = 0; i < rows.length && i < 7; i++) {
    var e = rows[i];
    var y = top + i * rowH;

    // 名次徽章
    ctx.fillStyle = i < 3 ? badge[i] : '#c9baa1';
    ctx.beginPath();
    ctx.arc(26, y + rowH / 2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), 26, y + rowH / 2 + 1);

    // 头像
    if (e.avatar && e.avatar.width) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(62, y + rowH / 2, 16, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(e.avatar, 46, y + rowH / 2 - 16, 32, 32);
      ctx.restore();
    } else {
      ctx.fillStyle = '#eae1cf';
      ctx.beginPath();
      ctx.arc(62, y + rowH / 2, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // 昵称 + 成绩
    ctx.fillStyle = '#29281f';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    var name = (e.nickname || '玩家').slice(0, 8);
    ctx.fillText(name, 90, y + 16);
    ctx.fillStyle = '#655f50';
    ctx.font = '11px sans-serif';
    ctx.fillText('剩余 ' + fmtTime(e.r) + ' · 国库 ' + fmtNum(e.m) + ' 两', 90, y + 34);

    // 分隔线
    if (i < rows.length - 1 && i < 6) {
      ctx.strokeStyle = '#e5dbc6';
      ctx.beginPath();
      ctx.moveTo(90, y + rowH - 2);
      ctx.lineTo(w - 16, y + rowH - 2);
      ctx.stroke();
    }
  }
}

function load() {
  wx.getFriendCloudStorage({
    keyList: [KEY],
    success: function (res) {
      var rows = [];
      var users = res.data || [];
      for (var i = 0; i < users.length; i++) {
        var u = users[i];
        var kvs = u.kvDataList || [];
        for (var j = 0; j < kvs.length; j++) {
          if (kvs[j].key !== KEY) continue;
          var s = parseScore(kvs[j]);
          if (s) {
            rows.push({
              nickname: u.nickname,
              avatarUrl: u.avatarUrl,
              r: s.r, m: s.m, t: s.t
            });
          }
        }
      }
      // 排名规则：剩余时间 desc → 国库 desc → 完成时间 asc
      rows.sort(function (a, b) {
        return (b.r - a.r) || (b.m - a.m) || (a.t - b.t);
      });
      if (!rows.length) { drawList([]); return; }
      drawList(rows);
      // 异步加载头像，加载完重绘
      var pending = rows.length;
      for (var k = 0; k < rows.length; k++) {
        (function (row) {
          try {
            var img = wx.createImage();
            img.onload = function () {
              row.avatar = img;
              pending--;
              if (pending <= 0) drawList(rows);
            };
            img.onerror = function () {
              pending--;
              if (pending <= 0) drawList(rows);
            };
            img.src = row.avatarUrl;
          } catch (e) {
            pending--;
            if (pending <= 0) drawList(rows);
          }
        })(rows[k]);
      }
    },
    fail: function () { drawList([]); }
  });
}

wx.onMessage(function (msg) {
  if (msg && msg.type === 'refresh') load();
});
