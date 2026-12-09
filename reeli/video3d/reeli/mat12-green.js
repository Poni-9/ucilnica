// MAT III · Greenova formula. Metafora: planimeter na zemljevidu – konica obkroži obalo jezera, števec sešteva ½∮(x dy − y dx).
// Zamisel: jezero razdeliš na celice, obhodi po notranjih robovih se paroma izničijo, ostane samo obala.
// Vse številke so izračunane v kodi: krivuljni integral sproti med vožnjo konice, vsota celic s štetjem na drobni mreži.
import { THREE, RUM, BEL, MOD, ZEL, RDE, SIV, PI, TAU, F, cl, ramp, ease, lerp } from '../studio.js';

// ---------- matematika (enote zemljevida: km) ----------
export const RA = 2.0, RAZT = 1.25;
export const rObala = (t) => RA * (1 + 0.16 * Math.cos(2 * t + 0.6) + 0.10 * Math.cos(3 * t - 1.0) + 0.05 * Math.sin(5 * t));
export const vJezeru = (x, y) => Math.hypot(x / RAZT, y) < rObala(Math.atan2(y, x / RAZT));
export const EA = 3, EB = 2;                                        // polosi elipse
export function poLoku(f, N = 1440) {                               // sklenjena krivulja f(t), t ∈ [0, 2π) → N točk, enakomernih po dolžini loka
  const G = 8000, p = [], s = [0]; for (let i = 0; i <= G; i++) p.push(f(i / G * TAU)); for (let i = 1; i <= G; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = s[G], out = []; let j = 0; for (let i = 0; i < N; i++) { const c = i / N * L; while (s[j + 1] < c) j++; const q = (c - s[j]) / (s[j + 1] - s[j]); out.push([lerp(p[j][0], p[j + 1][0], q), lerp(p[j][1], p[j + 1][1], q)]); } out.L = L; return out;
}
export const OBALA = poLoku((t) => [RAZT * rObala(t) * Math.cos(t), rObala(t) * Math.sin(t)]);
export const ELIPSA = poLoku((t) => [EA * Math.cos(t), EB * Math.sin(t)]);
export const tocka = (P, q) => { const N = P.length, a = ((q % 1) + 1) % 1 * N, i = Math.floor(a) % N, j = (i + 1) % N, k = a - Math.floor(a); return [lerp(P[i][0], P[j][0], k), lerp(P[i][1], P[j][1], k)]; };
// celice: kvadratna mreža s stranico HC; ploščina dela celice v jezeru s štetjem 12 × 12 drobnih kvadratkov
export const HC = 0.75;
export const CELICE = (() => { const c = [], n = 12; for (let i = -6; i < 6; i++) for (let j = -5; j < 5; j++) { let st = 0; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (vJezeru((i + (a + 0.5) / n) * HC, (j + (b + 0.5) / n) * HC)) st++; if (st) c.push({ i, j, pl: st / (n * n) * HC * HC }); } c.sort((p, q) => p.i - q.i || q.j - p.j); return c; })();
export const VSOTA_CELIC = CELICE.reduce((a, c) => a + c.pl, 0);

// ---------- svet ----------
const M = 0.3, Y0 = 1.6, PW = 2.3, PH = 1.9, DEB = 0.006, C2 = [0.03, 0.025];   // merilo, višina mize, list papirja, zamik spodnjega lista
const POL = [0.3, 1.3], LR = 1.15;                                               // pol planimetra (svet x, z) in dolžina obeh ročic
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const st = (x, n = 1) => x.toFixed(n).replace('.', ',').replace('-', '−');
const svet1 = ([x, y]) => [M * x, -M * y], svet2 = ([x, y]) => [C2[0] + M * x, C2[1] - M * y];
const Q0 = 0.93;                                                                 // kje na obali konica začne (blizu sprednjega roba, da se dobro vidi)
let list1, list2, rezi, pusc, sledi = {}, plan = {}, R, REZ = [], PARI = [], NS = 44, o3;

function papir(S, narisi) {
  const CW = 1024, CH = Math.round(1024 * PH / PW), k = document.createElement('canvas'); k.width = CW; k.height = CH; const g = k.getContext('2d'), px = (x) => (x * M / PW + 0.5) * CW, py = (y) => (0.5 - y * M / PH) * CH;
  g.fillStyle = '#efe7d0'; g.fillRect(0, 0, CW, CH); g.strokeStyle = 'rgba(70,90,110,.16)'; g.lineWidth = 2; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(px(i), 0); g.lineTo(px(i), CH); g.stroke(); g.beginPath(); g.moveTo(0, py(i)); g.lineTo(CW, py(i)); g.stroke(); }
  g.strokeStyle = '#8a7a55'; g.lineWidth = 8; g.strokeRect(14, 14, CW - 28, CH - 28);
  narisi(g, px, py, CW / PW * M);
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const rob = S.snov('#e6dcc0', { roughness: 0.9 }), vrh = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(PW, DEB, PH), [rob, rob, vrh, rob, rob, rob]); m.castShadow = m.receiveShadow = true; return m;
}
const pot = (g, P, px, py, mer = 1) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(px(x * mer), py(y * mer)) : g.moveTo(px(x * mer), py(y * mer)))); g.closePath(); };
const voda = (g, P, px, py) => { for (const [m, a] of [[1.2, 0.2], [1.1, 0.34]]) { pot(g, P, px, py, m); g.strokeStyle = `rgba(120,150,90,${a})`; g.lineWidth = 3; g.stroke(); } pot(g, P, px, py); const gr = g.createLinearGradient(0, py(3), 0, py(-3)); gr.addColorStop(0, '#5aa9e6'); gr.addColorStop(1, '#2f7fc4'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#1d5488'; g.lineWidth = 7; g.stroke(); };
const cev = (P, sv, barva, obrni, deb = 0.013) => { const tt = (obrni ? [...P].reverse() : P).filter((_, i) => i % 6 === 0).map((p) => { const [x, z] = sv(p); return v3(x, DEB / 2 + 0.012, z); }); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tt, true), 720, deb, 6, true), new THREE.MeshBasicMaterial({ color: barva, toneMapped: false })); m.geometry.setDrawRange(0, 0); m.del = (q) => m.geometry.setDrawRange(0, Math.floor(cl(q) * 720) * 36); return m; };

