// MAT III · Gradient in smerni odvod. Metafora: travnat hrib z = f(x, y) = 6 − x² − 2y² na leseni plošči; žoga se v gosti travi
// (močno dušenje) kotali po najstrmejši poti navzdol, gradient je puščica najstrmeje navzgor, smerni odvod je strmina v smeri b.
import { THREE, RUM, BEL, MOD, ZEL, RDE, SIV, PI, TAU, F, cl, ramp, ease, lerp } from '../studio.js';
// --- matematika (enote funkcije) ---
const f = (x, y) => 6 - x * x - 2 * y * y, grad = (x, y) => [-2 * x, -4 * y];
const T0 = [1, 1], G0 = grad(...T0), NG = Math.hypot(...G0), KG = Math.atan2(G0[1], G0[0]), BP = [4 / 5, 3 / 5], KB = Math.atan2(BP[1], BP[0]);
const P0 = [0.35, 0.1225];                       // začetek žoge: leži na krivulji y = x², ki je najstrmejša pot skozi T0(1, 1)
const TOCKE = [[Math.sqrt(3), 0], [0, Math.sqrt(1.5)]];  // še dve točki na isti plastnici f = 3 (različna strmina, obakrat pravokotno na plastnico)
// --- svet ---
const M = 0.36, HZ = 0.125, KA = HZ / M, Y0 = 1.5, RZ = 0.075, AG = 0.06, LB = 0.34;   // merilo x,y; merilo višine; rob plošče; polmer žoge; merilo puščice grad; dolžina b
const GT = 3, DUS = 10, DUS_LES = 1.5, TREN = 0.05;                                       // "teža", dušenje v travi, dušenje in trenje na lesu
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const svet = (x, y, dv = 0) => v3(M * x, Y0 + HZ * f(x, y) + dv, -M * y);
const normala = (x, y) => { const [gx, gy] = grad(x, y); return v3(-KA * gx, 1, KA * gy).normalize(); };
const tangenta = (x, y, dx, dy, dol) => { const [gx, gy] = grad(x, y); return v3(dx, KA * (gx * dx + gy * dy), -dy).multiplyScalar(dol); };   // vektor v tangentni ravnini nad vodoravno smerjo (dx, dy)
const st = (x, n = 2) => x.toFixed(n).replace('.', ',').replace('-', '−');
let ravna, ravnaMat, ravnaKonec, hrib, zoga, klin, sled, plastnice, plMat, plT0, plT0Mat, pGrad, pDod, pB, R, klinDno;

function mojaPuscica(S, barva, deb) {   // kot S.puscica, a glava se pomanjša pri kratkih puščicah (gradient blizu vrha je kratek)
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: barva, roughness: 0.4, emissive: barva, emissiveIntensity: 0.45 });
  const steblo = new THREE.Mesh(new THREE.CylinderGeometry(deb, deb, 1, 14), mat), konica = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 18), mat); steblo.castShadow = konica.castShadow = true; g.add(steblo, konica); S.sc.add(g);
  g.postavi = (od, vek) => { const L = vek.length(); g.visible = L > 0.02; if (!g.visible) return; const hl = Math.min(deb * 6, L * 0.5), hr = hl * 0.45; g.position.copy(od); g.quaternion.setFromUnitVectors(v3(0, 1, 0), vek.clone().normalize());
    steblo.scale.set(Math.min(1, hr / deb * 0.5), L - hl, Math.min(1, hr / deb * 0.5)); steblo.position.y = (L - hl) / 2; konica.scale.set(hr, hl, hr); konica.position.y = L - hl / 2; g.konec = od.clone().add(vek); };
  return g;
}
const kotB = (k) => { const { s, u } = k; if (s < 3) return KG; if (s === 3) return KG + TAU * ease((u - 0.36) / 0.6); if (s === 4) return KG + PI / 2 * ramp(u, 0.74, 0.88); if (s === 5) return lerp(KG + PI / 2, KB, ramp(u, 0.36, 0.47)); return KB; };
const dolB = (k) => { const { s, u } = k; if (s < 3) return 0; if (s === 3) return ramp(u, 0.1, 0.24); if (s === 6) return 1 + 0.45 * ramp(u, 0.34, 0.44) - 0.45 * ramp(u, 0.5, 0.6); return 1; };
const dolDod = (k) => { const { s, u } = k; return s === 2 ? ramp(u, 0.54, 0.7) : s === 3 ? 1 - ramp(u, 0.02, 0.12) : s === 6 ? ramp(u, 0.64, 0.78) : 0; };

