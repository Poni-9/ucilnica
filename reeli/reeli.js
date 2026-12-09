// Reeli: kratke animirane razlage z glasom. Vsak reel ima prizore {g: govor, n: napis} in funkcijo r(c, s, t, T),
// ki riše v navideznih koordinatah 1080×1920 (s = prizor, t = čas v prizoru, T = čas od začetka reela).
const F = 'Inter, system-ui, sans-serif', MONO = 'ui-monospace, Menlo, Consolas, monospace';
const A = '#ffb020', B = '#6ea8ff', R = '#ff6b6b', G = '#3ecf8e', M = '#93a1b8', P = '#c58bff', BEL = '#ffffff', TEM = '#3a4a66';
const W = 1080, H = 1920, PI = Math.PI, TAU = 2 * PI;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const ramp = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const dec = (x, n = 2) => x.toFixed(n).replace('.', ',').replace('-', '−');

function txt(c, s, x, y, v = 48, b = BEL, a = 'center', w = 700, f = F) { c.font = `${w} ${v}px ${f}`; c.fillStyle = b; c.textAlign = a; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function pus(c, x0, y0, x1, y1, b, w = 8) {
  const a = Math.atan2(y1 - y0, x1 - x0), h = w * 3.2; if (Math.hypot(x1 - x0, y1 - y0) < 2) return;
  c.strokeStyle = c.fillStyle = b; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - h * 0.6 * Math.cos(a), y1 - h * 0.6 * Math.sin(a)); c.stroke();
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - h * Math.cos(a - 0.45), y1 - h * Math.sin(a - 0.45)); c.lineTo(x1 - h * Math.cos(a + 0.45), y1 - h * Math.sin(a + 0.45)); c.fill();
}
function pika(c, x, y, r, b) { c.fillStyle = b; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function krog(c, x, y, r, b, w = 4, crt) { c.strokeStyle = b; c.lineWidth = w; c.setLineDash(crt || []); c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.stroke(); c.setLineDash([]); }
function crta(c, pts, b, w = 5, crt) { c.strokeStyle = b; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.setLineDash(crt || []); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.setLineDash([]); }
function graf(c, f, x0, x1, b, w = 5, crt, n = 220) { const p = []; for (let i = 0; i <= n; i++) { const u = i / n; p.push([lerp(x0, x1, u), f(u)]); } crta(c, p, b, w, crt); }
function okv(c, x, y, w, h, r, polni, rob, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); if (polni) { c.fillStyle = polni; c.fill(); } if (rob) { c.strokeStyle = rob; c.lineWidth = lw; c.stroke(); } }
const al = (c, a, f) => { c.save(); c.globalAlpha *= cl(a); f(); c.restore(); };

export function ozadje(c) {
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b1220'); bg.addColorStop(0.55, '#0e1626'); bg.addColorStop(1, '#080c15');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(140,165,210,0.08)'; for (let x = 60; x < W; x += 80) for (let y = 40; y < H; y += 80) { c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); }
}
export function napis(c, vrstice, alfa) {
  if (alfa <= 0.01 || !vrstice) return; c.save(); c.globalAlpha = alfa; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 22;
  let v = 66; const mer = (s) => { c.font = `800 ${v}px ${F}`; return c.measureText(s.replace(/\[\[|\]\]/g, '')).width; };
  while (v > 40 && Math.max(...vrstice.map(mer)) > 980) v -= 2;
  vrstice.forEach((s, i) => { c.font = `800 ${v}px ${F}`; const yy = 330 + (i - (vrstice.length - 1) / 2) * v * 1.2 + (1 - alfa) * 20;
    const deli = s.split(/(\[\[.*?\]\])/).filter(Boolean).map((d) => (d.startsWith('[[') ? [d.slice(2, -2), A] : [d, BEL]));
    let x = W / 2 - deli.reduce((a, [d]) => a + c.measureText(d).width, 0) / 2; c.textAlign = 'left';
    for (const [d, b] of deli) { c.fillStyle = b; c.fillText(d, x, yy); x += c.measureText(d).width; } });
  c.restore();
}

// ---------- psevdonaključna števila (ponovljiva) ----------
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const Z = (() => { const r = rng(7), z = []; for (let i = 0; i < 400; i++) z.push(Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r())); return z; })();