// potek konice: delež obhoda za vsak prehod
const qJez = (k) => (k.s < 1 ? 0 : k.s === 1 ? ramp(k.u, 0.1, 0.9) : 1), qEl = (k) => (k.s < 5 ? 0 : k.s === 5 ? ramp(k.u, 0.33, 0.93) : 1), qNaz = (k) => (k.s < 6 ? 0 : ramp(k.u, 0.1, 0.92));
const dvig = (k) => (k.s === 5 ? ramp(k.u, 0, 0.05) * (1 - ramp(k.u, 0.26, 0.31)) : 0);
function konica(k) {   // položaj konice v svetu (x, z) in v enotah zemljevida
  if (k.s < 5) { const p = tocka(OBALA, Q0 + qJez(k)); return { p, w: svet1(p) }; }
  if (k.s === 5 && k.u < 0.31) { const a = svet1(tocka(OBALA, Q0)), b = svet2(tocka(ELIPSA, 0)), q = ramp(k.u, 0.06, 0.25); return { p: null, w: [lerp(a[0], b[0], q), lerp(a[1], b[1], q)] }; }
  const p = tocka(ELIPSA, qEl(k) - qNaz(k)); return { p, w: svet2(p) };
}
const komolec = (w) => { const dx = w[0] - POL[0], dz = w[1] - POL[1], d = Math.min(Math.hypot(dx, dz), 2 * LR - 1e-4), a = Math.atan2(dz, dx) + Math.acos(d / (2 * LR)); return [POL[0] + LR * Math.cos(a), POL[1] + LR * Math.sin(a)]; };

