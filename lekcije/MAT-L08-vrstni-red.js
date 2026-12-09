// Zamenjava vrstnega reda: isto območje D prerežeš navpično (dy dx) in vodoravno (dx dy) skozi isto točko; meje notranjega integrala se preberejo z roba. f = x kot na kartici (∫₀¹∫₀^x x dy dx = 1/3).
export default {
  naslov: 'Prereži območje navpično in vodoravno',
  navodilo: 'Rumeno točko vleci po območju D. Modra rezina (x fiksen) pokaže meje za dy, zelena (y fiksen) meje za dx. Spodaj primerjaj oba dvakratna integrala in napačnega, kjer zamenjaš samo dx in dy.',
  montiraj(host, L) {
    const B = L.B, kv = Math.sqrt, f = (x) => x, simp = (g, a, b, n = 80) => { if (b - a < 1e-9) return 0; let s = g(a) + g(b); for (let i = 1; i < n; i++) s += g(a + (b - a) * i / n) * (i % 2 ? 4 : 2); return s * (b - a) / n / 3; };
    const OB = [
      { ime: 'trikotnik', g: () => 0, h: (x) => x, gs: '0', hs: 'x', p: (y) => y, q: () => 1, ps: () => 'y', qs: () => '1', rez: [0, 1], zac: [0.7, 0.25] },
      { ime: 'med x² in x', g: (x) => x * x, h: (x) => x, gs: 'x²', hs: 'x', p: (y) => y, q: (y) => kv(y), ps: () => 'y', qs: () => '√y', rez: [0, 1], zac: [0.6, 0.5] },
      { ime: 'klin', g: (x) => x / 2, h: (x) => 1 - x / 2, gs: 'x/2', hs: '1−x/2', p: () => 0, q: (y) => Math.min(2 * y, 2 - 2 * y), ps: () => '0', qs: (y) => (y < 0.5 ? '2y' : '2−2y'), rez: [0, 0.5, 1], zac: [0.45, 0.35] },
    ];
    // prvotni red, zamenjani red (po kosih) in »naivna« zamenjava samih diferencialov s starimi mejami
    const I = OB.map((o) => ({ dydx: simp((x) => simp((y) => f(x, y), o.g(x), o.h(x)), 0, 1), dxdy: o.rez.slice(1).reduce((v, b, i) => v + simp((y) => simp((x) => f(x, y), o.p(y), o.q(y)), o.rez[i], b), 0), naiv: simp((y) => simp((x) => f(x, y), o.g(y), o.h(y)), 0, 1) }));
    const go = L.gumbi(OB.map((o) => o.ime), (i) => { T.x = OB[i].zac[0]; T.y = OB[i].zac[1]; T.premik = false; yMin = 9; yMax = -9; }), P = L.platno({ visina: 300, x: [-0.3, 1.3], sredinaY: 0.5 }), iz = L.izpis();
    const T = P.vlecljiva({ x: 0.7, y: 0.25, r: 12, omeji: (t) => { const o = OB[go.izbran]; t.x = L.cl(t.x, 0.03, 1); t.y = L.cl(t.y, o.g(t.x), o.h(t.x)); } }); let yMin = 9, yMax = -9, videna = new Set();
    L.naloge([
      { b: 'Trikotnik (kartica): postavi točko na y = 0,5. Zelena rezina teče od x = y = 0,5 do x = 1, torej nove notranje meje y ≤ x ≤ 1.', ok: () => go.izbran === 0 && T.premik && Math.abs(T.y - 0.5) < 0.03 },
      { b: 'Med x² in x: poišči višino, kjer je desni rob zelene rezine pri x = 0,5. Desni rob je q(y) = √y, ker je spodnja krivulja y = x².', ok: () => go.izbran === 1 && T.premik && Math.abs(kv(T.y) - 0.5) < 0.03 },
      { b: 'Past: v klinu pelji točko od spodaj čez y = 0,5 navzgor. Desni rob zamenja formulo (2y → 2−2y), zato v redu dx dy potrebuješ dva integrala.', ok: () => go.izbran === 2 && yMin < 0.35 && yMax > 0.65 },
      { b: 'Oglej si vsa tri območja: oba vrstna reda dasta isto število, rdeči zapis s starimi mejami pa drugo.', ok: () => videna.size === 3 },
    ]);
    P.naRisanje(() => {
      const o = OB[go.izbran], r = I[go.izbran], x = T.x, y = T.y; T.omeji(T); P.pocisti(); P.mreza(0.5, false);
      if (T.premik) { yMin = Math.min(yMin, y); yMax = Math.max(yMax, y); videna.add(go.izbran); }
      P.crta([[-0.1, 0], [1.2, 0]], B.siv, 1.5); P.crta([[0, -0.1], [0, 1.12]], B.siv, 1.5); P.napis('x', 1.2, 0, B.siv, 12, 'left', 3, 4); P.napis('y', 0, 1.12, B.siv, 12, 'left', 6, 8); P.napis('1', 1, 0, B.siv, 11, 'center', 0, 16); P.napis('1', 0, 1, B.siv, 11, 'right', -6, 4);
      const zg = [], sp = []; for (let i = 0; i <= 60; i++) { zg.push([i / 60, o.h(i / 60)]); sp.push([i / 60, o.g(i / 60)]); } P.lik([...sp, ...zg.reverse()], 'rgba(147,161,184,.2)', B.siv);
      const g = o.g(x), h = o.h(x), p = o.p(y), q = o.q(y), w = 0.016;
      P.lik([[x - w, g], [x + w, g], [x + w, h], [x - w, h]], 'rgba(110,168,255,.8)'); P.lik([[p, y - w], [q, y - w], [q, y + w], [p, y + w]], 'rgba(62,207,142,.8)');
      P.crta([[x, 0], [x, g]], B.mod, 1, [3, 3]); P.crta([[0, y], [p, y]], B.zel, 1, [3, 3]); P.tocka(x, g, B.mod, 4.5); P.tocka(x, h, B.mod, 4.5); P.tocka(p, y, B.zel, 4.5); P.tocka(q, y, B.zel, 4.5);
      P.napis(`y = ${o.hs}`, 0.5, o.h(0.5), B.siv, 12, 'left', 6, -6); if (o.gs !== '0') P.napis(`y = ${o.gs}`, 0.7, o.g(0.7), B.siv, 12, 'left', 8, 14); P.risiVlecljive();
      const st = (t, v) => (/[xy]/.test(t) ? `${t} = ${L.dec(v)}` : t), z = (t) => (/^([0-9xy]|[xy]²|√y)$/.test(t) ? t : `(${t})`), ps = o.ps(y), qs = o.qs(y), dva = o.rez.length > 2, vy = (t) => t.replace(/x/g, 'y');
      const novi = dva ? `∫₀^½∫_${z(o.ps(0.2))}^${z(o.qs(0.2))} + ∫_½^1∫_${z(o.ps(0.8))}^${z(o.qs(0.8))}` : `∫₀¹∫_${z(ps)}^${z(qs)}`;
      iz.pisi(`<i>x = ${L.dec(x)}: y od ${st(o.gs, g)} do ${st(o.hs, h)}</i>\n<u>y = ${L.dec(y)}: x od ${st(ps, p)} do ${st(qs, q)}</u>\n<i>∫₀¹∫_${z(o.gs)}^${z(o.hs)} x dy dx = ${L.dec(r.dydx, 3)}</i>\n<u>${novi} x dx dy = ${L.dec(r.dxdy, 3)}</u>\n<s>samo dx ↔ dy: ∫₀¹∫_${z(vy(o.gs))}^${z(vy(o.hs))} x dx dy = ${L.dec(r.naiv, 3)}</s>`);
    });
  },
};
