// Divergenca: škatla v toku. Pretok skozi vsako stranico (številsko), neto pretok / ploščina = div v v središču; delci štejejo ven/noter.
export default {
  naslov: 'Postavi škatlo v tok in štej',
  navodilo: 'Škatlo primi in jo premikaj po toku, z drsnikom ji spremeni stranico a. Ob stranicah piše pretok ven (+) ali noter (−); neto pretok na ploščino je divergenca.',
  montiraj(host, L) {
    const B = L.B, F = [
      { ime: '(2x, −y)', v: (x, y) => [2 * x, -y], div: () => 1, raz: '2 − 1 = 1' },
      { ime: '(−y, x)', v: (x, y) => [-y, x], div: () => 0, raz: '0 + 0 = 0' },
      { ime: '(x²/2, 0)', v: (x) => [x * x / 2, 0], div: (x) => x, raz: 'x' },
      { ime: '−r/‖r‖²', v: (x, y) => { const r = x * x + y * y || 1e-9; return [-x / r, -y / r]; }, div: (x, y) => (Math.hypot(x, y) < 1e-6 ? NaN : 0), raz: '0 (r ≠ 0)' },
    ];
    const gm = L.gumbi(F.map((p) => p.ime), () => { obisk = []; }), P = L.platno({ visina: 320, x: [-3, 3] }), da = L.drsnik({ oznaka: 'a', min: 0.6, max: 2, korak: 0.1, vrednost: 1.2, mest: 1 }), iz = L.izpis();
    const C = P.vlecljiva({ x: 1.2, y: 0.8, r: 13, omeji: (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -2, 2); p.y = L.cl(Math.round(p.y * 10) / 10, -1.7, 1.7); } });
    const delci = Array.from({ length: 170 }, () => ({ x: Math.random() * 6 - 3, y: Math.random() * 6 - 3, z: Math.random() * 2 }));
    let obisk = [], zadnji = 0, ven = 0, noter = 0, kljuc = '', gostota = 0, zunaj = false, znotraj = false, premikVrt = false;
    const integral = (g, n = 60) => { let s = 0; for (let i = 0; i < n; i++) s += g((i + 0.5) / n); return s / n; };
    L.naloge([
      { b: 'V polju (2x, −y) postavi škatlo na tri različna mesta. Pretok na ploščino je povsod 1 = 2 − 1.', ok: () => gm.izbran === 0 && obisk.length >= 3 },
      { b: 'Poišči polje, ki se vrti okrog izhodišča. Kolikor priteče v škatlo, toliko odteče: div v = 0 (solenoidalno).', ok: () => gm.izbran === 1 && premikVrt },
      { b: 'V polju (x²/2, 0) tok povsod teče v desno. Vseeno najdi mesto z neto dotokom (div v &lt; 0).', ok: () => gm.izbran === 2 && gostota < -0.4 },
      { b: 'Past: pri −r/‖r‖² postavi škatlo stran od izhodišča (pretok 0), nato čez izhodišče (pretok −2π). Izhodišče ni v domeni.', ok: () => zunaj && znotraj },
    ]);
    P.naRisanje((t) => {
      const dt = Math.min(0.05, t - zadnji); zadnji = t; const p = F[gm.izbran], a = da.v, h = a / 2, x0 = C.x - h, x1 = C.x + h, y0 = C.y - h, y1 = C.y + h; P.pocisti(); P.mreza(1);
      for (let x = -2.5; x <= 2.5; x += 1) for (let y = -2.5; y <= 2.5; y += 1) { const [u, w] = p.v(x, y), m = Math.hypot(u, w) || 1, d = Math.max(0.28, Math.min(0.8, m * 0.3)); P.puscica(x - u / m * d / 2, y - w / m * d / 2, x + u / m * d / 2, y + w / m * d / 2, 'rgba(110,168,255,.5)', 2); }
      const k = gm.izbran + '|' + C.x + '|' + C.y + '|' + a; if (k !== kljuc) { kljuc = k; ven = noter = 0; }
      const vs = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
      for (const q of delci) { let [u, w] = p.v(q.x, q.y); const m = Math.hypot(u, w); if (m > 3) { u *= 3 / m; w *= 3 / m; } const prej = vs(q.x, q.y); q.x += u * dt * 0.5; q.y += w * dt * 0.5; q.z -= dt; const zdaj = vs(q.x, q.y);
        if (prej && !zdaj) ven++; if (!prej && zdaj) noter++; if (q.z < 0 || Math.abs(q.x) > 3 || Math.abs(q.y) > 3 || Math.hypot(q.x, q.y) < 0.1) { q.x = Math.random() * 6 - 3; q.y = Math.random() * 6 - 3; q.z = 1 + Math.random() * 1.5; }
        P.tocka(q.x, q.y, zdaj ? B.rum : 'rgba(255,255,255,.5)', 2.2); }
      // pretok skozi stranice: zunanja normala (±1, 0), (0, ±1)
      const de = a * integral((s) => p.v(x1, y0 + a * s)[0]), le = -a * integral((s) => p.v(x0, y0 + a * s)[0]), zg = a * integral((s) => p.v(x0 + a * s, y1)[1]), sp = -a * integral((s) => p.v(x0 + a * s, y0)[1]), fi = de + le + zg + sp, pl = a * a;
      gostota = fi / pl; const izh = x0 < -0.05 && x1 > 0.05 && y0 < -0.05 && y1 > 0.05, d0 = p.div(C.x, C.y);
      if (gm.izbran === 0 && C.premik && !obisk.some(([u, w]) => Math.hypot(u - C.x, w - C.y) < 0.8)) obisk.push([C.x, C.y]);
      if (gm.izbran === 1 && C.premik && Math.hypot(C.x, C.y) > 0.5) premikVrt = true; if (gm.izbran === 3) { if (izh) znotraj = true; else if (Math.abs(fi) < 0.05 && (x0 > 0.05 || x1 < -0.05 || y0 > 0.05 || y1 < -0.05)) zunaj = true; }
      const bar = (q) => (q > 0.02 ? B.zel : q < -0.02 ? B.rde : B.siv), zn = (q) => (q > 0.005 ? '+' : '') + L.dec(q, 1);
      P.lik([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fi > 0.02 ? 'rgba(62,207,142,.13)' : fi < -0.02 ? 'rgba(255,107,107,.13)' : 'rgba(255,255,255,.06)');
      P.crta([[x1, y0], [x1, y1]], bar(de), 4); P.crta([[x0, y0], [x0, y1]], bar(le), 4); P.crta([[x0, y1], [x1, y1]], bar(zg), 4); P.crta([[x0, y0], [x1, y0]], bar(sp), 4);
      P.napis(zn(de), x1, C.y, bar(de), 13, 'left', 8, 5); P.napis(zn(le), x0, C.y, bar(le), 13, 'right', -8, 5); P.napis(zn(zg), C.x, y1, bar(zg), 13, 'center', 0, -8); P.napis(zn(sp), C.x, y0, bar(sp), 13, 'center', 0, 18);
      if (gm.izbran === 3) P.tocka(0, 0, B.rde, 5); P.risiVlecljive();
      iz.pisi(`v = ${p.ime}   div v = ${p.raz}<br>pretok Φ = ${L.dec(fi)}   a² = ${L.dec(pl)}<br><b>Φ / a² = ${L.dec(gostota)}</b><br><i>div v(središče) = ${Number.isFinite(d0) ? L.dec(d0) : 'ni definirana'}</i><br>` +
        (gm.izbran === 3 && izh ? `<s>izhodišče v škatli: Φ = −2π, čeprav je div v = 0 povsod drugje</s><br>` : '') + `delci: <u>ven ${ven}</u>, <s>noter ${noter}</s><br>${fi > 0.02 ? 'neto iztok (izvor)' : fi < -0.02 ? 'neto dotok (ponor)' : 'izravnano'}`);
    });
  },
};
