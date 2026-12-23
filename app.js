{
const LET = ['a', 'b', 'c', 'd', 'e'];
const EXPFIG = new Set(['syl', 'row', 'circle', 'path', 'grid']);
const LV = {1: 'সহজ', 2: 'মাঝারি', 3: 'কঠিন'};
const app = document.getElementById('app');
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
let D = null, prog = store.get('maa_prog', {}), wrong = new Set(store.get('maa_wrong', [])), quiz = null, timerId = null;
const save = () => { store.set('maa_prog', prog); store.set('maa_wrong', [...wrong]); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RC = id => `var(--c-${D.regions.find(r => r.id === id).color})`;
const topicById = id => D.topics.find(t => t.id === id);
const ordn = n => ({1: '১ম', 2: '২য়', 3: '৩য়', 4: '৪র্থ', 5: '৫ম', 6: '৬ষ্ঠ'}[n] || bn(n) + 'তম');

/* ---------- theme ---------- */
const root = document.documentElement;
function applyTheme(t){ root.setAttribute('data-theme', t); document.getElementById('themeBtn').textContent = t === 'dark' ? '☀' : '☾'; }
(function(){ const saved = store.get('maa_theme', null), host = root.getAttribute('data-theme');
  applyTheme(saved || (host === 'dark' || host === 'light' ? host : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))); })();
document.getElementById('themeBtn').onclick = () => { const t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; applyTheme(t); store.set('maa_theme', t); };

/* ---------- progress ---------- */
function record(q, ok){ const p = prog[q.id] || [0, 0, 0]; p[0]++; if (ok) p[1]++; p[2] = ok ? 1 : 0; prog[q.id] = p; if (ok) wrong.delete(q.id); else wrong.add(q.id); }
function tstats(tid){ let att = 0, cor = 0, seen = 0; for (const q of D.byTopic[tid] || []) { const p = prog[q.id]; if (p) { att += p[0]; cor += p[1]; seen++; } } return {att, cor, seen, acc: att ? cor / att : 0, mastered: att >= 5 && cor / att >= 0.8}; }
function totals(){ let att = 0, cor = 0, right = 0; for (const id in prog) { att += prog[id][0]; cor += prog[id][1]; if (prog[id][2]) right++; } return {att, cor, right, acc: att ? Math.round(100 * cor / att) : 0}; }

/* ---------- question card ---------- */
function optHtml(o){ return typeof o === 'string' ? o : figHtml(o, true); }
function qCard(q, o){
  const el = document.createElement('div'); el.className = 'q';
  const t = topicById(q.t), qfig = q.fig && !EXPFIG.has(q.fig.type) ? `<div class="fig">${figHtml(q.fig)}</div>` : '';
  el.innerHTML = `<div class="qhead"><span>${o.num ? `প্রশ্ন ${bn(o.num)}${o.total ? ' / ' + bn(o.total) : ''} · ` : ''}<a href="#t-${t.id}">${t.bn}</a></span><span>${LV[q.lv] || ''}</span></div>
    <div class="qt">${q.q}</div>${qfig}<div class="opts ${q.o.length === 5 ? 'five' : ''}">${q.o.map((x, i) => `<button class="opt" data-i="${i}"><span class="l">${LET[i]})</span><span>${optHtml(x)}</span></button>`).join('')}</div><div class="exw"></div>`;
  const btns = el.querySelectorAll('.opt');
  const paint = () => {
    btns.forEach((b, i) => { b.classList.remove('pick', 'right', 'wrong');
      if (o.reveal) { if (i === q.a) b.classList.add('right'); else if (i === o.picked) b.classList.add('wrong'); }
      else if (i === o.picked) b.classList.add('pick'); });
    const ex = el.querySelector('.exw');
    if (o.reveal) { const ok = o.picked === q.a, sf = q.fig && EXPFIG.has(q.fig.type) ? `<div class="fig">${figHtml(q.fig)}</div>` : '';
      ex.innerHTML = `<div class="expl"><span class="res ${ok ? 'ok' : 'no'}">${o.picked == null ? 'উত্তর দেওয়া হয়নি।' : ok ? 'সঠিক!' : 'ভুল।'}</span> সঠিক উত্তর: <b>${LET[q.a]})</b><br>${q.e}${sf}</div>`; }
    else ex.innerHTML = '';
  };
  btns.forEach(b => b.onclick = () => { if (o.reveal && o.lock !== false) return; o.picked = +b.dataset.i; if (o.onPick) o.onPick(o.picked); paint(); });
  paint(); el._paint = paint; return el;
}

/* ---------- routing ---------- */
const NAV = [['map', 'অ্যাটলাস'], ['tricks', 'কৌশল'], ['labs', 'ভিজ্যুয়াল ল্যাব'], ['cheat', 'চিটশিট'], ['exams', 'পরীক্ষা নির্দেশিকা'], ['quiz', 'কুইজ']];
document.getElementById('nav').innerHTML = NAV.map(([k, v]) => `<a href="#${k}" data-k="${k}">${v}</a>`).join('');
function route(){
  const hsh = location.hash.slice(1) || 'map'; clearInterval(timerId);
  const base = hsh.startsWith('t-') ? 'map' : hsh.startsWith('lab-') ? 'labs' : (hsh === 'play' || hsh === 'result') ? 'quiz' : hsh;
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.k === base));
  window.scrollTo(0, 0);
  if (hsh.startsWith('t-') && topicById(hsh.slice(2))) return pageTopic(topicById(hsh.slice(2)));
  if (hsh.startsWith('lab-') && LABS[hsh.slice(4)]) return pageLab(hsh.slice(4));
  ({map: pageMap, tricks: pageTricks, labs: pageLabs, cheat: pageCheat, exams: pageExams, quiz: pageQuiz, play: pagePlay, result: pageResult}[hsh] || pageMap)();
}
window.addEventListener('hashchange', route);

