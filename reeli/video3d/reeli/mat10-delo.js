// MAT III · krivuljni integral vektorskega polja = delo sile. Metafora: voziček na vodoravni ukrivljeni tirnici, ventilator piha enakomeren veter.
// Proga je vodoravna, zato teža ne opravlja dela; šteje samo veter. Delo se računa numerično kot vsota F · Δr po 2000 koščkih proge.
import { THREE, RUM, BEL, MOD, ZEL, RDE, VIJ, SIV, PI, TAU, cl, ramp, ease, lerp, rnd } from '../studio.js';
const CY = 1.5, F0 = 2.5, MER = 0.32, OX = 0.15, FX = -2.0 + OX, RV = 0.78, N = 2000;      // F0 [N], MER = dolžina puščice na newton, 1 enota = 1 m
const FV = new THREE.Vector3(F0, 0, 0);
const TOCKE = [[-1.05, -0.66], [0.0, -0.74], [0.85, -0.58], [1.12, -0.26], [0.86, 0.04], [0.1, 0.0], [-0.5, 0.04], [-0.8, 0.3], [-0.55, 0.62], [0.3, 0.72], [1.35, 0.64]];
const fmt = (x, d = 1, znak = false) => { const r = Math.abs(x).toFixed(d), nic = Number(r) === 0; return (x < 0 && !nic ? '−' : znak && !nic ? '+' : '') + r.replace('.', ','); };
let krivulja, Wtab, Wcel, PRIMER, vozicek, cevNaprej, cevNazaj, IDX, aF, aZ, aR, vez, rotor, veter, R, zastA, zastB;
const delo = (s) => { const x = cl(s) * N, i = Math.min(N - 1, Math.floor(x)); return lerp(Wtab[i], Wtab[i + 1], x - i); };
// lega vozička na progi (delež dolžine) in smer vožnje; čista funkcija prizora, da je slika pri vsakem času enaka
function voznja(k) { const { s, u } = k;
  if (s === 0) return [0, 1]; if (s === 1) return [0.335 * ease((u - 0.08) / 0.84), 1]; if (s === 2) return [lerp(0.335, 1, ease((u - 0.02) / 0.86)), 1]; if (s === 3) return [1, 1];
  if (s === 4) return [1 - ease((u - 0.1) / 0.8), -1]; if (s === 5) return [0.5 * ease((u - 0.06) / 0.94), 1]; return [lerp(0.5, 1, ease(u / 0.85)), 1]; }
