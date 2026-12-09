// Interaktivne animacije za reele. Vsaka: { naslov, navodilo, drsnik:{min,max,korak,zac,oznaka}, anim, risi(c, W, H, v, t) -> besedilo }
const A = '#ffb020', B = '#6ea8ff', C = '#3ecf8e', R = '#ff6b6b', M = '#93a1b8', G = '#28344a';

function osi(c, W, H, y0 = H / 2) {
  c.strokeStyle = G; c.lineWidth = 1;
  c.beginPath(); c.moveTo(0, y0); c.lineTo(W, y0); c.stroke();
}
function graf(c, W, f, barva, n = 240, crt) {
  c.strokeStyle = barva; c.lineWidth = 2.5; c.setLineDash(crt || []);
  c.beginPath();
  for (let i = 0; i <= n; i++) { const x = (i / n) * W; const y = f(i / n); i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke(); c.setLineDash([]);
}
function pika(c, x, y, barva, r = 6) { c.fillStyle = barva; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function puscica(c, x0, y0, x1, y1, barva, w = 3) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  c.strokeStyle = c.fillStyle = barva; c.lineWidth = w;
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - 10 * Math.cos(a - 0.4), y1 - 10 * Math.sin(a - 0.4));
  c.lineTo(x1 - 10 * Math.cos(a + 0.4), y1 - 10 * Math.sin(a + 0.4)); c.fill();
}
function napis(c, s, x, y, barva = M, v = 13) { c.fillStyle = barva; c.font = v + 'px system-ui,sans-serif'; c.fillText(s, x, y); }
const f2 = (x) => x.toFixed(2).replace('.', ',');

