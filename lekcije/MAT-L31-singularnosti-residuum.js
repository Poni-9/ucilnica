// Vrste izoliranih singularnosti v z₀ = 0: sin z / z (odpravljiva), 1/z (pol reda 1), 1/z² (pol reda 2), e^(1/z) (bistvena).
// Ozadje je barvna slika funkcije (barva = arg f, svetlost = |f|). Točko z vlečeš proti 0 iz različnih smeri; residuum se računa iz krožnega integrala skozi z.
export default {
  naslov: 'Približaj se singularnosti',
  navodilo: 'Barva kaže arg f(z), svetlost |f(z)|. Rumeno točko z vleci proti z₀ = 0 iz različnih smeri (ob oseh se sama prilepi) in beri f(z). Krožnica skozi z da residuum.',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI;
    const mn = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], dl = (a, b) => { const n = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; };
    const ex = (z) => { const r = Math.exp(z[0]); return [r * Math.cos(z[1]), r * Math.sin(z[1])]; }, sin = (z) => [Math.sin(z[0]) * Math.cosh(z[1]), Math.cos(z[0]) * Math.sinh(z[1])];
    const kz = (z) => (Math.hypot(z[0], z[1]) > 99999 ? 'ogromno' : `${L.dec(z[0])} ${z[1] < 0 && L.dec(z[1]) !== '0,00' ? '−' : '+'} ${L.dec(Math.abs(z[1]))}i`);
    const vel = (x) => { if (x < 99999) return L.dec(x, x < 0.1 ? 4 : 2); const k = Math.floor(Math.log10(x)); return L.dec(x / 10 ** k, 1) + '·10^' + k; };
    const F = [
      { ime: 'sin z / z', f: (z) => dl(sin(z), z), vrsta: 'odpravljiva', laur: '1 − z²/6 + z⁴/120 − …' },
      { ime: '1/z', f: (z) => dl([1, 0], z), vrsta: 'pol reda 1', laur: '1/z' },
      { ime: '1/z²', f: (z) => dl([1, 0], mn(z, z)), vrsta: 'pol reda 2', laur: '1/z²  (pri 1/z: 0)' },
      { ime: 'e^(1/z)', f: (z) => ex(dl([1, 0], z)), vrsta: 'bistvena', laur: '1 + 1/z + 1/(2z²) + …' },
    ];
    const g = L.gumbi(F.map((e) => e.ime), () => { Z.premik = false; }), P = L.platno({ visina: 300, x: [-1.5, 1.5] }), iz = L.izpis();
    const Z = P.vlecljiva({ x: 0.8, y: 0.5, omeji: (p) => { if (Math.abs(p.x) < 0.05) p.x = 0; if (Math.abs(p.y) < 0.05) p.y = 0; const r = Math.hypot(p.x, p.y); if (r < 0.06) { if (r < 1e-9) p.x = 0.06; else { p.x *= 0.06 / r; p.y *= 0.06 / r; } } } });
    // barvna slika funkcije na pomožnem platnu (izračuna se enkrat na funkcijo)
    const pom = document.createElement('canvas'); let kljuc = '';
    const barva = (w) => { const a = Math.hypot(w[0], w[1]), h = (Math.atan2(w[1], w[0]) / (2 * PI) + 1) % 1, l = 0.12 + 0.6 * (2 / PI) * Math.atan(a) + 0.05 * (((Math.log2(a + 1e-300) % 1) + 1) % 1), k = (n) => { const t = (n + h * 12) % 12, c = l - 0.8 * Math.min(l, 1 - l) * Math.max(-1, Math.min(t - 3, 9 - t, 1)); return 255 * c; }; return Number.isFinite(a) ? [k(0), k(8), k(4)] : [255, 255, 255]; };
    const slika = (e) => { const nx = Math.round(P.W / 2), ny = Math.round(P.H / 2); pom.width = nx; pom.height = ny; const c = pom.getContext('2d'), im = c.createImageData(nx, ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const b = barva(e.f([P.wx((i + 0.5) * 2) || 1e-9, P.wy((j + 0.5) * 2)])), q = 4 * (j * nx + i); im.data[q] = b[0]; im.data[q + 1] = b[1]; im.data[q + 2] = b[2]; im.data[q + 3] = 255; } c.putImageData(im, 0, 0); };
    const vid = { d2: false, g2: false, d3: false, l3: false, i3: false }; let rz = 9, fa = 0;
    L.naloge([
      { b: 'sin z / z: pripelji z pod |z| = 0,15. Vrednost mirno gre proti 1, singularnost je odpravljiva.', ok: () => g.izbran === 0 && rz < 0.15 && Z.premik },
      { b: '1/z²: približaj se pod |z| = 0,25 z desne in od zgoraj. |f| povsod raste, z²·f(z) ostane 1. Pol reda 2, residuum pa je 0.', ok: () => vid.d2 && vid.g2 },
      { b: 'e^(1/z): pod |z| = 0,14 pridi z desne (|f| nad 1000) in z leve (|f| pod 0,001).', ok: () => vid.d3 && vid.l3 },
      { b: 'Past: pri e^(1/z) pojdi še po imaginarni osi, tam je |f| = 1. Tri smeri, tri različne limite: formula za pol tu ne dela, Res = 1 prebereš iz vrste.', ok: () => vid.i3 },
    ]);
    P.naRisanje(() => {
      const e = F[g.izbran]; P.pocisti(); const k = g.izbran + ':' + P.W + ':' + P.H; if (k !== kljuc && P.W) { slika(e); kljuc = k; }
      P.c.globalAlpha = 0.8; P.c.drawImage(pom, 0, 0, P.W, P.H); P.c.globalAlpha = 1; P.mreza(0.5);
      const z = [Z.x, Z.y], fz = e.f(z), kot = Math.atan2(Z.y, Z.x); rz = Math.hypot(Z.x, Z.y); fa = Math.hypot(fz[0], fz[1]);
      // residuum = (1/2πi)∮ f(w) dw po krožnici |w| = |z| (trapezno pravilo, 1024 točk)
      let res = [0, 0]; const n = 1024; for (let j = 0; j < n; j++) { const t = 2 * PI * j / n, w = [rz * Math.cos(t), rz * Math.sin(t)], v = mn(e.f(w), w); res = [res[0] + v[0] / n, res[1] + v[1] / n]; }
      const blizu = (a) => Math.abs(Math.atan2(Math.sin(kot - a), Math.cos(kot - a))) < 0.3;
      if (Z.premik && g.izbran === 2 && rz < 0.25) { if (blizu(0)) vid.d2 = true; if (blizu(PI / 2)) vid.g2 = true; }
      if (Z.premik && g.izbran === 3) { if (rz < 0.14 && fa > 1000) vid.d3 = true; if (rz < 0.14 && fa < 0.001) vid.l3 = true; if (Z.x === 0 && rz < 0.5) vid.i3 = true; }
      P.krivulja((t) => [rz * Math.cos(t), rz * Math.sin(t)], 0, 2 * PI, 'rgba(255,255,255,.8)', 1.5, 90); P.crta([[0, 0], [Z.x, Z.y]], 'rgba(255,255,255,.8)', 1.5, [4, 4]);
      P.tocka(0, 0, '#0b1019', 6); P.tocka(0, 0, B.bela, 3.5); P.risiVlecljive();
      const zf = mn(z, fz), zzf = mn(z, zf);
      iz.pisi(`f = ${e.ime}: <b>${e.vrsta}</b>\nvrsta: ${e.laur}\nz = ${kz(z)}, |z| = ${L.dec(rz)}\nf(z) = <i>${kz(fz)}</i>\n|f| = <b>${vel(fa)}</b>\n|z·f| = ${vel(Math.hypot(zf[0], zf[1]))}, |z²·f| = ${vel(Math.hypot(zzf[0], zzf[1]))}\nRes = ∮f dw/2πi = <u>${kz(res)}</u>`);
    });
  },
};
