// Mirovanje: če krivulja na podintervalu stoji, je s(t) tam konstanten in t(s) ni enoličen. Ničelna hitrost v eni sami točki ((t², t³) v t = 0) pa injektivnosti ne pokvari.
export default {
  naslov: 'Ustavi točko in glej s(t)',
  navodilo: 'Z drsnikom t pelji točko po krivulji (zgoraj) in glej graf s(t) (spodaj). Rdeče so označeni vsi t, ki imajo isto prepotovano pot s. Primerjaj postanek na intervalu z ostjo (t², t³).',
  montiraj(host, L) {
    const B = L.B, N = 3000, pi = Math.PI, u = (t) => (t <= 1 ? 1 - (1 - t) ** 2 : t <= 2 ? 1 : 1 + (t - 2) ** 2), du = (t) => (t <= 1 ? 2 * (1 - t) : t <= 2 ? 0 : 2 * (t - 2));
    const K = [
      { ime: 'postanek na [1, 2]', a: 0, b: 3, t0: 0.4, k: 1, o: [0, 0], r: (t) => [-2.2 * Math.cos(pi * u(t) / 2), 1.5 * Math.sin(pi * u(t) / 2)], d: (t) => [2.2 * pi / 2 * Math.sin(pi * u(t) / 2) * du(t), 1.5 * pi / 2 * Math.cos(pi * u(t) / 2) * du(t)] },
      { ime: '(t², t³): ost v t = 0', a: -1, b: 1, t0: -0.7, k: 1.3, o: [-0.65, 0.6], r: (t) => [t * t, t ** 3], d: (t) => [2 * t, 3 * t * t], lF: 2 * (13 * Math.sqrt(13) - 8) / 27 },
    ];
    for (const c of K) { c.tab = [0]; const h = (c.b - c.a) / N; for (let i = 1; i <= N; i++) c.tab.push(c.tab[i - 1] + (Math.hypot(...c.d(c.a + (i - 1) * h)) + Math.hypot(...c.d(c.a + i * h))) / 2 * h); c.l = c.tab[N]; c.s = (t) => c.tab[Math.round((t - c.a) / h)]; }
    let izb = 0, t = 0.4; const vid = { a: 0, b: 0, c: 0, d: 0 };
    const g = L.gumbi(K.map((c) => c.ime), (i) => { izb = i; const c = K[i], inp = st.el.querySelector('input'); inp.min = c.a; inp.max = c.b; st.nastavi(c.t0); });
    const P = L.platno({ visina: 180, x: [-3, 3], sredinaY: 0.6 }), G = L.platno({ visina: 190, x: [-0.6, 3.3], sredinaY: 0.68 });
    const st = L.drsnik({ oznaka: 't', min: 0, max: 3, korak: 0.01, vrednost: 0.4 }), iz = L.izpis();
    L.naloge([
      { b: 'Pri postanku pelji t od 1,2 do 1,8: točka stoji, s se ne spremeni. Vsi ti t imajo isti s, zato t(s) ni enoličen.', ok: () => vid.a && vid.b },
      { b: 'Pri postanku pelji t do konca (t = 3): dolžina ℓ vseeno obstaja, mirovanje prispeva 0.', ok: () => izb === 0 && t > 2.97 },
      { b: 'Izberi (t², t³) in nastavi t = 0: hitrost je 0 le v eni točki, s(t) še vedno strogo narašča in inverz obstaja.', ok: () => izb === 1 && Math.abs(t) < 0.025 },
      { b: 'Pri (t², t³) poglej rumeno enotsko tangento tik pred ostjo in tik za njo (t med 0,05 in 0,3 na vsaki strani): obrne se.', ok: () => vid.c && vid.d },
    ]);
    P.naRisanje(() => {
      const c = K[izb]; t = L.cl(st.v, c.a, c.b); const X = (q) => [c.o[0] + c.k * q[0], c.o[1] + c.k * q[1]], p = X(c.r(t)), d = c.d(t), hit = Math.hypot(...d), s = c.s(t), h = (c.b - c.a) / N;
      if (izb === 0) { if (Math.abs(t - 1.2) < 0.06) vid.a = 1; if (Math.abs(t - 1.8) < 0.06) vid.b = 1; } else { if (t < -0.05 && t > -0.3) vid.c = 1; if (t > 0.05 && t < 0.3) vid.d = 1; }
      let lo = 1e9, hi = -1e9; for (let i = 0; i <= N; i++) if (Math.abs(c.tab[i] - s) < 1e-5) { const w = c.a + i * h; lo = Math.min(lo, w); hi = Math.max(hi, w); } const plato = hi - lo > 0.1;
      P.pocisti(); P.mreza(1, false); P.krivulja((w) => X(c.r(w)), c.a, c.b, B.mod, 2.5); P.krivulja((w) => X(c.r(w)), c.a, Math.max(t, c.a + 1e-6), B.rum, 4.5);
      const q0 = X(c.r(c.a)); P.tocka(q0[0], q0[1], B.bela, 4); P.napis('začetek', q0[0], q0[1], B.siv, 11, 'left', 8, izb ? 4 : 14);
      const reg = hit > 1e-3; if (reg) { P.puscica(p[0], p[1], p[0] + 0.45 * c.k * d[0], p[1] + 0.45 * c.k * d[1], B.rde, 5); P.puscica(p[0], p[1], p[0] + 0.8 * d[0] / hit, p[1] + 0.8 * d[1] / hit, B.rum, 2.5); } else P.napis('ṙ = 0', p[0], p[1], B.rde, 13, 'left', 12, -10);
      P.tocka(p[0], p[1], plato ? B.rde : B.rum, 8);
      const GX = (w) => (w - c.a) / (c.b - c.a) * 3, GY = (v) => v / c.l * 1.5; G.pocisti();
      G.crta([[0, 0], [3.15, 0]], B.siv, 1.5); G.crta([[0, 0], [0, 1.62]], B.siv, 1.5); G.napis('t', 3.15, 0, B.siv, 12, 'left', 4, 4); G.napis('s', 0, 1.62, B.siv, 12, 'center', 0, -4);
      G.krivulja((w) => [GX(w), GY(c.s(w))], c.a, c.b, B.mod, 3, 300); G.crta([[0, GY(s)], [3, GY(s)]], 'rgba(255,197,48,.7)', 1.5, [5, 4]);
      G.napis(L.dec(c.a, 0), 0, 0, B.siv, 11, 'center', 0, 15); G.napis(L.dec(c.b, 0), 3, 0, B.siv, 11, 'center', 0, 15); G.napis('ℓ = ' + L.dec(c.l), 0, 1.5, B.siv, 11, 'left', 6, -4); G.napis('s(t) = ∫|ṙ|du', 3, 1.5, B.mod, 12, 'right', 0, -7);
      if (plato) { G.crta([[GX(lo), GY(s)], [GX(hi), GY(s)]], B.rde, 6); G.crta([[GX(lo), 0], [GX(hi), 0]], B.rde, 6); G.crta([[GX(lo), 0], [GX(lo), GY(s)]], B.rde, 1.2, [3, 4]); G.crta([[GX(hi), 0], [GX(hi), GY(s)]], B.rde, 1.2, [3, 4]); } else G.crta([[GX(t), 0], [GX(t), GY(s)]], B.zel, 1.5, [3, 4]);
      G.tocka(GX(t), GY(s), B.rum, 7);
      iz.pisi(`ṙ(t) = (${L.dec(d[0])}; ${L.dec(d[1])})   |ṙ| = ${L.dec(hit)}<br><b>s(t) = ${L.dec(s)}</b> od ℓ = ${L.dec(c.l)}` + '<br>'
        + (plato ? `<s>isti s imajo vsi t ∈ [${L.dec(lo)}; ${L.dec(hi)}]<br>s ni injektivna, t(s) ni enoličen</s>` : `<u>ta s ima en sam t: t(s) obstaja</u>`) + '<br>'
        + (reg ? `enotska tangenta ṙ/|ṙ| = (${L.dec(d[0] / hit)}; ${L.dec(d[1] / hit)})` : izb ? `<s>ṙ(0) = 0: ni tangente, ni dt/ds</s>` : `<s>ṙ = 0: ni tangente, z |ṙ| ne deliš</s>`) + (c.lF ? `<br><i>preverba: ℓ = 2(13√13 − 8)/27 = ${L.dec(c.lF)}</i>` : ''));
    });
  },
};
