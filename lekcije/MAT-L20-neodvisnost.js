// Neodvisnost od poti: dve poti C₁, C₂ od A do B (paraboli skozi vlečljivi točki), integral po vsaki (Simpson, za linearna polja točen), u(B) − u(A), zanka C₁ − C₂.
export default {
  naslov: 'Dve poti od A do B',
  navodilo: 'Vleci modro in zeleno točko, da ukriviš poti C₁ in C₂, ter krajišči A in B. Primerjaj oba integrala. Osenčena zanka je C₁ in nazaj po obrnjeni C₂.',
  montiraj(host, L) {
    const B = L.B, F = [
      { ime: '(y, x)', v: (x, y) => [y, x], u: (x, y) => x * y, un: 'u = x·y' },
      { ime: '(x, y)', v: (x, y) => [x, y], u: (x, y) => (x * x + y * y) / 2, un: 'u = ½(x² + y²)' },
      { ime: '(−y, x)', v: (x, y) => [-y, x] },
      { ime: '(y, 0)', v: (x, y) => [y, 0] },
    ];
    const gm = L.gumbi(F.map((p) => p.ime), () => { M1.premik = M2.premik = A.premik = Bt.premik = false; }), P = L.platno({ visina: 320, x: [-3, 3] }), iz = L.izpis();
    const rob = (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -2.7, 2.7); p.y = L.cl(Math.round(p.y * 10) / 10, -2.4, 2.4); };
    const A = P.vlecljiva({ x: -2, y: -1.5, r: 12, barva: B.rum, omeji: rob }), Bt = P.vlecljiva({ x: 2, y: 1, r: 12, barva: B.rum, omeji: rob }), M1 = P.vlecljiva({ x: -1, y: 1.5, r: 11, barva: B.mod, omeji: rob }), M2 = P.vlecljiva({ x: 1, y: -1.5, r: 11, barva: B.zel, omeji: rob });
    // pot: kvadratna Bézierova krivulja od A do B, ki gre pri t = ½ skozi M
    const pot = (M) => { const c = [2 * M.x - (A.x + Bt.x) / 2, 2 * M.y - (A.y + Bt.y) / 2]; return { r: (t) => [(1 - t) ** 2 * A.x + 2 * t * (1 - t) * c[0] + t * t * Bt.x, (1 - t) ** 2 * A.y + 2 * t * (1 - t) * c[1] + t * t * Bt.y], d: (t) => [2 * (1 - t) * (c[0] - A.x) + 2 * t * (Bt.x - c[0]), 2 * (1 - t) * (c[1] - A.y) + 2 * t * (Bt.y - c[1])] }; };
    const integral = (v, c) => { const n = 40, g = (t) => { const [x, y] = c.r(t), [a, b] = c.d(t), q = v(x, y); return q[0] * a + q[1] * b; }; let s = g(0) + g(1); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(i / n); return s / (3 * n); };
    let I1 = 0, I2 = 0, du = 0;
    L.naloge([
      { b: 'V polju (y, x) = grad(x·y) premakni obe poti. Oba integrala ostaneta enaka u(B) − u(A).', ok: () => gm.izbran === 0 && M1.premik && M2.premik && Math.abs(I1 - I2) < 0.005 },
      { b: 'V polju (−y, x) nastavi poti tako, da se integrala razlikujeta za več kot 3. Potenciala ni in integral po zanki ni 0.', ok: () => gm.izbran === 2 && Math.abs(I1 - I2) > 3 },
      { b: 'Past: v polju (−y, x) poišči dve različni poti z enakim integralom. To še ni neodvisnost: veljati mora za vse poti.', ok: () => gm.izbran === 2 && (M1.premik || M2.premik) && Math.abs(I1 - I2) < 0.12 && Math.hypot(M1.x - M2.x, M1.y - M2.y) > 0.8 && Math.hypot(A.x - Bt.x, A.y - Bt.y) > 1 },
      { b: 'V potencialnem polju premakni B tja, kjer je u(B) = u(A). Delo je 0 po obeh poteh, čeprav poti nista sklenjeni.', ok: () => gm.izbran < 2 && Bt.premik && Math.abs(du) < 0.06 && Math.hypot(A.x - Bt.x, A.y - Bt.y) > 1 },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], c1 = pot(M1), c2 = pot(M2); P.pocisti(); P.mreza(1);
      for (let x = -2.5; x <= 2.5; x += 1) for (let y = -2.5; y <= 2.5; y += 1) { const [u, w] = p.v(x, y), m = Math.hypot(u, w) || 1, d = Math.min(0.8, m * 0.3); P.puscica(x - u / m * d / 2, y - w / m * d / 2, x + u / m * d / 2, y + w / m * d / 2, 'rgba(110,168,255,.4)', 2); }
      I1 = integral(p.v, c1); I2 = integral(p.v, c2); const zanka = []; for (let i = 0; i <= 40; i++) zanka.push(c1.r(i / 40)); for (let i = 40; i >= 0; i--) zanka.push(c2.r(i / 40));
      const enaka = Math.abs(I1 - I2) < 0.005; P.lik(zanka, enaka ? 'rgba(255,255,255,.07)' : 'rgba(255,107,107,.16)');
      for (const [c, bar] of [[c1, B.mod], [c2, B.zel]]) { P.krivulja(c.r, 0, 1, bar, 3.5, 60); for (const s of [0.28, 0.78]) { const a = c.r(s - 0.06), b = c.r(s); P.puscica(a[0], a[1], b[0], b[1], bar, 4); } }
      P.risiVlecljive(); P.napis('A', A.x, A.y, B.rum, 14, 'center', 0, 30); P.napis('B', Bt.x, Bt.y, B.rum, 14, 'center', 0, -20); P.napis('C₁', M1.x, M1.y, B.mod, 13, 'left', 14, -12); P.napis('C₂', M2.x, M2.y, B.zel, 13, 'left', 14, 20);
      du = p.u ? p.u(Bt.x, Bt.y) - p.u(A.x, A.y) : NaN;
      iz.pisi(`v = ${p.ime}${p.u ? ' = grad u,  ' + p.un : '   <s>ni gradient</s>'}<br><i>∫_C₁ v·dr = ${L.dec(I1)}</i><br><u>∫_C₂ v·dr = ${L.dec(I2)}</u><br>${p.u ? `u(B) − u(A) = ${L.dec(p.u(Bt.x, Bt.y))} − ${L.dec(p.u(A.x, A.y))} = <b>${L.dec(du)}</b>` : 'potenciala u ni'}<br><b>∮ zanka = ∫_C₁ − ∫_C₂ = ${L.dec(I1 - I2)}</b><br>${enaka ? (p.u ? '<u>enako po obeh poteh</u>' : '<s>enako le za ti dve poti, ne za vse</s>') : '<s>integral je odvisen od poti</s>'}`);
    });
  },
};
