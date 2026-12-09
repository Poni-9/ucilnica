// MAT III · Trojni integral v sferičnih (in cilindričnih) koordinatah, masa in težišče.
// Metafora: lesena polkrogla (R = 1 dm, ρ = 0,7 kg/dm³) visi na žeblju za rob. Fizikalno nihalo: θ'' = −(g·d/k²)·sin θ − c·θ',
// d = |PT| = R·√73/8, vztrajnostni moment okoli žeblja J = 7/5·m·R². V ravnovesju je težišče T točno pod žebljem (svinčnica),
// zato je nagib ravne ploskve tan α = (3R/8)/R. Koščki so prave celice sferičnih koordinat; masa in težišče se seštevata v kodi.
import { THREE, RUM, BEL, MOD, ZEL, RDE, SIV, PI, TAU, F, cl, ramp, ease, lerp, pop } from '../studio.js';
const RW = 1.0, PX = -0.3, PY = 3.2, ZB = -(RW + 0.4), ZF = RW + 0.14;      // polmer v svetu, žebelj, stojalo zadaj, konec žeblja spredaj
const RDM = 1, RHO = 0.7;                                                    // dm, kg/dm³
const ALFA = Math.atan(3 / 8);                                               // napoved nagiba
const G = 9.81, RM = 0.1, DM = RM * Math.sqrt(73) / 8, KN = G * DM / (1.4 * RM * RM), DUS = 1.5;   // pravo nihalo: polmer 10 cm
const NR = 4, NT = 4, NF = 12, DF = TAU / NF;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const st = (x, n = 2) => x.toFixed(n).replace('.', ',').replace('-', '−');
// točka polkrogle v telesnih koordinatah (izhodišče = žebelj P, os simetrije = +x, središče O = (0, −R, 0)); r v enotah R
const tocka = (r, th, fi) => v3(RW * r * Math.cos(th), -RW + RW * r * Math.sin(th) * Math.cos(fi), RW * r * Math.sin(th) * Math.sin(fi));
const eR = (th, fi) => v3(Math.cos(th), Math.sin(th) * Math.cos(fi), Math.sin(th) * Math.sin(fi)), eT = (th, fi) => v3(-Math.sin(th), Math.cos(th) * Math.cos(fi), Math.cos(th) * Math.sin(fi)), eF = (th, fi) => v3(0, -Math.sin(fi), Math.cos(fi));
let telo, celice, steklo, stekloMat, sprednjiMat, matLes, matStet, matIzb, zatic, tockaT, os, R, VSOTA;

