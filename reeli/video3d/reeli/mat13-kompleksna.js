// MAT III · Kompleksna števila in e^{iφ}. Metafora: vrtljiva plošča (gramofon) = kompleksna ravnina, na osi je teleskopski kazalec.
// Množenje z i = četrt obrata; množenje = dolžini se zmnožita, kota seštejeta; e^{iφt} = enakomerno vrtenje, pisalo na tabli
// za ploščo sledi realnemu delu konice in na premikajočem se traku riše sinusoido; tretji koreni iz −8 = lučke na krožnici |z| = 2.
import { THREE, RUM, BEL, MOD, ZEL, RDE, SIV, PI, TAU, F, cl, ramp, ease, lerp } from '../studio.js';
const Y0 = 1.3, SC = 0.56, RD = 1.3, YK = Y0 + 0.085, ZS = -1.56, VRH = Y0 + 0.76, VP = 0.3;   // plošča, merilo (svet/enoto), polmer, višina kazalca, tabla, vrh table, hitrost traku
const ST = PI / 180, Z1 = { r: 1.5, fi: 30 }, W1 = { r: 1.2, fi: 60 };                           // primer množenja z · w
const KOR = [60, 180, 300], RK = Math.cbrt(8);                                                   // tretji koreni iz −8: |z| = ∛8 = 2, φ = (180° + k·360°)/3
const OM = TAU * 0.55, TAU_M = 0.6;                                                              // kotna hitrost motorja v prizoru 4 in čas zagona
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const st = (x, n = 2) => { const q = Math.abs(x) < 0.5 * 10 ** -n ? 0 : x; return q.toFixed(n).replace('.', ',').replace('-', '−'); };
const kz = (re, im, n = 2) => { const e = 0.5 * 10 ** -n, a = Math.abs(re) < e, b = Math.abs(im) < e, cel = (x) => (Math.abs(x - Math.round(x)) < e ? st(Math.round(x), 0) : st(x, n)); const ii = (y) => (Math.abs(Math.abs(y) - 1) < e ? (y < 0 ? '−i' : 'i') : cel(y) + 'i');
  if (a && b) return '0'; if (b) return cel(re); if (a) return ii(im); return `${cel(re)} ${im < 0 ? '−' : '+'} ${ii(Math.abs(im))}`; };
let D4 = 9, F4, T5, kazalec, steblo, konica, lok, lokMat, krakC, krakS, krakMat, zarek, zarekMat, pisalo, sled, lucke, luckeMat, stranice, strMat, R;
const zagon = (t) => OM * (t - TAU_M * (1 - Math.exp(-t / TAU_M)));
// stanje kazalca: dolžina r (enote) in kot fi (radiani), zvezno skozi vse prizore
function kaz(k) { const { s, u, t } = k;
  if (s === 0) { const q = 1 - cl(u / 0.42); return { r: 1, fi: -3.5 * PI * q * q }; }                                  // zavrtiš ga, trenje ga ustavi pri 1
  if (s === 1) return { r: 1, fi: 90 * ST * (ramp(u, 0.03, 0.2) + ramp(u, 0.42, 0.58)) };                               // · i, · i
  if (s === 2) { const a = ramp(u, 0.04, 0.26), b = ramp(u, 0.55, 0.82); return { r: lerp(lerp(1, Z1.r, a), Z1.r * W1.r, b), fi: ST * lerp(lerp(180, Z1.fi, a), Z1.fi + W1.fi, b) }; }
  if (s === 3) { const a = ramp(u, 0.03, 0.2); return { r: lerp(Z1.r * W1.r, 1, a), fi: ST * (lerp(90, 40, a) + 30 * cl((u - 0.25) / 0.75)) }; }
  if (s === 4) return { r: 1, fi: 70 * ST + zagon(t) };
  const q = 1 - cl(u / 0.25), prvi = F4 + (T5 - F4) * (1 - q * q);
  if (s === 5) return { r: lerp(1, RK, ramp(u, 0.04, 0.25)), fi: prvi + 120 * ST * (ramp(u, 0.42, 0.55) + ramp(u, 0.68, 0.81)) };
  return { r: RK, fi: T5 + 120 * ST * (2 + ramp(u, 0.16, 0.28) + ramp(u, 0.46, 0.58) + ramp(u, 0.78, 0.9)) };
}
const konicaSvet = (z, y = YK) => v3(SC * z.r * Math.cos(z.fi), y, -SC * z.r * Math.sin(z.fi));
const stopinje = (fi) => { let d = (fi / ST) % 360; if (d < -0.5) d += 360; return Math.round(d) % 360; };

