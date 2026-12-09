// Prevedba dvojnega integrala na dvakratnega: trak pri fiksni zunanji spremenljivki da notranji integral A; spodaj se nabira ∫A. Trikotnik s kartice (0 ≤ y ≤ x ≤ 1) in »streha«, ki jo je treba pri navpičnih trakovih razdeliti.
export default {
  naslov: 'Potegni trak čez območje',
  navodilo: 'Rumeno točko vleci: trak drsi čez območje D (zgoraj). Njegov prispevek je notranji integral A, spodnji graf pa sešteva prispevke do traku. Z gumbi menjaš območje, smer trakov in f.',
  montiraj(host, L) {
    const B = L.B, Y0 = 1.22, KA = 0.45, simp = (g, a, b, n = 60) => { if (b - a < 1e-9) return 0; let s = g(a) + g(b); for (let i = 1; i < n; i++) s += g(a + (b - a) * i / n) * (i % 2 ? 4 : 2); return s * (b - a) / n / 3; };
    const OB = [
      { ime: 'trikotnik', ogl: [[0, 0], [1, 0], [1, 1]], nav: { a: 0, b: 1, lo: () => 0, hi: (x) => x, kosi: [[0, 1, '0', 'x']] }, vod: { a: 0, b: 1, lo: (y) => y, hi: () => 1, kosi: [[0, 1, 'y', '1']] } },
      { ime: 'streha', ogl: [[0, 0], [2, 0], [1, 1]], nav: { a: 0, b: 2, lo: () => 0, hi: (x) => Math.min(x, 2 - x), kosi: [[0, 1, '0', 'x'], [1, 2, '0', '2−x']] }, vod: { a: 0, b: 1, lo: (y) => y, hi: (y) => 2 - y, kosi: [[0, 1, 'y', '2−y']] } },
    ];
    const FU = [{ ime: 'f = 1', f: () => 1 }, { ime: 'f = x + y', f: (x, y) => x + y }];
    const go = L.gumbi(OB.map((o) => o.ime), () => ponastavi()), gs = L.gumbi(['navpični trakovi', 'vodoravni trakovi'], () => ponastavi()), gf = L.gumbi(FU.map((p) => p.ime));
    const P = L.platno({ visina: 340, x: [-0.3, 2.2], sredinaY: 1.07 }), iz = L.izpis(); let s = 0.3, sMin = 9, sMax = -9, vodPremik = false;
    const opis = () => OB[go.izbran][gs.izbran ? 'vod' : 'nav'];
    const T = P.vlecljiva({ x: 0.3, y: Y0, r: 12, omeji: (t) => { const d = opis(); if (gs.izbran) { t.x = -0.14; t.y = Y0 + L.cl(t.y - Y0, d.a, d.b); s = t.y - Y0; } else { t.y = Y0; t.x = L.cl(t.x, d.a, d.b); s = t.x; } } });
    function ponastavi() { const d = opis(); s = d.a + 0.3 * (d.b - d.a); if (gs.izbran) { T.x = -0.14; T.y = Y0 + s; } else { T.x = s; T.y = Y0; } sMin = 9; sMax = -9; T.premik = false; }
    const A = (d, f, z) => (gs.izbran ? simp((x) => f(x, z), d.lo(z), d.hi(z)) : simp((y) => f(z, y), d.lo(z), d.hi(z)));
    const nabrano = (d, f, z) => d.kosi.reduce((v, [a, b]) => v + simp((q) => A(d, f, q), a, Math.min(b, Math.max(a, z))), 0);
    L.naloge([
      { b: 'Trikotnik, navpični trakovi, f = 1: postavi trak na x = 0,5. Notranji integral teče od y = 0 do y = x, zato A(x) = x = 0,5.', ok: () => go.izbran === 0 && gs.izbran === 0 && gf.izbran === 0 && Math.abs(s - 0.5) < 0.04 },
      { b: 'Potegni trak do x = 1: nabrana vsota ∫₀¹ x dx = 1/2 je ploščina trikotnika.', ok: () => go.izbran === 0 && gs.izbran === 0 && gf.izbran === 0 && s > 0.97 },
      { b: 'Past: pri strehi z navpičnimi trakovi pelji trak čez x = 1. Zgornji rob zamenja formulo (x → 2 − x), zato sta potrebna dva integrala.', ok: () => go.izbran === 1 && gs.izbran === 0 && sMin < 0.8 && sMax > 1.2 },
      { b: 'Ista streha z vodoravnimi trakovi: premakni trak in preveri, da en sam par mej y ≤ x ≤ 2 − y opiše vse območje.', ok: () => go.izbran === 1 && gs.izbran === 1 && vodPremik },
    ]);
    P.naRisanje(() => {
      const o = OB[go.izbran], d = opis(), f = FU[gf.izbran].f, vod = gs.izbran === 1, zun = vod ? 'y' : 'x', notr = vod ? 'x' : 'y'; T.omeji(T); P.pocisti();
      if (T.premik) { sMin = Math.min(sMin, s); sMax = Math.max(sMax, s); if (vod && go.izbran === 1) vodPremik = true; }
      // zgoraj: območje in trak
      P.crta([[-0.08, Y0], [2.15, Y0]], B.siv, 1.5); P.crta([[0, Y0 - 0.04], [0, Y0 + 1.1]], B.siv, 1.5); P.lik(o.ogl.map(([a, b]) => [a, Y0 + b]), 'rgba(110,168,255,.25)', B.mod);
      for (const q of [1, 2]) { P.crta([[q, Y0 - 0.03], [q, Y0 + 0.03]], B.siv, 1.5); P.napis(String(q), q, Y0, B.siv, 11, 'center', 0, 16); } P.crta([[-0.03, Y0 + 1], [0.03, Y0 + 1]], B.siv, 1.5); P.napis('1', 0, Y0 + 1, B.siv, 11, 'right', -7, 4); P.napis('D', o.ogl[2][0] - 0.25, Y0 + 0.2, B.mod, 14, 'center', 0, 0); P.napis('x', 2.15, Y0, B.siv, 11, 'right', 0, 15); P.napis('y', 0, Y0 + 1.05, B.siv, 11, 'left', 6, 6);
      const lo = d.lo(s), hi = d.hi(s), w = 0.035, trak = vod ? [[lo, Y0 + s - w], [hi, Y0 + s - w], [hi, Y0 + s + w], [lo, Y0 + s + w]] : [[s - w, Y0 + lo], [s + w, Y0 + lo], [s + w, Y0 + hi], [s - w, Y0 + hi]]; P.lik(trak, 'rgba(255,197,48,.85)');
      if (vod) { P.tocka(lo, Y0 + s, B.bela, 4); P.tocka(hi, Y0 + s, B.bela, 4); P.crta([[-0.14, Y0 + s], [lo, Y0 + s]], B.rum, 1, [3, 3]); } else { P.tocka(s, Y0 + lo, B.bela, 4); P.tocka(s, Y0 + hi, B.bela, 4); }
      // spodaj: A(zunanja) in nabrana vsota
      P.crta([[-0.08, 0], [2.15, 0]], B.siv, 1.5); P.crta([[0, -0.04], [0, 1.0]], B.siv, 1.5); const g = [], pol = [[d.a, 0]]; for (let i = 0; i <= 120; i++) { const z = d.a + (d.b - d.a) * i / 120, v = KA * A(d, f, z); g.push([z, v]); if (z <= s) pol.push([z, v]); } pol.push([s, KA * A(d, f, s)], [s, 0]);
      P.lik(pol, 'rgba(255,197,48,.3)'); P.crta(g, B.bela, 2.5); const As = A(d, f, s); P.tocka(s, KA * As, B.rum, 6); if (!vod) P.crta([[s, KA * As], [s, Y0]], B.rum, 1, [3, 3]);
      for (const q of [1, 2]) { P.crta([[q, -0.03], [q, 0.03]], B.siv, 1.5); P.napis(String(q), q, 0, B.siv, 11, 'center', 0, 16); } P.crta([[-0.03, KA * 2], [0.03, KA * 2]], B.siv, 1.5); P.napis('2', 0, KA * 2, B.siv, 11, 'right', -7, 4); P.crta([[-0.03, KA], [0.03, KA]], B.siv, 1.5); P.napis('1', 0, KA, B.siv, 11, 'right', -7, 4);
      P.napis(`A(${zun}) = notranji integral`, 2.15, 1.0, B.bela, 12, 'right', 0, 4); P.napis(zun, 2.15, 0, B.siv, 11, 'right', 0, 15); P.risiVlecljive();
      const kos = d.kosi.find(([a, b]) => s <= b) || d.kosi[d.kosi.length - 1], cel = nabrano(d, f, d.b), dif = vod ? 'dx dy' : 'dy dx';
      const zap = d.kosi.map(([a, b, l, h]) => `${a} ≤ ${zun} ≤ ${b}, ${l} ≤ ${notr} ≤ ${h}`).join('\n'), st = (t, v) => (/[xy]/.test(t) ? `${t} = ${L.dec(v)}` : t);
      iz.pisi(`<b>${zun} = ${L.dec(s)}</b>: ${notr} od ${st(kos[2], lo)} do ${st(kos[3], hi)}\n<b>A(${zun}) = ∫ f d${notr} = ${L.dec(As, 3)}</b>\nnabrano ${L.dec(nabrano(d, f, s), 3)} · ∬_D f = <i>${L.dec(cel, 3)}</i>\n${d.kosi.length > 1 ? '<s>' + zap + '</s>\n→ dva integrala ' + dif : '<u>' + zap + '</u>\n→ en integral ' + dif}`);
    });
  },
};
