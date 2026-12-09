// Limita in zveznost kompleksne funkcije v z₀ = 0. Levo ravnina z (točka z na poti pod kotom φ, δ-krog), desno ravnina w = f(z) (slika δ-kroga, ε-okolica).
// w₀ je vrednost, ki se ji f bliža po izbrani poti (številsko pri |z| = 1e−6). Pri z̄/z je odvisna od poti: limita ne obstaja.
export default {
  naslov: 'Pripelji z do točke po različnih poteh',
  navodilo: 'Levo primi rumeno točko z in jo po poti (smer φ) pripelji do z₀ = 0; desno gledaš f(z). Modre pike so slika celega δ-kroga, zeleni krog je ε-okolica vrednosti w₀.',
  montiraj(host, L) {
    const B = L.B, OX = 3.3, RP = 1.55, c = (a, b) => `${L.dec(a)} ${b < -0.005 ? '−' : '+'} ${L.dec(Math.abs(b))}i`;
    const F = [
      { ime: 'z̄/z', f: (x, y) => { const r = x * x + y * y; return [(x * x - y * y) / r, -2 * x * y / r]; }, f0: null },
      { ime: 'z²', f: (x, y) => [x * x - y * y, 2 * x * y], f0: [0, 0] },
      { ime: 'z̄, a f(0) = 1', f: (x, y) => [x, -y], f0: [1, 0] },
    ];
    const poti = F.map(() => []), gm = L.gumbi(F.map((p) => p.ime)), P = L.platno({ visina: 200, x: [-1.6, 4.9] });
    const dfi = L.drsnik({ oznaka: 'φ', min: 0, max: 345, korak: 15, vrednost: 30, enota: '°', mest: 0 }), de = L.drsnik({ oznaka: 'ε', min: 0.1, max: 2, korak: 0.05, vrednost: 0.5 }), dd = L.drsnik({ oznaka: 'δ', min: 0.1, max: 1.4, korak: 0.05, vrednost: 1 }), iz = L.izpis();
    const T = P.vlecljiva({ x: 1, y: 0.5, r: 12, rr: 1.1, omeji: (p) => { const a = dfi.v * Math.PI / 180; p.rr = L.cl(p.x * Math.cos(a) + p.y * Math.sin(a), 0.02, 1.4); } });
    let najv = 0;
    const okno = (cx, f) => { const g = P.c; g.save(); g.beginPath(); g.rect(P.sx(cx - RP), 0, (2 * RP) * (P.sx(1) - P.sx(0)), P.H); g.clip(); f(); g.restore(); };
    L.naloge([
      { b: 'Pri z̄/z pripelji z do izhodišča po realni osi (φ = 0°): f → 1.', ok: () => poti[0].some((q) => Math.hypot(q.w[0] - 1, q.w[1]) < 0.1) },
      { b: 'Zdaj še po imaginarni osi (φ = 90°): f → −1. Dve poti, dve vrednosti: limita ne obstaja.', ok: () => poti[0].some((q) => Math.hypot(q.w[0] + 1, q.w[1]) < 0.1) },
      { b: 'Pri z² nastavi ε = 0,5 in poišči čim večji δ, pri katerem slika celega δ-kroga pade v ε-okolico (δ &lt; √ε ≈ 0,71).', ok: () => gm.izbran === 1 && Math.abs(de.v - 0.5) < 0.03 && dd.v >= 0.5 && najv < de.v },
      { b: 'Past: pri »z̄, a f(0) = 1« pripelji z do 0 po dveh različnih poteh. Limita je obakrat 0, vendar f(0) = 1: funkcija v 0 ni zvezna.', ok: () => poti[2].length >= 2 },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], a = dfi.v * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), eps = de.v, del = dd.v; T.x = T.rr * ca; T.y = T.rr * sa;
      const w = p.f(T.x, T.y), w0 = p.f(1e-6 * ca, 1e-6 * sa).map((x) => Math.round(x * 1e4) / 1e4);
      if (T.premik && T.rr <= 0.12 && !poti[gm.izbran].some((q) => q.fi === dfi.v)) poti[gm.izbran].push({ fi: dfi.v, w: w0 });
      P.pocisti(); const slika = []; najv = 0;
      for (let i = 0; i < 36; i++) for (let j = 1; j <= 6; j++) { const r = del * (j - 0.02) / 6, t = i / 36 * 2 * Math.PI + j, q = p.f(r * Math.cos(t), r * Math.sin(t)); slika.push(q); najv = Math.max(najv, Math.hypot(q[0] - w0[0], q[1] - w0[1])); }
      okno(0, () => { P.crta([[-RP, 0], [RP, 0]], 'rgba(160,185,230,.4)', 1); P.crta([[0, -2], [0, 2]], 'rgba(160,185,230,.4)', 1); P.krog(0, 0, del, B.mod, 1.5, 'rgba(110,168,255,.13)'); P.crta([[0, 0], [1.5 * ca, 1.5 * sa]], B.siv, 1.5, [5, 5]); P.tocka(0, 0, B.bela, 4); P.napis('z₀', 0, 0, B.bela, 12, 'right', -6, 15); P.napis('δ', del * 0.71, -del * 0.71, B.mod, 13, 'left', 3, 10); P.risiVlecljive(); });
      okno(OX, () => { P.crta([[OX - RP, 0], [OX + RP, 0]], 'rgba(160,185,230,.4)', 1); P.crta([[OX, -2], [OX, 2]], 'rgba(160,185,230,.4)', 1); P.krog(OX + w0[0], w0[1], eps, B.zel, 1.5, 'rgba(62,207,142,.1)');
        for (const q of slika) P.tocka(OX + q[0], q[1], 'rgba(110,168,255,.7)', 1.8); for (const q of poti[gm.izbran]) P.tocka(OX + q.w[0], q.w[1], B.bela, 4);
        if (p.f0) { P.tocka(OX + p.f0[0], p.f0[1], B.rde, 5); P.napis('f(0)', OX + p.f0[0], p.f0[1], B.rde, 12, 'center', 0, -9); } P.tocka(OX + w0[0], w0[1], B.zel, 4); P.tocka(OX + w[0], w[1], B.rum, 7); });
      P.crta([[RP + 0.1, -3], [RP + 0.1, 3]], B.crta, 1.5); P.napis('ravnina z', -RP, P.yMax, B.siv, 12, 'left', 6, 16); P.napis('ravnina w = f(z)', OX - RP, P.yMax, B.siv, 12, 'left', 6, 16);
      const znane = poti[gm.izbran].slice(-3).map((q) => `${q.fi}° → ${c(...q.w)}`).join(';  '), raz = new Set(poti[gm.izbran].map((q) => q.w.join())).size;
      iz.pisi(`f(z) = ${p.ime}   z₀ = 0<br>z = ${c(T.x, T.y)}<br><b>f(z) = ${c(...w)}</b><br><u>po tej poti f → w₀ = ${c(...w0)}</u><br>v δ-krogu: max |f − w₀| = ${L.dec(najv)} ${najv < eps ? '<u>&lt; ε ✓</u>' : '<s>≥ ε ✗</s>'}<br>` +
        (znane ? `poti: ${znane}<br>` : '') + (raz > 1 ? '<s>različne poti dajo različne vrednosti: limita ne obstaja</s>' : p.f0 && poti[gm.izbran].length ? (Math.hypot(p.f0[0] - w0[0], p.f0[1] - w0[1]) < 1e-3 ? '<u>lim f = 0 = f(0): zvezna v 0</u>' : '<s>lim f = 0 ≠ f(0) = 1: ni zvezna v 0</s>') : '<i>pripelji z do z₀ (|z| ≤ 0,12), da se pot zabeleži</i>'));
    });
  },
};
