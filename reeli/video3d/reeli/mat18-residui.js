// MAT III · Izrek o residuih. Metafora: napeta opna nad kompleksno ravnino z višino |f(z)|, f(z) = 1/(z² + 1); pola ±i sta
// šotorska drogova pod opno (višina je navzgor omejena, v resnici gre v neskončno). Na opni leži zanka iz vrvi, po njej drsi kroglica.
// Števec je ∮ f(z) dz, izračunan numerično po dejanski zanki: spremeni se samo, ko zanka zdrsne čez vrh droga.
import { THREE, RUM, BEL, MOD, ZEL, RDE, SIV, PI, TAU, F, cl, ramp, ease, lerp } from '../studio.js';
const Y0 = 1.3, M = 0.5, RB = 2.4, HZ = 0.165, CAP = 5, DV = 0.03, H0 = 1.0;        // plošča, merilo, polovica območja (enote), merilo višine, omejitev |f|, vrv nad opno, začetna višina vrvi
const POLI = [[0, 1], [0, -1]], TH0 = -PI / 2, OMB = TAU / 4.2, TZ = 0.5;          // pola ±i; začetek kroglice; kotna hitrost kroglice po prizoru 1
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const st = (x, n = 2) => { if (!isFinite(x) || Math.abs(x) > 99) return '∞'; const q = Math.abs(x) < 0.5 * 10 ** -n ? 0 : x; return q.toFixed(n).replace('.', ',').replace('-', '−'); };
// --- matematika ---
const f = (x, y) => { const a = x * x - y * y + 1, b = 2 * x * y, n = a * a + b * b; return [a / n, -b / n]; };          // 1/(z² + 1)
const visina = (x, y) => { const a = x * x - y * y + 1, b = 2 * x * y; return HZ * CAP * Math.tanh(1 / (CAP * Math.hypot(a, b) + 1e-9)); };
const svet = (x, y, dv = 0) => v3(M * x, Y0 + visina(x, y) + dv, -M * y);
const C0 = [0, 1, 1, 1, 0], CA = [-0.55, 1.15, 1.25, 0.75, 0], CB = [0.5, 0.8, 1.0, 1.1, 0.18], CD = [0, 0, 1.7, 2.0, 0];   // zanke: [središče x, y, polosi a, b, valovitost]
const med = (A, B, q) => A.map((a, i) => lerp(a, B[i], q));
function zanka(k) { const { s, u } = k;
  if (s < 2) return C0; if (s === 2) return med(med(C0, CA, ramp(u, 0.06, 0.36)), CB, ramp(u, 0.42, 0.74));
  if (s === 3) return med(CB, C0, ramp(u, 0.1, 0.55)); if (s === 4) return C0; if (s === 5) return med(C0, CD, ramp(u, 0.12, 0.6)); return CD; }
