// Cauchyjeva integralska formula: krožnica C (modro središče, polmer R) in točka z₀. Integral (1/2πi)∮_C f(z)/(z − z₀) dz je izračunan
// numerično iz vrednosti f na robu (trapezno pravilo, 400 točk) in primerjan z f(z₀). Mala krožnica C₀ (polmer ρ) kaže oceno ε iz dokaza.
export default {
  naslov: 'Vrednost v notranjosti iz roba',
  navodilo: 'Vleci rumeno točko z₀ in modro središče krožnice C. Puščice na robu so vrednosti f, rumena puščica v z₀ je vrednost integrala. Povleci z₀ tudi ven iz kroga.',
  montiraj(host, L) {
    const B = L.B, TAU = 2 * Math.PI, F = [
      { ime: 'eᶻ', f: (x, y) => [Math.exp(x) * Math.cos(y), Math.exp(x) * Math.sin(y)] },
      { ime: 'z²', f: (x, y) => [x * x - y * y, 2 * x * y] },
      { ime: '1/z', f: (x, y) => { const d = x * x + y * y; return [x / d, -y / d]; }, pol: true },
    ];
    const kz = (a, b, n = 2) => (Number.isFinite(a + b) ? `${L.dec(a, n)} ${b < -0.5 * 10 ** -n ? '−' : '+'} ${L.dec(Math.abs(b), n)}i` : 'ni definirana');
    const gm = L.gumbi(F.map((p) => 'f = ' + p.ime), () => { Z.premik = false; }), P = L.platno({ visina: 310, x: [-3, 3] });
    const Rd = L.drsnik({ oznaka: 'R', min: 0.6, max: 2, korak: 0.05, vrednost: 1.5 }), rho = L.drsnik({ oznaka: 'ρ', min: 0.02, max: 1, korak: 0.02, vrednost: 0.6 }), iz = L.izpis();
    const rob = (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -2.7, 2.7); p.y = L.cl(Math.round(p.y * 10) / 10, -2.3, 2.3); };
    const S = P.vlecljiva({ x: 0.2, y: 0.1, r: 11, barva: B.mod, omeji: rob }), Z = P.vlecljiva({ x: 0.8, y: 0.5, r: 12, omeji: rob });
    let I = [0, 0], fz = [0, 0], znotraj = true, eps = 1, rz = 1;
    // (1/2πi)∮ f(z)/(z − z₀) dz,  z = s + R·e^(it), dz = iR·e^(it) dt  →  (1/2π)∫ f(z)·R·e^(it)/(z − z₀) dt
    const cif = (f, R) => { const N = 400, s = [0, 0]; for (let j = 0; j < N; j++) { const t = TAU * j / N, ex = R * Math.cos(t), ey = R * Math.sin(t), w = f(S.x + ex, S.y + ey), ax = w[0] * ex - w[1] * ey, ay = w[0] * ey + w[1] * ex, dx = S.x + ex - Z.x, dy = S.y + ey - Z.y, d = dx * dx + dy * dy; s[0] += (ax * dx + ay * dy) / d / N; s[1] += (ay * dx - ax * dy) / d / N; } return s; };
    L.naloge([
      { b: 'Pri eᶻ premikaj z₀ po notranjosti kroga. Integral po robu vedno vrne natanko f(z₀).', ok: () => gm.izbran === 0 && Z.premik && znotraj && rz > 0.15 && Math.hypot(I[0] - fz[0], I[1] - fz[1]) < 0.01 },
      { b: 'Povleci z₀ ven iz kroga. Zdaj je f(z)/(z − z₀) analitična v vsem krogu in integral je 0 (Cauchyjev izrek).', ok: () => !F[gm.izbran].pol && !znotraj && rz > 0.15 && Math.hypot(I[0], I[1]) < 0.01 },
      { b: 'Z z₀ v krogu skrči C₀ (drsnik ρ), da bo ε = max|f(z) − f(z₀)| pod 0,2. Ostanek v dokazu je največ 2πε in gre proti 0.', ok: () => znotraj && !F[gm.izbran].pol && eps < 0.2 },
      { b: 'Past: izberi 1/z in v krog zajemi tako 0 kot z₀. Funkcija v 0 ni analitična, zato integral ne da f(z₀).', ok: () => gm.izbran === 2 && znotraj && Math.hypot(S.x, S.y) < Rd.v - 0.15 && rz > 0.15 && Math.hypot(I[0] - fz[0], I[1] - fz[1]) > 0.1 },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], R = Rd.v, ro = rho.v, c = P.c, dz = Math.hypot(Z.x - S.x, Z.y - S.y); znotraj = dz < R; rz = Math.abs(dz - R);
      I = cif(p.f, R); fz = p.f(Z.x, Z.y); eps = 0; for (let j = 0; j < 90; j++) { const w = p.f(Z.x + ro * Math.cos(TAU * j / 90), Z.y + ro * Math.sin(TAU * j / 90)); eps = Math.max(eps, Math.hypot(w[0] - fz[0], w[1] - fz[1])); }
      P.pocisti(); P.mreza(1); P.krog(S.x, S.y, R, B.mod, 3, 'rgba(110,168,255,.08)');
      const pus = (x, y, w, barva, deb) => { const m = Math.hypot(w[0], w[1]), k = Math.min(0.22, 0.9 / (m || 1)); if (Number.isFinite(m)) P.puscica(x, y, x + k * w[0], y + k * w[1], barva, deb); };
      for (let j = 0; j < 16; j++) { const t = TAU * j / 16, x = S.x + R * Math.cos(t), y = S.y + R * Math.sin(t); pus(x, y, p.f(x, y), 'rgba(110,168,255,.9)', 2); }
      { const t = 0.5; P.puscica(S.x + R * Math.cos(t), S.y + R * Math.sin(t), S.x + R * Math.cos(t + 0.25), S.y + R * Math.sin(t + 0.25), B.mod, 5); }
      if (p.pol) { P.tocka(0, 0, B.rde, 5); P.napis('pol', 0, 0, B.rde, 11, 'left', 7, 14); }
      c.setLineDash([4, 4]); P.krog(Z.x, Z.y, ro, B.zel, 1.5); c.setLineDash([]); P.napis('C₀', Z.x + ro * 0.7, Z.y - ro * 0.7, B.zel, 11, 'left', 4, 12);
      pus(Z.x, Z.y, fz, B.bela, 6); pus(Z.x, Z.y, I, B.rum, 2.5); P.risiVlecljive();
      P.napis('z₀', Z.x, Z.y, B.rum, 14, 'right', -14, 18); P.napis('C', S.x - R * 0.71, S.y + R * 0.71, B.mod, 14, 'right', -4, -2);
      const ujema = Math.hypot(I[0] - fz[0], I[1] - fz[1]) < 0.01;
      iz.pisi(`f = ${p.ime},  z₀ = ${kz(Z.x, Z.y, 1)}  ${rz < 0.08 ? '<s>na robu</s>' : znotraj ? '<u>znotraj</u>' : '<s>zunaj</s>'}<br><b>(1/2πi)∮ f(z)/(z − z₀) dz<br>   = ${rz < 0.08 ? '(z₀ je na robu)' : kz(I[0], I[1])}</b><br>f(z₀) = ${kz(fz[0], fz[1])}  ${rz < 0.08 ? '' : ujema ? '<u>✓ enako</u>' : znotraj ? '<s>✗ f ni analitična v krogu</s>' : '<s>✗ z₀ ni notranja točka</s>'}<br><i>C₀: ε = max|f − f(z₀)| = ${L.dec(eps)},  2πε = ${L.dec(TAU * eps)}</i>`);
    });
  },
};
