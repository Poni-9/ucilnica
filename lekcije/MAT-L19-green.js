// Greenova formula: štirikotnik z vlečljivimi oglišči. Levo ∮ f dx + g dy po robu (Simpson po stranicah), desno ∬ (g_x − f_y) po notranjosti (vodoravne rezine), neodvisno.
export default {
  naslov: 'Obhodi lik in primerjaj z notranjostjo',
  navodilo: 'Vleci oglišča lika (skačejo po 0,5). Puščice kažejo smer obhoda. Primerjaj integral po robu z dvojnim integralom po notranjosti; ploščino lahko prešteješ po kvadratkih.',
  montiraj(host, L) {
    const B = L.B, F = [
      { ime: '½(−y, x)', v: (x, y) => [-y / 2, x / 2], rot: '1', R: (x) => x },
      { ime: '(0, x)', v: (x) => [0, x], rot: '1', R: (x) => x },
      { ime: '(x, y)', v: (x, y) => [x, y], rot: '0', R: () => 0 },
      { ime: '(0, x²/2)', v: (x) => [0, x * x / 2], rot: 'x', R: (x) => x * x / 2 }, // R = primitivna funkcija g_x − f_y po x
    ];
    const gm = L.gumbi(F.map((p) => p.ime), () => T.forEach((q) => { q.premik = false; })), P = L.platno({ visina: 320, x: [-3, 3] }); let obr = false, I = 0, pl = 0, ori = 1, seka = false;
    L.gumb('⟲ Obrni smer obhoda', () => { obr = !obr; }); const iz = L.izpis();
    const T = [[-1.5, -1], [1.5, -1], [1, 1], [-1, 1.5]].map(([x, y]) => P.vlecljiva({ x, y, r: 12, omeji: (p) => { p.x = L.cl(Math.round(p.x * 2) / 2, -2.5, 2.5); p.y = L.cl(Math.round(p.y * 2) / 2, -2.5, 2.5); } }));
    const rob = (v, a, b) => { const n = 20, g = (t) => { const q = v(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); return q[0] * (b[0] - a[0]) + q[1] * (b[1] - a[1]); }; let s = g(0) + g(1); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(i / n); return s / (3 * n); };
    // ∬_D rot dxdy: po rezinah y = konst. poišče presečišča z robom in integrira po x s primitivno funkcijo R
    const dvojni = (R, t) => { const n = 800, y0 = -2.6, dy = 5.2 / n; let s = 0; for (let j = 0; j < n; j++) { const y = y0 + (j + 0.5) * dy, xs = []; for (let i = 0; i < 4; i++) { const a = t[i], b = t[(i + 1) % 4]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } xs.sort((u, w) => u - w); for (let q = 0; q + 1 < xs.length; q += 2) s += (R(xs[q + 1], y) - R(xs[q], y)) * dy; } return s; };
    const sekata = (a, b, c, d) => { const k = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return k(a, b, c) * k(a, b, d) < 0 && k(c, d, a) * k(c, d, b) < 0; };
    L.naloge([
      { b: 'S poljem ½(−y, x) sestavi lik s ploščino 4. Integral ½∮(x dy − y dx) po robu pokaže isto število.', ok: () => gm.izbran === 0 && !seka && ori > 0 && Math.abs(pl - 4) < 0.02 && Math.abs(I - 4) < 0.02 && T.some((t) => t.premik) },
      { b: 'Past: obrni smer obhoda. Območje je zdaj na desni in integral po robu dobi minus.', ok: () => gm.izbran < 2 && !seka && ori < 0 && I < -0.4 },
      { b: 'Izberi polje (x, y), kjer je g_x − f_y = 0, in premikaj oglišča. Integral po robu ostane 0 za vsak lik.', ok: () => gm.izbran === 2 && pl > 0.9 && T.some((t) => t.premik) },
      { b: 'Pri (0, x²/2) je g_x − f_y = x. Postavi lik s ploščino vsaj 2 tako, da je integral 0: levo in desno od osi y se izniči.', ok: () => gm.izbran === 3 && !seka && pl >= 1.99 && Math.abs(I) < 0.02 },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], t = (obr ? [...T].reverse() : T).map((q) => [q.x, q.y]); P.pocisti(); P.mreza(1);
      for (let x = -2.5; x <= 2.5; x += 1) for (let y = -2.5; y <= 2.5; y += 1) { const [u, w] = p.v(x, y), m = Math.hypot(u, w) || 1, d = Math.min(0.7, m * 0.3); P.puscica(x - u / m * d / 2, y - w / m * d / 2, x + u / m * d / 2, y + w / m * d / 2, 'rgba(110,168,255,.35)', 2); }
      const sh = t.reduce((s, a, i) => { const b = t[(i + 1) % 4]; return s + a[0] * b[1] - a[1] * b[0]; }, 0) / 2; seka = sekata(t[0], t[1], t[2], t[3]) || sekata(t[1], t[2], t[3], t[0]); ori = Math.sign(sh);
      I = 0; for (let i = 0; i < 4; i++) I += rob(p.v, t[i], t[(i + 1) % 4]); pl = dvojni((x) => x, t); const D = dvojni(p.R, t), bar = seka ? B.siv : ori > 0 ? B.zel : B.rde;
      P.lik(t, seka ? 'rgba(147,161,184,.15)' : ori > 0 ? 'rgba(62,207,142,.18)' : 'rgba(255,107,107,.18)');
      for (let i = 0; i < 4; i++) { const a = t[i], b = t[(i + 1) % 4]; P.crta([a, b], bar, 3.5); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.4) P.puscica(a[0], a[1], a[0] + (b[0] - a[0]) * 0.58, a[1] + (b[1] - a[1]) * 0.58, bar, 3.5); }
      P.risiVlecljive(); const cx = (t[0][0] + t[1][0] + t[2][0] + t[3][0]) / 4, cy = (t[0][1] + t[1][1] + t[2][1] + t[3][1]) / 4; if (!seka && pl > 0.7) P.napis('D', cx, cy, B.bela, 15, 'center', 0, 5);
      iz.pisi(`(f, g) = ${p.ime}   g_x − f_y = ${p.rot}<br><b>∮ f dx + g dy = ${L.dec(I)}</b><br><i>∬_D (g_x − f_y) dxdy = ${L.dec(D)}</i><br>ploščina D = ${L.dec(pl)}<br>` +
        (seka ? `<s>rob seka samega sebe: to ni rob enega območja, formula tako ne velja</s>` : pl < 0.01 ? 'lik je brez ploščine' : ori > 0 ? `<u>obhod pozitiven (D na levi): ∮ = ∬</u>` : `<s>obhod negativen (D na desni): ∮ = −∬</s>`));
    });
  },
};
