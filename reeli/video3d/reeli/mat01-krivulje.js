// MAT III · Krivulje: parametrizacija, tangenta, dolžina loka, naravni parameter.
// Metafora: vzmet iz žice med dvema čeljustma na merilni klopi. r(t) = (a cos t, a sin t, b t), a = 12, b = 5 (cm), t ∈ [0, 4π].
// Kroglica potuje po žici enakomerno v t; puščica je ṙ(t). Ko čeljusti razmakneš, se vzmet raztegne v ravno žico: družina vijačnic
// z a² + b² = 169 ohranja dolžino (žica se ne razteza), zato se razdalja med koncema ustavi točno pri 52π. Vse številke so izračunane v kodi.
import { THREE, RUM, BEL, MOD, ZEL, RDE, SIV, PI, TAU, F, cl, ramp, ease, lerp, pop } from '../studio.js';
const A = 12, B = 5, V0 = Math.hypot(A, B), TK = 4 * PI, BETA0 = Math.atan2(A, B);
const SC = 4.4 / (13 * 4 * Math.PI), CY = 2.2, RZ = 0.034, AL = 0.052, NS = 320, NO = 10, YK = CY - 0.62;       // merilo cm → svet, višina osi, polmer žice, merilo puščice, klop
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const st = (x, n = 2) => x.toFixed(n).replace('.', ',').replace('-', '−');
const ab = (q) => { const be = BETA0 * (1 - ease(q)); return [V0 * Math.sin(be), V0 * Math.cos(be)]; };               // (a, b) med raztegovanjem; a² + b² = 169
const rMat = (t, a = A, b = B) => [a * Math.cos(t), a * Math.sin(t), b * t];                                          // krivulja v matematičnih enotah
const svet = (t, q) => { const [a, b] = ab(q); return v3(SC * b * (t - TK / 2), CY + SC * a * Math.cos(t), SC * a * Math.sin(t)); };
const odvod = (t, q) => { const [a, b] = ab(q); return v3(b, -a * Math.sin(t), a * Math.cos(t)); };                   // ṙ(t) v svetovnih oseh (brez merila)
const hitrostNum = (t, h = 1e-4) => { const p = rMat(t + h), m = rMat(t - h); return Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]) / (2 * h); };   // |ṙ(t)| numerično
const hitrostS = (s, h = 1e-3) => { const p = rMat((s + h) / V0), m = rMat((s - h) / V0); return Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]) / (2 * h); };   // |r′(s)| numerično
const dolzina = (t1, n = 600) => { let L = 0, p = rMat(0); for (let i = 1; i <= n; i++) { const r = rMat(t1 * i / n); L += Math.hypot(r[0] - p[0], r[1] - p[1], r[2] - p[2]); p = r; } return L; };   // ∫|ṙ| dt kot vsota drobnih korakov
let zica, zGeo, celj, kroglica, kroglica2, pHit, ZAC, qZadnji = -1, bZadnji = '';
const Q = (k) => (k.s < 4 ? 0 : k.s === 4 ? ramp(k.u, 0.56, 0.93) : k.s === 5 ? 1 - ramp(k.u, 0.02, 0.3) : 0);
const tKroglice = (T) => TK * cl((T - ZAC[1] - 0.25) / (ZAC[4] - ZAC[1] - 0.6));                                        // enakomerno v t skozi prizore 1–3
const sKroglice2 = (T) => V0 * TK * cl((T - ZAC[5] - 0.32 * (ZAC[6] - ZAC[5])) / ((ZAC[7] - ZAC[5]) * 0.9));          // naravni parameter: s = prevožena pot

