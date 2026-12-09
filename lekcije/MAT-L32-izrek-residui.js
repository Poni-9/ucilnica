// Izrek o residuih: krožnica C z vlečljivim središčem in polmerom okoli polov funkcije
// f(z) = 2/(z−a₁) − 1/(z−a₂) + i/(z−a₃) + 1/(z−a₄)².  ∮_C f dz (numerično po robu) = 2πi · Σ Res znotraj.
// Past: f(z) = z̄ nima nobene singularnosti, a ni analitična, zato integral ni 0.
export default {
  naslov: 'Ulovi pole v zanko',
  navodilo: 'Rumena točka premakne krožnico C, modra ji spremeni polmer. Integral po C se spremeni samo takrat, ko rob prečka pol: skoči za 2πi·Res.',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI;
    const mn = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], dl = (a, b) => { const n = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; };
    const kz = (z) => `${L.dec(z[0])} ${z[1] < 0 && L.dec(z[1]) !== '0,00' ? '−' : '+'} ${L.dec(Math.abs(z[1]))}i`;
    const POLI = [{ a: [-1.4, 0.6], res: [2, 0], red: 1, ime: 'Res = 2' }, { a: [1.2, 1], res: [-1, 0], red: 1, ime: 'Res = −1' }, { a: [0.2, -0.9], res: [0, 1], red: 1, ime: 'Res = i' }, { a: [1.7, -1.4], res: [0, 0], red: 2, ime: 'Res = 0 (dvojni)' }];
    const f = (z) => { let s = [0, 0]; for (const p of POLI) { const d = [z[0] - p.a[0], z[1] - p.a[1]], t = p.red === 1 ? dl(p.res, d) : dl([1, 0], mn(d, d)); s = [s[0] + t[0], s[1] + t[1]]; } return s; };
    const FN = [f, (z) => [z[0], -z[1]]];
    const g = L.gumbi(['f s štirimi poli', 'f(z) = z̄']), P = L.platno({ visina: 320, x: [-3, 3] }); let smer = 1;
    L.gumb('Obrni orientacijo', () => { smer = -smer; }); const iz = L.izpis();
    const S = P.vlecljiva({ x: -1.7, y: -1.5, r: 10 }), H = P.vlecljiva({ x: -1, y: -1.5, r: 9, barva: B.mod, omeji: (p) => { const d = Math.hypot(p.x - S.x, p.y - S.y) || 1, r = L.cl(d, 0.3, 2.6); p.x = S.x + (p.x - S.x) * r / d; p.y = S.y + (p.y - S.y) * r / d; } });
    let sx = S.x, sy = S.y, znotraj = [], I = [0, 0], rob = false;
    const samo = (k) => !rob && znotraj.length === k.length && k.every((i) => znotraj.includes(i));
    L.naloge([
      { b: 'Zajemi samo pol z Res = 2. Integral je 2πi·2 = 12,57i.', ok: () => g.izbran === 0 && smer === 1 && samo([0]) },
      { b: 'Zajemi vse tri enostavne pole: 2πi·(2 − 1 + i) = −6,28 + 6,28i. Poli zunaj zanke ne štejejo.', ok: () => g.izbran === 0 && !rob && [0, 1, 2].every((i) => znotraj.includes(i)) },
      { b: 'Zajemi samo dvojni pol. Singularnost je znotraj, integral pa ostane 0: šteje le koeficient pri 1/(z − a).', ok: () => g.izbran === 0 && samo([3]) },
      { b: 'Past: izberi z̄. Nobene singularnosti, integral pa ni 0 in raste s ploščino. Izrek velja samo za analitične funkcije.', ok: () => g.izbran === 1 && Math.hypot(I[0], I[1]) > 1 && (S.premik || H.premik) },
    ]);
    P.naRisanje(() => {
      if (S.x !== sx || S.y !== sy) { H.x += S.x - sx; H.y += S.y - sy; sx = S.x; sy = S.y; if (Math.abs(H.x) > 2.9 || H.y > P.yMax - 0.1 || H.y < P.yMin + 0.1) { const r = Math.hypot(H.x - S.x, H.y - S.y), d = Math.hypot(S.x, S.y) || 1; H.x = S.x - r * S.x / d; H.y = S.y - r * S.y / d; } }
      const r = Math.hypot(H.x - S.x, H.y - S.y), fn = FN[g.izbran], poli = g.izbran === 0 ? POLI : []; P.pocisti(); P.mreza(1);
      znotraj = []; rob = false; poli.forEach((p, i) => { const d = Math.hypot(p.a[0] - S.x, p.a[1] - S.y); if (Math.abs(d - r) < 0.06) rob = true; else if (d < r) znotraj.push(i); });
      // integral po robu: z = S + r e^{it}, dz = i r e^{it} dt (trapezno pravilo), orientacija = smer
      const n = 1440; I = [0, 0]; for (let k = 0; k < n; k++) { const t = 2 * PI * k / n, e = [r * Math.cos(t), r * Math.sin(t)], v = mn(fn([S.x + e[0], S.y + e[1]]), [-e[1], e[0]]); I = [I[0] + smer * v[0] * 2 * PI / n, I[1] + smer * v[1] * 2 * PI / n]; }
      let vs = [0, 0]; for (const i of znotraj) vs = [vs[0] + POLI[i].res[0], vs[1] + POLI[i].res[1]]; const izrek = mn([0, 2 * PI * smer], vs);
      P.krog(S.x, S.y, r, rob ? B.rde : B.rum, 2.5, 'rgba(255,197,48,.10)');
      for (const q of [0.25, 0.75]) { const t = 2 * PI * q, x = S.x + r * Math.cos(t), y = S.y + r * Math.sin(t); P.puscica(x, y, x - smer * 0.14 * Math.sin(t), y + smer * 0.14 * Math.cos(t), rob ? B.rde : B.rum, 4); }
      poli.forEach((p, i) => { const no = znotraj.includes(i), b = no ? B.zel : B.rde; if (no) P.krog(p.a[0], p.a[1], 0.22, B.zel, 1.5); P.crta([[p.a[0] - 0.09, p.a[1] - 0.09], [p.a[0] + 0.09, p.a[1] + 0.09]], b, 3); P.crta([[p.a[0] - 0.09, p.a[1] + 0.09], [p.a[0] + 0.09, p.a[1] - 0.09]], b, 3); P.napis(p.ime, p.a[0], p.a[1], b, 12, i === 3 ? 'right' : 'left', i === 3 ? -4 : 8, 22); });
      P.napis('C', S.x + r * 0.71, S.y + r * 0.71, B.rum, 14); P.risiVlecljive();
      const glava = `C: središče ${kz([S.x, S.y])}, r = ${L.dec(r)}\n`, sm = `smer ${smer > 0 ? '+' : '<s>−</s>'}`;
      if (g.izbran === 0) iz.pisi(glava + (rob ? '<s>pol je na robu: izrek ne velja,\nintegral ne obstaja</s>' : `znotraj: ${znotraj.length} od 4 polov, ${sm}\nΣ Res = <i>${kz(vs)}</i>\n${smer > 0 ? '' : '−'}2πi·Σ Res = <b>${kz(izrek)}</b>\n∮ f dz po robu = <u>${kz(I)}</u>`));
      else iz.pisi(glava + `z̄ ni analitična; singularnosti ni,\nizrek o residuih bi dal 0. ${sm}\n∮ z̄ dz po robu = <u>${kz(I)}</u>\n${smer > 0 ? '' : '−'}2i·ploščina = <b>${kz([0, smer * 2 * PI * r * r])}</b>`);
    });
  },
};