// ================= MATEMATIKA III =================
const cesta = (u) => [120 + 840 * u, 1090 + 220 * Math.sin(TAU * 1.15 * u + 0.4) + 70 * Math.sin(TAU * 2.3 * u)];
function ukrivljenost(c, s, t, T) {
  const p = []; for (let i = 0; i <= 160; i++) p.push(cesta(i / 160));
  crta(c, p, '#263247', 64); crta(c, p, '#e8edf5', 4, [26, 30]);
  const u = 0.06 + 0.88 * (0.5 - 0.5 * Math.cos(T * 0.42)), h = 0.002, [x, y] = cesta(u), [xa, ya] = cesta(u - h), [xb, yb] = cesta(u + h);
  const dx = (xb - xa) / (2 * h), dy = (yb - ya) / (2 * h), ddx = (xb - 2 * x + xa) / (h * h), ddy = (yb - 2 * y + ya) / (h * h), v = Math.hypot(dx, dy);
  const k = (dx * ddy - dy * ddx) / (v * v * v), Rr = 1 / Math.abs(k);
  if (s >= 1) al(c, ramp(t, 0, 1) + (s > 1), () => {
    if (Rr < 2600) { const cx = x + (-dy / v) / k, cy = y + (dx / v) / k; krog(c, cx, cy, Rr, G, 6); crta(c, [[cx, cy], [x, y]], G, 4, [10, 12]); pika(c, cx, cy, 9, G); }
    else crta(c, [[x - dx / v * 900, y - dy / v * 900], [x + dx / v * 900, y + dy / v * 900]], G, 6);
  });
  pika(c, x, y, 26, A); pika(c, x, y, 11, '#0b1019');
  if (s >= 2) { okv(c, 120, 1500, 840, 150, 28, 'rgba(8,12,21,.75)', '#28344a');
    txt(c, Rr < 2600 ? `R = ${Math.round(Rr / 4)} m` : 'R → ∞', 330, 1575, 54, G); txt(c, `κ = ${Rr < 2600 ? dec(4 / Rr, 3) : '0,000'}`, 740, 1575, 54, A);
    okv(c, 160, 1690, 760, 22, 11, '#1c2638'); okv(c, 160, 1690, 760 * cl(Rr < 2600 ? 60 / Rr : 0), 22, 11, A); txt(c, 'blag', 160, 1750, 34, M, 'left', 600); txt(c, 'oster', 920, 1750, 34, M, 'right', 600); }
}
function polarni(c, s, t, T) {
  const cx = 540, cy = 1080, utr = 0.45 + 0.3 * Math.sin(T * 3);
  const mreza = (a) => al(c, a, () => { for (let r = 80; r <= 400; r += 80) krog(c, cx, cy, r, '#4a5d80', 3); for (let k = 0; k < 24; k++) { const f = k * PI / 12; crta(c, [[cx, cy], [cx + 400 * Math.cos(f), cy + 400 * Math.sin(f)]], '#4a5d80', 2); } });
  const celica = (x0, y0, r1, r2, f1, f2, b, a) => { c.save(); c.globalAlpha *= a; c.fillStyle = b; c.beginPath(); c.arc(x0, y0, r2, f1, f2); c.arc(x0, y0, r1, f2, f1, true); c.closePath(); c.fill(); c.restore(); };
  if (s === 0) { mreza(0.5); txt(c, '∬ f ·', 400, 1500, 96, BEL, 'center', 800); txt(c, 'r', 585, 1500, 120 + 14 * Math.sin(T * 4), A, 'center', 900); txt(c, 'dr dφ', 780, 1500, 96, BEL, 'center', 800); }
  if (s === 1) { for (let i = 0; i <= 9; i++) { crta(c, [[180 + i * 80, 720], [180 + i * 80, 1440]], '#4a5d80', 3); crta(c, [[180, 720 + i * 80], [900, 720 + i * 80]], '#4a5d80', 3); }
    for (const [i, j] of [[1, 6], [4, 3], [7, 1]]) { c.globalAlpha = utr; c.fillStyle = A; c.fillRect(180 + i * 80, 720 + j * 80, 80, 80); c.globalAlpha = 1; }
    txt(c, 'dx', 540, 1500, 50, A); txt(c, 'dy', 130, 1000, 50, A); txt(c, 'vsi koščki: dx · dy', 540, 1600, 46, M, 'center', 600); }
  if (s === 2 || s === 4) { mreza(1); celica(cx, cy, 80, 160, -PI / 4, -PI / 6, A, utr + 0.2); celica(cx, cy, 320, 400, -PI / 4, -PI / 6, R, utr + 0.2);
    if (s === 2) { txt(c, 'isti kot dφ, isti dr', 540, 1560, 46, M, 'center', 600); txt(c, 'majhen', 690, 870, 40, A); txt(c, 'velik', 920, 800, 40, R); }
    else { okv(c, 90, 1530, 900, 130, 26, 'rgba(8,12,21,.8)', '#28344a'); txt(c, 'dV = r² sin θ  dr dθ dφ', 540, 1595, 58, A, 'center', 800); } }
  if (s === 3) { const x0 = 540, y0 = 1720, r1 = 560, r2 = 800, f1 = -PI / 2 - 0.26, f2 = -PI / 2 + 0.26, k = ramp(t, 0, 1.2);
    al(c, k, () => { c.strokeStyle = '#4a5d80'; c.lineWidth = 3; for (const r of [r1, r2]) { c.beginPath(); c.arc(x0, y0, r, f1 - 0.25, f2 + 0.25); c.stroke(); }
      for (const f of [f1, f2]) crta(c, [[x0, y0], [x0 + 900 * Math.cos(f), y0 + 900 * Math.sin(f)]], '#4a5d80', 3);
      celica(x0, y0, r1, r2, f1, f2, A, 0.55); pika(c, x0, y0, 12, BEL);
      al(c, ramp(t, 2, 3), () => { crta(c, [[x0 + r1 * Math.cos(f2 + 0.05), y0 + r1 * Math.sin(f2 + 0.05)], [x0 + r2 * Math.cos(f2 + 0.05), y0 + r2 * Math.sin(f2 + 0.05)]], G, 9); txt(c, 'dr', 830, 1060, 64, G, 'center', 800); });
      al(c, ramp(t, 4, 5), () => { c.strokeStyle = R; c.lineWidth = 9; c.beginPath(); c.arc(x0, y0, r2 + 22, f1, f2); c.stroke(); txt(c, 'r · dφ', 540, 840, 64, R, 'center', 800);
        crta(c, [[x0, y0], [x0 + r1 * Math.cos(f1), y0 + r1 * Math.sin(f1)]], BEL, 5, [12, 12]); txt(c, 'r', 400, 1480, 60, BEL, 'center', 800); }); }); }
}
const hrib = (x, y) => Math.exp(-((x - 0.35) ** 2 + (y - 0.42) ** 2) / 0.05) + 0.6 * Math.exp(-((x - 0.72) ** 2 + (y - 0.7) ** 2) / 0.03) - 0.55 * Math.exp(-((x - 0.76) ** 2 + (y - 0.24) ** 2) / 0.03);
const gradH = (x, y) => [(hrib(x + 0.004, y) - hrib(x - 0.004, y)) / 0.008, (hrib(x, y + 0.004) - hrib(x, y - 0.004)) / 0.008];
let hribSlika = null, pot = null;
function gradient(c, s, t, T) {
  const X0 = 90, Y0 = 600, S = 900, N = 180;
  if (!hribSlika) { hribSlika = document.createElement('canvas'); hribSlika.width = hribSlika.height = N; const g = hribSlika.getContext('2d'), im = g.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = cl((hrib(i / N, j / N) + 0.55) / 1.6), k = (v * 11) % 1 < 0.08 ? 0.62 : 1, o = (j * N + i) * 4;
      const rgb = v < 0.5 ? [lerp(14, 60, v * 2), lerp(22, 120, v * 2), lerp(44, 230, v * 2)] : [lerp(60, 255, v * 2 - 1), lerp(120, 226, v * 2 - 1), lerp(230, 150, v * 2 - 1)];
      im.data[o] = rgb[0] * k; im.data[o + 1] = rgb[1] * k; im.data[o + 2] = rgb[2] * k; im.data[o + 3] = 255; } g.putImageData(im, 0, 0);
    pot = [[0.4, 0.33]]; for (let i = 0; i < 900; i++) { const [x, y] = pot[pot.length - 1], [gx, gy] = gradH(x, y), m = Math.hypot(gx, gy); if (m < 0.03) break; pot.push([x - 0.003 * gx / m, y - 0.003 * gy / m]); } }
  c.save(); c.beginPath(); c.roundRect(X0, Y0, S, S, 36); c.clip(); c.globalAlpha = s === 0 ? lerp(0.35, 1, ramp(t, 4, 6)) : 1; c.imageSmoothingEnabled = true; c.drawImage(hribSlika, X0, Y0, S, S); c.restore();
  if (s >= 2) al(c, s === 2 ? ramp(t, 0.5, 2) : 0.55, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = (i + 0.5) / 9, y = (j + 0.5) / 9; let [gx, gy] = gradH(x, y); const m = Math.hypot(gx, gy), d = cl(m * 16, 0, 74) * (s === 3 ? -1 : 1); if (m < 0.2) continue;
    pus(c, X0 + x * S, Y0 + y * S, X0 + x * S + d * gx / m, Y0 + y * S + d * gy / m, s === 3 ? 'rgba(255,255,255,.75)' : '#fff', 6); } });
  let k = 0; if (s === 3) k = cl(((t - 1) % 7) / 5); if (s === 4) k = cl(((t - 0.5) % 7) / 5);
  const [bx, by] = pot[Math.floor(k * (pot.length - 1))], px = X0 + bx * S, py = Y0 + by * S;
  if (s === 3 || s === 4) crta(c, pot.slice(0, Math.floor(k * (pot.length - 1)) + 1).map(([x, y]) => [X0 + x * S, Y0 + y * S]), s === 4 ? R : A, 7);
  pika(c, px, py + (s === 0 ? 6 * Math.sin(T * 5) : 0), 30, s === 4 ? R : A); pika(c, px - 9, py - 9, 9, 'rgba(255,255,255,.7)');
  if (s === 4) { txt(c, '+', px, py, 44, '#0b1019', 'center', 900); txt(c, 'visok potencial', X0 + 0.35 * S, Y0 + 0.56 * S, 36, '#0b1019', 'center', 800); txt(c, 'nizek', X0 + 0.76 * S, Y0 + 0.14 * S, 36, BEL, 'center', 800); }
  if (s === 0) txt(c, '?', px + 70, py - 60, 110 + 10 * Math.sin(T * 4), A, 'center', 900);
  if (s === 1) { txt(c, 'vrh', X0 + 0.35 * S, Y0 + 0.42 * S, 44, '#0b1019', 'center', 800); txt(c, 'kotanja', X0 + 0.76 * S, Y0 + 0.24 * S, 40, BEL, 'center', 800); }
}
function izvir(c, cx, cy, k, T, a = 1) { for (let j = 0; j < 16; j++) { const f = j * TAU / 16; crta(c, [[cx + 40 * k * Math.cos(f), cy + 40 * k * Math.sin(f)], [cx + 450 * k * Math.cos(f), cy + 450 * k * Math.sin(f)]], `rgba(150,185,255,${0.22 * a})`, 3);
  for (let i = 0; i < 5; i++) { const r = ((T * 130 + i * 90) % 450), q = cl(1 - r / 450) * cl(r / 60); pika(c, cx + r * k * Math.cos(f), cy + r * k * Math.sin(f), 8 * k + 2, `rgba(255,176,32,${q * a})`); } } }
function vrtinec(c, cx, cy, k, T, a = 1) { for (let i = 1; i <= 5; i++) { const r = 82 * i, n = 3 + i * 3; krog(c, cx, cy, r * k, `rgba(150,185,255,${0.22 * a})`, 3);
  for (let j = 0; j < n; j++) { const f = j * TAU / n - T * 150 / r; pika(c, cx + r * k * Math.cos(f), cy + r * k * Math.sin(f), 8 * k + 2, `rgba(255,176,32,${0.9 * a})`); } } }