function mojaPuscica(S, barva, deb) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: barva, roughness: 0.4, emissive: barva, emissiveIntensity: 0.5 });
  const steblo = new THREE.Mesh(new THREE.CylinderGeometry(deb, deb, 1, 14), mat), konica = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 18), mat); steblo.castShadow = konica.castShadow = true; g.add(steblo, konica); S.sc.add(g);
  g.postavi = (od, vek) => { const L = vek.length(); g.visible = L > 0.02; if (!g.visible) return; const hl = Math.min(deb * 6, L * 0.55), hr = hl * 0.45; g.position.copy(od); g.quaternion.setFromUnitVectors(v3(0, 1, 0), vek.clone().normalize());
    steblo.scale.set(1, L - hl, 1); steblo.position.y = (L - hl) / 2; konica.scale.set(hr, hl, hr); konica.position.y = L - hl / 2; g.konec = od.clone().add(vek); };
  return g;
}
function osveziZico(q, tSled, mSled, mPas) {
  const kljuc = [tSled.toFixed(3), mSled.toFixed(3), mPas.toFixed(3)].join();
  const poz = zGeo.attributes.position, nor = zGeo.attributes.normal, bar = zGeo.attributes.color, c0 = new THREE.Color('#c3ccd9'), cS = new THREE.Color(RUM), cP = new THREE.Color('#3f7fe0'), cc = new THREE.Color();
  if (q !== qZadnji) { const [a, b] = ab(q);
    for (let i = 0; i <= NS; i++) { const t = TK * i / NS, C = svet(t, q), Tn = odvod(t, q).normalize(), N = v3(0, -Math.cos(t), -Math.sin(t)), Bn = Tn.clone().cross(N);
      for (let j = 0; j < NO; j++) { const f = j / NO * TAU, n = N.clone().multiplyScalar(Math.cos(f)).addScaledVector(Bn, Math.sin(f)), m = i * NO + j; poz.setXYZ(m, C.x + RZ * n.x, C.y + RZ * n.y, C.z + RZ * n.z); nor.setXYZ(m, n.x, n.y, n.z); } }
    poz.needsUpdate = nor.needsUpdate = true; zGeo.computeBoundingSphere(); qZadnji = q; }
  if (kljuc !== bZadnji) { for (let i = 0; i <= NS; i++) { const t = TK * i / NS, s = V0 * t; cc.copy(c0); if (Math.floor(s / 20) % 2 === 1) cc.lerp(cP, mPas); if (t <= tSled) cc.lerp(cS, mSled); for (let j = 0; j < NO; j++) bar.setXYZ(i * NO + j, cc.r, cc.g, cc.b); } bar.needsUpdate = true; bZadnji = kljuc; }
}
const kamR = (k) => lerp(9.8, 18.0, ease(Q(k)));

