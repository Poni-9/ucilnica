// MAT III · Uvedba novih spremenljivk v dvojni integral, Jacobijeva determinanta. Metafora: pica, razrezana s krogi in žarki.
// Koščki imajo enak dr in enak dφ, a zunanji so večji: ploščina = r·dr·dφ. »Gumijasta« pica se odvije v pravokotnik (ravnina r, φ),
// kjer so vsi koščki enaki; preslikava nazaj jih raztegne za |J|. Vse številke (loki, ploščine, |J|, integral) so izračunane v kodi.
import { THREE, RUM, BEL, MOD, ZEL, RDE, VIJ, SIV, PI, TAU, F, cl, ramp, ease, lerp, rnd } from '../studio.js';

// ---------- matematika ----------
export const RP = 2.5, NK = 5, NZ = 12, DR = RP / NK, DF = TAU / NZ;      // polmer pice, število kolobarjev in žarkov
// »odvijanje«: o = 1 je pica (polarne koordinate), o → 0 je pravokotnik [0, R] × [0, 2π] v ravnini (r, φ). Vmes je pahljača s polmerom r + K.
export function slika(r, fi, o) { const K = (1 - o) / o, ro = r + K, ps = (fi - PI) * o; return [ro * Math.cos(ps) - K - RP / 2 * (1 - o), ro * Math.sin(ps)]; }
export function jacobi(r, fi, o, h = 1e-4) {                               // J = ∂(a,b)/∂(r,φ), izračunan številsko s središčnimi razlikami
  const a1 = slika(r + h, fi, o), a0 = slika(r - h, fi, o), b1 = slika(r, fi + h, o), b0 = slika(r, fi - h, o);
  const xr = (a1[0] - a0[0]) / (2 * h), yr = (a1[1] - a0[1]) / (2 * h), xf = (b1[0] - b0[0]) / (2 * h), yf = (b1[1] - b0[1]) / (2 * h); return xr * yf - xf * yr; }
export const plKoscka = (i) => (i + 0.5) * DR * DR * DF;                    // natančno: ½((r+dr)² − r²)·dφ = r_sredina · dr · dφ
export const VSOTA = (() => { let v = 0; for (let i = 0; i < NK; i++) v += NZ * plKoscka(i); return v; })();
export const PRIMER_F = PI * (1 - Math.exp(-RP * RP));                      // π(1 − e^(−R²))
export const PRIMER_N = (() => { let v = 0; const n = 2000; for (let i = 0; i < n; i++) { const r = (i + 0.5) / n * RP; v += Math.exp(-r * r) * r * (RP / n) * TAU; } return v; })();   // vsota po drobnih koščkih e^(−r²)·r·dr·dφ

// ---------- svet ----------
const M = 0.42, Y0 = 1.6, YP = Y0 + 0.03, NRV = 30, NFV = 144, TX = 1024, IZB = [4, 6], HZV = 0.78;   // izbrana celica: zunanji kolobar, žarek 6 (spredaj)
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const st = (x, n = 2) => x.toFixed(n).replace('.', ',').replace('-', '−');
const sv = (r, fi, o, dy = 0) => { const [a, b] = slika(r, fi, o); return v3(M * b, YP + dy, M * a); };
let pica, geo, baza, plat, g2, tex, zvon, pR, pF, R, podpis = '';

const odv = (k) => { const { s, u } = k; return s === 3 ? 1 - 0.975 * (ramp(u, 0.14, 0.4) - ramp(u, 0.62, 0.88)) : 1; };   // delež zvitosti o
const rezi = (k) => (k.s > 0 ? [1, 1] : [ramp(k.u, 0.08, 0.42), ramp(k.u, 0.4, 0.78)]);
const korakS1 = (k) => (k.s !== 1 ? -1 : Math.min(NK - 1, Math.floor(cl((k.u - 0.12) / 0.76) * NK)));
const sesteto = (k) => (k.s < 2 ? 0 : k.s === 2 ? Math.floor(cl((k.u - 0.2) / 0.62) * NK * NZ + 1e-9) : NK * NZ);
const pusc = (k) => (k.s < 3 ? 0 : k.s === 3 ? ramp(k.u, 0.02, 0.1) : k.s === 4 ? 1 : k.s === 5 ? 1 - ramp(k.u, 0, 0.08) : 0);
const zv = (k) => (k.s === 5 ? ramp(k.u, 0.06, 0.3) : k.s === 6 ? 1 - ramp(k.u, 0, 0.12) : 0);