function divrot(c, s, t, T) {
  const cx = 540, cy = 1070;
  if (s === 0) { izvir(c, 540, 800, 0.55, T); txt(c, 'izvira?', 540, 1075, 54, G, 'center', 800); vrtinec(c, 540, 1380, 0.55, T); txt(c, 'se vrti?', 540, 1660, 54, P, 'center', 800); }
  if (s === 1) { izvir(c, cx, cy, 1, T); al(c, ramp(t, 2, 3), () => { krog(c, cx, cy, 190, G, 8); for (let j = 0; j < 8; j++) { const f = j * TAU / 8 + 0.2; pus(c, cx + 195 * Math.cos(f), cy + 195 * Math.sin(f), cx + 270 * Math.cos(f), cy + 270 * Math.sin(f), G, 7); } });
    pika(c, cx, cy, 26, R); txt(c, 'div > 0', 540, 1620, 70, G, 'center', 800); }
  if (s === 2) { vrtinec(c, cx, cy, 1, T); al(c, ramp(t, 2, 3), () => { for (let j = 0; j < 4; j++) { const f = j * PI / 2 - T * 1.8; crta(c, [[cx, cy], [cx + 120 * Math.cos(f), cy + 120 * Math.sin(f)]], BEL, 12); okv(c, cx + 120 * Math.cos(f) - 16, cy + 120 * Math.sin(f) - 16, 32, 32, 8, P); } pika(c, cx, cy, 16, BEL); });
    txt(c, 'rot ≠ 0', 540, 1620, 70, P, 'center', 800); }
  if (s === 3) { izvir(c, 540, 800, 0.55, T); pika(c, 540, 800, 30, R); txt(c, '+', 540, 800, 44, '#0b1019', 'center', 900); txt(c, 'naboj → električno polje', 540, 1085, 46, G, 'center', 700);
    vrtinec(c, 540, 1380, 0.55, T); pika(c, 540, 1380, 30, '#e8edf5'); pika(c, 540, 1380, 9, '#0b1019'); txt(c, 'tok v žici → magnetno polje', 540, 1665, 46, P, 'center', 700); }
  if (s === 4) { for (const z of [-1, 1]) for (let i = 0; i < 4; i++) { const rx = 190 + 75 * i, ry = 80 + 78 * i, ey = cy + z * ry; c.strokeStyle = 'rgba(150,185,255,.3)'; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, ey, rx, ry, 0, 0, 7); c.stroke();
      for (let j = 0; j < 5 + i * 2; j++) { const f = j * TAU / (5 + i * 2) + z * T * (0.9 - i * 0.13); pika(c, cx + rx * Math.cos(f), ey + ry * Math.sin(f), 8, A); } }
    okv(c, cx - 190, cy - 46, 190, 92, 0, R); okv(c, cx, cy - 46, 190, 92, 0, B); txt(c, 'S', cx - 95, cy, 54, '#0b1019', 'center', 900); txt(c, 'N', cx + 95, cy, 54, '#0b1019', 'center', 900);
    txt(c, 'vsaka silnica se sklene sama vase', 540, 1660, 44, M, 'center', 600); }
}
function kompleksna(c, s, t, T) {
  const os = (cx, cy, U, a = 1) => al(c, a, () => { crta(c, [[cx - U * 1.45, cy], [cx + U * 1.45, cy]], '#4a5d80', 3); crta(c, [[cx, cy - U * 1.45], [cx, cy + U * 1.45]], '#4a5d80', 3); krog(c, cx, cy, U, '#33425e', 3, [8, 10]);
    txt(c, 'Re', cx + U * 1.45, cy + 40, 34, M, 'right', 600); txt(c, 'Im', cx + 46, cy - U * 1.42, 34, M, 'center', 600); });
  const kaz = (cx, cy, U, st, d, b, ime, w = 11) => { const f = -st * PI / 180, x = cx + U * d * Math.cos(f), y = cy + U * d * Math.sin(f); pus(c, cx, cy, x, y, b, w); if (ime) txt(c, ime, x + 58 * Math.cos(f), y + 58 * Math.sin(f), 46, b, 'center', 800); return [x, y]; };
  const cx = 540, cy = 1090, U = 300;
  if (s === 0) { os(cx, cy, U, 0.6); const st = 90 * ramp(t, 7.5, 9.3); kaz(cx, cy, U, st, 1, A, st > 80 ? 'i' : '1');
    al(c, 1 - ramp(t, 6.5, 7.3), () => txt(c, '√−1 = ?', 540, 1560, 96, BEL, 'center', 800)); al(c, ramp(t, 7.5, 8.3), () => txt(c, '↺ 90°', 540, 1560, 96, A, 'center', 800)); }
  if (s === 1) { os(cx, cy, U); const st = 90 * ramp(t, 3, 5) + 90 * ramp(t, 8, 10); c.strokeStyle = A; c.lineWidth = 6; c.globalAlpha = 0.5; c.beginPath(); c.arc(cx, cy, U * 0.45, -st * PI / 180, 0); c.stroke(); c.globalAlpha = 1;
    kaz(cx, cy, U, st, 1, A, st < 45 ? '1' : st < 135 ? 'i' : '−1'); txt(c, st < 5 ? '1' : st < 95 ? '1 · i = i' : 'i · i = −1', 540, 1580, 76, BEL, 'center', 800); }
  if (s === 2) { os(cx, cy, U); kaz(cx, cy, U, 25, 0.9, B, 'a'); kaz(cx, cy, U, 40, 1.2, P, 'b'); const k = ramp(t, 5, 7); if (t > 5) kaz(cx, cy, U, lerp(25, 65, k), lerp(0.9, 1.08, k), A, 'a·b', 13);
    txt(c, '25° + 40° = 65°', 540, 1540, 60, A, 'center', 800); txt(c, '0,9 × 1,2 = 1,08', 540, 1630, 60, BEL, 'center', 800); }
  if (s === 3) { const x0 = 300, u = 210, st = T * 70; os(x0, cy, u); const [x, y] = kaz(x0, cy, u, st, 1, A); crta(c, [[x, y], [570, y]], 'rgba(255,255,255,.5)', 3, [8, 10]);
    graf(c, (k) => cy - u * Math.sin(st * PI / 180 - k * 7), 570, 1030, B, 7); pika(c, 570, y, 13, BEL); txt(c, 'senca na osi = sin φ', 540, 1560, 54, B, 'center', 700); }
  if (s === 4) { os(cx, cy, U); const st = T * 60; kaz(cx, cy, U, st, 1, B, 'U'); al(c, ramp(t, 6, 7), () => kaz(cx, cy, U, st - 90, 0.7, R, 'I tuljave')); al(c, ramp(t, 9, 10), () => kaz(cx, cy, U, st + 90, 0.7, G, 'I kond.'));
    txt(c, 'tuljava zaostaja 90°, kondenzator prehiteva 90°', 540, 1620, 40, M, 'center', 600); }
}

