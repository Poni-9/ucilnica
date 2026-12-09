// Konvergenca po komponentah: max|Δvᵢ| ≤ ‖Δv‖ ≤ Σ|Δvᵢ|. Vlečeš konico v proti a, tretjo komponento nastavljaš z drsnikom.
export default {
  naslov: 'Ujemi vektor med dve oceni',
  navodilo: 'Rumeno konico v vleci proti modri točki a, tretjo komponento razlike nastavi z drsnikom. Spodnji stolpci kažejo: največja komponenta ≤ norma ≤ vsota komponent.',
  montiraj(host, L) {
    const B = L.B, a = [1.5, 1, 0], P = L.platno({ visina: 330, x: [-3, 3], sredinaY: -0.5 });
    const s3 = L.drsnik({ oznaka: 'Δv₃', min: -1.5, max: 1.5, korak: 0.05, vrednost: 1 }), iz = L.izpis();
    const v = P.vlecljiva({ x: -1.4, y: 1.6, r: 12, omeji: (p) => { p.y = Math.max(p.y, -1.9); } });
    let d = [0, 0, 0], n = 9, vs = 9, rn = 9; const na = Math.hypot(...a);
    L.naloge([
      { b: 'Spravi normo ‖Δv‖ pod 0,25 (konica in drsnik). Potem je pod 0,25 tudi vsaka |Δvᵢ|.', ok: () => n < 0.25 },
      { b: 'Postavi konico na a (|Δv₁|, |Δv₂| pod 0,15), Δv₃ pa pusti na vsaj 1. Dve komponenti nista dovolj: norma ostane vsaj 1.', ok: () => Math.abs(d[0]) < 0.15 && Math.abs(d[1]) < 0.15 && Math.abs(d[2]) >= 1 },
      { b: 'Poišči lego z normo nad 1, kjer je vsota skoraj enaka normi (razlika pod 0,15). To gre samo, če se razlikuje ena sama komponenta.', ok: () => n > 1 && vs - n < 0.15 },
      { b: 'Past: poišči v, ki je enako dolg kot a (razlika norm pod 0,1), a od njega oddaljen več kot 2,5. Razlika norm ni norma razlike.', ok: () => Math.abs(rn) < 0.1 && n > 2.5 },
    ]);
    P.naRisanje(() => {
      d = [v.x - a[0], v.y - a[1], s3.v]; n = Math.hypot(...d); vs = Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]); const mx = Math.max(...d.map(Math.abs)); rn = Math.hypot(v.x, v.y, s3.v) - na;
      const c = P.c, W = P.W, H = P.H; P.pocisti(); P.mreza(1);
      const rk = na * na - s3.v * s3.v; if (rk > 0) { c.setLineDash([4, 5]); P.krog(0, 0, Math.sqrt(rk), 'rgba(147,161,184,.6)', 1.5); c.setLineDash([]); P.napis('|v| = |a|', 0, -Math.sqrt(rk), B.siv, 11, 'left', 8, 14); }
      P.puscica(0, 0, a[0], a[1], B.mod, 3); P.puscica(0, 0, v.x, v.y, 'rgba(255,197,48,.55)', 2.5);
      P.crta([[a[0], a[1]], [v.x, a[1]]], B.rde, 3); P.crta([[v.x, a[1]], [v.x, v.y]], B.zel, 3); P.crta([[a[0], a[1]], [v.x, v.y]], B.bela, 2.5, [6, 5]);
      if (Math.abs(d[0]) > 0.4) P.napis('Δv₁', (a[0] + v.x) / 2, a[1], B.rde, 12, 'center', 0, v.y > a[1] ? 16 : -7); if (Math.abs(d[1]) > 0.4) P.napis('Δv₂', v.x, (a[1] + v.y) / 2, B.zel, 12, v.x > a[0] ? 'left' : 'right', v.x > a[0] ? 7 : -7, 4);
      P.tocka(a[0], a[1], B.mod, 7); P.napis('a', a[0], a[1], B.mod, 14, 'left', 9, -8); P.risiVlecljive(); P.napis('v', v.x, v.y, B.rum, 14, 'left', 14, -12);
      c.fillStyle = 'rgba(11,16,25,.92)'; c.fillRect(0, H - 66, W, 66); const m = (W - 150) / 6;
      [['max |Δvᵢ|', mx, B.mod], ['‖Δv‖', n, B.rum], ['Σ |Δvᵢ|', vs, B.zel]].forEach(([ime, x, barva], i) => { const y = H - 58 + i * 19; c.fillStyle = barva; c.font = '600 12px system-ui,sans-serif'; c.textAlign = 'left'; c.fillText(ime, 8, y + 11); c.fillRect(84, y, Math.max(2, Math.min(x, 6) * m), 13); c.fillText(L.dec(x), 90 + Math.min(x, 6) * m, y + 11); });
      iz.pisi(`Δv = v − a = (${L.dec(d[0])}; ${L.dec(d[1])}; ${L.dec(d[2])})<br><i>max|Δvᵢ| = ${L.dec(mx)}</i> ≤ <b>‖Δv‖ = ${L.dec(n)}</b><br><b>‖Δv‖ = ${L.dec(n)}</b> ≤ <u>Σ|Δvᵢ| = ${L.dec(vs)}</u><br>razlika norm |v| − |a| = ${L.dec(rn)}`);
    });
  },
};
