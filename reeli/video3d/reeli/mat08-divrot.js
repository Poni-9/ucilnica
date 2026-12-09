// MAT III · Divergenca in rotor. Metafora: plitev okrogel bazen na podstavku, po gladini plavajo plovci.
// Vodno kolo v sredini meri rotor (vrti se s kotno hitrostjo ½·rot_z, izračunano iz polja), obroč šteje plovce (divergenca).
// Voda kroži: zbiralnik na tleh → črpalka → cev → bazen → čez rob nazaj v zbiralnik (nič ne nastane iz nič).
// Koordinate: matematični (x, y, z) = (x, −z, y) v prizoru. Tri polja (w = uteži, ki se zvezno prelivajo):
//   strižni tok v = (y, 0, 0), y merjen od bližnjega roba: div = 0, rot = (0, 0, −1)
//   vrtinec     v = (−y, x, 0) (bazen se vrti kot gramofon): div = 0, rot = (0, 0, 2)
//   izvir       v = q·(x, y, 0)/(r² + a²) (cev v sredini): div > 0, rot = 0
import { THREE, RUM, BEL, MOD, ZEL, SIV, PI, TAU, cl, ramp, rnd } from '../studio.js';
const WY = 2.2, RB = 1.25, RK = 0.34, RO = 0.66, XL = -(RB + 0.05), FI = 62 * PI / 180, Q = 0.35, A2 = 0.0625, YP = WY + 0.035;
const fmt = (x, n = 1) => x.toFixed(n).replace('.', ',').replace('-', '−');
const cilji = (s) => (s <= 1 || s === 6 ? [1, 0, 0] : s === 2 || s === 5 ? [0, 1, 0] : s === 3 ? [0, 0, 1] : [0, 1, 1]);
let bazen, kolo, obroc, obrocMat, plovci, bliski, crpQ, crpS, hitP, rotP, R;
const polje = (x, z) => { const [wS, wV, wQ] = R.w, c = wQ * Q / (x * x + z * z + A2); return [wS * (RB - z) + wV * z + c * x, -wV * x + c * z]; };
function fizika(S, dt, s, stej) {
  const c = cilji(s), a = 1 - Math.exp(-dt / 0.45); for (let i = 0; i < 3; i++) R.w[i] += (c[i] - R.w[i]) * a;
  const [wS, wV, wQ] = R.w;
  R.kotB += wV * dt;                                              // bazen se vrti s kotno hitrostjo 1 → togo vrtenje vode
  R.om += (wV - 0.5 * wS - R.om) * (1 - Math.exp(-dt / 0.3));      // kolo: ½ · rot_z = ½ · (2·wV − 1·wS), z nekaj vztrajnosti
  R.kotK += R.om * dt; R.obrati += Math.abs(R.om) * dt / TAU;
  R.zS += 22 * wS * dt; while (R.zS >= 1) { R.zS -= 1; const d = plovci.prost(); if (!d) break; let Y; do { Y = (rnd() * 2 - 1) * RB * Math.sin(FI); } while (rnd() > (Y + RB) / (2 * RB)); d.ziv = true; d.faza = 0; d.z0 = -Y; d.p.set(XL, 0.3, 0); d.st = 0; d.vel = 1; }
  R.zQ += 9 * wQ * dt; while (R.zQ >= 1) { R.zQ -= 1; const d = plovci.prost(); if (!d) break; d.ziv = true; d.faza = 1; d.p.set(0, 0.5, 0); d.st = 0; d.vel = 1; }
  let n = 0; const up = new THREE.Vector3(0, 1, 0);
  for (const d of plovci.D) { if (!d.ziv) continue; d.st += dt;
    if (d.faza === 0) { d.p.y += 2.4 * dt; if (d.p.y >= WY + 0.12) { d.faza = 2; d.cak = Math.abs(Math.asin(d.z0 / RB)) * RB / 2.4; d.vel = 0; } }          // po stranski cevi navzgor
    else if (d.faza === 2) { d.cak -= dt; if (d.cak <= 0) { d.faza = 3; d.st = 0; d.p.set(-Math.sqrt(RB * RB - d.z0 * d.z0) + 0.05, YP, d.z0); } }            // skrit v dovodnem loku
    else if (d.faza === 1) { d.p.y += 1.6 * dt; if (d.p.y >= WY - 0.25) { const f = rnd() * TAU; d.faza = 3; d.st = 0; d.p.set(0.09 * Math.cos(f), YP, 0.09 * Math.sin(f)); } }   // po srednji cevi navzgor
    else if (d.faza === 3) { n++; const r0 = Math.hypot(d.p.x, d.p.z), [ax, az] = polje(d.p.x, d.p.z), [mx, mz] = polje(d.p.x + ax * dt / 2, d.p.z + az * dt / 2); d.p.x += mx * dt; d.p.z += mz * dt; const [vx, vz] = polje(d.p.x, d.p.z), r1 = Math.hypot(d.p.x, d.p.z); d.vel = cl(d.st * 7);
      if (stej && (r0 - RO) * (r1 - RO) < 0) { if (r1 > r0) { R.ven++; bliski.sprozi(d.p, up, RUM, 0.7); } else { R.noter++; bliski.sprozi(d.p, up, MOD, 0.7); } }
      if (r1 > RB - 0.03) { const vr = (vx * d.p.x + vz * d.p.z) / r1; if (vr > 0.04) { d.faza = 4; d.v.set(d.p.x / r1 * 0.42, 0.25, d.p.z / r1 * 0.42); } else { d.p.x *= (RB - 0.03) / r1; d.p.z *= (RB - 0.03) / r1; } } }
    else { d.v.y -= 9.8 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < 0.2) { d.ziv = false; bliski.sprozi(new THREE.Vector3(d.p.x, 0.2, d.p.z), up, '#8fc4ff', 0.8); } }   // čez rob: prosti pad v zbiralnik
  }
  R.vBazenu = n; bliski.korak(dt);
}
export default {
  znacka: 'UČILNICA · MAT III · 08', ozadje: '#0f1520', tla: '#232b38', sonce: 2.4, okolje: 0.5,
  naslovi: [['TEČE NARAVNOST,', 'PA SE VRTI?'], ['ENA STRAN', 'TEČE HITREJE'], ['VRTINEC', 'rot v ≠ 0'], ['IZVIR', 'div v > 0'], ['DIVERGENCA', 'IN ROTOR'], ['PRIMER', 'v = (−y, x, 0)'], ['NA IZPITU', 'DVE DEJSTVI']],
  kamera: () => ({ R: 9.4, h: 9.3, cilj: 1.72, a0: -0.2, hitrost: 0.007 }),
  zgradi(S) {
    const kovina = S.snov('#8d949f', { metalness: 0.7, roughness: 0.35 }), voda = (op) => new THREE.MeshPhysicalMaterial({ color: '#2a86e8', transparent: true, opacity: op, roughness: 0.08, envMapIntensity: 1.4 });
    // zbiralnik na tleh
    S.dodaj(new THREE.CylinderGeometry(1.82, 1.9, 0.2, 72), S.temno, 0, 0.1, 0);
    S.dodaj(new THREE.CylinderGeometry(1.74, 1.74, 0.02, 72), new THREE.MeshPhysicalMaterial({ color: '#14365f', roughness: 0.4, envMapIntensity: 0.8 }), 0, 0.2, 0);
    // srednja črpalka + steklena cev (izvir) + ležaj gramofona
    crpQ = S.sveti(MOD, 0.2); S.dodaj(new THREE.CylinderGeometry(0.3, 0.34, 0.42, 32), S.temno, 0, 0.3, 0); S.dodaj(new THREE.CylinderGeometry(0.31, 0.31, 0.05, 32), crpQ, 0, 0.42, 0);
    S.dodaj(new THREE.CylinderGeometry(0.11, 0.11, 1.5, 24), S.steklo('#bfe0ff', 0.28), 0, 1.2, 0);
    S.dodaj(new THREE.CylinderGeometry(0.34, 0.26, 0.16, 32), S.temno, 0, WY - 0.38, 0);
    // bazen (vrtljiv okoli navpične osi)
    bazen = new THREE.Group(); S.sc.add(bazen); const bel = S.snov('#e9eef6', { roughness: 0.35 });
    S.dodaj(new THREE.CylinderGeometry(RB + 0.07, 0.95, 0.32, 72, 1, true), new THREE.MeshStandardMaterial({ color: '#e9eef6', roughness: 0.35, side: THREE.DoubleSide }), 0, WY - 0.14, 0, bazen);
    S.dodaj(new THREE.CylinderGeometry(0.95, 0.95, 0.03, 72), bel, 0, WY - 0.3, 0, bazen);
    S.dodaj(new THREE.TorusGeometry(RB + 0.05, 0.035, 12, 96), S.les, 0, WY + 0.02, 0, bazen).rotation.x = PI / 2;
    for (let i = 0; i < 12; i++) { const f = i * TAU / 12, m = S.dodaj(new THREE.BoxGeometry(0.05, 0.3, 0.02), S.snov('#35507a'), 1.115 * Math.cos(f), WY - 0.14, 1.115 * Math.sin(f), bazen); m.rotation.y = -f; m.rotation.order = 'YXZ'; m.rotation.z = -0.5; }
    for (let i = 0; i < 6; i++) { const m = S.dodaj(new THREE.BoxGeometry(2.3, 0.012, 0.035), S.snov('#9fb6d6'), 0, WY - 0.165, 0, bazen); m.rotation.y = i * PI / 6; m.castShadow = false; }
    const gl = S.dodaj(new THREE.CircleGeometry(RB + 0.02, 72), voda(0.78), 0, WY, 0); gl.rotation.x = -PI / 2; gl.receiveShadow = true;
    // dovodni lok ob levem robu + stranska cev iz zbiralnika (strižni tok)
    const tocke = []; for (let i = 0; i <= 24; i++) { const f = -FI + 2 * FI * i / 24; tocke.push(new THREE.Vector3(XL * Math.cos(f), WY + 0.14, RB * 1.04 * Math.sin(f))); }
    S.dodaj(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tocke), 48, 0.075, 14), kovina); for (const t of [tocke[0], tocke[24]]) S.dodaj(new THREE.SphereGeometry(0.075, 14, 10), kovina, t.x, t.y, t.z);
    S.dodaj(new THREE.CylinderGeometry(0.075, 0.075, WY - 0.3, 20), S.steklo('#bfe0ff', 0.28), XL, (WY + 0.5) / 2, 0);
    crpS = S.sveti(MOD, 0.2); S.dodaj(new THREE.CylinderGeometry(0.2, 0.23, 0.36, 24), S.temno, XL, 0.26, 0); S.dodaj(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 24), crpS, XL, 0.38, 0);
    // vodno kolo na osi v sredini: 4 lopatice, ena rumena
    kolo = new THREE.Group(); kolo.position.set(0, WY, 0); S.sc.add(kolo);
    S.dodaj(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 12), kovina, 0, 0.13, 0, kolo); S.dodaj(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 16), S.temno, 0, 0.1, 0, kolo); S.dodaj(new THREE.SphereGeometry(0.045, 14, 10), kovina, 0, 0.44, 0, kolo);
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.rotation.y = i * PI / 2; kolo.add(g); S.dodaj(new THREE.BoxGeometry(RK - 0.05, 0.26, 0.028), i ? S.snov('#f4f6fa') : S.sveti(RUM, 0.7), 0.05 + (RK - 0.05) / 2, 0.09, 0, g); }
    // merilni obroč na treh nožicah
    obrocMat = new THREE.MeshStandardMaterial({ color: MOD, emissive: MOD, emissiveIntensity: 1.6, transparent: true, opacity: 0 }); obroc = new THREE.Group(); S.sc.add(obroc);
    const t = new THREE.Mesh(new THREE.TorusGeometry(RO, 0.024, 10, 72), obrocMat); t.rotation.x = PI / 2; t.position.y = 0.12; obroc.add(t);
    for (let i = 0; i < 3; i++) { const f = i * TAU / 3 + 0.5, m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 8), obrocMat); m.position.set(RO * Math.cos(f), -0.08, RO * Math.sin(f)); obroc.add(m); }
    plovci = S.delci(340, 0.047, new THREE.MeshStandardMaterial({ color: '#ff9a3c', emissive: '#ff7a1a', emissiveIntensity: 0.55, roughness: 0.4 })); bliski = S.bliski(60);
    hitP = [-0.75, -0.3, 0.45, 0.9].map(() => S.puscica(RUM, 0.03)); rotP = S.puscica(RUM, 0.04);
  },
  ponastavi(S) {
    R = { w: [1, 0, 0], kotB: 0, kotK: 0, om: -0.5, obrati: 0, zS: 0, zQ: 0, noter: 0, ven: 0, vBazenu: 0, zadnji: 0 }; plovci.pocisti(); bliski.pocisti();
    for (let i = 0; i < 240; i++) fizika(S, 1 / 30, 0, false);     // ogrevanje: strižni tok že teče, ko se video začne
    R.kotK = 0; R.obrati = 0; bliski.pocisti();
  },
  korak(S, dt, k) {
    if (k.s === 3 && k.u < 0.16) { R.noter = 0; R.ven = 0; }
    if (k.s !== R.zadnji) { R.zadnji = k.s; R.obrati = 0; }
    fizika(S, dt, k.s, (k.s === 3 && k.u >= 0.16) || k.s === 4);
  },
  postavi(S, k) {
    const { s, u } = k, V = (x, y, z) => new THREE.Vector3(x, y, z);
    bazen.rotation.y = R.kotB; kolo.rotation.y = R.kotK; plovci.osvezi();
    crpQ.emissiveIntensity = 0.15 + 2.4 * R.w[2]; crpS.emissiveIntensity = 0.15 + 2.4 * R.w[0];
    const dol = s === 3 ? ramp(u, 0.03, 0.15) : s === 4 ? 1 : s === 5 ? 1 - ramp(u, 0, 0.1) : 0;       // obroč se spusti od zgoraj in na koncu dvigne
    obroc.visible = dol > 0.01; obroc.position.y = WY + 0.9 * (1 - dol); obrocMat.opacity = cl(dol * 1.6);
    const g = s === 1 ? ramp(u, 0.1, 0.32) * (1 - ramp(u, 0.92, 1)) * R.w[0] : 0;
    [-0.75, -0.3, 0.45, 0.9].forEach((Y, i) => hitP[i].postavi(V(-0.72, WY + 0.17, -Y), V(-0.72 + 0.5 * (Y + RB) * g, WY + 0.17, -Y)));
    const gr = s === 2 ? ramp(u, 0.25, 0.45) : s === 4 ? ramp(u, 0.5, 0.65) : s === 5 ? 1 : 0;                // puščica rot v: navzgor, dolžina ∝ rot_z = 2·ω
    rotP.postavi(V(0, WY + 0.5, 0), V(0, WY + 0.5 + Math.max(0, 0.3 * 2 * R.om * gr), 0));
  },
  napisi(S, k) {
    const { s, u } = k, obr = fmt(Math.abs(R.om) * 60 / TAU), sm = R.om > 0.02 ? '↺ ' : R.om < -0.02 ? '↻ ' : '';
    if (s === 0) { const a = ramp(u, 0.3, 0.42); S.stevec(300, 'smer toka', '→', BEL, a); S.stevec(780, 'kolo [obr./min]', sm + obr, RUM, a); }
    if (s === 1) { const a = ramp(u, 0.2, 0.3); S.stevec(300, 'tok na daljni strani', fmt((RB + RK) * R.w[0], 2), RUM, a); S.stevec(780, 'tok na bližnji strani', fmt((RB - RK) * R.w[0], 2), BEL, a); }
    if (s === 2) { S.stevec(300, 'kolo [obr./min]', sm + obr, RUM); S.stevec(780, 'plovcev v bazenu', R.vBazenu, MOD, ramp(u, 0.55, 0.65)); }
    if (s === 3) { const a = ramp(u, 0.16, 0.26); S.stevec(300, 'priteklo v obroč', R.noter, MOD, a); S.stevec(780, 'odteklo iz obroča', R.ven, RUM, a); }
    if (s === 4) { const a = ramp(u, 0.1, 0.2), b = ramp(u, 0.52, 0.62); S.kartica(1120, 300, a);
      S.al(a, () => { S.txt('div v = ∇ · v', 540, 1178, 64, MOD, 'center', 800); S.txt('= ∂v₁/∂x + ∂v₂/∂y + ∂v₃/∂z  (število)', 540, 1238, 32, SIV, 'center', 700); });
      S.al(b, () => { S.txt('rot v = ∇ × v', 540, 1312, 64, RUM, 'center', 800); S.txt('vektor: os in hitrost vrtinčenja', 540, 1372, 32, SIV, 'center', 700); }); }
    if (s === 5) { const a = ramp(u, 0.12, 0.2); S.kartica(1120, 300, a);
      S.al(ramp(u, 0.28, 0.36), () => S.txt('div v = 0 + 0 + 0 = 0', 540, 1182, 54, MOD, 'center', 800));
      S.al(ramp(u, 0.52, 0.6), () => S.txt('rot v = (0, 0, 1 − (−1)) = (0, 0, 2)', 540, 1268, 50, RUM, 'center', 800));
      S.al(ramp(u, 0.8, 0.88), () => S.txt('kolo: ω = ½ · 2 = ' + fmt(R.om, 1) + ' rad/s', 540, 1356, 50, ZEL, 'center', 800)); }
    if (s === 6) S.kljukice([['rot (grad f) = 0', 0.3], ['div (rot v) = 0', 0.52], ['pogoj: f in v dvakrat zvezno odvedljiva', 0.72], ['past: raven tok ima lahko rot v ≠ 0', 0.9]], u);
  },
};
