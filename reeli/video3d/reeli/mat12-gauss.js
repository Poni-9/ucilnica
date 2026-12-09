// MAT III · Gaussov izrek. Metafora: žarnica v stekleni škatli; svetloba je pravi izvir, zato je fizikalno smiselno šteti, kar pride ven.
import { THREE, RUM, BEL, MOD, ZEL, RDE, SIV, PI, TAU, cl, ramp, pop, rnd } from '../studio.js';
const CY = 2.25, TOPLA = '#ffd27a';
let skatla, pregMat, pregrade, zarnica, zarMat, krogla, valj, fotoni, bliski, R;
const oblika = (k) => (k.s !== 4 ? 'k' : k.u < 0.3 ? 'k' : k.u < 0.62 ? 'o' : 'v');
export default {
  znacka: 'UČILNICA · MAT III · 12', ozadje: '#10151f', tla: '#252d3a', sonce: 1.7, okolje: 0.4,
  naslovi: [['KAKO MOČNA', 'JE ŽARNICA?'], ['PREŠTEJ,', 'KAR PRIDE VEN'], ['PREGRADE', 'SE IZNIČIJO'], ['GAUSSOV IZREK', null], ['OBLIKA', 'NI POMEMBNA'], ['PRIMER', 'v = (x, y, z)'], ['NA IZPITU', 'POGOJI']],
  zgradi(S) {
    S.dodaj(new THREE.CylinderGeometry(0.55, 0.75, CY - 1, 40), S.temno, 0, (CY - 1) / 2, 0);
    skatla = new THREE.Group(); skatla.position.y = CY; S.sc.add(skatla);
    S.dodaj(new THREE.BoxGeometry(2, 2, 2), S.steklo(), 0, 0, 0, skatla); S.okvirKocke(2, S.les, skatla);
    pregMat = new THREE.MeshStandardMaterial({ color: RUM, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    pregrade = [0, 1, 2].map((os) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.98), pregMat); if (os === 0) m.rotation.y = PI / 2; if (os === 1) m.rotation.x = PI / 2; skatla.add(m); return m; });
    // žarnica: steklena bučka + podnožje + stojalo
    zarMat = S.sveti(TOPLA, 2.6); zarnica = S.dodaj(new THREE.SphereGeometry(0.22, 32, 24), zarMat, 0, CY, 0);
    S.dodaj(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 20), S.snov('#8d949f', { metalness: 0.7, roughness: 0.35 }), 0, CY - 0.3, 0);
    S.dodaj(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 12), S.temno, 0, CY - 0.7, 0);
    const luc = new THREE.PointLight('#ffc873', 9, 10); luc.position.set(0, CY, 0); S.sc.add(luc);
    krogla = S.dodaj(new THREE.SphereGeometry(1.25, 48, 32), S.steklo(), 0, CY, 0); valj = S.dodaj(new THREE.CylinderGeometry(0.95, 0.95, 2.1, 48), S.steklo(), 0, CY + 0.05, 0);
    fotoni = S.delci(520, 0.05, new THREE.MeshBasicMaterial({ color: '#ffe9a8', toneMapped: false })); bliski = S.bliski(80);
  },
  ponastavi() { R = { nastalo: 0, ven: 0, zaloga: 0, casi: [] }; fotoni.pocisti(); bliski.pocisti(); },
  korak(S, dt, k) {
    const ob = oblika(k), n = new THREE.Vector3();
    R.zaloga += 16 * dt;
    while (R.zaloga >= 1) { R.zaloga -= 1; const d = fotoni.prost(); if (!d) break; const z = rnd() * 2 - 1, f = rnd() * TAU, r = Math.sqrt(1 - z * z); d.v.set(r * Math.cos(f), z, r * Math.sin(f)).multiplyScalar(2.0); d.p.set(0, CY, 0).addScaledVector(d.v, 0.13); d.st = 0; d.ziv = true; d.zunaj = false; R.nastalo++; }
    for (const d of fotoni.D) { if (!d.ziv) continue; d.st += dt; const x0 = d.p.x, y0 = d.p.y - CY, z0 = d.p.z; d.p.addScaledVector(d.v, dt); const x = d.p.x, y = d.p.y - CY, z = d.p.z;   // svetloba: ravna črta, stalna hitrost
      if (!d.zunaj) { let ven = false;
        if (ob === 'k') { const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)); ven = m >= 1; if (ven) { if (Math.abs(x) === m) n.set(Math.sign(x), 0, 0); else if (Math.abs(y) === m) n.set(0, Math.sign(y), 0); else n.set(0, 0, Math.sign(z)); }
          else if (k.s === 2 && k.u > 0.2 && k.u < 0.86) for (const [a, b, os] of [[x0, x, [1, 0, 0]], [y0, y, [0, 1, 0]], [z0, z, [0, 0, 1]]]) if (a * b < 0) { n.set(...os); bliski.sprozi(d.p.clone().addScaledVector(n, 0.07), n, ZEL, 0.8); bliski.sprozi(d.p.clone().addScaledVector(n, -0.07), n, RDE, 0.8); } }
        else if (ob === 'o') { ven = Math.hypot(x, y, z) > 1.25; n.set(x, y, z).normalize(); }
        else { ven = Math.hypot(x, z) > 0.95 || Math.abs(y - 0.05) > 1.05; if (Math.abs(y - 0.05) > 1.05) n.set(0, Math.sign(y), 0); else n.set(x, 0, z).normalize(); }
        if (ven) { d.zunaj = true; R.ven++; R.casi.push(S.simT); bliski.sprozi(d.p, n, k.s === 0 ? '#ffffff' : RUM, 1.2); } }
      const dalec = d.p.distanceTo(zarnica.position); d.vel = cl(d.st * 10) * cl((6.2 - dalec) * 1.3);
      if (dalec > 6.2 || d.p.y < 0.05) d.ziv = false; }   // svetlobo vpijejo tla oziroma se izgubi v daljavi
    while (R.casi.length && R.casi[0] < S.simT - 1) R.casi.shift();
    bliski.korak(dt);
  },
  postavi(S, k, T) {
    const ob = oblika(k); skatla.visible = ob === 'k'; krogla.visible = ob === 'o'; valj.visible = ob === 'v';
    if (k.s === 4) { const tt = ob === 'k' ? k.t : ob === 'o' ? k.t - 0.3 * k.d : k.t - 0.62 * k.d; (ob === 'k' ? skatla : ob === 'o' ? krogla : valj).scale.setScalar(Math.max(0.001, pop(tt / 0.4))); } else skatla.scale.setScalar(1);
    pregMat.opacity = k.s === 2 ? 0.34 * ramp(k.u, 0.1, 0.2) * (1 - ramp(k.u, 0.86, 0.97)) : 0; pregrade.forEach((p) => (p.visible = pregMat.opacity > 0.01));
    zarMat.emissiveIntensity = 2.5 + 0.25 * Math.sin(T * 9); fotoni.osvezi();
  },
  napisi(S, k) {
    const { s, u } = k;
    if (s === 0) S.al(ramp(u, 0.35, 0.5), () => { S.okv(330, 1232, 420, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); S.txt('moč žarnice', 540, 1276, 34, SIV, 'center', 700); S.txt('?', 540, 1348, 96, RUM, 'center', 900); });
    if (s === 1 || s === 2) { S.stevec(300, 'nastalo notri', R.nastalo, BEL); S.stevec(780, 'prišlo ven', R.ven, RUM, s === 1 ? ramp(u, 0.2, 0.3) : 1); }
    if (s === 2) S.al(ramp(u, 0.45, 0.53) * (1 - ramp(u, 0.86, 0.95)), () => { S.okv(330, 1090, 420, 110, 34, 'rgba(8,11,18,.9)'); S.txt('+1', 420, 1146, 64, ZEL, 'center', 900); S.txt('−1', 540, 1146, 64, RDE, 'center', 900); S.txt('= 0', 670, 1146, 64, BEL, 'center', 900); });
    if (s === 3) { const a = ramp(u, 0.14, 0.24); S.kartica(1150, 270, a); S.al(a, () => { const y = 1262, v = 70; let x = 150; S.integral(x, y, v * 1.5, 2, RUM, true); S.txt('S', x + 4, y + v * 1.02, v * 0.42, RUM, 'center', 700); x += v * 0.75; x += S.txt('v · dS', x, y, v, RUM, 'left', 800) + v * 0.4; x += S.txt('=', x, y, v, BEL, 'left', 800) + v * 0.75; S.integral(x, y, v * 1.5, 3, MOD); S.txt('V', x, y + v * 1.02, v * 0.42, MOD, 'center', 700); x += v * 0.75; S.txt('div v dV', x, y, v, MOD, 'left', 800);
        S.txt('pretok skozi ploskev', 300, 1378, 32, RUM, 'center', 700); S.txt('vsi izviri znotraj', 790, 1378, 32, MOD, 'center', 700); }); }
    if (s === 4) { const ob = oblika(k); S.stevec(300, 'oblika', ob === 'k' ? 'kocka' : ob === 'o' ? 'krogla' : 'valj', BEL); S.stevec(780, 'ven na sekundo', R.casi.length >= 14 && R.casi.length <= 18 ? 16 : R.casi.length, RUM); }
    if (s === 5) { const a = ramp(u, 0.18, 0.26); S.kartica(1150, 270, a); S.al(a, () => S.txt('div v = 1 + 1 + 1 = 3', 540, 1222, 60, MOD, 'center', 800)); S.al(ramp(u, 0.5, 0.58), () => S.txt('pretok = 3 · prostornina', 540, 1302, 60, RUM, 'center', 800)); S.al(ramp(u, 0.8, 0.88), () => { S.integral(250, 1378, 60, 2, ZEL, true); S.txt('vol(V) = ⅓      (x, y, z) · dS', 560, 1378, 40, ZEL, 'center', 800); }); }
    if (s === 6) S.kljukice([['območje omejeno', 0.2], ['rob: sklenjena, odsekoma gladka ploskev', 0.36], ['v zvezno odvedljivo', 0.6], ['normala navzven', 0.8]], u);
  },
};