// ================= DIGITALNE STRUKTURE =================
function komplement(c, s, t, T) {
  const cx = 540, cy = 1100, Rr = 350, kot = (v) => -PI / 2 + v / 256 * TAU, pred = s !== 1;
  let v = 0;
  if (s === 0) v = t < 6.5 ? 127 : 128; if (s === 1) v = Math.floor(ramp(t, 1.5, 9) * 255); if (s === 2) v = 255; if (s === 3) v = Math.min(128, 124 + Math.floor(t / 1.6));
  if (s === 4) v = t < 5 ? Math.round(5 * ramp(t, 1, 3.5)) : 5 - Math.round(3 * ramp(t, 5.5, 8.5));
  const sv = pred && v > 127 ? v - 256 : v;
  al(c, s === 0 ? 0.35 : 1, () => { if (pred && s > 0) { c.strokeStyle = 'rgba(255,107,107,.35)'; c.lineWidth = 44; c.beginPath(); c.arc(cx, cy, Rr, kot(128), kot(256)); c.stroke(); c.strokeStyle = 'rgba(110,168,255,.3)'; c.beginPath(); c.arc(cx, cy, Rr, kot(0), kot(128)); c.stroke(); }
    for (let i = 0; i < 64; i++) { const f = kot(i * 4), d = i % 8 ? 14 : 30; crta(c, [[cx + (Rr - d) * Math.cos(f), cy + (Rr - d) * Math.sin(f)], [cx + (Rr + d) * Math.cos(f), cy + (Rr + d) * Math.sin(f)]], '#6b7c99', 3); }
    const ozn = pred ? [[0, '0'], [64, '64'], [124, '127'], [132, '−128'], [192, '−64'], [250, '−1']] : [[0, '0'], [64, '64'], [128, '128'], [192, '192'], [250, '255']];
    for (const [w, ime] of ozn) txt(c, ime, cx + (Rr + 86) * Math.cos(kot(w)), cy + (Rr + 86) * Math.sin(kot(w)), 40, M, 'center', 700); });
  if (s === 4) { c.lineWidth = 12; c.strokeStyle = G; c.beginPath(); c.arc(cx, cy, Rr - 60, kot(0), kot(Math.min(5, t < 5 ? v : 5) * 3.2 + 0.01)); c.stroke(); if (t > 5.5) { c.strokeStyle = R; c.beginPath(); c.arc(cx, cy, Rr - 90, kot(v * 3.2), kot(16)); c.stroke(); } }
  const f = s === 4 ? kot(v * 3.2) : kot(v); pus(c, cx, cy, cx + (Rr - 50) * Math.cos(f), cy + (Rr - 50) * Math.sin(f), A, 12); pika(c, cx, cy, 150, '#0e1626'); krog(c, cx, cy, 150, '#28344a', 4);
  const tr = s === 0 && t > 6.5 && t < 7.3 ? 10 * Math.sin(t * 60) : 0;
  txt(c, String(sv).replace('-', '−'), cx + tr, cy - 22, 96, sv < 0 ? R : BEL, 'center', 900); txt(c, v.toString(2).padStart(8, '0'), cx, cy + 64, 40, A, 'center', 700, MONO);
  if (s === 3) txt(c, v >= 128 ? 'prekoračitev!' : `${v} + 1`, 540, 1640, 62, v >= 128 ? R : BEL, 'center', 800);
  if (s === 4) txt(c, t < 5 ? '5 korakov naprej' : '3 nazaj → 2', 540, 1640, 58, t < 5 ? G : R, 'center', 800);
  if (s === 0 && t < 6.5) txt(c, '+ 1 življenje', 540, 1640, 58, G, 'center', 800);
}
function zapah(c, s, t, T) {
  let S_ = 0, R_ = 0, Q = 0, samo = s === 0;
  if (s === 0) { R_ = Math.floor(t / 1.6) % 2; Q = 1 - R_; } if (s === 2) { S_ = t > 2 && t < 6 ? 1 : 0; Q = t > 2.5 ? 1 : 0; } if (s === 3) { R_ = t > 1.2 && t < 4.5 ? 1 : 0; Q = t > 1.7 ? 0 : 1; } if (s === 4) Q = Math.floor(t / 1.4) % 2;
  const Qn = samo ? 0 : 1 - Q, b = (v) => (v ? A : TEM), zica = (p, v) => { crta(c, p, b(v), 9); if (v) { const L = p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0); for (let d = (T * 240) % 120; d < L; d += 120) { let o = d; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (o <= l) { pika(c, lerp(p[i - 1][0], p[i][0], o / l), lerp(p[i - 1][1], p[i][1], o / l), 9, '#fff3d0'); break; } o -= l; } } } };
  const vrata = (y, v) => { okv(c, 440, y, 200, 170, 30, '#141c2c', v ? A : '#4a5d80', 6); txt(c, '≥1', 540, y + 85, 62, v ? A : M, 'center', 800); pika(c, 652, y + 85, 13, '#0e1626'); krog(c, 652, y + 85, 13, v ? A : '#4a5d80', 5); };
  const gumb = (x, y, ime, v) => { pika(c, x, y, 52, v ? A : '#1c2638'); krog(c, x, y, 52, v ? A : '#4a5d80', 5); txt(c, ime, x, y, 46, v ? '#0b1019' : BEL, 'center', 900); };
  zica([[222, 800], [440, 800]], R_); zica([[665, 845], [900, 845]], Q); vrata(760, Q); gumb(170, 800, samo ? 'A' : 'R', R_); txt(c, samo ? 'izhod' : 'Q', 950, 845, 54, b(Q) === A ? A : M, 'center', 800);
  if (samo) { txt(c, 'izhod je vedno odvisen samo od vhoda', 540, 1150, 42, M, 'center', 600); return; }
  const fa = s === 1 ? ramp(t, 1.5, 3.5) : 1;
  al(c, fa, () => { zica([[800, 845], [800, 960], [340, 1170], [340, 1270], [440, 1270]], Q); zica([[800, 1315], [800, 1200], [340, 990], [340, 890], [440, 890]], Qn); });
  zica([[222, 1360], [440, 1360]], S_); zica([[665, 1315], [900, 1315]], Qn); vrata(1230, Qn); gumb(170, 1360, 'S', S_); txt(c, 'Q̄', 950, 1315, 54, Qn ? A : M, 'center', 800);
  if (s >= 2) { okv(c, 330, 1500, 420, 130, 30, Q ? 'rgba(255,176,32,.16)' : 'rgba(8,12,21,.7)', Q ? A : '#4a5d80', 5); txt(c, `Q = ${Q}`, 540, 1565, 80, Q ? A : BEL, 'center', 900); }
  if (s === 2 && t > 6.5) txt(c, 'gumb spuščen, Q drži', 540, 1700, 44, G, 'center', 700); if (s === 3 && t > 5) txt(c, 'gumb spuščen, Q drži', 540, 1700, 44, G, 'center', 700);
  if (s === 4) { const r = rng(Math.floor(t / 0.35) + 3); for (let i = 0; i < 28; i++) okv(c, 136 + i * 29, 1690, 22, 22, 5, r() > 0.5 ? A : '#1c2638'); }
}
function hamming(c, s, t, T) {
  const kr = [[430, 960, B], [650, 960, P], [540, 1150, G]], Rr = 235;
  const bit = { d1: [540, 850, 1, [0, 1]], d2: [420, 1100, 0, [0, 2]], d3: [660, 1100, 1, [1, 2]], d4: [540, 1025, 1, [0, 1, 2]], p1: [300, 900, 0, [0]], p2: [780, 900, 1, [1]], p3: [540, 1300, 0, [2]] };
  const narisiBit = (x, y, v, par, slab, a = 1) => al(c, a, () => { pika(c, x, y, 46, slab ? R : '#0e1626'); krog(c, x, y, 46, slab ? R : par ? A : BEL, 5); txt(c, String(v), x, y + 2, 56, slab ? '#0b1019' : par ? A : BEL, 'center', 800, MONO); });
  if (s === 0) { const z = [1, 0, 1, 1, 0, 1, 0], nap = t > 6; for (let i = 0; i < 7; i++) { const x = 150 + i * 130, tr = nap && i === 3 ? 6 * Math.sin(T * 30) * (t < 7 ? 1 : 0) : 0; narisiBit(x + tr, 1000, nap && i === 3 ? 1 - z[i] : z[i], false, nap && i === 3); }
    for (let k = 0; k < 6; k++) { const x = (T * 420 + k * 310) % 1300 - 100, y = 760 + ((k * 137) % 480); crta(c, [[x, y], [x - 60, y - 34]], 'rgba(197,139,255,.6)', 5); }
    if (nap) txt(c, 'kateri?', 540, 1180, 60, R, 'center', 800); txt(c, 'oddajnik  →  →  →  sprejemnik', 540, 1420, 40, M, 'center', 600); return; }
  let d2 = 0; const napaka = (s === 3 && t > 2) || (s === 4 && t < 5); if (napaka) d2 = 1;
  const vred = (k) => (k === 'd2' ? d2 : bit[k][2]);
  kr.forEach(([x, y, b], i) => { const vs = Object.keys(bit).filter((k) => bit[k][3].includes(i) && (s >= 2 || k[0] === 'd')).reduce((a, k) => a + vred(k), 0), lih = s >= 2 && vs % 2;
    c.globalAlpha = 0.13 + (lih ? 0.12 : 0); pika(c, x, y, Rr, lih ? R : b); c.globalAlpha = 1; krog(c, x, y, Rr, lih ? R : b, lih ? 9 : 5);
    if (s >= 2) { const [ox, oy] = [[250, 720], [830, 720], [540, 1450]][i]; txt(c, lih ? '✗ liho' : '✓ sodo', ox, oy, 44, lih ? R : G, 'center', 800); } });
  Object.entries(bit).forEach(([k, [x, y, , ]], i) => { const par = k[0] === 'p'; if (par && s < 2) return; const a = s === 1 ? ramp(t, 3 + i * 0.9, 3.6 + i * 0.9) : s === 2 && par ? ramp(t, 1 + (i - 4) * 2.2, 1.8 + (i - 4) * 2.2) : 1;
    narisiBit(x, y, vred(k), par, k === 'd2' && napaka, a); });
  if (s === 4 && t > 1.5 && t < 5) krog(c, 420, 1100, 66 + 8 * Math.sin(T * 6), A, 7);
  if (s === 4 && t > 5) txt(c, 'popravljeno ✓', 540, 1600, 66, G, 'center', 800);
  if (s === 2) txt(c, '4 biti podatkov + 3 kontrolni = 7', 540, 1600, 44, M, 'center', 600);
}

// ================= KOMUNIKACIJSKI SISTEMI =================
function morse(c, x, y, koda, v = 26, b = A) { for (const z of koda) { if (z === '·') { pika(c, x + v / 2, y, v / 2, b); x += v * 1.9; } else { okv(c, x, y - v / 2, v * 2.6, v, v / 2, b); x += v * 3.5; } } }
function entropija(c, s, t, T) {
  const h = (p) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
  if (s === 0) { txt(c, 'E', 300, 880, 240, BEL, 'center', 900); al(c, ramp(t, 1.5, 2.2), () => morse(c, 520, 880, '·', 70)); txt(c, 'Q', 300, 1280, 240, BEL, 'center', 900); al(c, ramp(t, 4, 5), () => morse(c, 500, 1280, '––·–', 34)); }
  if (s === 1) { const L = [['E', 12.7, '·'], ['T', 9.1, '–'], ['A', 8.2, '·–'], ['N', 6.7, '–·'], ['S', 6.3, '···'], ['D', 4.3, '–··'], ['K', 0.8, '–·–'], ['Q', 0.1, '––·–']];
    L.forEach(([z, f, k], i) => { const y = 640 + i * 112, a = ramp(t, 0.3 + i * 0.35, 1 + i * 0.35); al(c, a, () => { txt(c, z, 130, y, 64, BEL, 'center', 800); okv(c, 190, y - 30, 4 + 470 * f / 12.7 * a, 60, 14, B); txt(c, dec(f, 1) + ' %', 210 + 470 * f / 12.7, y, 34, M, 'left', 600); morse(c, 800, y, k, 20); }); });
    txt(c, 'pogostost črk v angleščini', 540, 1580, 40, M, 'center', 600); }
  if (s === 2) { const kartica = (y, a, nas, p, bit, b) => al(c, a, () => { okv(c, 110, y, 860, 300, 36, 'rgba(8,12,21,.7)', b, 5); txt(c, nas, 540, y + 70, 50, BEL, 'center', 700); txt(c, p, 540, y + 150, 46, M, 'center', 600); txt(c, bit, 540, y + 235, 70, b, 'center', 900); });
    kartica(640, ramp(t, 3.5, 4.3), '»Jutri bo sonce vzšlo.«', 'p ≈ 1', '≈ 0 bitov', M); kartica(1040, ramp(t, 7, 7.8), '»Zadela je srečka št. 481 516.«', 'p = 1 / 1 000 000', '≈ 20 bitov', A); }
  if (s === 3) { const x0 = 150, x1 = 930, yb = 1350, vh = 560, p = 0.5 + 0.47 * Math.sin(T * 0.7); okv(c, x0 - 30, yb - vh - 50, x1 - x0 + 60, vh + 110, 30, 'rgba(8,12,21,.6)', '#28344a');
    graf(c, (u) => yb - vh * h(u), x0, x1, B, 7); crta(c, [[x0, yb], [x1, yb]], '#4a5d80', 3); pika(c, lerp(x0, x1, p), yb - vh * h(p), 20, A);
    txt(c, 'p(grb) = ' + dec(p), 540, 1500, 56, BEL, 'center', 700); txt(c, 'H = ' + dec(h(p)) + ' bita', 540, 1590, 72, A, 'center', 900); txt(c, '0', x0, yb + 40, 34, M); txt(c, '1', x1, yb + 40, 34, M); txt(c, '1 bit', x0 + 60, yb - vh - 10, 34, M); }
  if (s === 4) { const k = ramp(t, 1.5, 6), wv = lerp(820, 380, k) + (k >= 1 ? 6 * Math.sin(T * 25) : 0); txt(c, 'datoteka', 130, 880, 44, M, 'left', 600); okv(c, 130, 930, 820, 150, 24, '#1c2638'); okv(c, 130, 930, wv, 150, 24, B);
    crta(c, [[510, 860], [510, 1150]], R, 9); txt(c, 'H', 510, 1200, 60, R, 'center', 900); al(c, ramp(t, 6, 7), () => txt(c, 'pod entropijo ne gre', 540, 1350, 56, R, 'center', 800));
    al(c, ramp(t, 8.3, 9), () => txt(c, 'ZIP stisnjenega ZIP-a = enako velik', 540, 1470, 42, M, 'center', 600)); }
}
function kolo(c, cx, cy, Rr, f, a = 1) { al(c, a, () => { krog(c, cx, cy, Rr, '#e8edf5', Rr * 0.09); krog(c, cx, cy, Rr * 0.72, '#4a5d80', 4); for (let i = 0; i < 8; i++) { const g = f + i * PI / 4; crta(c, [[cx, cy], [cx + Rr * 0.94 * Math.cos(g), cy + Rr * 0.94 * Math.sin(g)]], i ? '#93a1b8' : A, i ? 8 : 16); }
  pika(c, cx + Rr * 0.72 * Math.cos(f), cy + Rr * 0.72 * Math.sin(f), Rr * 0.11, A); pika(c, cx, cy, Rr * 0.14, '#e8edf5'); }); }