/* ---------- map ---------- */
let selected = null;
function pageMap(){
  const tt = totals(), nTricks = D.topics.reduce((a, t) => a + t.tricks.length, 0), mast = D.topics.filter(t => tstats(t.id).mastered).length;
  app.innerHTML = `<div class="eyebrow">মানসিক দক্ষতা · Mental Ability</div><h1>মানসিক দক্ষতার পুরো মানচিত্র</h1>
  <p class="lead">বিসিএস, সরকারি চাকরি, ব্যাংকের সহকারী ব্যবস্থাপক, সহকারী প্রোগ্রামার ও বিশ্ববিদ্যালয় ভর্তি পরীক্ষার মানসিক দক্ষতার সব অধ্যায় এক জায়গায়। বিসিএস সিলেবাসের ছয়টি ভাগ ধরে সাজানো; যেকোনো অধ্যায়ে চাপ দিন।</p>
  <div class="stats"><div class="stat"><b>${bn(D.topics.length)}</b><span>অধ্যায়</span></div><div class="stat"><b>${bn(nTricks)}</b><span>শর্টকাট কৌশল</span></div><div class="stat"><b>${bn(D.qs.length)}</b><span>কুইজ প্রশ্ন</span></div><div class="stat"><b>${bn(mast)}</b><span>আয়ত্ত অধ্যায় · ৫+ চেষ্টায় ৮০% সঠিক</span></div></div>
  <div class="map" id="map"><svg class="links" id="links"></svg>${D.regions.map(r => `<section class="region" style="--rc:${RC(r.id)}"><h3>${r.bn}</h3><div class="en">${r.en}</div><div class="nodes">${D.topics.filter(t => t.region === r.id).map(t => { const s = tstats(t.id);
    return `<button class="node" data-t="${t.id}" style="--rc:${RC(r.id)}"><span class="ic">${t.icon}</span><span class="nm"><b>${t.bn}</b><span class="bar"><i style="width:${Math.round(100 * Math.min(1, s.seen / Math.max(1, D.byTopic[t.id].length)))}%"></i></span></span></button>`; }).join('')}</div></section>`).join('')}</div>
  <div class="detail" id="detail"></div>
  <h2>যেভাবে ব্যবহার করবেন</h2><div class="grid3"><div class="card"><b>১. পড়ুন</b><p class="muted small">অধ্যায় খুলে ধারণা ও শর্টকাট কৌশল দেখুন, সমাধানসহ উদাহরণ নিজে আগে চেষ্টা করুন।</p></div><div class="card"><b>২. দেখুন ও নাড়াচাড়া করুন</b><p class="muted small">ভিজ্যুয়াল ল্যাবে ঘড়ি, ক্যালেন্ডার, ছক্কা, ভাঁজ, গিয়ার নিজে বদলে নিয়মটা চোখে দেখুন।</p></div><div class="card"><b>৩. যাচাই করুন</b><p class="muted small">অধ্যায়ভিত্তিক কুইজ ও পরীক্ষার ধাঁচের মক টেস্ট দিন; ভুলগুলো ভুলের খাতায় জমা হবে।</p></div></div>`;
  app.querySelectorAll('.node').forEach(n => n.onclick = () => { selected = n.dataset.t; showDetail(); drawLinks(); n.scrollIntoView && document.getElementById('detail').scrollIntoView({block: 'nearest', behavior: 'smooth'}); });
  if (selected) showDetail(); requestAnimationFrame(drawLinks);
}
function drawLinks(){
  const m = document.getElementById('map'), sv = document.getElementById('links'); if (!m || !sv) return;
  const mb = m.getBoundingClientRect(), pos = {};
  m.querySelectorAll('.node').forEach(n => { const b = n.getBoundingClientRect(); n.classList.toggle('sel', n.dataset.t === selected); pos[n.dataset.t] = {l: b.left - mb.left, r: b.right - mb.left, y: b.top - mb.top + b.height / 2}; });
  const done = new Set(); let d = '';
  for (const t of D.topics) for (const l of t.links) { const k = [t.id, l].sort().join(); if (done.has(k)) continue; done.add(k);
    const a = pos[t.id], b = pos[l]; if (!a || !b) continue; let x1, x2;
    if (Math.abs(a.l - b.l) < 20) { x1 = a.r; x2 = b.r; const bend = 30; d += `<path class="${t.id === selected || l === selected ? 'hi' : ''}" d="M${x1} ${a.y} C${x1 + bend} ${a.y} ${x2 + bend} ${b.y} ${x2} ${b.y}"/>`; continue; }
    if (a.l < b.l) { x1 = a.r; x2 = b.l; } else { x1 = a.l; x2 = b.r; }
    const mx = (x1 + x2) / 2; d += `<path class="${t.id === selected || l === selected ? 'hi' : ''}" d="M${x1} ${a.y} C${mx} ${a.y} ${mx} ${b.y} ${x2} ${b.y}"/>`; }
  sv.innerHTML = d;
}
window.addEventListener('resize', () => requestAnimationFrame(drawLinks));
function showDetail(){
  const t = topicById(selected), s = tstats(t.id), el = document.getElementById('detail'); if (!el) return;
  el.innerHTML = `<div class="card" style="border-left:5px solid ${RC(t.region)}"><h3 style="margin-top:0">${t.icon} ${t.bn} · <span class="muted">${t.en}</span></h3><p style="margin:4px 0">${t.one}</p>
  <div class="chips"><span class="muted small">যুক্ত অধ্যায়:</span>${t.links.map(l => `<a class="chip" href="#t-${l}">${topicById(l).bn}</a>`).join('')}</div>
  <p class="small muted">${s.att ? `${bn(s.att)}বার চেষ্টা, ${bn(Math.round(100 * s.acc))}% সঠিক${s.mastered ? ' · আয়ত্ত ✓' : ''}` : 'এখনো চেষ্টা করেননি'} · ${bn(D.byTopic[t.id].length)}টি প্রশ্ন</p>
  <div class="row"><a class="btn primary" href="#t-${t.id}">অধ্যায় পড়ুন · ${bn(t.tricks.length)}টি কৌশল</a><button class="btn orange" data-q="${t.id}">কুইজ</button></div></div>`;
  el.querySelector('[data-q]').onclick = () => startQuiz({topic: t.id, n: 10});
}