export default {
  znacka: 'UČILNICA · MAT III · 12', ozadje: '#10151f', tla: '#252d3a', sonce: 2.5, okolje: 0.5,
  naslovi: [['PLOŠČINA', 'SAMO Z ROBA?'], ['PLANIMETER', 'OBKROŽI OBALO'], ['ZAKAJ DELUJE?', 'MAJHNE CELICE'], ['NOTRANJI ROBOVI', 'SE IZNIČIJO'], ['GREENOVA FORMULA', null], ['PRIMER: ELIPSA', 'a = 3, b = 2'], ['NA IZPITU', 'POGOJI IN SMER']],
  kamera: () => ({ R: 8.6, h: 9.57, cilj: 1.17, a0: -0.42, hitrost: 0.011 }),
  zgradi(S) {
    o3 = new THREE.Object3D();
    // miza
    S.dodaj(new THREE.CylinderGeometry(0.55, 0.8, Y0 - 0.08, 40), S.temno, 0, (Y0 - 0.08) / 2, 0);
    S.dodaj(new THREE.CylinderGeometry(1.57, 1.57, 0.08, 80), S.les, 0, Y0 - 0.04, 0);
    // spodnji list: elipsa; zgornji list: jezero
    list2 = new THREE.Group(); list2.position.set(C2[0], Y0 + DEB / 2, C2[1]); S.sc.add(list2);
    list2.add(papir(S, (g, px, py) => { voda(g, ELIPSA, px, py); g.setLineDash([14, 12]); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(px(0), py(0)); g.lineTo(px(EA), py(0)); g.moveTo(px(0), py(0)); g.lineTo(px(0), py(EB)); g.stroke(); g.setLineDash([]);
      g.font = `800 58px ${F}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('a = 3', px(1.5), py(-0.42)); g.fillText('b = 2', px(-0.72), py(1)); }));
    sledi.el = cev(ELIPSA, ([x, y]) => [M * x, -M * y], RUM); sledi.naz = cev(ELIPSA, ([x, y]) => [M * x, -M * y], RDE, true, 0.017); list2.add(sledi.el, sledi.naz);
    list1 = new THREE.Group(); S.sc.add(list1);
    list1.add(papir(S, (g, px, py) => { voda(g, OBALA, px, py); g.font = `italic 700 40px ${F}`; g.fillStyle = 'rgba(255,255,255,.55)'; g.textAlign = 'center'; g.fillText('J E Z E R O', px(-0.2), py(-0.1)); g.fillStyle = '#6b5d3c'; g.font = `800 34px ${F}`; g.fillRect(px(-3.4), py(-2.72), px(1) - px(0), 7); g.fillText('1 km', px(-2.9), py(-2.5)); }));
    sledi.jez = cev(OBALA, ([x, y]) => [M * x, -M * y], RUM); list1.add(sledi.jez);
    // rezi (črte mreže znotraj jezera) in pari puščic na notranjih robovih
    const odseki = (f) => { const o = [], n = 400; let z = null; for (let a = 0; a <= n; a++) { const t = -4.5 + 9 * a / n, not = f(t); if (not && z === null) z = t; if (!not && z !== null) { o.push([z, t]); z = null; } } return o; };
    for (let i = -6; i <= 6; i++) { const c = i * HC; for (const [a, b] of odseki((t) => vJezeru(c, t))) REZ.push({ x0: c, y0: b, x1: c, y1: a, red: c }); for (const [a, b] of odseki((t) => vJezeru(t, c))) REZ.push({ x0: a, y0: c, x1: b, y1: c, red: a }); }
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) for (const nav of [0, 1]) {   // odsek mreže od (i, j) v smeri x (nav = 0) ali y (nav = 1)
      const tt = []; for (let a = 0; a <= 20; a++) { const q = a / 20, x = (i + (nav ? 0 : q)) * HC, y = (j + (nav ? q : 0)) * HC; if (vJezeru(x, y)) tt.push(q); }
      if (tt.length < 9) continue; const q0 = tt[0], q1 = tt[tt.length - 1], qm = (q0 + q1) / 2; PARI.push({ x: (i + (nav ? 0 : qm)) * HC, y: (j + (nav ? qm : 0)) * HC, nav, dol: (q1 - q0) * HC }); }
    rezi = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.003, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false }), REZ.length); rezi.frustumCulled = false; list1.add(rezi);
    const ob = new THREE.Shape(); [[-0.5, -0.11], [0.08, -0.11], [0.08, -0.3], [0.5, 0], [0.08, 0.3], [0.08, 0.11], [-0.5, 0.11]].forEach(([x, y], i) => (i ? ob.lineTo(x, y) : ob.moveTo(x, y)));
    const gp = new THREE.ShapeGeometry(ob); gp.rotateX(-PI / 2);
    pusc = new THREE.InstancedMesh(gp, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, side: THREE.DoubleSide }), PARI.length * 2 + NS); pusc.frustumCulled = false; list1.add(pusc);
    // planimeter: pol (utež), polna ročica, vodilna ročica z merilnim kolescem, konica
    const kov = S.snov('#aeb6c2', { metalness: 0.85, roughness: 0.3 }), crn = S.snov('#2a2f3a', { metalness: 0.5, roughness: 0.4 });
    S.dodaj(new THREE.CylinderGeometry(0.1, 0.11, 0.09, 32), crn, POL[0], Y0 + 0.045, POL[1]); S.dodaj(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 16), kov, POL[0], Y0 + 0.12, POL[1]);
    plan.r1 = S.dodaj(new THREE.BoxGeometry(1, 0.02, 0.04), kov); plan.r2 = S.dodaj(new THREE.BoxGeometry(1, 0.02, 0.04), kov);
    plan.zgib = S.dodaj(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 20), crn);
    plan.kol = new THREE.Group(); S.sc.add(plan.kol); plan.vrt = new THREE.Group(); plan.kol.add(plan.vrt);
    const tk = document.createElement('canvas'); tk.width = 128; tk.height = 16; { const g = tk.getContext('2d'); g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 128, 16); g.fillStyle = '#20242c'; for (let i = 0; i < 16; i++) g.fillRect(i * 8, 0, 3, 16); }
    const tx = new THREE.CanvasTexture(tk); tx.colorSpace = THREE.SRGBColorSpace; const kol = S.dodaj(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 32), [new THREE.MeshStandardMaterial({ map: tx, roughness: 0.4 }), S.snov('#f4f4f4'), S.snov('#f4f4f4')], 0, 0, 0, plan.vrt); kol.rotation.z = PI / 2;
    plan.kon = new THREE.Group(); S.sc.add(plan.kon);
    const igla = S.dodaj(new THREE.ConeGeometry(0.022, 0.13, 16), kov, 0, 0.065, 0, plan.kon); igla.rotation.x = PI;
    S.dodaj(new THREE.SphereGeometry(0.05, 24, 16), S.sveti(RUM, 1.3), 0, 0.17, 0, plan.kon);
  },
  ponastavi() {
    const w = svet1(tocka(OBALA, Q0)), h = komolec(w);
    R = { a1: 0, a2: 0, a3: 0, w, h, p: null, kol: [h[0], h[1]], vrt: 0, pot: 0, faza: 0, l1: { x: 0, y: Y0 + DEB * 1.5, kot: 0, vx: 0, vy: 0, nacin: 0 } }; return R;
  },
  korak(S, dt, k) {
    // konica: v drobnih korakih po krivulji; števec sešteva ½(x dy − y dx)
    const k1 = { ...k, t: k.t + dt, u: cl((k.t + dt) / k.d) }, NP = 8, kateri = k.s === 1 ? 'a1' : k.s === 5 ? 'a2' : k.s === 6 ? 'a3' : null;
    for (let i = 1; i <= NP; i++) { const kk = { ...k, u: lerp(k.u, k1.u, i / NP) }, n = konica(kk);
      if (kateri && n.p && R.p) R[kateri] += 0.5 * (R.p[0] * (n.p[1] - R.p[1]) - R.p[1] * (n.p[0] - R.p[0]));
      // merilno kolesce: kotali se samo prečno na vodilno ročico (to je princip pravega planimetra)
      const h = komolec(n.w), sx = n.w[0] - h[0], sz = n.w[1] - h[1], kx = h[0] + 0.16 * sx / LR, kz = h[1] + 0.16 * sz / LR, zasuk = ((kx - R.kol[0]) * -sz + (kz - R.kol[1]) * sx) / LR;
      R.vrt += zasuk / 0.06; if (kateri === 'a1') R.pot += zasuk; R.kol = [kx, kz]; R.p = n.p; R.w = n.w; R.h = h; }
    if (k.s >= 4) R.faza += dt * 0.035 * (k.s === 4 ? ramp(k.u, 0, 0.12) : 1);
    // zgornji list v 6. prizoru zdrsne z mize in pade na tla
    const l = R.l1; if (k.s === 5 && k.u > 0.04 && l.nacin === 0) l.nacin = 1;
    if (l.nacin === 1) { l.vx = Math.max(-2.3, l.vx - 5 * dt); l.x += l.vx * dt; if (l.x < -1.7) l.nacin = 2; }
    else if (l.nacin === 2) { l.vy -= 9.8 * dt; l.y += l.vy * dt; l.x += l.vx * dt; l.kot = Math.min(1.0, l.kot + 2.4 * dt); if (l.y - PW / 2 * Math.sin(l.kot) < 0.012) l.nacin = 3; }
    else if (l.nacin === 3) { l.kot = Math.max(0, l.kot - 3.5 * dt); l.vx *= 0.8; l.x += l.vx * dt; l.y = 0.012 + PW / 2 * Math.sin(l.kot); if (l.kot === 0) l.nacin = 4; }
  },
  postavi(S, k) {
    const { s, u } = k;
    list1.position.set(R.l1.x, R.l1.y, 0); list1.rotation.z = R.l1.kot;
    sledi.jez.del(qJez(k)); sledi.el.del(qEl(k)); sledi.naz.del(qNaz(k));
    // rezi rastejo od leve proti desni
    const yr = DEB / 2 + 0.004, kr = s < 2 ? 0 : s === 2 ? 1 : 1;
    REZ.forEach((r, i) => { const q = s < 2 ? 0 : s === 2 ? ramp(u, 0.14 + 0.25 * (r.red + 4) / 8, 0.26 + 0.25 * (r.red + 4) / 8) : 1, dx = (r.x1 - r.x0) * q, dy = (r.y1 - r.y0) * q, L = Math.hypot(dx, dy) * M;
      o3.position.set(M * (r.x0 + dx / 2), yr, -M * (r.y0 + dy / 2)); o3.rotation.set(0, Math.abs(dx) > Math.abs(dy) ? 0 : PI / 2, 0); o3.scale.set(Math.max(L, 1e-4), 1, L > 1e-3 ? 0.011 : 1e-4); o3.updateMatrix(); rezi.setMatrixAt(i, o3.matrix); }); rezi.instanceMatrix.needsUpdate = true;
    rezi.material.opacity = s >= 4 ? 0.3 : 0.75; rezi.visible = s >= 2 && kr > 0;
    // puščice: par na vsakem notranjem robu (vsaka celica svoj obhod v pozitivni smeri) + veriga ob obali
    const cB = new THREE.Color('#eef6ff'), cZ = new THREE.Color(ZEL), cR = new THREE.Color(RDE), cRum = new THREE.Color(RUM), cc = new THREE.Color(), yp = DEB / 2 + 0.008;
    PARI.forEach((p, i) => { const zam = (p.x + 4) / 8, vel = s < 2 ? 0 : s === 2 ? ramp(u, 0.36 + 0.34 * zam, 0.44 + 0.34 * zam) : s === 3 ? 1 - ramp(u, 0.6 + 0.2 * zam, 0.72 + 0.2 * zam) : 0, barv = s === 3 ? ramp(u, 0.18, 0.3) : 0, skup = s === 3 ? ramp(u, 0.5 + 0.2 * zam, 0.7 + 0.2 * zam) : 0, od = 0.14 * HC * (1 - skup);
      for (const zn of [1, -1]) { const x = p.x + (p.nav ? -zn * od : 0), y = p.y + (p.nav ? 0 : zn * od), kot = p.nav ? (zn > 0 ? PI / 2 : -PI / 2) : (zn > 0 ? 0 : PI), dl = Math.max(1e-4, 0.62 * p.dol * M * vel);
        o3.position.set(M * x, yp, -M * y); o3.rotation.set(0, kot, 0); o3.scale.set(dl, 1, Math.min(dl, 0.1) * 1.05); o3.updateMatrix(); const n = 2 * i + (zn > 0 ? 0 : 1); pusc.setMatrixAt(n, o3.matrix); pusc.setColorAt(n, cc.lerpColors(cB, zn > 0 ? cZ : cR, barv)); } });
    for (let i = 0; i < NS; i++) { const q = i / NS + R.faza, a = tocka(OBALA, q - 0.004), b = tocka(OBALA, q + 0.004), kot = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(kot), ny = Math.cos(kot), zam = ((i / NS + Q0 * 0) % 1), vel = s < 2 ? 0 : s === 2 ? ramp(u, 0.4 + 0.4 * zam, 0.48 + 0.4 * zam) : 1, dl = Math.max(1e-4, 0.105 * vel);
      o3.position.set(M * (a[0] + b[0]) / 2 + M * 0.13 * nx, yp, -M * ((a[1] + b[1]) / 2 + 0.13 * ny)); o3.rotation.set(0, kot, 0); o3.scale.set(dl, 1, dl * 0.9); o3.updateMatrix(); const n = 2 * PARI.length + i; pusc.setMatrixAt(n, o3.matrix); pusc.setColorAt(n, cc.lerpColors(cB, cRum, s < 3 ? 0 : s === 3 ? ramp(u, 0.78, 0.9) : 1)); }
    pusc.instanceMatrix.needsUpdate = true; pusc.instanceColor.needsUpdate = true; pusc.visible = s >= 2;
    // planimeter
    const ya = Y0 + 0.13, dv = 0.07 * dvig(k), [hx, hz] = R.h, [wx, wz] = R.w;
    const roc = (m, a, b, y) => { m.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); m.scale.x = Math.hypot(b[0] - a[0], b[1] - a[1]); };
    roc(plan.r1, POL, R.h, ya + 0.022); roc(plan.r2, R.h, R.w, ya); plan.zgib.position.set(hx, ya + 0.01, hz);
    plan.kol.position.set(R.kol[0], Y0 + DEB * 2 + 0.06, R.kol[1]); plan.kol.rotation.y = -Math.atan2(wz - hz, wx - hx); plan.vrt.rotation.x = R.vrt;
    plan.kon.position.set(wx, Y0 + DEB * 2 + dv, wz);
  },
  napisi(S, k) {
    const { s, u } = k, c = S.c;
    const na = (v) => { const q = v.clone().project(S.kam); return [(q.x + 1) * 540, (1 - q.y) * 960]; };
    const oznaka = (bes, v, dx, dy, barva, a = 1, vel = 44) => S.al(a, () => { const [x, y] = na(v); c.font = `900 ${vel}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,10,16,.92)'; c.lineWidth = 10; c.strokeText(bes, x + dx, y + dy); c.fillStyle = barva; c.fillText(bes, x + dx, y + dy); });
    const vpr = (ime, a) => S.al(a, () => { S.okv(330, 1232, 420, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); S.txt(ime, 540, 1276, 34, SIV, 'center', 700); S.txt('?', 540, 1348, 96, RUM, 'center', 900); });
    const kr = (x, y, v, b, ime) => { S.integral(x, y, v * 1.5, 1, b, true); if (ime) S.txt(ime, x + v * 0.36, y + v * 0.86, v * 0.42, b, 'center', 700); };
    if (s === 0) vpr('ploščina jezera', ramp(u, 0.4, 0.52));
    if (s === 1) { S.stevec(300, 'prevožena obala', Math.round(qJez(k) * 100) + ' %', BEL); S.al(ramp(u, 0.1, 0.2), () => { const x = 780, y = 1232; S.okv(x - 215, y, 430, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); kr(x - 142, y + 44, 30, SIV); S.txt('½', x - 172, y + 44, 30, SIV, 'center', 700); S.txt('(x dy − y dx)', x + 22, y + 44, 30, SIV, 'center', 700); S.txt(st(R.a1), x, y + 116, 84, RUM, 'center', 900); }); }
    if (s === 2 || s === 3) { const n = s === 3 ? CELICE.length : Math.floor(CELICE.length * ramp(u, 0.42, 0.92) + 1e-9); let vs = 0; for (let i = 0; i < n; i++) vs += CELICE[i].pl;
      S.stevec(300, 'z obale  [km²]', st(R.a1), RUM); S.stevec(780, `vsota ${n} celic  [km²]`, st(vs), BEL, s === 2 ? ramp(u, 0.34, 0.42) : 1); }
    if (s === 3) S.al(ramp(u, 0.3, 0.38) * (1 - ramp(u, 0.9, 0.97)), () => { S.okv(330, 1096, 420, 110, 34, 'rgba(8,11,18,.9)'); S.txt('+1', 420, 1152, 64, ZEL, 'center', 900); S.txt('−1', 540, 1152, 64, RDE, 'center', 900); S.txt('= 0', 670, 1152, 64, BEL, 'center', 900); });
    if (s === 4) { const a = ramp(u, 0.12, 0.22); S.kartica(1150, 270, a); S.al(a, () => { const y = 1258, v = 51; let x = 128; kr(x, y, v, RUM, 'C'); x += v * 0.7; x += S.txt('(f dx + g dy)', x, y, v, RUM, 'left', 800) + 22; x += S.txt('=', x, y, v, BEL, 'left', 800) + 50; S.integral(x, y, v * 1.5, 2, MOD); S.txt('D', x + v * 0.4, y + v * 0.86, v * 0.42, MOD, 'center', 700); x += v * 0.75;
        x += S.txt('(g', x, y, v, MOD, 'left', 800); x += S.txt('x', x + 2, y + 20, v * 0.6, MOD, 'left', 800) + 14; x += S.txt('− f', x, y, v, MOD, 'left', 800); x += S.txt('y', x + 2, y + 20, v * 0.6, MOD, 'left', 800) + 4; S.txt(') dx dy', x, y, v, MOD, 'left', 800);
        S.txt('obhod po robu C', 300, 1376, 32, RUM, 'center', 700); S.txt('vsota po območju D', 770, 1376, 32, MOD, 'center', 700); }); }
    if (s === 5) { const a = ramp(u, 0.03, 0.1) * (1 - ramp(u, 0.36, 0.42)); S.kartica(1150, 250, a); S.al(a, () => { S.txt('f = −y/2,   g = x/2', 540, 1226, 60, RUM, 'center', 800); S.al(ramp(u, 0.2, 0.26), () => { let x = 228; const y = 1322, v = 60; x += S.txt('g', x, y, v, MOD, 'left', 800); x += S.txt('x', x + 2, y + 22, 36, MOD, 'left', 800) + 14; x += S.txt('− f', x, y, v, MOD, 'left', 800); x += S.txt('y', x + 2, y + 22, 36, MOD, 'left', 800) + 14; S.txt('= ½ + ½ = 1', x, y, v, MOD, 'left', 800); }); });
      const b = ramp(u, 0.42, 0.48); S.al(b, () => { const x = 300, y = 1232; S.okv(x - 215, y, 430, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); kr(x - 142, y + 44, 30, SIV); S.txt('½', x - 172, y + 44, 30, SIV, 'center', 700); S.txt('(x dy − y dx)', x + 22, y + 44, 30, SIV, 'center', 700); S.txt(st(R.a2, 2), x, y + 116, 84, RUM, 'center', 900); });
      S.stevec(780, 'π · a · b = π · 3 · 2', st(PI * EA * EB, 2), ZEL, ramp(u, 0.86, 0.93)); }
    if (s === 6) { S.kljukice([['D zaprto in omejeno območje', 0.16], ['rob C sklenjen, odsekoma gladek', 0.34], ['f, g zvezno parcialno odvedljivi', 0.54], ['smer: območje D je na levi', 0.8]], u, 1140);
      oznaka(st(R.a3, 2), v3(R.w[0], Y0 + 0.2, R.w[1]), 0, -64, RDE, ramp(u, 0.12, 0.2)); }
  },
};