export default {
  znacka: 'UČILNICA · MAT III · 08', ozadje: '#10151f', tla: '#252d3a', sonce: 2.6, okolje: 0.5,
  naslovi: [['KAM SE BO', 'ZAKOTALILA?'], ['PO NAJSTRMEJŠI', 'POTI NAVZDOL'], ['GRADIENT', 'NAJSTRMEJE NAVZGOR'], ['STRMINA', 'V DRUGI SMERI?'], ['SMERNI ODVOD', null], ['PRIMER', 'T₀(1, 1)'], ['NA IZPITU', 'PAZI']],
  kamera: (k) => { const g = k.s === 1 ? ramp(k.u, 0.04, 0.4) * (1 - ramp(k.u, 0.8, 1)) : 0; return { R: 8.6 - 2.4 * g, h: 5.6 + 4.6 * g, cilj: 1.35 + 0.15 * g, a0: 1.7, hitrost: 0.015 }; },   // med kotaljenjem pogled bolj od zgoraj, da se vidi ukrivljena pot,
  zgradi(S) {
    // podstavek + lesena plošča z robom
    S.dodaj(new THREE.CylinderGeometry(0.5, 0.72, Y0 - 0.08, 40), S.temno, 0, (Y0 - 0.08) / 2, 0);
    S.dodaj(new THREE.CylinderGeometry(1.24, 1.24, 0.08, 72), S.les, 0, Y0 - 0.04, 0);
    const rob = S.dodaj(new THREE.TorusGeometry(1.22, 0.03, 10, 90), S.les, 0, Y0 + 0.005, 0); rob.rotation.x = PI / 2;
    // hrib: mreža v eliptičnih koordinatah, višina HZ·f, barva po višini
    const NR = 44, NS = 120, poz = [], bar = [], ind = [], a = Math.sqrt(6), b = Math.sqrt(3), c1 = new THREE.Color('#2c7a43'), c2 = new THREE.Color('#86c25a'), c3 = new THREE.Color('#cfe08a'), c4 = new THREE.Color('#eef2c0'), cc = new THREE.Color();
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NS; j++) { const ro = i / NR, t = j / NS * TAU, x = a * ro * Math.cos(t), y = b * ro * Math.sin(t), p = svet(x, y), h = f(x, y) / 6; poz.push(p.x, p.y, p.z);
      if (h < 0.55) cc.lerpColors(c1, c2, h / 0.55); else if (h < 0.85) cc.lerpColors(c2, c3, (h - 0.55) / 0.3); else cc.lerpColors(c3, c4, (h - 0.85) / 0.15); bar.push(cc.r, cc.g, cc.b); }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const p = i * (NS + 1) + j, q = p + NS + 1; ind.push(p, p + 1, q, q, p + 1, q + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(bar, 3)); geo.setIndex(ind); geo.computeVertexNormals();
    hrib = S.dodaj(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
    // plastnice f = 1 … 5 (elipse); tista skozi T0 (f = 3) ima še svetel sloj
    const elipsa = (L, deb) => { const tt = []; for (let j = 0; j < 90; j++) { const t = j / 90 * TAU; tt.push(svet(Math.sqrt(6 - L) * Math.cos(t), Math.sqrt((6 - L) / 2) * Math.sin(t), 0.004)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tt, true), 180, deb, 6, true); };
    plMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false }); plastnice = [1, 2, 3, 4, 5].map((L) => S.dodaj(elipsa(L, 0.006), plMat));
    plT0Mat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }); plT0 = S.dodaj(elipsa(3, 0.012), plT0Mat);
    // oznaka točke T0 (narisan obroč na travi)
    const oz = S.dodaj(new THREE.RingGeometry(0.03, 0.055, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }), 0, 0, 0); oz.position.copy(svet(...T0)).addScaledVector(normala(...T0), 0.008); oz.quaternion.setFromUnitVectors(v3(0, 0, 1), normala(...T0)); oz.castShadow = false;
    // žoga z vzorcem (da se vidi kotaljenje)
    const tk = document.createElement('canvas'); tk.width = 256; tk.height = 128; const g = tk.getContext('2d'); g.fillStyle = '#ff5a4a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffffff'; g.fillRect(0, 50, 256, 28); for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 20, 0, 24, 128);
    const tx = new THREE.CanvasTexture(tk); tx.colorSpace = THREE.SRGBColorSpace; zoga = S.dodaj(new THREE.SphereGeometry(RZ, 36, 24), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.35 }));
    // klin, ki drži žogo: stoji tik pod njo v smeri najstrmejšega spusta
    const [gx, gy] = grad(...P0), ng = Math.hypot(gx, gy), sr = svet(...P0).addScaledVector(normala(...P0), RZ), kp = v3(sr.x + (-gx / ng) * (RZ + 0.024), 0, sr.z - (-gy / ng) * (RZ + 0.024));
    klinDno = sr.y + 0.05 - 0.2; klin = S.dodaj(new THREE.CylinderGeometry(0.022, 0.022, 0.4, 14), S.snov('#8b5a2b', { roughness: 0.6 }), kp.x, klinDno, kp.z);
    // narisana ravna črta "naravnost od vrha" skozi začetek žoge (za primerjavo s pravo potjo)
    ravnaMat = new THREE.MeshBasicMaterial({ color: '#ff8f7d', transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false }); ravna = S.delci(40, 0.012, ravnaMat);
    { const tk = Math.sqrt(6 / (P0[0] * P0[0] + 2 * P0[1] * P0[1])); ravna.D.forEach((d, i) => { const q = lerp(1.25, tk * 0.99, i / 39); d.p.copy(svet(P0[0] * q, P0[1] * q, 0.004)); d.ziv = true; }); ravna.osvezi(); ravnaKonec = svet(P0[0] * tk * 0.6, P0[1] * tk * 0.6); }
    sled = S.delci(170, 0.014, new THREE.MeshBasicMaterial({ color: '#fff3c4', toneMapped: false }));
    pGrad = mojaPuscica(S, RUM, 0.022); pDod = TOCKE.map(() => mojaPuscica(S, RUM, 0.022)); pB = mojaPuscica(S, MOD, 0.016);
  },
  ponastavi() { R = { p: [...P0], v: [0, 0], nacin: 0, dy: 0.42, vy: 0, klin: 0, spuscena: false, miruje: false, c: v3(), q: new THREE.Quaternion(), zadnja: null, fz: f(...P0), sz: Math.hypot(...grad(...P0)) }; sled.pocisti(); R.c.copy(svet(...P0)).addScaledVector(normala(...P0), RZ); },
  korak(S, dt, k) {
    const prej = R.c.clone(); let n = v3(0, 1, 0);
    // žogo položiš: pade z majhne višine in obleži ob klinu
    if (R.dy > 0 || R.vy !== 0) { R.vy -= 9.8 * dt; R.dy += R.vy * dt; if (R.dy <= 0) { R.dy = 0; R.vy = Math.abs(R.vy) > 0.6 ? -0.3 * R.vy : 0; } }
    // klin se umakne v hrib, šele potem se žoga sprosti
    if ((k.s === 0 && k.u > 0.9) || k.s > 0) R.klin = Math.min(1, R.klin + dt / 0.8); if (R.klin >= 1) R.spuscena = true;
    if (R.spuscena && !R.miruje) {
      if (R.nacin === 0) {   // na pobočju: sila teže vzdolž pobočja (−grad f) in močno dušenje trave
        const [gx, gy] = grad(...R.p), q = 1 + KA * KA * (gx * gx + gy * gy); R.v[0] += (-GT * gx / q - DUS * R.v[0]) * dt; R.v[1] += (-GT * gy / q - DUS * R.v[1]) * dt; R.p[0] += R.v[0] * dt; R.p[1] += R.v[1] * dt;
        n = normala(...R.p); const c = svet(...R.p).addScaledVector(n, RZ);
        if (c.y - Y0 < RZ) { R.nacin = 1; R.p = [c.x / M, -c.z / M]; } else { R.c.copy(c); R.fz = f(...R.p); R.sz = Math.hypot(...grad(...R.p)); }
      }
      if (R.nacin === 1) {   // na ravni leseni plošči: samo še upor in trenje, dokler se ne ustavi
        const hit = Math.hypot(...R.v); if (hit < 0.012) { R.miruje = true; R.v = [0, 0]; } else { const a = DUS_LES + TREN / hit; R.v[0] -= a * R.v[0] * dt; R.v[1] -= a * R.v[1] * dt; R.p[0] += R.v[0] * dt; R.p[1] += R.v[1] * dt; }
        R.c.set(M * R.p[0], Y0 + RZ, -M * R.p[1]); n.set(0, 1, 0); R.fz = 0; R.sz = 0;
      }
      const d = R.c.clone().sub(prej), L = d.length(); if (L > 1e-6) R.q.premultiply(new THREE.Quaternion().setFromAxisAngle(n.clone().cross(d).normalize(), L / RZ));
      const dot = R.c.clone().addScaledVector(n, -RZ + 0.004); if (!R.zadnja || dot.distanceTo(R.zadnja) > 0.026) { const s = sled.prost(); if (s) { s.p.copy(dot); s.ziv = true; s.vel = 1; R.zadnja = dot; } }
    }
  },
  postavi(S, k) {
    const { s, u } = k;
    zoga.position.copy(R.c); zoga.position.y += R.dy; zoga.quaternion.copy(R.q); klin.position.y = klinDno - 0.3 * ease(R.klin); sled.osvezi();
    ravnaMat.opacity = 0.22 + 0.7 * (s === 1 ? ramp(u, 0, 0.1) : s === 2 ? 1 - ramp(u, 0, 0.12) : 0);
    plMat.opacity = 0.3 + (s === 2 ? 0.5 * ramp(u, 0.76, 0.86) : 0); plT0Mat.opacity = s === 2 ? ramp(u, 0.76, 0.86) : s > 2 ? 1 : 0; plT0.visible = plT0Mat.opacity > 0.01;
    const kg = s < 2 ? 0 : s === 2 ? ramp(u, 0.17, 0.42) : 1, t0 = svet(...T0).addScaledVector(normala(...T0), 0.03);
    pGrad.postavi(t0, tangenta(...T0, ...G0, AG * kg));
    const kd = dolDod(k); TOCKE.forEach((p, i) => pDod[i].postavi(svet(...p).addScaledVector(normala(...p), 0.03), tangenta(...p, ...grad(...p), AG * kd)));
    const kb = kotB(k); pB.postavi(svet(...T0).addScaledVector(normala(...T0), 0.045), tangenta(...T0, Math.cos(kb), Math.sin(kb), LB * dolB(k)));
  },
  napisi(S, k) {
    const { s, u } = k, c = S.c;
    const na = (v) => { const q = v.clone().project(S.kam); return [(q.x + 1) * 540, (1 - q.y) * 960]; };
    const oznaka = (bes, v, dx, dy, barva, a = 1, vel = 40) => S.al(a, () => { const [x, y] = na(v); c.font = `900 ${vel}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,10,16,.92)'; c.lineWidth = 10; c.strokeText(bes, x + dx, y + dy); c.fillStyle = barva; c.fillText(bes, x + dx, y + dy); });
    const kb = kotB(k), b = [Math.cos(kb), Math.sin(kb)], sm = G0[0] * b[0] + G0[1] * b[1], fi = Math.acos(cl(sm / NG, -1, 1)) * 180 / PI;
    // oznake ob telesih
    if (s >= 2) { oznaka('T₀', svet(...T0), 58, 30, BEL, s === 2 ? ramp(u, 0.1, 0.2) : 1, 36); if (pGrad.visible) oznaka('grad f', pGrad.konec, -78, -22, RUM, s === 2 ? ramp(u, 0.36, 0.46) : 1); }
    if (s >= 3 && pB.visible) oznaka('b', pB.konec, 30, -16, MOD, s === 3 ? ramp(u, 0.2, 0.3) : 1, 46);
    if (s === 1) oznaka('naravnost?', ravnaKonec, -125, 0, '#ff8f7d', ramp(u, 0.04, 0.14) * (1 - ramp(u, 0.9, 1)), 36);
    // kartice
    if (s === 0) S.al(ramp(u, 0.52, 0.62), () => { S.okv(330, 1232, 420, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); S.txt('smer kotaljenja', 540, 1276, 34, SIV, 'center', 700); S.txt('?', 540, 1348, 96, RUM, 'center', 900); });
    if (s === 1) { S.stevec(300, 'višina f', st(R.fz), BEL); S.stevec(780, 'strmina |grad f|', st(R.sz), RUM, ramp(u, 0.3, 0.4)); }
    if (s === 2) { const a = ramp(u, 0.42, 0.52); S.kartica(1150, 250, a); S.al(a, () => { const v = 76, y = 1238; let x = 232; x += S.txt('grad f', x, y, v, RUM, 'left', 800) + 26; x += S.txt('= (', x, y, v, BEL, 'left', 800) + 10; x += S.txt('f', x, y, v, RUM, 'left', 800); x += S.txt('x', x + 4, y + 26, 44, RUM, 'left', 800) + 10; x += S.txt(', ', x, y, v, BEL, 'left', 800); x += S.txt('f', x, y, v, RUM, 'left', 800); x += S.txt('y', x + 4, y + 26, 44, RUM, 'left', 800) + 10; S.txt(')', x, y, v, BEL, 'left', 800); });
      S.al(ramp(u, 0.56, 0.66), () => S.txt('dolžina = strmina', 310, 1346, 36, RUM, 'center', 700)); S.al(ramp(u, 0.8, 0.9), () => S.txt('⟂ na plastnico', 780, 1346, 36, BEL, 'center', 700)); }
    if (s === 3) { const a = ramp(u, 0.24, 0.34); S.stevec(300, 'kot med b in grad f', Math.round(fi) + '°', BEL, a); S.stevec(780, 'strmina v smeri b', st(sm), MOD, a); }
    if (s === 4) { const a = ramp(u, 0.06, 0.16); S.kartica(1150, 270, a); S.al(a, () => { const v = 62, y = 1240; let x = 150; S.txt('df', x + 34, y - 36, 50, MOD, 'center', 800); S.txt('db', x + 34, y + 36, 50, MOD, 'center', 800); S.okv(x, y - 3, 68, 6, 3, MOD); x += 84; x += S.txt('(r₀)', x, y, v, MOD, 'left', 800) + 22; x += S.txt('=', x, y, v, BEL, 'left', 800) + 22; x += S.txt('grad f(r₀)', x, y, v, RUM, 'left', 800) + 20; x += S.txt('·', x, y, v, BEL, 'left', 800) + 20; S.txt('b', x, y, v, MOD, 'left', 900); });
      S.al(ramp(u, 0.56, 0.66), () => S.txt('b ∥ grad f:  ' + st(NG), 310, 1366, 38, RUM, 'center', 800)); S.al(ramp(u, 0.86, 0.94), () => S.txt('b ∥ plastnica:  0', 780, 1366, 38, BEL, 'center', 800)); }
    if (s === 5) { S.kartica(1130, 290, ramp(u, 0.03, 0.1));
      S.al(ramp(u, 0.03, 0.1), () => S.txt('f = 6 − x² − 2y²,   T₀(1, 1)', 540, 1186, 46, BEL, 'center', 800));
      S.al(ramp(u, 0.2, 0.28), () => S.txt(`grad f = (−2x, −4y) = (${st(G0[0], 0)}, ${st(G0[1], 0)})`, 540, 1252, 46, RUM, 'center', 800));
      S.al(ramp(u, 0.4, 0.48), () => S.txt('b = (4/5, 3/5),   |b| = ' + st(Math.hypot(...BP), 0), 540, 1318, 46, MOD, 'center', 800));
      S.al(ramp(u, 0.7, 0.78), () => S.txt(`df/db = −8/5 − 12/5 = ${st(G0[0] * BP[0] + G0[1] * BP[1], 0)}`, 540, 1384, 46, ZEL, 'center', 800)); }
    if (s === 6) S.kljukice([['f odvedljivo skalarno polje', 0.18], ['b enotski: b = a / |a|', 0.4], ['grad f je vektor, df/db je število', 0.68]], u, 1180);
  },
};