function narisiBazo() {
  baza = document.createElement('canvas'); baza.width = baza.height = TX; const g = baza.getContext('2d'), c = TX / 2, q = c / RP;
  g.fillStyle = '#c98a45'; g.fillRect(0, 0, TX, TX);
  const kr = (r, b) => { g.fillStyle = b; g.beginPath(); g.arc(c, c, r * q, 0, 7); g.fill(); };
  kr(RP, '#d9a25a'); for (let i = 0; i < 90; i++) { const a = rnd() * TAU, r = (2.3 + rnd() * 0.18) * q; g.fillStyle = `rgba(120,70,25,${0.12 + rnd() * 0.2})`; g.beginPath(); g.arc(c + r * Math.cos(a), c + r * Math.sin(a), 6 + rnd() * 14, 0, 7); g.fill(); }
  kr(2.2, '#b9351f'); kr(2.12, '#f0c860');
  for (let i = 0; i < 260; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 2.08 * q; g.fillStyle = rnd() < 0.5 ? `rgba(255,236,160,${0.25 + rnd() * 0.3})` : `rgba(214,140,50,${0.12 + rnd() * 0.2})`; g.beginPath(); g.arc(c + r * Math.cos(a), c + r * Math.sin(a), 10 + rnd() * 26, 0, 7); g.fill(); }
  for (let i = 0; i < 26; i++) { const a = i * 2.39996 + 0.4, r = Math.sqrt((i + 0.6) / 26) * 1.95 * q, x = c + r * Math.cos(a), y = c + r * Math.sin(a); g.fillStyle = '#a3261b'; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.fillStyle = '#c4392a'; g.beginPath(); g.arc(x - 3, y - 3, 24, 0, 7); g.fill(); g.fillStyle = 'rgba(255,190,150,.5)'; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(x + (rnd() - 0.5) * 28, y + (rnd() - 0.5) * 28, 3.5, 0, 7); g.fill(); } }
  for (let i = 0; i < 14; i++) { const a = i * 2.39996 * 1.7 + 1, r = Math.sqrt((i + 0.8) / 14) * 1.9 * q; g.save(); g.translate(c + r * Math.cos(a), c + r * Math.sin(a)); g.rotate(rnd() * 7); g.fillStyle = '#3f8f3a'; g.beginPath(); g.ellipse(0, 0, 22, 11, 0, 0, 7); g.fill(); g.strokeStyle = '#2c6b2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, 0); g.lineTo(20, 0); g.stroke(); g.restore(); }
}
// kos kolobarja v teksturi (kot je v platnu obrnjen, ker y kaže navzdol)
function kos(g, r0, r1, f0, f1) { const c = TX / 2, q = c / RP; g.beginPath(); g.arc(c, c, r1 * q, -f0, -f1, true); g.arc(c, c, Math.max(r0 * q, 0.01), -f1, -f0, false); g.closePath(); }
const rob = (g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(); };
function narisiPico(k) {
  const { s, u } = k, [pz, pk] = rezi(k), k1 = korakS1(k), ns = sesteto(k), utrip = s === 6 ? Math.round(8 * (0.5 + 0.5 * Math.sin(k.t * 5))) : 0, hook = s === 0 ? Math.round(20 * ramp(u, 0.8, 0.9)) : 0, tint = s === 4 ? Math.round(20 * ramp(u, 0.05, 0.25)) : s === 5 ? Math.round(20 * (1 - ramp(u, 0, 0.1))) : 0;
  const izb = s >= 3 && s <= 5 ? 1 : 0, p = [s, pz.toFixed(3), pk.toFixed(3), k1, ns, utrip, hook, tint, izb].join('|'); if (p === podpis) return; podpis = p;
  const g = g2, c = TX / 2, q = c / RP; g.globalAlpha = 1; g.drawImage(baza, 0, 0);
  if (tint) for (let i = 0; i < NK; i++) { kos(g, i * DR, (i + 1) * DR, 0, TAU - 1e-4); g.fillStyle = `rgba(255,197,48,${(tint / 20) * 0.75 * (i + 0.5) / NK})`; g.fill(); }
  if (hook) { g.globalAlpha = hook / 20; kos(g, 0 * DR, 1 * DR, IZB[1] * DF, (IZB[1] + 1) * DF); g.fillStyle = 'rgba(77,155,255,.9)'; g.fill(); rob(g); kos(g, 4 * DR, 5 * DR, IZB[1] * DF, (IZB[1] + 1) * DF); g.fillStyle = 'rgba(255,170,20,.92)'; g.fill(); rob(g); g.globalAlpha = 1; }
  for (let i = 0; i <= k1; i++) { kos(g, i * DR, (i + 1) * DR, IZB[1] * DF, (IZB[1] + 1) * DF); g.fillStyle = i === k1 ? 'rgba(255,170,20,.92)' : 'rgba(255,197,48,.35)'; g.fill(); if (i === k1) rob(g); }
  if (s === 2) for (let n = 0; n < ns; n++) { const i = Math.floor(n / NZ), j = (n + IZB[1]) % NZ; kos(g, i * DR, (i + 1) * DR, j * DF, (j + 1) * DF); g.fillStyle = n === ns - 1 && ns < NK * NZ ? 'rgba(255,255,255,.85)' : 'rgba(255,197,48,.55)'; g.fill(); }
  if (izb) { kos(g, IZB[0] * DR, (IZB[0] + 1) * DR, IZB[1] * DF, (IZB[1] + 1) * DF); g.fillStyle = 'rgba(255,170,20,.92)'; g.fill(); rob(g); }
  // rezi: žarki rastejo od središča, krogi se zarišejo naokrog
  g.lineCap = 'round'; for (const [bar, deb] of [['rgba(70,25,10,.95)', 9], ['rgba(255,240,200,.55)', 2.5]]) { g.strokeStyle = bar; g.lineWidth = deb;
    if (pz > 0) for (let j = 0; j < NZ; j++) { const f = j * DF, r1 = Math.min(DR, RP * pz) * q, kd = deb / 2 / (DR * q); g.fillStyle = bar; g.beginPath(); g.moveTo(c, c); g.lineTo(c + r1 * Math.cos(f - kd), c - r1 * Math.sin(f - kd)); g.lineTo(c + r1 * Math.cos(f + kd), c - r1 * Math.sin(f + kd)); g.closePath(); g.fill();
      if (RP * pz > DR) { g.beginPath(); g.moveTo(c + DR * q * Math.cos(f), c - DR * q * Math.sin(f)); g.lineTo(c + RP * q * pz * Math.cos(f), c - RP * q * pz * Math.sin(f)); g.stroke(); } }
    if (pk > 0) for (let i = 1; i < NK; i++) { g.beginPath(); g.arc(c, c, i * DR * q, -PI, -PI - TAU * pk, true); g.stroke(); } }
  if (s === 6) { const a = ramp(u, 0.1, 0.2); g.globalAlpha = a; g.strokeStyle = RDE; g.lineWidth = 10; g.beginPath(); g.arc(c, c, 26 + utrip * 2.5, 0, 7); g.stroke(); g.fillStyle = RDE; g.beginPath(); g.arc(c, c, 13, 0, 7); g.fill(); g.globalAlpha = 1; }
  tex.needsUpdate = true;
}
function oblikuj(o) {
  if (R.o === o) return; R.o = o; const p = geo.attributes.position; let n = 0;
  for (let i = 0; i <= NRV; i++) for (let j = 0; j <= NFV; j++) { const r = i / NRV * RP, fi = j / NFV * TAU, w = sv(r, fi, o, 0.035 * ramp(r, 2.12, 2.34) - 0.02 * ramp(r, 2.4, 2.5)); p.setXYZ(n++, w.x, w.y, w.z); }
  p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
}