export default {
  znacka: 'UČILNICA · MAT III · 01', ozadje: '#10151f', tla: '#252d3a', sonce: 2.7, okolje: 0.6,
  naslovi: [['KOLIKO ŽICE', 'GRE V VZMET?'], ['PARAMETRIZACIJA', 'r(t)'], ['TANGENTA', 'ODVOD = HITROST'], ['DOLŽINA LOKA', null], ['PRIMER', 'a = 12, b = 5'], ['NARAVNI', 'PARAMETER s'], ['NA IZPITU', 'POVEJ']],
  kamera: (k, T) => { const R = kamR(k), q = ease(Q(k)), a = k.s === 0 ? lerp(0.95, 0.42, ramp(k.u, 0, 0.9)) : 0.42 + 0.1 * Math.sin((T - ZAC[1]) * 0.22); return { R, h: CY + 0.2 * R, cilj: CY - 0.36 * R / 11, a0: lerp(a, 0.1, q), hitrost: 0 }; },
  zgradi(S) {
    ZAC = [0]; S.CAS.prizori.forEach((p) => ZAC.push(ZAC[ZAC.length - 1] + p.d));
    // merilna klop z nogama in merilom (črtica na vsakih 10 cm)
    S.dodaj(new THREE.BoxGeometry(5.3, 0.1, 0.62), S.les, 0, YK - 0.05, 0);
    for (const x of [-1.9, 1.9]) S.dodaj(new THREE.BoxGeometry(0.16, YK - 0.1, 0.5), S.temno, x, (YK - 0.1) / 2, 0);
    for (let n = -3; n <= 3; n++) S.dodaj(new THREE.BoxGeometry(n === 0 ? 0.022 : 0.012, 0.012, 0.2), S.temno, n * 10 * SC, YK + 0.004, 0.2).castShadow = false;
    // čeljusti (drsnika), ki držita konca žice
    const kovina = S.snov('#6f7a8c', { metalness: 0.6, roughness: 0.4 });
    celj = [-1, 1].map((p) => { const g = new THREE.Group(); S.dodaj(new THREE.BoxGeometry(0.06, 0.84, 0.76), kovina, p * 0.035, CY - 0.02, 0, g); S.dodaj(new THREE.BoxGeometry(0.3, 0.1, 0.56), kovina, p * 0.1, YK + 0.05, 0, g); S.dodaj(new THREE.BoxGeometry(0.07, CY - 0.46 - YK, 0.2), kovina, p * 0.035, (CY - 0.46 + YK) / 2, 0, g); S.sc.add(g); return g; });
    // žica: lastna cev (da se med raztegovanjem samo premikajo oglišča)
    zGeo = new THREE.BufferGeometry(); const n = (NS + 1) * NO, ind = [];
    for (const ime of ['position', 'normal', 'color']) zGeo.setAttribute(ime, new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    for (let i = 0; i < NS; i++) for (let j = 0; j < NO; j++) { const p = i * NO + j, r = i * NO + (j + 1) % NO; ind.push(p, r, p + NO, r, r + NO, p + NO); } zGeo.setIndex(ind);
    zica = S.dodaj(zGeo, new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.32, side: THREE.DoubleSide })); zica.frustumCulled = false;
    kroglica = S.dodaj(new THREE.SphereGeometry(0.07, 28, 20), S.snov('#ff5a4a', { roughness: 0.3, emissive: '#ff2a1a', emissiveIntensity: 0.25 }));
    kroglica2 = S.dodaj(new THREE.SphereGeometry(0.07, 28, 20), S.snov(ZEL, { roughness: 0.3, emissive: '#18a060', emissiveIntensity: 0.3 }));
    pHit = mojaPuscica(S, RUM, 0.022);
  },
  ponastavi() { qZadnji = -1; bZadnji = ''; },
  postavi(S, k, T) {
    const { s, u } = k, q = Q(k), [, b] = ab(q), xk = SC * b * TK / 2;
    celj[0].position.x = -xk; celj[1].position.x = xk;
    const tb = tKroglice(T), mSled = s === 3 ? ramp(u, 0.04, 0.2) : s === 4 ? 1 - ramp(u, 0, 0.12) : 0, mPas = s === 4 ? ramp(u, 0.9, 1) : s > 4 ? 1 : 0;
    osveziZico(q, tb, mSled, mPas);
    // kroglica 1: pride iz leve čeljusti, na koncu izgine v desno
    const v1 = s < 1 ? 0 : s <= 3 ? Math.min(cl((T - ZAC[1]) / 0.35), 1 - cl((T - ZAC[4] + 0.35) / 0.3)) : 0; kroglica.visible = v1 > 0.01; kroglica.scale.setScalar(Math.max(0.001, v1)); kroglica.position.copy(svet(tb, 0));
    const dH = s === 2 ? ramp(u, 0.06, 0.24) : s === 3 ? 1 - ramp(u, 0.88, 0.97) : 0; pHit.postavi(svet(tb, 0), odvod(tb, 0).multiplyScalar(AL * dH)); if (!kroglica.visible) pHit.visible = false;
    // kroglica 2: naravni parameter
    const s2 = sKroglice2(T), t2 = s2 / V0, v2 = s === 5 ? ramp(u, 0.26, 0.32) : s === 6 ? 1 : 0; kroglica2.visible = v2 > 0.01; kroglica2.scale.setScalar(Math.max(0.001, v2)); kroglica2.position.copy(svet(t2, q));
  },
  napisi(S, k, T) {
    const { s, u } = k, c = S.c, q = Q(k);
    const na = (v) => { const p = v.clone().project(S.kam); return [(p.x + 1) * 540, (1 - p.y) * 960]; };
    const oznaka = (bes, v, dx, dy, barva, a = 1, vel = 40) => S.al(a, () => { const [x, y] = na(v); c.font = `900 ${vel}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,10,16,.92)'; c.lineWidth = 10; c.strokeText(bes, x + dx, y + dy); c.fillStyle = barva; c.fillText(bes, x + dx, y + dy); });
    const tb = tKroglice(T), medKoncema = svet(TK, q).distanceTo(svet(0, q)) / SC;
    if (s === 0) { S.stevec(300, 'med koncema  [cm]', st(medKoncema), BEL, ramp(u, 0.62, 0.72)); S.stevec(780, 'dolžina žice', '?', RUM, ramp(u, 0.3, 0.4)); }
    if (s === 1) { const a = ramp(u, 0.2, 0.3); S.kartica(1150, 260, a); S.al(a, () => { S.txt('r(t) = (a cos t, a sin t, b t)', 540, 1240, 60, RUM, 'center', 800); S.txt('t = ' + st(tb), 540, 1344, 50, BEL, 'center', 800); }); }
    if (s === 2 || s === 3) if (pHit.visible) oznaka('ṙ(t)', pHit.konec, 0, -40, RUM, s === 2 ? ramp(u, 0.2, 0.3) : 1 - ramp(u, 0.85, 0.95), 46);
    if (s === 2) { S.stevec(300, '|ṙ(t)|  izmerjeno', st(hitrostNum(tb)), RUM, ramp(u, 0.3, 0.4)); S.stevec(780, '√(a² + b²)', st(Math.hypot(A, B)), BEL, ramp(u, 0.66, 0.74)); }
    if (s === 3) { const a = ramp(u, 0.06, 0.16); S.al(a, () => { S.okv(130, 1094, 820, 112, 32, 'rgba(8,11,18,.9)'); const y = 1150; S.txt('l =', 170, y, 50, RUM, 'left', 800); S.integral(288, y, 80, 1, RUM); S.txt('b', 304, y - 34, 26, RUM, 'center', 800); S.txt('a', 276, y + 38, 26, RUM, 'center', 800); S.txt('√(ẋ(t)² + ẏ(t)² + ż(t)²) dt', 326, y, 50, RUM, 'left', 800); });
      S.stevec(300, 't', st(tb), BEL, a); S.stevec(780, 'vsota korakov  [cm]', st(dolzina(tb)), RUM, a); }
    if (s === 4) { S.kartica(1120, 300, ramp(u, 0.03, 0.1));
      S.al(ramp(u, 0.03, 0.1), () => S.txt('a = 12,  b = 5,  t ∈ [0, 4π]', 540, 1172, 46, BEL, 'center', 800));
      S.al(ramp(u, 0.3, 0.36), () => S.txt(`|ṙ| = √(144 + 25) = ${st(hitrostNum(1), 0)}`, 540, 1238, 46, RUM, 'center', 800));
      S.al(ramp(u, 0.4, 0.47), () => S.txt(`l = 13 · 4π = 52π ≈ ${st(dolzina(TK, 4000))} cm`, 540, 1304, 46, ZEL, 'center', 800));
      S.al(ramp(u, 0.56, 0.62), () => S.txt(`med koncema:  ${st(medKoncema)} cm`, 540, 1372, 46, MOD, 'center', 800)); }
    if (s === 5 || s === 6) { const s2 = sKroglice2(T), al = s === 5 ? ramp(u, 0.3, 0.4) : 1; for (const sv of [0, 40, 80, 120, 160]) { const t = sv / V0, p = svet(t, q), [a] = ab(q); oznaka(String(sv), p.add(v3(0, Math.cos(t), Math.sin(t)).multiplyScalar(SC * a * 0.0 + 0.0)), 0, Math.cos(t) > 0 ? -34 : 36, '#9cc4ff', al, 32); }
      if (s === 5) { S.al(ramp(u, 0.36, 0.46), () => { S.okv(130, 1094, 820, 112, 32, 'rgba(8,11,18,.9)'); S.txt('t = s/13:   r(s) = (12 cos(s/13), 12 sin(s/13), 5s/13)', 540, 1150, 33, BEL, 'center', 800); });
        S.stevec(300, 'pot s  [cm]', st(s2), ZEL, ramp(u, 0.3, 0.4)); S.stevec(780, '|r′(s)|  izmerjeno', st(hitrostS(Math.max(s2, 0.01))), RUM, ramp(u, 0.74, 0.82)); } }
    if (s === 6) S.kljukice([['tangenta:  r(t₀) + λ ṙ(t₀),   ṙ(t₀) ≠ 0', 0.14], ['dolžina:  l = ∫ |ṙ(t)| dt', 0.42], ['naravni parameter s:  |r′(s)| = 1', 0.7]], u, 1180);
  },
};
