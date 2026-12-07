// 可达性检查：每位「该拒绝」的旅客，证据能不能真的被点出来？
//   node tools/check_evidence.js
const path = require('path');
const { chromium } = require(process.env.PW_CORE || 'playwright-core');

const CHROME = process.env.CHROME
  || path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe');

const INIT = `(() => {
  let T = 0, q = [];
  performance.now = () => T * 1000;
  window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; };
  window.__tick = (dt) => { T += dt; const cbs = q; q = []; for (const cb of cbs) cb(T * 1000); };
  try { localStorage.clear(); } catch (e) {}
})();`;

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'zh-CN' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  await page.addInitScript(INIT);
  await page.goto(process.env.URL || 'http://127.0.0.1:8952/');
  await page.waitForTimeout(600);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const log = (...a) => console.log(...a);

  const report = await ev(() => {
    const out = [];
    // 造一个假的柜台环境，检查每一对 pair 是否真的能点出来
    for (let day = 1; day <= 5; day++) {
      S.day = day;
      S.flags.s13 = false;
      const q = buildQueue(day);
      for (const spec of q) {
        if (spec.type) continue;
        const need = [];
        for (const is of spec.issues || []) need.push(is);
        if (spec.tell) need.push(spec.tell);
        if (spec.banProof) need.push({ key: 'ban', title: '封号记录' });
        if (!need.length) continue;
        if (!(spec.ok || []).includes('deny')) continue;

        // 收集这个旅客所有证件上真实存在的栏位
        const fields = new Set();
        for (const d of spec.docs) for (const k of Object.keys(d.doc.fields || {})) fields.add(`${d.key}.${k}`);
        // 窗口上的可点处（脸、尾、价签等）
        for (const sp of spec.spots || []) fields.add(sp.key);
        if (day >= 4) fields.add('win.face');
        // 动态生成的单据：GPS 定位（loc）、企查（lk）、收据（rc）、X 光（xr）
        if (spec.locate) { fields.add('loc.位置'); if (spec.locate.stay) fields.add('loc.停留'); }
        if (spec.lookup) for (const [k] of spec.lookup.rows) fields.add(`lk.${k}`);
        if (spec.xray) for (const it of spec.xray) fields.add(it.key);
        // 额度用完的收据：rc.支付方式 之类
        if (spec.limit) fields.add('rc.支付方式');
        // 便签类：jq.下款（锦旗）
        if (spec.person === 'JINQI') fields.add('jq.下款');

        const bad = [];
        for (const is of need) {
          if (is.key === 'ban') continue;                 // 封号清单单独查
          if (is.say) continue;                           // 话里的马脚：点他说的话就出，不走 pairs
          const pairs = is.pairs || [];
          if (!pairs.length) { bad.push(`${is.title}：没有 pairs`); continue; }
          // 每一对 pair 至少要有一对能点得出来
          const ok = pairs.some((p) => p.every((k) => k.startsWith('rule.') || fields.has(k)));
          if (!ok) bad.push(`${is.title}：pairs 全都点不到 ${JSON.stringify(pairs)}`);
        }
        out.push({
          day, person: spec.person, ending: !!spec.ending,
          need: need.map((x) => x.title),
          bad,
          // issues 里的 title 重复 = 玩家看不出漏了哪条，警告单会含糊
          dupTitles: need.length !== new Set(need.map((x) => x.title)).size,
        });
      }
    }
    return out;
  });

  log('检查', report.length, '位该拒绝的旅客\n');
  let problems = 0;
  for (const r of report) {
    const flags = [];
    if (r.bad.length) { flags.push('不可达: ' + r.bad.join('; ')); problems++; }
    if (r.dupTitles) { flags.push('title 重复（警告单会含糊）'); }
    if (r.ending) flags.push('（结局角色，不查证据）');
    log(`  Day ${r.day} ${String(r.person).padEnd(11)} 需要 ${r.need.length} 条: ${r.need.join(' / ')}`,
      flags.length ? '  ⚠ ' + flags.join(' | ') : '');
  }
  log('\n问题数 =', problems);
  log('错误：', errors.length ? errors.join('\n') : '无');
  await browser.close();
})();
