// MAT III · Stokesov izrek. Metafora: sod z vrtincem (voda se vrti kot togo telo, V = (−y, x, 0)), nad gladino žičnata zanka,
// čeznjo milna opna. Kroženje po robu in pretok rotorja skozi opno se računata numerično v kodi (R = 1, kotna hitrost 1).
import { THREE, RUM, BEL, MOD, ZEL, RDE, SIV, PI, TAU, cl, ramp, pop, rnd } from '../studio.js';
const YV = 1.5, RB = 1.62, RZ = 1, YZ = YV + 0.1, OM = 1, NT = 20, NF = 72, F = 'Inter, system-ui, sans-serif';
const Y = new THREE.Vector3(0, 1, 0), v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const polje = (p, o) => o.set(OM * p.z, 0, -OM * p.x);   // v koordinatah odra (y navzgor); v matematičnih (x, y, z) je to (−y, x, 0)
// opna: krogelna kapica z robom na zanki, višina temena b·R (b = 0 ravna, b = 1 polkrogla)
function P(t, f, b, o) { const H = b * RZ; let r = t * RZ, y = 0; if (H > 1e-3) { const rs = (RZ * RZ + H * H) / (2 * H), al = t * Math.asin(Math.min(1, RZ / rs)); r = rs * Math.sin(al); y = H - rs + rs * Math.cos(al); } return o.set(r * Math.cos(f), YZ + y, -r * Math.sin(f)); }
function normala(t, f, b, o) { const e = 1e-3, a = P(t + e, f, b, v3()).sub(P(Math.max(0, t - e), f, b, v3())), c = P(t, f + e, b, v3()).sub(P(t, f - e, b, v3())); o.crossVectors(a, c).normalize(); if (!(o.lengthSq() > 0.5)) o.set(0, 1, 0); return o; }
function rotor(p, o) { const h = 1e-3, d = (os, k) => { const a = p.clone(), c = p.clone(); a.setComponent(os, p.getComponent(os) + h); c.setComponent(os, p.getComponent(os) - h); return (polje(a, v3()).getComponent(k) - polje(c, v3()).getComponent(k)) / (2 * h); }; return o.set(d(1, 2) - d(2, 1), d(2, 0) - d(0, 2), d(0, 1) - d(1, 0)); }
const naRobu = (a, o) => o.set(RZ * Math.cos(a), YZ, -RZ * Math.sin(a));
function krozenje(a) { const n = Math.ceil(a / 0.01); let v = 0; const p = v3(), q = v3(), m = v3(), w = v3(); for (let i = 0; i < n; i++) { naRobu((a * i) / n, p); naRobu((a * (i + 1)) / n, q); m.addVectors(p, q).multiplyScalar(0.5); v += polje(m, w).dot(q.sub(p)); } return v; }
const spomin = new Map();
function pretokRotorja(b) { const kl = Math.round(b * 400); if (spomin.has(kl)) return spomin.get(kl); const nt = 30, nf = 180, A = v3(), B = v3(), Cc = v3(), D = v3(), pl = v3(), sr = v3(), ro = v3(); let v = 0;
  for (let i = 0; i < nt; i++) for (let j = 0; j < nf; j++) { const t0 = i / nt, t1 = (i + 1) / nt, f0 = (j * TAU) / nf, f1 = ((j + 1) * TAU) / nf; P(t0, f0, b, A); P(t1, f0, b, B); P(t1, f1, b, Cc); P(t0, f1, b, D); sr.copy(A).add(B).add(Cc).add(D).multiplyScalar(0.25); pl.crossVectors(Cc.clone().sub(A), D.clone().sub(B)).multiplyScalar(0.5); v += rotor(sr, ro).dot(pl); }
  spomin.set(kl, v); return v; }
