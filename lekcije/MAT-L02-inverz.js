// Naravni parameter: na grafu s(t) primeš vrednost s in odčitaš t(s) (inverz), zgoraj se točka postavi na r̃(s) = r(t(s)).
export default {
  naslov: 'Odčitaj t iz prepotovane poti',
  navodilo: 'Na spodnjem grafu primi rumeno točko na osi s in jo vleci gor in dol. Graf s(t) bereš v obratni smeri: od s vodoravno do krivulje in navzdol do t(s). Zgoraj se točka postavi na r(t(s)).',
  montiraj(host, L) {
    const B = L.B, N = 2000, K = [
      { ime: '(3t, 4t)', T: 2, r: (t) => [3 * t, 4 * t], d: () => [3, 4], sF: (t) => 5 * t, k: 0.36, o: [-1.1, -1.45] },
      { ime: '(2t, t²)', T: 2, r: (t) => [2 * t, t * t], d: (t) => [2, 2 * t], sF: (t) => t * Math.sqrt(1 + t * t) + Math.asinh(t), k: 0.7, o: [-1.4, -1.4] },
    ];
    for (const c of K) { c.tab = [0]; for (let i = 1; i <= N; i++) { const a = Math.hypot(...c.d((i - 1) * c.T / N)), b = Math.hypot(...c.d(i * c.T / N)); c.tab.push(c.tab[i - 1] + (a + b) / 2 * c.T / N); } c.l = c.tab[N];
      c.s = (t) => { const x = L.cl(t / c.T, 0, 1) * N, i = Math.min(N - 1, Math.floor(x)); return c.tab[i] + (c.tab[i + 1] - c.tab[i]) * (x - i); };
      c.t = (s) => { let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c.tab[m] <= s) lo = m; else hi = m; } return (lo + (s - c.tab[lo]) / (c.tab[hi] - c.tab[lo] || 1)) * c.T / N; }; }
    const g = L.gumbi(K.map((c) => c.ime)), P = L.platno({ visina: 190, x: [-3, 3] }), G = L.platno({ visina: 200, x: [-0.6, 3.3], sredinaY: 0.72 }), iz = L.izpis();
    const YM = 1.6, roc = G.vlecljiva({ x: 0, y: 0.5, r: 12, omeji: (p) => { p.x = 0; p.y = L.cl(p.y, 0, YM); } });
    let s = 0, t = 0, hit = 0;
    const mir = (f) => { let od = 0; return () => { if (!f()) { od = 0; return false; } od = od || performance.now(); return performance.now() - od > 600; }; }; // pogoj mora držati 0,6 s, da se naloga ne opravi kar mimogrede med vlečenjem
    L.naloge([
      { b: 'Na premici (3t, 4t) nastavi s = 5. Tu je t(s) = s/5 = 1 in točka (3; 4).', ok: mir(() => g.izbran === 0 && Math.abs(s - 5) < 0.2) },
      { b: 'Na paraboli (2t, t²) nastavi s na polovico dolžine. t(s) ni polovica intervala: t ni ločna dolžina.', ok: mir(() => g.izbran === 1 && Math.abs(s / K[1].l - 0.5) < 0.03) },
      { b: 'Na paraboli poišči s, pri katerem je t(s) = 1.', ok: mir(() => g.izbran === 1 && Math.abs(t - 1) < 0.04) },
      { b: 'Na paraboli poišči točko s hitrostjo |ṙ| = 3. Tam je dt/ds = 1/3: inverz se odvaja z obratno vrednostjo.', ok: mir(() => g.izbran === 1 && Math.abs(hit - 3) < 0.1) },
    ]);
    const kam = (c, t) => { const [x, y] = c.r(t); return [c.o[0] + c.k * x, c.o[1] + c.k * y]; };
    P.naRisanje(() => {
      const c = K[g.izbran]; s = roc.y / YM * c.l; t = c.t(s); hit = Math.hypot(...c.d(t)); const r = c.r(t), p = kam(c, t);
      P.pocisti(); P.krivulja((u) => kam(c, u), 0, c.T, B.mod, 2.5); P.krivulja((u) => kam(c, u), 0, Math.max(t, 1e-6), B.rum, 5);
      for (let i = 0; i <= 8; i++) { const q = kam(c, c.t(i * c.l / 8)); P.krog(q[0], q[1], 0.09, B.rum, 2); }
      for (let i = 0; i <= 8; i++) { const q = kam(c, i * c.T / 8); P.tocka(q[0], q[1], B.bela, 3); }
      P.tocka(p[0], p[1], B.rum, 8); P.napis('r̃(s) = r(t(s))', p[0], p[1], B.rum, 12, p[0] > 0.6 ? 'right' : 'left', p[0] > 0.6 ? -12 : 12, 4);
      P.napis('● enaki koraki t', -3, P.yMax, B.bela, 11, 'left', 8, 18); P.napis('○ enaki koraki s', -3, P.yMax, B.rum, 11, 'left', 8, 34);
    });
    G.naRisanje(() => {
      const c = K[g.izbran], X = (u) => u / c.T * 3, Y = (v) => v / c.l * YM; G.pocisti();
      G.crta([[0, 0], [3.15, 0]], B.siv, 1.5); G.crta([[0, 0], [0, 1.72]], B.siv, 1.5); G.napis('t', 3.15, 0, B.siv, 12, 'left', 4, 4); G.napis('s', 0, 1.72, B.siv, 12, 'center', 0, -4);
      G.krivulja((u) => [X(u), Y(c.s(u))], 0, c.T, B.mod, 3); G.napis('s(t) = ∫|ṙ|du', X(c.T), YM, B.mod, 12, 'right', -10, 2);
      G.crta([[0, YM], [3, YM]], 'rgba(147,161,184,.5)', 1, [3, 5]); G.napis('ℓ = ' + L.dec(c.l), 0, YM, B.siv, 11, 'left', 16, -4); G.napis(L.dec(c.T, 0), 3, 0, B.siv, 11, 'center', 0, 15); G.napis('0', 0, 0, B.siv, 11, 'right', -6, 15);
      if (X(t) > 0.12) G.puscica(0, roc.y, X(t), roc.y, B.rum, 2.5); if (roc.y > 0.1) G.puscica(X(t), roc.y, X(t), 0, B.zel, 2.5);
      G.napis('t(s) = ' + L.dec(t), X(t), 0, B.zel, 12, X(t) > 2 ? 'right' : 'center', 0, 15); G.risiVlecljive(); G.napis('s', 0, roc.y, B.rum, 12, 'right', -18, 4);
    });
    const zanka = setInterval(() => { const c = K[g.izbran], r = c.r(t);
      iz.pisi(`<b>s = ${L.dec(s)}</b> od ℓ = ${L.dec(c.l)}<br><u>t(s) = ${L.dec(t)}</u>` + (g.izbran === 0 ? `   (s/5 = ${L.dec(s / 5)})` : '') + `<br>r̃(s) = r(t(s)) = (${L.dec(r[0])}; ${L.dec(r[1])})<br>ds/dt = |ṙ| = ${L.dec(hit)}   dt/ds = ${L.dec(1 / hit)}<br><i>preverba: s(t) po formuli = ${L.dec(c.sF(t))}</i>`); }, 60);
    return () => clearInterval(zanka);
  },
};
