// Rotor: v tok položiš vodno kolo in gledaš, ali se vrti. Kotna hitrost kolesa = ½ (rot V)_z.
export default {
  naslov: 'Vrzi kolo v tok',
  navodilo: 'Kolo primi in ga premikaj po polju. Vrti se s polovico rotorja v tisti točki. Zamenjaj polje z gumbi.',
  montiraj(host, L) {
    const B = L.B, POLJA = [
      { ime: '(−y, x)', v: (x, y) => [-y, x], rot: () => 2, div: () => 0, opis: 'togi vrtinec' },
      { ime: '(x, y)', v: (x, y) => [x, y], rot: () => 0, div: () => 2, opis: 'izvir = grad(½(x²+y²))' },
      { ime: '(y, 0)', v: (x, y) => [y, 0], rot: () => -1, div: () => 0, opis: 'strižni tok: teče naravnost' },
      { ime: '(2x, −2y)', v: (x, y) => [2 * x, -2 * y], rot: () => 0, div: () => 0, opis: 'grad(x² − y²)' },
    ];
    const g = L.gumbi(POLJA.map((p) => p.ime), () => { obiskano = []; }), P = L.platno({ visina: 330, x: [-3, 3] }), iz = L.izpis();
    const kolo = P.vlecljiva({ x: 1.2, y: 0.8, r: 14, barva: B.rum }); let kot = 0, zadnji = 0, obiskano = [], videna = new Set();
    const delci = Array.from({ length: 70 }, (_, i) => ({ x: ((i * 37) % 60) / 10 - 3, y: ((i * 53) % 60) / 10 - 3, st: (i * 17) % 100 }));
    L.naloge([
      { b: 'V polju (−y, x) postavi kolo na tri različna mesta. Rotor je povsod 2.', ok: () => g.izbran === 0 && obiskano.length >= 3 },
      { b: 'Poišči polje, kjer voda teče naravnost, kolo pa se vseeno vrti.', ok: () => g.izbran === 2 && kolo.premik },
      { b: 'Preizkusi obe polji, ki sta gradient neke funkcije. Kolo miruje povsod: rot(grad f) = 0.', ok: () => videna.has(1) && videna.has(3) },
    ]);
    P.naRisanje((t) => {
      const dt = Math.min(0.05, t - zadnji); zadnji = t; const p = POLJA[g.izbran]; P.pocisti(); P.mreza(1);
      for (let x = -2.5; x <= 2.5; x += 1) for (let y = -2.5; y <= 2.5; y += 1) { const [a, b] = p.v(x, y), m = Math.hypot(a, b) || 1, d = Math.min(0.8, m * 0.25); P.puscica(x - a / m * d / 2, y - b / m * d / 2, x + a / m * d / 2, y + b / m * d / 2, 'rgba(110,168,255,.55)', 2); }
      for (const q of delci) { const [a, b] = p.v(q.x, q.y); q.x += a * dt * 0.45; q.y += b * dt * 0.45; q.st += dt * 30; if (Math.abs(q.x) > 3 || Math.abs(q.y) > 3 || q.st > 160 || Math.hypot(a, b) < 0.02) { q.x = Math.random() * 6 - 3; q.y = Math.random() * 6 - 3; q.st = 0; } P.tocka(q.x, q.y, 'rgba(255,255,255,.55)', 2.2); }
      const r = p.rot(kolo.x, kolo.y); kot += 0.5 * r * dt * 2.2; if (kolo.premik) videna.add(g.izbran);
      if (g.izbran === 0 && kolo.premik && !obiskano.some(([a, b]) => Math.hypot(a - kolo.x, b - kolo.y) < 0.9)) obiskano.push([kolo.x, kolo.y]);
      P.risiVlecljive(); for (let i = 0; i < 4; i++) { const f = kot + i * Math.PI / 2; P.crta([[kolo.x, kolo.y], [kolo.x + 0.55 * Math.cos(f), kolo.y + 0.55 * Math.sin(f)]], i ? B.bela : B.rde, 4); }
      const [a, b] = p.v(kolo.x, kolo.y);
      iz.pisi(`V = ${p.ime} · ${p.opis}<br>v točki (${L.dec(kolo.x, 1)}; ${L.dec(kolo.y, 1)}): V = (${L.dec(a, 1)}; ${L.dec(b, 1)})<br><b>(rot V)_z = Q_x − P_y = ${L.dec(r, 0)}</b>   kolo: ω = ${L.dec(r / 2, 1)}<br><i>div V = ${L.dec(p.div(), 0)}</i>`);
    });
  },
};
