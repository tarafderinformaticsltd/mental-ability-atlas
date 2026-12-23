/* Interactive visual labs */
const EN = s => String(s).replace(/[০-৯]/g, d => BN.indexOf(d));
const WEEK = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const h = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const $ = (root, sel) => root.querySelector(sel);
function frac(x){ return Math.abs(x - Math.round(x)) < 1e-9 ? bn(Math.round(x)) : bn(+x.toFixed(2)); }

const LABS = {
  series: {icon: '∑', bn: 'ধারা বিশ্লেষক', one: 'সংখ্যা দিন, পার্থক্য ও অনুপাতের সারি দেখে নিয়ম ধরুন',
    run(el){
      el.innerHTML = `<label>সংখ্যাগুলো কমা দিয়ে লিখুন: <input type="text" value="২, ৫, ১০, ১৭, ২৬" style="width:100%;max-width:420px"></label>
      <div class="row" style="margin-top:8px"><span class="chip" data-v="৩, ৭, ১৫, ৩১, ৬৩">×২ + ১</span><span class="chip" data-v="১, ৮, ২৭, ৬৪">ঘন</span><span class="chip" data-v="১, ১, ২, ৩, ৫, ৮">ফিবোনাচ্চি</span><span class="chip" data-v="১, ১০, ২, ২০, ৩, ৩০">একান্তর</span></div><div class="out"></div>`;
      const inp = $(el, 'input'), out = $(el, '.out');
      const go = () => {
        const a = EN(inp.value).split(/[,\s]+/).filter(Boolean).map(Number).filter(x => !isNaN(x));
        if (a.length < 3) { out.innerHTML = 'অন্তত ৩টি সংখ্যা দিন।'; return; }
        let rows = [a], msg = '', next = null;
        for (let k = 0; k < 3; k++) { const p = rows[rows.length - 1]; if (p.length < 2) break; rows.push(p.slice(1).map((v, i) => v - p[i])); }
        const LBL = ['ধারা', '১ম পার্থক্য', '২য় পার্থক্য', '৩য় পার্থক্য'];
        let html = '<table class="tb">' + rows.map((r, i) => `<tr><th>${LBL[i]}</th>${r.map(v => `<td>${bn(v)}</td>`).join('')}</tr>`).join('') + '</table>';
        for (let k = 1; k < rows.length; k++) { const r = rows[k]; if (r.length >= 2 && r.every(v => v === r[0])) { let add = r[0]; for (let j = k - 1; j >= 0; j--) add = rows[j][rows[j].length - 1] + add; next = add; msg = `${bn(k)} ধাপ পার্থক্য নেওয়ার পর পার্থক্য স্থির (${bn(r[0])})।`; break; } }
        const ratio = a.slice(1).map((v, i) => v / a[i]);
        if (next === null && a.every(v => v) && ratio.every(v => Math.abs(v - ratio[0]) < 1e-9)) { next = a[a.length - 1] * ratio[0]; msg = `অনুপাত স্থির (×${frac(ratio[0])})।`; }
        if (next === null) { for (let m = 2; m <= 4 && next === null; m++) for (let c = -5; c <= 5; c++) if (a.slice(1).every((v, i) => v === a[i] * m + c)) { next = a[a.length - 1] * m + c; msg = `প্রতিটি পদ = আগের পদ × ${bn(m)} ${c >= 0 ? '+' : '−'} ${bn(Math.abs(c))}।`; break; } }
        if (next === null && a.length >= 4 && a.slice(2).every((v, i) => v === a[i] + a[i + 1])) { next = a[a.length - 1] + a[a.length - 2]; msg = 'প্রতিটি পদ আগের দুই পদের যোগফল (ফিবোনাচ্চি ধরন)।'; }
        if (next === null && a.length >= 5) { const od = a.filter((_, i) => i % 2 === 0), ev = a.filter((_, i) => i % 2); msg = `একান্তর ধারা হতে পারে: বিজোড় অবস্থান ${od.map(bn).join(', ')}; জোড় অবস্থান ${ev.map(bn).join(', ')}। দুটি আলাদা ধারা হিসেবে দেখুন।`; }
        out.innerHTML = html + `<p>${msg || 'সরল নিয়ম পাওয়া যায়নি; বর্গ, ঘন বা মৌলিক সংখ্যার সাথে মিলিয়ে দেখুন।'}${next !== null ? ` পরের পদ: <b>${frac(next)}</b>` : ''}</p>`;
      };
      inp.oninput = go; el.querySelectorAll('[data-v]').forEach(c => c.onclick = () => { inp.value = c.dataset.v; go(); }); go();
    }},
  alpha: {icon: '🔤', bn: 'বর্ণমালা ফিতা', one: 'অবস্থান, বিপরীত বর্ণ ও ঘর সরানো এক নজরে',
    run(el){
      el.innerHTML = `<div class="alpha-strip">${[...AZ].map((c, i) => `<div data-i="${i}"><b>${c}</b><small>${bn(i + 1)}</small></div>`).join('')}</div>
      <div class="row" style="margin-top:10px"><label>সরান (k): <input type="number" value="3" min="-25" max="25" style="width:80px"></label><span class="muted small">একটি বর্ণে চাপ দিন। EJOTY: ৫, ১০, ১৫, ২০, ২৫</span></div><div class="out">একটি বর্ণ বেছে নিন।</div>`;
      const cells = el.querySelectorAll('.alpha-strip div'), out = $(el, '.out'), k = $(el, 'input'); let sel = 0;
      const go = () => { const kk = +k.value || 0, opp = 25 - sel, sh = ((sel + kk) % 26 + 26) % 26;
        cells.forEach((c, i) => c.className = i === sel ? 'hl' : (i === opp || i === sh) ? 'hl2' : '');
        out.innerHTML = `<b>${AZ[sel]}</b>: বাম থেকে ${bn(sel + 1)}তম, ডান থেকে ${bn(26 - sel)}তম। বিপরীত বর্ণ <b>${AZ[opp]}</b> (২৭ − ${bn(sel + 1)} = ${bn(opp + 1)})। ${bn(kk)} ঘর সরালে <b>${AZ[sh]}</b>।`; };
      cells.forEach(c => c.onclick = () => { sel = +c.dataset.i; go(); }); k.oninput = go; go();
    }},
  coder: {icon: '⌨', bn: 'সংকেত যন্ত্র', one: 'শব্দকে নিয়ম মেনে সংকেতে বদলান, অথবা নিয়ম খুঁজুন',
    run(el){
      el.innerHTML = `<div class="row"><input type="text" value="CODE" style="width:160px"><select><option value="shift">প্রতি বর্ণ +k</option><option value="opp">বিপরীত বর্ণ (২৭ − n)</option><option value="rev">উল্টে লেখা</option><option value="revshift">উল্টে +k</option><option value="sum">অবস্থানের যোগফল</option></select><label>k <input type="number" value="1" style="width:70px"></label></div>
      <div class="out"></div><h3>নিয়ম খুঁজুন</h3><div class="row"><input type="text" value="CAT" style="width:120px" class="w2"> → <input type="text" value="FDW" style="width:120px" class="c2"></div><div class="out o2"></div>`;
      const [w, sel, k] = [el.querySelector('input'), $(el, 'select'), el.querySelectorAll('input')[1]], out = $(el, '.out');
      const shift = (c, n) => AZ[((AZ.indexOf(c) + n) % 26 + 26) % 26] || c;
      const go = () => { const s = w.value.toUpperCase().replace(/[^A-Z]/g, ''), kk = +k.value || 0; let r = '', why = '';
        if (sel.value === 'shift') { r = [...s].map(c => shift(c, kk)).join(''); why = `প্রতিটি বর্ণ ${bn(kk)} ঘর সামনে`; }
        if (sel.value === 'opp') { r = [...s].map(c => AZ[25 - AZ.indexOf(c)]).join(''); why = 'A↔Z, B↔Y …'; }
        if (sel.value === 'rev') { r = [...s].reverse().join(''); why = 'শেষ বর্ণ প্রথমে'; }
        if (sel.value === 'revshift') { r = [...s].reverse().map(c => shift(c, kk)).join(''); why = `উল্টে, তারপর ${bn(kk)} ঘর`; }
        if (sel.value === 'sum') { const v = [...s].map(c => AZ.indexOf(c) + 1); r = bn(v.reduce((a, b) => a + b, 0)); why = v.map(bn).join(' + '); }
        out.innerHTML = `${esc(s)} → <b style="font-size:20px">${esc(r)}</b> <span class="muted">(${why})</span>`; };
      const w2 = $(el, '.w2'), c2 = $(el, '.c2'), o2 = $(el, '.o2');
      const find = () => { const a = w2.value.toUpperCase().replace(/[^A-Z]/g, ''), b = c2.value.toUpperCase().replace(/[^A-Z]/g, '');
        if (!a || a.length !== b.length) { o2.innerHTML = 'দুটি শব্দের দৈর্ঘ্য সমান হতে হবে।'; return; }
        const d = [...a].map((c, i) => ((AZ.indexOf(b[i]) - AZ.indexOf(c)) % 26 + 26) % 26);
        const dr = [...a].reverse().map((c, i) => ((AZ.indexOf(b[i]) - AZ.indexOf(c)) % 26 + 26) % 26);
        let m = `প্রতি বর্ণের সরণ: ${d.map(x => '+' + bn(x)).join(', ')}। `;
        if (d.every(x => x === d[0])) m += `<b>নিয়ম: সব বর্ণ +${bn(d[0])}</b>`; else if ([...a].every((c, i) => AZ.indexOf(b[i]) === 25 - AZ.indexOf(c))) m += '<b>নিয়ম: বিপরীত বর্ণ</b>';
        else if (dr.every(x => x === dr[0])) m += `<b>নিয়ম: উল্টে লিখে +${bn(dr[0])}</b>`; else if (d.every((x, i) => i === 0 || x - d[i - 1] === d[1] - d[0])) m += '<b>নিয়ম: সরণ সমান্তর ধারায় বাড়ছে</b>'; else m += 'সরল নিয়ম মেলেনি।';
        o2.innerHTML = m; };
      [w, sel, k].forEach(x => x.oninput = go); [w2, c2].forEach(x => x.oninput = find); go(); find();
    }},
  clock: {icon: '🕒', bn: 'ঘড়ির কোণ ও আয়না', one: 'সময় বদলান: কোণ, আয়নার সময় ও কাঁটা মিলনের সময়',
    run(el){
      el.innerHTML = `<div class="row"><div class="cf"></div><div style="flex:1;min-width:220px"><label>ঘণ্টা <input type="range" min="1" max="12" value="3" class="hh"></label><br><label>মিনিট <input type="range" min="0" max="59" value="40" class="mm"></label><div class="out"></div></div></div>`;
      const hh = $(el, '.hh'), mm = $(el, '.mm'), cf = $(el, '.cf'), out = $(el, '.out');
      const go = () => { const H = +hh.value, M = +mm.value; cf.innerHTML = clockSvg(H, M, 180);
        let a = Math.abs(30 * (H % 12) - 5.5 * M); if (a > 180) a = 360 - a;
        let mh = 11 - H, mmn = 60 - M; if (mmn === 60) { mmn = 0; mh += 1; } if (mh <= 0) mh += 12;
        const co = 60 * (H % 12) / 11;
        out.innerHTML = `সময় ${bn(H)}:${bn(String(M).padStart(2, '0'))}<br>কোণ = |৩০×${bn(H % 12)} − ৫.৫×${bn(M)}| = <b>${frac(a)}°</b><br>আয়নায় দেখাবে: <b>${bn(mh)}:${bn(String(mmn).padStart(2, '0'))}</b> (১১:৬০ − সময়)<br>${bn(H % 12 || 12)}টা থেকে পরের ঘণ্টার মধ্যে কাঁটা মিলবে: ${bn(H % 12 || 12)}টা ${frac(co)} মিনিটে${H === 11 ? ' (১১টার পর প্রথম মিলন ১২টায়)' : ''}`; };
      hh.oninput = mm.oninput = go; go();
    }},
  calendar: {icon: '📅', bn: 'বার নির্ণয় (অতিরিক্ত দিন)', one: 'যেকোনো তারিখের বার, অতিরিক্ত দিনের ধাপসহ',
    run(el){
      el.innerHTML = `<label>তারিখ <input type="date" value="1971-12-16"></label><div class="out"></div>`;
      const d = $(el, 'input'), out = $(el, '.out');
      const go = () => { const [Y, Mo, D] = d.value.split('-').map(Number); if (!Y) return;
        const y = Y - 1, cent = Math.floor(y / 400) * 400, rest = y - cent, c100 = Math.floor(rest / 100), yy = rest % 100;
        const cOdd = [0, 5, 3, 1][c100], leaps = Math.floor(yy / 4), yOdd = (yy + leaps) % 7;
        const ml = [31, (Y % 4 === 0 && (Y % 100 !== 0 || Y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        const mDays = ml.slice(0, Mo - 1).reduce((a, b) => a + b, 0), tot = (cOdd + yOdd + mDays + D) % 7;
        const real = new Date(Date.UTC(Y, Mo - 1, D)).getUTCDay();
        out.innerHTML = `${bn(Y - 1)} সাল পর্যন্ত পূর্ণ বছর: ${bn(cent)} বছর → ০; তারপর ${bn(c100 * 100)} বছর → ${bn(cOdd)}; বাকি ${bn(yy)} বছরে অধিবর্ষ ${bn(leaps)}টি → (${bn(yy)} + ${bn(leaps)}) mod ৭ = ${bn(yOdd)}<br>
        চলতি বছরের আগের মাসগুলোর দিন ${bn(mDays)} + তারিখ ${bn(D)}<br>মোট অতিরিক্ত দিন = (${bn(cOdd)} + ${bn(yOdd)} + ${bn(mDays)} + ${bn(D)}) mod ৭ = <b>${bn(tot)}</b> → <b>${WEEK[tot]}</b>${tot !== real ? ' (মিলিয়ে দেখুন)' : ' ✓'}<br><span class="muted small">০ = রবিবার, ১ = সোমবার … ৬ = শনিবার</span>`; };
      d.oninput = go; go();
    }},
  direction: {icon: '🧭', bn: 'পথ আঁকা ও দূরত্ব', one: 'হাঁটার ধাপ যোগ করুন, শেষ অবস্থান ও সোজা দূরত্ব দেখুন',
    run(el){
      el.innerHTML = `<div class="row"><select class="dr"><option value="0">উত্তরে</option><option value="90">পূর্বে</option><option value="180">দক্ষিণে</option><option value="270">পশ্চিমে</option><option value="R">ডানে ঘুরে</option><option value="L">বামে ঘুরে</option></select><input type="number" value="4" min="1" max="30" style="width:80px"> কিমি <button class="btn primary add">যোগ করুন</button><button class="btn clr">মুছুন</button></div><div class="row"><div class="pf"></div><div class="out" style="flex:1"></div></div>`;
      let legs = [[0, 3], [90, 4]], head = 90; const out = $(el, '.out'), pf = $(el, '.pf');
      const NM = {0: 'উত্তর', 90: 'পূর্ব', 180: 'দক্ষিণ', 270: 'পশ্চিম'};
      const go = () => { let x = 0, y = 0; legs.forEach(([hd, d]) => { x += d * Math.round(Math.sin(hd * Math.PI / 180)); y += d * Math.round(Math.cos(hd * Math.PI / 180)); });
        pf.innerHTML = legs.length ? FIG.path({legs}) : ''; const dist = Math.hypot(x, y);
        const dir = (y > 0 ? 'উত্তর' : y < 0 ? 'দক্ষিণ' : '') + (x && y ? '-' : '') + (x > 0 ? 'পূর্ব' : x < 0 ? 'পশ্চিম' : '');
        out.innerHTML = legs.map(([hd, d], i) => `${bn(i + 1)}. ${NM[hd]} দিকে ${bn(d)} কিমি`).join('<br>') + `<br>পূর্ব-পশ্চিম সরণ ${bn(Math.abs(x))} কিমি ${x >= 0 ? 'পূর্বে' : 'পশ্চিমে'}, উত্তর-দক্ষিণ সরণ ${bn(Math.abs(y))} কিমি ${y >= 0 ? 'উত্তরে' : 'দক্ষিণে'}<br>সোজা দূরত্ব = √(${bn(x * x)} + ${bn(y * y)}) = <b>${frac(dist)} কিমি</b>${dist ? `, দিক <b>${dir}</b>` : ''}<br><span class="muted small">এখন মুখ ${NM[head]} দিকে</span>`; };
      $(el, '.add').onclick = () => { const v = $(el, '.dr').value, d = +el.querySelector('input').value || 1; head = v === 'R' ? (head + 90) % 360 : v === 'L' ? (head + 270) % 360 : +v; legs.push([head, d]); if (legs.length > 10) legs.shift(); go(); };
      $(el, '.clr').onclick = () => { legs = []; head = 0; go(); }; go();
    }},
  syllogism: {icon: '∴', bn: 'সিলোজিজম যাচাইকারী', one: 'দুটি বিবৃতি বেছে নিন; সব সম্ভাব্য চিত্র যাচাই করে সিদ্ধান্ত বলবে',
    run(el){
      const opt = (sel) => `<select class="${sel}"><option value="all">সব</option><option value="no">কোনো … নয়</option><option value="some">কিছু</option><option value="somenot">কিছু … নয়</option></select>`;
      const pair = (c, a, b) => `<select class="${c}a">${['A', 'B', 'C'].map(x => `<option ${x === a ? 'selected' : ''}>${x}</option>`).join('')}</select> → <select class="${c}b">${['A', 'B', 'C'].map(x => `<option ${x === b ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
      el.innerHTML = `<div class="small muted">A, B, C তিনটি শ্রেণি। “কোনো A B নয়” ধরনের বিবৃতি বেছে নিন।</div>
      <div class="row">বিবৃতি ১: ${opt('k1')} ${pair('p1', 'A', 'B')}</div><div class="row">বিবৃতি ২: ${opt('k2')} ${pair('p2', 'B', 'C')}</div><div class="row">সিদ্ধান্ত: ${opt('k3')} ${pair('p3', 'A', 'C')}</div><div class="out"></div>`;
      const out = $(el, '.out');
      const holds = (model, k, a, b) => { const has = (f) => model.some(f);
        if (k === 'all') return !has(r => r[a] && !r[b]); if (k === 'no') return !has(r => r[a] && r[b]);
        if (k === 'some') return has(r => r[a] && r[b]); return has(r => r[a] && !r[b]); };
      const REG = []; for (let m = 1; m < 8; m++) REG.push([!!(m & 1), !!(m & 2), !!(m & 4)]);
      const go = () => { const g = c => ({k: $(el, '.k' + c).value, a: 'ABC'.indexOf($(el, '.p' + c + 'a').value), b: 'ABC'.indexOf($(el, '.p' + c + 'b').value)});
        const s1 = g(1), s2 = g(2), c = g(3); let models = 0, yes = 0;
        for (let mask = 1; mask < 128; mask++) { const md = REG.filter((_, i) => mask >> i & 1);
          if (![0, 1, 2].every(i => md.some(r => r[i]))) continue;
          if (!holds(md, s1.k, s1.a, s1.b) || !holds(md, s2.k, s2.a, s2.b)) continue;
          models++; if (holds(md, c.k, c.a, c.b)) yes++; }
        const word = {all: 'সব', no: 'কোনো', some: 'কিছু', somenot: 'কিছু'}, tail = {all: '', no: ' নয়', some: '', somenot: ' নয়'};
        const say = (x) => `${word[x.k]} ${'ABC'[x.a]} হলো ${'ABC'[x.b]}${tail[x.k]}`;
        out.innerHTML = !models ? 'বিবৃতি দুটি একসাথে সত্য হতে পারে না।' : `“${say(s1)}” ও “${say(s2)}” মেনে ${bn(models)}টি ভিন্ন ভেন চিত্র আঁকা যায়। সিদ্ধান্ত “${say(c)}” সত্য ${bn(yes)}টিতে।<br>` +
          (yes === models ? '<b style="color:var(--ok)">অনুসরণ করে (সব চিত্রে সত্য)</b>' : yes === 0 ? '<b style="color:var(--bad)">কখনোই সত্য নয় (বিপরীতটি নিশ্চিত)</b>' : '<b style="color:var(--orange)">নিশ্চিত নয় (কিছু চিত্রে মিথ্যা)</b>') + '<br><span class="muted small">প্রতিটি শ্রেণি খালি নয় ধরে নেওয়া হয়েছে।</span>'; };
      el.querySelectorAll('select').forEach(s => s.onchange = go); go();
    }},
  venn: {icon: '◎', bn: 'ভেন গণক', one: 'দুই সেটের সংখ্যা দিন, প্রতিটি অঞ্চলের সংখ্যা দেখুন',
    run(el){
      el.innerHTML = `<div class="row"><label>মোট <input type="number" value="50" style="width:80px" class="n"></label><label>A <input type="number" value="30" style="width:80px" class="a"></label><label>B <input type="number" value="25" style="width:80px" class="b"></label><label>A ও B দুটিই <input type="number" value="10" style="width:80px" class="ab"></label></div><div class="row"><div class="vf"></div><div class="out" style="flex:1"></div></div>`;
      const g = c => +$(el, '.' + c).value || 0, out = $(el, '.out'), vf = $(el, '.vf');
      const go = () => { const n = g('n'), a = g('a'), b = g('b'), ab = g('ab'), oa = a - ab, ob = b - ab, u = a + b - ab, ne = n - u;
        vf.innerHTML = svg(240, 150, `<rect x="2" y="2" width="236" height="146" rx="10" fill="none" stroke="var(--line)"/><circle cx="95" cy="75" r="55" fill="var(--tealbg)" fill-opacity=".7" stroke="currentColor"/><circle cx="150" cy="75" r="55" fill="var(--orangebg)" fill-opacity=".7" stroke="currentColor"/>` + T(70, 75, bn(oa), 16, 'font-weight="700"') + T(122, 75, bn(ab), 16, 'font-weight="700"') + T(178, 75, bn(ob), 16, 'font-weight="700"') + T(80, 14, 'A', 13) + T(165, 14, 'B', 13) + T(215, 138, bn(ne), 14));
        out.innerHTML = `শুধু A = ${bn(a)} − ${bn(ab)} = <b>${bn(oa)}</b><br>শুধু B = ${bn(b)} − ${bn(ab)} = <b>${bn(ob)}</b><br>অন্তত একটি = ${bn(a)} + ${bn(b)} − ${bn(ab)} = <b>${bn(u)}</b><br>কোনোটিই নয় = ${bn(n)} − ${bn(u)} = <b>${bn(ne)}</b>${oa < 0 || ob < 0 || ne < 0 ? '<br><span style="color:var(--bad)">সংখ্যাগুলো সামঞ্জস্যপূর্ণ নয়।</span>' : ''}`; };
      el.querySelectorAll('input').forEach(i => i.oninput = go); go();
    }},
  dice: {icon: '🎲', bn: 'নেট ভাঁজ যন্ত্র', one: 'ঘনকের ১১টি নেটের যেকোনোটি বেছে নিন, কোন তল কার বিপরীত দেখুন',
    run(el){
      const NETS = [[[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]],[[0,1],[1,1],[2,1],[3,1],[0,0],[0,2]],[[0,1],[1,1],[2,1],[3,1],[0,0],[1,2]],[[0,1],[1,1],[2,1],[3,1],[0,0],[2,2]],[[0,1],[1,1],[2,1],[3,1],[0,0],[3,2]],[[0,1],[1,1],[2,1],[3,1],[1,0],[2,2]],
        [[0,0],[1,0],[1,1],[2,1],[3,1],[3,2]],[[0,0],[1,0],[1,1],[2,1],[3,1],[2,2]],[[0,0],[1,0],[1,1],[2,1],[2,2],[3,2]],[[0,0],[1,0],[2,0],[2,1],[3,1],[4,1]],[[0,0],[1,0],[1,1],[2,1],[3,1],[1,2]]];
      el.innerHTML = `<div class="row">নেট: ${NETS.map((_, i) => `<span class="chip" data-i="${i}">${bn(i + 1)}</span>`).join('')}</div><div class="row"><div class="nf"></div><div class="out" style="flex:1"></div></div>`;
      const out = $(el, '.out'), nf = $(el, '.nf');
      const fold = (net) => { const cells = new Set(net.map(c => c.join())), face = {}; const st0 = {T: 'T', Bo: 'Bo', N: 'N', S: 'S', E: 'E', W: 'W'};
        face[net[0].join()] = 'Bo'; const stack = [[net[0], st0]];
        while (stack.length) { const [[cx, cy], st] = stack.pop();
          for (const [dx, dy, dn] of [[1, 0, 'E'], [-1, 0, 'W'], [0, -1, 'N'], [0, 1, 'S']]) { const nb = [cx + dx, cy + dy], key = nb.join();
            if (!cells.has(key) || face[key]) continue; const s = {...st};
            if (dn === 'E') [s.Bo, s.E, s.T, s.W] = [st.E, st.T, st.W, st.Bo]; if (dn === 'W') [s.Bo, s.W, s.T, s.E] = [st.W, st.T, st.E, st.Bo];
            if (dn === 'N') [s.Bo, s.N, s.T, s.S] = [st.N, st.T, st.S, st.Bo]; if (dn === 'S') [s.Bo, s.S, s.T, s.N] = [st.S, st.T, st.N, st.Bo];
            face[key] = s.Bo; stack.push([nb, s]); } }
        return face; };
      const OPP = {T: 'Bo', Bo: 'T', N: 'S', S: 'N', E: 'W', W: 'E'};
      const go = (i) => { el.querySelectorAll('[data-i]').forEach(c => c.classList.toggle('on', +c.dataset.i === i)); const net = NETS[i], face = fold(net);
        nf.innerHTML = FIG.net({cells: net.map((c, j) => [c[0], c[1], bn(j + 1)])});
        const pairs = []; net.forEach((c, j) => { const k = net.findIndex(d => face[d.join()] === OPP[face[c.join()]]); if (j < k) pairs.push(`${bn(j + 1)} ↔ ${bn(k + 1)}`); });
        out.innerHTML = `বিপরীত তলের জোড়া: <b>${pairs.join(', ')}</b><br><span class="muted small">লক্ষ করুন: একই সারি/কলামে এক ঘর বাদ দিয়ে থাকা ঘর বিপরীত হয়।</span>`; };
      el.querySelectorAll('[data-i]').forEach(c => c.onclick = () => go(+c.dataset.i)); go(0);
    }},
  cube: {icon: '🧊', bn: 'রং করা ঘনক', one: 'n বদলান: কয়টি ছোট ঘনকে ৩, ২, ১ বা ০ তল রং',
    run(el){
      el.innerHTML = `<label>n = <b class="nv">৪</b> <input type="range" min="2" max="10" value="4"></label><div class="row"><div class="cf"></div><div class="out" style="flex:1"></div></div>`;
      const r = $(el, 'input'), out = $(el, '.out'), cf = $(el, '.cf');
      const go = () => { const n = +r.value, k = n - 2; $(el, '.nv').textContent = bn(n); cf.innerHTML = isoCube(n, 190);
        out.innerHTML = `<table class="tb"><tr><td>৩ তল রং (কোণ)</td><td>৮</td><td><b>৮</b></td></tr><tr><td>২ তল রং (ধার)</td><td>১২(n−২)</td><td><b>${bn(12 * k)}</b></td></tr><tr><td>১ তল রং (তলের মাঝ)</td><td>৬(n−২)²</td><td><b>${bn(6 * k * k)}</b></td></tr><tr><td>রং নেই (ভেতর)</td><td>(n−২)³</td><td><b>${bn(k ** 3)}</b></td></tr><tr><td>মোট</td><td>n³</td><td><b>${bn(n ** 3)}</b></td></tr></table>`; };
      r.oninput = go; go();
    }},
  mirror: {icon: '🪞', bn: 'আয়না ও পানির প্রতিবিম্ব', one: 'যেকোনো শব্দ লিখুন, দুই রকম প্রতিবিম্ব দেখুন',
    run(el){
      el.innerHTML = `<input type="text" value="BOX MOM" style="width:220px"><div class="grid3" style="margin-top:10px"><div class="out"><div class="small muted">আসল</div><span class="mirrortxt a"></span></div><div class="out"><div class="small muted">খাড়া আয়নায় (বাম-ডান উল্টো)</div><span class="mirrortxt b" style="transform:scaleX(-1)"></span></div><div class="out"><div class="small muted">পানিতে (উপর-নিচ উল্টো)</div><span class="mirrortxt c" style="transform:scaleY(-1)"></span></div></div><p class="out small"></p>`;
      const i = $(el, 'input'), ps = el.querySelectorAll('p.out')[0];
      const go = () => { const s = i.value.toUpperCase().slice(0, 14); ['a', 'b', 'c'].forEach(c => $(el, '.' + c).textContent = s);
        const V = new Set('AHIMOTUVWXY'), H = new Set('BCDEHIKOX'), L = [...s].filter(c => /[A-Z]/.test(c));
        const mirOk = L.every(c => V.has(c)) && s.replace(/ /g, '') === [...s.replace(/ /g, '')].reverse().join(''), watOk = L.every(c => H.has(c));
        ps.innerHTML = `আয়নায় হুবহু একই দেখাবে? <b>${mirOk ? 'হ্যাঁ' : 'না'}</b> · পানিতে হুবহু একই দেখাবে? <b>${watOk ? 'হ্যাঁ' : 'না'}</b>`; };
      i.oninput = go; go();
    }},
  fold: {icon: '📄', bn: 'ভাঁজ ও ছিদ্র', one: 'ভাঁজ বেছে নিন, ভাঁজ করা অংশে ক্লিক করে ছিদ্র করুন, তারপর খুলে দেখুন',
    run(el){
      el.innerHTML = `<div class="row"><span class="chip on" data-f="v">বাম → ডান</span><span class="chip" data-f="h">উপর → নিচ</span><span class="chip" data-f="vh">দুটিই</span><span class="chip" data-f="d">কর্ণ বরাবর</span></div><div class="row"><div><div class="small muted">ভাঁজ করা কাগজ (ঘরে চাপ দিন)</div><div class="pf"></div></div><div><div class="small muted">খোলার পর</div><div class="uf"></div></div></div><div class="out small"></div>`;
      let folds = ['v'], holes = []; const pf = $(el, '.pf'), uf = $(el, '.uf'), out = $(el, '.out');
      const region = (x, y) => folds.every(k => k === 'v' ? x >= 2 : k === 'h' ? y >= 2 : x < y);
      const unfold = () => { let hs = holes.map(h => h.join()); for (const k of [...folds].reverse()) { const add = hs.map(s => { const [x, y] = s.split(',').map(Number); return (k === 'v' ? [3 - x, y] : k === 'h' ? [x, 3 - y] : [y, x]).join(); }); hs = [...new Set([...hs, ...add])]; } return hs.map(s => s.split(',').map(Number)); };
      const go = () => { pf.innerHTML = paperSvg(holes, region, 160, folds.includes('d')); uf.innerHTML = paperSvg(unfold(), null, 160);
        pf.querySelectorAll('rect').forEach((r, idx) => { if (idx >= 16) return; const x = Math.floor(idx / 4), y = idx % 4; if (!region(x, y)) return; r.style.cursor = 'pointer';
          r.addEventListener('click', () => { const i = holes.findIndex(h => h[0] === x && h[1] === y); i >= 0 ? holes.splice(i, 1) : holes.push([x, y]); go(); }); });
        out.textContent = `ছিদ্র ${bn(holes.length)}টি × ২^${bn(folds.length)} = ${bn(unfold().length)}টি`; };
      el.querySelectorAll('[data-f]').forEach(c => c.onclick = () => { el.querySelectorAll('[data-f]').forEach(d => d.classList.toggle('on', d === c)); folds = c.dataset.f === 'vh' ? ['v', 'h'] : [c.dataset.f]; holes = []; go(); });
      holes = [[2, 1]]; go();
    }},
  figcount: {icon: '△', bn: 'চিত্র গণনা', one: 'ছকের মাপ বা রেখার সংখ্যা বদলান, সূত্রে গণনা দেখুন',
    run(el){
      el.innerHTML = `<div class="grid2"><div><label>সারি <input type="range" min="1" max="6" value="3" class="r"></label><label>কলাম <input type="range" min="1" max="6" value="3" class="c"></label><div class="gf"></div><div class="out o1"></div></div>
      <div><label>শীর্ষ থেকে রেখা <input type="range" min="0" max="5" value="2" class="k"></label><label>আনুভূমিক রেখা <input type="range" min="1" max="4" value="1" class="p"></label><div class="tf"></div><div class="out o2"></div></div></div>`;
      const g = c => +$(el, '.' + c).value, C2 = n => n * (n - 1) / 2;
      const go = () => { const r = g('r'), c = g('c'), k = g('k'), p = g('p'); let sq = 0; for (let s = 1; s <= Math.min(r, c); s++) sq += (r - s + 1) * (c - s + 1);
        $(el, '.gf').innerHTML = FIG.sqgrid({r, c}); $(el, '.o1').innerHTML = `${bn(r)} × ${bn(c)} ছকে বর্গ <b>${bn(sq)}</b>টি, আয়ত (বর্গসহ) C(${bn(r + 1)},২) × C(${bn(c + 1)},২) = <b>${bn(C2(r + 1) * C2(c + 1))}</b>টি`;
        $(el, '.tf').innerHTML = FIG.tri({k, p}); $(el, '.o2').innerHTML = `ত্রিভুজ = C(${bn(k + 2)},২) × ${bn(p)} = <b>${bn(C2(k + 2) * p)}</b>টি`; };
      el.querySelectorAll('input').forEach(i => i.oninput = go); go();
    }},
  rank: {icon: '🏁', bn: 'ক্রম গণক', one: 'দুই দিক থেকে অবস্থান দিন, মোট ও অন্য দিকের অবস্থান পান',
    run(el){
      el.innerHTML = `<div class="row"><label>বাম/উপর থেকে <input type="number" value="12" class="a" style="width:80px"></label><label>ডান/নিচ থেকে <input type="number" value="18" class="b" style="width:80px"></label></div><div class="rf"></div><div class="out"></div>`;
      const go = () => { const a = +$(el, '.a').value || 1, b = +$(el, '.b').value || 1, n = a + b - 1; let cells = '';
        const show = Math.min(n, 40); for (let i = 1; i <= show; i++) cells += `<span style="display:inline-block;width:14px;height:22px;margin:1px;border-radius:3px;background:${i === a ? 'var(--orange)' : 'var(--tealbg)'}"></span>`;
        $(el, '.rf').innerHTML = cells + (n > 40 ? ' …' : '');
        $(el, '.out').innerHTML = `মোট = ${bn(a)} + ${bn(b)} − ১ = <b>${bn(n)}</b> জন (নিজেকে দুবার গোনা হয়েছে বলে ১ বাদ)।`; };
      el.querySelectorAll('input').forEach(i => i.oninput = go); go();
    }},
  gears: {icon: '⚙', bn: 'গিয়ার শিকল', one: 'গিয়ারের সংখ্যা ও দাঁত বদলান, দিক ও গতি দেখুন',
    run(el){
      el.innerHTML = `<div class="row"><label>গিয়ার <input type="range" min="2" max="7" value="4" class="n"></label><label>১ম গিয়ারের দাঁত <input type="number" value="20" class="t1" style="width:70px"></label><label>শেষ গিয়ারের দাঁত <input type="number" value="40" class="t2" style="width:70px"></label><label>১ম গিয়ার মিনিটে <input type="number" value="60" class="rpm" style="width:70px"></label></div><div class="gf" style="overflow-x:auto"></div><div class="out"></div>`;
      const go = () => { const n = +$(el, '.n').value, t1 = +$(el, '.t1').value || 1, t2 = +$(el, '.t2').value || 1, rpm = +$(el, '.rpm').value || 0; let b = '';
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        for (let i = 0; i < n; i++) { const cx = 40 + i * 62, dir = i % 2 ? -1 : 1;
          b += `<g>${reduce ? '' : `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} 45" to="${360 * dir} ${cx} 45" dur="${i % 2 ? 4 : 4}s" repeatCount="indefinite"/>`}${gearPath(cx, 45, 32, 10, i % 2 ? 18 : 0)}</g>` + T(cx, 45, i % 2 ? '↺' : '↻', 16, `fill="${i % 2 ? 'var(--orange)' : 'var(--teal)'}"`); }
        $(el, '.gf').innerHTML = svg(80 + (n - 1) * 62, 90, b);
        $(el, '.out').innerHTML = `শেষ (${bn(n)}তম) গিয়ার ঘোরে ${n % 2 ? '<b>প্রথমটির দিকেই</b>' : '<b>প্রথমটির উল্টো দিকে</b>'}। মাঝের গিয়ার গতি বদলায় না, শুধু দিক বদলায়।<br>শেষ গিয়ারের গতি = ${bn(t1)} × ${bn(rpm)} ÷ ${bn(t2)} = <b>${frac(t1 * rpm / t2)}</b> বার/মিনিট`; };
      el.querySelectorAll('input').forEach(i => i.oninput = go); go();
    }},
  lever: {icon: '⚖', bn: 'সি-স ভারসাম্য', one: 'দুই পাশের ভার ও দূরত্ব বদলান, পাল্লা কোন দিকে হেলে দেখুন',
    run(el){
      el.innerHTML = `<div class="grid2"><div><label>বাম ভার (কেজি) <input type="range" min="5" max="100" step="5" value="40" class="w1"></label><label>বাম দূরত্ব (মি) <input type="range" min="1" max="8" value="3" class="d1"></label></div><div><label>ডান ভার (কেজি) <input type="range" min="5" max="100" step="5" value="30" class="w2"></label><label>ডান দূরত্ব (মি) <input type="range" min="1" max="8" value="4" class="d2"></label></div></div><div class="lf"></div><div class="out"></div>`;
      const g = c => +$(el, '.' + c).value;
      const go = () => { const w1 = g('w1'), d1 = g('d1'), w2 = g('w2'), d2 = g('d2'), L = w1 * d1, R = w2 * d2, ang = Math.max(-12, Math.min(12, (R - L) / 15));
        const u = 22, cx = 200; let b = `<g transform="rotate(${ang} ${cx} 60)"><line x1="${cx - 8.5 * u}" y1="60" x2="${cx + 8.5 * u}" y2="60" stroke="currentColor" stroke-width="5"/><rect x="${cx - d1 * u - 22}" y="24" width="44" height="34" rx="5" fill="var(--tealbg)" stroke="currentColor"/>${T(cx - d1 * u, 41, bn(w1), 13)}<rect x="${cx + d2 * u - 22}" y="24" width="44" height="34" rx="5" fill="var(--orangebg)" stroke="currentColor"/>${T(cx + d2 * u, 41, bn(w2), 13)}</g><polygon points="${cx},62 ${cx - 16},96 ${cx + 16},96" fill="var(--orange)"/>`;
        $(el, '.lf').innerHTML = svg(400, 100, b);
        $(el, '.out').innerHTML = `বাম ভ্রামক ${bn(w1)} × ${bn(d1)} = ${bn(L)}, ডান ভ্রামক ${bn(w2)} × ${bn(d2)} = ${bn(R)} → ${L === R ? '<b>ভারসাম্যে আছে</b>' : L > R ? '<b>বাম দিকে হেলবে</b>' : '<b>ডান দিকে হেলবে</b>'}<br>ভারসাম্যের জন্য ডানে লাগবে ${frac(L / d2)} কেজি`; };
      el.querySelectorAll('input').forEach(i => i.oninput = go); go();
    }},
};