/* ---------- topic page ---------- */
function pageTopic(t){
  const r = D.regions.find(x => x.id === t.region), ex = D.exams.filter(e => t.exams.includes(e.id));
  app.innerHTML = `<div class="topic-head" style="--rc:${RC(t.region)}"><div class="ic">${t.icon}</div><div style="flex:1;min-width:240px"><div class="eyebrow" style="color:${RC(t.region)}">${r.bn} · ${r.en}</div><h1 style="margin:2px 0">${t.bn}</h1><div class="muted">${t.en} · ${t.one}</div>
  <div style="margin-top:6px">${ex.map(e => `<span class="tag">${e.bn}</span>`).join('')}</div></div></div>
  <div class="toc"><a class="chip" href="#" data-s="c">ধারণা</a><a class="chip" href="#" data-s="k">কৌশল</a><a class="chip" href="#" data-s="e">উদাহরণ</a><a class="chip" href="#" data-s="h">চিটশিট</a>${t.lab ? '<a class="chip" href="#" data-s="l">ল্যাব</a>' : ''}<a class="chip" href="#" data-s="p">অনুশীলন</a></div>
  <section id="s-c" class="card concept"><h2 style="margin-top:0">ধারণা</h2>${t.concept}</section>
  <section id="s-k"><h2>শর্টকাট কৌশল: প্রশ্নে কী দেখলে কী করবেন</h2>${t.tricks.map(k => `<div class="trick"><div class="cue"><span class="lbl">প্রশ্নে যা দেখবেন</span>${k[0]}</div><div class="tech"><span class="lbl">কৌশল</span>${k[1]}</div><div class="f"><span class="lbl">সূত্র / উদাহরণ</span>${k[2] || '—'}</div></div>`).join('')}</section>
  <section id="s-e"><h2>সমাধানসহ উদাহরণ</h2>${t.examples.map((e, i) => `<div class="ex"><b>উদাহরণ ${bn(i + 1)}.</b> ${e[0]}<div class="row" style="margin-top:6px"><button class="btn small">সমাধান দেখুন</button></div><div class="ans">${e[1]}</div></div>`).join('')}</section>
  <section id="s-h" class="card"><h2 style="margin-top:0">চিটশিট</h2><ul class="cheat">${t.cheat.map(c => `<li>${c}</li>`).join('')}</ul></section>
  ${t.lab ? `<section id="s-l"><h2>ভিজ্যুয়াল ল্যাব: ${LABS[t.lab].bn}</h2><p class="muted small">${LABS[t.lab].one}</p><div class="lab" id="labhost"></div></section>` : ''}
  <section id="s-p"><h2>দ্রুত অনুশীলন</h2><p class="muted small">এই অধ্যায়ের ৫টি প্রশ্ন; উত্তর বাছাই করলেই ব্যাখ্যা দেখাবে।</p><div id="prac"></div>
  <div class="row"><button class="btn" id="more">আরও ৫টি</button><button class="btn orange" id="full">পূর্ণ কুইজ (১০টি)</button></div></section>
  <h2>যুক্ত অধ্যায়</h2><div class="chips">${t.links.map(l => `<a class="chip" href="#t-${l}">${topicById(l).icon} ${topicById(l).bn}</a>`).join('')}<a class="chip" href="#map">← মানচিত্রে ফিরুন</a></div>`;
  app.querySelectorAll('[data-s]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById('s-' + a.dataset.s).scrollIntoView({behavior: 'smooth'}); });
  app.querySelectorAll('.ex button').forEach(b => b.onclick = () => { const x = b.closest('.ex'); x.classList.toggle('open'); b.textContent = x.classList.contains('open') ? 'লুকান' : 'সমাধান দেখুন'; });
  if (t.lab) LABS[t.lab].run(document.getElementById('labhost'));
  const prac = document.getElementById('prac');
  const more = () => { prac.innerHTML = ''; shuffle(D.byTopic[t.id]).slice(0, 5).forEach((q, i) => {
    const o = {num: i + 1, picked: null, reveal: false};
    o.onPick = () => { o.reveal = true; record(q, o.picked === q.a); save(); };
    prac.appendChild(qCard(q, o)); }); };
  document.getElementById('more').onclick = more; document.getElementById('full').onclick = () => startQuiz({topic: t.id, n: 10}); more();
}

/* ---------- tricks (decision map) ---------- */
function pageTricks(){
  const all = []; D.topics.forEach(t => t.tricks.forEach(k => all.push({t, k})));
  app.innerHTML = `<div class="eyebrow">সিদ্ধান্ত-মানচিত্র</div><h1>প্রশ্নে কী আছে → কোন কৌশল</h1><p class="lead">পরীক্ষার হলে প্রশ্নের চেহারা দেখেই কৌশল ঠিক করুন। খুঁজুন (যেমন “ঘড়ি”, “মোট”, “বিপরীত”) অথবা ভাগ বেছে নিন।</p>
  <input type="search" id="q" placeholder="খুঁজুন…" style="width:100%;max-width:460px"><div class="chips" id="rc"><span class="chip on" data-r="">সব</span>${D.regions.map(r => `<span class="chip" data-r="${r.id}">${r.bn}</span>`).join('')}</div><p class="muted small" id="cnt"></p><div class="dm" id="dm"></div>`;
  let reg = '';
  const go = () => { const s = document.getElementById('q').value.trim().toLowerCase();
    const list = all.filter(({t, k}) => (!reg || t.region === reg) && (!s || (k.join(' ') + t.bn + t.en).toLowerCase().includes(s)));
    document.getElementById('cnt').textContent = `${bn(list.length)}টি কৌশল`;
    document.getElementById('dm').innerHTML = list.map(({t, k}) => `<div class="dmcard" style="--rc:${RC(t.region)}"><div class="cue">${k[0]}</div><div class="arrow">↓ কৌশল</div><div>${k[1]}</div>${k[2] ? `<code>${k[2]}</code>` : ''}<div style="margin-top:6px"><a href="#t-${t.id}">${t.icon} ${t.bn}</a></div></div>`).join('') || '<div class="empty">কিছু পাওয়া যায়নি।</div>'; };
  document.getElementById('q').oninput = go;
  app.querySelectorAll('#rc .chip').forEach(c => c.onclick = () => { reg = c.dataset.r; app.querySelectorAll('#rc .chip').forEach(d => d.classList.toggle('on', d === c)); go(); }); go();
}

/* ---------- labs ---------- */
function pageLabs(){
  app.innerHTML = `<div class="eyebrow">ভিজ্যুয়াল</div><h1>ভিজ্যুয়াল ল্যাব</h1><p class="lead">নিয়মগুলো চোখে দেখুন: মান বদলান, সঙ্গে সঙ্গে চিত্র ও হিসাব বদলাবে।</p>
  <div class="grid3">${Object.entries(LABS).map(([k, l]) => { const ts = D.topics.filter(t => t.lab === k); return `<a class="card labcard" href="#lab-${k}"><div class="ic">${l.icon}</div><b>${l.bn}</b><p class="muted small" style="margin:4px 0">${l.one}</p>${ts.map(t => `<span class="tag">${t.bn}</span>`).join('')}</a>`; }).join('')}</div>`;
}
function pageLab(k){
  const l = LABS[k], ts = D.topics.filter(t => t.lab === k);
  app.innerHTML = `<div class="eyebrow">ভিজ্যুয়াল ল্যাব</div><h1>${l.icon} ${l.bn}</h1><p class="lead">${l.one}</p><div class="lab" id="labhost"></div>
  <div class="chips" style="margin-top:14px">${ts.map(t => `<a class="chip" href="#t-${t.id}">অধ্যায়: ${t.bn}</a>`).join('')}<a class="chip" href="#labs">← সব ল্যাব</a></div>`;
  l.run(document.getElementById('labhost'));
}

/* ---------- cheatsheet ---------- */
function pageCheat(){
  app.innerHTML = `<div class="eyebrow">এক নজরে</div><h1>চিটশিট ও মনে রাখার কার্ড</h1><p class="lead">পরীক্ষার আগের রাতে চোখ বোলানোর জন্য প্রতিটি অধ্যায়ের সূত্র ও তথ্য। ফ্ল্যাশকার্ডে কৌশলগুলো নিজে মনে করে যাচাই করুন।</p>
  <div class="chips" id="mode"><span class="chip on" data-m="sheet">চিটশিট</span><span class="chip" data-m="flash">ফ্ল্যাশকার্ড</span></div><div class="chips" id="rc"><span class="chip on" data-r="">সব</span>${D.regions.map(r => `<span class="chip" data-r="${r.id}">${r.bn}</span>`).join('')}</div><div id="ch"></div>`;
  let reg = '', mode = 'sheet', deck = [], di = 0, flip = false;
  const sheet = () => { document.getElementById('ch').innerHTML = `<div class="grid3">${D.topics.filter(t => !reg || t.region === reg).map(t => `<div class="card" style="border-top:4px solid ${RC(t.region)}"><b>${t.icon} ${t.bn}</b> <span class="muted small">${t.en}</span><ul class="cheat small">${t.cheat.map(c => `<li>${c}</li>`).join('')}${t.tricks.filter(k => k[2]).slice(0, 2).map(k => `<li><code>${k[2]}</code></li>`).join('')}</ul><a class="small" href="#t-${t.id}">অধ্যায় খুলুন →</a></div>`).join('')}</div>`; };
  const card = () => { const c = deck[di]; if (!c) { document.getElementById('ch').innerHTML = '<div class="empty">কার্ড নেই।</div>'; return; }
    document.getElementById('ch').innerHTML = `<p class="muted small">কার্ড ${bn(di + 1)} / ${bn(deck.length)} · ${c.t.bn}</p><div class="card flash" id="fc">${flip ? `<div><div class="back">${c.k[1]}</div>${c.k[2] ? `<code>${c.k[2]}</code>` : ''}</div>` : `<div><div class="muted small">প্রশ্নে যদি দেখেন…</div><b>${c.k[0]}</b><div class="muted small" style="margin-top:8px">ভাবুন, তারপর উল্টান</div></div>`}</div>
    <div class="row" style="margin-top:10px"><button class="btn" id="pv">← আগের</button><button class="btn primary" id="fl">উল্টান</button><button class="btn" id="nx">পরের →</button></div>`;
    document.getElementById('fc').onclick = document.getElementById('fl').onclick = () => { flip = !flip; card(); };
    document.getElementById('nx').onclick = () => { di = (di + 1) % deck.length; flip = false; card(); };
    document.getElementById('pv').onclick = () => { di = (di - 1 + deck.length) % deck.length; flip = false; card(); }; };
  const go = () => { if (mode === 'sheet') sheet(); else { deck = []; D.topics.filter(t => !reg || t.region === reg).forEach(t => t.tricks.forEach(k => deck.push({t, k}))); deck = shuffle(deck); di = 0; flip = false; card(); } };
  app.querySelectorAll('#mode .chip').forEach(c => c.onclick = () => { mode = c.dataset.m; app.querySelectorAll('#mode .chip').forEach(d => d.classList.toggle('on', d === c)); go(); });
  app.querySelectorAll('#rc .chip').forEach(c => c.onclick = () => { reg = c.dataset.r; app.querySelectorAll('#rc .chip').forEach(d => d.classList.toggle('on', d === c)); go(); }); go();
}

/* ---------- exams ---------- */
const MOCKS = [
  {id: 'bcs', bn: 'বিসিএস ধাঁচ', n: 15, min: 9, neg: 0.5, note: 'প্রিলিমিনারির মানসিক দক্ষতা অংশের মতো ১৫টি প্রশ্ন; প্রতি ভুলে ০.৫ কাটা।'},
  {id: 'bank', bn: 'ব্যাংক / সহকারী ব্যবস্থাপক ধাঁচ', n: 30, min: 25, neg: 0, note: 'অ্যানালিটিক্যাল অংশের মতো পাজল, যুক্তি ও তথ্যের পর্যাপ্ততায় জোর।'},
  {id: 'ap', bn: 'সহকারী প্রোগ্রামার ধাঁচ', n: 20, min: 15, neg: 0, note: 'ধারা, কোডিং, যুক্তি ও সংখ্যার ধাঁধায় জোর।'},
  {id: 'adm', bn: 'ভর্তি পরীক্ষা ধাঁচ', n: 25, min: 20, neg: 0, note: 'ধারা, সাদৃশ্য, ভেন চিত্র, দিক, ঘড়ি-ক্যালেন্ডার।'},
  {id: 'govt', bn: 'মিশ্র পূর্ণ মক', n: 50, min: 40, neg: 0, note: 'সব ছয় ভাগ থেকে মিশিয়ে ৫০টি প্রশ্ন।', all: true},
];
function pageExams(){
  app.innerHTML = `<div class="eyebrow">পরীক্ষা নির্দেশিকা</div><h1>কোন পরীক্ষায় কোন অধ্যায়</h1><p class="lead">প্রতিটি পরীক্ষায় যে অধ্যায়গুলোর প্রশ্ন বেশি দেখা যায় সেগুলো আগে শেষ করুন। মানবণ্টন ও সময় নিয়োগ বিজ্ঞপ্তি বা সর্বশেষ সার্কুলারে মিলিয়ে নিন।</p>
  <div class="grid2">${D.exams.map(e => { const m = MOCKS.find(x => x.id === e.id); return `<div class="card"><h3 style="margin-top:0">${e.bn}</h3><p class="small">${e.note}</p><div class="chips">${e.focus.map(f => `<a class="chip" href="#t-${f}">${topicById(f).icon} ${topicById(f).bn}</a>`).join('')}</div>${m ? `<button class="btn orange" data-m="${m.id}">${m.bn} মক টেস্ট (${bn(m.n)} প্রশ্ন · ${bn(m.min)} মিনিট)</button>` : ''}</div>`; }).join('')}</div>
  <h2>প্রস্তুতির ধাপ</h2><div class="card"><ol style="margin:0;padding-left:20px"><li>প্রথম সপ্তাহে সংখ্যার শহর ও ভাষাগত যুক্তির অধ্যায় শেষ করুন; এগুলো সব পরীক্ষায় আসে।</li><li>প্রতিদিন অন্তত একটি অধ্যায়ের কৌশল পড়ে ১০টি প্রশ্নের কুইজ দিন।</li><li>ঘড়ি, ক্যালেন্ডার, ছক্কা, রং করা ঘনকের সূত্র চিটশিট থেকে মুখস্থ রাখুন।</li><li>সপ্তাহে দুটি মক টেস্ট দিন; নেগেটিভ মার্কিং থাকলে নিশ্চিত না হলে উত্তর দেবেন না।</li><li>ভুলের খাতার প্রশ্নগুলো বারবার দিন, যতক্ষণ না ঠিক হয়।</li></ol></div>`;
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => startMock(b.dataset.m));
}

