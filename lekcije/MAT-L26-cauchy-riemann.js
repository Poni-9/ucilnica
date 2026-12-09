// Cauchy–Riemann: kvadratek okoli z₀ in njegova slika pri f (prestavljena nazaj v z₀). Odvod v vodoravni smeri uₓ + ivₓ (rumena)
// in v navpični smeri vᵧ − iuᵧ (modra) – pri kompleksno odvedljivi funkciji sta ista puščica. Parcialni odvodi so izračunani numerično iz f.
export default {
  naslov: 'Kvadratek pod lupo',
  navodilo: 'Vleci točko z₀. Sivi kvadratek okoli nje funkcija preslika v beli lik (narisan je prestavljen nazaj v z₀). Rumena puščica je odvod v vodoravni smeri, modra v navpični.',
  montiraj(host, L) {
    const B = L.B, F = [
      { ime: 'z²', f: (x, y) => [x * x - y * y, 2 * x * y], opis: 'u = x² − y², v = 2xy' },
      { ime: 'z̄', f: (x, y) => [x, -y], opis: 'u = x, v = −y' },
      { ime: 'x + 2iy', f: (x, y) => [x, 2 * y], opis: 'u = x, v = 2y' },
      { ime: '|z|²', f: (x, y) => [x * x + y * y, 0], opis: 'u = x² + y², v = 0' },
    ];
    const kz = (a, b, n = 2) => `${L.dec(a, n)} ${b < -0.5 * 10 ** -n ? '−' : '+'} ${L.dec(Math.abs(b), n)}i`;
    let mesta = [], videna = new Set(), d = { ux: 0, vx: 0, uy: 0, vy: 0 }, cr = false;
    const g = L.gumbi(F.map((p) => p.ime), () => { mesta = []; z0.premik = false; }), P = L.platno({ visina: 320, x: [-3, 3] }), iz = L.izpis();
    const z0 = P.vlecljiva({ x: 0.8, y: 0.4, r: 8, omeji: (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -1.5, 1.5); p.y = L.cl(Math.round(p.y * 10) / 10, -1.4, 1.4); } });
    const a = 0.4, h = 1e-4;
    // parcialni odvodi s sredinsko diferenco (za te funkcije točno na 8 decimalk)
    const odvodi = (f, x, y) => { const xp = f(x + h, y), xm = f(x - h, y), yp = f(x, y + h), ym = f(x, y - h); return { ux: (xp[0] - xm[0]) / (2 * h), vx: (xp[1] - xm[1]) / (2 * h), uy: (yp[0] - ym[0]) / (2 * h), vy: (yp[1] - ym[1]) / (2 * h) }; };
    L.naloge([
      { b: 'Pri z² postavi z₀ na tri različna mesta. Puščici se povsod pokrijeta: uₓ = vᵧ in uᵧ = −vₓ, kvadratek ostane kvadratek.', ok: () => g.izbran === 0 && mesta.length >= 3 },
      { b: 'Pri z² poišči z₀, kjer je f′(z₀) = 2i: kvadratek se zasuka za 90° in dvakrat poveča.', ok: () => g.izbran === 0 && Math.abs(d.ux) < 0.05 && Math.abs(d.vx - 2) < 0.05 },
      { b: 'Oglej si z̄ in x + 2iy. Puščici se razideta: limita po vodoravni in po navpični poti nista enaki, odvoda ni.', ok: () => videna.has(1) && videna.has(2) },
      { b: 'Past: pri |z|² poišči edino točko, kjer enačbi veljata. Ena sama točka ni okolica, zato f tam ni analitična.', ok: () => g.izbran === 3 && z0.premik && cr },
    ]);
    P.naRisanje(() => {
      const p = F[g.izbran], x = z0.x, y = z0.y, w0 = p.f(x, y); d = odvodi(p.f, x, y); cr = Math.abs(d.ux - d.vy) < 0.05 && Math.abs(d.uy + d.vx) < 0.05;
      if (z0.premik) videna.add(g.izbran);
      if (g.izbran === 0 && z0.premik && !mesta.some(([s, t]) => Math.hypot(s - x, t - y) < 0.7)) mesta.push([x, y]);
      P.pocisti(); P.mreza(1);
      const rob = []; for (const [sx, sy, tx, ty] of [[-1, -1, 1, 0], [1, -1, 0, 1], [1, 1, -1, 0], [-1, 1, 0, -1]]) for (let i = 0; i < 10; i++) rob.push([x + a * (sx + tx * i / 5), y + a * (sy + ty * i / 5)]);
      const slika = (q) => { const w = p.f(q[0], q[1]); return [x + w[0] - w0[0], y + w[1] - w0[1]]; };
      P.lik(rob, 'rgba(147,161,184,.18)', B.siv); P.lik(rob.map(slika), cr ? 'rgba(62,207,142,.16)' : 'rgba(255,107,107,.16)', B.bela);
      // koraka v desno in navzgor ter njuni sliki
      const d1 = slika([x + a, y]), d2 = slika([x, y + a]); P.crta([[x, y], [x + a, y]], B.rum, 2, [3, 3]); P.crta([[x, y], [x, y + a]], B.mod, 2, [3, 3]);
      P.crta([[x, y], d2], B.mod, 2, [5, 4]); P.tocka(d1[0], d1[1], B.rum, 4); P.tocka(d2[0], d2[1], B.mod, 4);
      P.puscica(x, y, x + a * d.vy, y - a * d.uy, B.mod, 6); P.puscica(x, y, x + a * d.ux, y + a * d.vx, B.rum, 2.5);
      P.risiVlecljive(); P.napis('z₀', x, y, B.rum, 14, 'right', -14, 18);
      const eno = Math.abs(d.ux - d.vy) < 0.005, dve = Math.abs(d.uy + d.vx) < 0.005, ok = (t) => (t ? '<u>✓</u>' : '<s>✗</s>');
      iz.pisi(`f(z) = ${p.ime}:  ${p.opis}<br>z₀ = ${kz(x, y, 1)}<br>uₓ = ${L.dec(d.ux)}   vᵧ = ${L.dec(d.vy)}   ${ok(eno)}<br>uᵧ = ${L.dec(d.uy)}   −vₓ = ${L.dec(-d.vx)}   ${ok(dve)}<br><b>vodoravno: uₓ + ivₓ = ${kz(d.ux, d.vx)}</b><br><i>navpično: vᵧ − iuᵧ = ${kz(d.vy, -d.uy)}</i><br>` +
        (eno && dve ? (g.izbran === 3 ? '<s>enačbi veljata samo v tej točki: f ni analitična</s>' : `<u>f′(z₀) = ${kz(d.ux, d.vx)}: razteg ${L.dec(Math.hypot(d.ux, d.vx))}, zasuk ${L.dec(Math.atan2(d.vx, d.ux) * 180 / Math.PI, 0)}°</u>`) : '<s>limiti se razlikujeta: f′(z₀) ne obstaja</s>'));
    });
  },
};
