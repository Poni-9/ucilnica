// Povezava izrekov: ∮ f dz po štirikotni zanki = cirkulacija + i·pretok polja F = (u, −v) (f = u + iv).
// Re: ∮ F·dr = ∬ rot F dA (Green/Stokes), Im: ∮ F·n ds = ∬ div F dA (Gauss v ravnini). Za analitično f sta rot in div 0 (Cauchy–Riemann) → Cauchyjev izrek;
// vse, kar ostane, nosijo singularnosti → Cauchyjeva formula in izrek o residuih. Vse številke so numerični integrali po narisani zanki in po njeni notranjosti.
export default {
  naslov: 'Ena zanka, vsi izreki',
  navodilo: 'Vleci oglišča zanke. Puščice so polje F = (u, −v), ki pripada f = u + iv. Integral po robu primerjaj z vsoto rotorja in divergence po notranjosti: kdaj je vse 0 in kdaj vse nosi ena sama točka?',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI;
    const mn = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], dl = (a, b) => { const n = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; };
    const kz = (z) => `${L.dec(z[0])} ${z[1] < 0 && L.dec(z[1]) !== '0,00' ? '−' : '+'} ${L.dec(Math.abs(z[1]))}i`;
    const ex = (z) => { const r = Math.exp(z[0]); return [r * Math.cos(z[1]), r * Math.sin(z[1])]; };
    const F = [
      { ime: 'z²', f: (z) => mn(z, z), pol: null },
      { ime: 'z̄', f: (z) => [z[0], -z[1]], pol: null },
      { ime: '1/z', f: (z) => dl([1, 0], z), pol: [0, 0], res: [1, 0], izr: 'residuum: 2πi·a₋₁, a₋₁ = 1' },
      { ime: 'e^z/(z−1)', f: (z) => dl(ex(z), [z[0] - 1, z[1]]), pol: [1, 0], res: ex([1, 0]), izr: 'CIF: 2πi·g(1), g = e^z, g(1) = e' },
    ];
    const g = L.gumbi(F.map((e) => e.ime), () => { T.forEach((t) => (t.premik = false)); }), P = L.platno({ visina: 300, x: [-3, 3] });
    L.gumb('Obrni smer zanke', () => { const a = [T[1].x, T[1].y]; T[1].x = T[3].x; T[1].y = T[3].y; T[3].x = a[0]; T[3].y = a[1]; obrnjena = true; }); const iz = L.izpis();
    const T = [[-2.4, -1.3], [-0.7, -1.5], [-0.6, 1.1], [-2.3, 1.3]].map(([x, y]) => P.vlecljiva({ x, y, r: 9 }));
    let I = [0, 0], plo = 0, noter = false, slabo = false, obrnjena = false; const vid = { n: false, obr: false };
    const prem = () => T.some((t) => t.premik);
    L.naloge([
      { b: 'z²: premikaj oglišča. rot F = div F = 0 povsod, zato je ∮ f dz = 0 za vsako zanko (Cauchyjev izrek).', ok: () => g.izbran === 0 && prem() && !slabo && Math.hypot(I[0], I[1]) < 0.01 },
      { b: 'z̄ ni analitična: div F = 2 povsod. Naredi zanko s ploščino okoli 4 (med 3,7 in 4,3), integral je 2i·ploščina ≈ 8i (Green).', ok: () => g.izbran === 1 && !slabo && Math.abs(Math.abs(plo) - 4) < 0.3 },
      { b: '1/z: zajemi pol v 0. Polje je izvir v eni točki in integral skoči na 2πi. Nato obrni smer zanke: predznak se zamenja.', ok: () => vid.n && vid.obr },
      { b: 'e^z/(z−1): zajemi točko z = 1. Cauchyjeva formula da 2πi·e = 17,08i, vrednost funkcije e^z v notranji točki.', ok: () => g.izbran === 3 && noter && !slabo && plo > 0 && Math.abs(I[1] - 2 * PI * Math.E) < 0.05 },
    ]);
    const simpson = (Fn, n) => { let s = [0, 0]; for (let k = 0; k <= n; k++) { const w = k === 0 || k === n ? 1 : k % 2 ? 4 : 2, v = Fn(k / n); s = [s[0] + w * v[0], s[1] + w * v[1]]; } return [s[0] / n / 3, s[1] / n / 3]; };
    const sekata = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
    let kljuc = '', rd = [0, 0];
    P.naRisanje(() => {
      const e = F[g.izbran], V = T.map((t) => [t.x, t.y]), rob = V.map((a, i) => [a, V[(i + 1) % 4]]); P.pocisti(); P.mreza(1);
      plo = V.reduce((s, a, i) => s + (a[0] * V[(i + 1) % 4][1] - V[(i + 1) % 4][0] * a[1]) / 2, 0);
      const krizanje = sekata(V[0], V[1], V[2], V[3]) || sekata(V[1], V[2], V[3], V[0]), vZanki = (p) => { let c = false; for (const [a, b] of rob) if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + (p[1] - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c; return c; };
      noter = !!e.pol && vZanki(e.pol);
      const naRobu = !!e.pol && rob.some(([a, b]) => { const u = [b[0] - a[0], b[1] - a[1]], n2 = u[0] * u[0] + u[1] * u[1] || 1, s = L.cl(((e.pol[0] - a[0]) * u[0] + (e.pol[1] - a[1]) * u[1]) / n2), h = [a[0] + s * u[0], a[1] + s * u[1]]; return Math.hypot(e.pol[0] - h[0], e.pol[1] - h[1]) < 0.07; });
      slabo = krizanje || naRobu || Math.abs(plo) < 0.05;
      // integral po robu: vsota štirih daljic, z(t) = a + t(b − a), dz = (b − a) dt
      I = [0, 0]; for (const [a, b] of rob) { const dz = [b[0] - a[0], b[1] - a[1]], s = simpson((t) => mn(e.f([a[0] + t * dz[0], a[1] + t * dz[1]]), dz), 400); I = [I[0] + s[0], I[1] + s[1]]; }
      // ∬ rot F in ∬ div F po notranjosti (vrstice po y, Simpson po x), F = (u, −v); izračuna se le ob spremembi
      const k = g.izbran + '|' + V.join(';'); if (k !== kljuc) { kljuc = k; rd = [0, 0]; if (!slabo && !noter) { const h = 1e-4, y0 = Math.min(...V.map((v) => v[1])), y1 = Math.max(...V.map((v) => v[1])), ny = 160, dy = (y1 - y0) / ny;
        for (let j = 0; j < ny; j++) { const y = y0 + (j + 0.5) * dy, xs = []; for (const [a, b] of rob) if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); xs.sort((p, q) => p - q);
          for (let i = 0; i + 1 < xs.length; i += 2) { const s = simpson((t) => { const x = xs[i] + t * (xs[i + 1] - xs[i]), px = e.f([x + h, y]), mx = e.f([x - h, y]), py = e.f([x, y + h]), my = e.f([x, y - h]); return [(-(px[1] - mx[1]) - (py[0] - my[0])) / (2 * h), ((px[0] - mx[0]) - (py[1] - my[1])) / (2 * h)]; }, 12); rd = [rd[0] + s[0] * (xs[i + 1] - xs[i]) * dy, rd[1] + s[1] * (xs[i + 1] - xs[i]) * dy]; } }
        rd = [rd[0] * Math.sign(plo), rd[1] * Math.sign(plo)]; } }
      if (g.izbran === 2 && noter && !slabo && prem()) { if (plo > 0 && Math.abs(I[1] - 2 * PI) < 0.05) vid.n = true; if (vid.n && obrnjena && plo < 0 && Math.abs(I[1] + 2 * PI) < 0.05) vid.obr = true; }
      // polje F = (u, −v), puščice enake dolžine
      for (let x = -2.6; x <= 2.61; x += 0.65) for (let y = -2.6; y <= 2.61; y += 0.65) { const w = e.f([x + 1e-6, y + 1e-6]), n = Math.hypot(w[0], w[1]); if (n > 1e-6 && Number.isFinite(n)) P.puscica(x - 0.2 * w[0] / n, y + 0.2 * w[1] / n, x + 0.2 * w[0] / n, y - 0.2 * w[1] / n, 'rgba(110,168,255,.5)', 1.6); }
      P.lik(V, g.izbran === 1 ? 'rgba(62,207,142,.22)' : 'rgba(255,197,48,.10)'); P.crta([...V, V[0]], slabo ? B.rde : B.rum, 2.5);
      for (const [a, b] of rob) { const s = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; P.puscica(s[0] - 0.08 * (b[0] - a[0]) / d, s[1] - 0.08 * (b[1] - a[1]) / d, s[0] + 0.1 * (b[0] - a[0]) / d, s[1] + 0.1 * (b[1] - a[1]) / d, slabo ? B.rde : B.rum, 3.5); }
      if (e.pol) { const b = noter ? B.zel : B.rde; P.crta([[e.pol[0] - 0.1, e.pol[1] - 0.1], [e.pol[0] + 0.1, e.pol[1] + 0.1]], b, 3); P.crta([[e.pol[0] - 0.1, e.pol[1] + 0.1], [e.pol[0] + 0.1, e.pol[1] - 0.1]], b, 3); P.napis('pol', e.pol[0], e.pol[1], b, 12, 'left', 8, 18); }
      P.risiVlecljive();
      const sg = plo > 0 ? '' : '−', glava = `f = ${e.ime}, smer ${plo > 0 ? '+' : '<s>−</s>'}, plošč. ${L.dec(Math.abs(plo))}\n`;
      if (slabo) iz.pisi(glava + `<s>${krizanje ? 'zanka seka samo sebe' : naRobu ? 'pol je na robu: izreki ne veljajo' : 'zanka je prazna'}</s>`);
      else if (noter) iz.pisi(glava + `∮ f dz po robu = <b>${kz(I)}</b>\nrot F = div F = 0 razen v polu:\nGreen ne velja, vse nosi pol\n${e.izr}\n${sg}2πi·${L.dec(Math.hypot(e.res[0], e.res[1]))} = <u>${kz(mn([0, 2 * PI * Math.sign(plo)], e.res))}</u>`);
      else iz.pisi(glava + `∮ f dz po robu = <b>${kz(I)}</b>\nRe: cirkulacija F, Im: pretok F\n∬ rot F dA = <i>${L.dec(rd[0])}</i>  (Green, Stokes)\n∬ div F dA = <i>${L.dec(rd[1])}</i>  (Gauss)\n${g.izbran === 1 ? `<s>z̄ ni analitična</s> (CR ne velja):\n${sg}2i·ploščina = <u>${kz([0, 2 * plo])}</u>` : '<u>analitična v zanki: Cauchy, ∮ = 0</u>'}`);
    });
  },
};
