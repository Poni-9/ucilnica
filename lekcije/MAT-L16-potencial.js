// Potencial: plastnice f in polje V = ∇f, lomljena pot A → B z dvema vlečljivima kolenoma. ∫V·dr = f(B) − f(A) ne glede na pot; pri nepotencialnem polju ne.
export default {
  naslov: 'Hodi po polju od A do B',
  navodilo: 'Zelena A in rdeča B sta krajišči, beli točki lomita pot. Vleči smeš vse štiri. Opazuj integral ∫V·dr: pri potencialnem polju ga določata samo A in B, pot je vseeno.',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI, POLJA = [
      { ime: '(2x, 2y)', V: (x, y) => [2 * x, 2 * y], f: (x, y) => x * x + y * y, fz: 'x² + y²', niv: [0.5, 1.5, 3, 5, 7.5, 10.5] },
      { ime: '(y, x)', V: (x, y) => [y, x], f: (x, y) => x * y, fz: 'xy', niv: [-6, -4, -2, -0.7, 0.7, 2, 4, 6] },
      { ime: '(−y, x)', V: (x, y) => [-y, x] },
      { ime: '(−y, x)/r²', V: (x, y) => { const r = x * x + y * y || 1e-9; return [-y / r, x / r]; }, luknja: true },
    ];
    const g = L.gumbi(POLJA.map((p) => p.ime)), P = L.platno({ visina: 330, x: [-3, 3] }), iz = L.izpis();
    const A = P.vlecljiva({ x: -2, y: -1, r: 12, barva: B.zel }), C1 = P.vlecljiva({ x: -1.2, y: 1.6, r: 9, barva: B.bela }), C2 = P.vlecljiva({ x: 0.6, y: -1.6, r: 9, barva: B.bela }), Bt = P.vlecljiva({ x: 1.5, y: 1.5, r: 12, barva: B.rde });
    // ∫V·dr po daljici p → q: Simpson (za polinomska polja točen); pri polju z luknjo točno: sprememba polarnega kota
    const daljica = (p, V, a, b) => { if (p.luknja) return Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]); const n = 64, dx = b[0] - a[0], dy = b[1] - a[1]; let s = 0;
      for (let i = 0; i <= n; i++) { const t = i / n, [u, v] = V(a[0] + dx * t, a[1] + dy * t); s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * (u * dx + v * dy); } return s / (3 * n); };
    let ref = null, I = 0, df = 9;
    L.naloge([
      { b: 'V = (2x, 2y): A in B pusti pri miru, beli koleni pa premakni daleč stran. Integral se ne spremeni in je enak f(B) − f(A).', ok: () => g.izbran === 0 && ref && ref.pot > 2 && ref.hi - ref.lo < 0.01 },
      { b: 'V = (2x, 2y): postavi A in B na isto plastnico (enako daleč od izhodišča, a narazen). Integral je 0.', ok: () => g.izbran === 0 && (A.premik || Bt.premik) && Math.abs(df) < 0.2 && Math.hypot(A.x - Bt.x, A.y - Bt.y) > 1.5 },
      { b: 'Protiprimer: poišči polje z rot V ≠ 0. A in B pusti, premikaj koleni, da se integral spremeni vsaj za 2.', ok: () => g.izbran === 2 && ref && ref.hi - ref.lo > 2 },
      { b: 'Past: (−y, x)/r² ima rot V = 0, a območje ima luknjo. A in B pusti, koleno pa premikaj, da pot zdrsne čez luknjo na drugo stran: integral skoči za 2π.', ok: () => g.izbran === 3 && ref && ref.hi - ref.lo > 6 },
    ]);
    P.naRisanje(() => {
      const p = POLJA[g.izbran], c = P.c, h = 0.25, pot = [A, C1, C2, Bt].map((t) => [t.x, t.y]); P.pocisti(); P.mreza(1);
      if (p.f) { c.strokeStyle = 'rgba(62,207,142,.55)'; c.lineWidth = 1.3; c.beginPath();        // plastnice f (korakajoči kvadrati)
        for (let x = -3; x < 3; x += h) for (let y = Math.floor(P.yMin / h) * h; y < P.yMax; y += h) { const w = [p.f(x, y), p.f(x + h, y), p.f(x + h, y + h), p.f(x, y + h)], k = [[x, y], [x + h, y], [x + h, y + h], [x, y + h]];
          for (const n of p.niv) { const t = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if ((w[i] < n) !== (w[j] < n)) { const s = (n - w[i]) / (w[j] - w[i]); t.push([k[i][0] + (k[j][0] - k[i][0]) * s, k[i][1] + (k[j][1] - k[i][1]) * s]); } } if (t.length >= 2) { c.moveTo(P.sx(t[0][0]), P.sy(t[0][1])); c.lineTo(P.sx(t[1][0]), P.sy(t[1][1])); } } } c.stroke(); }
      if (p.luknja) { for (let i = 0; i < 12; i++) P.crta([[0, 0], [5 * Math.cos(i * PI / 6), 5 * Math.sin(i * PI / 6)]], 'rgba(62,207,142,.3)', 1); P.krog(0, 0, 0.13, B.rde, 2.5, B.ozadje); }
      for (let x = -2.5; x <= 2.5; x += 1) for (let y = -2.5; y <= 2.5; y += 1) { const [a, b] = p.V(x, y), m = Math.hypot(a, b) || 1, d = Math.min(0.75, 0.2 + m * 0.12); P.puscica(x - a / m * d / 2, y - b / m * d / 2, x + a / m * d / 2, y + b / m * d / 2, 'rgba(110,168,255,.5)', 2); }
      I = 0; for (let i = 0; i < 3; i++) { I += daljica(p, p.V, pot[i], pot[i + 1]); P.crta([pot[i], pot[i + 1]], B.rum, 3); P.puscica(pot[i][0], pot[i][1], (pot[i][0] + pot[i + 1][0]) / 2, (pot[i][1] + pot[i + 1][1]) / 2, B.rum, 3); }
      P.risiVlecljive(); P.napis('A', A.x, A.y, B.zel, 15, 'left', 14, -12); P.napis('B', Bt.x, Bt.y, B.rde, 15, 'left', 14, -12);
      const kljuc = [g.izbran, A.x, A.y, Bt.x, Bt.y].join(); if (!ref || ref.k !== kljuc) ref = { k: kljuc, lo: I, hi: I, c: [C1.x, C1.y, C2.x, C2.y], pot: 0 };
      ref.lo = Math.min(ref.lo, I); ref.hi = Math.max(ref.hi, I); ref.pot = Math.max(ref.pot, Math.hypot(C1.x - ref.c[0], C1.y - ref.c[1]) + Math.hypot(C2.x - ref.c[2], C2.y - ref.c[3]));
      const razpon = `isti A, B, druge poti: ${L.dec(ref.lo)} … ${L.dec(ref.hi)}`;
      if (p.f) { const fa = p.f(A.x, A.y), fb = p.f(Bt.x, Bt.y); df = fb - fa;
        iz.pisi(`V = ${p.ime} = ∇f,  f = ${p.fz} + C\n∫V·dr po poti A→B = <b>${L.dec(I)}</b>\nf(B) − f(A) = ${L.dec(fb)} − ${L.dec(fa)} = <u>${L.dec(df)}</u>\nrot V = Q_x − P_y = 0\n${razpon}`);
      } else if (p.luknja) iz.pisi(`V = (−y, x)/r²,  rot V = 0 za r ≠ 0\n∫V·dr = Δkot = <b>${L.dec(I)}</b> (${L.dec(I * 180 / PI, 0)}°)\n<s>luknja v 0: ni enostavno povezano</s>\n${razpon}`);
      else iz.pisi(`V = (−y, x),  rot V = Q_x − P_y = <s>2 ≠ 0</s>\n∫V·dr po poti A→B = <b>${L.dec(I)}</b>\n<s>potenciala ni: odvisno od poti</s>\n${razpon}`);
    });
  },
};