function vzorcenje(c, s, t, T) {
  if (s === 0) { kolo(c, 540, 1080, 300, -T * 0.9); for (let i = 0; i < 5; i++) { const x = 1000 - ((T * 700 + i * 260) % 1100); crta(c, [[x, 1460 + (i % 2) * 40], [x - 120, 1460 + (i % 2) * 40]], 'rgba(255,255,255,.35)', 6); }
    pus(c, 380, 1620, 700, 1620, G, 10); txt(c, 'avto pelje naprej', 540, 1700, 44, G, 'center', 700); txt(c, '↺', 540, 700, 110, R, 'center', 900); }
  if (s === 1) { kolo(c, 540, 1040, 280, T * 1.6); const n = Math.floor(T * 3), bl = 1 - cl((T * 3 - n) * 2.5); c.strokeStyle = `rgba(255,255,255,${bl})`; c.lineWidth = 26; c.strokeRect(120, 640, 840, 800);
    for (let i = 0; i < 6; i++) { const m = n - 5 + i; okv(c, 96 + i * 150, 1500, 138, 138, 14, '#141c2c', i === 5 ? A : '#28344a', 4); if (m >= 0) kolo(c, 165 + i * 150, 1569, 52, (m / 3) * 1.6); } txt(c, 'kamera vidi samo te trenutke', 540, 1700, 42, M, 'center', 600); }
  if (s === 2) { const kor = 330 * PI / 180, f = 2.2; kolo(c, 540, 800, 190, T * f * kor); txt(c, 'v resnici  ↻  hitro naprej', 540, 1040, 44, G, 'center', 700); kolo(c, 540, 1330, 190, Math.floor(T * f) * kor); txt(c, 'na filmu  ↺  počasi nazaj', 540, 1570, 44, R, 'center', 700);
    txt(c, 'med sličicama: 330° naprej = 30° nazaj', 540, 1680, 40, M, 'center', 600); }
  if (s === 3) { const x0 = 90, x1 = 990, y0 = 1060, am = 230; okv(c, x0 - 20, y0 - am - 60, x1 - x0 + 40, 2 * am + 120, 30, 'rgba(8,12,21,.6)', '#28344a'); crta(c, [[x0, y0], [x1, y0]], '#4a5d80', 3);
    graf(c, (u) => y0 - am * Math.sin(TAU * 9 * u), x0, x1, B, 5, null, 500); const n = Math.floor(cl((t - 2) / 4) * 10); for (let k = 0; k <= n && t > 2; k++) pika(c, lerp(x0, x1, k / 10), y0 - am * Math.sin(TAU * 9 * k / 10), 17, A);
    al(c, ramp(t, 7, 8.5), () => graf(c, (u) => y0 + am * Math.sin(TAU * u), x0, x1, R, 8, [18, 14])); txt(c, 'pravi signal', 250, 1420, 40, B, 'center', 700); txt(c, 'vzorci', 540, 1420, 40, A, 'center', 700); al(c, ramp(t, 7, 8.5), () => txt(c, 'kar »vidiš«', 830, 1420, 40, R, 'center', 700)); }
  if (s === 4) { const x = (f) => 110 + f / 50 * 860, y = 1120; crta(c, [[110, y], [970, y]], '#4a5d80', 4); okv(c, x(0), y - 150, x(20) - x(0), 150, 12, 'rgba(62,207,142,.35)', G, 4); txt(c, 'sliši uho', (x(0) + x(20)) / 2, y - 75, 40, G, 'center', 700);
    al(c, ramp(t, 5, 6), () => { crta(c, [[x(22.05), y - 260], [x(22.05), y + 20]], A, 7, [14, 12]); txt(c, 'fs / 2', x(22.05), y - 300, 42, A, 'center', 800); crta(c, [[x(44.1), y - 260], [x(44.1), y + 20]], BEL, 7); txt(c, 'fs = 44,1 kHz', x(44.1) - 20, y - 300, 42, BEL, 'center', 800); });
    for (const f of [0, 10, 20, 30, 40, 50]) txt(c, f + '', x(f), y + 50, 34, M); txt(c, 'frekvenca [kHz]', 540, y + 120, 36, M, 'center', 600); }
}
const kit = (f) => (Math.sin(f) + 0.55 * Math.sin(2 * f) + 0.35 * Math.sin(3 * f) + 0.22 * Math.sin(4 * f)) / 1.6, kla = (f) => (Math.sin(f) + 0.12 * Math.sin(2 * f) + 0.45 * Math.sin(3 * f) + 0.2 * Math.sin(5 * f + 1)) / 1.45;
function fourier(c, s, t, T) {
  const x0 = 90, x1 = 990, faza = (u) => TAU * 2 * u - T * 2.2, val = (f, y, am, b, w = 6) => graf(c, (u) => y - am * f(faza(u)), x0, x1, b, w, null, 300);
  const stolpci = (xl, yb, L, b, sir = 54, vh = 300) => L.forEach((v, i) => okv(c, xl + i * (sir + 16), yb - vh * v, sir, vh * v + 2, 8, b));
  if (s === 0) { val(kit, 840, 150, B); txt(c, 'kitara', 150, 650, 44, B, 'left', 700); val(kla, 1320, 150, P); txt(c, 'klavir', 150, 1130, 44, P, 'left', 700); txt(c, 'ista višina, ista glasnost', 540, 1580, 42, M, 'center', 600); }
  if (s === 1) { [[1, 700], [3, 870], [5, 1010]].forEach(([n, y], i) => al(c, ramp(t, 3 + i * 1.2, 4 + i * 1.2), () => { val((f) => Math.sin(n * f) / n, y, 90, [B, P, G][i], 5); txt(c, i ? '+' : '', 540, y - 85, 50, M); }));
    al(c, ramp(t, 7, 8), () => { txt(c, '=', 540, 1150, 70, BEL, 'center', 800); val((f) => Math.sin(f) + Math.sin(3 * f) / 3 + Math.sin(5 * f) / 5, 1370, 150, A, 8); }); }
  if (s === 2) { const n = cl(1 + Math.floor((t - 1.5) / 0.9), 1, 9); val((f) => { let v = 0; for (let k = 0; k < n; k++) v += Math.sin((2 * k + 1) * f) / (2 * k + 1); return v * 4 / PI; }, 1000, 230, A, 8);
    graf(c, (u) => 1000 - 230 * (Math.sin(faza(u)) >= 0 ? 1 : -1), x0, x1, 'rgba(255,255,255,.22)', 4, null, 600); for (let k = 0; k < 9; k++) okv(c, 150 + k * 90, 1560 - 230 / (2 * k + 1), 60, 230 / (2 * k + 1) + 2, 8, k < n ? B : '#1c2638');
    txt(c, `harmoniki: 1 … ${2 * n - 1}`, 540, 1640, 46, M, 'center', 600); }
  if (s === 3) { stolpci(110, 1250, [1, 0.55, 0.35, 0.22, 0.1, 0.05], B); txt(c, 'kitara', 310, 1320, 46, B, 'center', 700); stolpci(580, 1250, [1, 0.12, 0.45, 0.04, 0.2, 0.03], P); txt(c, 'klavir', 780, 1320, 46, P, 'center', 700);
    krog(c, 137, 800, 0, A); okv(c, 96, 930, 82, 340, 14, null, A, 5); okv(c, 566, 930, 82, 340, 14, null, A, 5); txt(c, 'osnovni ton: enak', 540, 1450, 44, A, 'center', 700); txt(c, 'višji harmoniki: drugačni', 540, 1530, 44, M, 'center', 600); }
  if (s === 4) { txt(c, 'čas', 120, 640, 40, M, 'left', 600); val((f) => (Math.sin(f) + 0.2 * Math.sin(5 * f) + 0.14 * Math.sin(7 * f + 0.5)) / 1.2, 850, 180, B, 7); txt(c, 'frekvenca', 120, 1150, 40, M, 'left', 600);
    crta(c, [[120, 1560], [960, 1560]], '#4a5d80', 4); [[50, 1], [250, 0.2], [350, 0.14]].forEach(([f, v]) => { const x = 150 + f * 2; okv(c, x - 24, 1560 - 340 * v, 48, 340 * v, 8, f === 50 ? B : R); txt(c, f + ' Hz', x, 1610, 36, f === 50 ? B : R, 'center', 700); }); txt(c, 'popačenje od polnilcev in razsmernikov', 540, 1700, 40, M, 'center', 600); }
}

