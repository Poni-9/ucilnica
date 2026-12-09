// Posplošena CIF: f⁽ⁿ⁾(z₀) = n!/(2πi) ∮_C f(z)/(z − z₀)^(n+1) dz po krožnici |z| = 2 (trapezno pravilo, 512 točk), primerjano s pravim odvodom.
// Rumene črtice na robu kažejo utež n!/|z − z₀|^(n+1). Modra točka z₀ + Δz: diferenčni kvocient iz dveh CIF, jedro 1/((z − z₀ − Δz)(z − z₀)).
export default {
  naslov: 'Odvodi iz roba',
  navodilo: 'Vleci rumeno točko z₀ znotraj krožnice C in z drsnikom izberi red odvoda n. Modra točka je z₀ + Δz: približaj jo k z₀ in glej diferenčni kvocient.',
  montiraj(host, L) {
    const B = L.B, TAU = 2 * Math.PI, R = 2, fakt = [1, 1, 2, 6, 24];
    const mn = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], de = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
    const ex = (z) => [Math.exp(z[0]) * Math.cos(z[1]), Math.exp(z[0]) * Math.sin(z[1])], pot = (z, k) => { let w = [1, 0]; for (let i = 0; i < k; i++) w = mn(w, z); return w; };
    const F = [
      { ime: 'eᶻ', f: ex, odv: (z) => ex(z), opis: 'vsi odvodi so eᶻ' },
      { ime: 'z³', f: (z) => pot(z, 3), odv: (z, n) => { const k = [1, 3, 6, 6, 0][n], w = pot(z, Math.max(0, 3 - n)); return [k * w[0], k * w[1]]; }, opis: 'z³, 3z², 6z, 6, 0' },
    ];
    const kz = (a, b, n = 2) => `${L.dec(a, n)} ${b < -0.5 * 10 ** -n ? '−' : '+'} ${L.dec(Math.abs(b), n)}i`;
    const gm = L.gumbi(F.map((p) => 'f = ' + p.ime), () => { Z.premik = false; }), P = L.platno({ visina: 310, x: [-3, 3] });
    const nd = L.drsnik({ oznaka: 'n', min: 0, max: 4, korak: 1, vrednost: 1, mest: 0 }), iz = L.izpis();
    const Z = P.vlecljiva({ x: 0.5, y: 0.4, r: 12, omeji: (p) => { const x = Math.round(p.x * 10) / 10, y = L.cl(Math.round(p.y * 10) / 10, -2.4, 2.4), dx = x - p.px, dy = y - p.py; p.x = x; p.y = y; D.x = L.cl(D.x + dx, -2.8, 2.8); D.y = L.cl(D.y + dy, -2.5, 2.5); p.px = x; p.py = y; }, px: 0.5, py: 0.4 });
    const D = P.vlecljiva({ x: 1.4, y: 1, r: 10, barva: B.mod, omeji: (p) => { p.x = L.cl(p.x, -2.8, 2.8); p.y = L.cl(p.y, -2.5, 2.5); } });
    let I = [0, 0], prav = [0, 0], kvoc = [0, 0], znotraj = true, dzAbs = 1, rz = 1;
    // (1/2πi)∮ f(z)·jedro(z) dz po |z| = R:  z = R·e^(it), dz = i·z dt  →  (1/2π)∫ f(z)·jedro(z)·z dt
    const rob = (f, jedro) => { const N = 512, s = [0, 0]; for (let j = 0; j < N; j++) { const z = [R * Math.cos(TAU * j / N), R * Math.sin(TAU * j / N)], w = mn(mn(f(z), jedro(z)), z); s[0] += w[0] / N; s[1] += w[1] / N; } return s; };
    L.naloge([
      { b: 'Pri n = 1 približaj modro točko k z₀ (|Δz| < 0,15). Kvocient iz dveh Cauchyjevih formul preide v f′(z₀), imenovalec pa v (z − z₀)².', ok: () => nd.v === 1 && znotraj && D.premik && dzAbs < 0.15 && dzAbs > 0 && Math.hypot(kvoc[0] - prav[0], kvoc[1] - prav[1]) < 0.5 },
      { b: 'Pri z³ nastavi n = 3 in premakni z₀: integral je povsod 6 = 3!. Nato n = 4: integral je 0.', ok: () => gm.izbran === 1 && nd.v === 4 && Z.premik && znotraj && Math.hypot(I[0], I[1]) < 0.01 },
      { b: 'Pri eᶻ povečuj n do 4. Vsi odvodi so enaki eᶻ⁰, čeprav se utež na robu z n zelo spremeni.', ok: () => gm.izbran === 0 && nd.v === 4 && znotraj && Math.hypot(I[0] - prav[0], I[1] - prav[1]) < 0.01 },
      { b: 'Past: povleci z₀ ven iz C (n ≥ 1). Integral je 0, pravi odvod pa ne: formula velja samo za notranje točke.', ok: () => nd.v >= 1 && !znotraj && rz > 0.2 && Math.hypot(I[0], I[1]) < 0.01 && Math.hypot(prav[0], prav[1]) > 0.1 },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], n = Math.round(nd.v), z0 = [Z.x, Z.y], z1 = [D.x, D.y], dz = [D.x - Z.x, D.y - Z.y], c = P.c; dzAbs = Math.hypot(dz[0], dz[1]); const r0 = Math.hypot(Z.x, Z.y); znotraj = r0 < R; rz = Math.abs(r0 - R);
      const j = rob(p.f, (z) => de([1, 0], pot([z[0] - z0[0], z[1] - z0[1]], n + 1))); I = [fakt[n] * j[0], fakt[n] * j[1]]; prav = p.odv(z0, n);
      kvoc = rob(p.f, (z) => de([1, 0], mn([z[0] - z1[0], z[1] - z1[1]], [z[0] - z0[0], z[1] - z0[1]])));
      P.pocisti(); P.mreza(1); P.krog(0, 0, R, B.siv, 2.5, 'rgba(110,168,255,.07)'); P.napis('C: |z| = 2', 0, -2, B.siv, 12, 'center', 0, -8);
      // utež jedra na robu, normirana na največjo
      const ut = []; let naj = 0; for (let k = 0; k < 72; k++) { const t = TAU * k / 72, d = Math.hypot(R * Math.cos(t) - Z.x, R * Math.sin(t) - Z.y); ut.push(1 / d ** (n + 1)); naj = Math.max(naj, ut[k]); }
      ut.forEach((u, k) => { const t = TAU * k / 72, a = 0.75 * u / naj; P.crta([[R * Math.cos(t), R * Math.sin(t)], [(R + a) * Math.cos(t), (R + a) * Math.sin(t)]], B.rum, 3); });
      P.crta([z0, z1], B.mod, 2, [4, 4]); P.risiVlecljive(); P.napis('z₀', Z.x, Z.y, B.rum, 14, 'right', -14, 18); P.napis('z₀ + Δz', D.x, D.y, B.mod, 12, 'left', 13, -8);
      const ok = Math.hypot(I[0] - prav[0], I[1] - prav[1]) < 0.01, blizu = rz < 0.12, d1 = p.odv(z0, 1), zun1 = Math.hypot(D.x, D.y) >= R;
      iz.pisi(`f = ${p.ime},  z₀ = ${kz(Z.x, Z.y, 1)}  ${znotraj ? '<u>znotraj</u>' : '<s>zunaj</s>'}<br><b>${n}!/(2πi)·∮ f(z)/(z − z₀)^${n + 1} dz<br>   = ${blizu ? '(z₀ je na robu)' : kz(I[0], I[1])}</b><br>f⁽${n}⁾(z₀) = ${kz(prav[0], prav[1])}  ${blizu ? '' : ok ? '<u>✓</u>' : '<s>✗</s>'}<br><i>|Δz| = ${L.dec(dzAbs)}:  diferenčni kvocient<br>   = ${zun1 || !znotraj || blizu ? '(obe točki naj bosta znotraj)' : kz(kvoc[0], kvoc[1])}</i><br>f′(z₀) = ${kz(d1[0], d1[1])}`);
    });
  },
};
