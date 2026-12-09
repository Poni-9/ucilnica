// Enotska hitrost v naravni parametrizaciji: r̃′(s) = ṙ(t)·dt/ds = ṙ/|ṙ|. Točko vlečeš po krivulji, rdeča ṙ se spreminja, rumena r̃′ ima vedno dolžino 1.
export default {
  naslov: 'Normaliziraj hitrost',
  navodilo: 'Točko vleci po krivulji. Rdeča puščica je ṙ(t), rumena je r̃′(s) = ṙ · dt/ds. Krožec okoli točke ima polmer 1: rumena konica je vedno na njem.',
  montiraj(host, L) {
    const B = L.B, N = 1500, M = 1, K = [
      { ime: 'elipsa', a: 0, b: 2 * Math.PI, r: (t) => [2.6 * Math.cos(t), 1.4 * Math.sin(t)], d: (t) => [-2.6 * Math.sin(t), 1.4 * Math.cos(t)], t0: 0.5 },
      { ime: '(3t, 4t)', a: -0.88, b: -0.1, r: (t) => [3 * t, 4 * t], d: () => [3, 4], t0: -0.6 },
      { ime: 'cikloida', a: 0, b: 2 * Math.PI, r: (t) => [t - Math.sin(t) - Math.PI, -Math.cos(t)], d: (t) => [1 - Math.cos(t), Math.sin(t)], t0: 2 },
    ];
    for (const c of K) { c.tab = [0]; const h = (c.b - c.a) / N; for (let i = 1; i <= N; i++) c.tab.push(c.tab[i - 1] + (Math.hypot(...c.d(c.a + (i - 1) * h)) + Math.hypot(...c.d(c.a + i * h))) / 2 * h); c.l = c.tab[N];
      c.s = (t) => { const x = L.cl((t - c.a) / h, 0, N), i = Math.min(N - 1, Math.floor(x)); return c.tab[i] + (c.tab[i + 1] - c.tab[i]) * (x - i); };
      c.t = (s) => { s = L.cl(s, 0, c.l); let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c.tab[m] <= s) lo = m; else hi = m; } return c.a + (lo + (s - c.tab[lo]) / (c.tab[hi] - c.tab[lo] || 1)) * h; }; }
    let izb = 0, t = K[0].t0, hit = 1, premik = 0, zadnji = null;
    const g = L.gumbi(K.map((c) => c.ime), (i) => { izb = i; t = K[i].t0; premik = 0; zadnji = null; }), P = L.platno({ visina: 320, x: [-4, 4] }), iz = L.izpis();
    const T = P.vlecljiva({ x: 0, y: 0, r: 10, omeji: (p) => { const c = K[izb]; let naj = 1e9; for (let i = 0; i <= 400; i++) { const u = c.a + (c.b - c.a) * i / 400, q = c.r(u), dd = Math.hypot(q[0] - p.x, q[1] - p.y); if (dd < naj) { naj = dd; t = u; } } } });
    const mir = (f) => { let od = 0; return () => { if (!f()) { od = 0; return false; } od = od || performance.now(); return performance.now() - od > 600; }; }; // pogoj mora držati 0,6 s, da se naloga ne opravi kar mimogrede med vlečenjem
    L.naloge([
      { b: 'Na elipsi poišči mesto, kjer je |ṙ| največja (nad 2,5). Rumena r̃′ je tudi tam dolga 1.', ok: mir(() => izb === 0 && hit > 2.5) },
      { b: 'Na elipsi poišči točko, kjer je dt/ds = 0,5, torej |ṙ| = 2 (dovolj je med 1,9 in 2,1).', ok: mir(() => izb === 0 && Math.abs(hit - 2) < 0.1) },
      { b: 'Na premici (3t, 4t) pelji točko gor in dol: r̃′ = (0,6; 0,8) povsod, norma √(0,36 + 0,64) = 1.', ok: () => izb === 1 && premik > 1.5 },
      { b: 'Past: na cikloidi pelji točko v ost na robu. Tam gre |ṙ| proti 0 in deljenje odpove: krivulja tam ni regularna.', ok: () => izb === 2 && hit < 0.15 },
    ]);
    P.naRisanje(() => {
      const c = K[izb], r = c.r(t), d = c.d(t); hit = Math.hypot(...d); T.x = r[0]; T.y = r[1]; if (izb === 1) { if (zadnji !== null) premik += Math.abs(t - zadnji) * 5; zadnji = t; }
      P.pocisti(); P.mreza(1); P.krivulja(c.r, c.a, c.b, B.mod, 2.5);
      P.krog(r[0], r[1], M, 'rgba(255,197,48,.6)', 1.5); P.puscica(r[0], r[1], r[0] + M * d[0], r[1] + M * d[1], B.rde, 5);
      const reg = hit > 0.02, e = reg ? [d[0] / hit, d[1] / hit] : null; if (e) P.puscica(r[0], r[1], r[0] + M * e[0], r[1] + M * e[1], B.rum, 3); P.risiVlecljive();
      const s = c.s(t), D = 0.05, s1 = Math.max(0, s - D), s2 = Math.min(c.l, s + D), q1 = c.r(c.t(s1)), q2 = c.r(c.t(s2)), num = Math.hypot(q2[0] - q1[0], q2[1] - q1[1]) / (s2 - s1);
      iz.pisi(`t = ${L.dec(t)}   <s>ṙ(t) = (${L.dec(d[0])}; ${L.dec(d[1])})</s><br>s(t) = ${L.dec(s)}   ds/dt = |ṙ| = ${L.dec(hit)}<br>` + (reg
        ? `dt/ds = 1/|ṙ| = ${L.dec(1 / hit)}<br><b>r̃′(s) = ṙ · dt/ds = (${L.dec(e[0])}; ${L.dec(e[1])})</b><br><b>|r̃′| = √(${L.dec(e[0] * e[0])} + ${L.dec(e[1] * e[1])}) = ${L.dec(Math.hypot(...e))}</b><br><i>numerično |Δr̃|/Δs = ${L.dec(num)}</i>`
        : `<s>|ṙ| = 0: dt/ds = 1/0 ne obstaja, tangente ni</s>`));
    });
  },
};
