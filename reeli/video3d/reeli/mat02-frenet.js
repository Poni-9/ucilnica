// MAT III · Frenetov okvir (spremljajoči trieder T, N, B), ukrivljenost κ in torzija τ.
// Metafora: vagonček na tirnici vlakca smrti. Tir je najprej raven (leži v vodoravni ravnini) in se zvija vedno ostreje
// (ukrivljenost tlorisa raste zvezno od 0,10 do 1/3), nato se brez preloma dvigne v spiralo = vijačnico r(t) = (3 cos t, 3 sin t, t).
// Krivulja je podana s tlorisno ukrivljenostjo k(σ) in naklonom h′(σ) (σ = dolžina tlorisa); odvodi r′, r″, r‴ so analitični,
// κ = |r′ × r″| / |r′|³ in τ = (r′, r″, r‴) / |r′ × r″|² se računata v kodi za vsako sliko (vse številke na zaslonu so izračunane).
import { THREE, RUM, BEL, MOD, ZEL, RDE, VIJ, SIV, PI, TAU, F, cl, ramp, ease, lerp, pop } from '../studio.js';
const SC = 0.13, A = 3, B = 1, Y0 = 1.25;                                  // merilo (matematična enota → svet), vijačnica a = 3, b = 1, višina ravnega dela
const S1 = 12, S2 = 26, S3 = 30.7, S4 = 36.7, SK = S4 + 2 * TAU * A;       // mejniki po σ: začetek zvijanja, tloris = krog, začetek dviga, čista vijačnica, konec
const K0 = 0.1, K1 = 1 / A, DS = 0.01, SMIN = -0.6, AL = 0.42;             // AL = dolžina enotskih puščic v svetu
const f7 = (x) => { x = cl(x); return x ** 4 * (35 - 84 * x + 70 * x * x - 20 * x ** 3); }, f7a = (x) => (x <= 0 || x >= 1 ? 0 : 140 * x ** 3 * (1 - x) ** 3), f7b = (x) => (x <= 0 || x >= 1 ? 0 : 420 * x * x * (1 - x) ** 2 * (1 - 2 * x));
const kTl = (s) => K0 + (K1 - K0) * f7((s - S1) / (S2 - S1)), kTl1 = (s) => (K1 - K0) * f7a((s - S1) / (S2 - S1)) / (S2 - S1);       // ukrivljenost tlorisa in njen odvod
const h1 = (s) => (B / A) * f7((s - S3) / (S4 - S3)), h2 = (s) => (B / A) * f7a((s - S3) / (S4 - S3)) / (S4 - S3), h3 = (s) => (B / A) * f7b((s - S3) / (S4 - S3)) / (S4 - S3) ** 2;
const st = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('.', ',').replace('-', '−');
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), svetV = (x, y, z) => v3(x, z, -y);                                         // matematične osi (z gor) → svet (y gor): zasuk, ne zrcaljenje
// tabela: ψ (smer tlorisa), X, Y, višina H – integrirano s sredinskim pravilom
const NT = Math.round((SK + 1.2 - SMIN) / DS) + 1, TP = new Float64Array(NT), TX = new Float64Array(NT), TY = new Float64Array(NT), TH = new Float64Array(NT);
{ let ps = 0, x = 0, y = 0, h = 0; for (let i = 0; i < NT; i++) { TP[i] = ps; TX[i] = x; TY[i] = y; TH[i] = h; const s = SMIN + i * DS, pm = ps + kTl(s) * DS / 2; x += Math.cos(pm) * DS; y += Math.sin(pm) * DS; h += h1(s + DS / 2) * DS; ps += kTl(s + DS / 2) * DS; } }
let CX = 0, CYm = 0;
const tab = (T, s) => { const q = cl((s - SMIN) / DS, 0, NT - 1.001), i = Math.floor(q), f = q - i; return T[i] + (T[i + 1] - T[i]) * f; };
// vse o krivulji pri σ: točka (svet), T, N, B (svet), κ, τ (matematične enote)
function tocka(s) {
  const ps = tab(TP, s), c = Math.cos(ps), n = Math.sin(ps), k = kTl(s), k1 = kTl1(s);
  const r1 = v3(c, n, h1(s)), r2 = v3(-k * n, k * c, h2(s)), r3 = v3(-k1 * n - k * k * c, k1 * c - k * k * n, h3(s)), x = r1.clone().cross(r2);
  const kap = x.length() / r1.length() ** 3, tau = x.dot(r3) / x.lengthSq(), Tm = r1.clone().normalize(), Bm = x.clone().normalize(), Nm = Bm.clone().cross(Tm);
  return { p: v3(SC * (tab(TX, s) - CX), Y0 + SC * tab(TH, s), -SC * (tab(TY, s) - CYm)), T: svetV(Tm.x, Tm.y, Tm.z), N: svetV(Nm.x, Nm.y, Nm.z), B: svetV(Bm.x, Bm.y, Bm.z), kap, tau, ps };
}
{ let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < NT; i += 20) { a = Math.min(a, TX[i]); b = Math.max(b, TX[i]); c = Math.min(c, TY[i]); d = Math.max(d, TY[i]); } CX = (a + b) / 2; CYm = (c + d) / 2; }
// numerična preverba vijačnice (drugi način: končne razlike na r(t) = (a cos t, a sin t, b t))
const vij = (t) => v3(A * Math.cos(t), A * Math.sin(t), B * t);
function numVij(t, h = 1e-2) { const f = (k) => vij(t + k * h), d1 = f(1).sub(f(-1)).multiplyScalar(1 / (2 * h)), d2 = f(1).add(f(-1)).addScaledVector(f(0), -2).multiplyScalar(1 / (h * h)), d3 = f(2).addScaledVector(f(1), -2).addScaledVector(f(-1), 2).sub(f(-2)).multiplyScalar(1 / (2 * h ** 3)), x = d1.clone().cross(d2); return [x.length() / d1.length() ** 3, x.dot(d3) / x.lengthSq()]; }
function pchip(xs, ys) { const n = xs.length, h = [], d = [], m = new Array(n); for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; } m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  return (x) => { let i = 0; while (i < n - 2 && x > xs[i + 1]) i++; const t = cl((x - xs[i]) / h[i]), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1]; }; }
let ZAC, pot, voz, pT, pN, pB, obroc, obrMat, disk, polmerPalica, stanje = null;
const POT = [1.5, 9, 12.5, 27, 40, 48, 58, 73];                             // σ vagončka na mejah prizorov
function izracun(k, T) {
  const { s, u } = k, sig = pot(T), o = tocka(sig);
  const gT = s === 0 ? 0 : s === 1 ? ramp(u, 0.2, 0.34) : 1, gN = s === 0 ? 0 : s === 1 ? ramp(u, 0.42, 0.56) : 1, gB = s === 0 ? 0 : s === 1 ? ramp(u, 0.7, 0.84) : 1;
  const gO = s < 2 ? 0 : s === 2 ? ramp(u, 0.04, 0.3) : 1, gD = s < 3 ? 0 : s === 3 ? ramp(u, 0.03, 0.2) : s === 6 ? 1 - ramp(u, 0.02, 0.2) : 1;
  return { sig, o, gT, gN, gB, gO, gD, Rs: SC / o.kap };
}
class Tir extends THREE.Curve { constructor(bok) { super(); this.bok = bok; } getPoint(t, cilj = new THREE.Vector3()) { const o = tocka(lerp(-0.3, SK + 0.3, t)), lat = v3(0, 1, 0).cross(o.T).normalize(); return cilj.copy(o.p).addScaledVector(lat, this.bok).add(v3(0, -0.105, 0)); } }

