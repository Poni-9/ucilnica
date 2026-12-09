// e^z = e^x(cos y + i sin y): levo ravnina z z vlečljivo točko, desno ravnina w = e^z. Navpična premica Re z = x → krožnica |w| = e^x,
// vodoravna premica Im z = y → poltrak arg w = y. Točke z + 2kπi (votle) imajo isto sliko: perioda 2πi.
export default {
  naslov: 'Premice v krožnice in poltrake',
  navodilo: 'Na levi vleci točko z. Na desni je njena slika w = eᶻ. Modra navpična premica se preslika v modro krožnico, zelena vodoravna v zeleni poltrak.',
  montiraj(host, L) {
    const B = L.B, TAU = 2 * Math.PI, X0 = 3.4, MEJA = 5.2, WX = 10.6;   // svet: levo z = (wx − X0, wy), desno w = (wx − WX, wy)
    const kz = (a, b, n = 2) => `${L.dec(a, n)} ${b < -0.5 * 10 ** -n ? '−' : '+'} ${L.dec(Math.abs(b), n)}i`;
    const exp = (x, y) => [Math.exp(x) * Math.cos(y), Math.exp(x) * Math.sin(y)];
    const P = L.platno({ visina: 310, x: [0, 16] }), iz = L.izpis();
    const T = P.vlecljiva({ x: X0 + 0.5, y: 1, r: 12, omeji: (p) => { let x = L.cl(p.x - X0, -3, 1.6), y = L.cl(p.y, -6.8, 6.8); if (Math.abs(x) < 0.12) x = 0; const k = Math.round(y / (Math.PI / 2)); if (Math.abs(y - k * Math.PI / 2) < 0.2) y = k * Math.PI / 2; p.x = X0 + x; p.y = y; } });
    let zx = 0.5, zy = 1, w = [0, 0];
    L.naloge([
      { b: 'Postavi z na realno os. Tam je eᶻ = eˣ, navadna realna eksponentna funkcija.', ok: () => T.premik && Math.abs(zy) < 0.01 && Math.abs(zx) > 0.2 },
      { b: 'Postavi z = πi. Dobiš Eulerjevo e^(πi) = −1, točko na enotski krožnici.', ok: () => Math.abs(zx) < 0.01 && Math.abs(Math.abs(zy) - Math.PI) < 0.01 },
      { b: 'Past: postavi z = 2πi. Slika je 1, ista kot pri z = 0. Funkcija ima periodo 2πi in ni injektivna.', ok: () => Math.abs(zx) < 0.01 && Math.abs(Math.abs(zy) - TAU) < 0.01 },
      { b: 'Povleci z čisto na levi rob. Krožnica se skrči proti 0, a |eᶻ| = eˣ ostane pozitiven: eᶻ ni nikoli 0.', ok: () => zx < -2.8 },
    ]);
    P.naRisanje(() => {
      zx = T.x - X0; zy = T.y; w = exp(zx, zy); const r = Math.exp(zx), c = P.c;
      P.pocisti();
      // leva ravnina z: osnovni pas −π < y ≤ π, osi, oznake večkratnikov πi
      P.lik([[0, -Math.PI], [MEJA, -Math.PI], [MEJA, Math.PI], [0, Math.PI]], 'rgba(110,168,255,.07)');
      P.crta([[0, 0], [MEJA, 0]], 'rgba(160,185,230,.45)', 1.5); P.crta([[X0, P.yMin], [X0, P.yMax]], 'rgba(160,185,230,.45)', 1.5);
      for (const [k, ime] of [[2, '2πi'], [1, 'πi'], [-1, '−πi'], [-2, '−2πi']]) { P.crta([[0, k * Math.PI], [MEJA, k * Math.PI]], 'rgba(147,161,184,.5)', 1, [4, 4]); P.napis(ime, 0, k * Math.PI, B.siv, 11, 'left', 4, 13); }
      P.crta([[T.x, P.yMin], [T.x, P.yMax]], B.mod, 2.5); P.crta([[0, zy], [MEJA, zy]], B.zel, 2.5);
      for (const k of [-2, -1, 1, 2]) { const y = zy + k * TAU; if (Math.abs(y) < 6.9) { c.strokeStyle = B.rum; c.lineWidth = 2; c.beginPath(); c.arc(P.sx(T.x), P.sy(y), 6, 0, 7); c.stroke(); } }
      P.napis('ravnina z', 0, 0, B.siv, 12, 'left', 4, 15); P.napis('z', T.x, zy, B.rum, 14, 'left', 14, -12);
      // desna ravnina w
      P.crta([[MEJA, P.yMin], [MEJA, P.yMax]], B.crta, 2); P.crta([[MEJA, 0], [16, 0]], 'rgba(160,185,230,.45)', 1.5); P.crta([[WX, P.yMin], [WX, P.yMax]], 'rgba(160,185,230,.45)', 1.5);
      c.setLineDash([4, 4]); P.krog(WX, 0, 1, 'rgba(147,161,184,.6)', 1); c.setLineDash([]); P.napis('1', WX + 1, 0, B.siv, 11, 'left', 3, 13);
      P.krog(WX, 0, r, B.mod, 2.5); P.crta([[WX, 0], [WX + 5.3 * Math.cos(zy), 5.3 * Math.sin(zy)]], B.zel, 2.5);
      P.tocka(WX + w[0], w[1], B.rum, 7); P.napis('w = eᶻ', WX + w[0], w[1], B.rum, 13, w[0] > 2.5 ? 'right' : 'left', w[0] > 2.5 ? -10 : 10, -10); P.napis('ravnina w', MEJA, P.yMax, B.siv, 12, 'left', 8, 16);
      P.risiVlecljive();
      const w2 = exp(zx, zy + TAU), kot = ((zy % TAU) + TAU) % TAU;
      iz.pisi(`z = x + iy = ${kz(zx, zy)}<br><b>eᶻ = eˣ(cos y + i sin y) = ${kz(w[0], w[1])}</b><br><i>|eᶻ| = eˣ = ${L.dec(r)}</i>   <u>arg eᶻ = y = ${L.dec(zy)} ≙ ${L.dec(kot * 180 / Math.PI, 0)}°</u><br>z + 2πi = ${kz(zx, zy + TAU)}<br>e^(z + 2πi) = ${kz(w2[0], w2[1])}  (ista slika)`);
    });
  },
};
