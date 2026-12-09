// Masa, težišče, vztrajnostni moment: homogena plošča [0,1]² (pogled vzdolž osi z na kocko [0,1]³) + vlečljiva utež + vlečljiva os, vzporedna z osjo z.
export default {
  naslov: 'Podpri ploščo v težišču',
  navodilo: 'Rdečo utež vleci po plošči, modro os (podporo) pa kamorkoli. Rumena puščica kaže, kam se plošča prevesi. Ko je os v težišču T, plošča obmiruje in J je najmanjši.',
  montiraj(host, L) {
    const B = L.B, N = 20, OM = 2, P = L.platno({ visina: 320, x: [-0.6, 1.6], sredinaY: 0.5 });
    const ro = L.drsnik({ oznaka: 'ρ', min: 0.5, max: 4, korak: 0.5, vrednost: 1, mest: 1 }), mu = L.drsnik({ oznaka: 'utež', min: 0, max: 3, korak: 0.25, vrednost: 1.5 }), iz = L.izpis();
    const U = P.vlecljiva({ x: 0.8, y: 0.75, r: 12, barva: B.rde, omeji: (p) => { p.x = L.cl(p.x, 0, 1); p.y = L.cl(p.y, 0, 1); } });
    const tarce = () => [[0, 0], [1, 0], [0, 1], [1, 1], [T[0], T[1]]];
    const O = P.vlecljiva({ x: 0.2, y: 0.2, r: 12, barva: B.mod, omeji: (p) => { for (const [a, b] of tarce()) if (Math.hypot(p.x - a, p.y - b) < 0.06) { p.x = a; p.y = b; } } });
    let T = [0.5, 0.5], m = 1, J = 0; const roji = new Set();
    L.naloge([
      { b: 'Utež nastavi na 0 in spreminjaj ρ: masa raste, težišče ostane v (0,5; 0,5). Konstantna gostota se v r_T pokrajša.', ok: () => roji.size >= 2 },
      { b: 'Primer s kartice: ρ = 2, brez uteži, os v oglišču (0, 0) (to je os z). Masa je 2, J = 2·(1/3 + 1/3) = 4/3 ≈ 1,33.', ok: () => mu.v === 0 && ro.v === 2 && Math.hypot(O.x, O.y) < 0.01 },
      { b: 'Dodaj utež (vsaj 1) in os postavi v novo težišče T: plošča obmiruje.', ok: () => mu.v >= 1 && Math.hypot(O.x - T[0], O.y - T[1]) < 0.01 },
      { b: 'Past: šteje kvadrat pravokotne razdalje. Utež z maso vsaj 1 odmakni več kot 1,2 od osi in poglej njen delež v J.', ok: () => mu.v >= 1 && (U.premik || O.premik) && Math.hypot(U.x - O.x, U.y - O.y) > 1.2 },
    ]);
    P.naRisanje(() => {
      const R = ro.v, M = mu.v, dA = 1 / N / N; let sx = 0, sy = 0, Jp = 0; m = 0;
      // plošča: Riemannova vsota po N×N delih, dm = ρ dA (debelina 1 v smeri z)
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + 0.5) / N, y = (j + 0.5) / N, dm = R * dA; m += dm; sx += x * dm; sy += y * dm; Jp += ((x - O.x) ** 2 + (y - O.y) ** 2) * dm; }
      const dU = Math.hypot(U.x - O.x, U.y - O.y), Ju = M * dU * dU; m += M; sx += U.x * M; sy += U.y * M; T = [sx / m, sy / m]; J = Jp + Ju;
      if (M === 0 && Math.hypot(T[0] - 0.5, T[1] - 0.5) < 1e-9) roji.add(R);
      P.pocisti(); P.mreza(0.5);
      P.lik([[0, 0], [1, 0], [1, 1], [0, 1]], `rgba(110,168,255,${0.12 + 0.11 * R})`, B.mod);
      for (let k = 1; k < 4; k++) { P.crta([[k / 4, 0], [k / 4, 1]], 'rgba(255,255,255,.12)', 1); P.crta([[0, k / 4], [1, k / 4]], 'rgba(255,255,255,.12)', 1); }
      const d = Math.hypot(T[0] - O.x, T[1] - O.y), mir = d < 0.01;
      if (M > 0) { P.crta([[O.x, O.y], [U.x, U.y]], 'rgba(255,107,107,.6)', 1.5, [4, 4]); P.napis('r⊥ = ' + L.dec(dU), (O.x + U.x) / 2, (O.y + U.y) / 2, B.rde, 12, 'left', 8, 16); }
      if (!mir) P.puscica(O.x, O.y, T[0], T[1], B.rum, 3); else P.krog(O.x, O.y, 0.16, B.zel, 3);
      P.risiVlecljive(); if (M === 0) { P.tocka(U.x, U.y, B.ozadje, 9); }
      P.tocka(T[0], T[1], B.bela, 6); P.crta([[T[0] - 0.07, T[1]], [T[0] + 0.07, T[1]]], B.bela, 2); P.crta([[T[0], T[1] - 0.07], [T[0], T[1] + 0.07]], B.bela, 2); P.napis('T', T[0], T[1], B.bela, 14, 'right', -9, 18);
      P.napis('os', O.x, O.y, B.mod, 13, 'left', 14, 16); P.napis(mir ? 'ravnovesje' : 'prevesi se proti T', -0.56, 1.4, mir ? B.zel : B.rum, 13, 'left', 0, 0);
      iz.pisi(`m = ∬ρdA + utež = ${L.dec(R, 1)} + ${L.dec(M)} = <b>${L.dec(m)}</b>\nr_T = (1/m)·Σ r dm = <b>(${L.dec(T[0])}; ${L.dec(T[1])})</b>\nJ = Σ r⊥² dm = ${L.dec(Jp)} <s>+ ${L.dec(Ju)}</s> = <b>${L.dec(J)}</b>\n<i>os (${L.dec(O.x)}; ${L.dec(O.y)})</i>, od T oddaljena ${L.dec(d)}\nW_k = ½ω²J pri ω = ${OM}: <u>${L.dec(0.5 * OM * OM * J)}</u>`);
    });
  },
};
