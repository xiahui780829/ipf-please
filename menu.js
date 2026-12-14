'use strict';
// 暂停菜单（ESC）和存档菜单。
// 两者都是盖在当前画面上的浮层：画在最上层，点击时优先于场景本身。
//
// 暂停要真的停：浮层开着的时候游戏内时间（now）不往前走，
// 否则时钟还在走、事件还在排队。wallNow 是一直走的真实时间，浮层动画用它。

// ———————————————————— 时间 ————————————————————

let wallNow = 0;           // 真实时间（永远在走）
let pauseShift = 0;        // 累计暂停掉的时长
let pauseAt = null;        // 本次暂停开始的 wallNow

// 游戏内时间 = 真实时间 - 已暂停时长 - 本次暂停时长
function gameNow(w) {
  const live = pauseAt === null ? 0 : w - pauseAt;
  return w - pauseShift - live;
}

function freezeClock() { if (pauseAt === null) pauseAt = wallNow; }
function thawClock() {
  if (pauseAt !== null) { pauseShift += wallNow - pauseAt; pauseAt = null; }
}

// ———————————————————— 浮层状态 ————————————————————

const OVERLAY = { none: 0, pause: 1, save: 2 };
let overlay = OVERLAY.none;
let overlayT0 = 0;          // 浮层打开的时刻（动画用 wallNow）
let saveSlots = [];         // 存档槽
let saveMsg = null;         // 存档菜单里的提示文字
let saveMsgT = 0;
let saveMode = 'day';      // 'day' = 下班时存档（存下一天）；'mid' = 柜台中存档（存这一天）；'load' = 读档

// 暂停菜单的按钮
const PM_BTN = {
  resume: [190, 148, 450, 176],
  save: [190, 182, 450, 210],
  title: [190, 216, 450, 244],
  sound: [190, 250, 450, 278],
};

// 存档菜单的按钮
const SM_BTN = {
  slot1: [150, 138, 490, 172],
  slot2: [150, 178, 490, 212],
  slot3: [150, 218, 490, 252],
  back: [150, 262, 490, 290],
};

function openPause() {
  if (overlay !== OVERLAY.none) return;
  overlay = OVERLAY.pause;
  overlayT0 = wallNow;
  freezeClock();
  SFX.play('select');
}

function closeOverlay() {
  if (overlay === OVERLAY.none) return;
  overlay = OVERLAY.none;
  saveMsg = null;
  thawClock();
  SFX.play('select');
}

// ———————————————————— 存档槽 ————————————————————

const SLOT_KEY = 'ipo-please-slots-v1';
const SLOT_COUNT = 3;

function loadSlots() {
  try {
    const raw = JSON.parse(localStorage.getItem(SLOT_KEY) || '[]');
    return Array.isArray(raw) ? raw.slice(0, SLOT_COUNT) : [];
  } catch (e) { return []; }
}

// 存一个档。snap 是要存的状态快照。
function writeSlot(i, snap) {
  const s = loadSlots();
  while (s.length < SLOT_COUNT) s.push(null);
  s[i] = {
    day: snap.day,
    savings: snap.savings,
    correct: (snap.stats && snap.stats.correct) || 0,
    total: (snap.stats && snap.stats.approve || 0) + (snap.stats && snap.stats.deny || 0) + (snap.stats && snap.stats.detain || 0),
    at: Date.now(),
    snap: JSON.parse(JSON.stringify(snap)),
  };
  try { localStorage.setItem(SLOT_KEY, JSON.stringify(s)); } catch (e) { /* 隐私模式等：存不了就算了 */ }
  saveSlots = s;
  return s[i];
}

// 柜台里存档：存的是「这一天」——读档后从这一天的开头再来
function snapshotCurrentDay() {
  return JSON.parse(JSON.stringify(S));
}

// 下班时存档：存的是「下一天」——读档后接着往下班
function snapshotNextDay() {
  const snap = JSON.parse(JSON.stringify(S));
  const bal = sumBalance();
  snap.savings = bal;
  snap.family = familyAfter();
  // 无尽模式没有最后一天，永远往下走
  if (!SUM.final && (S.endless || S.day < LAST_DAY)) snap.day = S.day + 1;
  return snap;
}

// 现在的场景该存什么：结算画面 = 下一天；柜台里 = 这一天
function currentSnapshot() {
  return scene === 'summary' ? snapshotNextDay() : snapshotCurrentDay();
}

