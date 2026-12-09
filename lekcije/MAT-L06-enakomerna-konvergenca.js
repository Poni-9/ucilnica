// Enakomerna konvergenca ∫_a^∞ f(x,y) dx: rep R(m, y) = |∫_m^∞ f dx| kot funkcija parametra y. Enakomerno = cel graf repa pod ε pri istem m. Primer s kartice y·e^(−x) in protiprimer y·e^(−xy).
export default {
  naslov: 'Spravi rep integrala v pas ε',
  navodilo: 'Krivulja kaže rep ∫ od m naprej za vsak y. Z m jo potisni v zeleni pas pod ε. Rumeno točko vleci po osi y in poglej, koliko velik M potrebuje ta y.',
  montiraj(host, L) {
    const B = L.B, E = Math.exp, simp = (g, a, b, n = 400) => { let s = g(a) + g(b); for (let i = 1; i < n; i++) s += g(a + (b - a) * i / n) * (i % 2 ? 4 : 2); return s * (b - a) / n / 3; };
    // rep izračunan numerično (∫ od m do m + 40/κ, κ = hitrost pojemanja); maj = rep majorante, My = najmanjši M za ta y
    const PR = [
      { ime: 'f = y·e^(−x)', f: (x, y) => y * E(-x), k: () => 1, maj: (m) => E(-m), majIme: 'φ(x) = e^(−x)', My: (e, y) => (y > e ? Math.log(y / e) : 0) },
      { ime: 'f = y·e^(−xy)', f: (x, y) => y * E(-x * y), k: (y) => y, maj: (m, c) => (c > 0 ? E(-c * m) / c : Infinity), majIme: 'φ(x) = e^(−cx)', My: (e, y) => (y > 0 ? Math.log(1 / e) / y : 0) },
    ];
    const rep = (p, m, y) => (y <= 0 ? 0 : simp((x) => p.f(x, y), m, m + 40 / p.k(y)));
    const g = L.gumbi(PR.map((p) => p.ime)), P = L.platno({ visina: 280, x: [-0.2, 1.1], sredinaY: 0.4 });
    const dm = L.drsnik({ oznaka: 'm', min: 0, max: 20, korak: 0.1, vrednost: 1, mest: 1 }), de = L.drsnik({ oznaka: 'ε', min: 0.01, max: 0.3, korak: 0.01, vrednost: 0.1 }), dc = L.drsnik({ oznaka: 'c', min: 0, max: 0.5, korak: 0.05, vrednost: 0 }), iz = L.izpis();
    const T = P.vlecljiva({ x: 0.6, y: 0, r: 12, omeji: (t) => { t.y = 0; t.x = L.cl(t.x, dc.v, 1); } }); let sup = 9, My = 0, kljuc = '', tocke = [];
    L.naloge([
      { b: 'Pri y·e^(−x) nastavi ε = 0,01 in povečaj m, da je cel graf v pasu. Zadošča že M = 5, ker je e^(−5) ≈ 0,0067, in to za vse y hkrati.', ok: () => g.izbran === 0 && de.v < 0.015 && sup < de.v },
      { b: 'Pri y·e^(−xy) (c = 0) vleci rumeno točko proti y = 0, dokler ta y ne potrebuje M(y) nad 20. Vsak y ima svoj M: to je le navadna konvergenca.', ok: () => g.izbran === 1 && dc.v === 0 && My > 20 },
      { b: 'Past: pri y·e^(−xy) in c = 0 potisni m do konca. Graf blizu y = 0 še vedno uide iz pasu, skupnega M ni.', ok: () => g.izbran === 1 && dc.v === 0 && dm.v >= 19.5 && sup >= de.v },
      { b: 'Isti integral na [c, 1]: dvigni c na vsaj 0,2 in poišči m, da je graf v pasu. Majoranta e^(−cx) je neodvisna od y, zato je tu konvergenca enakomerna.', ok: () => g.izbran === 1 && dc.v >= 0.2 && sup < de.v },
    ]);
    P.naRisanje(() => {
      const p = PR[g.izbran], m = dm.v, e = de.v, c = dc.v, vrh = 4 * e, Y = (v) => Math.min(v, vrh * 1.06) / vrh * 0.8; T.omeji(T); P.pocisti();
      const k = g.izbran + '|' + m + '|' + c; if (k !== kljuc) { kljuc = k; tocke = []; sup = 0; for (let i = 0; i <= 300; i++) { const y = i === 0 ? c + 1e-6 : c + (1 - c) * i / 300, r = rep(p, m, y); tocke.push([y, r]); sup = Math.max(sup, r); } }
      P.lik([[c, 0], [1, 0], [1, Y(e)], [c, Y(e)]], 'rgba(62,207,142,.2)'); if (c > 0) P.lik([[0, 0], [c, 0], [c, 0.85], [0, 0.85]], 'rgba(147,161,184,.12)');
      P.crta([[-0.03, Y(e)], [1.03, Y(e)]], B.zel, 1.5, [5, 4]); P.napis('ε', 0, Y(e), B.zel, 13, 'right', -6, 4);
      P.crta([[-0.03, 0], [1.05, 0]], B.siv, 1.5); P.crta([[0, 0], [0, 0.88]], B.siv, 1.5); P.napis('y', 1.05, 0, B.siv, 12, 'left', 2, 4); P.napis('1', 1, 0, B.siv, 11, 'center', 0, 16); P.napis('0', 0, 0, B.siv, 11, 'center', 0, 16);
      P.napis(L.dec(vrh, 2), 0, 0.8, B.siv, 11, 'right', -6, 4); P.crta([[-0.015, 0.8], [0.015, 0.8]], B.siv, 1.5); P.napis('rep R(m, y)', 1.05, 0.88, B.mod, 12, 'right', 0, 2);
      const mj = p.maj(m, c); if (mj < vrh) { P.crta([[c, Y(mj)], [1, Y(mj)]], B.rum, 1.5, [2, 4]); P.napis('rep majorante', 1, Y(mj), B.rum, 11, 'right', 0, -5); }
      let kos = [], rd = null; const izrisi = () => { if (kos.length > 1) P.crta(kos, rd ? B.rde : B.mod, 3); };
      for (const [y, r] of tocke) { const z = r >= e; if (rd !== null && z !== rd) { const zad = kos[kos.length - 1]; izrisi(); kos = [zad]; } rd = z; kos.push([y, Y(r)]); } izrisi();
      const rT = rep(p, m, T.x); My = p.My(e, T.x); P.crta([[T.x, 0], [T.x, Y(rT)]], B.rum, 1.5, [3, 3]); P.tocka(T.x, Y(rT), B.rum, 5); P.risiVlecljive();
      const d = e < 0.1 ? 3 : 2;
      iz.pisi(`rep R(m, y) = |∫_m^∞ f dx|,  m = ${L.dec(m, 1)}\nmax po y∈[${L.dec(c, 2)}; 1]: ${sup < e ? `<u>${L.dec(sup, d)} < ε = ${L.dec(e, 2)} → cel graf v pasu</u>` : `<s>${L.dec(sup, d)} ≥ ε = ${L.dec(e, 2)} → graf uide iz pasu</s>`}\n<b>y = ${L.dec(T.x, 2)}</b>: rep = ${L.dec(rT, d)}, ta y potrebuje <b>M(y) = ${L.dec(My, 1)}</b>\n${Number.isFinite(mj) ? `majoranta ${p.majIme}: rep ≤ ${L.dec(mj, d)}` : '<s>majorante φ(x), neodvisne od y, na [0; 1] ne najdemo</s>'}`);
    });
  },
};