// ================= MERITVE =================
function negotovost(c, s, t, T) {
  const yb = 1420, xz = (z) => 540 + z * 135, zvon = (sig, vh, b, mx = 540, w = 6) => graf(c, (u) => { const z = (u - 0.5) * 7; return yb - vh * Math.exp(-(z * z) / (2 * sig * sig)); }, mx - 472, mx + 472, b, w);
  const kup = (L, n, b, r = 11, sir = 26) => { const st = {}; for (let i = 0; i < n; i++) { const k = Math.round(xz(L[i]) / sir); st[k] = (st[k] || 0) + 1; pika(c, k * sir, yb - r - (st[k] - 1) * 2 * r, r - 1, b); } };
  crta(c, [[70, yb + 4], [1010, yb + 4]], '#4a5d80', 4); if (s < 3) for (const z of [-2, 0, 2]) txt(c, dec(230 + z, 0) + ' V', xz(z), yb + 50, 36, M);
  if (s === 0) { const n = cl(Math.floor(t * 4.5), 0, 45); kup(Z, n, B); if (n) { okv(c, 300, 600, 480, 140, 28, 'rgba(8,12,21,.7)', '#28344a'); txt(c, dec(230 + Z[n - 1], 2) + ' V', 540, 670, 76, BEL, 'center', 800, MONO); } }
  if (s === 1) { const n = cl(45 + Math.floor(t * 30), 0, 330); kup(Z, n, B); al(c, ramp(t, 3, 4.5), () => { zvon(1, 590, A); crta(c, [[xz(-1), yb - 365], [xz(1), yb - 365]], A, 6); txt(c, '2σ', 540, yb - 410, 50, A, 'center', 800); }); }
  if (s === 2) { c.globalAlpha = 0.3; kup(Z, 330, B); c.globalAlpha = 1; const m = []; for (let j = 0; j < 40; j++) m.push(Z.slice(j * 10, j * 10 + 10).reduce((a, b) => a + b, 0) / 10); kup(m, cl(Math.floor((t - 1.5) * 5), 0, 40), G, 13, 26);
    al(c, ramp(t, 7, 8), () => zvon(0.316, 700, G)); txt(c, 'posamezne meritve', 250, 760, 38, B, 'center', 700); txt(c, 'povprečja po 10', 800, 700, 38, G, 'center', 700); }
  if (s === 3) { const x0 = 170, x1 = 950, yt = 700, k = ramp(t, 2, 9), n = Math.round(Math.pow(100, k)); okv(c, x0 - 50, yt - 50, x1 - x0 + 100, yb - yt + 130, 30, 'rgba(8,12,21,.6)', '#28344a');
    graf(c, (u) => yb - (yb - yt) / Math.sqrt(1 + 99 * u), x0, x1, A, 7); pika(c, lerp(x0, x1, (n - 1) / 99), yb - (yb - yt) / Math.sqrt(n), 20, BEL); txt(c, 'n (število meritev)', 540, yb + 50, 36, M, 'center', 600); txt(c, '1', x0, yb + 50, 34, M); txt(c, '100', x1, yb + 50, 34, M);
    txt(c, `n = ${n}`, 380, 1590, 64, BEL, 'center', 800); txt(c, `u = σ / ${dec(Math.sqrt(n), 1)}`, 760, 1590, 64, A, 'center', 800); }
  if (s === 4) { crta(c, [[540, 640], [540, yb]], G, 6, [16, 14]); txt(c, 'prava vrednost', 540, 600, 40, G, 'center', 700); const k = ramp(t, 4, 6); zvon(lerp(1, 0.12, k), lerp(420, 640, k), R, 760, 7); txt(c, 'povprečje', 800, 720, 40, R, 'center', 700);
    al(c, ramp(t, 6, 7), () => { pus(c, 548, 1540, 752, 1540, A, 9); pus(c, 752, 1540, 548, 1540, A, 9); txt(c, 'sistematični pogrešek', 650, 1610, 40, A, 'center', 700); }); }
}

