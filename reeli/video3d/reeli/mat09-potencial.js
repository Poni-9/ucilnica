// MAT III · potencialno polje in neodvisnost krivuljnega integrala od poti. Metafora: hrib, dve žogi, strma bližnjica in serpentine.
// Delo proti teži se računa numerično kot vsota F · Δr (F = (0, m·g, 0)) po dejanski poti središča žoge; delo vrtinca enako s F = K(−z, 0, x).
import { THREE, RUM, BEL, MOD, ZEL, RDE, VIJ, SIV, PI, TAU, cl, ramp, ease, lerp, rnd } from '../studio.js';
const H = 1.5, RP = 0.34, R0 = 1.38, RS = 1.5, RD = 1.86, BASE = 0.05, RB = 0.085, M = 1, G = 9.81, K = 2, SC = 0.08;   // 1 enota = 1 m, masa 1 kg, vrtinec F = K(−z, x) [N]
const F1 = 0, F2 = 0.107, FZ = 2.107, RT = 0.1;                                                                       // azimut bližnjice, začetka in konca serpentin, polmer cilja na vrhu
const visina = (r) => (r <= RP ? H : r >= R0 ? 0 : H * (1 + Math.cos(PI * (r - RP) / (R0 - RP))) / 2);
const strmina = (r) => (r <= RP || r >= R0 ? 0 : -H * PI / (2 * (R0 - RP)) * Math.sin(PI * (r - RP) / (R0 - RP)));
const tocka = (r, f, od = 0) => { const s = strmina(r), n = new THREE.Vector3(-s * Math.cos(f), 1, -s * Math.sin(f)).normalize(); return new THREE.Vector3(r * Math.cos(f), BASE + visina(r), r * Math.sin(f)).addScaledVector(n, od); };
const fmt = (x, d = 1, znak = false) => { const r = Math.abs(x).toFixed(d), nic = Number(r) === 0; return (x < 0 && !nic ? '−' : znak && !nic ? '+' : '') + r.replace('.', ','); };
// pot = seznam točk (r, φ) → središča žoge; ob tem tabela dolžine, dela proti teži in dela vrtinca (numerični krivuljni integral)
function pot(rf, n = 4000) { const P = [], L = [0], Wg = [0], Ww = [0];
  for (let i = 0; i <= n; i++) { const [r, f] = rf(i / n); P.push(tocka(r, f, RB)); if (i) { const a = P[i - 1], b = P[i], d = b.clone().sub(a), m = a.clone().add(b).multiplyScalar(0.5); L.push(L[i - 1] + d.length()); Wg.push(Wg[i - 1] + M * G * d.y); Ww.push(Ww[i - 1] + K * (-m.z * d.x + m.x * d.z)); } }
  return { P, L, Wg, Ww, n, dol: L[n], kriv: new THREE.CatmullRomCurve3(P.filter((_, i) => i % 8 === 0).map((p) => p.clone().add(new THREE.Vector3(0, -RB + 0.012, 0)))) }; }
function na(p, q) { const cilj = cl(q) * p.dol; let a = 0, b = p.n; while (b - a > 1) { const m = (a + b) >> 1; if (p.L[m] <= cilj) a = m; else b = m; } const k = p.L[b] > p.L[a] ? (cilj - p.L[a]) / (p.L[b] - p.L[a]) : 0;
  return { p: p.P[a].clone().lerp(p.P[b], k), t: p.P[b].clone().sub(p.P[a]).normalize(), wg: lerp(p.Wg[a], p.Wg[b], k), ww: lerp(p.Ww[a], p.Ww[b], k) }; }
