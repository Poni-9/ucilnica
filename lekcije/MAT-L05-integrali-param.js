// Integral s parametrom: y držiš pri miru, integriraš po x; ploščina pod rezino je F(y). Ocena |F(y) − F(y₀)| ≤ (b − a)·max|f(x,y) − f(x,y₀)| in primer, kjer zveznost odpove.
export default {
  naslov: 'Nastavi y in izmeri ploščino',
  navodilo: 'Drsnik y spreminja krivuljo x ↦ f(x, y) na levi; njena ploščina je točka na grafu F(y) na desni. Z y₀ postaviš primerjalno krivuljo (črtkano).',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI, simp = (f, a, b, n = 200) => { let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + (b - a) * i / n) * (i % 2 ? 4 : 2); return s * (b - a) / n / 3; };
    const FU = [
      { ime: 'f = xy', f: (x, y) => x * y, kf: 0.9, kF: 0.9, n: 40, toc: (y) => `y/2 = ${L.dec(y / 2)}` },
      { ime: 'f = cos(πxy)', f: (x, y) => Math.cos(PI * x * y), kf: 0.9, kF: 0.9, n: 80, toc: (y) => `sin(πy)/(πy) = ${L.dec(y ? Math.sin(PI * y) / (PI * y) : 1)}` },
      { ime: 'f = y/(x²+y²)', f: (x, y) => (y ? y / (x * x + y * y) : 0), kf: 0.2, kF: 0.6, n: 4000, toc: (y) => `arctan(1/y) = ${L.dec(y ? Math.atan(1 / y) : 0)}`, past: true },
    ];
    const g = L.gumbi(FU.map((p) => p.ime)), P = L.platno({ visina: 272, x: [-0.2, 2.6] });
    const dy = L.drsnik({ oznaka: 'y', min: -1, max: 1, korak: 0.01, vrednost: 0.6 }), d0 = L.drsnik({ oznaka: 'y₀', min: -1, max: 1, korak: 0.01, vrednost: 0.2 }), iz = L.izpis();
    const F = (p, y) => simp((x) => p.f(x, y), 0, 1, p.n), grafi = FU.map((p) => { const t = []; for (let i = -100; i <= 100; i++) if (!(p.past && i === 0)) t.push([i / 100, F(p, i / 100)]); return t; });
    const dvojni = FU.map((p) => (p.past ? null : [simp((y) => F(p, y), 0, 1, 40), simp((x) => simp((y) => p.f(x, y), 0, 1, p.n), 0, 1, 40)]));
    const XR = (y) => 2.0 + 0.5 * y; let ocena = 9, razl = 0;
    L.naloge([
      { b: 'Pri f = xy nastavi y tako, da je ploščina F(y) = 0,25. Integriral si po x, y je ostal kot številka: F(y) = y/2.', ok: () => g.izbran === 0 && Math.abs(F(FU[0], dy.v) - 0.25) < 0.012 },
      { b: 'Pri f = cos(πxy) približaj y k y₀ (ne čisto nanj), da pade ocena (b − a)·max pod 0,1. Razlika ploščin je še manjša: F je zvezna.', ok: () => g.izbran === 1 && Math.abs(dy.v - d0.v) > 0.005 && ocena < 0.1 },
      { b: 'Past: izberi f = y/(x²+y²), ki v (0, 0) ni zvezna. Nastavi y₀ = 0 in y med 0,01 in 0,1: razlika ostane okoli 1,5, F v y = 0 skoči.', ok: () => g.izbran === 2 && Math.abs(d0.v) < 0.005 && dy.v > 0.005 && dy.v <= 0.1 && razl > 1.4 },
    ]);
    P.naRisanje(() => {
      const p = FU[g.izbran], y = dy.v, y0 = d0.v, c = P.c, cl = (v) => L.cl(v, -1.02, 1.02), fa = (x) => cl(p.kf * p.f(x, y)), fb = (x) => cl(p.kf * p.f(x, y0)); P.pocisti();
      // levo: rezina x ↦ f(x, y)
      const N = 200, zg = [], sp = []; for (let i = 0; i <= N; i++) { const x = i / N; zg.push([x, fa(x)]); sp.push([x, fb(x)]); }
      P.lik([...zg, ...sp.slice().reverse()], 'rgba(255,197,48,.28)'); P.lik([[0, 0], ...zg, [1, 0]], 'rgba(110,168,255,.3)');
      P.crta([[-0.08, 0], [1.1, 0]], B.siv, 1.5); P.crta([[0, -1.05], [0, 1.05]], B.siv, 1.5); P.crta([[1, -1.05], [1, 1.05]], B.crta, 1.5, [4, 4]);
      P.crta(sp, B.siv, 2, [5, 5]); P.crta(zg, B.mod, 3);
      P.napis('x ↦ f(x, y)', 0, 1.05, B.mod, 13, 'left', 4, -4); P.napis('0', 0, 0, B.siv, 11, 'right', -4, 14); P.napis('1', 1, 0, B.siv, 11, 'left', 3, 14); P.napis(L.dec(0.9 / p.kf, 1), 0, 0.9, B.siv, 11, 'right', -4, 4);
      // desno: F(y)
      P.crta([[1.45, 0], [2.55, 0]], B.siv, 1.5); P.crta([[2, -1.05], [2, 1.05]], B.siv, 1.5); const G = grafi[g.izbran].map(([a, b]) => [XR(a), p.kF * b]);
      if (p.past) { P.crta(G.slice(0, 100), B.bela, 2.5); P.crta(G.slice(100), B.bela, 2.5); P.tocka(XR(0), 0, B.rde, 4); } else P.crta(G, B.bela, 2.5);
      const Fy = F(p, y), F0 = F(p, y0); P.crta([[XR(y), 0], [XR(y), p.kF * Fy]], B.rum, 1.5, [3, 3]); P.tocka(XR(y0), p.kF * F0, B.siv, 5); P.tocka(XR(y), p.kF * Fy, B.rum, 7);
      P.napis('F(y)', 2, 1.05, B.bela, 13, 'left', 5, -4); P.napis('−1', 1.5, 0, B.siv, 11, 'center', 0, 14); P.napis('1', 2.5, 0, B.siv, 11, 'center', 0, 14); P.napis(L.dec(0.9 / p.kF, 1), 2, 0.9, B.siv, 11, 'right', -4, 4);
      c.strokeStyle = B.siv; c.lineWidth = 1; for (const [a, b] of [[0, 0.9], [2, 0.9], [1.5, 0], [2.5, 0]]) { c.beginPath(); c.arc(P.sx(a), P.sy(b), 2, 0, 7); c.stroke(); }
      let mx = 0; for (let i = 0; i <= 400; i++) mx = Math.max(mx, Math.abs(p.f(i / 400, y) - p.f(i / 400, y0))); ocena = mx; razl = Math.abs(Fy - F0);
      const dv = dvojni[g.izbran];
      iz.pisi(`<i>F(y) = ∫₀¹ f(x; ${L.dec(y)}) dx = </i><b>${L.dec(Fy)}</b>\nna roko: ${p.toc(y)}\n|F(y) − F(y₀)| = <b>${L.dec(razl)}</b> ≤ (b−a)·max|f(x,y) − f(x,y₀)| = ${mx > 99 ? '<s>zelo veliko</s>' : L.dec(mx)}\n${dv ? `<u>∫₀¹F(y)dy = ${L.dec(dv[0], 3)} = ∫₀¹G(x)dx = ${L.dec(dv[1], 3)}</u>` : '<s>f ni zvezna na pravokotniku: izrek o zveznosti F ne velja</s>'}`);
    });
  },
};
