// ∮ dz/(z − z₀)ⁿ po krožnici z = z₀ + r·e^(iφ): levo voziš točko po krožnici, desno nastaja delni integral
// I(φ) = i·r^(1−n)·∫₀^φ e^(i(1−n)t) dt (Simpson). Pri n ≠ 1 se sled sklene v krožnico in se vrne v 0, pri n = 1 gre naravnost do 2πi.
export default {
  naslov: 'Pelji z okoli z₀',
  navodilo: 'Rumeno točko pelji po krožnici v pozitivni smeri. Na desni se sproti riše vrednost integrala od začetka do tam. Z drsnikoma zamenjaj eksponent n in polmer r.',
  montiraj(host, L) {
    const B = L.B, TAU = 2 * Math.PI, CX = 2.3, SL = 1.6, WX = 8.4, WY = -2.6, SW = 0.95;
    const kz = (a, b, n = 2) => `${L.dec(a, n)} ${b < -0.5 * 10 ** -n ? '−' : '+'} ${L.dec(Math.abs(b), n)}i`;
    const P = L.platno({ visina: 300, x: [0, 12] });
    const nd = L.drsnik({ oznaka: 'n', min: -2, max: 4, korak: 1, vrednost: 2, mest: 0 }), rd = L.drsnik({ oznaka: 'r', min: 0.6, max: 1.4, korak: 0.05, vrednost: 1 }), iz = L.izpis();
    let fi = 1.2, rMin = 1, rMax = 1, I = [0, 0];
    const T = P.vlecljiva({ x: CX, y: 0, r: 13, omeji: (p) => { let d = Math.atan2(p.y, p.x - CX) - fi; d -= TAU * Math.round(d / TAU); fi = L.cl(fi + d, 0, TAU); } });
    // delni integral do kota f: Simpson za i·r^(1−n)·e^(i(1−n)t)
    const delni = (n, r, f) => { const N = 200, a = r ** (1 - n), s = [0, 0]; for (let j = 0; j <= N; j++) { const t = f * j / N, u = (j === 0 || j === N ? 1 : j % 2 ? 4 : 2) * f / (3 * N); s[0] += -u * a * Math.sin((1 - n) * t); s[1] += u * a * Math.cos((1 - n) * t); } return s; };
    const cel = () => fi > TAU - 0.1;
    L.naloge([
      { b: 'Nastavi n = 1 in pelji točko cel krog. Integral raste naravnost navzgor do 2πi ≈ 6,28i.', ok: () => nd.v === 1 && cel() && Math.abs(I[1] - TAU) < 0.1 },
      { b: 'Nastavi n = 2 in naredi cel krog. Sled se sklene: integral se vrne v 0, ker e^(−iφ) v eni periodi naredi poln obrat.', ok: () => nd.v === 2 && cel() && Math.hypot(I[0], I[1]) < 0.1 },
      { b: 'Pri n = 1 in celem krogu spreminjaj polmer r. Rezultat 2πi se ne spremeni, ker je r^(1−n) = 1.', ok: () => nd.v === 1 && cel() && rMax - rMin > 0.3 },
      { b: 'Past: tudi n ≤ 0 (to so potence (z − z₀)^|n|) da po celem krogu 0. Edina izjema med celimi n je n = 1.', ok: () => nd.v <= 0 && cel() && Math.hypot(I[0], I[1]) < 0.1 },
    ]);
    P.naRisanje(() => {
      const n = Math.round(nd.v), r = rd.v, R = r * SL, c = P.c; if (nd.v === 1 && cel()) { rMin = Math.min(rMin, r); rMax = Math.max(rMax, r); } else rMin = rMax = r;
      T.x = CX + R * Math.cos(fi); T.y = R * Math.sin(fi); I = delni(n, r, fi); const vse = delni(n, r, TAU);
      P.pocisti();
      // levo: krožnica okoli z₀
      c.setLineDash([5, 5]); P.krog(CX, 0, R, B.siv, 1.5); c.setLineDash([]); P.krivulja((t) => [CX + R * Math.cos(t), R * Math.sin(t)], 0, fi, B.rum, 4, 80);
      P.tocka(CX, 0, B.bela, 4); P.napis('z₀', CX, 0, B.bela, 13, 'right', -7, -6); P.crta([[CX, 0], [T.x, T.y]], 'rgba(255,255,255,.35)', 1.5); P.tocka(CX + R, 0, B.siv, 4); P.napis('φ = 0', CX + R, 0, B.siv, 11, 'right', -7, 4);
      P.puscica(CX + R * Math.cos(2.2), R * Math.sin(2.2), CX + R * Math.cos(2.45), R * Math.sin(2.45), B.siv, 3); P.napis('z = z₀ + r·e^(iφ)', 0, P.yMax, B.siv, 12, 'left', 6, 16);
      // desno: delni integral v ravnini w
      P.crta([[4.9, P.yMin], [4.9, P.yMax]], B.crta, 2); P.crta([[4.9, WY], [12, WY]], 'rgba(160,185,230,.45)', 1.5); P.crta([[WX, P.yMin], [WX, P.yMax]], 'rgba(160,185,230,.45)', 1.5);
      const W = (q) => [WX + SW * q[0], WY + SW * q[1]]; P.tocka(...W([0, TAU]), B.zel, 5); P.napis('2πi', ...W([0, TAU]), B.zel, 12, 'left', 8, 4); P.napis('0', ...W([0, 0]), B.siv, 11, 'left', 5, 14); P.napis('vrednost integrala', 4.9, P.yMax, B.siv, 12, 'left', 8, 16);
      const sled = []; for (let j = 0; j <= 90; j++) sled.push(W(delni(n, r, fi * j / 90))); P.crta(sled, B.rum, 3.5);
      const q = W(I), a = (1 - n) * fi + Math.PI / 2; P.puscica(q[0], q[1], q[0] + 0.9 * Math.cos(a), q[1] + 0.9 * Math.sin(a), B.mod, 3); P.tocka(q[0], q[1], B.rum, 7);
      P.risiVlecljive();
      iz.pisi(`∮ dz/(z − z₀)ⁿ,  n = ${L.dec(n, 0)},  r = ${L.dec(r)}<br>dz = i·r·e^(iφ) dφ,  φ = ${L.dec(fi * 180 / Math.PI, 0)}° od 360°<br>i·r^(1−n)·∫₀^φ e^(i·(${L.dec(1 - n, 0)})·t) dt<br>   = <b>${kz(I[0], I[1])}</b><br>cel krog: <u>${kz(vse[0], vse[1])}</u>  ${n === 1 ? '<u>= 2πi</u>' : '<i>(1 − n ≠ 0)</i>'}`);
    });
  },
};