const sestavi = (kosi) => (q) => { const x = cl(q) * kosi.length, i = Math.min(kosi.length - 1, Math.floor(x)), k = x - i, [a, b] = kosi[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
let pR, pM, pNazaj, pKrog, zogaR, zogaM, cevR, cevM, cevN, aR, aM, aV, drog, precka, plastnice, plMat, veter, vetMat, VET, Z, drogVrh;
export default {
  znacka: 'UČILNICA · MAT III · 09', ozadje: '#10151f', tla: '#252d3a', sonce: 2.4, okolje: 0.5,
  naslovi: [['BLIŽNJICA', 'ALI SERPENTINE?'], ['MOČNO IN KRATKO', 'ALI RAHLO IN DOLGO?'], ['ŠTEJE SAMO', 'VIŠINSKA RAZLIKA'], ['SKLENJENA POT:', 'DELO JE NIČ'], ['POTENCIALNO POLJE', 'v = grad u'], ['VRTINEC', 'NIMA POTENCIALA'], ['NA IZPITU', 'POVEJ']],
  kamera: () => ({ R: 14.5, h: 6.5, cilj: 0.08, a0: 0.37, hitrost: 0.023 }),
  zgradi(S) {
    // hrib: vrtenina z ravnim vrhom in ravno dolino
    const NR = 72, NF = 128, pos = [], bar = [], idx = [], c1 = new THREE.Color('#3f9a58'), c2 = new THREE.Color('#8a7556'), c3 = new THREE.Color('#dde4ee'), c = new THREE.Color();
    for (let i = 0; i <= NR; i++) { const r = RD * i / NR, v = visina(r) / H; for (let j = 0; j <= NF; j++) { const f = TAU * j / NF; pos.push(r * Math.cos(f), BASE + visina(r), r * Math.sin(f)); if (v < 0.55) c.copy(c1).lerp(c2, cl(v / 0.55)); else c.copy(c2).lerp(c3, cl((v - 0.55) / 0.33)); bar.push(c.r, c.g, c.b); } }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NF; j++) { const a = i * (NF + 1) + j, b = a + NF + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(bar, 3)); g.setIndex(idx); g.computeVertexNormals();
    S.dodaj(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })); S.dodaj(new THREE.CylinderGeometry(RD, RD + 0.03, BASE, 96, 1, true), S.snov('#2c6e40'), 0, BASE / 2, 0);
    // poti
    let vs = 0; const Gt = [0]; for (let i = 1; i <= 2000; i++) { vs += Math.abs(Math.sin(5 * PI * (i - 0.5) / 2000)); Gt.push(vs); }
    pR = pot((q) => [lerp(RS, RT, q), F1]);
    pM = pot((q) => { const x = q * 2000, i = Math.min(1999, Math.floor(x)); return [RS - (RS - RT) * lerp(Gt[i], Gt[i + 1], x - i) / vs, F2 + (1 - Math.cos(5 * PI * q))]; }, 8000);
    pNazaj = pot(sestavi([[[RT, FZ], [0.3, FZ]], [[0.3, FZ], [0.3, 1.4]], [[0.3, 1.4], [0.3, 0.7]], [[0.3, 0.7], [0.3, F1]], [[0.3, F1], [0.7, F1]], [[0.7, F1], [1.1, F1]], [[1.1, F1], [RS, F1]], [[RS, F1], [RS, F2]]]), 8000);
    pKrog = pot((q) => [RS, F2 + TAU * q]);
    // kontrole: oba vzpona = m·g·Δh, sklenjena pot = 0, krog v vrtincu = 2K·ploščina (Greenova formula)
    const mgh = M * G * H, nap = (ime, a, b, e = 1e-6) => { if (Math.abs(a - b) > e) console.error(ime + ': ' + a + ' proti ' + b); };
    nap('bližnjica', pR.Wg[pR.n], mgh); nap('serpentine', pM.Wg[pM.n], mgh); nap('sklenjena', pM.Wg[pM.n] + pNazaj.Wg[pNazaj.n], 0); nap('krog teža', pKrog.Wg[pKrog.n], 0); nap('krog veter', pKrog.Ww[pKrog.n], 2 * K * PI * RS * RS, 1e-3);
    nap('sklenjenost', pNazaj.P[pNazaj.n].distanceTo(pM.P[0]), 0); nap('stik', pNazaj.P[0].distanceTo(pM.P[pM.n]), 0);
    const cev = (p, b, seg, r = 0.022) => { const m = S.dodaj(new THREE.TubeGeometry(p.kriv, seg, r, 8), S.sveti(b, 0.55)); m.castShadow = false; m.userData = { seg, n: m.geometry.index.count }; return m; };
    cevR = cev(pR, '#ff5a5a', 200); cevM = cev(pM, '#4d9bff', 1400);
    const kN = new THREE.CatmullRomCurve3(pNazaj.P.filter((_, i) => i % 8 === 0).map((p) => p.clone().add(new THREE.Vector3(0, -RB + 0.03, 0)))); cevN = S.dodaj(new THREE.TubeGeometry(kN, 500, 0.03, 8), S.sveti('#bfe0ff', 1.1)); cevN.castShadow = false; cevN.userData = { seg: 500, n: cevN.geometry.index.count };
    zogaR = S.dodaj(new THREE.SphereGeometry(RB, 28, 20), S.snov('#ff4646', { roughness: 0.3 })); zogaM = S.dodaj(new THREE.SphereGeometry(RB, 28, 20), S.snov('#3a86ff', { roughness: 0.3 }));
    aR = S.puscica('#ff4646', 0.024); aM = S.puscica('#3a86ff', 0.02); aV = S.puscica(VIJ, 0.026);
    // merilna palica za višinsko razliko
    const fd = -0.95, xd = 1.74 * Math.cos(fd), zd = 1.74 * Math.sin(fd); drogVrh = new THREE.Vector3(xd, BASE + H, zd);
    drog = new THREE.Group(); drog.position.set(xd, BASE, zd); S.sc.add(drog); S.dodaj(new THREE.CylinderGeometry(0.022, 0.022, H, 10), S.sveti(RUM, 0.7), 0, H / 2, 0, drog);
    for (let i = 0; i <= 6; i++) S.dodaj(new THREE.BoxGeometry(i % 2 ? 0.1 : 0.18, 0.016, 0.03), S.sveti(RUM, 0.7), 0, H * i / 6, 0, drog);
    precka = S.dodaj(new THREE.CylinderGeometry(0.009, 0.009, 1, 6), new THREE.MeshBasicMaterial({ color: RUM, transparent: true, opacity: 0.8 })); precka.castShadow = false;
    // plastnice = nivojske krivulje potenciala
    plMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }); plastnice = [];
    for (let h = 0.25; h < H - 0.01; h += 0.25) { const r = RP + (R0 - RP) * Math.acos(2 * h / H - 1) / PI, m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.011, 6, 120), plMat); m.rotation.x = PI / 2; m.position.y = BASE + h + 0.012; S.sc.add(m); plastnice.push(m); }
    // vrtinec vetra okoli hriba (togo vrtenje: hitrost raste s polmerom, tako kot polje K(−z, x))
    vetMat = new THREE.MeshBasicMaterial({ color: '#e3ccff', transparent: true, opacity: 0.8, toneMapped: false }); const gv = new THREE.SphereGeometry(0.017, 10, 8); gv.scale(7, 1, 1);
    veter = new THREE.InstancedMesh(gv, vetMat, 150); veter.frustumCulled = false; S.sc.add(veter); VET = Array.from({ length: 150 }, () => ({ r: 1.43 + 0.42 * rnd(), f: TAU * rnd(), y: 0.14 + 0.62 * rnd() }));
  },
  ponastavi() {},
  postavi(S, k, T) {
    const { s, u } = k; Z = {};
    // rdeča žoga: bližnjica gor v prizoru 1, potem počiva na vrhu
    const qR = s === 0 ? 0 : s === 1 ? ease((u - 0.04) / 0.52) : 1, qM = s === 0 ? 0 : s === 1 ? ease((u - 0.04) / 0.86) : 1, r = na(pR, qR); zogaR.position.copy(r.p); Z.wR = r.wg;
    let m = na(pM, qM), qN = 0, qK = 0; Z.wM = m.wg;
    if (s >= 3) { qN = s === 3 ? ease((u - 0.07) / 0.8) : 1; m = na(pNazaj, qN); Z.wM += m.wg; }
    if (s >= 5) { qK = s === 5 ? ease((u - 0.1) / 0.82) : 1; m = na(pKrog, qK); Z.wKt = m.wg; Z.wKv = m.ww; }
    zogaM.position.copy(m.p);
    // poti se v uvodu izrišejo od doline do vrha
    const del = (c, a, b) => { const d = c.userData, i0 = Math.round(cl(a) * d.seg) * d.n / d.seg, i1 = Math.round(cl(b) * d.seg) * d.n / d.seg; c.geometry.setDrawRange(i0, i1 - i0); c.visible = i1 > i0; };
    del(cevR, 0, s === 0 ? ramp(u, 0.22, 0.45) : 1); del(cevM, 0, s === 0 ? ramp(u, 0.45, 0.85) : 1); del(cevN, 0, s === 3 ? qN : 0);
    // sila, s katero rineš (vzdolž poti, sorazmerna strmini): rdeča in modra
    const rini = (a, x, q) => { const f = M * G * x.t.y * SC, z = x.p.clone().addScaledVector(x.t, -RB - 0.02); a.postavi(z.clone().addScaledVector(x.t, -f), z); if (!(s === 1 && q > 0.002 && q < 0.998)) a.visible = false; };
    rini(aR, r, qR); rini(aM, na(pM, qM), qM);
    // merilo višine
    const gd = s < 2 ? 0 : s === 2 ? ramp(u, 0.1, 0.32) : s === 3 ? 1 - ramp(u, 0.0, 0.12) : 0; drog.visible = gd > 0.003; drog.scale.y = Math.max(0.001, gd);
    const gp = s === 2 ? ramp(u, 0.32, 0.5) : s === 3 ? 1 - ramp(u, 0.0, 0.1) : 0; precka.visible = gp > 0.01;
    if (precka.visible) { const kon = new THREE.Vector3(0, BASE + H, 0), d = kon.clone().sub(drogVrh).multiplyScalar(gp), L = d.length(); precka.position.copy(drogVrh).addScaledVector(d, 0.5); precka.scale.y = L; precka.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
    plMat.opacity = 0.75 * (s < 4 ? 0 : s === 4 ? ramp(u, 0.12, 0.4) : 1); plastnice.forEach((p) => (p.visible = plMat.opacity > 0.01));
    // vrtinec: veter se dvigne v prizoru 5 in poleže v zadnjem
    const moc = s < 5 ? 0 : s === 5 ? ramp(u, 0.0, 0.16) : 1 - ramp(u, 0.45, 0.9), o = new THREE.Object3D(); veter.visible = moc > 0.01;
    if (veter.visible) { VET.forEach((v, i) => { const f = v.f + 1.15 * T; o.position.set(v.r * Math.cos(f), v.y, v.r * Math.sin(f)); o.rotation.y = -(f + PI / 2); o.scale.setScalar(Math.max(0.001, moc)); o.updateMatrix(); veter.setMatrixAt(i, o.matrix); }); veter.instanceMatrix.needsUpdate = true; }
    const pv = zogaM.position, tv = new THREE.Vector3(-pv.z, 0, pv.x).multiplyScalar(K * 0.11 * (s === 5 ? ramp(u, 0.04, 0.16) : 0)), zv = pv.clone().add(new THREE.Vector3(0, RB + 0.07, 0)); aV.postavi(zv, zv.clone().add(tv)); if (s !== 5) aV.visible = false;
  },
  napisi(S, k) {
    const { s, u } = k, c = S.c;
    if (s === 0) { S.stevec(300, 'bližnjica', fmt(Z.wR) + ' J', RDE, ramp(u, 0.3, 0.42)); S.stevec(780, 'serpentine', fmt(Z.wM) + ' J', MOD, ramp(u, 0.55, 0.67)); }
    if (s === 1) { S.stevec(300, 'bližnjica', fmt(Z.wR) + ' J', RDE); S.stevec(780, 'serpentine', fmt(Z.wM) + ' J', MOD); }
    if (s === 2) { const v = drogVrh.clone().add(new THREE.Vector3(0, 0.22, 0)).project(S.kam), x = Math.min(905, (v.x + 1) * 540), y = (1 - v.y) * 960;
      S.al(ramp(u, 0.32, 0.42), () => { c.font = '900 46px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#0a0d14'; c.lineWidth = 12; const b = 'Δh = ' + fmt(H) + ' m'; c.strokeText(b, x, y); c.fillStyle = RUM; c.fillText(b, x, y); });
      const a = ramp(u, 0.36, 0.46); S.kartica(1190, 210, a); S.al(a, () => S.txt('delo = m · g · Δh', 540, 1252, 58, BEL, 'center', 800)); S.al(ramp(u, 0.62, 0.72), () => S.txt(`${M} kg · ${fmt(G, 2)} m/s² · ${fmt(H)} m = ${fmt(M * G * H)} J`, 540, 1340, 46, RUM, 'center', 800)); }
    if (s === 3) { S.stevec(300, 'rdeča: gor', fmt(Z.wR, 1, true) + ' J', RDE); S.stevec(780, 'modra: gor in dol', fmt(Z.wM, 1, true) + ' J', MOD); }
    if (s === 4) { const a = ramp(u, 0.12, 0.22); S.kartica(1180, 245, a); S.al(a, () => { S.txt('če je  v = grad u  (u je potencial):', 540, 1220, 36, SIV, 'center', 700); const y = 1296, v = 60; let x = 230; S.integral(x, y, v * 1.5, 1, RUM); S.txt('C', x + 6, y + v * 1.0, v * 0.42, RUM, 'center', 700); x += v * 0.55; S.txt('v · dr  =  u(Q) − u(P)', x, y, v, RUM, 'left', 800); });
      S.al(ramp(u, 0.72, 0.8), () => { const y = 1382, v = 46; S.txt('sklenjena C:', 300, y, 40, SIV, 'left', 700); S.integral(580, y, v * 1.5, 1, ZEL, true); S.txt('v · dr = 0', 625, y, v, ZEL, 'left', 800); }); }
    if (s === 5) { S.stevec(300, 'teža: en krog', fmt(Z.wKt, 1) + ' J', SIV, ramp(u, 0.08, 0.16)); S.stevec(780, 'veter: en krog', fmt(Z.wKv, 1, true) + ' J', VIJ, ramp(u, 0.08, 0.16)); }
    if (s === 6) S.kljukice([['potencialno:  v = grad u  ⇒  rot v = 0', 0.06], ['rot v = 0 je potreben pogoj', 0.3], ['zadosten: D enostavno povezano', 0.5], ['potem je integral neodvisen od poti', 0.75]], u, 1195);
  },
};
