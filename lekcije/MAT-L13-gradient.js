// Gradient: točka T na plastnicah, ∇f (rumena) je pravokoten na plastnico skozi T; smer hoje r′ vrtiš z ročico in gledaš ∇f·r′.
export default {
  naslov: 'Hodi po plastnici',
  navodilo: 'Rumeno točko T vleci po polju, z belo ročico vrti smer hoje r′. Zelena črta je plastnica f = c skozi T, rumena puščica je ∇f.',
  montiraj(host, L) {
    const B = L.B, F = [
      { ime: 'x² + y²', f: (x, y) => x * x + y * y, g: (x, y) => [2 * x, 2 * y], niv: [0.25, 1, 2.25, 4, 6.25, 9, 12.25] },
      { ime: 'x²/4 + y²', f: (x, y) => x * x / 4 + y * y, g: (x, y) => [x / 2, 2 * y], niv: [0.1, 0.4, 0.9, 1.6, 2.5, 3.6, 4.9, 6.4] },
      { ime: 'x·y', f: (x, y) => x * y, g: (x, y) => [y, x], niv: [-4, -2.5, -1.5, -0.7, -0.2, 0.2, 0.7, 1.5, 2.5, 4] },
    ];
    const gm = L.gumbi(F.map((p) => p.ime)), P = L.platno({ visina: 330, x: [-3, 3] }), iz = L.izpis();
    const T = P.vlecljiva({ x: 1.2, y: 1, r: 13, omeji: (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -2, 2); p.y = L.cl(Math.round(p.y * 10) / 10, -1.8, 1.8); } });
    let fi = 0.3, g = [0, 0], ng = 0, kos = 1; const R = 0.9;
    const E = P.vlecljiva({ x: 0, y: 0, r: 10, barva: B.bela, omeji: (p) => { fi = Math.atan2(p.y - T.y, p.x - T.x); const a = Math.atan2(g[1], g[0]); if (ng > 0.3) for (const c of [a, a + Math.PI / 2, a - Math.PI / 2, a + Math.PI]) { const d = Math.atan2(Math.sin(fi - c), Math.cos(fi - c)); if (Math.abs(d) < 0.07) fi = c; } } });
    // plastnice f = k s korakajočimi kvadrati (mreža 45 × n)
    const plast = (f, nivoji, barva, deb) => { const c = P.c, n = 45, dx = 6 / n, x0 = -3, y0 = P.yMin, ny = Math.ceil((P.yMax - y0) / dx), v = [];
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= n; i++) v.push(f(x0 + i * dx, y0 + j * dx)); c.strokeStyle = barva; c.lineWidth = deb; c.beginPath();
      for (const k0 of nivoji) { const k = k0 + 1e-9; for (let j = 0; j < ny; j++) for (let i = 0; i < n; i++) { const a = v[j * (n + 1) + i], b = v[j * (n + 1) + i + 1], d = v[(j + 1) * (n + 1) + i], e = v[(j + 1) * (n + 1) + i + 1], t = [], X = x0 + i * dx, Y = y0 + j * dx;
        if ((a - k) * (b - k) < 0) t.push([X + dx * (k - a) / (b - a), Y]); if ((d - k) * (e - k) < 0) t.push([X + dx * (k - d) / (e - d), Y + dx]); if ((a - k) * (d - k) < 0) t.push([X, Y + dx * (k - a) / (d - a)]); if ((b - k) * (e - k) < 0) t.push([X + dx, Y + dx * (k - b) / (e - b)]);
        for (let q = 0; q + 1 < t.length; q += 2) { c.moveTo(P.sx(t[q][0]), P.sy(t[q][1])); c.lineTo(P.sx(t[q + 1][0]), P.sy(t[q + 1][1])); } } } c.stroke(); };
    L.naloge([
      { b: 'Pri x² + y² postavi T v (2; 0). Gradient je (4; 0), tangenta na plastnico je x = 2.', ok: () => gm.izbran === 0 && Math.hypot(T.x - 2, T.y) < 0.12 },
      { b: 'Zavrti r′ tako, da hodiš po plastnici: ∇f·r′ = 0 in f se ne spreminja.', ok: () => E.premik && ng > 0.5 && Math.abs(kos) < 0.04 },
      { b: 'Zavrti r′ v smer gradienta: tam f raste najhitreje, odvod je ‖∇f‖.', ok: () => E.premik && ng > 0.5 && kos > 0.996 },
      { b: 'Past: pri x·y poišči točko, kjer je ∇f = 0. Tam se plastnici križata in gradient ne določa normale.', ok: () => gm.izbran === 2 && ng < 0.12 },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran]; P.pocisti(); P.mreza(1); plast(p.f, p.niv, 'rgba(110,168,255,.42)', 1.3);
      const c = p.f(T.x, T.y); g = p.g(T.x, T.y); ng = Math.hypot(g[0], g[1]); plast(p.f, [c], B.zel, 3);
      const e = [Math.cos(fi), Math.sin(fi)], D = g[0] * e[0] + g[1] * e[1]; kos = ng > 1e-9 ? D / ng : 0; E.x = T.x + R * e[0]; E.y = T.y + R * e[1];
      const m = 0.3; P.puscica(T.x, T.y, T.x + m * g[0], T.y + m * g[1], B.rum, 3.5); if (ng > 0.3) P.napis('∇f', T.x + m * g[0], T.y + m * g[1], B.rum, 14);
      P.puscica(T.x, T.y, E.x, E.y, B.bela, 2.5); P.napis('r′', E.x, E.y, B.bela, 13, 'left', 12, -10); P.risiVlecljive(); P.napis('T', T.x, T.y, B.rum, 13, 'right', -14, 18);
      const kot = ng > 1e-9 ? Math.acos(L.cl(kos, -1, 1)) * 180 / Math.PI : NaN;
      iz.pisi(`f = ${p.ime}   T = (${L.dec(T.x, 1)}; ${L.dec(T.y, 1)})<br><u>f(T) = c = ${L.dec(c)}</u><br><b>∇f = (${L.dec(g[0])}; ${L.dec(g[1])})</b>, ‖∇f‖ = ${L.dec(ng)}<br>` +
        (ng < 0.12 ? `<s>∇f ≈ 0: normala tu ni določena</s><br>` : `tangenta: ${L.dec(g[0], 1)}·x + ${L.dec(g[1], 1)}·y = ${L.dec(g[0] * T.x + g[1] * T.y, 1)}<br>`) +
        `r′ = (${L.dec(e[0])}; ${L.dec(e[1])})   kot z ∇f: ${Number.isFinite(kot) ? L.dec(kot, 0) + '°' : '—'}<br><i>d/dt f(r(t)) = ∇f·r′ = ${L.dec(D)}</i>${ng > 0.3 && Math.abs(kos) < 0.02 ? '  → hodiš po plastnici' : ''}`);
    });
  },
};
