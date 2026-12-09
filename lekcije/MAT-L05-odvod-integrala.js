// Odvod integrala s parametrom (Leibniz): F(y) = ∫_u(y)^v(y) x·y dx. Prirastek ploščine pri y → y + h razpade na rumeni del (∫ f_y dx · h), zeleni (zgornja meja) in rdeči (spodnja meja).
export default {
  naslov: 'Premakni y in razstavi prirastek ploščine',
  navodilo: 'Modra ploščina je F(y). Ko y povečaš za h, zraste za rumene stebričke (f_y·h), zeleni kos doda zgornja meja, rdečega odvzame spodnja. Izberi meje z gumbi.',
  montiraj(host, L) {
    const B = L.B, K = 0.6, f = (x, y) => x * y, fy = (x) => x, simp = (g, a, b, n = 60) => { let s = g(a) + g(b); for (let i = 1; i < n; i++) s += g(a + (b - a) * i / n) * (i % 2 ? 4 : 2); return s * (b - a) / n / 3; };
    const M = [
      { ime: 'x od 0 do 1', zap: '∫₀¹', u: () => 0, du: () => 0, v: () => 1, dv: () => 0, toc: () => 0.5, ts: '1/2' },
      { ime: '0 do y', zap: '∫₀^y', u: () => 0, du: () => 0, v: (y) => y, dv: () => 1, toc: (y) => 1.5 * y * y, ts: '3y²/2' },
      { ime: 'y/2 do y', zap: '∫_{y/2}^y', u: (y) => y / 2, du: () => 0.5, v: (y) => y, dv: () => 1, toc: (y) => 9 * y * y / 8, ts: '9y²/8' },
    ];
    const g = L.gumbi(M.map((m) => m.ime), null, 1), P = L.platno({ visina: 310, x: [-0.15, 1.85], sredinaY: 0.75 });
    const dy = L.drsnik({ oznaka: 'y', min: 0.2, max: 1.2, korak: 0.01, vrednost: 0.7 }), dh = L.drsnik({ oznaka: 'h', min: 0.01, max: 0.4, korak: 0.01, vrednost: 0.3 }), iz = L.izpis();
    const Fn = (m, y) => simp((x) => f(x, y), m.u(y), m.v(y)); let sp = 0, premik0 = false;
    L.naloge([
      { b: 'Stalni meji 0 in 1: premikaj y. Mejnih členov ni, F′(y) = ∫₀¹ f_y dx = 0,5 pri vsakem y.', ok: () => g.izbran === 0 && (premik0 = premik0 || Math.abs(dy.v - 0.7) > 0.2) },
      { b: 'Meji 0 in y (primer s kartice): nastavi y = 1. F′(1) = 1/2 + 1 = 3/2, drugi člen prispeva zgornja meja.', ok: () => g.izbran === 1 && Math.abs(dy.v - 1) < 0.025 },
      { b: 'Pri mejah 0 in y zmanjšaj h pod 0,05: diferenčni kvocient se ujame z Leibnizovo vsoto.', ok: () => g.izbran === 1 && dh.v <= 0.05 },
      { b: 'Past pri predznaku: izberi meji y/2 in y ter poišči y, kjer spodnja meja odvzame 0,16 (rdeči člen −f(u, y)·u′).', ok: () => g.izbran === 2 && Math.abs(sp - 0.16) < 0.02 },
    ]);
    const pod = (a, b, y) => { const t = [[a, 0]]; for (let i = 0; i <= 30; i++) { const x = a + (b - a) * i / 30; t.push([x, K * f(x, y)]); } t.push([b, 0]); return t; };
    P.naRisanje(() => {
      const m = M[g.izbran], y = dy.v, h = dh.v, u = m.u(y), v = m.v(y), u2 = m.u(y + h), v2 = m.v(y + h); P.pocisti();
      for (let k = 1; k <= 2; k++) { P.crta([[0, K * k], [1.8, K * k]], 'rgba(120,150,200,.13)', 1); P.napis(String(k), 0, K * k, B.siv, 11, 'right', -5, 4); }
      P.lik(pod(u, v, y), 'rgba(110,168,255,.35)');
      const med = [[u, K * f(u, y)], [v, K * f(v, y)], [v, K * f(v, y + h)], [u, K * f(u, y + h)]]; P.lik(med, 'rgba(255,197,48,.22)');
      for (let i = 0; i < 10; i++) { const a = u + (v - u) * i / 10, b = u + (v - u) * (i + 1) / 10, x = (a + b) / 2, d = K * f(x, y); P.lik([[a, d], [b, d], [b, d + K * fy(x, y) * h], [a, d + K * fy(x, y) * h]], 'rgba(255,197,48,.25)', B.rum); }
      if (v2 > v + 1e-9) P.lik(pod(v, v2, y + h), 'rgba(62,207,142,.45)', B.zel); if (u2 > u + 1e-9) { P.lik(pod(u, u2, y + h), 'rgba(255,107,107,.5)', B.rde); }
      P.crta([[-0.1, 0], [1.8, 0]], B.siv, 1.5); P.crta([[0, -0.05], [0, 1.65]], B.siv, 1.5);
      P.crta([[0, 0], [1.8, K * f(1.8, y + h)]], B.bela, 1.5, [5, 5]); P.crta([[0, 0], [1.8, K * f(1.8, y)]], B.mod, 2.5);
      P.napis('x', 1.8, 0, B.siv, 12, 'right', 0, 14); P.napis('1', 1, 0, B.siv, 11, 'center', 0, 14); P.crta([[1, -0.02], [1, 0.02]], B.siv, 1.5);
      P.napis('f(x, y) = x·y', 1.8, K * f(1.8, y), B.mod, 12, 'right', -2, 22); P.napis('f(x, y+h)', 1.8, K * f(1.8, y + h), B.bela, 12, 'right', -2, -6);
      if (m.v(1) !== m.v(2)) P.napis('v(y)', v, 0, B.zel, 12, 'center', 0, 28); if (m.u(1) !== m.u(2)) P.napis('u(y)', u, 0, B.rde, 12, 'center', 0, 28);
      const kv = (Fn(m, y + h) - Fn(m, y)) / h, I = simp((x) => fy(x, y), u, v), zg = f(v, y) * m.dv(y); sp = f(u, y) * m.du(y); const le = I + zg - sp;
      iz.pisi(`F(y) = ${m.zap} x·y dx = ${L.dec(Fn(m, y), 3)}\n(F(y+h) − F(y))/h = <b>${L.dec(kv, 3)}</b>\n<b>∫f_y dx = ${L.dec(I, 3)}</b>  <u>+f(v,y)·v′ = ${L.dec(zg, 3)}</u>\n<s>−f(u,y)·u′ = ${L.dec(sp, 3)}</s>  →  F′(y) = <b>${L.dec(le, 3)}</b>\nneposredno: F′ = ${m.ts} = ${L.dec(m.toc(y), 3)}`);
    });
  },
};