export default {
  znacka: 'UČILNICA · MAT III · 13', ozadje: '#10151f', tla: '#252d3a', sonce: 2.3, okolje: 0.5,
  naslovi: [['i NI ŠTEVILKA.', 'i JE OBRAT.'], ['DVAKRAT OBRNI:', 'i² = −1'], ['MNOŽENJE =', 'VRTENJE IN RAZTEG'], ['EULERJEVA', 'FORMULA'], ['VRTENJE', 'RIŠE SINUSOIDO'], ['PRIMER', 'TRETJI KORENI IZ −8'], ['NA IZPITU', 'POVEJ']],
  kamera: () => ({ R: 11.5, h: 9.5, cilj: 0.92, a0: 0.03, hitrost: 0.004 }),
  zgradi(S) {
    D4 = S.CAS.prizori[4].d; F4 = 70 * ST + zagon(D4);
    { let naj = 1e9; for (let n = 0; n < 12; n++) { const c = 60 * ST + TAU * n, r = Math.abs(c - F4 - OM * 0.125 * S.CAS.prizori[5].d); if (c > F4 + 1 && r < naj) { naj = r; T5 = c; } } }   // prvi koren, pri katerem se motor mehko ustavi
    // podstavek, plošča z natisnjeno kompleksno ravnino, lesen rob
    S.dodaj(new THREE.CylinderGeometry(0.5, 0.72, Y0 - 0.1, 40), S.temno, 0, (Y0 - 0.1) / 2, 0);
    S.dodaj(new THREE.CylinderGeometry(RD + 0.07, RD + 0.07, 0.1, 80), S.les, 0, Y0 - 0.052, 0);
    const tk = document.createElement('canvas'); tk.width = tk.height = 1024; const g = tk.getContext('2d'), e = SC / RD * 512;
    g.fillStyle = '#1c2a44'; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512);
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(505 * Math.cos(i * PI / 6), 505 * Math.sin(i * PI / 6)); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-505, 0); g.lineTo(505, 0); g.moveTo(0, -505); g.lineTo(0, 505); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, e, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 4; g.setLineDash([14, 12]); g.beginPath(); g.arc(0, 0, 2 * e, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#ffffff'; g.font = `800 62px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [b, x, y] of [['1', e + 30, 42], ['2', 2 * e + 30, 42], ['−1', -e - 46, 42], ['i', 32, -e - 40], ['2i', 46, -2 * e - 38], ['−i', 48, e + 42]]) g.fillText(b, x, y);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.font = `700 50px ${F}`; g.fillText('Re', 452, -38); g.fillText('Im', -52, -468);
    const tx = new THREE.CanvasTexture(tk); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const pl = S.dodaj(new THREE.CircleGeometry(RD, 96), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5, metalness: 0.1 }), 0, Y0, 0); pl.rotation.x = -PI / 2; pl.castShadow = false;
    // tabla za ploščo (stoji na tleh) z vodilom za pisalo in oznakami −1, 0, 1
    S.dodaj(new THREE.BoxGeometry(2.9, VRH, 0.08), S.snov('#18222f', { roughness: 0.8 }), 0, VRH / 2, ZS - 0.04);
    for (const x of [-1, 0, 1]) S.dodaj(new THREE.BoxGeometry(x ? 0.008 : 0.014, VRH - Y0 - 0.06, 0.004), new THREE.MeshBasicMaterial({ color: x ? '#51617a' : '#8fa0bb' }), x * SC, (VRH + Y0) / 2 + 0.03, ZS + 0.003).castShadow = false;
    S.dodaj(new THREE.BoxGeometry(2.7, 0.03, 0.03), S.snov('#9aa6b8', { metalness: 0.7, roughness: 0.35 }), 0, YK, ZS + 0.02);
    pisalo = S.dodaj(new THREE.SphereGeometry(0.055, 24, 16), S.sveti('#ff7a5a', 1.6), 0, YK, ZS + 0.05);
    sled = S.delci(230, 0.02, new THREE.MeshBasicMaterial({ color: '#ffb199', toneMapped: false }));
    zarekMat = new THREE.MeshBasicMaterial({ color: '#ff7a5a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }); zarek = S.dodaj(new THREE.BoxGeometry(0.012, 0.012, 1), zarekMat);
    // kazalec: os, teleskopsko steblo in konica
    S.dodaj(new THREE.CylinderGeometry(0.085, 0.1, 0.13, 28), S.snov('#c9ced8', { metalness: 0.8, roughness: 0.3 }), 0, Y0 + 0.065, 0);
    kazalec = new THREE.Group(); kazalec.position.set(0, YK, 0); S.sc.add(kazalec);
    const km = new THREE.MeshStandardMaterial({ color: RUM, roughness: 0.4, emissive: RUM, emissiveIntensity: 0.35 });
    steblo = S.dodaj(new THREE.BoxGeometry(1, 0.055, 0.09), km, 0, 0, 0, kazalec); konica = S.dodaj(new THREE.ConeGeometry(0.105, 0.2, 4), km, 0, 0, 0, kazalec); konica.rotation.z = -PI / 2; konica.rotation.x = PI / 4; konica.scale.z = 1;
    // lok kota, kraka cos/sin (svetlobni črti na plošči), lučke v korenih, stranice trikotnika
    lokMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }); lok = S.dodaj(new THREE.RingGeometry(0.2, 0.225, 40, 1, 0, 1), lokMat, 0, Y0 + 0.012, 0); lok.rotation.x = -PI / 2;
    krakMat = [MOD, ZEL].map((b) => new THREE.MeshBasicMaterial({ color: b, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    krakC = S.dodaj(new THREE.BoxGeometry(1, 0.014, 0.05), krakMat[0], 0, Y0 + 0.014, 0); krakS = S.dodaj(new THREE.BoxGeometry(0.05, 0.014, 1), krakMat[1], 0, Y0 + 0.014, 0);
    luckeMat = KOR.map(() => new THREE.MeshStandardMaterial({ color: '#3b475c', emissive: ZEL, emissiveIntensity: 0, roughness: 0.4 }));
    lucke = KOR.map((f, i) => { const p = konicaSvet({ r: RK, fi: f * ST }, Y0 + 0.008); return S.dodaj(new THREE.CylinderGeometry(0.06, 0.06, 0.016, 24), luckeMat[i], p.x, p.y, p.z); });
    strMat = new THREE.MeshBasicMaterial({ color: ZEL, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    stranice = KOR.map((f, i) => { const a = konicaSvet({ r: RK, fi: f * ST }, Y0 + 0.012), b = konicaSvet({ r: RK, fi: KOR[(i + 1) % 3] * ST }, Y0 + 0.012), m = S.dodaj(new THREE.BoxGeometry(a.distanceTo(b), 0.01, 0.022), strMat); m.position.copy(a).add(b).multiplyScalar(0.5); m.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x); return m; });
  },
  ponastavi() { R = { lit: [0, 0, 0], str: 0, obrati: 0, zadnji: -1 }; sled.pocisti(); },
  korak(S, dt, k) {
    const z = kaz(k), p = konicaSvet(z);
    // trak na tabli teče navzgor; pisalo pusti piko, dokler je v prizoru 4 spuščeno
    for (const d of sled.D) if (d.ziv) { d.p.y += VP * dt; d.vel = cl((VRH - 0.03 - d.p.y) * 12); if (d.p.y > VRH - 0.03) d.ziv = false; }
    if (k.s === 4 && k.u > 0.05) for (let j = 0; j < 2; j++) { const zz = kaz({ ...k, t: k.t + j * dt / 2 }), d = sled.prost(); if (d) { d.p.set(SC * Math.cos(zz.fi), YK + 0.06 + VP * dt * (1 - j / 2), ZS + 0.012); d.ziv = true; d.vel = 1; } }
    if (k.s === 4) R.obrati = zagon(k.t) / TAU;
    // lučka v korenu se prižge, ko je konica kazalca nad njo
    if (k.s >= 5) KOR.forEach((f, i) => { if (p.distanceTo(lucke[i].position) < 0.1) R.lit[i] = 1; });
    if (R.lit[0] && R.lit[1] && R.lit[2]) R.str = Math.min(1, R.str + dt / 0.7);
  },
  postavi(S, k) {
    const { s, u } = k, z = kaz(k), L = SC * z.r, p = konicaSvet(z);
    kazalec.rotation.y = z.fi; steblo.scale.x = L - 0.2; steblo.position.x = (L - 0.2) / 2; konica.position.x = L - 0.1;
    pisalo.position.x = p.x; sled.osvezi();
    const za = s === 4 ? ramp(u, 0.02, 0.07) : 0; zarekMat.opacity = 0.75 * za; zarek.visible = za > 0.01; zarek.scale.z = Math.abs(p.z - ZS - 0.05); zarek.position.set(p.x, YK, (p.z + ZS + 0.05) / 2);
    // lok kota (od pozitivne realne osi)
    const la = s === 1 ? 1 : s === 2 ? 1 : s === 3 ? 1 : s === 5 ? ramp(u, 0.2, 0.3) : s === 6 ? 1 : 0; let kot = ((z.fi % TAU) + TAU) % TAU; if (kot > TAU - 0.01) kot = 0;
    lokMat.opacity = 0.9 * la; lok.visible = la > 0.01 && kot > 0.02; if (lok.visible) { lok.geometry.dispose(); lok.geometry = new THREE.RingGeometry(0.2, 0.225, 48, 1, 0, kot); }
    // kraka: cos φ po realni osi, sin φ od tam do konice
    const ka = s === 3 ? ramp(u, 0.22, 0.32) : 0; krakMat.forEach((m) => (m.opacity = ka)); krakC.visible = krakS.visible = ka > 0.01;
    krakC.scale.x = Math.max(0.001, Math.abs(p.x)); krakC.position.x = p.x / 2; krakS.scale.z = Math.max(0.001, Math.abs(p.z)); krakS.position.set(p.x, Y0 + 0.014, p.z / 2);
    luckeMat.forEach((m, i) => { m.emissiveIntensity = R.lit[i] ? 2.4 : 0; m.color.set(R.lit[i] ? ZEL : '#3b475c'); }); strMat.opacity = 0.9 * R.str; stranice.forEach((m) => (m.visible = R.str > 0.01));
  },
  napisi(S, k) {
    const { s, u } = k, c = S.c, z = kaz(k), re = z.r * Math.cos(z.fi), im = z.r * Math.sin(z.fi);
    const na = (v) => { const q = v.clone().project(S.kam); return [(q.x + 1) * 540, (1 - q.y) * 960]; };
    const oznaka = (bes, v, dx, dy, barva, a = 1, vel = 40) => S.al(a, () => { const [x, y] = na(v); c.font = `900 ${vel}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,10,16,.92)'; c.lineWidth = 10; c.strokeText(bes, x + dx, y + dy); c.fillStyle = barva; c.fillText(bes, x + dx, y + dy); });
    const polje = (x, ime, vr, b, a = 1, vel = 84) => S.al(a, () => { S.okv(x - 215, 1232, 430, 170, 36, 'rgba(8,11,18,.86)', b, 5); S.txt(ime, x, 1276, 34, SIV, 'center', 700); S.txt(String(vr), x, 1348, vel, b, 'center', 900); });
    const trak = (a, f, w = 760) => S.al(a, () => { S.okv(540 - w / 2, 1094, w, 110, 34, 'rgba(8,11,18,.9)', 'rgba(255,255,255,.14)', 2); f(); });
    if (s === 0) S.al(ramp(u, 0.5, 0.62), () => { S.okv(330, 1232, 420, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); S.txt('kazalec krat i', 540, 1276, 34, SIV, 'center', 700); S.txt('1 · i = ?', 540, 1348, 80, RUM, 'center', 900); });
    if (s === 1) { polje(300, 'zasuk', stopinje(z.fi) + '°', BEL); polje(780, 'kazalec kaže na', kz(re, im), RUM, 1, 60); trak(ramp(u, 0.74, 0.82), () => S.txt('1 · i · i  =  i²  =  ' + kz(re, im, 1), 540, 1150, 60, RUM, 'center', 900)); }
    if (s === 2) { polje(300, 'dolžina |z|', st(z.r), BEL); polje(780, 'kot φ', stopinje(z.fi) + '°', RUM);
      trak(ramp(u, 0.48, 0.56), () => { S.txt(`${st(Z1.r, 1)} · ${st(W1.r, 1)} = ${st(Z1.r * W1.r, 1)}`, 350, 1150, 50, BEL, 'center', 900); S.txt(`${Z1.fi}° + ${W1.fi}° = ${Z1.fi + W1.fi}°`, 740, 1150, 50, RUM, 'center', 900); }, 860); }
    if (s === 3) { const a = ramp(u, 0.34, 0.44); S.kartica(1130, 280, a); S.al(a, () => { const v = 76, y = 1218; let x = 196; x += S.txt('e', x, y, v, RUM, 'left', 800) + 4; x += S.txt('iφ', x, y - 30, 46, RUM, 'left', 800) + 22; x += S.txt('=', x, y, v, BEL, 'left', 800) + 22; x += S.txt('cos φ', x, y, v, MOD, 'left', 800) + 20; x += S.txt('+ i', x, y, v, BEL, 'left', 800) + 20; S.txt('sin φ', x, y, v, ZEL, 'left', 800);
        S.txt(`φ = ${stopinje(z.fi)}°`, 220, 1338, 44, BEL, 'center', 800); S.txt(`cos φ = ${st(re)}`, 510, 1338, 44, MOD, 'center', 800); S.txt(`sin φ = ${st(im)}`, 820, 1338, 44, ZEL, 'center', 800); }); }
    if (s === 4) { polje(300, 'obrati kazalca', st(R.obrati, 1), BEL); polje(780, 'senca: Re z = cos φ', st(re), '#ff9a7d', ramp(u, 0.1, 0.18)); trak(ramp(u, 0.72, 0.8), () => S.txt('vtičnica: 50 obratov na sekundo', 540, 1150, 46, RUM, 'center', 900), 860); }
    if (s === 5) { const r3 = z.r ** 3; polje(300, 'kot φ', stopinje(z.fi) + '°', BEL, ramp(u, 0.2, 0.3)); polje(780, 'z³ = |z|³ e^(3iφ)', kz(r3 * Math.cos(3 * z.fi), r3 * Math.sin(3 * z.fi), 1), ZEL, ramp(u, 0.2, 0.3), 56);
      trak(ramp(u, 0.03, 0.1), () => S.txt('z³ = −8:   |z| = ∛8 = 2,   φ = 60°, 180°, 300°', 540, 1150, 38, RUM, 'center', 800), 900); }
    if (s === 6) S.kljukice([['z = |z| (cos φ + i sin φ) = |z| e^(iφ)', 0.08], ['z · w:  dolžini zmnoži, kota seštej', 0.2], ['zⁿ = |z|ⁿ e^(inφ)', 0.36], ['n-tih korenov je n:  kot (φ + 2kπ) / n', 0.6]], u, 1150);
  },
};
