// Harmonična funkcija: Δu = u_xx + u_yy = 0. Barvna slika u, vlečljiva točka T in krožnica s polmerom r okoli nje.
// Druga odvoda sta izračunana numerično iz u, posebej še iz konjugirane v prek C-R (u_xx = (vᵧ)ₓ, u_yy = (−vₓ)ᵧ).
// Harmonična funkcija ima v središču natanko povprečje vrednosti po krožnici.
export default {
  naslov: 'Ukrivljenosti, ki se izničita',
  navodilo: 'Vleci točko T in spreminjaj polmer krožnice. Primerjaj u_xx in u_yy ter vrednost v središču s povprečjem po krožnici. Rdeče je u > 0, modro u < 0.',
  montiraj(host, L) {
    const B = L.B, E = Math.exp, F = [
      { ime: 'x² − y²', u: (x, y) => x * x - y * y, v: (x, y) => 2 * x * y, od: 'Re z²', vn: '2xy' },
      { ime: '2xy', u: (x, y) => 2 * x * y, v: (x, y) => y * y - x * x, od: 'Im z²', vn: 'y² − x²' },
      { ime: 'eˣ cos y', u: (x, y) => E(x) * Math.cos(y), v: (x, y) => E(x) * Math.sin(y), od: 'Re eᶻ', vn: 'eˣ sin y' },
      { ime: 'x² + y²', u: (x, y) => x * x + y * y, od: '|z|²' },
    ];
    let premaknjeno = false, r0 = 0.6, uxx = 0, uyy = 0, pov = 0, u0 = 0;
    const g = L.gumbi(F.map((p) => p.ime), () => { T.premik = false; premaknjeno = false; r0 = rd.v; }), P = L.platno({ visina: 300, x: [-3, 3] });
    const rd = L.drsnik({ oznaka: 'r', min: 0.2, max: 1, korak: 0.05, vrednost: 0.6 }), iz = L.izpis();
    const T = P.vlecljiva({ x: 1, y: 0.6, r: 12, barva: B.bela, omeji: (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -2, 2); p.y = L.cl(Math.round(p.y * 10) / 10, -1.6, 1.6); } });
    const h = 1e-3, d2 = (f, x, y) => [(f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h * h), (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h * h)];
    const mes = (f, x, y) => (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h * h);   // mešani odvod
    L.naloge([
      { b: 'Pri x² − y² premakni T in spremeni r. Povsod je u_xx = 2, u_yy = −2 in povprečje po krožnici je enako vrednosti v središču.', ok: () => g.izbran === 0 && T.premik && Math.abs(rd.v - r0) > 0.15 && Math.abs(pov - u0) < 0.005 },
      { b: 'Pri eˣ cos y poišči točko, kjer je u_xx = 1. Tam je u_yy = −1: odvoda nista 0, a se izničita.', ok: () => g.izbran === 2 && T.premik && Math.abs(uxx - 1) < 0.06 },
      { b: 'Past: x² + y² je lepa funkcija, a Δu = 4. Premakni T: povprečje je povsod večje od središča, zato ni realni del nobene analitične funkcije.', ok: () => g.izbran === 3 && T.premik && pov - u0 > 0.01 },
      { b: 'Pri x² + y² nastavi r tako, da je povprečje za 1 večje od vrednosti v središču (razlika je r²·Δu/4).', ok: () => g.izbran === 3 && Math.abs(pov - u0 - 1) < 0.03 },
    ]);
    P.naRisanje(() => {
      const p = F[g.izbran], x = T.x, y = T.y, r = rd.v, c = P.c, k = 0.2; P.pocisti();
      for (let a = -3; a < 3; a += k) for (let b = -2.8; b < 2.8; b += k) { const w = p.u(a + k / 2, b + k / 2), s = Math.min(1, Math.abs(w) / 4); c.fillStyle = w > 0 ? `rgba(255,107,107,${0.6 * s})` : `rgba(110,168,255,${0.6 * s})`; c.fillRect(P.sx(a), P.sy(b + k), k * (P.W / 6) + 0.5, k * (P.W / 6) + 0.5); }
      P.mreza(1);
      [uxx, uyy] = d2(p.u, x, y); u0 = p.u(x, y); const n = 64; pov = 0; for (let i = 0; i < n; i++) pov += p.u(x + r * Math.cos(2 * Math.PI * i / n), y + r * Math.sin(2 * Math.PI * i / n)) / n;
      P.krog(x, y, r, B.rum, 2.5); for (let i = 0; i < 12; i++) P.tocka(x + r * Math.cos(Math.PI * i / 6), y + r * Math.sin(Math.PI * i / 6), B.rum, 3);
      P.risiVlecljive(); P.napis('T', x, y, B.bela, 14, 'left', 14, -12);
      const lap = uxx + uyy, harm = Math.abs(lap) < 0.005;
      const cr = p.v ? `C-R, v = ${p.vn}: (vᵧ)ₓ = ${L.dec(mes(p.v, x, y))}   (−vₓ)ᵧ = ${L.dec(-mes(p.v, x, y))}` : '<s>ni del nobene analitične funkcije</s>';
      iz.pisi(`u = ${p.ime} = ${p.od}   T = (${L.dec(x, 1)}; ${L.dec(y, 1)})<br><s>u_xx = ${L.dec(uxx)}</s>   <i>u_yy = ${L.dec(uyy)}</i><br>${cr}<br><b>Δu = u_xx + u_yy = ${L.dec(lap)}</b>  ${harm ? '<u>harmonična</u>' : '<s>ni harmonična</s>'}<br>u(T) = ${L.dec(u0)}   povprečje = ${L.dec(pov)}`);
    });
  },
};