const stev = (x) => x.toFixed(2).replace('.', ',').replace('-', '−');
function vrsta(S, y, v, deli) {
  const c = S.c, W = deli.map((d) => { if (d[0] === '∫') return v * (d[2] === 2 ? 1.0 : 0.8); c.font = `800 ${d[2] === 'sub' ? v * 0.55 : v}px ${F}`; return c.measureText(d[0]).width; });
  let x = 540 - W.reduce((a, b) => a + b, 0) / 2;
  deli.forEach((d, i) => { if (d[0] === '∫') { S.integral(x + W[i] * 0.42, y, v * 1.5, d[2], d[1], d[3]); if (d[4]) S.txt(d[4], x + W[i] * 0.46, y + v * 1.02, v * 0.42, d[1], 'center', 700); } else if (d[2] === 'sub') S.txt(d[0], x, y + v * 0.3, v * 0.55, d[1], 'left', 800); else S.txt(d[0], x, y, v, d[1], 'left', 800); x += W[i]; });
}
let plovci, opna, mrezaM, geo, rez, zanka, sled, sledA = -1, kroglica, vP, nP, tP, kolesa = [], zanke = [], zankeM, mravlje, notranji, notM, R, bZadnji = -1;
const napih = ({ s, u }) => (s === 0 ? ramp(u, 0.58, 0.8) : s === 1 ? 1 - ramp(u, 0, 0.1) : s === 5 ? ramp(u, 0.2, 0.52) : s === 6 ? 1 - ramp(u, 0.02, 0.22) : 0);
const obhod = ({ s, u }) => (s < 1 ? 0 : s === 1 ? TAU * cl((u - 0.19) / 0.52) : TAU);   // kolikšen del roba je kroglica že prehodila
export default {
  znacka: 'UČILNICA · MAT III · 12', ozadje: '#10151f', tla: '#1b222d', sonce: 2.6, okolje: 0.6,
  naslovi: [['ISTI ROB,', 'DRUGA OPNA?'], ['KROŽENJE', 'PO ROBU'], ['MAJHNE CELICE,', 'MAJHNA KOLESCA'], ['NOTRANJI ROBOVI', 'SE IZNIČIJO'], ['STOKESOV IZREK', null], ['NAPIHNI OPNO', 'REZULTAT ISTI'], ['PRIMER', 'IN ORIENTACIJA']],
  kamera: (k, T) => ({ R: 10.5, h: 10, cilj: 1.3, hitrost: 0, a0: 0.55 + 0.35 * Math.sin(T * 0.17) }),
  zgradi(S) {
    S.gl.localClippingEnabled = true;
    // sod z vodo
    const les = new THREE.MeshStandardMaterial({ color: '#b98448', roughness: 0.65, side: THREE.DoubleSide }), kov = S.snov('#aeb7c6', { metalness: 0.8, roughness: 0.3 });
    S.dodaj(new THREE.CylinderGeometry(RB + 0.07, RB - 0.1, YV + 0.16, 64, 1, true), les, 0, (YV + 0.16) / 2, 0);
    for (const y of [0.4, 1.25]) { const o = S.dodaj(new THREE.TorusGeometry(RB - 0.1 + 0.17 * (y / (YV + 0.16)) + 0.015, 0.035, 10, 80), S.temno, 0, y, 0); o.rotation.x = PI / 2; }
    S.dodaj(new THREE.CylinderGeometry(RB + 0.04, RB + 0.04, 0.02, 64), new THREE.MeshPhysicalMaterial({ color: '#1c4f8a', roughness: 0.14, metalness: 0.1 }), 0, YV - 0.01, 0);
    plovci = S.delci(40, 0.06, S.snov('#ff7a1a', { roughness: 0.5 }));
    // zanka na treh nosilcih
    zanka = S.dodaj(new THREE.TorusGeometry(RZ, 0.032, 12, 120), kov, 0, YZ, 0); zanka.rotation.x = -PI / 2;
    for (const a of [0.9, 0.9 + TAU / 3, 0.9 + 2 * TAU / 3]) { const m = S.dodaj(new THREE.CylinderGeometry(0.02, 0.02, RB - RZ + 0.04, 8), kov, (RZ + RB) / 2 * Math.cos(a), YZ, -(RZ + RB) / 2 * Math.sin(a)); m.quaternion.setFromUnitVectors(Y, v3(Math.cos(a), 0, -Math.sin(a))); }
    sled = S.dodaj(new THREE.BufferGeometry(), S.sveti(RUM, 0.9), 0, YZ, 0); sled.rotation.x = -PI / 2; sled.castShadow = false;
    kroglica = S.dodaj(new THREE.SphereGeometry(0.1, 24, 16), S.sveti('#fff3c4', 1.6)); vP = S.puscica(MOD, 0.04); nP = S.puscica(ZEL, 0.05); tP = S.puscica(RUM, 0.04);
    // opna (milni film) + narisane celice (tekstura se napihuje skupaj z opno)
    geo = new THREE.BufferGeometry(); const n = (NT + 1) * (NF + 1), uv = new Float32Array(n * 2), ix = [];
    for (let i = 0; i <= NT; i++) for (let j = 0; j <= NF; j++) { const q = i * (NF + 1) + j, t = i / NT, f = (j * TAU) / NF; uv[q * 2] = 0.5 + 0.5 * t * Math.cos(f); uv[q * 2 + 1] = 0.5 + 0.5 * t * Math.sin(f); if (i < NT && j < NF) ix.push(q, q + NF + 1, q + NF + 2, q, q + NF + 2, q + 1); }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(ix);
    rez = new THREE.Plane(v3(-1, 0, 0), 2);
    opna = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#f3c6ff', transparent: true, opacity: 0.4, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2.2, clippingPlanes: [rez] })); opna.frustumCulled = false; opna.renderOrder = 2; S.sc.add(opna);
    const tk = document.createElement('canvas'); tk.width = tk.height = 1024; const g = tk.getContext('2d'); g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.arc(512, 512, 256, 0, 7); g.stroke(); for (let j = 0; j < 8; j++) { g.beginPath(); g.moveTo(512, 512); g.lineTo(512 + 512 * Math.cos((j * PI) / 4), 512 + 512 * Math.sin((j * PI) / 4)); g.stroke(); }
    const tt = new THREE.CanvasTexture(tk); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8;
    mrezaM = new THREE.MeshBasicMaterial({ map: tt, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }); const mm = new THREE.Mesh(geo, mrezaM); mm.frustumCulled = false; mm.renderOrder = 3; S.sc.add(mm);
    // celice: 2 kolobarja × 8 izsekov; v vsaki kolesce z lopaticami in (za prizor 3) obhod celice
    const belo = S.snov('#f4f6fb'), rum = S.snov(RUM); zankeM = [MOD, '#ff9d4d'].map((b) => new THREE.MeshBasicMaterial({ color: b, transparent: true, opacity: 0 }));
    for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) { const t = i ? 0.76 : 0.31, f = (j + 0.5) * PI / 4, gK = new THREE.Group(); S.sc.add(gK);
      for (let q = 0; q < 2; q++) { const l = S.dodaj(new THREE.BoxGeometry(0.24, 0.075, 0.014), belo, 0, 0.04, 0, gK); l.rotation.y = (q * PI) / 2; } S.dodaj(new THREE.BoxGeometry(0.07, 0.08, 0.02), rum, 0.09, 0.04, 0, gK); S.dodaj(new THREE.CylinderGeometry(0.022, 0.022, 0.11, 10), rum, 0, 0.045, 0, gK);
      kolesa.push({ t, f, g: gK, psi: 0 });
      const t0 = i ? 0.5 : 0, t1 = i ? 1 : 0.5, f0 = (j * PI) / 4, f1 = ((j + 1) * PI) / 4, od = 0.045, pt = [], ta = Math.max(t0 + od, 0.14), tb = t1 - od, toc = (t, f) => v3(t * Math.cos(f), YZ + 0.02, -t * Math.sin(f));
      for (let q = 0; q <= 10; q++) pt.push(toc(tb, f0 + od / tb + (f1 - f0 - 2 * od / tb) * q / 10)); for (let q = 1; q < 6; q++) pt.push(toc(tb + (ta - tb) * q / 6, f1 - od / (tb + (ta - tb) * q / 6)));
      for (let q = 0; q <= 6; q++) pt.push(toc(ta, f1 - od / ta - (f1 - f0 - 2 * od / ta) * q / 6)); for (let q = 1; q < 6; q++) pt.push(toc(ta + (tb - ta) * q / 6, f0 + od / (ta + (tb - ta) * q / 6)));
      const kr = new THREE.CatmullRomCurve3(pt, true, 'catmullrom', 0.15), m = new THREE.Mesh(new THREE.TubeGeometry(kr, 90, 0.014, 6, true), zankeM[(i + j) % 2]); S.sc.add(m); zanke.push({ kr, m, faza: ((i * 8 + j) * 0.37) % 1 }); }
    mravlje = S.delci(16, 0.04, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
    notM = new THREE.MeshBasicMaterial({ color: RDE, transparent: true, opacity: 0, toneMapped: false }); notranji = new THREE.Group(); S.sc.add(notranji);
    const kn = S.dodaj(new THREE.TorusGeometry(0.5, 0.022, 8, 64), notM, 0, YZ + 0.02, 0, notranji); kn.rotation.x = PI / 2; kn.castShadow = false;
    for (let j = 0; j < 8; j++) { const m = S.dodaj(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), notM, 0.5 * Math.cos((j * PI) / 4), YZ + 0.02, -0.5 * Math.sin((j * PI) / 4), notranji); m.quaternion.setFromUnitVectors(Y, v3(Math.cos((j * PI) / 4), 0, -Math.sin((j * PI) / 4))); m.castShadow = false; }
  },
  ponastavi() { R = {}; plovci.D.forEach((d, i) => { d.ziv = true; d.r = Math.sqrt(0.02 + 0.98 * rnd()) * (RB - 0.12); d.a = rnd() * TAU; d.f = rnd() * TAU; d.vel = 1; }); kolesa.forEach((w) => (w.psi = 0)); },
  korak(S, dt, k) {
    const b = napih(k), n = v3(), p = v3(), ro = v3();
    for (const d of plovci.D) { d.a += OM * dt; d.p.set(d.r * Math.cos(d.a), YV + 0.025 + 0.012 * Math.sin(S.simT * 3 + d.f), -d.r * Math.sin(d.a)); }   // plovec nosi tok: krožnica s kotno hitrostjo OM
    for (const w of kolesa) { normala(w.t, w.f, b, n); P(w.t, w.f, b, p); w.psi += 0.5 * rotor(p, ro).dot(n) * dt; }   // kolesce se vrti s polovico rotorja v smeri svoje osi
  },
  postavi(S, k, T) {
    const { s, u } = k, b = napih(k), n = v3(), p = v3(), q = new THREE.Quaternion();
    if (Math.abs(b - bZadnji) > 1e-5) { bZadnji = b; const pos = geo.attributes.position; for (let i = 0; i <= NT; i++) for (let j = 0; j <= NF; j++) { P(i / NT, (j * TAU) / NF, b, p); pos.setXYZ(i * (NF + 1) + j, p.x, p.y, p.z); } pos.needsUpdate = true; geo.computeVertexNormals(); }
    rez.constant = s === 0 ? -1.06 + 2.12 * ramp(u, 0.32, 0.5) : 2;   // film potegneš čez zanko z ene strani na drugo
    mrezaM.opacity = s < 2 ? 0 : s === 2 ? 0.9 * ramp(u, 0.08, 0.24) : 0.9;
    kolesa.forEach((w, i) => { const v = s < 2 ? 0 : s === 2 ? pop((u - 0.36 - 0.012 * i) / 0.1) : s === 3 ? 1 - 0.5 * ramp(u, 0.02, 0.12) * (1 - ramp(u, 0.74, 0.86)) : 1; /* med obhodi celic se kolesca pomanjšajo */ w.g.visible = v > 0.01; if (!w.g.visible) return; normala(w.t, w.f, b, n); P(w.t, w.f, b, p); w.g.position.copy(p); w.g.quaternion.setFromUnitVectors(Y, n).multiply(q.setFromAxisAngle(Y, w.psi)); w.g.scale.setScalar(Math.max(0.001, v)); });
    // obhodi posameznih celic in izničenje notranjih robov (prizor 3)
    const az = s === 3 ? ramp(u, 0.04, 0.16) * (1 - ramp(u, 0.7, 0.84)) : 0; zankeM.forEach((m) => (m.opacity = az)); zanke.forEach((z, i) => { z.m.visible = az > 0.01; const d = mravlje.D[i]; d.ziv = az > 0.01; if (d.ziv) { z.kr.getPointAt((z.faza + k.t * 0.22) % 1, d.p); d.p.y += 0.02; d.vel = az; } }); mravlje.osvezi();
    notM.opacity = s === 3 ? 0.95 * ramp(u, 0.56, 0.64) * (1 - ramp(u, 0.72, 0.84)) : 0; notranji.visible = notM.opacity > 0.01;
    // prehojeni del roba (rumeno), kroglica in puščica polja ob njej
    const a = obhod(k); if (Math.abs(a - sledA) > 1e-4) { sledA = a; sled.geometry.dispose(); sled.geometry = a > 0.02 ? new THREE.TorusGeometry(RZ, 0.05, 10, Math.max(3, Math.ceil(a * 20)), a) : new THREE.BufferGeometry(); }
    sled.material.emissiveIntensity = 0.9 + (s === 3 ? 1.2 * ramp(u, 0.78, 0.88) : s === 4 ? 1.2 : 0);
    const tece = s === 3 || s === 4 || s === 6, ak = s === 1 ? a : tece ? 1.4 * T : 0, vk = s === 1 ? pop((u - 0.1) / 0.08) * (1 - ramp(u, 0.9, 0.99)) : s === 3 ? pop((u - 0.78) / 0.08) : s === 4 ? 1 : s === 5 ? 1 - ramp(u, 0, 0.1) : s === 6 ? pop((u - 0.56) / 0.06) : 0;
    naRobu(ak + (s === 5 ? 1.4 * (T - k.t) : 0), kroglica.position); kroglica.visible = vk > 0.01; kroglica.scale.setScalar(Math.max(0.001, vk));
    const tang = polje(kroglica.position, v3()).normalize(), lv = s === 1 ? 0.62 * ramp(u, 0.14, 0.22) * (1 - ramp(u, 0.86, 0.95)) : 0, lt = s === 6 ? 0.6 * ramp(u, 0.6, 0.68) : 0;
    vP.postavi(kroglica.position, kroglica.position.clone().addScaledVector(tang, lv)); tP.postavi(kroglica.position, kroglica.position.clone().addScaledVector(tang, lt));
    const tem = v3(0, YZ + b * RZ, 0); nP.postavi(tem, tem.clone().addScaledVector(Y, s === 6 ? 0.95 * ramp(u, 0.6, 0.72) : 0));
    plovci.osvezi();
  },
  napisi(S, k) {
    const { s, u } = k, vse = krozenje(TAU);
    if (s === 1) { S.stevec(300, 'prehojeni del roba', Math.round((obhod(k) / TAU) * 100) + ' %', BEL, ramp(u, 0.1, 0.2), 1240); S.stevec(780, 'kroženje po robu', stev(krozenje(obhod(k))), RUM, ramp(u, 0.1, 0.2), 1240); }
    if (s === 2) S.al(ramp(u, 0.62, 0.72), () => { S.okv(260, 1240, 560, 170, 36, 'rgba(8,11,18,.86)', MOD, 5); S.txt('kolesce se vrti: rotor ni nič', 540, 1284, 34, SIV, 'center', 700); S.txt('rot V = (0, 0, 2)', 540, 1356, 68, MOD, 'center', 900); });
    if (s === 3) S.al(ramp(u, 0.56, 0.64) * (1 - ramp(u, 0.9, 0.98)), () => { S.okv(250, 1250, 580, 130, 36, 'rgba(8,11,18,.9)', 'rgba(255,255,255,.14)', 3); S.txt('skupni rob:', 370, 1316, 38, SIV, 'center', 700); S.txt('+', 510, 1314, 66, MOD, 'center', 900); S.txt('−', 590, 1314, 66, '#ff9d4d', 'center', 900); S.txt('= 0', 720, 1314, 66, BEL, 'center', 900); });
    if (s === 4) { const a = ramp(u, 0.14, 0.24); S.kartica(1160, 262, a); S.al(a, () => { vrsta(S, 1244, 64, [['∫', RUM, 1, true, 'C'], ['V · dr', RUM], ['   =   ', BEL], ['∫', MOD, 2, false, 'S'], ['rot V · dS', MOD]]);
        S.txt('kroženje po robu C', 320, 1346, 32, RUM, 'center', 700); S.txt('pretok rotorja skozi S', 740, 1346, 32, MOD, 'center', 700); S.txt('S omejena, odsekoma gladka, orientabilna · V zvezno parcialno odvedljivo', 540, 1394, 24, SIV, 'center', 700); }); }
    if (s === 5) { S.stevec(300, 'kroženje po robu', stev(vse), RUM, 1, 1240); S.stevec(780, 'pretok rotorja', stev(pretokRotorja(napih(k))), MOD, 1, 1240); }
    if (s === 6) { const a = ramp(u, 0.05, 0.12); S.kartica(1160, 262, a); S.al(a, () => S.txt('V = (−y, x, 0)        rot V = (0, 0, 2)', 540, 1212, 40, BEL, 'center', 700));
      S.al(ramp(u, 0.36, 0.44), () => vrsta(S, 1286, 56, [['∫', RUM, 1, true, 'C'], ['V · dr', RUM], [' = ', BEL], ['2 · πR²', MOD], [' = 2πR²', BEL]]));
      S.al(ramp(u, 0.7, 0.78), () => S.txt('pravilo desne roke: prsti po C, palec v smeri υ', 540, 1384, 34, ZEL, 'center', 700)); }
  },
};