const tocka = (P, th) => { const r = 1 + P[4] * Math.cos(3 * th + 0.6); return [P[0] + P[2] * r * Math.cos(th), P[1] + P[3] * r * Math.sin(th)]; };
// ∮ f dz po zanki P od kota th0 do th1 (sredinsko pravilo na N tetivah)
function integral(P, th0 = 0, th1 = TAU, N = 1200) { let re = 0, im = 0, a = tocka(P, th0); for (let j = 1; j <= N; j++) { const b = tocka(P, th0 + (th1 - th0) * j / N), [fr, fi] = f((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), dx = b[0] - a[0], dy = b[1] - a[1]; re += fr * dx - fi * dy; im += fr * dy + fi * dx; a = b; } return [re, im]; }
// ovojno število zanke okoli točke p (koliko drogov zanka objame)
function ovoj(P, p, N = 400) { let v = 0, a = tocka(P, 0), ka = Math.atan2(a[1] - p[1], a[0] - p[0]); for (let j = 1; j <= N; j++) { const b = tocka(P, TAU * j / N), kb = Math.atan2(b[1] - p[1], b[0] - p[0]); let d = kb - ka; if (d > PI) d -= TAU; if (d < -PI) d += TAU; v += d; ka = kb; } return Math.round(v / TAU); }
let Z2 = 0, vrv, kroglica, glave, glaveMat, R;
const kotKroglice = (k, T) => { if (k.s === 0) return TH0; if (k.s === 1) return TH0 + TAU * ease((k.u - 0.08) / 0.8); const t = T - Z2; return TH0 + OMB * (t - TZ * (1 - Math.exp(-t / TZ))); };

export default {
  znacka: 'UČILNICA · MAT III · 18', ozadje: '#10151f', tla: '#252d3a', sonce: 2.5, okolje: 0.5,
  naslovi: [['INTEGRAL BREZ', 'INTEGRIRANJA?'], ['KROGLICA SEŠTEVA', 'f(z) · dz'], ['PREMAKNI ZANKO:', 'ŠTEVEC OSTANE'], ['IZREK', 'O RESIDUIH'], ['PRIMER', 'f(z) = 1/(z² + 1)'], ['ŠE EN DROG:', 'ŠTEVEC SKOČI'], ['NA IZPITU', 'POVEJ']],
  kamera: () => ({ R: 13.4, h: 10.8, cilj: 0.5, a0: 0.74, hitrost: 0.008 }),
  zgradi(S) {
    Z2 = S.CAS.prizori[0].d + S.CAS.prizori[1].d;
    S.dodaj(new THREE.CylinderGeometry(0.55, 0.78, Y0 - 0.1, 40), S.temno, 0, (Y0 - 0.1) / 2, 0);
    S.dodaj(new THREE.BoxGeometry(2 * M * RB + 0.16, 0.1, 2 * M * RB + 0.16), S.les, 0, Y0 - 0.05, 0);
    // opna: ravninska mreža z višino |f| (omejeno), barva po višini, natisnjena mreža Re/Im
    const N = 170, geo = new THREE.PlaneGeometry(2 * M * RB, 2 * M * RB, N, N), p = geo.attributes.position, bar = [], c1 = new THREE.Color('#22386f'), c2 = new THREE.Color('#3f8fd0'), c3 = new THREE.Color('#ffd27a'), c4 = new THREE.Color('#ff7a4a'), cc = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) / M, y = p.getY(i) / M, h = visina(x, y); p.setZ(i, h); const q = h / (HZ * CAP);
      if (q < 0.12) cc.lerpColors(c1, c2, q / 0.12); else if (q < 0.5) cc.lerpColors(c2, c3, (q - 0.12) / 0.38); else cc.lerpColors(c3, c4, (q - 0.5) / 0.5); bar.push(cc.r, cc.g, cc.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(bar, 3)); geo.computeVertexNormals();
    const tk = document.createElement('canvas'); tk.width = tk.height = 1024; const g = tk.getContext('2d'), e = 512 / RB; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512);
    for (let i = -4; i <= 4; i++) { g.fillStyle = i ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,1)'; const w = i ? 3 : 0; g.fillRect(i * e / 2 * 1 - w / 2, -512, w, 1024); g.fillRect(-512, i * e / 2 - w / 2, 1024, w); }
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-2.5, -512, 5, 1024); g.fillRect(-512, -2.5, 1024, 5);
    const tx = new THREE.CanvasTexture(tk); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const opna = S.dodaj(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: tx, roughness: 0.6, side: THREE.DoubleSide }), 0, Y0, 0); opna.rotation.x = -PI / 2;
    // vrhova drogov (glavi) – zasvetita, ko ju zanka objame
    glaveMat = POLI.map(() => new THREE.MeshStandardMaterial({ color: '#cfd6e2', emissive: RUM, emissiveIntensity: 0, roughness: 0.35 }));
    glave = POLI.map((q, i) => S.dodaj(new THREE.SphereGeometry(0.055, 24, 16), glaveMat[i], M * q[0], Y0 + HZ * CAP + 0.03, -M * q[1]));
    vrv = S.dodaj(new THREE.BufferGeometry(), S.snov('#f6ecd6', { roughness: 0.75 }));
    kroglica = S.dodaj(new THREE.SphereGeometry(0.07, 28, 20), S.sveti(RUM, 1.5));
  },
  ponastavi() { R = { pad: 0, vy: 0 }; },
  korak(S, dt, k) { if (((k.s === 0 && k.u > 0.6) || k.s > 0) && R.pad < H0) { R.vy += 9.8 * dt; R.pad = Math.min(H0, R.pad + R.vy * dt); } },   // vrv spustiš: prosto pade na opno
  postavi(S, k, T) {
    const P = zanka(k), yv = Y0 + H0 - R.pad, na = (th) => { const [x, y] = tocka(P, th), q = svet(x, y, DV); q.y = Math.max(q.y, yv); return q; };
    const tt = []; for (let j = 0; j < 180; j++) tt.push(na(TAU * j / 180));
    vrv.geometry.dispose(); vrv.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tt, true), 360, 0.021, 8, true);
    kroglica.position.copy(na(kotKroglice(k, T))); kroglica.position.y += 0.03;
    POLI.forEach((q, i) => { const not = R.pad >= H0 && ovoj(P, q) !== 0; glaveMat[i].emissiveIntensity = not ? 2.2 : 0; glaveMat[i].color.set(not ? RUM : '#cfd6e2'); });
  },
  napisi(S, k, T) {
    const { s, u } = k, c = S.c, P = zanka(k);
    const na = (v) => { const q = v.clone().project(S.kam); return [(q.x + 1) * 540, (1 - q.y) * 960]; };
    const oznaka = (bes, v, dx, dy, barva, a = 1, vel = 40) => S.al(a, () => { const [x, y] = na(v); c.font = `900 ${vel}px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,10,16,.92)'; c.lineWidth = 10; c.strokeText(bes, x + dx, y + dy); c.fillStyle = barva; c.fillText(bes, x + dx, y + dy); });
    const trak = (a, f, w = 760) => S.al(a, () => { S.okv(540 - w / 2, 1094, w, 110, 34, 'rgba(8,11,18,.9)', 'rgba(255,255,255,.14)', 2); f(); });
    const oint = (x, y, v, b) => { S.integral(x, y, v * 1.5, 1, b, true); };
    const znotraj = POLI.filter((q) => ovoj(P, q) !== 0).length, drog = ['drogov', 'drog', 'drogova'][znotraj] || 'drogov';
    oznaka('i', glave[0].position, 0, -44, BEL, 1, 44); oznaka('−i', glave[1].position, 0, -44, BEL, 1, 44);
    oznaka('Re', v3(M * RB, Y0, 0), 34, 10, SIV, 1, 32); oznaka('Im', v3(0, Y0, -M * RB), 0, -26, SIV, 1, 32);
    if (s === 0) S.al(ramp(u, 0.72, 0.82), () => { S.okv(250, 1232, 580, 170, 36, 'rgba(8,11,18,.86)', RUM, 5); oint(330, 1317, 70, RUM); S.txt('f(z) dz  =  ?', 380, 1317, 70, RUM, 'left', 900); });
    if (s === 1) { const [re, im] = integral(P, TH0, kotKroglice(k, T), 600); S.stevec(300, 'realni del vsote', st(re), BEL); S.stevec(780, 'imaginarni del', st(im), MOD);
      trak(ramp(u, 0.3, 0.4), () => S.txt('vsota koščkov  f(z) · dz  po zanki', 540, 1150, 44, RUM, 'center', 800), 860); }
    if (s === 2 || s === 5) { const [re, im] = integral(P); S.stevec(300, 'Re ∮ f(z) dz', st(re), BEL); S.stevec(780, 'Im ∮ f(z) dz', st(im), MOD);
      const dva = s === 5 ? ramp(u, 0.74, 0.82) : 0;
      trak(s === 2 ? ramp(u, 0.3, 0.4) : 1 - dva, () => S.txt(`zanka objame: ${znotraj} ${drog}`, 540, 1150, 48, RUM, 'center', 900));
      if (dva > 0) trak(dva, () => S.txt('1/(2i) + (−1/(2i)) = 0', 540, 1150, 52, ZEL, 'center', 900)); }
    if (s === 3) { const a = ramp(u, 0.2, 0.3); S.kartica(1130, 290, a); S.al(a, () => { const v = 64, y = 1232; let x = 150; oint(x, y, v, RUM); S.txt('C', x + 6, y + v * 1.02, v * 0.44, RUM, 'center', 700); x += v * 0.62; x += S.txt('f(z) dz', x, y, v, RUM, 'left', 800) + 22; x += S.txt('=', x, y, v, BEL, 'left', 800) + 22; x += S.txt('2πi ·', x, y, v, BEL, 'left', 800) + 18; x += S.txt('Σ', x, y, v * 1.25, ZEL, 'left', 700) + 12; S.txt('Res f(z)', x, y, v, ZEL, 'left', 800); S.txt('z = aₖ', x + 62, y + v * 0.86, v * 0.42, ZEL, 'center', 700);
        S.txt('integral po sklenjeni C', 300, 1376, 32, RUM, 'center', 700); S.txt('poli aₖ znotraj C', 790, 1376, 32, ZEL, 'center', 700); }); }
    if (s === 4) { const [re] = integral(P); S.kartica(1126, 296, ramp(u, 0.03, 0.1));
      S.al(ramp(u, 0.03, 0.1), () => S.txt('f(z) = 1/(z² + 1):   pola  z = i  in  z = −i', 540, 1180, 42, BEL, 'center', 800));
      S.al(ramp(u, 0.3, 0.38), () => S.txt('znotraj C: |z − i| = 1 je samo pol z = i (1. reda)', 540, 1246, 38, BEL, 'center', 800));
      S.al(ramp(u, 0.46, 0.54), () => { let x = 196; x += S.txt('Res f(z) = ', x, 1308, 42, ZEL, 'left', 800); const w = S.txt('lim', x, 1308, 42, ZEL, 'left', 800); S.txt('z→i', x + w / 2, 1338, 22, ZEL, 'center', 800); S.txt(' (z − i) f(z) = 1/(2i)', x + w, 1308, 42, ZEL, 'left', 800); });
      S.al(ramp(u, 0.78, 0.86), () => { oint(222, 1384, 44, RUM); S.txt(`f(z) dz = 2πi · 1/(2i) = π = ${st(re, 4)}`, 250, 1384, 44, RUM, 'left', 800); }); }
    if (s === 6) S.kljukice([['f analitična, razen v a₁, …, aₙ znotraj C', 0.1], ['C sklenjena, odsekoma gladka', 0.5], ['smer: nasproti urinemu kazalcu', 0.72], ['pol 1. reda: Res f = lim (z − a) f(z)', 0.86]], u, 1150);
  },
};