// ploskev p(u, v), u, v ∈ [0, 1], z analitično normalo; trikotnike obrne tako, da gledajo v smeri normale
function krpa(poz, nor, p, n, N = 6) {
  const a = v3(), b = v3();
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([x, y]) => [p(x / N, y / N), n(x / N, y / N)]);
    for (const tr of [[0, 1, 2], [0, 2, 3]]) { a.subVectors(q[tr[1]][0], q[tr[0]][0]); b.subVectors(q[tr[2]][0], q[tr[0]][0]); const obrni = a.cross(b).dot(q[tr[0]][1].clone().add(q[tr[1]][1]).add(q[tr[2]][1])) < 0;
      for (const m of obrni ? [tr[0], tr[2], tr[1]] : tr) { poz.push(q[m][0].x, q[m][0].y, q[m][0].z); nor.push(q[m][1].x, q[m][1].y, q[m][1].z); } }
  }
}
function geoCelice(r1, r2, t1, t2, f1, f2, sred) {
  const poz = [], nor = [], L = lerp;
  if (r1 > 0) krpa(poz, nor, (u, v) => tocka(r1, L(t1, t2, u), L(f1, f2, v)), (u, v) => eR(L(t1, t2, u), L(f1, f2, v)).negate());
  krpa(poz, nor, (u, v) => tocka(r2, L(t1, t2, u), L(f1, f2, v)), (u, v) => eR(L(t1, t2, u), L(f1, f2, v)));
  if (t1 > 0) krpa(poz, nor, (u, v) => tocka(L(r1, r2, u), t1, L(f1, f2, v)), (u, v) => eT(t1, L(f1, f2, v)).negate());
  krpa(poz, nor, (u, v) => tocka(L(r1, r2, u), t2, L(f1, f2, v)), (u, v) => eT(t2, L(f1, f2, v)));
  krpa(poz, nor, (u, v) => tocka(L(r1, r2, u), L(t1, t2, v), f1), () => eF(0, f1).negate());
  krpa(poz, nor, (u, v) => tocka(L(r1, r2, u), L(t1, t2, v), f2), () => eF(0, f2));
  if (sred) for (let i = 0; i < poz.length; i += 3) { poz[i] -= sred.x; poz[i + 1] -= sred.y; poz[i + 2] -= sred.z; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}
const kot = (k) => { const A = [0.3, 0.0, -0.42, -0.42, -0.3, 0.0, 0.16], s = k.s; return s === 0 ? A[0] : lerp(A[s - 1], A[s], ramp(k.u, 0, 0.3)); };
const rez = (k) => (k.s < 2 ? 0 : k.s === 2 ? ramp(k.u, 0.04, 0.2) : k.s < 5 ? 1 : k.s === 5 ? 1 - ramp(k.u, 0.02, 0.2) : 0);            // razmik med koščki
const rentgen = (k) => (k.s === 0 ? 0 : k.s === 1 ? ramp(k.u, 0.28, 0.45) : 1);                                                       // sprednja polovica postane steklena
const izbran = (k) => (k.s !== 2 || k.u < 0.24 ? -1 : Math.min(NR - 1, Math.floor((k.u - 0.24) / 0.075)));                              // kateri košček v radialni vrsti sveti
const prestetih = (k) => (k.s < 3 ? 0 : k.s === 3 ? Math.round(celice.length * ramp(k.u, 0.08, 0.86)) : celice.length);

export default {
  znacka: 'UČILNICA · MAT III · 07', ozadje: '#10151f', tla: '#252d3a', sonce: 2.6, okolje: 0.55,
  naslovi: [['KJE JE', 'TEŽIŠČE?'], ['TOČNO', 'POD ŽEBLJEM'], ['RAZREŽI', 'NA KOŠČKE'], ['MASA', 'SEŠTEJ KOŠČKE'], ['TEŽIŠČE', 'z = ⅜ R'], ['PREVERIMO', 'NAGIB'], ['NA IZPITU', 'JACOBI']],
  kamera: (k) => ({ R: 12.2, h: 4.6, cilj: 1.77, a0: kot(k) + 0.02 * Math.sin(k.t * 0.7), hitrost: 0 }),
  zgradi(S) {
    // stojalo: podstavek, steber zadaj, žebelj (vodoravna palica) in svinčnica na njegovem koncu
    const kovina = S.snov('#9aa3b0', { metalness: 0.75, roughness: 0.3 });
    S.dodaj(new THREE.BoxGeometry(1.5, 0.1, 0.7), S.temno, PX, 0.05, ZB); S.dodaj(new THREE.BoxGeometry(0.13, PY + 0.25, 0.13), S.temno, PX, (PY + 0.25) / 2, ZB);
    const zebelj = S.dodaj(new THREE.CylinderGeometry(0.022, 0.022, ZF - ZB, 14), kovina, PX, PY, (ZF + ZB) / 2); zebelj.rotation.x = PI / 2;
    S.dodaj(new THREE.SphereGeometry(0.04, 16, 12), kovina, PX, PY, ZF);
    const DN = 1.22; S.dodaj(new THREE.CylinderGeometry(0.007, 0.007, PY - DN, 6), S.snov('#f2f2f2', { roughness: 0.8 }), PX, (PY + DN) / 2, ZF - 0.03);
    const utez = S.dodaj(new THREE.ConeGeometry(0.06, 0.2, 20), S.snov('#d8b24a', { metalness: 0.8, roughness: 0.3 }), PX, DN - 0.08, ZF - 0.03); utez.rotation.x = PI;
    // zatič, ki polkroglo na začetku drži naravnost; umakne se nazaj skozi steber
    zatic = S.dodaj(new THREE.CylinderGeometry(0.028, 0.028, 1.5, 12), kovina, PX - 0.03, PY - 1.72 * RW, ZB + 0.75); zatic.rotation.x = PI / 2;
    // telo: 192 celic sferičnih koordinat (os = os simetrije)
    telo = new THREE.Group(); telo.position.set(PX, PY, 0); S.sc.add(telo);
    matLes = S.snov('#c8935a', { roughness: 0.6 }); matStet = S.snov('#ffb326', { roughness: 0.45, emissive: '#ff9a00', emissiveIntensity: 0.25 }); matIzb = S.sveti('#fff2a8', 1.3);
    sprednjiMat = new THREE.MeshStandardMaterial({ color: '#c8935a', roughness: 0.6, transparent: false, opacity: 1 });
    celice = []; VSOTA = { m: 0, mz: 0 };
    for (let i = 0; i < NR; i++) for (let j = 0; j < NT; j++) {
      const r1 = i / NR, r2 = (i + 1) / NR, t1 = j / NT * PI / 2, t2 = (j + 1) / NT * PI / 2, sred = tocka((r1 + r2) / 2, (t1 + t2) / 2, DF / 2), geo = geoCelice(r1, r2, t1, t2, 0, DF, sred);
      const dV = (r2 ** 3 - r1 ** 3) / 3 * (Math.cos(t1) - Math.cos(t2)) * DF * RDM ** 3, dMz = (r2 ** 4 - r1 ** 4) / 4 * (Math.sin(t2) ** 2 - Math.sin(t1) ** 2) / 2 * DF * RDM ** 4;   // ∭ dV in ∭ z dV po celici (točno)
      for (let k = 0; k < NF; k++) { const spredaj = k < NF / 2, m = S.dodaj(geo, spredaj ? sprednjiMat : matLes, 0, 0, 0, telo); m.rotation.x = k * DF;
        const c = sred.clone().sub(v3(0, -RW, 0)).applyAxisAngle(v3(1, 0, 0), k * DF).add(v3(0, -RW, 0)); m.position.copy(c);
        celice.push({ m, i, j, k, spredaj, dV, dMz, r: (r1 + r2) / 2 * RDM }); VSOTA.m += RHO * dV; VSOTA.mz += RHO * dMz; }
    }
    // steklena lupina sprednje polovice (vidna, ko "pogledaš v notranjost")
    { const poz = [], nor = []; krpa(poz, nor, (u, v) => tocka(1, u * PI / 2, v * PI), (u, v) => eR(u * PI / 2, v * PI), 28); krpa(poz, nor, (u, v) => tocka(u, PI / 2, v * PI), (u, v) => eT(PI / 2, v * PI), 14);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      stekloMat = S.steklo('#ffe2b8', 0); steklo = S.dodaj(g, stekloMat, 0, 0, 0, telo); }
    // os simetrije in težišče (oznaki v prerezu)
    os = S.dodaj(new THREE.CylinderGeometry(0.012, 0.012, RW * 1.16, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), RW * 0.5, -RW, 0.012, telo); os.rotation.z = PI / 2; os.castShadow = false;
    tockaT = S.dodaj(new THREE.SphereGeometry(0.06, 24, 16), S.sveti(RDE, 1.6), 3 / 8 * RW, -RW, 0.012, telo); tockaT.castShadow = false;
    S.dodaj(new THREE.TorusGeometry(0.035, 0.012, 8, 20), kovina, 0, 0, 0, telo);   // očesce na robu
  },
  ponastavi() { R = { psi: 0, om: 0, zatic: 0 }; },
  korak(S, dt) {
    if (S.simT > 0.45) R.zatic = Math.min(1, R.zatic + dt / 0.45);             // zatič se umakne …
    if (R.zatic >= 1) for (let i = 0; i < 8; i++) { const h = dt / 8, th = R.psi + ALFA; R.om += (-KN * Math.sin(th) - DUS * R.om) * h; R.psi += R.om * h; }   // … in polkrogla zaniha
  },
  postavi(S, k, T) {
    const { s, u } = k;
    telo.rotation.z = R.psi; zatic.position.z = ZB + 0.75 - 1.2 * ease(R.zatic);
    const x = rentgen(k), g = 1 - 0.1 * rez(k), iz = izbran(k), np = prestetih(k);
    sprednjiMat.transparent = x > 0.001; sprednjiMat.opacity = 1 - x; sprednjiMat.depthWrite = x < 0.5; stekloMat.opacity = 0.3 * x; steklo.visible = x > 0.01;
    celice.forEach((c, n) => { c.m.scale.setScalar(g); if (c.spredaj) { c.m.visible = x < 0.99; c.m.castShadow = x < 0.5; return; }
      c.m.material = s === 2 && c.j === 2 && c.k === NF / 2 && c.i === iz ? matIzb : n < np && s === 3 ? matStet : s >= 4 && s <= 4 ? matStet : matLes; });
    const a = s === 1 ? ramp(u, 0.5, 0.62) : s > 1 ? 1 : 0; os.visible = a > 0.01; os.scale.y = Math.max(0.001, a);
    const b = s === 1 ? ramp(u, 0.62, 0.74) : s > 1 ? 1 : 0; tockaT.visible = b > 0.01; tockaT.scale.setScalar(Math.max(0.001, pop(b)) * (s === 4 ? 1 + 0.25 * Math.sin(T * 6) ** 2 : 1));
  },
  napisi(S, k) {
    const { s, u } = k, c = S.c;
    const na = (v) => { const q = v.clone().project(S.kam); return [(q.x + 1) * 540, (1 - q.y) * 960]; };
    const svet = (lok) => telo.localToWorld(lok.clone());
    const oznaka = (bes, v, dx, dy, barva, a = 1, vel = 40) => S.al(a, () => { const [x, y] = na(v); c.font = `900 ${vel}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,10,16,.92)'; c.lineWidth = 10; c.strokeText(bes, x + dx, y + dy); c.fillStyle = barva; c.fillText(bes, x + dx, y + dy); });
    const nagib = -R.psi * 180 / PI;
    if (s >= 1) oznaka('T', svet(v3(3 / 8 * RW, -RW, 0)), 40, -30, RDE, s === 1 ? ramp(u, 0.66, 0.76) : 1, 46);
    if (s === 4) oznaka('⅜ R', svet(v3(3 / 16 * RW, -RW, 0)), -150, 30, BEL, ramp(u, 0.6, 0.7), 52);
    if (s === 0) S.al(ramp(u, 0.5, 0.6), () => { S.okv(330, 1232, 420, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); S.txt('nagib', 540, 1276, 34, SIV, 'center', 700); S.txt('?', 540, 1348, 96, RUM, 'center', 900); });
    if (s === 1) { const a = ramp(u, 0.74, 0.84); S.al(a, () => { S.okv(170, 1240, 740, 110, 34, 'rgba(8,11,18,.88)', 'rgba(255,255,255,.14)', 3); S.txt('T leži na osi simetrije. Kje?', 540, 1296, 44, BEL, 'center', 800); }); }
    if (s === 2) { const iz = izbran(k), a = ramp(u, 0.22, 0.28) * (1 - ramp(u, 0.5, 0.55));
      if (iz >= 0) { const ce = celice.find((q) => q.i === iz && q.j === 2 && q.k === NF / 2); S.stevec(300, 'r  [dm]', st(ce.r, 3), BEL, a); S.stevec(780, 'ΔV  [cm³]', st(ce.dV * 1000, 1), RUM, a); }
      const b = ramp(u, 0.56, 0.63); S.kartica(1160, 250, b); S.al(b, () => { S.txt('dV = r² sin ϑ dr dϑ dφ', 540, 1250, 68, RUM, 'center', 800); S.txt('sferične koordinate:  J = r² sin ϑ', 540, 1350, 36, SIV, 'center', 700); }); }
    if (s === 3) { const np = prestetih(k); let m = 0; for (let n = 0; n < np; n++) m += RHO * celice[n].dV;
      S.stevec(300, 'Σ ρ · ΔV  [kg]', st(m, 3), RUM); S.stevec(780, 'ρ · ⅔πR³  [kg]', st(RHO * 2 / 3 * PI * RDM ** 3, 3), BEL, ramp(u, 0.5, 0.6));
      S.al(ramp(u, 0.05, 0.15), () => { S.okv(190, 1100, 700, 104, 32, 'rgba(8,11,18,.9)'); S.txt('m =', 230, 1152, 52, RUM, 'left', 800); S.integral(372, 1150, 78, 3, RUM); S.txt('ρ dV', 420, 1152, 52, RUM, 'left', 800); S.txt('ρ = 0,7   R = 1 dm', 570, 1152, 32, SIV, 'left', 700); }); }
    if (s === 4) { const a = ramp(u, 0.1, 0.2); S.kartica(1150, 270, a); S.al(a, () => { const y = 1232, v = 62; let x = 300; x += S.txt('z', x, y, v, RDE, 'left', 800); x += S.txt('T', x + 2, y + 22, 36, RDE, 'left', 800) + 22; x += S.txt('=', x, y, v, BEL, 'left', 800) + 22;
        S.txt('1', x + 28, y - 34, 46, BEL, 'center', 800); S.txt('m', x + 28, y + 34, 46, BEL, 'center', 800); S.okv(x, y - 3, 56, 6, 3, BEL); x += 110; S.integral(x, y, v * 1.4, 3, RUM); x += 62; S.txt('z ρ dV', x, y, v, RUM, 'left', 800); });
      S.al(ramp(u, 0.62, 0.72), () => S.txt(`Σ z·ρ·ΔV / m = ${st(VSOTA.mz / VSOTA.m / RDM, 3)} R = ⅜ R`, 540, 1360, 46, ZEL, 'center', 800)); }
    if (s === 5) { // kotomer: lok med svinčnico in ravno ploskvijo
      const a = ramp(u, 0.12, 0.3), P = v3(PX, PY, 0), kon = -PI / 2 + R.psi * a, tt = []; for (let i = 0; i <= 24; i++) { const f = lerp(-PI / 2, kon, i / 24); tt.push(na(v3(PX + 0.8 * Math.cos(f), PY + 0.8 * Math.sin(f), 0))); }
      S.al(a, () => { c.strokeStyle = RUM; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); tt.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); const [p0x, p0y] = na(P), [fx, fy] = na(v3(PX + 1.0 * Math.cos(kon), PY + 1.0 * Math.sin(kon), 0)); c.lineWidth = 4; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(p0x, p0y); c.lineTo(fx, fy); c.stroke(); c.setLineDash([]); });
      oznaka('α', v3(PX - 0.22, PY - 1.05, 0), -10, 10, RUM, a, 54);
      S.stevec(300, 'arctan ⅜', st(ALFA * 180 / PI, 1) + '°', BEL, ramp(u, 0.3, 0.4)); S.stevec(780, 'kotomer', st(nagib, 1) + '°', RUM, ramp(u, 0.72, 0.8)); }
    if (s === 6) S.kljukice([['cilindrične:  dV = r dr dφ dz', 0.2], ['sferične:  dV = r² sin ϑ dr dϑ dφ', 0.42], ['težišče: vsoto deli z maso m', 0.76]], u, 1180);
  },
};
