// Menjava spremenljivk: levo mreža celic v novih koordinatah (območje E), desno njena slika D = T(E). Izbrana celica → razmerje ploščin = |J|.
export default {
  naslov: 'Raztegni mrežo celic',
  navodilo: 'Levo je območje E v novih koordinatah, desno njegova slika D. Rumeno točko vleci po E: izbrana celica in njena slika se obarvata. Razmerje njunih ploščin je |J|.',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI, NV = 12, DU = 0.5, DV = PI / 6, s = 0.95, ex = -5.05, ey = -PI * s;
    const M = [
      { ime: 'polarne', u: 'r', v: 'φ', zapis: 'x = r cos φ, y = r sin φ', T: (u, v) => [u * Math.cos(v), u * Math.sin(v)], J: (u) => u, Jz: 'r', D: (a) => PI * a * a },
      { ime: 'strig', u: 'u', v: 'v', zapis: 'x = u + v/4 − 1,8, y = v/2 − π/2', T: (u, v) => [u + v / 4 - 1.8, v / 2 - PI / 2], J: () => 0.5, Jz: '1·½ − ¼·0 = ½', D: (a) => PI * a },
      { ime: 'zrcalna', u: 'u', v: 'v', zapis: 'x = v/2 − π/2, y = u − 1', T: (u, v) => [v / 2 - PI / 2, u - 1], J: () => -0.5, Jz: '0·0 − ½·1 = −½', D: (a) => PI * a },
      { ime: 'dvojni ovoj', u: 'r', v: 'φ', zapis: 'x = r cos 2φ, y = r sin 2φ', T: (u, v) => [u * Math.cos(2 * v), u * Math.sin(2 * v)], J: (u) => 2 * u, Jz: '2r', D: (a) => PI * a * a },
    ];
    const g = L.gumbi(M.map((m) => m.ime)), P = L.platno({ visina: 300, x: [-5.3, 2.5] });
    const a = L.drsnik({ oznaka: 'a', min: 0.5, max: 2, korak: 0.5, vrednost: 2, mest: 1 }), iz = L.izpis();
    const toc = P.vlecljiva({ x: ex + 1.2 * s, y: ey + 0.8 * s, r: 9, omeji: (p) => { p.x = L.cl(p.x, ex + 0.03, ex + a.v * s - 0.03); p.y = L.cl(p.y, ey + 0.03, ey + 2 * PI * s - 0.03); } });
    const pasovi = new Set(); let vsota = 0, razm = 0;
    L.naloge([
      { b: 'Polarne: izberi celico v notranjem pasu (ob r = 0) in eno v zunanjem (ob r = 2). Enaka celica v E, zunaj 7-krat večja slika: |J| = r.', ok: () => pasovi.has(0) && pasovi.has(3) },
      { b: 'Polarne: nastavi a tako, da je vsota Σ|J|ΔrΔφ enaka π (krog s polmerom a ima ploščino πa²).', ok: () => g.izbran === 0 && Math.abs(vsota - PI) < 0.01 },
      { b: 'Poišči preslikavo z negativno determinanto. Slika celice je obrnjena (rdeči in zeleni rob zamenjata stran), ploščina pa ostane pozitivna: zato |J|.', ok: () => g.izbran === 2 && toc.premik && razm > 0 },
      { b: 'Past: poišči preslikavo, kjer je J ≠ 0 skoraj povsod, vsota pa je dvakrat večja od ploščine D, ker T ni enolična.', ok: () => g.izbran === 3 && Math.abs(vsota - 2 * M[3].D(a.v)) < 0.01 },
    ]);
    const vE = (u, v) => [ex + u * s, ey + v * s];
    const rob = (T, u0, v0, u1, v1, n = 8) => { const t = []; for (const [p, q, r, w] of [[u0, v0, u1, v0], [u1, v0, u1, v1], [u1, v1, u0, v1], [u0, v1, u0, v0]]) for (let k = 0; k < n; k++) t.push(T(p + (r - p) * k / n, q + (w - q) * k / n)); return t; };
    const plosc = (t) => t.reduce((z, [x, y], k) => { const [X, Y] = t[(k + 1) % t.length]; return z + (x * Y - X * y) / 2; }, 0);
    P.naRisanje(() => {
      const m = M[g.izbran], nu = Math.round(a.v / DU); toc.omeji(toc); P.pocisti();
      const i = L.cl(Math.floor((toc.x - ex) / s / DU), 0, nu - 1), j = L.cl(Math.floor((toc.y - ey) / s / DV), 0, NV - 1), u0 = i * DU, v0 = j * DV, um = u0 + DU / 2;
      if (g.izbran === 0 && toc.premik) pasovi.add(i);
      // mreža v E (levo) in njena slika v D (desno)
      for (let k = 0; k <= 4; k++) P.crta([vE(k * DU, 0), vE(k * DU, 2 * PI)], k <= nu ? 'rgba(110,168,255,.7)' : 'rgba(110,168,255,.15)', 1);
      for (let k = 0; k <= NV; k++) { P.crta([vE(0, k * DV), vE(a.v, k * DV)], 'rgba(110,168,255,.7)', 1); P.crta([vE(a.v, k * DV), vE(2, k * DV)], 'rgba(110,168,255,.15)', 1); }
      for (let k = 0; k <= nu; k++) P.krivulja((v) => m.T(k * DU, v), 0, 2 * PI, 'rgba(110,168,255,.7)', 1, 72);
      for (let k = 0; k <= NV; k++) P.krivulja((u) => m.T(u, k * DV), 0, a.v, 'rgba(110,168,255,.7)', 1, 8);
      const cel = rob(m.T, u0, v0, u0 + DU, v0 + DV), A = plosc(cel), dA = DU * DV;
      P.lik(rob(vE, u0, v0, u0 + DU, v0 + DV, 1), 'rgba(255,197,48,.45)', B.rum); P.lik(cel, 'rgba(255,197,48,.45)', B.rum);
      for (const f of [vE, m.T]) { P.krivulja((t) => f(u0 + t * DU, v0), 0, 1, B.rde, 3.5, 8); P.krivulja((t) => f(u0, v0 + t * DV), 0, 1, B.zel, 3.5, 8); }
      P.napis('E:', ex, ey + 2 * PI * s, B.siv, 14, 'left', 0, -6); P.napis(m.u + ' →', ex, ey + 2 * PI * s, B.rde, 13, 'left', 22, -6); P.napis(m.v + ' ↑', ex, ey + 2 * PI * s, B.zel, 13, 'left', 58, -6); P.napis('D = T(E)', 2.4, ey + 2 * PI * s, B.siv, 14, 'right', 0, -6);
            P.puscica(-2.95, 0, -2.45, 0, B.siv, 2); P.napis('T', -2.7, 0, B.siv, 13, 'center', 0, -8); P.risiVlecljive();
      vsota = 0; for (let p = 0; p < nu; p++) for (let q = 0; q < NV; q++) vsota += Math.abs(m.J(p * DU + DU / 2)) * dA;
      razm = Math.abs(A) / dA; const Dp = m.D(a.v), dvojno = Math.abs(vsota - Dp) > 0.01;
      iz.pisi(`T: ${m.zapis}\nJ = ∂(x,y)/∂(${m.u},${m.v}) = <b>${m.Jz}</b>\nΔ${m.u}Δ${m.v} = ${L.dec(dA)} → slika ${L.dec(A)}${A < 0 ? ' <s>(obrnjena)</s>' : ''}\nrazmerje <b>${L.dec(razm)}</b>, |J| v sredini <b>${L.dec(Math.abs(m.J(um)))}</b>\nΣ|J|Δ${m.u}Δ${m.v} = <u>${L.dec(vsota)}</u>, ploščina D = ${dvojno ? '<s>' + L.dec(Dp) + '</s>' : L.dec(Dp)}`);
    });
  },
};