// 从槽里恢复
function readSlot(i) {
  const rec = loadSlots()[i];
  if (!rec || !rec.snap) return null;
  newGame();
  Object.assign(S, JSON.parse(JSON.stringify(rec.snap)));
  return rec;
}

// ———————————————————— 暂停菜单 ————————————————————

function drawPauseOverlay() {
  const t = wallNow - overlayT0;
  const slide = Math.min(1, t / 0.18);
  darken(0.72);
  const oy = Math.round((1 - slide) * -20);
  const x0 = 176, x1 = 464;
  rect(x0, 92 + oy, x1, 296 + oy, 'rgb(30,27,25)');
  outline(x0, 92 + oy, x1, 296 + oy, K.METAL_L);
  rect(x0 + 2, 92 + oy, x1 - 2, 92 + oy + 20, K.BOOK);
  txt((x0 + x1) / 2, 95 + oy, T('暂停'), 12, K.PAPER, 'ma');
  txt((x0 + x1) / 2, 110 + oy, T('第 {0} 天 · {1}', S.day, dayDate(S.day)), 8, K.GREY, 'ma');

  const items = [
    [PM_BTN.resume, T('继续上班'), T('回到柜台')],
    [PM_BTN.save, T('存档'), T('存下这一天的进度')],
    [PM_BTN.title, T('回标题页'), T('进度会留在存档里')],
    [PM_BTN.sound, SFX.muted ? T('声音：关') : T('声音：开'), T('按 M 也能切')],
  ];
  for (const [box, label, sub] of items) {
    const b = [box[0], box[1] + oy, box[2], box[3] + oy];
    const hover = ptr.mouse && inBox(ptr.x, ptr.y, b);
    rect(b[0], b[1], b[2], b[3], hover ? 'rgb(48,42,38)' : 'rgb(38,34,31)');
    outline(b[0], b[1], b[2], b[3], hover ? K.GOLD : 'rgb(70,64,58)');
    txt(b[0] + 12, b[1] + 4, label, 10, hover ? K.WHITE : K.GREY);
    txt(b[2] - 12, b[1] + 5, sub, 8, K.GREY_D, 'ra');
  }
  txt((x0 + x1) / 2, 283 + oy, T('ESC 继续'), 8, K.GREY_D, 'ma');
}

function pauseClick(x, y) {
  if (inBox(x, y, PM_BTN.resume)) { closeOverlay(); return; }
  if (inBox(x, y, PM_BTN.sound)) { toggleMute(); return; }
  if (inBox(x, y, PM_BTN.save)) {
    overlay = OVERLAY.save;
    overlayT0 = wallNow;
    saveMode = scene === 'summary' ? 'day' : 'mid';
    saveSlots = loadSlots();
    saveMsg = null;
    SFX.play('select');
    return;
  }
  if (inBox(x, y, PM_BTN.title)) {
    writeSlot(0, currentSnapshot());
    closeOverlay();
    SFX.play('click');
    go('title');
    return;
  }
}

// ———————————————————— 存档菜单 ————————————————————

function openSaveMenu(mode) {
  overlay = OVERLAY.save;
  overlayT0 = wallNow;
  saveMode = mode || 'day';
  saveSlots = loadSlots();
  saveMsg = null;
  freezeClock();
  SFX.play('select');
}

// 标题页的「读档」：列出槽位，挑一个继续
function openSlotPicker() {
  overlay = OVERLAY.save;
  overlayT0 = wallNow;
  saveMode = 'load';
  saveSlots = loadSlots();
  saveMsg = null;
  SFX.play('select');
}

function slotLabel(i) {
  const rec = saveSlots[i];
  if (!rec) return T('空槽位');
  return T('第 {0} 天 · {1} token', rec.day, rec.savings);}

function slotSub(i) {
  const rec = saveSlots[i];
  if (!rec) return saveMode === 'load' ? T('没有存档') : T('点一下存到这里');
  const d = new Date(rec.at);
  const p = (n) => String(n).padStart(2, '0');
  return T('{0}/{1}/{2} {3}:{4}', d.getFullYear(), p(d.getMonth() + 1), p(d.getDate()), p(d.getHours()), p(d.getMinutes()));
}

