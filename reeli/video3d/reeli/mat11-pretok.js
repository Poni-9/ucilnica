// MAT III · ploskovni integral vektorskega polja = pretok. Metafora: dež iz oblaka pada skozi obroč na vilicah nad koritom;
// kapljice štejemo v simulaciji. Normala kaže na stran, kjer dež izstopi (navzdol), zato je pretok pozitiven.
import { THREE, RUM, BEL, MOD, ZEL, RDE, SIV, PI, TAU, cl, ramp, pop, rnd } from '../studio.js';
const CY = 2.3, RO = 0.85, YO = 3.6, YK = 1.34, HIT = 3.2, Q = 18, OX = 1.25, OZ = 1.0;   // Q = kapljic na enoto ploščine na sekundo
const X = new THREE.Vector3(1, 0, 0), GOR = new THREE.Vector3(0, 1, 0), C = new THREE.Vector3(0, CY, 0), F = 'Inter, system-ui, sans-serif';
let obroc, kaplje, bliski, pljuski, nP, vP, mreza, mrezaPolna, normale = [], R, gZadnji = -1;
const barve = [new THREE.Color('#9fd0ff'), new THREE.Color(RUM), new THREE.Color(ZEL)];
// kot med normalo obroča in dežjem [rad]
const kot = ({ s, u }) => (s < 2 ? 0 : s === 2 ? (PI / 3) * ramp(u, 0.08, 0.24) + (PI / 6) * ramp(u, 0.32, 0.5) : s === 3 ? PI / 2 - (PI / 3) * ramp(u, 0.08, 0.4) - (PI / 6) * ramp(u, 0.72, 0.95) : 0);
const rast = ({ s, u }) => (s < 4 ? 0 : s === 4 ? ramp(u, 0.1, 0.5) : 1);   // kolikšen del mreže je že odvit z obroča navzdol
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const stev = (x, d = 2) => x.toFixed(d).replace('.', ',').replace('-', '−');
function vrsta(S, y, v, deli) {   // formula v eni vrsti: ['besedilo', barva] | ['besedilo', barva, 'sub'] | ['∫', barva, n, sklenjen, indeks]
  const c = S.c, W = deli.map((d) => { if (d[0] === '∫') return v * (d[2] === 2 ? 1.0 : 0.7); c.font = `800 ${d[2] === 'sub' ? v * 0.55 : v}px ${F}`; return c.measureText(d[0]).width; });
  let x = 540 - W.reduce((a, b) => a + b, 0) / 2;
  deli.forEach((d, i) => { if (d[0] === '∫') { S.integral(x + W[i] * 0.42, y, v * 1.5, d[2], d[1], d[3]); if (d[4]) S.txt(d[4], x + W[i] * 0.46, y + v * 1.02, v * 0.42, d[1], 'center', 700); } else if (d[2] === 'sub') S.txt(d[0], x, y + v * 0.3, v * 0.55, d[1], 'left', 800); else S.txt(d[0], x, y, v, d[1], 'left', 800); x += W[i]; });
}
export default {
  znacka: 'UČILNICA · MAT III · 11', ozadje: '#0f141d', tla: '#222a36', sonce: 2.4, okolje: 0.5,
  naslovi: [['KOLIKO DEŽJA', 'UJAME OBROČ?'], ['ŠTEJ KAPLJICE', 'NA SEKUNDO'], ['NAGNI', 'OBROČ'], ['PRETOK', 'ŠTEJE KOSINUS'], ['UKRIVLJENA', 'PLOSKEV?'], ['PLOSKOVNI INTEGRAL', 'VEKTORSKEGA POLJA'], ['PRIMER', 'IN PAST']],
  kamera: (k, T) => ({ R: 15, h: 5.4, cilj: 2.37, hitrost: 0, a0: 1.0 + 0.28 * Math.sin(T * 0.21) }),
  zgradi(S) {
    // korito na stebru (ponor), vilice z osjo, obroč z ročico
    S.dodaj(new THREE.CylinderGeometry(0.3, 0.55, YK - 0.1, 40), S.temno, 0, (YK - 0.1) / 2, 0);
    S.dodaj(new THREE.CylinderGeometry(1.72, 1.6, 0.16, 64), S.snov('#39465a', { metalness: 0.5, roughness: 0.4 }), 0, YK - 0.1, 0);
    S.dodaj(new THREE.CylinderGeometry(1.65, 1.65, 0.02, 64), new THREE.MeshPhysicalMaterial({ color: '#2a6aa8', roughness: 0.12, metalness: 0.1 }), 0, YK - 0.015, 0);
    const kov = S.snov('#aeb7c6', { metalness: 0.8, roughness: 0.3 });
    for (const x of [-1, 1]) { S.dodaj(new THREE.CylinderGeometry(0.04, 0.05, CY - YK + 0.12, 14), kov, x * (RO + 0.19), (CY + YK + 0.08) / 2, 0); S.dodaj(new THREE.SphereGeometry(0.075, 16, 12), kov, x * (RO + 0.19), CY, 0); }
    obroc = new THREE.Group(); obroc.position.copy(C); S.sc.add(obroc);
    const tor = S.dodaj(new THREE.TorusGeometry(RO, 0.045, 14, 96), S.les, 0, 0, 0, obroc); tor.rotation.x = PI / 2;
    const os = S.dodaj(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 10), kov, 0, 0, 0, obroc); os.rotation.z = PI / 2; os.position.x = RO + 0.1; const os2 = os.clone(); os2.position.x = -RO - 0.1; obroc.add(os2);
    const roc = S.dodaj(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 10), kov, RO + 0.3, 0, 0.15, obroc); roc.rotation.x = PI / 2; S.dodaj(new THREE.SphereGeometry(0.07, 16, 12), S.snov(RDE), RO + 0.3, 0, 0.34, obroc);
    // oblak (izvor)
    const om = S.snov('#8d98ab', { roughness: 1 }); nastaviOblak(S, om);
    kaplje = S.delci(320, 0.04, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); bliski = S.bliski(70); pljuski = S.bliski(60);
    nP = S.puscica(RUM, 0.05); vP = S.puscica(MOD, 0.034);
    // mreža: spodnja polsfera, napeta na obroč
    mrezaPolna = S.dodaj(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.2, flatShading: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.5 }), 0, CY, 0);
    mreza = S.dodaj(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#e8eefc', wireframe: true, transparent: true, opacity: 0.75 }), 0, CY, 0); mreza.castShadow = false;
    const vrste = [[6, 0], [6, 1], [4, 0], [3, 1]];
    vrste.forEach(([n, zam], j) => { const th = PI / 2 + (j + 0.5) * PI / 8; for (let i = 0; i < n; i++) { const fi = (Math.round((i * 12) / n) + zam + 0.5) * TAU / 12; normale.push({ th, smer: new THREE.Vector3(-Math.cos(fi) * Math.sin(th), Math.cos(th), Math.sin(fi) * Math.sin(th)), p: S.puscica(RUM, 0.022) }); } });
  },
  ponastavi() { R = { zaloga: 0, i: 0, skupaj: 0, casiO: [], casiM: [], pl: 0 }; kaplje.pocisti(); bliski.pocisti(); pljuski.pocisti(); },
  korak(S, dt, k) {
    const n = new THREE.Vector3(0, -1, 0).applyAxisAngle(X, kot(k)), g = rast(k), p0 = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
    R.zaloga += Q * 4 * OX * OZ * dt;   // enakomeren dež: Q kapljic na enoto ploščine na sekundo
    while (R.zaloga >= 1) { R.zaloga -= 1; const d = kaplje.prost(); if (!d) break; R.i++; d.p.set((halton(R.i, 2) * 2 - 1) * OX, YO - HIT * dt * rnd(), (halton(R.i, 3) * 2 - 1) * OZ); d.v.set(0, -HIT, 0); d.st = 0; d.ziv = true; d.faza = 0; }
    for (const d of kaplje.D) { if (!d.ziv) continue; p0.copy(d.p); d.p.addScaledVector(d.v, dt); d.st += dt; d.vel = cl((YO - 0.22 - d.p.y) * 6);   // stalna končna hitrost, navpično
      const s0 = a.subVectors(p0, C).dot(n), s1 = b.subVectors(d.p, C).dot(n);
      if (!d.faza && s0 < 0 && s1 >= 0) { a.copy(p0).lerp(d.p, s0 / (s0 - s1)); if (a.distanceTo(C) < RO) { d.faza = 1; R.skupaj++; R.casiO.push(S.simT); bliski.sprozi(a, n, RUM, 0.5); } }
      if (g > 0 && d.faza === 1 && d.p.y < CY && d.p.distanceTo(C) >= RO) { b.subVectors(d.p, C).normalize(); if (Math.acos(cl(-b.y, -1, 1)) >= (1 - g) * PI / 2) { d.faza = 2; R.casiM.push(S.simT); bliski.sprozi(a.copy(C).addScaledVector(b, RO), b, ZEL, 0.5); } else d.faza = 3; }
      if (d.p.y <= YK) { d.ziv = false; if (R.pl++ % 3 === 0) pljuski.sprozi(a.set(d.p.x, YK, d.p.z), GOR, '#cfe6ff', 0.4); } }   // ponor: korito
    for (const c of [R.casiO, R.casiM]) while (c.length && c[0] <= S.simT - 1) c.shift();
    bliski.korak(dt); pljuski.korak(dt);
  },
  postavi(S, k) {
    const { s, u } = k, th = kot(k), n = new THREE.Vector3(0, -1, 0).applyAxisAngle(X, th), g = rast(k);
    obroc.rotation.x = th;
    const ln = 0.8 * (s === 0 ? 0 : s === 1 ? ramp(u, 0.22, 0.4) : s < 4 ? 1 : s === 4 ? 1 - ramp(u, 0, 0.1) : 0), lv = 1.15 * (s < 1 ? 0 : s === 1 ? ramp(u, 0.62, 0.8) : s < 4 ? 1 : s === 4 ? 1 - ramp(u, 0, 0.1) : 0);
    nP.postavi(C, C.clone().addScaledVector(n, ln)); vP.postavi(C, new THREE.Vector3(0, CY - lv, 0));
    mreza.visible = mrezaPolna.visible = g > 0.01;
    if (g > 0.01 && Math.abs(g - gZadnji) > 1e-4) { gZadnji = g; mreza.geometry.dispose(); mreza.geometry = mrezaPolna.geometry = new THREE.SphereGeometry(RO, 12, 4, 0, TAU, PI / 2, g * PI / 2); }
    const obr = s === 6 ? ramp(u, 0.8, 0.93) : 0;   // na koncu: obrnjena normala
    normale.forEach((q, i) => { const odvito = (q.th - PI / 2) < g * PI / 2 - 0.15, a = s === 4 ? ramp(u, 0.5 + 0.012 * i, 0.6 + 0.012 * i) : s > 4 ? 1 : 0, L = odvito ? 0.36 * a * (1 - 2 * obr) : 0, od = q.smer.clone().multiplyScalar(RO).add(C);
      q.p.children[0].material.color.set(obr > 0.5 ? RDE : RUM); q.p.children[0].material.emissive.set(obr > 0.5 ? RDE : RUM); q.p.postavi(od, od.clone().addScaledVector(q.smer, L)); });
    kaplje.osvezi(); kaplje.D.forEach((d, i) => kaplje.im.setColorAt(i, barve[d.faza === 3 ? 1 : d.faza || 0])); kaplje.im.instanceColor.needsUpdate = true;
  },
  napisi(S, k) {
    const { s, u } = k, st = Math.round((kot(k) * 180) / PI), okno = Math.abs(kot(k) - kot({ s, u: u - 0.03 })) > 1e-4 ? 0.6 : 1, na = (c) => Math.round(c.filter((t) => t > S.simT - okno).length / okno), nO = na(R.casiO), nM = na(R.casiM);   // izmerjeno: zadnja sekunda (med nagibanjem zadnjih 0,6 s)
    if (s === 0) S.al(ramp(u, 0.4, 0.55), () => { S.okv(325, 1240, 430, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); S.txt('kapljic na sekundo', 540, 1284, 34, SIV, 'center', 700); S.txt('?', 540, 1356, 96, RUM, 'center', 900); });
    if (s === 1) { S.stevec(300, 'skozi obroč skupaj', R.skupaj, BEL, 1, 1240); S.stevec(780, 'kapljic na sekundo', nO, RUM, 1, 1240); }
    if (s === 2) { S.stevec(300, 'kot φ: normala – dež', st + '°', BEL, 1, 1240); S.stevec(780, 'kapljic na sekundo', nO, RUM, 1, 1240); }
    if (s === 3) { const a = ramp(u, 0.1, 0.2); S.kartica(1180, 240, a); S.al(a, () => { vrsta(S, 1252, 56, [['pretok = ', BEL], ['V · υ · A', RUM], [' = ', BEL], ['|V| · A · cos φ', MOD]]);
        S.txt(`φ = ${st}°      cos φ = ${stev(Math.cos(kot(k)))}      ${nO} kapljic na sekundo`, 540, 1356, 36, SIV, 'center', 700); }); }
    if (s === 4) { const a = ramp(u, 0.55, 0.65); S.stevec(300, 'skozi obroč na sekundo', nO, RUM, a, 1240); S.stevec(780, 'skozi mrežo na sekundo', nM, ZEL, a, 1240); }
    if (s === 5) { const a = ramp(u, 0.12, 0.22); S.kartica(1180, 240, a); S.al(a, () => { vrsta(S, 1262, 58, [['∫', RUM, 2, false, 'S'], ['V · dS', RUM], ['  =  ', BEL], ['∫', MOD, 2, false, 'D'], ['V · (r', MOD], ['u', MOD, 'sub'], [' × r', MOD], ['v', MOD, 'sub'], [') du dv', MOD]]);
        S.txt('pretok skozi S', 265, 1378, 32, RUM, 'center', 700); S.txt('ploščica: normala × ploščina', 730, 1378, 32, MOD, 'center', 700); }); }
    if (s === 6) { const a = ramp(u, 0.06, 0.14); S.kartica(1160, 260, a); S.al(a, () => S.txt('V = (0, 0, −1),  spodnja polsfera,  υ navzven', 540, 1212, 38, BEL, 'center', 700));
      S.al(ramp(u, 0.33, 0.4), () => vrsta(S, 1286, 58, [['∫', RUM, 2, false, 'S'], ['V · dS = πR²', RUM], ['  = raven krog', SIV]]));
      S.al(ramp(u, 0.8, 0.9), () => S.txt('obrnjena normala:  −πR²', 540, 1380, 40, RDE, 'center', 800)); }
  },
};
function nastaviOblak(S, om) {
  const g = new THREE.Group(); g.position.set(0, YO + 0.12, 0); S.sc.add(g);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const m = S.dodaj(new THREE.SphereGeometry(0.5 + 0.08 * ((i * 7 + j * 3) % 3), 24, 16), om, (i - 1.5) * 0.72, 0.05 * ((i + j) % 2), (j - 1) * 0.68, g); m.scale.y = 0.55; }
  for (const [x, z] of [[-0.5, 0.2], [0.45, -0.25]]) { const m = S.dodaj(new THREE.SphereGeometry(0.55, 24, 16), om, x, 0.16, z, g); m.scale.y = 0.6; }
}