/* ---------- quiz setup ---------- */
let qsel = {region: '', topic: '', n: 10, lv: 0, timed: false, wrongOnly: false};
function pageQuiz(){
  const tt = totals();
  app.innerHTML = `<div class="eyebrow">কুইজ</div><h1>অনুশীলন ও মক টেস্ট</h1>
  <div class="stats"><div class="stat"><b>${bn(D.qs.length)}</b><span>মোট প্রশ্ন</span></div><div class="stat"><b>${bn(tt.right)}</b><span>ঠিকভাবে পারা</span></div><div class="stat"><b>${bn(wrong.size)}</b><span>ভুলের খাতায়</span></div><div class="stat"><b>${bn(tt.acc)}%</b><span>সঠিক উত্তরের হার</span></div></div>
  <div class="card"><h2 style="margin-top:0">অধ্যায়ভিত্তিক অনুশীলন</h2><p class="muted small">প্রতিটি উত্তরের সঙ্গে সঙ্গে ব্যাখ্যা দেখাবে।</p>
  <div class="small muted">বিভাগ</div><div class="chips" id="qr"><span class="chip" data-r="">সব</span>${D.regions.map(r => `<span class="chip" data-r="${r.id}">${r.bn}</span>`).join('')}</div>
  <div class="row"><label>অধ্যায় <select id="qt"></select></label><label>মান <select id="qlv"><option value="0">সব</option><option value="1">সহজ</option><option value="2">মাঝারি</option><option value="3">কঠিন</option></select></label></div>
  <div class="small muted" style="margin-top:8px">প্রশ্নসংখ্যা</div><div class="chips" id="qn">${[10, 20, 50, 100, 0].map(n => `<span class="chip" data-n="${n}">${n ? bn(n) : 'সবগুলো'}</span>`).join('')}</div>
  <div class="row"><label class="ck"><input type="checkbox" id="qtm"> সময় ধরে (৪০ সেকেন্ড/প্রশ্ন)</label><label class="ck"><input type="checkbox" id="qw"> শুধু ভুলের খাতার প্রশ্ন</label></div>
  <p class="small muted" id="qavail"></p><div class="row"><button class="btn primary" id="qgo">কুইজ শুরু করুন</button></div></div>
  <h2>মক টেস্ট</h2><p class="muted small">পরীক্ষার মতো: সব প্রশ্নের উত্তর দিয়ে জমা দিন, তারপর ফল ও ব্যাখ্যা দেখুন। প্রশ্নসংখ্যা ও সময় অনুশীলনের জন্য ঠিক করা।</p>
  <div class="grid3">${MOCKS.map(m => `<div class="card mock"><b>${m.bn}</b><span class="small muted">${bn(m.n)}টি প্রশ্ন · ${bn(m.min)} মিনিট${m.neg ? ` · প্রতি ভুলে −${bn(m.neg)}` : ''}</span><span class="small">${m.note}</span><button class="btn orange" data-m="${m.id}">শুরু করুন</button></div>`).join('')}</div>
  <div class="row" style="margin-top:22px"><button class="btn" id="reset">অগ্রগতি মুছে ফেলুন</button><span class="small muted" id="resetmsg"></span></div>`;
  const pool = () => D.qs.filter(q => (!qsel.topic ? (!qsel.region || topicById(q.t).region === qsel.region) : q.t === qsel.topic) && (!qsel.lv || q.lv === qsel.lv) && (!qsel.wrongOnly || wrong.has(q.id)));
  const sync = () => {
    app.querySelectorAll('#qr .chip').forEach(c => c.classList.toggle('on', c.dataset.r === qsel.region));
    app.querySelectorAll('#qn .chip').forEach(c => c.classList.toggle('on', +c.dataset.n === qsel.n));
    const ts = D.topics.filter(t => !qsel.region || t.region === qsel.region); if (qsel.topic && !ts.find(t => t.id === qsel.topic)) qsel.topic = '';
    document.getElementById('qt').innerHTML = `<option value="">সব অধ্যায়</option>` + ts.map(t => `<option value="${t.id}" ${t.id === qsel.topic ? 'selected' : ''}>${t.bn}</option>`).join('');
    document.getElementById('qlv').value = qsel.lv; document.getElementById('qtm').checked = qsel.timed; document.getElementById('qw').checked = qsel.wrongOnly;
    const p = pool().length; document.getElementById('qavail').textContent = `এই বাছাইয়ে ${bn(p)}টি প্রশ্ন আছে।`; document.getElementById('qgo').disabled = !p; };
  app.querySelectorAll('#qr .chip').forEach(c => c.onclick = () => { qsel.region = c.dataset.r; sync(); });
  app.querySelectorAll('#qn .chip').forEach(c => c.onclick = () => { qsel.n = +c.dataset.n; sync(); });
  document.getElementById('qt').onchange = e => { qsel.topic = e.target.value; sync(); };
  document.getElementById('qlv').onchange = e => { qsel.lv = +e.target.value; sync(); };
  document.getElementById('qtm').onchange = e => { qsel.timed = e.target.checked; };
  document.getElementById('qw').onchange = e => { qsel.wrongOnly = e.target.checked; sync(); };
  document.getElementById('qgo').onclick = () => { const p = shuffle(pool()); const qs = qsel.n ? p.slice(0, qsel.n) : p;
    begin({title: qsel.topic ? topicById(qsel.topic).bn + ' কুইজ' : 'মিশ্র অনুশীলন', qs, mode: 'practice', secs: qsel.timed ? qs.length * 40 : 0, neg: 0}); };
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => startMock(b.dataset.m));
  let armed = false; document.getElementById('reset').onclick = () => { if (!armed) { armed = true; document.getElementById('resetmsg').textContent = 'নিশ্চিত করতে আবার চাপুন।'; return; }
    prog = {}; wrong = new Set(); save(); pageQuiz(); };
  sync();
}
function startQuiz({topic, n}){ const qs = shuffle(D.byTopic[topic]).slice(0, n); begin({title: topicById(topic).bn + ' কুইজ', qs, mode: 'practice', secs: 0, neg: 0}); }
function startMock(id){
  const m = MOCKS.find(x => x.id === id), ex = D.exams.find(e => e.id === id);
  const topics = m.all ? D.topics.map(t => t.id) : ex.focus; const per = {}; topics.forEach(t => per[t] = shuffle(D.byTopic[t]));
  const qs = []; let i = 0; while (qs.length < m.n) { const t = topics[i % topics.length]; if (per[t].length) qs.push(per[t].pop()); i++; if (i > 5000) break; }
  begin({title: m.bn + ' মক টেস্ট', qs: shuffle(qs), mode: 'mock', secs: m.min * 60, neg: m.neg});
}
function begin(cfg){ quiz = {...cfg, i: 0, picks: Array(cfg.qs.length).fill(null), done: Array(cfg.qs.length).fill(false), start: Date.now(), endAt: cfg.secs ? Date.now() + cfg.secs * 1000 : 0, submitted: false};
  if (location.hash === '#play') pagePlay(); else location.hash = 'play'; }

