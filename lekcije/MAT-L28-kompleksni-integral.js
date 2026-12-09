// Kompleksni integral kot limita vsot Σ f(ξₖ)Δzₖ: pot od A do B (skozi vlečljivo točko M) razrežeš na n kosov.
// Vsota se primerja z ∫ f(z(t)) z′(t) dt (Simpson) in z razpisom na dva realna integrala ∫(u dx − v dy) + i∫(v dx + u dy). Ocena |∫| ≤ M·ℓ.
export default {
  naslov: 'Seštej f(ξₖ)·Δzₖ po poti',
  navodilo: 'Z drsnikom n razreži pot na kose: bele tetive so Δzₖ, zelene točke ξₖ. Vleci A, B in modro točko, da spremeniš pot. Izberi funkcijo in obrni smer.',
  montiraj(host, L) {
    const B = L.B, F = [
      { ime: 'z̄', f: (x, y) => [x, -y], opis: 'ni analitična' },
      { ime: 'z²', f: (x, y) => [x * x - y * y, 2 * x * y], opis: 'analitična' },
      { ime: '1', f: () => [1, 0], opis: 'konstanta' },
    ];
    const kz = (a, b, n = 2) => `${L.dec(a, n)} ${b < -0.5 * 10 ** -n ? '−' : '+'} ${L.dec(Math.abs(b), n)}i`;
    let obrnjeno = false, klik = false, I0 = null, I = [0, 0], S = [0, 0], dolz = 0, tetiva = 0;
    const gm = L.gumbi(F.map((p) => 'f = ' + p.ime), () => { I0 = null; M.premik = false; }), P = L.platno({ visina: 300, x: [-3, 3] });
    const nd = L.drsnik({ oznaka: 'n', min: 1, max: 40, korak: 1, vrednost: 4, mest: 0 }); L.gumb('Obrni smer poti', () => { obrnjeno = !obrnjeno; klik = true; I0 = null; }); const iz = L.izpis();
    const rob = (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -2.7, 2.7); p.y = L.cl(Math.round(p.y * 10) / 10, -2.2, 2.2); };
    const A = P.vlecljiva({ x: -2, y: -1, r: 12, omeji: rob }), Bt = P.vlecljiva({ x: 2, y: 1, r: 12, omeji: rob }), M = P.vlecljiva({ x: 0.6, y: -1.2, r: 11, barva: B.mod, omeji: rob });
    L.naloge([
      { b: 'Povečuj n, dokler se vsota Σ f(ξₖ)Δzₖ ne ujema z integralom na 0,02. Integral je limita teh vsot.', ok: () => nd.v >= 10 && Math.hypot(S[0] - I[0], S[1] - I[1]) < 0.02 },
      { b: 'Obrni smer poti. Vsak Δzₖ dobi nasprotni predznak, zato tudi integral.', ok: () => klik },
      { b: 'Izberi f = z̄, ki ni analitična, in premakni modro točko. Integral obstaja, a se s potjo spremeni za več kot 0,5.', ok: () => gm.izbran === 0 && M.premik && I0 && Math.hypot(I[0] - I0[0], I[1] - I0[1]) > 0.5 },
      { b: 'Izberi f = 1 in pot poravnaj v daljico. Tedaj je |∫ f dz| = M·ℓ; pri ukrivljeni poti je strogo manjši.', ok: () => gm.izbran === 2 && M.premik && tetiva > 1 && dolz - Math.hypot(I[0], I[1]) < 0.02 },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], Z = obrnjeno ? Bt : A, K = obrnjeno ? A : Bt, c = [2 * M.x - (A.x + Bt.x) / 2, 2 * M.y - (A.y + Bt.y) / 2], n = Math.round(nd.v);
      const r = (t) => [(1 - t) ** 2 * Z.x + 2 * t * (1 - t) * c[0] + t * t * K.x, (1 - t) ** 2 * Z.y + 2 * t * (1 - t) * c[1] + t * t * K.y], dr = (t) => [2 * (1 - t) * (c[0] - Z.x) + 2 * t * (K.x - c[0]), 2 * (1 - t) * (c[1] - Z.y) + 2 * t * (K.y - c[1])];
      // integralska vsota: ξₖ na sredini k-tega kosa
      S = [0, 0]; const del = []; for (let k = 0; k <= n; k++) del.push(r(k / n)); const ksi = [];
      for (let k = 0; k < n; k++) { const q = r((k + 0.5) / n), w = p.f(q[0], q[1]), dx = del[k + 1][0] - del[k][0], dy = del[k + 1][1] - del[k][1]; ksi.push(q); S[0] += w[0] * dx - w[1] * dy; S[1] += w[1] * dx + w[0] * dy; }
      // »točni« integral: Simpson za ∫ f(z(t)) z′(t) dt; realni del = ∫(u dx − v dy), imaginarni = ∫(v dx + u dy); zraven dolžina ℓ in M = max|f|
      const N = 200; I = [0, 0]; dolz = 0; let Mx = 0;
      for (let i = 0; i <= N; i++) { const t = i / N, q = r(t), d = dr(t), w = p.f(q[0], q[1]), u = i === 0 || i === N ? 1 : i % 2 ? 4 : 2; I[0] += u * (w[0] * d[0] - w[1] * d[1]) / (3 * N); I[1] += u * (w[1] * d[0] + w[0] * d[1]) / (3 * N); dolz += u * Math.hypot(d[0], d[1]) / (3 * N); Mx = Math.max(Mx, Math.hypot(w[0], w[1])); }
      if (!I0) I0 = [...I]; tetiva = Math.hypot(A.x - Bt.x, A.y - Bt.y);
      P.pocisti(); P.mreza(1); P.krivulja(r, 0, 1, 'rgba(110,168,255,.75)', 5, 80); P.crta(del, B.bela, 2);
      for (const q of del) P.tocka(q[0], q[1], B.bela, n > 20 ? 2 : 3.5); if (n <= 20) for (const q of ksi) P.tocka(q[0], q[1], B.zel, 3.5);
      { const a = r(0.47), b = r(0.55); P.puscica(a[0], a[1], b[0], b[1], B.mod, 5); }
      P.risiVlecljive(); P.napis('A', A.x, A.y, B.rum, 14, 'center', 0, 30); P.napis('B', Bt.x, Bt.y, B.rum, 14, 'center', 0, -20);
      const aI = Math.hypot(I[0], I[1]);
      iz.pisi(`f = ${p.ime} (${p.opis}),  ${obrnjeno ? 'B → A' : 'A → B'}<br>Σ f(ξₖ)Δzₖ = <b>${kz(S[0], S[1])}</b>   (n = ${n})<br>∫ f dz = <u>${kz(I[0], I[1])}</u><br><i>Re: ∫(u dx − v dy) = ${L.dec(I[0])}<br>Im: ∫(v dx + u dy) = ${L.dec(I[1])}</i><br>|∫| = ${L.dec(aI)} ≤ M·ℓ = ${L.dec(Mx)}·${L.dec(dolz)} = ${L.dec(Mx * dolz)}`);
    });
  },
};