export const SIMS = {
  krivulja: {
    naslov: 'Krivulja in tangenta', navodilo: 'Premikaj t: puščica je odvod r′(t). Kjer je dolga, se točka giblje hitro.',
    drsnik: { min: 0, max: 6.28, korak: 0.01, zac: 0.8, oznaka: 't' },
    risi(c, W, H, t) {
      const sx = W * 0.38, sy = H * 0.38, cx = W / 2, cy = H / 2;
      const r = (u) => [cx + sx * Math.cos(u), cy - sy * Math.sin(2 * u)];
      c.strokeStyle = B; c.lineWidth = 2.5; c.beginPath();
      for (let i = 0; i <= 200; i++) { const [x, y] = r(i / 200 * 6.2832); i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
      const [x, y] = r(t), dx = -Math.sin(t), dy = 2 * Math.cos(2 * t);
      puscica(c, x, y, x + dx * sx * 0.45, y - dy * sy * 0.45, A);
      pika(c, x, y, '#fff', 5);
      return `r(t) = (cos t, sin 2t)   |r′(t)| = ${f2(Math.hypot(dx, dy))}`;
    },
  },
  entropija: {
    naslov: 'Entropija kovanca', navodilo: 'Nastavi verjetnost grba. Kdaj en met nosi največ informacije?',
    drsnik: { min: 0.01, max: 0.99, korak: 0.01, zac: 0.5, oznaka: 'p' },
    risi(c, W, H, p) {
      const h = (q) => (q <= 0 || q >= 1 ? 0 : -q * Math.log2(q) - (1 - q) * Math.log2(1 - q));
      const y = (v) => H - 24 - v * (H - 48);
      osi(c, W, H, H - 24);
      graf(c, W, (u) => y(h(u)), B);
      pika(c, p * W, y(h(p)), A, 7);
      napis(c, '1 bit', 4, y(1) - 4);
      return `H(p) = ${f2(h(p))} bita` + (Math.abs(p - 0.5) < 0.02 ? '  ← največ' : '');
    },
  },
  fourier: {
    naslov: 'Pravokotni signal iz sinusov', navodilo: 'Dodajaj harmonike. Pravokotnik je vsota lihih sinusov: 1., 3., 5. …',
    drsnik: { min: 1, max: 25, korak: 1, zac: 1, oznaka: 'št. harmonikov' },
    risi(c, W, H, n) {
      const h1 = H * 0.62, y0 = h1 / 2 + 6, a = h1 * 0.36;
      osi(c, W, H, y0);
      graf(c, W, (u) => y0 - a * (Math.sin(4 * Math.PI * u) >= 0 ? 1 : -1), G, 400);
      graf(c, W, (u) => { let s = 0; for (let k = 0; k < n; k++) { const m = 2 * k + 1; s += Math.sin(m * 4 * Math.PI * u) / m; } return y0 - a * s * 4 / Math.PI; }, A, 400);
      const bw = W / 26;
      for (let k = 0; k < 25; k++) { const m = 2 * k + 1; c.fillStyle = k < n ? B : G; const bh = (H * 0.28) / m; c.fillRect(k * bw + 4, H - 4 - bh, bw - 4, bh); }
      return `harmoniki: 1 … ${2 * n - 1}  (amplituda ∝ 1/n)`;
    },
  },
  vzorcenje: {
    naslov: 'Vzorčenje in prekrivanje', navodilo: 'Signal ima 5 Hz. Znižaj frekvenco vzorčenja pod 10 Hz in poglej, kaj »vidi« naprava.',
    drsnik: { min: 3, max: 30, korak: 0.5, zac: 30, oznaka: 'fs [Hz]' },
    risi(c, W, H, fs) {
      const f = 5, y0 = H / 2, a = H * 0.36, T = 1;
      osi(c, W, H);
      graf(c, W, (u) => y0 - a * Math.sin(2 * Math.PI * f * u * T), B, 400);
      let fa = Math.abs(f - Math.round(f / fs) * fs);
      const ok = fs > 2 * f;
      if (!ok) { const predznak = (f - Math.round(f / fs) * fs) >= 0 ? 1 : -1; graf(c, W, (u) => y0 - a * predznak * Math.sin(2 * Math.PI * fa * u * T), R, 400, [6, 5]); }
      for (let k = 0; k / fs <= T; k++) { const tt = k / fs; pika(c, (tt / T) * W, y0 - a * Math.sin(2 * Math.PI * f * tt), A, 4.5); }
      return ok ? `fs = ${fs} Hz > 2·5 Hz  ✓ signal je ohranjen` : `fs = ${fs} Hz ≤ 10 Hz  ✗ vidiš lažnih ${f2(fa)} Hz`;
    },
  },
  fazor: {
    naslov: 'Napetost, tok in fazni kot', navodilo: 'Spreminjaj φ. Pri φ = 0 je vsa moč delovna, pri ±90° je vsa jalova.',
    drsnik: { min: -90, max: 90, korak: 1, zac: 37, oznaka: 'φ [°]' }, anim: true,
    risi(c, W, H, fi, t) {
      const r = fi * Math.PI / 180, y0 = H / 2, a = H * 0.34, w = t * 2;
      osi(c, W, H);
      graf(c, W, (u) => y0 - a * Math.sin(4 * Math.PI * u - w), B);
      graf(c, W, (u) => y0 - a * 0.8 * Math.sin(4 * Math.PI * u - w - r), A);
      napis(c, 'u(t)', 6, 16, B); napis(c, 'i(t)', 44, 16, A);
      return `P = ${f2(Math.cos(r))} S    Q = ${f2(Math.sin(r))} S    cos φ = ${f2(Math.cos(r))}` + (fi > 0 ? '  (ind.)' : fi < 0 ? '  (kap.)' : '');
    },
  },
  trifazni: {
    naslov: 'Tri faze in vrtilno polje', navodilo: 'Tri navitja, zamaknjena za 120°. Bela puščica je skupno polje. Oslabi fazo C in poglej, kaj se zgodi s krogom.',
    drsnik: { min: 0, max: 1, korak: 0.05, zac: 1, oznaka: 'amplituda faze C' }, anim: true,
    risi(c, W, H, ac, t) {
      const cx = W / 2, cy = H / 2, R0 = Math.min(W, H) * 0.3, w = t * 1.6;
      c.strokeStyle = G; c.beginPath(); c.arc(cx, cy, R0, 0, 7); c.stroke();
      const amp = [1, 1, ac], barve = [R, C, B]; let rx = 0, ry = 0;
      // sled skupnega polja
      c.strokeStyle = '#3a4a66'; c.setLineDash([3, 4]); c.beginPath();
      for (let k = 0; k <= 60; k++) { const ww = k / 60 * 6.2832; let x = 0, y = 0; for (let j = 0; j < 3; j++) { const os = j * 2.0944, i = amp[j] * Math.cos(ww - os); x += i * Math.cos(os); y += i * Math.sin(os); } const px = cx + x * R0 / 1.5, py = cy - y * R0 / 1.5; k ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke(); c.setLineDash([]);
      for (let j = 0; j < 3; j++) {
        const os = j * 2.0944, i = amp[j] * Math.cos(w - os);
        puscica(c, cx, cy, cx + i * R0 * 0.66 * Math.cos(os), cy - i * R0 * 0.66 * Math.sin(os), barve[j], 2.5);
        rx += i * Math.cos(os); ry += i * Math.sin(os);
      }
      puscica(c, cx, cy, cx + rx * R0 / 1.5, cy - ry * R0 / 1.5, '#fff', 3.5);
      return ac > 0.97 ? 'Simetrično: polje konstantne velikosti se vrti → miren navor' : 'Nesimetrično: polje utripa (elipsa) → tresljaji in dodatne izgube';
    },
  },
  pdelta: {
    naslov: 'Generator na omrežju: P–δ', navodilo: 'Povečuj kolesni kot δ. Kaj se zgodi po 90°?',
    drsnik: { min: 0, max: 180, korak: 1, zac: 30, oznaka: 'δ [°]' },
    risi(c, W, H, d) {
      const y = (v) => H - 26 - v * (H - 56);
      osi(c, W, H, H - 26);
      graf(c, W, (u) => y(Math.sin(u * Math.PI)), B);
      c.strokeStyle = G; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(W / 2, 10); c.lineTo(W / 2, H - 26); c.stroke(); c.setLineDash([]);
      const p = Math.sin(d * Math.PI / 180);
      pika(c, (d / 180) * W, y(p), d <= 90 ? A : R, 7);
      napis(c, '90°', W / 2 + 4, H - 8); napis(c, 'P_max = E·U/X', 6, 20);
      return `P = ${f2(p)} · P_max   ` + (d < 90 ? '✓ stabilno' : d === 90 ? 'meja stabilnosti' : '✗ izpad iz sinhronizma');
    },
  },
  izgube: {
    naslov: 'Zakaj visoka napetost', navodilo: 'Prenašamo 100 MW po vodu s 5 Ω. Spreminjaj napetost in glej izgube.',
    drsnik: { min: 20, max: 400, korak: 5, zac: 20, oznaka: 'U [kV]' },
    risi(c, W, H, U) {
      const P = 100, Rv = 5, I = P * 1e6 / (Math.sqrt(3) * U * 1e3), izg = 3 * I * I * Rv / 1e6, pr = Math.min(100, izg / P * 100);
      const bw = W - 40;
      napis(c, 'Preneseno', 20, 40); c.fillStyle = G; c.fillRect(20, 50, bw, 34); c.fillStyle = C; c.fillRect(20, 50, bw * (1 - pr / 100), 34);
      napis(c, 'Izgube v vodu', 20, 130); c.fillStyle = G; c.fillRect(20, 140, bw, 34); c.fillStyle = R; c.fillRect(20, 140, bw * pr / 100, 34);
      napis(c, `I = ${Math.round(I)} A`, 20, 210, '#e8edf5', 16);
      return `Izgube: ${izg >= 100 ? '≥ 100' : f2(izg)} MW (${pr >= 100 ? '100' : f2(pr)} %)  — padajo s kvadratom napetosti`;
    },
  },
  meritorder: {
    naslov: 'Kako nastane cena elektrike', navodilo: 'Spreminjaj porabo. Ceno določi zadnja elektrarna, ki jo še rabimo.',
    drsnik: { min: 100, max: 2900, korak: 50, zac: 1200, oznaka: 'poraba [MW]' },
    risi(c, W, H, D) {
      const el = [['sonce', 400, 0, A], ['hidro', 600, 8, B], ['jedrska', 700, 12, '#c58bff'], ['premog', 700, 75, M], ['plin', 600, 120, R]];
      const tot = 3000, y = (v) => H - 30 - (v / 130) * (H - 60); let x = 0, cena = 0, zadnja = '';
      for (const [ime, p, mc, b] of el) {
        const x0 = (x / tot) * W, w = (p / tot) * W;
        c.fillStyle = b; c.globalAlpha = x < D ? 1 : 0.25; c.fillRect(x0, y(mc), w - 2, H - 30 - y(mc) + 3); c.globalAlpha = 1;
        napis(c, ime, x0 + 2, H - 10, M, 11);
        if (D > x) { cena = mc; zadnja = ime; }
        x += p;
      }
      const xd = (D / tot) * W; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(xd, 8); c.lineTo(xd, H - 28); c.stroke();
      return `Cena: ${cena} €/MWh  (določa jo: ${zadnja})`;
    },
  },
};

// izbira animacije glede na naslov enote
const PRAVILA = [
  ['Krivulje v prostoru', 'krivulja'], ['Številski sistemi', 'biti'], ['Količina informacije', 'entropija'],
  ['Naključni signali', 'fourier'], ['Vzorčenje', 'vzorcenje'], ['Kazalci in moč', 'fazor'], ['Fourierova transformacija', 'fourier'],
  ['Trifazni sistemi', 'trifazni'], ['Vrtilno magnetno polje', 'trifazni'], ['Sinhronski generator na togem', 'pdelta'],
  ['Transformator: idealni', 'izgube'], ['Prenos, distribucija', 'izgube'], ['Trg z električno', 'meritorder'],
  ['Stabilnost', 'pdelta'], ['AD in DA', 'vzorcenje'], ['Kompenzacija jalove', 'fazor'], ['Cene in čezmejni', 'meritorder'],
  ['Zakaj je frekvenca', 'pdelta'], ['Cena elektrike', 'meritorder'], ['Padec napetosti', 'izgube'],
];
export const simZa = (naslov) => (PRAVILA.find(([p]) => naslov.startsWith(p)) || [])[1];

// ---------- montaža v kartico ----------
export function montiraj(el, id) {
  if (id === 'biti') return montirajBite(el);
  const s = SIMS[id]; if (!s) return () => {};
  el.innerHTML = `<div class="sim-n">${s.naslov}</div><canvas></canvas><div class="sim-b"></div>
    <label class="sim-d"><span>${s.drsnik.oznaka}</span><input type="range" min="${s.drsnik.min}" max="${s.drsnik.max}" step="${s.drsnik.korak}" value="${s.drsnik.zac}"></label>
    <p class="sim-o">${s.navodilo}</p>`;
  const cv = el.querySelector('canvas'), inp = el.querySelector('input'), out = el.querySelector('.sim-b');
  const c = cv.getContext('2d'); let W = 0, H = 0, raf = 0, viden = false;
  const meri = () => { const d = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
  const korak = (ms) => {
    if (!W) meri();
    c.clearRect(0, 0, W, H);
    out.textContent = s.risi(c, W, H, parseFloat(inp.value), (ms || 0) / 1000);
    if (s.anim && viden) raf = requestAnimationFrame(korak);
  };
  inp.addEventListener('input', () => { if (!s.anim || !viden) korak(performance.now()); });
  const io = new IntersectionObserver((e) => { viden = e[0].isIntersecting; cancelAnimationFrame(raf); if (viden) { meri(); korak(performance.now()); } }, { threshold: 0.3 });
  io.observe(cv);
  return () => { io.disconnect(); cancelAnimationFrame(raf); };
}

function montirajBite(el) {
  let b = [0, 0, 0, 0, 0, 1, 0, 1];
  el.innerHTML = `<div class="sim-n">8 bitov: nepredznačeno in dvojiški komplement</div><div class="biti"></div><div class="sim-b"></div>
    <p class="sim-o">Tapkaj bite. Kaj naredi skrajno levi bit? Poskusi zapisati −5.</p>`;
  const vr = el.querySelector('.biti'), out = el.querySelector('.sim-b');
  const narisi = () => {
    vr.innerHTML = '';
    b.forEach((x, i) => { const k = document.createElement('button'); k.textContent = x; k.className = x ? 'on' : ''; k.onclick = () => { b[i] ^= 1; narisi(); }; vr.append(k); });
    const u = parseInt(b.join(''), 2), s = u > 127 ? u - 256 : u;
    out.textContent = `nepredznačeno: ${u}    dvojiški komplement: ${s}    hex: 0x${u.toString(16).toUpperCase().padStart(2, '0')}` + (s === -5 ? '  ✓' : '');
  };
  narisi();
  return () => {};
}
