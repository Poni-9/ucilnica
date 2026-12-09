// Ločna dolžina kot limita poligonskih črt: delilne točke T_k vlečeš po krivulji, dodajaš in odvzemaš; S_n = vsota tetiv → ℓ, ko gre max δ_k → 0.
export default {
  naslov: 'Napni tetive po krivulji',
  navodilo: 'Rumene delilne točke vleci po krivulji, z gumbi jih dodajaj ali odvzemaj. Rumena lomljena črta so tetive: njihova vsota Sₙ se približuje dolžini loka ℓ. Rdeča je tetiva z največjim δₖ.',
  montiraj(host, L) {
    const B = L.B, K = [
      { ime: 'val (t, 1,2 sin 1,5t)', a: -2.7, b: 2.7, r: (t) => [t, 1.2 * Math.sin(1.5 * t)], k: 1, o: [0, 0] },
      { ime: 'premica (3t, 4t)', a: 0, b: 2, r: (t) => [3 * t, 4 * t], k: 0.5, o: [-1.5, -2] },
    ];
    for (const c of K) { let s = 0, p = c.r(c.a); for (let i = 1; i <= 4000; i++) { const q = c.r(c.a + (c.b - c.a) * i / 4000); s += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } c.l = s; }
    let izb = 0, n = 1, Sn = 0, md = 9; const NAJ = 11, premik = [false, false];
    const g = L.gumbi(K.map((c) => c.ime), (i) => { izb = i; enakomerno(); }), P = L.platno({ visina: 320, x: [-3, 3] });
    const X = (c, t) => { const q = c.r(t); return [c.o[0] + c.k * q[0], c.o[1] + c.k * q[1]]; };
    const toc = Array.from({ length: NAJ }, () => P.vlecljiva({ x: 99, y: 99, t: 0, r: 10, omeji: (p) => { const c = K[izb]; let naj = 1e9; for (let i = 1; i < 300; i++) { const w = c.a + (c.b - c.a) * i / 300, q = X(c, w), dd = Math.hypot(q[0] - p.x, q[1] - p.y); if (dd < naj) { naj = dd; p.t = w; } } premik[izb] = true; } }));
    const enakomerno = () => { const c = K[izb]; for (let i = 0; i < n; i++) toc[i].t = c.a + (c.b - c.a) * (i + 1) / (n + 1); };
    const delitev = () => { const c = K[izb]; return [c.a, ...toc.slice(0, n).map((p) => p.t).sort((x, y) => x - y), c.b]; };
    L.gumb('+ točka', () => { if (n >= NAJ) return; const d = delitev(); let j = 1; for (let i = 2; i < d.length; i++) if (d[i] - d[i - 1] > d[j] - d[j - 1]) j = i; toc[n].t = (d[j] + d[j - 1]) / 2; n++; });
    L.gumb('− točka', () => { if (n > 0) n--; }); L.gumb('enakomerno', enakomerno); const iz = L.izpis(); enakomerno();
    L.naloge([
      { b: 'Primi delilno točko in jo premakni po valu. Sₙ se spremeni, a nikoli ne preseže ℓ.', ok: () => izb === 0 && premik[0] },
      { b: 'Na valu dodajaj točke (in jih enakomerno razporedi), dokler Sₙ ne doseže 98 % dolžine ℓ.', ok: () => izb === 0 && Sn / K[0].l >= 0.98 },
      { b: 'Past: imej vsaj 5 tetiv, a Sₙ pod 80 % ℓ (točke stlači na kup). Veliko točk ni dovolj, proti 0 mora iti največja širina δₖ.', ok: () => izb === 0 && n >= 4 && Sn / K[0].l < 0.8 },
      { b: 'Izberi premico (3t, 4t) in premikaj točke: vsaka tetiva je 5·δₖ, vsota je 10 pri vsaki delitvi.', ok: () => izb === 1 && n >= 2 && premik[1] && Math.abs(Sn - 10) < 0.01 },
    ]);
    P.naRisanje(() => {
      const c = K[izb]; toc.forEach((p, i) => { if (i < n) [p.x, p.y] = X(c, p.t); else p.x = p.y = 99; });
      const d = delitev(); Sn = 0; md = 0; let jm = 1; for (let i = 1; i < d.length; i++) { const p = c.r(d[i - 1]), q = c.r(d[i]); Sn += Math.hypot(q[0] - p[0], q[1] - p[1]); if (d[i] - d[i - 1] > md) { md = d[i] - d[i - 1]; jm = i; } }
      P.pocisti(); P.mreza(1); P.krivulja((t) => X(c, t), c.a, c.b, B.mod, 3); P.crta(d.map((t) => X(c, t)), B.rum, 2); P.crta([X(c, d[jm - 1]), X(c, d[jm])], B.rde, 2.5);
      for (const t of [c.a, c.b]) { const q = X(c, t); P.tocka(q[0], q[1], B.bela, 6); } const q0 = X(c, c.a), q1 = X(c, c.b); P.napis('T₀', q0[0], q0[1], B.bela, 12, 'left', 0, 20); P.napis('Tₙ', q1[0], q1[1], B.bela, 12, 'right', 0, -12);
      P.risiVlecljive(); const W = P.W, H = P.H, cc = P.c, del = Sn / c.l; cc.fillStyle = 'rgba(147,161,184,.25)'; cc.fillRect(10, H - 16, W - 20, 8); cc.fillStyle = B.rum; cc.fillRect(10, H - 16, (W - 20) * Math.min(1, del), 8);
      iz.pisi(`tetiv: n = ${d.length - 1}   <s>max δₖ = ${L.dec(md)}</s><br><b>Sₙ = Σ|T_k − T_k₋₁| = ${L.dec(Sn)}</b><br><i>ℓ = ∫|ṙ|dt = ${L.dec(c.l)}</i>   manjka ${L.dec(c.l - Sn)}<br>Sₙ/ℓ = ${L.dec(100 * del, 1)} %` + (izb ? `   (5 · Σδₖ = ${L.dec(5 * (c.b - c.a))})` : ''));
    });
  },
};