export default {
  znacka: 'UČILNICA · MAT III · 06', ozadje: '#10151f', tla: '#252d3a', sonce: 2.5, okolje: 0.5,
  naslovi: [['OD KOD', 'TISTI r?'], ['KOŠČEK', 'dr  ×  r · dφ'], ['PLOŠČINA KOŠČKA', 'r · dr · dφ'], ['PICA IZ GUME', 'ODVIJ JO'], ['NOVE SPREMENLJIVKE', '|J| = FAKTOR RAZTEGA'], ['PRIMER', 'KROG S POLMEROM R'], ['NA IZPITU', 'POVEJ']],
  kamera: () => ({ R: 8.6, h: 9.57, cilj: 1.17, a0: -0.42, hitrost: 0.011 }),
  zgradi(S) {
    // vrtljiv pladenj: podstavek, os, lesena plošča
    S.dodaj(new THREE.CylinderGeometry(0.55, 0.8, Y0 - 0.16, 40), S.temno, 0, (Y0 - 0.16) / 2, 0);
    S.dodaj(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 40), S.snov('#8d949f', { metalness: 0.7, roughness: 0.35 }), 0, Y0 - 0.12, 0);
    S.dodaj(new THREE.CylinderGeometry(1.6, 1.6, 0.08, 80), S.les, 0, Y0 - 0.04, 0);
    // pica: mreža (r, φ) z gibljivimi oglišči, tekstura je narisana v kodi in se sproti dopolnjuje (rezi, označeni koščki)
    narisiBazo(); plat = document.createElement('canvas'); plat.width = plat.height = TX; g2 = plat.getContext('2d'); g2.drawImage(baza, 0, 0);
    tex = new THREE.CanvasTexture(plat); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    geo = new THREE.BufferGeometry(); const uv = [], ind = [], N = (NRV + 1) * (NFV + 1);
    for (let i = 0; i <= NRV; i++) for (let j = 0; j <= NFV; j++) { const r = i / NRV, fi = j / NFV * TAU; uv.push(0.5 + 0.5 * r * Math.cos(fi), 0.5 + 0.5 * r * Math.sin(fi)); }
    for (let i = 0; i < NRV; i++) for (let j = 0; j < NFV; j++) { const a = i * (NFV + 1) + j, b = a + NFV + 1; ind.push(a, a + 1, b, b, a + 1, b + 1); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind);
    pica = S.dodaj(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide })); pica.frustumCulled = false;
    // zvon z = e^(−r²) nad pico (za primer): vrtenina, raste iz ploskve pice
    const prof = []; for (let i = 0; i <= 60; i++) { const r = i / 60 * RP; prof.push(new THREE.Vector2(M * r, HZV * Math.exp(-r * r))); }
    zvon = S.dodaj(new THREE.LatheGeometry(prof, 72), new THREE.MeshPhysicalMaterial({ color: MOD, transparent: true, opacity: 0.6, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false, emissive: MOD, emissiveIntensity: 0.25 }), 0, YP + 0.045, 0);
    pR = S.puscica(ZEL, 0.019); pF = S.puscica(VIJ, 0.019);
  },
  ponastavi() { R = { o: -1 }; podpis = ''; },
  postavi(S, k) {
    const o = odv(k); oblikuj(o); narisiPico(k);
    const z = zv(k); zvon.visible = z > 0.005; zvon.scale.y = Math.max(0.005, z);
    // puščici ob izbrani celici: stranici »paralelograma« ∂/∂r · dr in ∂/∂φ · dφ
    const q = pusc(k), r0 = IZB[0] * DR, f0 = IZB[1] * DF, A = sv(r0, f0, o, 0.07), B = sv(r0 + DR, f0, o, 0.07), C = sv(r0, f0 + DF, o, 0.07);
    pR.postavi(A, A.clone().lerp(B, q)); pF.postavi(A, A.clone().lerp(C, q)); if (q < 0.01) pR.visible = pF.visible = false;
  },
  napisi(S, k) {
    const { s, u } = k, c = S.c, o = odv(k);
    const na = (v) => { const q = v.clone().project(S.kam); return [(q.x + 1) * 540, (1 - q.y) * 960]; };
    const oznaka = (bes, v, dx, dy, barva, a = 1, vel = 42) => S.al(a, () => { const [x, y] = na(v); c.font = `900 ${vel}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,10,16,.92)'; c.lineWidth = 10; c.strokeText(bes, x + dx, y + dy); c.fillStyle = barva; c.fillText(bes, x + dx, y + dy); });
    // vrstica iz kosov: [besedilo, barva, 'n' nadpis | 'p' podpis | 'i1'/'i2' integral]
    const vrsta = (deli, y, v, x0 = 540) => { const sir = (d) => { if (d[2] === 'i1' || d[2] === 'i2') return v * (d[2] === 'i2' ? 0.95 : 0.7); c.font = `800 ${d[2] ? v * 0.6 : v}px ${F}`; return c.measureText(d[0]).width + (d[2] ? 3 : 0); };
      let x = x0 - deli.reduce((a, d) => a + sir(d), 0) / 2; for (const d of deli) { const w = sir(d); if (d[2] === 'i1' || d[2] === 'i2') S.integral(x + w / 2, y, v * 1.45, d[2] === 'i2' ? 2 : 1, d[1]); else S.txt(d[0], x, d[2] === 'n' ? y - v * 0.36 : d[2] === 'p' ? y + v * 0.4 : y, d[2] ? v * 0.6 : v, d[1], 'left', 800); x += w; } };
    if (s === 0) { S.al(ramp(u, 0.84, 0.92), () => { S.okv(330, 1232, 420, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); S.txt('enak dr, enak dφ', 540, 1276, 34, SIV, 'center', 700); S.txt('?', 540, 1348, 96, RUM, 'center', 900); }); }
    if (s === 1) { const i = korakS1(k), a = ramp(u, 0.12, 0.2), rm = (Math.max(i, 0) + 0.5) * DR, fm = (IZB[1] + 0.5) * DF;
      S.stevec(300, 'širina dr', st(DR), BEL, a); S.stevec(780, `lok r · dφ  (r = ${st(rm)})`, st(rm * DF), RUM, a);
      if (i >= 0) { oznaka('dr', sv(rm, IZB[1] * DF, 1, 0.05), -52, 6, BEL, a, 40); oznaka('r · dφ', sv((i + 1) * DR, fm, 1, 0.05), 0, 44, RUM, a, 40); } }
    if (s === 2) { const n = sesteto(k); let vs = 0; for (let m = 0; m < n; m++) vs += plKoscka(Math.floor(m / NZ));
      S.stevec(300, `vsota ${n} koščkov`, st(vs), RUM, ramp(u, 0.1, 0.18)); S.stevec(780, 'π · R²   (R = 2,5)', st(PI * RP * RP), ZEL, ramp(u, 0.84, 0.92)); }
    if (s === 3) { const rm = (IZB[0] + 0.5) * DR, J = Math.abs(jacobi(rm, (IZB[1] + 0.5) * DF, o)), a = ramp(u, 0.08, 0.16);
      S.stevec(300, '|J| izbrane celice', st(J), RUM, a); S.stevec(780, 'ploščina  |J| · dr · dφ', st(J * DR * DF), BEL, a);
      const b = (1 - ramp(o, 0.05, 0.3)) * ramp(u, 0.3, 0.4); oznaka('r', sv(RP / 2, 0, o, 0.05), -40, -10, ZEL, b, 46); oznaka('φ', sv(RP, 1.2 * PI, o, 0.05), 0, 46, VIJ, b, 46); }
    if (s === 4) { const a = ramp(u, 0.1, 0.2); S.kartica(1130, 300, a); S.al(a, () => {
        vrsta([['', BEL, 'i2'], ['D', BEL, 'p'], [' f(x, y) dx dy  =', BEL]], 1186, 50);
        vrsta([['', MOD, 'i2'], ['Δ', MOD, 'p'], [' f(x(u,v), y(u,v)) ', MOD], ['|J(u,v)|', RUM], [' du dv', MOD]], 1256, 50);
        S.al(ramp(u, 0.5, 0.58), () => vrsta([['J(u, v) = ', BEL], ['x', BEL], ['u', BEL, 'p'], [' y', BEL], ['v', BEL, 'p'], [' − x', BEL], ['v', BEL, 'p'], [' y', BEL], ['u', BEL, 'p']], 1326, 46));
        S.al(ramp(u, 0.76, 0.84), () => S.txt('polarne:  x = r cos φ,  y = r sin φ,  J = r', 540, 1392, 36, RUM, 'center', 800)); }); }
    if (s === 5) { const a = ramp(u, 0.04, 0.12); S.kartica(1130, 300, a);
      S.al(a, () => vrsta([['', BEL, 'i2'], ['D', BEL, 'p'], [' e', BEL], ['−x²−y²', BEL, 'n'], [' dx dy', BEL]], 1186, 50));
      S.al(ramp(u, 0.42, 0.5), () => vrsta([['=  ', BEL], ['', MOD, 'i1'], ['0', MOD, 'p'], ['2π', MOD, 'n'], [' dφ ', MOD], ['', MOD, 'i1'], ['0', MOD, 'p'], ['R', MOD, 'n'], [' e', MOD], ['−r²', MOD, 'n'], [' · ', BEL], ['r', RUM], [' dr', MOD]], 1256, 50));
      S.al(ramp(u, 0.74, 0.82), () => vrsta([['=  π (1 − e', ZEL], ['−R²', ZEL, 'n'], [')', ZEL]], 1326, 50));
      S.al(ramp(u, 0.86, 0.93), () => S.txt(`R = 2,5:  ${st(PRIMER_F, 4)}   (vsota koščkov: ${st(PRIMER_N, 4)})`, 540, 1392, 36, SIV, 'center', 700)); }
    if (s === 6) { S.kljukice([['preslikava bijektivna skoraj povsod', 0.14], ['x(u,v), y(u,v) zvezno odvedljivi', 0.38], ['J vzameš z absolutno vrednostjo: |J|', 0.64], ['r = 0: J = 0, a le v točki s ploščino 0', 0.84]], u, 1140);
      oznaka('J = 0', sv(0, 0, 1, 0.05), 0, -50, RDE, ramp(u, 0.14, 0.24), 40); }
  },
};