function drawSaveOverlay() {
  const t = wallNow - overlayT0;
  const slide = Math.min(1, t / 0.18);
  const loading = saveMode === 'load';
  darken(0.72);
  const oy = Math.round((1 - slide) * -20);
  const x0 = 136, x1 = 504;
  rect(x0, 92 + oy, x1, 300 + oy, 'rgb(30,27,25)');
  outline(x0, 92 + oy, x1, 300 + oy, K.METAL_L);
  rect(x0 + 2, 92 + oy, x1 - 2, 92 + oy + 20, K.BOOK);
  txt((x0 + x1) / 2, 95 + oy, loading ? T('读档') : T('存档'), 12, K.PAPER, 'ma');
  const sub = loading ? T('挑一个存档接着玩')
    : saveMode === 'day' ? T('今天下班了，存下进度：读档后接着上明天')
    : T('存下这一天的进度：读档后从这天开头再来');
  txt((x0 + x1) / 2, 110 + oy, sub, 8, K.GREY, 'ma');

  const boxes = [SM_BTN.slot1, SM_BTN.slot2, SM_BTN.slot3];
  for (let i = 0; i < SLOT_COUNT; i++) {
    const box = boxes[i];
    const b = [box[0], box[1] + oy, box[2], box[3] + oy];
    const empty = !saveSlots[i] || !saveSlots[i].snap;
    const hover = ptr.mouse && inBox(ptr.x, ptr.y, b) && !(loading && empty);
    rect(b[0], b[1], b[2], b[3], hover ? 'rgb(48,42,38)' : 'rgb(38,34,31)');
    outline(b[0], b[1], b[2], b[3], hover ? K.GOLD : 'rgb(70,64,58)');
    txt(b[0] + 12, b[1] + 5, `${i + 1}. ${slotLabel(i)}`, 10, empty ? K.GREY : K.WHITE);
    txt(b[2] - 12, b[1] + 6, slotSub(i), 8, K.GREY_D, 'ra');
  }
  const bb = [SM_BTN.back[0], SM_BTN.back[1] + oy, SM_BTN.back[2], SM_BTN.back[3] + oy];
  const bh = ptr.mouse && inBox(ptr.x, ptr.y, bb);
  rect(bb[0], bb[1], bb[2], bb[3], bh ? 'rgb(48,42,38)' : 'rgb(38,34,31)');
  outline(bb[0], bb[1], bb[2], bb[3], bh ? K.GOLD : 'rgb(70,64,58)');
  txt((bb[0] + bb[2]) / 2, bb[1] + 6, T('返回'), 10, K.GREY, 'ma');

  if (saveMsg && wallNow < saveMsgT + 2.2) {
    const a = wallNow < saveMsgT + 1.7 ? 1 : 1 - (wallNow - saveMsgT - 1.7) / 0.5;
    const w = tw(saveMsg, 10) + 16;
    rect((W - w) / 2, 310, (W + w) / 2, 328, `rgba(20,18,16,${0.9 * a})`);
    outline((W - w) / 2, 310, (W + w) / 2, 328, `rgba(122,178,98,${a})`);
    txt(W / 2, 314, saveMsg, 10, `rgba(228,223,212,${a})`, 'ma');
  }
}

function saveClick(x, y) {
  const boxes = [SM_BTN.slot1, SM_BTN.slot2, SM_BTN.slot3];
  for (let i = 0; i < SLOT_COUNT; i++) {
    if (inBox(x, y, boxes[i])) {
      if (saveMode === 'load') {
        const rec = readSlot(i);
        if (!rec) { SFX.play('discrepancy'); return; }
        closeOverlay();
        SFX.play('click');
        go('daycard');
        return;
      }
      writeSlot(i, saveMode === 'day' ? snapshotNextDay() : snapshotCurrentDay());
      saveMsg = T('已存到槽位 {0}', i + 1);
      saveMsgT = wallNow;
      SFX.play('click');
      return;
    }
  }
  if (inBox(x, y, SM_BTN.back)) { closeOverlay(); return; }
}

// ———————————————————— 派发 ————————————————————

function overlayClick(x, y) {
  if (overlay === OVERLAY.pause) pauseClick(x, y);
  else if (overlay === OVERLAY.save) saveClick(x, y);
}

function drawOverlay() {
  if (overlay === OVERLAY.pause) drawPauseOverlay();
  else if (overlay === OVERLAY.save) drawSaveOverlay();
}

// 浮层开着的时候，游戏本体的时间要停住（不然时钟还在走）
function overlayPaused() { return overlay !== OVERLAY.none; }

// ESC：开 / 关暂停菜单
function togglePause() {
  if (overlay === OVERLAY.pause) { closeOverlay(); return; }
  if (overlay === OVERLAY.save) { closeOverlay(); return; }
  if (scene === 'booth' || scene === 'summary') openPause();
}
