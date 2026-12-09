// Laplace: vrednost v točki proti povprečju štirih sosedov na razdalji h. povprečje − f(T) = Δf·h²/4 (točno za polinome do 3. stopnje).
export default {
  naslov: 'Točka proti povprečju sosedov',
  navodilo: 'T vleci po polju, z drsnikom h nastavi razdaljo do štirih sosedov. Primerjaj f(T) s povprečjem sosedov: pri harmonični funkciji sta enaka.',
  montiraj(host, L) {
    const B = L.B, F = [
      { ime: 'x² − y²', f: (x, y) => x * x - y * y, lap: () => 0, raz: '2 − 2 = 0' },
      { ime: 'x² + y²', f: (x, y) => x * x + y * y, lap: () => 4, raz: '2 + 2 = 4' },
      { ime: 'x·y', f: (x, y) => x * y, lap: () => 0, raz: '0 + 0 = 0' },
      { ime: 'x³/3 + y²', f: (x, y) => x * x * x / 3 + y * y, lap: (x) => 2 * x + 2, raz: '2x + 2' },
    ];
    const gm = L.gumbi(F.map((p) => p.ime), () => { obisk = []; }), P = L.platno({ visina: 310, x: [-3, 3] }), dh = L.drsnik({ oznaka: 'h', min: 0.2, max: 1.2, korak: 0.1, vrednost: 0.8, mest: 1 }), iz = L.izpis();
    const T = P.vlecljiva({ x: 1, y: 0.5, r: 12, omeji: (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -1.7, 1.7); p.y = L.cl(Math.round(p.y * 10) / 10, -1.5, 1.5); } });
    let obisk = [], raz = 0, lapT = 0;
    L.naloge([
      { b: 'Pri x² − y² postavi T na tri različna mesta. Povprečje sosedov je povsod enako f(T): funkcija je harmonična.', ok: () => gm.izbran === 0 && obisk.length >= 3 },
      { b: 'Pri x² + y² nastavi h = 1,0. Povprečje je povsod za 1 večje od f(T), ker je Δf = 4.', ok: () => gm.izbran === 1 && Math.abs(dh.v - 1) < 0.01 && T.premik },
      { b: 'Past: pri x² − y² sta f_xx = 2 in f_yy = −2, nič je samo vsota. Poišči funkcijo, kjer sta oba druga odvoda nič.', ok: () => gm.izbran === 2 && T.premik },
      { b: 'Past: pri x³/3 + y² poišči točko z Δf = 0. Funkcija vseeno ni harmonična, ker pogoj ne velja na celem območju.', ok: () => gm.izbran === 3 && Math.abs(lapT) < 0.05 },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], h = dh.v, d = 0.25; P.pocisti();
      for (let x = -3; x < 3; x += d) for (let y = -3; y < 3; y += d) { const q = L.cl(p.f(x + d / 2, y + d / 2) / 6, -1, 1); P.lik([[x, y], [x + d, y], [x + d, y + d], [x, y + d]], q >= 0 ? `rgba(255,120,90,${0.6 * q})` : `rgba(90,150,255,${-0.6 * q})`); }
      P.mreza(1);
      const f0 = p.f(T.x, T.y), v = p.f(T.x + h, T.y), z = p.f(T.x - h, T.y), s = p.f(T.x, T.y + h), j = p.f(T.x, T.y - h), pov = (v + z + s + j) / 4, fxx = (v + z - 2 * f0) / (h * h), fyy = (s + j - 2 * f0) / (h * h);
      raz = pov - f0; lapT = p.lap(T.x, T.y); if (gm.izbran === 0 && T.premik && !obisk.some(([a, b]) => Math.hypot(a - T.x, b - T.y) < 0.7)) obisk.push([T.x, T.y]);
      P.crta([[T.x - h, T.y], [T.x + h, T.y]], B.rde, 2); P.crta([[T.x, T.y - h], [T.x, T.y + h]], B.zel, 2);
      for (const [a, b, w, bar, dx, dy, por] of [[T.x + h, T.y, v, B.rde, 9, 4, 'left'], [T.x - h, T.y, z, B.rde, -9, 4, 'right'], [T.x, T.y + h, s, B.zel, 0, -10, 'center'], [T.x, T.y - h, j, B.zel, 0, 20, 'center']]) { P.tocka(a, b, bar, 6); P.napis(L.dec(w, 1), a, b, B.bela, 12, por, dx, dy); }
      P.risiVlecljive();
      // merilnik zgoraj levo: f(T) in povprečje sosedov na isti osi
      const c = P.c, x0 = 10, y0 = 10, w = 150, sk = (q) => x0 + w / 2 + L.cl(q / 4, -1, 1) * w / 2; c.fillStyle = 'rgba(11,16,25,.85)'; c.fillRect(x0 - 4, y0 - 4, w + 8, 46); c.strokeStyle = B.crta; c.lineWidth = 1; c.strokeRect(x0 - 4, y0 - 4, w + 8, 46);
      c.fillStyle = B.rum; c.fillRect(Math.min(sk(0), sk(f0)), y0 + 2, Math.abs(sk(f0) - sk(0)) || 1, 12); c.fillStyle = B.bela; c.fillRect(Math.min(sk(0), sk(pov)), y0 + 22, Math.abs(sk(pov) - sk(0)) || 1, 12);
      c.fillStyle = B.siv; c.fillRect(sk(0) - 0.5, y0, 1, 38); c.font = '600 10px system-ui'; c.textAlign = 'left'; c.fillStyle = B.rum; c.fillText('f(T)', x0, y0 + 12); c.fillStyle = B.bela; c.fillText('povp.', x0, y0 + 32);
      const enako = Math.abs(raz) < 0.005;
      iz.pisi(`f = ${p.ime}   T = (${L.dec(T.x, 1)}; ${L.dec(T.y, 1)})<br><b>f(T) = ${L.dec(f0)}</b>   povp. sosedov = ${L.dec(pov)}<br>${enako ? '<u>razlika = 0,00 → enako</u>' : `<s>razlika = ${L.dec(raz)}</s>`}   4·razlika/h² = ${L.dec(4 * raz / (h * h))}<br><s>f_xx = ${L.dec(fxx)}</s>   <u>f_yy = ${L.dec(fyy)}</u><br><i>Δf = f_xx + f_yy = ${p.raz}${gm.izbran === 3 ? ' = ' + L.dec(lapT) : ''}</i>`);
    });
  },
};
