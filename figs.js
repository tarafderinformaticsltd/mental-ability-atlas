/* SVG figure renderers for questions and labs */
const BN = '০১২৩৪৫৬৭৮৯';
function bn(x){ return String(x).replace(/[0-9]/g, d => BN[d]); }
function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
const S = 'stroke="currentColor"';
function svg(w, h, body, cls){ return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${cls?`class="${cls}"`:''} xmlns="http://www.w3.org/2000/svg" style="color:var(--text)">${body}</svg>`; }
function T(x, y, s, size, extra){ return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${size||14}" fill="currentColor" ${extra||''}>${esc(s)}</text>`; }

const FIG = {
  table(f){
    let h = '<table class="tb" style="width:auto;margin:auto;font-size:18px;text-align:center">';
    for (const r of f.rows) h += '<tr>' + r.map(c => `<td style="border:1px solid var(--line);min-width:52px;text-align:center;${c==='?'?'color:var(--orange);font-weight:700':''}">${esc(c)}</td>`).join('') + '</tr>';
    return h + '</table>';
  },
  tris(f){
    let b = ''; f.items.forEach((it, i) => {
      const ox = 10 + i * 130;
      b += `<polygon points="${ox+60},12 ${ox+10},112 ${ox+110},112" fill="none" ${S} stroke-width="1.6"/>`;
      b += T(ox+60, 4, it.c[0], 15) + T(ox+2, 122, it.c[1], 15) + T(ox+118, 122, it.c[2], 15);
      b += T(ox+60, 78, it.m, 17, it.m==='?'?'fill="var(--orange)" font-weight="700"':'font-weight="700"');
    });
    return svg(400, 132, b);
  },
  clock(f){ return clockSvg(f.h, f.m, 150); },
  syl(f){
    const parts = f.p.map(([k, a, b]) => {
      const A = f.names[a], B = f.names[b];
      let body = '', w = 190, h = 110;
      if (k === 'all') body = `<circle cx="95" cy="55" r="48" fill="none" ${S}/><circle cx="95" cy="66" r="24" fill="var(--tealbg)" ${S}/>` + T(95, 66, A, 12) + T(95, 25, B, 12);
      else if (k === 'no') body = `<circle cx="50" cy="55" r="36" fill="none" ${S}/><circle cx="140" cy="55" r="36" fill="none" ${S}/>` + T(50, 55, A, 12) + T(140, 55, B, 12);
      else body = `<circle cx="70" cy="55" r="42" fill="${k==='somenot'?'var(--tealbg)':'none'}" ${S}/><circle cx="120" cy="55" r="42" fill="none" ${S}/>` + (k==='some'?`<path d="M95 21 A42 42 0 0 1 95 89 A42 42 0 0 1 95 21Z" fill="var(--tealbg)"/>`:`<circle cx="120" cy="55" r="42" fill="var(--card)" ${S}/>`) + T(48, 55, A, 12) + T(142, 55, B, 12);
      const lab = {all:'সব', no:'কোনো … নয়', some:'কিছু', somenot:'কিছু … নয়'}[k];
      return `<div style="display:inline-block;margin:0 10px 4px 0;text-align:center">${svg(w, h, body)}<div class="small muted">${lab}: ${esc(A)} → ${esc(B)}</div></div>`;
    });
    return `<div>${parts.join('')}</div><div class="small muted">এটি একটি সম্ভাব্য চিত্র; সিদ্ধান্ত যাচাইয়ে সব সম্ভাব্য চিত্র ভাবতে হয়।</div>`;
  },
  row(f){
    const n = f.seq.length; let b = '';
    f.seq.forEach((p, i) => { const x = 30 + i * 60; b += `<rect x="${x-22}" y="30" width="44" height="40" rx="8" fill="var(--tealbg)" ${S}/>` + T(x, 50, p, 17, 'font-weight="700"') + T(x, 86, bn(i+1), 12); });
    b += T(30 + (n-1) * 30, 12, '↑ সবাই উত্তরমুখী (বাম → ডান)', 13);
    return svg(60 * n, 100, b);
  },
  circle(f){
    const n = f.seq.length, cx = 120, cy = 115, R = 80; let b = `<circle cx="${cx}" cy="${cy}" r="${R-28}" fill="var(--card2)" ${S}/>` + T(cx, cy, 'টেবিল', 13);
    f.seq.forEach((p, i) => { const th = (90 - i * 360 / n) * Math.PI / 180; const x = cx + R * Math.cos(th), y = cy + R * Math.sin(th);
      b += `<circle cx="${x}" cy="${y}" r="17" fill="var(--tealbg)" ${S}/>` + T(x, y, p, 15, 'font-weight="700"'); });
    b += T(cx, 222, 'কেন্দ্রমুখী: ডান = ঘড়ির কাঁটার বিপরীতে', 12);
    return svg(240, 232, b);
  },
  path(f){
    let x = 0, y = 0; const pts = [[0, 0]];
    for (const [h, d] of f.legs) { const r = h * Math.PI / 180; x += d * Math.sin(r); y += d * Math.cos(r); pts.push([x, y]); }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const mnx = Math.min(...xs), mxx = Math.max(...xs), mny = Math.min(...ys), mxy = Math.max(...ys);
    const sc = Math.min(200 / Math.max(1, mxx - mnx), 160 / Math.max(1, mxy - mny));
    const P = p => [30 + (p[0] - mnx) * sc, 30 + (mxy - p[1]) * sc];
    const W = 60 + (mxx - mnx) * sc, H = 60 + (mxy - mny) * sc;
    let b = `<path d="M${pts.map(p => P(p).join(' ')).join(' L')}" fill="none" stroke="var(--teal)" stroke-width="2.5"/>`;
    const s = P(pts[0]), e = P(pts[pts.length - 1]);
    b += `<line x1="${s[0]}" y1="${s[1]}" x2="${e[0]}" y2="${e[1]}" stroke="var(--orange)" stroke-width="2" stroke-dasharray="5 4"/>`;
    b += `<circle cx="${s[0]}" cy="${s[1]}" r="5" fill="var(--orange)"/>` + T(s[0], s[1] - 13, 'শুরু', 12) + `<circle cx="${e[0]}" cy="${e[1]}" r="5" fill="var(--teal)"/>` + T(e[0], e[1] + 14, 'শেষ', 12);
    b += T(W - 14, 12, 'উ↑', 12);
    return svg(Math.max(W, 120), Math.max(H, 80), b);
  },
  grid(f){
    let h = `<table class="tb" style="width:auto"><tr><th></th>${f.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>`;
    f.rows.forEach((r, i) => h += `<tr><th>${esc(r)}</th>${f.cells[i].map(c => `<td>${esc(c)}</td>`).join('')}</tr>`);
    return h + '</table>';
  },
  word(f){
    const w = f.w, n = w.length, W = n * 26 + 20; let b = '';
    if (f.tf === 'lx') { [...w].forEach((c, i) => { const x = 22 + i * 26; b += `<text x="${x}" y="30" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor" transform="translate(${2*x},0) scale(-1,1)">${c}</text>`; }); }
    else {
      const s = f.tf === 'rev' ? [...w].reverse().join('') : w;
      const tf = {mx:`translate(${W},0) scale(-1,1)`, my:'translate(0,42) scale(1,-1)', r180:`translate(${W},42) scale(-1,-1)`}[f.tf] || '';
      b = `<g transform="${tf}"><text x="${W/2}" y="30" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor" letter-spacing="4">${esc(s)}</text></g>`;
    }
    return svg(W, 42, b.replace(/<text /g, '<text style="font-family:Arial,sans-serif" '));
  },
  paper(f){ return paperSvg(f.holes, null, 96); },
  fold(f){
    const steps = f.folds.map(k => ({v:'বাম → ডানে ভাঁজ', h:'উপর → নিচে ভাঁজ', d:'কর্ণ বরাবর ভাঁজ'}[k]));
    let region = (x, y) => true;
    for (const k of f.folds) { const pr = region; region = k==='v' ? (x, y) => pr(x, y) && x >= 2 : k==='h' ? (x, y) => pr(x, y) && y >= 2 : (x, y) => pr(x, y) && x < y; }
    return `<div class="row">${paperSvg(f.holes, region, 130, f.folds.includes('d'))}<div class="small muted">${steps.map((s, i) => bn(i+1) + '. ' + s).join('<br>')}<br>রঙিন অংশ = ভাঁজের পর কাগজ; ছিদ্র সেখানে করা হলো</div></div>`;
  },
  dice(f){ return f.views.map(v => dieSvg(v)).join(' '); },
  net(f){
    const xs = f.cells.map(c => c[0]), ys = f.cells.map(c => c[1]); const s = 44;
    const W = (Math.max(...xs) + 1) * s + 4, H = (Math.max(...ys) + 1) * s + 4;
    return svg(W, H, f.cells.map(([x, y, l]) => `<rect x="${2 + x*s}" y="${2 + y*s}" width="${s}" height="${s}" fill="var(--tealbg)" ${S}/>` + T(2 + x*s + s/2, 2 + y*s + s/2, l, 18, 'font-weight="700"')).join(''));
  },
  cube(f){ return isoCube(f.n, 170); },
  sqgrid(f){
    const s = Math.min(36, 180 / Math.max(f.r, f.c)); let b = '';
    for (let i = 0; i <= f.r; i++) b += `<line x1="4" y1="${4+i*s}" x2="${4+f.c*s}" y2="${4+i*s}" ${S} stroke-width="1.5"/>`;
    for (let j = 0; j <= f.c; j++) b += `<line x1="${4+j*s}" y1="4" x2="${4+j*s}" y2="${4+f.r*s}" ${S} stroke-width="1.5"/>`;
    return svg(8 + f.c * s, 8 + f.r * s, b);
  },
  tri(f){
    const A = [110, 8], L = [10, 170], R = [210, 170]; let b = `<polygon points="${A} ${L} ${R}" fill="none" ${S} stroke-width="1.8"/>`;
    for (let i = 1; i <= f.k; i++) { const x = 10 + 200 * i / (f.k + 1); b += `<line x1="110" y1="8" x2="${x}" y2="170" ${S} stroke-width="1.5"/>`; }
    for (let j = 1; j < f.p; j++) { const t = j / f.p; const y = 8 + 162 * t; b += `<line x1="${110 - 100*t}" y1="${y}" x2="${110 + 100*t}" y2="${y}" ${S} stroke-width="1.5"/>`; }
    return svg(220, 178, b);
  },
  sqdiag(){ return svg(130, 130, `<rect x="5" y="5" width="120" height="120" fill="none" ${S} stroke-width="1.8"/><line x1="5" y1="5" x2="125" y2="125" ${S} stroke-width="1.5"/><line x1="125" y1="5" x2="5" y2="125" ${S} stroke-width="1.5"/>`); },
  rot(f, sz){ return rotSvg(f, sz || 70); },
  quad(f, sz){ return quadSvg(f, sz || 70); },
  seq(f){ return `<div class="row" style="gap:6px">${f.items.map(it => FIG[it.type](it, 64)).join('<span class="muted">→</span>')}<span class="muted">→</span>${svg(64, 64, `<rect x="2" y="2" width="60" height="60" rx="6" fill="none" stroke="var(--orange)" stroke-dasharray="4 3"/>` + T(32, 32, '?', 26, 'fill="var(--orange)"'))}</div>`; },
  gears(f){
    let b = ''; const r = 24;
    for (let i = 0; i < f.n; i++) { const cx = 30 + i * 46, cy = 40; b += gearPath(cx, cy, r, 10, i % 2 ? 18 : 0) + T(cx, cy, bn(i+1), 12);
    }
    const arrow = f.d === 'cw' ? '↻' : '↺';
    b += T(30, 82, arrow + ' ১ম', 14, 'fill="var(--teal)"') + T(30 + (f.n - 1) * 46, 82, '?', 16, 'fill="var(--orange)" font-weight="700"');
    return svg(60 + (f.n - 1) * 46, 92, b);
  },
  belts(f){
    let b = ''; const n = f.b.length + 1;
    for (let i = 0; i < n; i++) b += `<circle cx="${40 + i*90}" cy="45" r="24" fill="var(--card2)" ${S} stroke-width="1.6"/><circle cx="${40 + i*90}" cy="45" r="3" fill="currentColor"/>` + T(40 + i*90, 86, bn(i+1), 13);
    f.b.forEach((t, i) => { const x1 = 40 + i*90, x2 = x1 + 90;
      b += t === 'o' ? `<line x1="${x1}" y1="21" x2="${x2}" y2="21" stroke="var(--teal)" stroke-width="2"/><line x1="${x1}" y1="69" x2="${x2}" y2="69" stroke="var(--teal)" stroke-width="2"/>`
                     : `<line x1="${x1}" y1="21" x2="${x2}" y2="69" stroke="var(--orange)" stroke-width="2"/><line x1="${x1}" y1="69" x2="${x2}" y2="21" stroke="var(--orange)" stroke-width="2"/>`; });
    return svg(80 + (n - 1) * 90, 96, b);
  },
  lever(f){
    const u = 22, cx = 200; const [lw, ld] = f.l, [rw, rd] = f.r;
    let b = `<line x1="${cx - 8.5*u}" y1="60" x2="${cx + 8.5*u}" y2="60" ${S} stroke-width="5"/><polygon points="${cx},62 ${cx-16},92 ${cx+16},92" fill="var(--orange)"/>`;
    b += `<rect x="${cx - ld*u - 22}" y="22" width="44" height="34" rx="5" fill="var(--tealbg)" ${S}/>` + T(cx - ld*u, 39, lw, 12);
    b += `<rect x="${cx + rd*u - 22}" y="22" width="44" height="34" rx="5" fill="var(--orangebg)" ${S}/>` + T(cx + rd*u, 39, rw, 14, 'font-weight="700"');
    b += T(cx - ld*u/2, 76, bn(ld) + ' মি', 12) + T(cx + rd*u/2, 76, bn(rd) + ' মি', 12);
    return svg(400, 100, b);
  },
  vd(f){ return vennDiagram(f.k, 110); },
};

