// Smerni odvod: točka T, enotska smer e (ročica), korak h. Kvocient [f(T+he) − f(T)]/h proti ∇f·e; senca gradienta na smer.
export default {
  naslov: 'Zavrti smer in izmeri strmino',
  navodilo: 'T vleci po polju, z belo ročico vrti enotsko smer e. Modra daljica je senca gradienta na e: to je smerni odvod. Z drsnikom h manjšaj korak.',
  montiraj(host, L) {
    const B = L.B, F = [
      { ime: 'x² + y', f: (x, y) => x * x + y, g: (x) => [2 * x, 1] },
      { ime: 'x² + y²', f: (x, y) => x * x + y * y, g: (x, y) => [2 * x, 2 * y] },
    ];
    const gm = L.gumbi(F.map((p) => 'f = ' + p.ime)), P = L.platno({ visina: 320, x: [-3, 3] }), dh = L.drsnik({ oznaka: 'h', min: 0.02, max: 1.5, korak: 0.02, vrednost: 0.5 }), iz = L.izpis();
    const T = P.vlecljiva({ x: 0.5, y: -0.5, r: 13, omeji: (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -1.8, 1.8); p.y = L.cl(Math.round(p.y * 10) / 10, -1.5, 1.5); } });
    let fi = 0.5, g = [0, 0], ng = 0, D = 0; const R = 1.1; let fi0 = null, vrtel = false;
    const E = P.vlecljiva({ x: 0, y: 0, r: 10, barva: B.bela, omeji: (p) => { fi = Math.atan2(p.y - T.y, p.x - T.x); const a = Math.atan2(g[1], g[0]), kand = [0, Math.PI / 2, Math.PI, -Math.PI / 2]; if (ng > 0.3) kand.push(a, a + Math.PI / 2, a - Math.PI / 2, a + Math.PI); for (const c of kand) { const d = Math.atan2(Math.sin(fi - c), Math.cos(fi - c)); if (Math.abs(d) < 0.07) fi = c; } } });
    L.naloge([
      { b: 'Pri f = x² + y postavi T v (1; 0) in e v (0; 1). Gradient je (2; 1), smerni odvod je 1.', ok: () => gm.izbran === 0 && Math.hypot(T.x - 1, T.y) < 0.08 && Math.abs(Math.sin(fi) - 1) < 0.01 },
      { b: 'V isti točki (1; 0) zavrti e tako, da je odvod največji: √5 ≈ 2,24 = ‖∇f‖.', ok: () => gm.izbran === 0 && Math.hypot(T.x - 1, T.y) < 0.08 && D > 2.22 },
      { b: 'Zavrti e pravokotno na gradient: smerni odvod je 0, čeprav gradient ni nič.', ok: () => E.premik && ng > 0.8 && Math.abs(D) < 0.03 * ng },
      { b: 'Past: pri f = x² + y² postavi T v (0; 0). Gradient je nič in odvod je 0 v vsaki smeri – zavrti e.', ok: () => gm.izbran === 1 && ng < 0.05 && vrtel },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], h = dh.v; P.pocisti(); P.mreza(1);
      for (let k = -3; k <= 8; k++) { if (gm.izbran === 0) P.graf((x) => k * 1.5 - x * x, 'rgba(110,168,255,.3)', 1.2); else if (k > 0 && k < 8) P.krog(0, 0, k * 0.5, 'rgba(110,168,255,.3)', 1.2); }
      g = p.g(T.x, T.y); ng = Math.hypot(g[0], g[1]); const e = [Math.cos(fi), Math.sin(fi)]; D = g[0] * e[0] + g[1] * e[1]; if (gm.izbran === 1 && ng < 0.05) { if (fi0 === null) fi0 = fi; else if (Math.abs(fi - fi0) > 0.5) vrtel = true; } else fi0 = null; E.x = T.x + R * e[0]; E.y = T.y + R * e[1];
      const m = 0.45, Q = [T.x + h * e[0], T.y + h * e[1]], kv = (p.f(Q[0], Q[1]) - p.f(T.x, T.y)) / h;
      P.crta([[T.x - 3 * e[0], T.y - 3 * e[1]], [T.x + 3 * e[0], T.y + 3 * e[1]]], 'rgba(255,255,255,.25)', 1.2, [5, 5]);
      P.crta([[T.x + m * g[0], T.y + m * g[1]], [T.x + m * D * e[0], T.y + m * D * e[1]]], 'rgba(255,197,48,.5)', 1.2, [3, 4]);
      P.puscica(T.x, T.y, T.x + m * g[0], T.y + m * g[1], B.rum, 3.5); if (ng > 0.3) P.napis('∇f', T.x + m * g[0], T.y + m * g[1], B.rum, 14);
      P.crta([[T.x, T.y], [T.x + m * D * e[0], T.y + m * D * e[1]]], B.mod, 7); P.puscica(T.x, T.y, E.x, E.y, B.bela, 2.5); P.napis('e', E.x, E.y, B.bela, 14, 'left', 12, -10);
      P.tocka(Q[0], Q[1], B.zel, 6); P.napis('T + he', Q[0], Q[1], B.zel, 12, 'left', 8, 16); P.risiVlecljive(); P.napis('T', T.x, T.y, B.rum, 13, 'right', -14, 18);
      iz.pisi(`f = ${p.ime}   T = (${L.dec(T.x, 1)}; ${L.dec(T.y, 1)})<br><b>∇f(T) = (${L.dec(g[0])}; ${L.dec(g[1])})</b>   ‖∇f‖ = ${L.dec(ng)}<br>e = (${L.dec(e[0])}; ${L.dec(e[1])})<br><i>D_e f = ∇f·e = ${L.dec(D)}</i><br>največ možno: ‖∇f‖ = ${L.dec(ng)}<br><u>[f(T+he) − f(T)]/h = ${L.dec(kv)}</u>` + (ng < 0.05 ? `<br><s>∇f = 0: vsi smerni odvodi so 0</s>` : ''));
    });
  },
};