export default {
  znacka: 'UČILNICA · MAT III · 02', ozadje: '#10151f', tla: '#252d3a', sonce: 2.6, okolje: 0.6,
  naslovi: [['KAKO OSTER', 'JE OVINEK?'], ['SPREMLJAJOČI TRIEDER', 'T, N, B'], ['PRITISNJENI KROG', 'POLMER 1/κ'], ['TORZIJA', 'NAGIBANJE RAVNINE'], ['UKRIVLJENOST κ', 'IN TORZIJA τ'], ['PRIMER', 'VIJAČNICA'], ['NA IZPITU', 'FRENETOVE FORMULE']],
  kamera: (k, T) => { const a = ease(cl((T - ZAC[3]) / (ZAC[4] - ZAC[3]))); return { R: 12.4, h: lerp(6.0, 5.4, a), cilj: lerp(1.62, 1.82, a), a0: 0.75, hitrost: 0.085 }; },
  zgradi(S) {
    ZAC = [0]; S.CAS.prizori.forEach((p) => ZAC.push(ZAC[ZAC.length - 1] + p.d)); pot = pchip(ZAC, POT);
    const jeklo = S.snov('#b9c4d6', { metalness: 0.7, roughness: 0.3 }), steber = S.snov('#55617a', { metalness: 0.5, roughness: 0.5 });
    S.dodaj(new THREE.CylinderGeometry(2.1, 2.2, 0.08, 64), S.temno, 0, 0.04, 0);
    for (const bok of [-0.05, 0.05]) S.dodaj(new THREE.TubeGeometry(new Tir(bok), 1500, 0.013, 6), jeklo).frustumCulled = false;
    // pragovi
    const np = Math.floor(SK + 0.6), prag = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.012, 0.022), S.les, np), ob = new THREE.Object3D();
    for (let i = 0; i < np; i++) { const o = tocka(i - 0.2), lat = v3(0, 1, 0).cross(o.T).normalize(), gor = o.T.clone().cross(lat); ob.position.copy(o.p).add(v3(0, -0.118, 0)); ob.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lat, gor, o.T)); ob.updateMatrix(); prag.setMatrixAt(i, ob.matrix); } prag.castShadow = true; S.sc.add(prag);
    // stebri pod ravnim delom, osrednji stolp in prečke pod spiralo
    for (let s = 0; s < S2 - 1; s += 3.2) { const o = tocka(s), y = o.p.y - 0.125; S.dodaj(new THREE.CylinderGeometry(0.016, 0.02, y, 10), steber, o.p.x, y / 2, o.p.z); }
    const os = tocka(S4), sred = os.p.clone().addScaledVector(v3(os.N.x, 0, os.N.z).normalize(), A * SC), vrh = tocka(SK).p.y;
    S.dodaj(new THREE.CylinderGeometry(0.04, 0.055, vrh + 0.1, 20), steber, sred.x, (vrh + 0.1) / 2, sred.z);
    for (let s = S2; s <= SK + 0.3; s += TAU * A / 4) { const o = tocka(s), a = v3(sred.x, o.p.y - 0.125, sred.z), b = o.p.clone().add(v3(0, -0.125, 0)), m = S.dodaj(new THREE.CylinderGeometry(0.012, 0.012, a.distanceTo(b), 8), steber, (a.x + b.x) / 2, a.y, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize()); }
    // odbojnika na začetku in koncu tira
    for (const s of [-0.3, SK + 0.3]) { const o = tocka(s); S.dodaj(new THREE.BoxGeometry(0.16, 0.1, 0.16), S.snov('#e8b23a'), o.p.x, o.p.y - 0.06, o.p.z).rotation.y = o.ps; }
    // vagonček: ohišje + nosilec, na katerem so pritrjene puščice (točka krivulje = vrh nosilca)
    voz = new THREE.Group(); S.sc.add(voz);
    S.dodaj(new THREE.BoxGeometry(0.13, 0.06, 0.24), S.snov('#e2483d', { roughness: 0.35 }), 0, -0.058, 0, voz); S.dodaj(new THREE.BoxGeometry(0.1, 0.03, 0.1), S.snov('#8f1f1a'), 0, -0.022, 0.03, voz); S.dodaj(new THREE.SphereGeometry(0.028, 20, 14), S.snov('#f4f6fa', { metalness: 0.4, roughness: 0.3 }), 0, 0, 0, voz);
    pT = S.puscica(RUM, 0.02); pN = S.puscica(MOD, 0.02); pB = S.puscica(ZEL, 0.02);
    obrMat = new THREE.MeshStandardMaterial({ color: VIJ, emissive: VIJ, emissiveIntensity: 0.55, roughness: 0.35 }); obroc = S.dodaj(new THREE.TorusGeometry(1, 0.012, 8, 96), obrMat); obroc.frustumCulled = false;
    disk = S.dodaj(new THREE.CircleGeometry(1, 72), S.steklo('#c9a4ff', 0.2)); disk.renderOrder = 2;
    polmerPalica = S.dodaj(new THREE.CylinderGeometry(0.006, 0.006, 1, 8), new THREE.MeshBasicMaterial({ color: '#e9dcff' })); polmerPalica.castShadow = false;
  },
  postavi(S, k, T) {
    const q = (stanje = izracun(k, T)), o = q.o, lat = v3(0, 1, 0).cross(o.T).normalize(), gor = o.T.clone().cross(lat);
    voz.position.copy(o.p); voz.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lat, gor, o.T));
    pT.postavi(o.p, o.p.clone().addScaledVector(o.T, AL * q.gT)); pN.postavi(o.p, o.p.clone().addScaledVector(o.N, AL * q.gN)); pB.postavi(o.p, o.p.clone().addScaledVector(o.B, AL * q.gB));
    // pritisnjeni krog: raste iz dotikališča, ves čas se dotika tira v točki vagončka
    const R = q.Rs * q.gO, sred = o.p.clone().addScaledVector(o.N, R), zas = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(o.T, o.N, o.B));
    obroc.visible = q.gO > 0.02; if (obroc.visible) { obroc.geometry.dispose(); obroc.geometry = new THREE.TorusGeometry(R, 0.011, 8, 128); obroc.position.copy(sred); obroc.quaternion.copy(zas); }
    polmerPalica.visible = obroc.visible; if (obroc.visible) { polmerPalica.position.copy(o.p).addScaledVector(o.N, R / 2); polmerPalica.scale.set(1, R, 1); polmerPalica.quaternion.setFromUnitVectors(v3(0, 1, 0), o.N); }
    disk.visible = q.gD > 0.02; if (disk.visible) { disk.position.copy(sred); disk.quaternion.copy(zas); disk.scale.setScalar(R * q.gD); }
  },
  napisi(S, k, T) {
    const { s, u } = k, c = S.c, q = stanje, o = q.o;
    const na = (v) => { const p = v.clone().project(S.kam); return [(p.x + 1) * 540, (1 - p.y) * 960]; };
    const oznaka = (bes, v, barva, a = 1, vel = 44) => S.al(a, () => { const [x0, y0] = na(o.p), [x1, y1] = na(v), d = Math.hypot(x1 - x0, y1 - y0) || 1, x = x1 + (x1 - x0) / d * 30, y = y1 + (y1 - y0) / d * 30; c.font = `900 ${vel}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,10,16,.92)'; c.lineWidth = 10; c.strokeText(bes, x, y); c.fillStyle = barva; c.fillText(bes, x, y); });
    if (q.gT > 0.6) oznaka('T', o.p.clone().addScaledVector(o.T, AL), RUM, ramp(q.gT, 0.6, 1)); if (q.gN > 0.6) oznaka('N', o.p.clone().addScaledVector(o.N, AL), MOD, ramp(q.gN, 0.6, 1)); if (q.gB > 0.6) oznaka('B', o.p.clone().addScaledVector(o.B, AL), ZEL, ramp(q.gB, 0.6, 1));
    // r s pikami (odvodi po parametru t, oznaka iz zbirke)
    const rp = (x, y, n, v, b) => { const w = S.txt('r', x, y, v, b, 'left', 800); c.fillStyle = b; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + w / 2 + (i - (n - 1) / 2) * v * 0.2, y - v * 0.46, v * 0.07, 0, 7); c.fill(); } return w; };
    const ulomek = (x, y, v, b, levo, stevec, imen) => { let xx = x + S.txt(levo, x, y, v, b, 'left', 800) + v * 0.3; c.font = `800 ${v * 0.8}px ${F}`; const w = Math.max(stevec(0, 0, true), imen(0, 0, true)); stevec(xx + (w - stevec(0, 0, true)) / 2, y - v * 0.62); imen(xx + (w - imen(0, 0, true)) / 2, y + v * 0.62); c.fillStyle = b; c.fillRect(xx - 6, y - 3, w + 12, 5); return xx + w - x; };
    const niz = (deli, v, b) => (x, y, meri) => { let xx = x; for (const d of deli) { if (typeof d === 'number') { if (meri) { c.font = `800 ${v}px ${F}`; xx += c.measureText('r').width; } else xx += rp(xx, y, d, v, b); } else { if (meri) { c.font = `800 ${v}px ${F}`; xx += c.measureText(d).width; } else xx += S.txt(d, xx, y, v, b, 'left', 800); } } return xx - x; };
    if (s === 0) S.al(ramp(u, 0.35, 0.5), () => { S.okv(330, 1232, 420, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); S.txt('ukrivljenost  κ', 540, 1276, 34, SIV, 'center', 700); S.txt('?', 540, 1348, 96, RUM, 'center', 900); });
    if (s === 1) { S.kartica(1130, 290, ramp(u, 0.12, 0.2)); const vr = (a, crka, bes, b, y) => S.al(a, () => { S.txt(crka, 150, y, 58, b, 'left', 900); S.txt(bes, 225, y, 42, BEL, 'left', 700); });
      vr(ramp(u, 0.2, 0.3), 'T', 'tangenta – naprej', RUM, 1190); vr(ramp(u, 0.42, 0.52), 'N', 'glavna normala – v središče ovinka', MOD, 1275); vr(ramp(u, 0.7, 0.8), 'B', '= T × N   binormala', ZEL, 1360); }
    if (s === 2) { S.stevec(300, 'polmer obroča  1/κ', st(1 / o.kap), VIJ, ramp(u, 0.2, 0.3)); S.stevec(780, 'ukrivljenost  κ', st(o.kap), RUM, ramp(u, 0.62, 0.72)); }
    if (s === 3) { S.stevec(300, 'ukrivljenost  κ', st(o.kap), RUM); S.stevec(780, 'torzija  τ', st(o.tau), ZEL, ramp(u, 0.2, 0.3)); }
    if (s === 4) { const a = ramp(u, 0.03, 0.12), a2 = ramp(u, 0.5, 0.6); S.kartica(1110, 310, a);
      S.al(a, () => ulomek(250, 1190, 60, RUM, 'κ  =', niz(['|', 1, ' × ', 2, '|'], 48, RUM), niz(['|', 1, '|³'], 48, RUM)));
      S.al(a2, () => ulomek(250, 1338, 60, ZEL, 'τ  =', niz(['(', 1, ', ', 2, ', ', 3, ')'], 48, ZEL), niz(['|', 1, ' × ', 2, '|²'], 48, ZEL)));
      S.al(a, () => S.txt('izmerjeno: ' + st(o.kap), 800, 1190, 36, SIV, 'center', 700)); S.al(a2, () => S.txt('izmerjeno: ' + st(o.tau), 800, 1338, 36, SIV, 'center', 700)); }
    if (s === 5) { const a = ramp(u, 0.04, 0.12), [kn, tn] = numVij(1.3); S.al(a, () => { S.okv(110, 1094, 860, 112, 32, 'rgba(8,11,18,.9)'); S.txt('r(t) = (3 cos t, 3 sin t, t)      a² + b² = 10', 540, 1150, 40, BEL, 'center', 800); });
      S.stevec(300, 'κ = a/(a²+b²) = 3/10', st(kn), RUM, ramp(u, 0.3, 0.4)); S.stevec(780, 'τ = b/(a²+b²) = 1/10', st(tn), ZEL, ramp(u, 0.74, 0.82)); }
    if (s === 6) S.kljukice([['T′ = κN', 0.16], ['N′ = −κT + τB', 0.36], ['B′ = −τN', 0.68], ['′ = odvod po loku s;  pogoj: ṙ × r̈ ≠ 0', 0.86]], u, 1140);
  },
};
