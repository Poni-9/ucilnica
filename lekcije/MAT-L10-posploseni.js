// Posplošeni dvojni integral funkcije 1/r^p: (a) singularnost v izhodišču – izrez r < ε, ε → 0; (b) neomejeno območje r ≥ 1 – odrez D_R, R → ∞.
export default {
  naslov: 'Manjšaj luknjo, večaj odrez',
  navodilo: 'Rumeno točko pod grafom vleci v desno: luknja okoli singularnosti se manjša (ali odrez D_R veča). Z drsnikom izberi potenco p in glej, ali se integral ustali.',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI, GX = 1.5, GW = 2.05, GY = -1.45, GH = 3.1, IMAX = 40;
    const g = L.gumbi(['singularnost v 0', 'neomejeno območje']), P = L.platno({ visina: 300, x: [-1.25, 3.75] });
    const p = L.drsnik({ oznaka: 'p', min: 0.5, max: 3, korak: 0.25, vrednost: 1 }), iz = L.izpis();
    const toc = P.vlecljiva({ x: GX + GW * 0.2, y: GY, r: 12, omeji: (t) => { t.x = L.cl(t.x, GX, GX + GW); t.y = GY; } });
    const k = () => (toc.x - GX) / GW * 4;                                   // ε = 10^−k oziroma R = 10^k, k ∈ [0, 4]
    // ∬ r^(−p) po kolobarju a ≤ r ≤ b = 2π ∫ r^(1−p) dr (polarni element r dr dφ)
    const kolobar = (a, b, q) => (Math.abs(q - 2) < 1e-9 ? 2 * PI * Math.log(b / a) : 2 * PI * (b ** (2 - q) - a ** (2 - q)) / (2 - q));
    const I = (kk, q) => (g.izbran === 0 ? kolobar(10 ** -kk, 1, q) : kolobar(1, 10 ** kk, q));
    const videl = {};
    L.naloge([
      { b: 'Singularnost, f = 1/r (p = 1): zmanjšaj luknjo pod ε = 0,01. Integral se ustali pri 2π ≈ 6,28.', ok: () => g.izbran === 0 && p.v === 1 && k() > 2 },
      { b: 'Nastavi p = 2 in manjšaj luknjo pod ε = 0,001: vsaka 10-krat manjša luknja doda 2π·ln 10 ≈ 14,5. Majhna okolica, neskončen prispevek.', ok: () => g.izbran === 0 && p.v === 2 && k() > 3 },
      { b: 'Neomejeno območje r ≥ 1: poišči p, pri katerem se integral po D_R ustali, ko je R nad 1000.', ok: () => g.izbran === 1 && p.v > 2 && k() > 3 },
      { b: 'Past: isti p ne reši obojega. Pri p = 1 preveri oba primera do konca: ob singularnosti konvergira, v neskončnosti divergira.', ok: () => videl['0'] && videl['1'] },
    ]);
    P.naRisanje(() => {
      const q = p.v, kk = k(), sing = g.izbran === 0, c = P.c, v = I(kk, q), konv = sing ? q < 2 : q > 2, lim = 2 * PI / Math.abs(2 - q);
      if (q === 1 && kk > 3.5) videl[g.izbran] = 1;
      P.pocisti();
      // slika območja: levo krog (singularnost) ali kolobar 1 ≤ r ≤ R (kamera se odmika)
      const m = sing ? 1 : Math.min(1, 1.1 / 10 ** kk), X = P.sx(0), Y = P.sy(0), px = (r) => r * m * (P.sx(1) - P.sx(0));
      const gr = c.createRadialGradient(X, Y, 0, X, Y, px(sing ? 1 : 10 ** kk)); for (let i = 0; i <= 10; i++) { const r = Math.max(0.02, i / 10 * (sing ? 1 : 10 ** kk)); gr.addColorStop(i / 10, `rgba(110,168,255,${L.cl(0.12 + 0.2 * r ** -q * (sing ? 0.35 : 2), 0.1, 0.95)})`); }
      c.fillStyle = gr; c.beginPath(); c.arc(X, Y, px(sing ? 1 : 10 ** kk), 0, 7); c.fill(); c.strokeStyle = B.mod; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = B.ozadje; c.beginPath(); c.arc(X, Y, Math.max(1.5, px(sing ? 10 ** -kk : 1)), 0, 7); c.fill(); c.strokeStyle = B.rde; c.lineWidth = 2; c.stroke();
      P.napis(sing ? 'D: r ≤ 1 brez luknje r < ε' : 'D_R: 1 ≤ r ≤ R', -1.2, 1.75, B.siv, 12, 'left', 0, 0);
      P.napis(sing ? `ε = ${L.dec(10 ** -kk, 4)}` : `R = ${L.dec(10 ** kk, 0)}`, -1.2, -1.85, sing ? B.rde : B.mod, 13, 'left', 0, 0);
      if (!sing && m < 1) P.napis('← r = 1', 0, 0, B.rde, 12, 'left', 8, 4);
      // graf: integral kot funkcija k
      P.crta([[GX, GY + GH], [GX, GY], [GX + GW, GY]], B.crta, 1.5);
      for (let i = 0; i <= 4; i++) P.napis(sing ? ['1', '0,1', '0,01', '10⁻³', '10⁻⁴'][i] : ['1', '10', '100', '10³', '10⁴'][i], GX + GW * i / 4, GY, B.siv, 10.5, 'center', 0, 24);
      P.napis(sing ? 'ε →' : 'R →', GX + GW, GY, B.siv, 11, 'right', 0, 38); P.napis('integral', GX, GY + GH, B.siv, 11, 'left', 4, 2);
      const gy = (w) => GY + Math.min(w, IMAX) / IMAX * GH;
      if (konv) { P.crta([[GX, gy(lim)], [GX + GW, gy(lim)]], B.zel, 1.5, [5, 5]); P.napis('limita ' + L.dec(lim), GX + GW, gy(lim), B.zel, 11, 'right', 0, -5); }
      const t = []; for (let i = 0; i <= 80; i++) { const a = kk * i / 80; t.push([GX + GW * a / 4, gy(I(a, q))]); } P.crta(t, B.rum, 3);
      const t2 = []; for (let i = 0; i <= 80; i++) { const a = kk + (4 - kk) * i / 80; t2.push([GX + GW * a / 4, gy(I(a, q))]); } P.crta(t2, 'rgba(255,197,48,.25)', 2);
      P.tocka(toc.x, gy(v), B.rum, 5); P.crta([[toc.x, GY], [toc.x, gy(v)]], 'rgba(255,197,48,.4)', 1); if (v > IMAX) P.napis('↑ čez rob', toc.x, GY + GH, B.rde, 11, 'center', 0, 2);
      P.risiVlecljive();
      const ost = sing ? (q < 2 ? L.dec(kolobar(0, 10 ** -kk, q), 3) : '<s>∞</s>') : (q > 2 ? L.dec(lim - v, 3) : '<s>∞</s>');
      iz.pisi(`f = 1/r^p, p = ${L.dec(q)};  dA = r dr dφ\n${sing ? '∬ po ε≤r≤1' : '∬ po 1≤r≤R'} = 2π∫r^(1−p)dr = <b>${L.dec(v)}</b>\n${sing ? 'izrezana okolica bi dodala' : 'preostanek r > R bi dodal'}: ${ost}\n${sing ? 'ε → 0' : 'R → ∞'}: ${konv ? `<u>konvergira k 2π/|2−p| = ${L.dec(lim)}</u>` : '<s>divergira</s>'}`);
    });
  },
};