function figHtml(f, opt){ if (!f) return ''; const r = FIG[f.type]; return r ? r(f, opt ? 70 : null) : ''; }

function clockSvg(h, m, size){
  const c = size / 2, R = c - 6; let b = `<circle cx="${c}" cy="${c}" r="${R}" fill="var(--card)" ${S} stroke-width="2"/>`;
  for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, l = i % 5 ? 4 : 9; b += `<line x1="${c + (R-1)*Math.sin(a)}" y1="${c - (R-1)*Math.cos(a)}" x2="${c + (R-1-l)*Math.sin(a)}" y2="${c - (R-1-l)*Math.cos(a)}" ${S} stroke-width="${i%5?1:2}"/>`; }
  for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; b += T(c + (R-20)*Math.sin(a), c - (R-20)*Math.cos(a), bn(i), size/12); }
  const ha = ((h % 12) * 30 + m * 0.5) * Math.PI / 180, ma = m * 6 * Math.PI / 180;
  b += `<line x1="${c}" y1="${c}" x2="${c + R*0.5*Math.sin(ha)}" y2="${c - R*0.5*Math.cos(ha)}" stroke="var(--orange)" stroke-width="4.5" stroke-linecap="round"/>`;
  b += `<line x1="${c}" y1="${c}" x2="${c + R*0.78*Math.sin(ma)}" y2="${c - R*0.78*Math.cos(ma)}" stroke="var(--teal)" stroke-width="3" stroke-linecap="round"/><circle cx="${c}" cy="${c}" r="4" fill="currentColor"/>`;
  return svg(size, size, b);
}
function paperSvg(holes, region, size, diag){
  const s = (size - 8) / 4; let b = '';
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { const on = region ? region(x, y) : true;
    b += `<rect x="${4 + x*s}" y="${4 + y*s}" width="${s}" height="${s}" fill="${on ? (region ? 'var(--tealbg)' : 'var(--card)') : 'none'}" stroke="var(--line)"/>`; }
  if (diag) b += `<line x1="4" y1="4" x2="${size-4}" y2="${size-4}" stroke="var(--orange)" stroke-dasharray="4 3"/>`;
  b += `<rect x="4" y="4" width="${size-8}" height="${size-8}" fill="none" ${S} stroke-width="1.5"/>`;
  for (const [x, y] of holes) b += `<circle cx="${4 + x*s + s/2}" cy="${4 + y*s + s/2}" r="${s*0.22}" fill="currentColor" pointer-events="none"/>`;
  return svg(size, size, b);
}
function dieSvg([t, f, r]){
  const P = (pts) => pts.map(p => p.join(',')).join(' ');
  const top = [[50,10],[90,28],[50,46],[10,28]], fr = [[10,28],[50,46],[50,92],[10,74]], rt = [[50,46],[90,28],[90,74],[50,92]];
  let b = `<polygon points="${P(top)}" fill="var(--card2)" ${S} stroke-width="1.6"/><polygon points="${P(fr)}" fill="var(--card)" ${S} stroke-width="1.6"/><polygon points="${P(rt)}" fill="var(--tealbg)" ${S} stroke-width="1.6"/>`;
  b += T(50, 28, bn(t), 17, 'font-weight="700"') + T(30, 61, bn(f), 17, 'font-weight="700"') + T(70, 61, bn(r), 17, 'font-weight="700"');
  return svg(100, 100, b);
}
function isoCube(n, size){
  const a = size * 0.42 / n, cx = size / 2, cy = size * 0.5; let b = '';
  const iso = (x, y, z) => [cx + (x - y) * a * 0.866, cy + (x + y) * a * 0.5 - z * a];
  const poly = (pts, fill) => `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="${fill}" stroke="currentColor" stroke-width="0.8"/>`;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    b += poly([iso(i, j, n), iso(i+1, j, n), iso(i+1, j+1, n), iso(i, j+1, n)], 'var(--orangebg)');
    b += poly([iso(i, n, j), iso(i+1, n, j), iso(i+1, n, j+1), iso(i, n, j+1)], 'var(--card2)');
    b += poly([iso(n, i, j), iso(n, i+1, j), iso(n, i+1, j+1), iso(n, i, j+1)], 'var(--tealbg)');
  }
  const ys = [iso(0,0,n)[1], iso(n,n,0)[1]];
  return svg(size, Math.ceil(ys[1] + 6), `<g transform="translate(0,${-ys[0] + 6})">${b}</g>`);
}
function gearPath(cx, cy, r, teeth, rot){
  let d = ''; const n = teeth * 2;
  for (let i = 0; i < n; i++) { const a1 = (i / n) * 2 * Math.PI + rot * Math.PI / 180, a2 = ((i + 1) / n) * 2 * Math.PI + rot * Math.PI / 180; const rr = i % 2 ? r - 4 : r;
    d += `${i ? 'L' : 'M'}${cx + rr*Math.cos(a1)},${cy + rr*Math.sin(a1)} L${cx + rr*Math.cos(a2)},${cy + rr*Math.sin(a2)} `; }
  return `<path d="${d}Z" fill="var(--card2)" stroke="currentColor" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="${r*0.35}" fill="var(--card)" stroke="currentColor"/>`;
}
function rotSvg(f, sz){
  const c = 35; let shape = '';
  if (f.shape === 'arrow') shape = `<line x1="${c}" y1="${c+16}" x2="${c}" y2="${c-14}" stroke="currentColor" stroke-width="3"/><polygon points="${c},${c-22} ${c-8},${c-10} ${c+8},${c-10}" fill="currentColor"/>`;
  else if (f.shape === 'flag') shape = `<line x1="${c}" y1="${c+18}" x2="${c}" y2="${c-18}" stroke="currentColor" stroke-width="3"/><polygon points="${c},${c-18} ${c+16},${c-11} ${c},${c-4}" fill="var(--orange)"/>`;
  else shape = `<line x1="${c}" y1="${c+16}" x2="${c}" y2="${c-16}" stroke="currentColor" stroke-width="3"/><line x1="${c-12}" y1="${c-16}" x2="${c+12}" y2="${c-16}" stroke="currentColor" stroke-width="3"/>`;
  let dots = ''; for (let i = 0; i < f.dots; i++) dots += `<circle cx="${8 + (i % 4) * 7}" cy="${62 - Math.floor(i / 4) * 7}" r="2.6" fill="var(--teal)"/>`;
  return svg(sz, sz, `<g transform="scale(${sz/70})"><rect x="1" y="1" width="68" height="68" rx="6" fill="var(--card)" stroke="var(--line)"/><g transform="rotate(${f.ang} ${c} ${c})">${shape}</g>${dots}</g>`);
}
function quadSvg(f, sz){
  const q = [[2,2],[35,2],[35,35],[2,35]][f.s]; let poly = [];
  for (let i = 0; i < f.n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / f.n; poly.push([35 + 15*Math.cos(a), 35 + 15*Math.sin(a)]); }
  return svg(sz, sz, `<g transform="scale(${sz/70})"><rect x="2" y="2" width="66" height="66" fill="var(--card)" stroke="currentColor"/><rect x="${q[0]}" y="${q[1]}" width="33" height="33" fill="currentColor" opacity=".8"/><line x1="35" y1="2" x2="35" y2="68" stroke="currentColor"/><line x1="2" y1="35" x2="68" y2="35" stroke="currentColor"/><polygon points="${poly.map(p => p.join(',')).join(' ')}" fill="var(--orange)" stroke="var(--card)" stroke-width="1.5"/></g>`);
}
function vennDiagram(k, size){
  const C = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill||'none'}" stroke="currentColor" stroke-width="1.6"/>`;
  const L = {
    sep3: C(22,55,17)+C(55,55,17)+C(88,55,17),
    nest3: C(55,55,48)+C(55,62,32)+C(55,70,16),
    two_in: C(55,55,48)+C(35,58,17)+C(75,58,17),
    ov3: C(42,44,26)+C(68,44,26)+C(55,68,26),
    ov2_sep: C(28,55,20)+C(52,55,20)+C(92,55,14),
    in_sep: C(36,55,32)+C(36,60,15)+C(90,55,16),
    bridge: C(22,55,19)+C(88,55,19)+C(55,55,24),
    ov2_in: C(55,55,48)+C(42,58,21)+C(68,58,21),
    cont_ov: C(40,55,36)+C(50,58,15)+C(78,55,26),
  };
  return svg(size, size, L[k] || '');
}
function pickedFig(f){ return figHtml(f, true); }
