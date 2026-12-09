// Elementarne funkcije. Način »log z«: z vodiš okoli 0, veja logaritma se zvezno vzpenja po lestvi vrednosti ln|z| + i(φ + 2kπ);
// glavna vrednost na rdečem rezu skoči. Način »cos z, sin z«: e^(iz) in e^(−iz) kot točki, cos z je njuno razpolovišče.
export default {
  naslov: 'Lestev logaritma in razpolovišče za kosinus',
  navodilo: 'Na levi vleci točko z. Pri log z jo pelji okoli izhodišča in na desni glej, po kateri vrednosti logaritma se vzpenjaš. Pri cos z glej, kako ga sestavita e^(iz) in e^(−iz).',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI, ZX = 3.6, MEJA = 7.4, WX = 11.8, SX = 1.6, SY = 0.45, SC = 0.85;
    const kz = (a, b, n = 2) => `${L.dec(a, n)} ${b < -0.5 * 10 ** -n ? '−' : '+'} ${L.dec(Math.abs(b), n)}i`;
    let th = 0.5, sled = [], maxT = 0.5, minT = 0.5, kSkok = false, cosAbs = 0;
    const gm = L.gumbi(['log z', 'cos z, sin z'], (i) => { T.x = ZX + (i ? 1 : 2 * Math.cos(0.5)); T.y = i ? 0 : 2 * Math.sin(0.5); th = maxT = minT = 0.5; sled = []; });
    const P = L.platno({ visina: 310, x: [0, 16] }), iz = L.izpis();
    const T = P.vlecljiva({ x: ZX + 2 * Math.cos(0.5), y: 2 * Math.sin(0.5), r: 12, omeji: (p) => {
      let x = p.x - ZX, y = p.y;
      if (gm.izbran === 0) { let r = Math.hypot(x, y) || 0.3; const f = Math.atan2(y, x), rr = L.cl(r, 0.3, 3.4); let d = f - th; d -= 2 * PI * Math.round(d / (2 * PI)); th += d;   // zvezno nadaljevanje argumenta
        if (Math.abs(th) > 4.5 * PI) th -= 2 * PI * Math.sign(th); x = rr * Math.cos(f); y = rr * Math.sin(f); maxT = Math.max(maxT, th); minT = Math.min(minT, th); sled.push([Math.log(rr), th]); if (sled.length > 400) sled.shift(); }
      else { x = L.cl(x, -3.5, 3.5); y = L.cl(y, -1.4, 1.4); if (Math.abs(y) < 0.1) y = 0; if (Math.abs(x) < 0.1) x = 0; }
      p.x = ZX + x; p.y = y; } });
    L.naloge([
      { b: 'log z: pelji z čez rdeči rez (negativna realna os). Glavna vrednost skoči za 2πi, veja po poti teče gladko naprej.', ok: () => gm.izbran === 0 && kSkok },
      { b: 'Obkroži 0 enkrat in se vrni na začetek. Isti z, logaritem pa je za 2πi drugačen: perioda eᶻ naredi log z večličen.', ok: () => maxT - 0.5 > 2 * PI - 0.15 || 0.5 - minT > 2 * PI - 0.15 },
      { b: 'Obkroži 0 še drugič v isto smer. Potenca z^(1/2) = e^(½ log z) se po dveh obhodih vrne, logaritem pa nikoli.', ok: () => maxT - 0.5 > 4 * PI - 0.15 || 0.5 - minT > 4 * PI - 0.15 },
      { b: 'Past: preklopi na cos z in poišči z, kjer je |cos z| > 2. Kompleksni kosinus ni omejen z 1.', ok: () => gm.izbran === 1 && cosAbs > 2 },
    ]);
    const osi = (cx) => { P.crta([[cx === ZX ? 0 : MEJA, 0], [cx === ZX ? MEJA : 16, 0]], 'rgba(160,185,230,.45)', 1.5); P.crta([[cx, P.yMin], [cx, P.yMax]], 'rgba(160,185,230,.45)', 1.5); };
    P.naRisanje(() => {
      const x = T.x - ZX, y = T.y, c = P.c; P.pocisti(); osi(ZX); osi(WX); P.crta([[MEJA, P.yMin], [MEJA, P.yMax]], B.crta, 2);
      P.napis('ravnina z', 0, P.yMax, B.siv, 12, 'left', 6, 16); c.setLineDash([4, 4]); P.krog(ZX, 0, 1, 'rgba(147,161,184,.5)', 1); c.setLineDash([]);
      if (gm.izbran === 0) {
        const r = Math.hypot(x, y), fi = Math.atan2(y, x), ln = Math.log(r), k = Math.round((th - fi) / (2 * PI)); if (k !== 0) kSkok = true;
        const W = (a, b) => [WX + SX * a, SY * b];
        P.crta([[0, 0], [ZX, 0]], B.rde, 3, [6, 5]); P.crta([[ZX, 0], [T.x, y]], 'rgba(255,197,48,.5)', 2); P.napis('rez', 0.2, 0, B.rde, 11, 'left', 2, 14);
        P.napis('vrednosti log z', 16, P.yMax, B.siv, 12, 'right', -8, 16);
        for (const m of [-4, -3, -2, -1, 1, 2, 3, 4]) { P.crta([[WX - 0.15, SY * m * PI], [WX + 0.15, SY * m * PI]], B.siv, 1.5); P.napis((m === 1 ? '' : m === -1 ? '−' : String(m).replace('-', '−')) + 'πi', WX, SY * m * PI, B.siv, 10, 'right', -6, 4); }
        P.lik([[MEJA, -SY * PI], [16, -SY * PI], [16, SY * PI], [MEJA, SY * PI]], 'rgba(110,168,255,.08)');
        P.crta(sled.map(([a, b]) => W(a, b)), 'rgba(255,197,48,.55)', 2);
        for (let j = -2; j <= 2; j++) { const q = W(ln, fi + 2 * PI * j); if (Math.abs(q[1]) < P.yMax) { P.tocka(q[0], q[1], j === 0 ? B.mod : B.siv, j === 0 ? 6 : 4); P.napis('k = ' + String(j).replace('-', '−'), q[0], q[1], j === 0 ? B.mod : B.siv, 10, 'left', 9, 4); } }
        const q = W(ln, th); P.tocka(q[0], q[1], B.rum, 8);
        const kor = [Math.sqrt(r) * Math.cos(th / 2), Math.sqrt(r) * Math.sin(th / 2)], nazaj = [Math.exp(ln) * Math.cos(th), Math.exp(ln) * Math.sin(th)];
        iz.pisi(`z = ${kz(x, y)},  φ = ${L.dec(fi * 180 / PI, 0)}°<br><i>glavna: ln|z| + iφ = ${kz(ln, fi)}</i><br><b>po poti: ln|z| + i(φ + 2kπ), k = ${L.dec(k, 0)}<br>   = ${kz(ln, th)}</b><br>preizkus: e^w = ${kz(nazaj[0], nazaj[1])} = z<br><u>z^(1/2) = e^(½ log z) = ${kz(kor[0], kor[1])}</u>`);
      } else {
        const e1 = [Math.exp(-y) * Math.cos(x), Math.exp(-y) * Math.sin(x)], e2 = [Math.exp(y) * Math.cos(x), -Math.exp(y) * Math.sin(x)];   // e^(iz), e^(−iz)
        const co = [(e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2], si = [(e1[1] - e2[1]) / 2, -(e1[0] - e2[0]) / 2];                          // (a + bi)/(2i) = (b − ai)/2
        cosAbs = Math.hypot(co[0], co[1]); const W = (q) => [WX + SC * q[0], SC * q[1]], vs = [co[0] * co[0] - co[1] * co[1] + si[0] * si[0] - si[1] * si[1], 2 * co[0] * co[1] + 2 * si[0] * si[1]];
        P.napis('ravnina w', MEJA, P.yMax, B.siv, 12, 'left', 8, 16); c.setLineDash([4, 4]); P.krog(WX, 0, SC, 'rgba(147,161,184,.6)', 1); c.setLineDash([]);
        P.crta([W(e1), W(e2)], 'rgba(255,255,255,.4)', 1.5, [4, 4]); P.tocka(...W(e1), B.mod, 6); P.napis('e^(iz)', ...W(e1), B.mod, 11, 'left', 8, -8); P.tocka(...W(e2), B.zel, 6); P.napis('e^(−iz)', ...W(e2), B.zel, 11, 'left', 8, 16);
        P.tocka(...W(si), B.rde, 6); P.napis('sin z', ...W(si), B.rde, 11, 'right', -8, 16); P.tocka(...W(co), B.rum, 8); P.napis('cos z', ...W(co), B.rum, 12, 'right', -10, -8);
        iz.pisi(`z = ${kz(x, y)}<br><i>e^(iz) = ${kz(e1[0], e1[1])}</i>   <u>e^(−iz) = ${kz(e2[0], e2[1])}</u><br><b>cos z = ½(e^(iz) + e^(−iz)) = ${kz(co[0], co[1])}</b><br><s>sin z = (e^(iz) − e^(−iz))/(2i) = ${kz(si[0], si[1])}</s><br>cos²z + sin²z = ${kz(vs[0], vs[1])}   |cos z| = ${L.dec(cosAbs)}` + (x === 0 && y !== 0 ? `<br>z = iy:  cos(iy) = cosh y = ${L.dec(Math.cosh(y))}` : y === 0 ? '<br>z realen: običajna cos x in sin x' : ''));
      }
      P.risiVlecljive(); P.napis('z', T.x, y, B.rum, 14, 'left', 14, -12);
    });
  },
};