/* ---------- play ---------- */
function pagePlay(){
  if (!quiz || quiz.submitted) { location.hash = 'quiz'; return; }
  const z = quiz, q = z.qs[z.i], N = z.qs.length, practice = z.mode === 'practice';
  app.innerHTML = `<div class="row" style="justify-content:space-between"><div><div class="eyebrow">${practice ? 'অনুশীলন' : 'মক টেস্ট'}</div><h2 style="margin:4px 0">${z.title}</h2></div><div class="timer" id="tm"></div></div>
  <div class="qnav" id="qnav">${z.qs.map((x, i) => `<button data-i="${i}" class="${i === z.i ? 'cur ' : ''}${practice && z.done[i] ? (z.picks[i] === x.a ? 'r' : 'w') : z.picks[i] != null ? 'ans' : ''}">${bn(i + 1)}</button>`).join('')}</div>
  <div id="qh"></div><div class="row" style="justify-content:space-between"><div class="row"><button class="btn" id="pv" ${z.i ? '' : 'disabled'}>← আগের</button><button class="btn primary" id="nx">${z.i < N - 1 ? 'পরের →' : practice ? 'ফল দেখুন' : 'পরের →'}</button></div><button class="btn orange" id="sb">${practice ? 'শেষ করুন' : 'জমা দিন'}</button></div><p class="small muted" id="sbmsg"></p>`;
  const o = {num: z.i + 1, total: N, picked: z.picks[z.i], reveal: practice && z.done[z.i]};
  o.onPick = p => { z.picks[z.i] = p; if (practice) { z.done[z.i] = true; o.reveal = true; record(q, p === q.a); save(); } updNav(); };
  document.getElementById('qh').appendChild(qCard(q, o));
  const updNav = () => app.querySelectorAll('#qnav button').forEach((b, i) => { const x = z.qs[i]; b.className = (i === z.i ? 'cur ' : '') + (practice && z.done[i] ? (z.picks[i] === x.a ? 'r' : 'w') : z.picks[i] != null ? 'ans' : ''); });
  app.querySelectorAll('#qnav button').forEach(b => b.onclick = () => { z.i = +b.dataset.i; pagePlay(); });
  document.getElementById('pv').onclick = () => { z.i--; pagePlay(); };
  document.getElementById('nx').onclick = () => { if (z.i < N - 1) { z.i++; pagePlay(); } else if (practice) finish(); };
  let armed = false; document.getElementById('sb').onclick = () => { const left = z.picks.filter(p => p == null).length;
    if (left && !armed && !practice) { armed = true; document.getElementById('sbmsg').textContent = `${bn(left)}টি প্রশ্নের উত্তর বাকি। জমা দিতে আবার চাপুন।`; return; } finish(); };
  const tick = () => { const el = document.getElementById('tm'); if (!el) return clearInterval(timerId);
    if (!z.endAt) { const s = Math.floor((Date.now() - z.start) / 1000); el.textContent = `${bn(Math.floor(s / 60))}:${bn(String(s % 60).padStart(2, '0'))}`; el.style.color = 'var(--muted)'; return; }
    const s = Math.max(0, Math.round((z.endAt - Date.now()) / 1000)); el.textContent = `⏱ ${bn(Math.floor(s / 60))}:${bn(String(s % 60).padStart(2, '0'))}`; if (s <= 0) { clearInterval(timerId); finish(); } };
  clearInterval(timerId); timerId = setInterval(tick, 1000); tick();
}
function finish(){
  const z = quiz; if (!z || z.submitted) return; z.submitted = true; z.used = Math.round((Date.now() - z.start) / 1000); clearInterval(timerId);
  if (z.mode === 'mock') z.qs.forEach((q, i) => { if (z.picks[i] != null) record(q, z.picks[i] === q.a); });
  if (z.mode === 'practice') z.qs.forEach((q, i) => { if (z.picks[i] != null && !z.done[i]) record(q, z.picks[i] === q.a); });
  save(); location.hash = 'result';
}
function pageResult(){
  const z = quiz; if (!z || !z.submitted) { location.hash = 'quiz'; return; }
  const N = z.qs.length, c = z.qs.filter((q, i) => z.picks[i] === q.a).length, sk = z.picks.filter(p => p == null).length, w = N - c - sk, score = c - z.neg * w;
  const byT = {}; z.qs.forEach((q, i) => { const b = byT[q.t] || (byT[q.t] = [0, 0]); b[0]++; if (z.picks[i] === q.a) b[1]++; });
  app.innerHTML = `<div class="eyebrow">ফলাফল</div><h1>${z.title}</h1>
  <div class="stats"><div class="stat"><b class="scorebig">${frac(score)}</b><span>প্রাপ্ত নম্বর (মোট ${bn(N)})${z.neg ? ` · ভুলে −${bn(z.neg)}` : ''}</span></div><div class="stat"><b>${bn(c)}</b><span>সঠিক</span></div><div class="stat"><b>${bn(w)}</b><span>ভুল</span></div><div class="stat"><b>${bn(sk)}</b><span>উত্তর দেননি · সময় ${bn(Math.floor(z.used / 60))} মি ${bn(z.used % 60)} সে</span></div></div>
  <div class="card"><b>অধ্যায়ভিত্তিক ফল</b><table class="tb">${Object.entries(byT).map(([t, [n, k]]) => `<tr><td><a href="#t-${t}">${topicById(t).bn}</a></td><td>${bn(k)} / ${bn(n)}</td><td><span class="bar" style="display:block;width:120px;--rc:var(--teal)"><i style="width:${Math.round(100 * k / n)}%"></i></span></td></tr>`).join('')}</table></div>
  <div class="row" style="margin:14px 0"><button class="btn primary" id="again">ভুলগুলো আবার দিন</button><a class="btn" href="#quiz">নতুন কুইজ</a></div>
  <h2>উত্তর ও ব্যাখ্যা</h2><div class="chips" id="rf"><span class="chip on" data-f="all">সব</span><span class="chip" data-f="w">ভুল ও বাদ</span></div><div id="rv"></div>`;
  const show = f => { const rv = document.getElementById('rv'); rv.innerHTML = '';
    z.qs.forEach((q, i) => { if (f === 'w' && z.picks[i] === q.a) return; rv.appendChild(qCard(q, {num: i + 1, total: N, picked: z.picks[i], reveal: true})); }); };
  app.querySelectorAll('#rf .chip').forEach(ch => ch.onclick = () => { app.querySelectorAll('#rf .chip').forEach(d => d.classList.toggle('on', d === ch)); show(ch.dataset.f); });
  const again = z.qs.filter((q, i) => z.picks[i] !== q.a); const ag = document.getElementById('again');
  if (!again.length) ag.disabled = true; ag.onclick = () => begin({title: 'ভুলগুলো আবার', qs: shuffle(again), mode: 'practice', secs: 0, neg: 0});
  show('all');
}

/* ---------- boot ---------- */
Promise.all([fetch('data/content.json').then(r => r.json()), fetch('data/questions.json').then(r => r.json())]).then(([c, qs]) => {
  D = {...c, qs, byTopic: {}};
  for (const t of D.topics) if (t.lab && !LABS[t.lab]) t.lab = null;
  for (const q of qs) (D.byTopic[q.t] || (D.byTopic[q.t] = [])).push(q);
  route();
}).catch(() => { app.innerHTML = '<div class="empty">ডেটা লোড করা যায়নি। পাতাটি আবার খুলুন।</div>'; });
}
