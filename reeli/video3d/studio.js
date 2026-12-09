// Skupni "studio" za 3D reele: oder (tla, luči, kamera), pomožna telesa, delci, 2D napisi, podnapisi.
// Reel je modul v reeli/<id>.js z default exportom { znacka, naslovi, zgradi(S), korak(S,dt,k), postavi(S,k,T), napisi(S,k,T) }.
import * as THREE from 'three';
import { RoomEnvironment } from './node_modules/three/examples/jsm/environments/RoomEnvironment.js';
export { THREE };
export const W = 1080, H = 1920, FPS = 30, F = 'Inter, system-ui, sans-serif', PI = Math.PI, TAU = 2 * Math.PI;
export const RUM = '#ffc530', BEL = '#fff', MOD = '#4d9bff', ZEL = '#3ecf8e', RDE = '#ff5a5a', VIJ = '#c58bff', SIV = '#aab6cc';
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, ramp = (t, a, b) => ease((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
export const pop = (x) => { x = cl(x); return 1 + 0.35 * Math.sin(x * PI) * (1 - x) - (1 - x) * (1 - x); };
let seme = 777; export const rnd = () => { seme = (seme * 16807) % 2147483647; return seme / 2147483647; }; export const nastaviSeme = (s) => { seme = s; };

export function ustvari(reel, CAS) {
  const cv = document.getElementById('c'), c = cv.getContext('2d');
  const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.setSize(W, H, false); gl.setPixelRatio(1);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  const sc = new THREE.Scene(), ozadje = reel.ozadje || '#161d2a'; sc.background = new THREE.Color(ozadje); sc.fog = new THREE.Fog(ozadje, 16, 34);
  sc.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = reel.okolje ?? 0.55;
  const kam = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
  const nebo = new THREE.HemisphereLight('#b8d0ff', '#1a1410', 0.5); sc.add(nebo);
  const sonce = new THREE.DirectionalLight('#fff1dc', reel.sonce ?? 3.0); sonce.position.set(5, 9, 4); sonce.castShadow = true; sonce.shadow.mapSize.set(2048, 2048);
  Object.assign(sonce.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); sonce.shadow.bias = -0.0005; sonce.shadow.radius = 5; sc.add(sonce);
  // tla: temna, gladka z rahlim vzorcem (manj šuma = manjša datoteka)
  nastaviSeme(4242); const tk = document.createElement('canvas'); tk.width = tk.height = 256; { const g = tk.getContext('2d'); g.fillStyle = reel.tla || '#2a3342'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.012 + rnd() * 0.02})`; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 6 + rnd() * 22, 0, 7); g.fill(); } }
  const tt = new THREE.CanvasTexture(tk); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(8, 8); tt.colorSpace = THREE.SRGBColorSpace;
  const tla = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.9, metalness: 0.02 })); tla.rotation.x = -PI / 2; tla.receiveShadow = true; sc.add(tla);

  const S = { THREE, sc, kam, gl, c, sonce, nebo, tla, CAS, stanje: {}, simT: 0,
    // --- materiali in telesa ---
    les: new THREE.MeshStandardMaterial({ color: '#d9a35c', roughness: 0.55 }),
    temno: new THREE.MeshStandardMaterial({ color: '#1b222e', roughness: 0.6 }),
    snov: (barva, o = {}) => new THREE.MeshStandardMaterial({ color: barva, roughness: 0.45, ...o }),
    steklo: (barva = '#a9d4ff', op = 0.16) => new THREE.MeshPhysicalMaterial({ color: barva, transparent: true, opacity: op, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 }),
    sveti: (barva, moc = 2) => new THREE.MeshStandardMaterial({ color: barva, emissive: barva, emissiveIntensity: moc, roughness: 0.3 }),
    dodaj(geo, mat, x = 0, y = 0, z = 0, starsi) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = !mat.transparent; m.receiveShadow = !mat.transparent; (starsi || sc).add(m); return m; },
    okvirKocke(a, mat, starsi, deb = 0.07) { const g = new THREE.Group(); for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (const os of [0, 1, 2]) { const d = [deb, deb, deb]; d[os] = a + deb; const m = new THREE.Mesh(new THREE.BoxGeometry(...d), mat); const r = [0, 0, 0]; r[(os + 1) % 3] = p * a / 2; r[(os + 2) % 3] = q * a / 2; m.position.set(...r); m.castShadow = true; g.add(m); } (starsi || sc).add(g); return g; },
    // puščica v 3D (valj + stožec); nastavi z .postavi(od, do)
    puscica(barva, deb = 0.05) { const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: barva, roughness: 0.4, emissive: barva, emissiveIntensity: 0.25 }); const steblo = new THREE.Mesh(new THREE.CylinderGeometry(deb, deb, 1, 14), mat), konica = new THREE.Mesh(new THREE.ConeGeometry(deb * 2.6, deb * 6, 18), mat); steblo.castShadow = konica.castShadow = true; g.add(steblo, konica); sc.add(g);
      g.postavi = (od, do_) => { const v = new THREE.Vector3().subVectors(do_, od), L = v.length(); g.visible = L > deb * 7; if (!g.visible) return; g.position.copy(od); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); steblo.scale.y = L - deb * 6; steblo.position.y = (L - deb * 6) / 2; konica.position.y = L - deb * 3; }; return g; },
    // delci: polje N kroglic; uporabnik sam premika d.p (Vector3), d.ziv, d.vel (merilo)
    delci(N, polmer, mat) { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(polmer, 16, 12), mat, N); im.castShadow = !(mat.isMeshBasicMaterial); im.frustumCulled = false; sc.add(im); const D = Array.from({ length: N }, () => ({ ziv: false, p: new THREE.Vector3(), v: new THREE.Vector3(), st: 0, vel: 1 })), o = new THREE.Object3D();
      return { D, im, prost: () => D.find((d) => !d.ziv), pocisti() { D.forEach((d) => (d.ziv = false)); }, osvezi() { D.forEach((d, i) => { if (!d.ziv) { o.position.set(0, -9, 0); o.scale.setScalar(0.0001); } else { o.position.copy(d.p); o.scale.setScalar(Math.max(0.0001, d.vel)); } o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; } }; },
    // bliski: obroč, ki se razširi in izgine (npr. ob prehodu skozi ploskev)
    bliski(N = 70) { const B = Array.from({ length: N }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.13, 28), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.visible = false; sc.add(m); return { m, st: 9, vel: 1 }; }); let i = 0; const z = new THREE.Vector3(0, 0, 1);
      return { sprozi(p, n, barva, vel = 1) { const b = B[i++ % N]; b.m.position.copy(p).addScaledVector(n, 0.012); b.m.quaternion.setFromUnitVectors(z, n); b.m.material.color.set(barva); b.st = 0; b.vel = vel; b.m.visible = true; }, korak(dt) { for (const b of B) { if (b.st > 1) { b.m.visible = false; continue; } b.st += dt * 2.2; const q = cl(b.st); b.m.scale.setScalar((1 + 2.6 * q) * b.vel); b.m.material.opacity = 1 - q; } }, pocisti() { B.forEach((b) => { b.st = 9; b.m.visible = false; }); } }; },
    // kamera kroži okoli točke (0, cilj, 0)
    krozi(T, t, { R = 13.4, h = 5.2, cilj = 1.95, a0 = 0.55, hitrost = 0.13 } = {}) { const a = a0 + hitrost * T, r = R - 0.5 * Math.sin(cl(t / 0.5) * PI); kam.position.set(r * Math.sin(a), h, r * Math.cos(a)); kam.lookAt(0, cilj, 0); },
    // --- 2D ---
    txt(s, x, y, v = 48, b = BEL, a = 'center', w = 800) { c.font = `${w} ${v}px ${F}`; c.fillStyle = b; c.textAlign = a; c.textBaseline = 'middle'; c.fillText(s, x, y); return c.measureText(s).width; },
    okv(x, y, w, h, r, polni, rob, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); if (polni) { c.fillStyle = polni; c.fill(); } if (rob) { c.strokeStyle = rob; c.lineWidth = lw; c.stroke(); } },
    al(a, f) { c.save(); c.globalAlpha *= cl(a); f(); c.restore(); },
    kartica(y, h, a = 1) { S.al(a, () => S.okv(70, y, 940, h, 40, 'rgba(8,11,18,.86)', 'rgba(255,255,255,.14)', 3)); },
    stevec(x, ime, vrednost, b, a = 1, y = 1232) { S.al(a, () => { S.okv(x - 215, y, 430, 170, 36, 'rgba(8,11,18,.86)', b, 5); S.txt(ime, x, y + 44, 34, SIV, 'center', 700); S.txt(String(vrednost), x, y + 116, 84, b, 'center', 900); }); },
    kljukice(vrstice, u, y0 = 1150) { vrstice.forEach(([n, k], i) => S.al(ramp(u, k, k + 0.06), () => { const y = y0 + i * 86; S.okv(110, y - 36, 860, 72, 24, 'rgba(8,11,18,.88)', 'rgba(255,255,255,.14)', 2); S.txt('✓', 160, y + 2, 42, ZEL, 'center', 900); S.txt(n, 205, y + 2, 38, BEL, 'left', 700); })); },
    integral(x, y, v, n, b, sklenjen) { c.font = `400 ${v}px ${F}`; c.fillStyle = b; c.textAlign = 'center'; c.textBaseline = 'middle'; const d = v * 0.26; for (let i = 0; i < n; i++) c.fillText('∫', x + (i - (n - 1) / 2) * d, y); if (sklenjen) { c.strokeStyle = b; c.lineWidth = v * 0.045; c.beginPath(); c.ellipse(x, y + v * 0.02, d * (n - 1) / 2 + v * 0.2, v * 0.17, 0, 0, 7); c.stroke(); } },
  };
  function naslov(v1, v2, k) { c.save(); c.translate(540, 400); c.scale(pop(k), pop(k)); c.globalAlpha = cl(k * 3); c.lineJoin = 'round';
    const ris = (s, y, v, b) => { c.font = `900 ${v}px ${F}`; while (c.measureText(s).width > 980) { v -= 3; c.font = `900 ${v}px ${F}`; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowOffsetY = 9; c.strokeStyle = 'rgba(8,10,16,.9)'; c.lineWidth = 16; c.strokeText(s, 0, y); c.fillStyle = b; c.fillText(s, 0, y); c.shadowOffsetY = 0; };
    if (v2) { ris(v1, -52, 104, BEL); ris(v2, 62, 92, RUM); } else ris(v1, 0, 112, BEL); c.restore(); }
  function podnapis(pr, t) { const b = pr.b, sk = []; let v = [], dol = 0;
    for (let i = 0; i < b.length; i++) { v.push(i); dol += b[i][2].length + 1; if (dol > 13 || v.length === 3 || /[.?!:,]$/.test(b[i][2]) || i === b.length - 1) { sk.push(v); v = []; dol = 0; } }
    let ak = sk.findIndex((q) => t < b[q[q.length - 1]][1] + 0.12); if (ak < 0) ak = sk.length - 1; const q = sk[ak]; if (t < b[q[0]][0] - 0.25) return;
    const k = pop((t - b[q[0]][0] + 0.1) / 0.22); c.save(); c.translate(540, 1560); c.scale(k, k); c.font = `900 82px ${F}`; c.lineJoin = 'round'; c.textBaseline = 'middle'; c.textAlign = 'left';
    const bes = q.map((i) => b[i][2].replace(/[.,:]$/, '').toUpperCase()), sir = bes.map((s) => c.measureText(s + ' ').width), vs = sir.reduce((a, x) => a + x, 0) - c.measureText(' ').width; if (vs > 960) c.scale(960 / vs, 960 / vs); let x = -vs / 2;
    q.forEach((i, j) => { c.strokeStyle = '#0a0d14'; c.lineWidth = 18; c.strokeText(bes[j], x, 0); c.fillStyle = t >= b[i][0] - 0.04 && t < b[i][1] + 0.1 ? RUM : BEL; c.fillText(bes[j], x, 0); x += sir[j]; }); c.restore(); }
  const kje = (T) => { let s = 0, t = T; while (s < CAS.prizori.length - 1 && t >= CAS.prizori[s].d) { t -= CAS.prizori[s].d; s++; } return { s, t, u: cl(t / CAS.prizori[s].d), d: CAS.prizori[s].d }; };
  reel.zgradi(S);
  const ponastavi = () => { S.simT = 0; nastaviSeme(777); reel.ponastavi?.(S); };
  ponastavi();
  return function frame(T) {
    if (T < S.simT - 1e-6) ponastavi();
    while (S.simT < T - 1e-6) { reel.korak?.(S, 1 / FPS, kje(S.simT)); S.simT += 1 / FPS; }
    const k = (S.stanje = kje(T)); S.krozi(T, k.t, reel.kamera?.(k, T) || {}); reel.postavi?.(S, k, T); gl.render(sc, kam); c.drawImage(gl.domElement, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, 'rgba(10,13,20,.9)'); g.addColorStop(1, 'rgba(10,13,20,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 640);
    const g2 = c.createLinearGradient(0, 1380, 0, H); g2.addColorStop(0, 'rgba(10,13,20,0)'); g2.addColorStop(1, 'rgba(10,13,20,.85)'); c.fillStyle = g2; c.fillRect(0, 1380, W, H - 1380);
    c.font = `800 32px ${F}`; const wo = c.measureText(reel.znacka).width; S.okv(540 - wo / 2 - 30, 196, wo + 60, 64, 32, '#f2f4f8'); S.txt(reel.znacka, 540, 229, 32, '#12161f', 'center', 800);
    const nas = reel.naslovi[k.s] || reel.naslovi[reel.naslovi.length - 1]; naslov(nas[0], nas[1], k.t / 0.4);
    reel.napisi?.(S, k, T);
    const n = CAS.prizori.length, sir = (W - 120 - (n - 1) * 12) / n; for (let i = 0; i < n; i++) { S.okv(60 + i * (sir + 12), 140, sir, 8, 4, 'rgba(255,255,255,.2)'); const q = i < k.s ? 1 : i === k.s ? k.u : 0; if (q > 0) S.okv(60 + i * (sir + 12), 140, sir * q, 8, 4, RUM); }
    podnapis(CAS.prizori[k.s], k.t);
  };
}