// ================= SEZNAM =================
const YT = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const PN = (s) => 'https://tutorial.math.lamar.edu/Classes/CalcIII/' + s + '.aspx';
export const REELI = [
  { id: 'm3-ukrivljenost', predmet: 'Matematika III', naslov: 'Kako oster je ovinek?', nacrt: 'Ukrivljenost', r: ukrivljenost,
    viri: [["Paul's Notes: Curvature (razlaga + rešeni primeri)", PN('Curvature')], ['YouTube: curvature, osculating circle', YT('curvature osculating circle intuition')]],
    p: [{ g: 'Kako bi z eno številko povedal, kako oster je ovinek? Matematiki so našli zelo preprost trik.', n: ['Kako [[oster]] je ovinek?'] },
      { g: 'V vsako točko ceste položiš krog, ki se ovinku najbolje prilega. Imenuje se pritisnjeni krog.', n: ['V ovinek položi [[krog,]]', 'ki se mu najbolje prilega.'] },
      { g: 'Majhen krog pomeni oster ovinek. Velik krog pomeni blag ovinek. Ukrivljenost je preprosto ena deljeno s polmerom tega kroga.', n: ['ukrivljenost  [[κ = 1 / R]]'] },
      { g: 'Na ravni cesti je krog neskončno velik, zato je ukrivljenost nič. Prav zato se ovinki na avtocesti in železnici začnejo postopoma. Če bi se ukrivljenost spremenila v trenutku, bi te vrglo iz sedeža.', n: ['ravna cesta: [[κ = 0]]', 'zato se ovinki začnejo postopoma'] },
      { g: 'Na izpitu jo izračunaš z odvodi. Vektorski produkt prvega in drugega odvoda, deljeno s tretjo potenco velikosti prvega odvoda.', n: ['κ = |r′ × r″| / |r′|³'] }] },
  { id: 'm3-polarni', predmet: 'Matematika III', naslov: 'Od kod tisti r v integralu?', nacrt: 'Dvojni integral', r: polarni,
    viri: [["Paul's Notes: Double Integrals in Polar Coordinates", PN('DIPolarCoords')], ['Khan Academy: Multivariable calculus', 'https://www.khanacademy.org/math/multivariable-calculus']],
    p: [{ g: 'Pri dvojnem integralu v polarnih koordinatah moraš vedno dodati en er. Skoraj vsi si ga zapomnijo na pamet. Poglej, od kod v resnici pride.', n: ['dA = [[r]] dr dφ', 'Od kod ta [[r]]?'] },
      { g: 'V navadnih koordinatah površino razrežeš na enake kvadratke. Vsak je velik de iks krat de ipsilon.', n: ['kartezično:', 'vsi koščki [[enaki]]'] },
      { g: 'V polarnih koordinatah režeš s krogi in žarki. Koščki blizu središča so drobni. Tisti daleč zunaj so veliki, čeprav imajo enak kot.', n: ['polarno: koščki [[rastejo]]', 'z oddaljenostjo'] },
      { g: 'Košček je skoraj pravokotnik. Ena stranica je de er. Druga je lok, dolg er krat de fi. Ploščina je torej er, de er, de fi.', n: ['stranici: [[dr]] in [[r·dφ]]', 'dA = r dr dφ'] },
      { g: 'Isti razlog da v sferičnih koordinatah er na kvadrat krat sinus teta. To ni formula za na pamet. To je samo velikost koščka.', n: ['sferično: isti razlog,', 'ena dimenzija več'] }] },
  { id: 'm3-gradient', predmet: 'Matematika III', naslov: 'Kam se bo zakotalila žoga?', nacrt: 'Gradient', r: gradient,
    viri: [["Paul's Notes: Directional Derivatives (gradient)", PN('DirectionalDeriv')], ['YouTube: gradient intuition', YT('gradient vector intuition khan academy')]],
    p: [{ g: 'Na hrib položiš žogo. Kam se bo zakotalila? Odgovor je en sam vektor, ki se imenuje gradient.', n: ['Kam se bo', '[[zakotalila]] žoga?'] },
      { g: 'To je zemljevid hriba od zgoraj. Svetlejše pomeni višje. Črte povezujejo točke na isti višini, tako kot na planinskem zemljevidu.', n: ['zemljevid hriba:', 'svetlejše = [[višje]]'] },
      { g: 'Gradient v vsaki točki kaže v smer, kjer se teren najhitreje dviga. Vedno je pravokoten na plastnice. Dolga puščica pomeni strmo pobočje.', n: ['[[gradient]] kaže najstrmeje', 'navzgor, ⟂ na plastnice'] },
      { g: 'Žoga gre točno v nasprotno smer. Minus gradient. Na vrhu in na dnu je gradient nič, zato tam iščemo ekstreme.', n: ['žoga: [[−∇f]]', 'vrh in dno: ∇f = 0'] },
      { g: 'V elektrotehniki je hrib potencial, žoga pa naboj. Električno polje je minus gradient potenciala. Po istem principu se učijo nevronske mreže.', n: ['[[E = −∇V]]', 'naboj se »kotali« po potencialu'] }] },
  { id: 'm3-divrot', predmet: 'Matematika III', naslov: 'Izvir ali vrtinec?', nacrt: 'Gradient, smerni odvod', r: divrot,
    viri: [["Paul's Notes: Curl and Divergence", PN('CurlDivergence')], ['YouTube: divergence and curl (3Blue1Brown)', YT('divergence and curl 3blue1brown')]],
    p: [{ g: 'Vsako polje, od vetra do magnetnega polja, lahko opišeš z dvema vprašanjema. Ali tu nekaj izvira? In ali se tu kaj vrti?', n: ['dve vprašanji', 'za [[vsako polje]]'] },
      { g: 'Prvo je divergenca. V polje postavi majhen krog. Če iz njega priteče več, kot vanj vteče, je notri izvir. Divergenca je pozitivna.', n: ['[[divergenca]]', 'iz kroga več ven kot noter'] },
      { g: 'Drugo je rotor. V tok vrzi majhno veslo. Če se začne vrteti, ima polje rotor. Tu nič ne izvira, vse samo kroži.', n: ['[[rotor]]', 'veslo se zavrti'] },
      { g: 'In zdaj najlepše. Maksvelove enačbe so točno to. Električno polje izvira iz nabojev, to je divergenca. Magnetno polje kroži okoli toka, to je rotor.', n: ['div E = ρ / ε₀', 'rot H = J'] },
      { g: 'Magnetno polje pa nima izvirov. Njegova divergenca je vedno nič. Zato magneta nikoli ne moreš prerezati tako, da bi dobil samo severni pol.', n: ['[[div B = 0]]', 'ni samotnega severnega pola'] }] },
  { id: 'm3-kompleksna', predmet: 'Matematika III', naslov: 'i ni številka, i je ukaz', nacrt: 'Kompleksna analiza', r: kompleksna,
    viri: [['YouTube: complex numbers as rotation', YT('complex numbers multiplication rotation visual')], ['Khan Academy: complex numbers', 'https://www.khanacademy.org/search?page_search_query=complex%20numbers%20polar%20form']],
    p: [{ g: 'Koliko je koren iz minus ena? V šoli rečejo: to je i, in gremo naprej. Ampak i ni čudna številka. I je ukaz. Zavrti se za devetdeset stopinj.', n: ['[[i]] ni številka.', 'i je ukaz: [[zavrti.]]'] },
      { g: 'Vzemi število ena. Pomnoži ga z i in zavrti se navzgor. Pomnoži še enkrat in prideš na minus ena. Zato je i na kvadrat minus ena. Dva četrt obrata sta pol obrata.', n: ['1 → i → −1', '[[i² = −1]]'] },
      { g: 'Vsako kompleksno število je puščica z dolžino in kotom. Ko dve pomnožiš, se dolžini zmnožita, kota pa seštejeta.', n: ['množenje:', 'dolžini [[×]], kota [[+]]'] },
      { g: 'E na i fi je puščica dolžine ena pod kotom fi. Če kot teče s časom, se puščica vrti. Njena senca na osi je navaden sinus.', n: ['[[e^(iφ)]] = vrteča puščica'] },
      { g: 'Natanko tako računamo izmenični tok. Napetost v vtičnici je puščica, ki se zavrti petdesetkrat na sekundo. Tuljava tok zasuče za devetdeset stopinj nazaj, kondenzator za devetdeset naprej. Brez ene same diferencialne enačbe.', n: ['omrežje: [[50 obratov / s]]', 'kazalci namesto enačb'] }] },
  { id: 'ds-komplement', predmet: 'Digitalne strukture', naslov: '127 + 1 = −128', nacrt: 'Številski sistemi', r: komplement,
    viri: [['Kotnik: Digitalne strukture, gradivo s predavanj (PDF)', 'http://lbk.fe.uni-lj.si/pdfs/DS-Predavanja.pdf'], ['YouTube: two\'s complement', YT("two's complement explained")]],
    p: [{ g: 'V starih igrah si imel sto sedemindvajset življenj, dobil še eno, in nenadoma minus sto osemindvajset. To ni napaka v matematiki. Tako računalnik v resnici šteje.', n: ['127 + 1 = [[−128]] ?!'] },
      { g: 'Osem bitov ima dvesto šestinpetdeset kombinacij. Ne zloži jih na premico, ampak v krog, kot števec kilometrov. Ko prideš do konca, se zavrti nazaj na začetek.', n: ['8 bitov = 256 stanj,', 'zloženih v [[krog]]'] },
      { g: 'Polovico kroga razglasimo za negativna števila. To so vsa, ki se začnejo z enico. Minus ena je tik pred ničlo. Osem enic.', n: ['prvi bit 1 → [[negativno]]', '−1 = 11111111'] },
      { g: 'Zdaj vidiš, zakaj. Sto sedemindvajset je zadnje pozitivno število. En korak naprej in si na drugi strani kroga. Temu se reče prekoračitev.', n: ['01111111 + 1 = 10000000', '[[prekoračitev]]'] },
      { g: 'In genialni del. Odštevanje je kar seštevanje. Pet minus tri je pet korakov naprej in tri nazaj po istem krogu. Procesor zato ne rabi posebnega vezja za odštevanje. Negativno število dobiš tako, da obrneš bite in prišteješ ena.', n: ['5 − 3 = 5 + (−3)', '−x = [[obrni bite, + 1]]'] }] },
  { id: 'ds-zapah', predmet: 'Digitalne strukture', naslov: 'Kako si vezje zapomni bit', nacrt: 'Zapahi in flip-flopi', r: zapah,
    viri: [['Kotnik: Digitalne strukture, gradivo s predavanj (PDF)', 'http://lbk.fe.uni-lj.si/pdfs/DS-Predavanja.pdf'], ['YouTube: Ben Eater, SR latch', YT('ben eater SR latch')]],
    p: [{ g: 'Logična vrata ne morejo ničesar pomniti. Izhod je vedno odvisen samo od tega, kar je trenutno na vhodu. Kako potem računalnik sploh kaj ve?', n: ['Kako si vezje', '[[zapomni]] en bit?'] },
      { g: 'Trik je zanka. Vzameš dvoje nor vrat in izhod vsakih pelješ nazaj na vhod drugih. Vezje zdaj gleda samo sebe.', n: ['dvoje vrat,', 'izhod speljan [[nazaj]]'] },
      { g: 'Pritisni set. Izhod ku skoči na ena. Zdaj spusti gumb. Ku ostane ena, ker ga zanka sama drži.', n: ['[[SET]] → Q = 1', 'spustiš, in [[ostane]]'] },
      { g: 'Pritisni reset in ku pade na nič. Spet ostane. To je en bit pomnilnika. Zapah.', n: ['[[RESET]] → Q = 0', '1 bit pomnilnika'] },
      { g: 'Dodaj uro, ki pove, kdaj sme zapah poslušati, in dobiš flip flop. V tvojem telefonu jih je več milijard. Vsak drži eno samo ničlo ali enico.', n: ['+ ura = [[flip-flop]]', 'v telefonu: milijarde'] }] },
  { id: 'ds-hamming', predmet: 'Digitalne strukture', naslov: 'Koda, ki sama popravi napako', nacrt: 'Številski sistemi', r: hamming,
    viri: [['YouTube: Hamming codes (3Blue1Brown)', YT('hamming codes 3blue1brown')], ['Kotnik: Digitalne strukture, gradivo s predavanj (PDF)', 'http://lbk.fe.uni-lj.si/pdfs/DS-Predavanja.pdf']],
    p: [{ g: 'Vesoljska sonda pošilja podatke čez milijarde kilometrov. Na poti motnje obračajo bite. Kako sprejemnik ugotovi, kateri bit je narobe, in ga celo sam popravi?', n: ['Kako popraviš bit,', 'če ne veš, [[kateri]] je narobe?'] },
      { g: 'Nariši tri kroge, ki se prekrivajo. V njihove preseke vpiši štiri bite podatkov.', n: ['4 biti podatkov', 'v presekih treh krogov'] },
      { g: 'V vsak krog dodaj še en kontrolni bit, tako da je število enic v krogu sodo. Zdaj pošiljaš sedem bitov namesto štirih.', n: ['+ 3 kontrolni biti:', 'v vsakem krogu [[sodo]] enic'] },
      { g: 'Med prenosom se en bit obrne. Sprejemnik preveri kroge. Dva nista več soda, tretji je v redu.', n: ['[[napaka!]]', 'dva kroga nista več soda'] },
      { g: 'Pokvarjeni bit je lahko samo tam, kjer se ta dva kroga prekrivata, tretjega pa ni. Eno samo mesto. Obrneš ga nazaj in sporočilo je popravljeno. To je Hemingova koda iz leta devetnajsto petdeset. Ista zamisel danes varuje pomnilnik v strežnikih.', n: ['kriv je bit v [[preseku]]', 'Hammingova koda (7,4)'] }] },
  { id: 'ks-entropija', predmet: 'Komunikacijski sistemi', naslov: 'Zakaj je E v Morseju samo pika', nacrt: 'Količina informacije', r: entropija,
    viri: [['YouTube: information entropy', YT('information entropy explained shannon')], ['Tomažič: Digitalne komunikacije (prosti PDF)', 'https://www.dlib.si/stream/URN:NBN:SI:DOC-2BS25AQC/a9ce097b-e84c-4bf1-b256-97e703300808/PDF']],
    p: [{ g: 'V Morsejevi abecedi je črka e ena sama pika. Črka ku pa štirje znaki. To ni naključje. Najpogostejše črke so dobile najkrajše kode.', n: ['E = ena pika', 'Q = štirje znaki. [[Zakaj?]]'] },
      { g: 'Pogoste črke kratko, redke dolgo. Tako je povprečno sporočilo najkrajše. Isto dela zip in vsaka fotografija v tvojem telefonu.', n: ['pogosto → [[kratko]]', 'redko → dolgo'] },
      { g: 'Sto let kasneje je Klod Šenon to izmeril. Informacija je presenečenje. Če ti povem, da bo jutri sonce vzšlo, nisi izvedel nič. Če ti povem, katera od milijona srečk je zadela, si izvedel ogromno.', n: ['informacija = [[presenečenje]]', 'I = −log₂ p'] },
      { g: 'Povprečno presenečenje vira se imenuje entropija. Pošten kovanec da natanko en bit na met. Goljufiv kovanec, ki skoraj vedno pade na grb, skoraj nič.', n: ['[[entropija]]', 'H = −Σ p · log₂ p'] },
      { g: 'In to je trda meja. Nobena kompresija brez izgub ne more stisniti sporočila pod njegovo entropijo. Zato že stisnjene datoteke ne moreš stisniti še enkrat.', n: ['H je [[spodnja meja]]', 'za kompresijo brez izgub'] }] },
  { id: 'ks-vzorcenje', predmet: 'Komunikacijski sistemi', naslov: 'Zakaj se kolo v filmu vrti nazaj', nacrt: 'Vzorčenje', r: vzorcenje,
    viri: [['YouTube: sampling theorem, aliasing', YT('nyquist sampling theorem aliasing explained')], ['Tomažič: Digitalne komunikacije (prosti PDF)', 'https://www.dlib.si/stream/URN:NBN:SI:DOC-2BS25AQC/a9ce097b-e84c-4bf1-b256-97e703300808/PDF']],
    p: [{ g: 'V filmih se kolesa avtomobila včasih vrtijo nazaj, čeprav avto pelje naprej. To ni prevara v tvojih očeh. Kriva je kamera.', n: ['Zakaj se kolo v filmu', 'vrti [[nazaj]]?'] },
      { g: 'Kamera ne snema neprekinjeno. Posname štiriindvajset sličic na sekundo. Vmes ne vidi ničesar.', n: ['kamera = [[vzorčenje]]', '24 sličic na sekundo'] },
      { g: 'Če se kolo med dvema sličicama zavrti skoraj za cel krog, je na naslednji sličici videti, kot da se je premaknilo malo nazaj. Možgani izberejo krajšo pot.', n: ['skoraj cel obrat naprej', '= malo [[nazaj]]'] },
      { g: 'Isto se zgodi vsakemu signalu. Če vzorčiš prepočasi, se hitra frekvenca preobleče v počasno, ki je sploh ni bilo. Temu se reče prekrivanje.', n: ['prepočasno vzorčenje →', '[[lažna]] frekvenca'] },
      { g: 'Rešitev je Najkvistovo pravilo. Vzorči več kot dvakrat hitreje od najvišje frekvence. Zato ima glasba na cedeju štiriinštirideset tisoč sto vzorcev na sekundo. Malo več kot dvakrat dvajset tisoč hercev, kolikor sliši uho.', n: ['[[fs > 2 · f_max]]'] }] },
  { id: 'ks-fourier', predmet: 'Komunikacijski sistemi', naslov: 'Vsak signal je vsota sinusov', nacrt: 'Naključni signali', r: fourier,
    viri: [['3Blue1Brown: Fourierova transformacija vizualno', 'https://www.youtube.com/watch?v=spUNpyF58BY'], ['Tomažič: Digitalne komunikacije (prosti PDF)', 'https://www.dlib.si/stream/URN:NBN:SI:DOC-2BS25AQC/a9ce097b-e84c-4bf1-b256-97e703300808/PDF']],
    p: [{ g: 'Kitara in klavir zaigrata isti ton. Ista višina, ista glasnost. Pa ju vseeno takoj ločiš. Kaj točno slišiš?', n: ['Isti ton.', 'Zakaj zvenita [[drugače]]?'] },
      { g: 'Žozef Furje je trdil nekaj, kar se je zdelo noro. Vsak periodičen signal, kakršnekoli oblike, je samo vsota navadnih sinusov.', n: ['vsak signal =', '[[vsota sinusov]]'] },
      { g: 'Poglej. En sinus. Dodam tretji harmonik, potem peti, sedmi. Iz samih okroglih valov nastaja pravokotnik z ostrimi robovi.', n: ['1 + 3 + 5 + 7 + …', '→ [[pravokotnik]]'] },
      { g: 'Recept, koliko je katerega sinusa, se imenuje spekter. Kitara in klavir imata isti osnovni ton, a drugačen recept višjih harmonikov. To je barva zvoka.', n: ['[[spekter]] = recept', 'za barvo zvoka'] },
      { g: 'Zato inženir signal vedno pogleda dvakrat. V času in v frekvenci. Tako deluje em pe tri, tako deluje vajfaj, in tako v elektroenergetiki merimo, koliko so napetost v omrežju popačili polnilci in razsmerniki.', n: ['čas ↔ frekvenca', '[[harmoniki]] v omrežju'] }] },
  { id: 'me-negotovost', predmet: 'Meritve', naslov: 'Zakaj 100 meritev ni 100× bolje', nacrt: 'Pogreški in merilna negotovost', r: negotovost,
    viri: [['YouTube: measurement uncertainty, type A and B', YT('measurement uncertainty type A type B explained')], ['YouTube: standard error of the mean', YT('standard error of the mean explained')]],
    p: [{ g: 'Meriš napetost in vsakič dobiš malo drugačno številko. Katera je prava? Nobena. Ampak vse skupaj vedo več kot vsaka posebej.', n: ['vsaka meritev je', 'malo [[drugačna]]'] },
      { g: 'Če jih zložiš na kup, nastane zvon. Širina zvona pove, koliko posamezna meritev skače. To je standardni odklon, sigma.', n: ['raztros = [[σ]]', 'standardni odklon'] },
      { g: 'Zdaj pa povprečje. Povprečje desetih meritev je veliko bolj mirno kot ena sama. Naključne napake se med seboj delno izničijo.', n: ['[[povprečje]] skače', 'veliko manj'] },
      { g: 'Ampak pazi. Negotovost povprečja pada samo s korenom števila meritev. Za desetkrat boljši rezultat rabiš stokrat več meritev. Za stokrat boljšega deset tisočkrat več.', n: ['u = σ / [[√n]]', '10× bolje = 100× več dela'] },
      { g: 'In povprečenje ne odpravi vsega. Če instrument kaže en volt preveč, bo tudi povprečje milijon meritev en volt preveč. Za to rabiš kalibracijo. To je razlika med negotovostjo tipa a in tipa be.', n: ['sistematični pogrešek [[ostane]]', 'tip A: statistika · tip B: kalibracija'] }] },
];

// Nariše celotno sliko reela (ozadje, animacija, napis, napredek).
export function narisi(c, reel, s, t, T, deli) {
  ozadje(c); c.save(); reel.r(c, s, t * 10 / deli[s], T); c.restore(); // v animacijah traja vsak prizor 10 enot
  const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, 'rgba(8,12,21,.95)'); g.addColorStop(0.72, 'rgba(8,12,21,.6)'); g.addColorStop(1, 'rgba(8,12,21,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 560);
  napis(c, reel.p[s].n, ramp(t, 0.1, 0.6));
  const n = reel.p.length, sir = (W - 120 - (n - 1) * 12) / n;
  for (let i = 0; i < n; i++) { okv(c, 60 + i * (sir + 12), 150, sir, 8, 4, 'rgba(255,255,255,.16)'); const k = i < s ? 1 : i === s ? cl(t / deli[i]) : 0; if (k > 0) okv(c, 60 + i * (sir + 12), 150, sir * k, 8, 4, A); }
}
