// 中文版 UI 体检：跟 audit_en 一样量一遍，只是语言换成中文
//   node tools/audit_zh.js
const path = require('path');
const { chromium } = require(process.env.PW_CORE || 'playwright-core');
const CHROME = process.env.CHROME
  || (process.platform === 'win32'
    ? path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe')
    : path.join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell'));

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.addInitScript(() => localStorage.setItem('ipo-please-lang', 'zh'));
  await page.goto(process.env.URL || 'http://127.0.0.1:8952/');
  await page.waitForTimeout(800);
  const out = await page.evaluate(() => {
    const bad = [];
    const add = (where, what, s, w, room) => bad.push(`${where} | ${what} | ${tr(s)} | ${Math.round(w)} > ${Math.round(room)}`);
    const card = (where, d) => {
      if (!(d instanceof Card)) return;
      const vx = Math.min(d.w - 40, Math.max(d.valueX, 14 + Math.max(...d.rows.map(([k]) => tw(k, 10)))));
      const room = d.w - vx - 6;
      for (const [k, v] of d.rows) if (tw(v, 8) > room) add(where, `卡片「${tr(k)}」`, v, tw(v, 8), room);
      if (tw(d.title, 10) + tw(d.sub, 8) + 18 > d.w) add(where, '卡片标题', `${d.title} / ${d.sub}`, tw(d.title, 10) + tw(d.sub, 8) + 18, d.w);
    };
    const strip = (where, d) => {
      for (const s of d.header) if (tw(s, 8) > d.w - 16) add(where, '小票', s, tw(s, 8), d.w - 16);
      for (const s of d.rows) if (tw(s, 8) > d.w - 16) add(where, '小票行', s, tw(s, 8), d.w - 16);
    };
    const issue = (where, is) => {
      if (!is) return;
      if (tw(is.title, 10) > 236) add(where, '横幅标题', is.title, tw(is.title, 10), 236);
      if (is.sub && wrap(is.sub, 8, 236).length > 2) add(where, '横幅说明（超过两行）', is.sub, tw(is.sub, 8), 472);
    };
    const hint = (where, s) => { if (s && wrap(s, 8, 400).length > 2) add(where, '提示（超过两行）', s, tw(s, 8), 800); };
    for (let day = 1; day <= 5; day++) {
      newGame(); S.day = day; S.flags.s13 = true; go('booth');
      for (const [i, sp] of B.queue.entries()) {
        if (sp.type) continue;
        card(`D${day}#${i} ${sp.person}`, sp.docs.map((d) => d.doc).find((d) => d instanceof Card));
        for (const is of sp.issues || []) issue(`D${day}#${i} ${sp.person}`, is);
        if (sp.tell) issue(`D${day}#${i} ${sp.person}`, sp.tell);
        if (sp.reason) hint(`D${day}#${i} ${sp.person}`, sp.reason);
        if (sp.hint) hint(`D${day}#${i} ${sp.person}`, sp.hint);
        for (const d of sp.docs) {
          if (d.doc instanceof Passport && d.doc.mrz && tw(d.doc.mrz, 8) > d.doc.w - 16) {
            add(`D${day}#${i} ${sp.person}`, '护照机读码', d.doc.mrz, tw(d.doc.mrz, 8), d.doc.w - 16);
          }
        }
      }
    }
    // 宪法每一页
    for (let day = 1; day <= 5; day++) {
      newGame(); S.day = day; S.flags.s13 = true;
      const rb = new Rulebook(day);
      rb.pages.forEach((p, pi) => {
        for (const r of p.rows) {
          if (tw(r.s, r.size) > rb.w - 16) add(`宪法 P${pi + 1}`, '条文', r.s, tw(r.s, r.size), rb.w - 16);
        }
      });
    }
    // 警告单
    const cits = ['拒签无凭据', '拒绝一个人，必须在『检查』里指出他身上哪里不对（§16）', '这位旅客有 3 处不符，你一处都没指出来',
      '拒签凭据不全', '漏查 2 处不符', '还没指出：国籍：美国   VS   时区：北京时间', '罚款：5 token'];
    for (const c of cits) {
      const rows = wrap(c, 10, 152);
      if (rows.length > 3) add('警告单', '一行', c, rows.length * 13, 39);
    }
    // 标题页 / 结局
    const texts = ['拒签须凭据：所有不符项都要指出来', '判错三次，即刻解雇',
      '你被解雇了', '一天之内错 3 次', '§17 判错三次：当场解雇。制度就是制度。',
      '判错 3  ·  放行 0  ·  拒绝 3', '提示：拒签一个人前，先在『检查』里把他身上所有不符项都指出来。',
      '拒签须凭据：所有不符项都要指出来 · 判错三次即解雇'];
    for (const t of texts) if (tw(t, 10) > W - 16) add('画面文字', '一行', t, tw(t, 10), W - 16);
    // 暂停菜单 / 存档菜单：按钮里的字不能压到右边的小字
    const menuTexts = ['继续上班', '回到柜台', '存档', '存下这一天的进度', '回标题页', '进度会留在存档里',
      '声音：开', '声音：关', '按 M 也能切', '暂停', 'ESC 继续',
      '存下这一天的进度：读档后从这天开头再来', '今天下班了，存下进度：读档后接着上明天', '挑一个存档接着玩',
      '第 1 天 · 2026.11.09', '第 1 天 · 286 token', '点一下存到这里', '返回', '读档', '已存到槽位 1'];
    for (const t of menuTexts) {
      if (tw(t, 10) > 260 - 24) add('菜单文字', '按钮', t, tw(t, 10), 260 - 24);
      if (tw(t, 8) > 260 - 24) add('菜单文字', '副标题', t, tw(t, 8), 260 - 24);
    }
    // 存档槽标签：左边是「第 N 天 · M token」，右边是时间，中间不能撞
    for (const t of ['1. 第 1 天 · 286 token', '1. 空槽位']) {
      if (tw(t, 10) + tw('2026/12/08 19:30', 8) > 340 - 24) add('存档槽', '一行', t, tw(t, 10) + tw('2026/12/08 19:30', 8), 340 - 24);
    }
    return bad;
  });
  console.log(out.length ? out.join('\n') : '没有发现放不下的');
  if (errs.length) console.log('错误：', errs.join('\n'));
  await browser.close();
})();