export default {
  znacka: 'UČILNICA · MAT III · 10', ozadje: '#10151f', tla: '#252d3a', sonce: 2.6, okolje: 0.5,
  naslovi: [['KOLIKO DELA', 'OPRAVI VETER?'], ['ŠTEJE SAMO', 'SILA VZDOLŽ PROGE'], ['SEŠTEVAJ', 'PO KOŠČKIH'], ['KRIVULJNI INTEGRAL', 'VEKTORSKEGA POLJA'], ['NAZAJ:', 'PREDZNAK SE OBRNE'], ['PRIMER', 'V = (y, x)'], ['NA IZPITU', 'POVEJ']],
  kamera: () => ({ R: 13.2, h: 8.6, cilj: 0.8, a0: 0.34, hitrost: 0.007 }),
  zgradi(S) {
    krivulja = new THREE.CatmullRomCurve3(TOCKE.map(([x, z]) => new THREE.Vector3(x + OX, CY, z)), false, 'centripetal'); krivulja.arcLengthDivisions = 3000;
    // numerični krivuljni integral: W(s) = vsota F · Δr od začetka proge
    Wtab = [0]; let p0 = krivulja.getPointAt(0); for (let i = 1; i <= N; i++) { const p = krivulja.getPointAt(i / N); Wtab.push(Wtab[i - 1] + FV.dot(p.clone().sub(p0))); p0 = p; } Wcel = Wtab[N];
    const A = krivulja.getPointAt(0), B = krivulja.getPointAt(1);
    if (Math.abs(Wcel - F0 * (B.x - A.x)) > 1e-6) console.error('delo se ne ujema: ' + Wcel + ' proti ' + F0 * (B.x - A.x));   // kontrola: za stalno silo je W = F · (B − A)
    // primer V = (y, x) po daljici (0,0) → (1,1): numerično (sredinsko pravilo) in s potencialom xy
    PRIMER = 0; for (let i = 0; i < 1000; i++) { const t = (i + 0.5) / 1000; PRIMER += (t * 1 + t * 1) / 1000; } if (Math.abs(PRIMER - (1 * 1 - 0 * 0)) > 1e-9) console.error('primer ni 1: ' + PRIMER);
    // tirnica na stebričkih
    const jeklo = S.snov('#aab3c2', { metalness: 0.75, roughness: 0.3 });
    S.dodaj(new THREE.TubeGeometry(krivulja, 400, 0.03, 10), jeklo);
    const gN = new THREE.TubeGeometry(krivulja, 400, 0.042, 10); IDX = gN.index.count; cevNaprej = S.dodaj(gN, S.sveti(RUM, 0.9)); cevNaprej.castShadow = false;
    cevNazaj = S.dodaj(new THREE.TubeGeometry(krivulja, 400, 0.046, 10), S.sveti(VIJ, 0.9)); cevNazaj.castShadow = false;
    for (const s of [0.015, 0.2, 0.4, 0.6, 0.8, 0.985]) { const p = krivulja.getPointAt(s); S.dodaj(new THREE.CylinderGeometry(0.025, 0.035, CY, 10), S.temno, p.x, CY / 2, p.z); S.dodaj(new THREE.CylinderGeometry(0.13, 0.16, 0.05, 20), S.temno, p.x, 0.025, p.z); }
    zastA = A.clone(); zastB = B.clone();
    for (const p of [A, B]) S.dodaj(new THREE.SphereGeometry(0.075, 20, 14), S.snov(BEL), p.x, p.y, p.z);
    // voziček
    vozicek = new THREE.Group(); S.sc.add(vozicek);
    S.dodaj(new THREE.BoxGeometry(0.2, 0.1, 0.34), S.snov('#ff7a3d', { roughness: 0.35 }), 0, 0.1, 0, vozicek); S.dodaj(new THREE.BoxGeometry(0.16, 0.08, 0.16), S.snov('#ffd9bf', { roughness: 0.3 }), 0, 0.19, -0.03, vozicek);
    for (const x of [-0.11, 0.11]) for (const z of [-0.1, 0.1]) { const kolo = S.dodaj(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), S.temno, x, 0.04, z, vozicek); kolo.rotation.z = PI / 2; }
    // ventilator (izvor vetra)
    const v = new THREE.Group(); v.position.set(FX, CY, 0); S.sc.add(v); const kov = S.snov('#d7dde8', { metalness: 0.6, roughness: 0.35 });
    for (const r of [RV + 0.06, 0.45]) { const o = S.dodaj(new THREE.TorusGeometry(r, r > 0.5 ? 0.04 : 0.014, 10, 60), kov, 0.06, 0, 0, v); o.rotation.y = PI / 2; }
    for (let i = 0; i < 6; i++) { const b = S.dodaj(new THREE.CylinderGeometry(0.012, 0.012, 2 * RV + 0.1, 6), kov, 0.06, 0, 0, v); b.rotation.x = i * PI / 6; }
    const mot = S.dodaj(new THREE.CylinderGeometry(0.17, 0.2, 0.34, 24), S.temno, -0.2, 0, 0, v); mot.rotation.z = PI / 2;
    S.dodaj(new THREE.CylinderGeometry(0.045, 0.045, CY, 12), S.temno, FX - 0.22, CY / 2, 0); S.dodaj(new THREE.CylinderGeometry(0.42, 0.48, 0.07, 32), S.temno, FX - 0.22, 0.035, 0);
    rotor = new THREE.Group(); v.add(rotor); S.dodaj(new THREE.SphereGeometry(0.1, 20, 14), kov, 0, 0, 0, rotor);
    for (let i = 0; i < 4; i++) { const drz = new THREE.Group(); drz.rotation.x = i * PI / 2; rotor.add(drz); const l = S.dodaj(new THREE.BoxGeometry(0.02, 0.6, 0.24), S.snov('#7fb7ff', { roughness: 0.3 }), 0, 0.4, 0, drz); l.rotation.y = 0.5; }
    // veter: podolgovate sledi, ki izvirajo na ventilatorju in se v daljavi razpršijo
    veter = S.delci(170, 0.016, new THREE.MeshBasicMaterial({ color: '#bfe2ff', transparent: true, opacity: 0.75, toneMapped: false })); veter.im.geometry.scale(6, 1, 1); veter.im.castShadow = false;
    aF = S.puscica('#2f7dff', 0.04); aZ = S.puscica('#19c37d', 0.027); aR = S.puscica('#ff3b3b', 0.027);
    vez = S.dodaj(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), new THREE.MeshBasicMaterial({ color: '#dfe6f2' })); vez.castShadow = false;
  },
  ponastavi() { R = { kot: 0, zaloga: 0 }; veter.pocisti(); },
  korak(S, dt) {
    const vklop = ramp(S.simT, 0.5, 2.0); R.kot += 15 * vklop * dt;       // ventilator se zavrti, šele nato pride veter
    R.zaloga += 46 * vklop * dt;
    while (R.zaloga >= 1) { R.zaloga -= 1; const d = veter.prost(); if (!d) break; const r = RV * Math.sqrt(rnd()), f = rnd() * TAU; d.p.set(FX + 0.12, CY + r * Math.cos(f), r * Math.sin(f)); d.st = 0; d.ziv = true; }
    for (const d of veter.D) { if (!d.ziv) continue; d.st += dt; d.p.x += 2.3 * dt; d.vel = cl(d.st * 6) * cl((3.2 - d.p.x) * 1.6); if (d.p.x > 3.2) d.ziv = false; }
  },
  postavi(S, k) {
    const { s, u } = k, [q, smer] = voznja(k), p = krivulja.getPointAt(q), t = krivulja.getTangentAt(q);
    vozicek.position.copy(p); vozicek.lookAt(p.clone().addScaledVector(t, smer)); rotor.rotation.x = R.kot; veter.osvezi();
    const seg = IDX / 400, frac = s === 0 ? 0 : s === 4 ? 1 : q;
    cevNaprej.geometry.setDrawRange(0, Math.round(frac * 400) * seg); cevNaprej.visible = frac > 0.004; cevNaprej.material.emissiveIntensity = s === 4 ? 0.25 : 0.9;
    const zac = Math.round(q * 400) * seg; cevNazaj.geometry.setDrawRange(zac, IDX - zac); cevNazaj.visible = s === 4 && q < 0.996;
    // sila vetra (modra) in njena projekcija na tangento (zelena = v smeri vožnje, rdeča = proti)
    const o = p.clone().add(new THREE.Vector3(0, 0.36, 0)), gF = s === 0 ? 0 : s === 1 ? ramp(u, 0.04, 0.2) : 1, gP = s === 0 ? 0 : s === 1 ? ramp(u, 0.28, 0.44) : 1;
    const ft = FV.dot(t), vrhF = o.clone().addScaledVector(FV, MER * gF), o2 = o.clone().add(new THREE.Vector3(0, -0.1, 0)), vrhP = o2.clone().addScaledVector(t, ft * MER * gP), naprej = ft * smer >= 0;
    aF.postavi(o, vrhF); aZ.postavi(o2, vrhP); aR.postavi(o2, vrhP); if (gF === 0) aF.visible = false; if (gP === 0 || !naprej) aZ.visible = false; if (gP === 0 || naprej) aR.visible = false;
    const d = vrhP.clone().sub(vrhF), L = d.length(); vez.visible = gP > 0.98 && L > 0.14; if (vez.visible) { vez.position.copy(vrhF).addScaledVector(d, 0.5); vez.scale.y = L; vez.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
    R.ft = ft * smer; R.q = q; R.smer = smer;
  },
  napisi(S, k) {
    const { s, u } = k, c = S.c;
    const oznaka = (p, b) => { const v = p.clone().add(new THREE.Vector3(0, 0.3, 0)).project(S.kam), x = (v.x + 1) * 540, y = (1 - v.y) * 960; c.font = '900 50px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#0a0d14'; c.lineWidth = 12; c.strokeText(b, x, y); c.fillStyle = BEL; c.fillText(b, x, y); };
    oznaka(zastA, 'A'); oznaka(zastB, 'B');
    const bP = R.ft >= 0 ? ZEL : RDE;
    if (s === 0) S.al(ramp(u, 0.4, 0.55), () => { S.okv(325, 1232, 430, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); S.txt('delo vetra', 540, 1276, 34, SIV, 'center', 700); S.txt('?', 540, 1348, 96, RUM, 'center', 900); });
    if (s === 1) { S.stevec(300, 'sila vetra F', fmt(F0) + ' N', MOD, ramp(u, 0.04, 0.16)); S.stevec(780, 'vzdolž proge', fmt(R.ft, 1, true) + ' N', bP, ramp(u, 0.28, 0.4)); }
    if (s === 2) { S.stevec(300, 'vzdolž proge', fmt(R.ft, 1, true) + ' N', bP); S.stevec(780, 'delo vetra', fmt(delo(R.q), 1, true) + ' J', RUM); }
    if (s === 3) { const a = ramp(u, 0.1, 0.2); S.kartica(1150, 270, a); S.al(a, () => { const y = 1240, v = 56; let x = 140; S.integral(x, y, v * 1.5, 1, RUM); S.txt('C', x + 6, y + v * 1.0, v * 0.44, RUM, 'center', 700); x += v * 0.55; x += S.txt('V · dr', x, y, v, RUM, 'left', 800) + v * 0.4; x += S.txt('=', x, y, v, BEL, 'left', 800) + v * 0.7;
        S.integral(x, y, v * 1.5, 1, MOD); S.txt('tA', x + 8, y + v * 1.0, v * 0.42, MOD, 'center', 700); S.txt('tB', x + 22, y - v * 0.98, v * 0.42, MOD, 'center', 700); x += v * 0.65; S.txt('(Pẋ + Qẏ + Rż) dt', x, y, v, MOD, 'left', 800);
        S.txt('polje V = (P, Q, R) je sila', 540, 1340, 34, RUM, 'center', 700); S.txt('(ẋ, ẏ, ż) je tangenta na krivuljo C', 540, 1386, 34, MOD, 'center', 700); }); }
    if (s === 4) { S.stevec(300, 'tja: A → B', fmt(Wcel, 1, true) + ' J', RUM); S.stevec(780, 'nazaj: B → A', fmt(delo(R.q) - Wcel, 1, true) + ' J', VIJ, ramp(u, 0.08, 0.16)); }
    if (s === 5) { const a = ramp(u, 0.08, 0.16); S.kartica(1150, 270, a); S.al(a, () => S.txt('r(t) = (t, t),   t od 0 do 1', 540, 1210, 50, BEL, 'center', 800)); S.al(ramp(u, 0.52, 0.6), () => S.txt('V · ṙ = (t, t) · (1, 1) = 2t', 540, 1288, 50, MOD, 'center', 800));
      S.al(ramp(u, 0.76, 0.84), () => { S.integral(330, 1368, 76, 1, RUM); S.txt('0', 336, 1410, 24, RUM, 'center', 700); S.txt('1', 352, 1326, 24, RUM, 'center', 700); S.txt('2t dt  =  ' + fmt(PRIMER, 0), 375, 1368, 54, RUM, 'left', 900); }); }
    if (s === 6) S.kljukice([['polje V = (P, Q, R) je zvezno', 0.12], ['krivulja C ima smer: A → B', 0.36], ['obratna smer: predznak −', 0.5], ['sklenjena C: cirkulacija ∮', 0.74]], u);
  },
};
