// Odvod vektorske funkcije: diferenčni kvocient (v(t+h) − v(t))/h po komponentah, h stiskaš proti 0.
export default {
  naslov: 'Stisni sekanto v tangento',
  navodilo: 'Z drsnikom t izberi točko, z drsnikom h pa drugo točko v(t+h). Rumena puščica je diferenčni kvocient Δv/h, zelena je odvod. Stiskaj h proti 0.',
  montiraj(host, L) {
    const B = L.B, F = [
      { ime: '(t², 3t, 5)', r: (t) => [t * t, 3 * t], d: (t) => [2 * t, 3], zapis: '(2t; 3; 0)' },
      { ime: '(3|t−1|, 3t, 5)', r: (t) => [3 * Math.abs(t - 1), 3 * t], d: (t) => (Math.abs(t - 1) < 1e-9 ? null : [3 * Math.sign(t - 1), 3]), zapis: '(±3; 3; 0)' },
    ];
    const g = L.gumbi(F.map((f) => f.ime)), P = L.platno({ visina: 320, x: [-1.5, 12], sredinaY: 5.1 });
    const st = L.drsnik({ oznaka: 't', min: 0, max: 2, korak: 0.05, vrednost: 1 }), sh = L.drsnik({ oznaka: 'h', min: -0.8, max: 0.8, korak: 0.01, vrednost: 0.8 }), iz = L.izpis();
    let h = 0.8, t = 1, levo = false, desno = false;
    L.naloge([
      { b: 'Pri (t², 3t, 5) nastavi t = 2 in h stisni pod 0,05 (ne na 0). Kvocient gre proti (4; 3; 0).', ok: () => g.izbran === 0 && Math.abs(t - 2) < 0.01 && h !== 0 && Math.abs(h) <= 0.05 },
      { b: 'Nastavi h na 0: dobiš 0/0. Odvod je limita kvocienta, ne vstavitev h = 0.', ok: () => h === 0 },
      { b: 'Izberi negativen h (pod −0,3): sekanta pride z druge strani, pri (t², 3t, 5) kvocient še vedno kaže naprej.', ok: () => g.izbran === 0 && h < -0.3 },
      { b: 'Izberi (3|t−1|, 3t, 5), t = 1 ter preizkusi h > 0 in h < 0. Kvocienta sta različna: že ena neodvedljiva komponenta pokvari odvod.', ok: () => levo && desno },
    ]);
    P.naRisanje(() => {
      const f = F[g.izbran]; t = st.v; h = Math.abs(sh.v) < 0.015 ? 0 : sh.v;
      const a = f.r(t), b = f.r(t + h), od = f.d(t); P.pocisti(); P.mreza(1);
      P.krivulja(f.r, -0.4, 3, B.mod, 2.5);
      if (od) P.puscica(a[0], a[1], a[0] + od[0], a[1] + od[1], B.zel, 6);
      let q = null;
      if (h !== 0) { q = [(b[0] - a[0]) / h, (b[1] - a[1]) / h]; const e = [b[0] - a[0], b[1] - a[1]];
        P.crta([[a[0] - 9 * e[0], a[1] - 9 * e[1]], [a[0] + 9 * e[0], a[1] + 9 * e[1]]], 'rgba(255,255,255,.3)', 1.5, [5, 5]);
        P.puscica(a[0], a[1], a[0] + q[0], a[1] + q[1], B.rum, 3); P.crta([a, b], B.bela, 3); P.tocka(b[0], b[1], B.bela, 6); P.napis('v(t+h)', b[0], b[1], B.bela, 12, 'left', 9, 14);
        if (g.izbran === 1 && Math.abs(t - 1) < 1e-9) { if (h > 0.1) desno = true; if (h < -0.1) levo = true; } }
      P.tocka(a[0], a[1], B.rum, 7); P.napis('v(t)', a[0], a[1], B.rum, 12, 'right', -9, 14);
      const p = (v) => `(${L.dec(v[0])}; ${L.dec(v[1])}; 0)`;
      iz.pisi(`t = ${L.dec(t)}   h = ${L.dec(h)}   t + h = ${L.dec(t + h)}<br>` + (q
        ? `Δv = v(t+h) − v(t) = ${p([b[0] - a[0], b[1] - a[1]])}<br><b>Δv/h = ${p(q)}</b><br>`
        : `Δv = (0; 0; 0)<br><s>Δv/h = 0/0 ni definirano</s><br>`)
        + (od ? `<u>v′(t) = ${f.zapis} = ${p(od)}</u>` + (q ? `<br>|Δv/h − v′(t)| = ${L.dec(Math.hypot(q[0] - od[0], q[1] - od[1]))}` : '') : `<s>v′(1) ne obstaja: kvocient je z leve (−3; 3; 0), z desne (3; 3; 0)</s>`));
    });
  },
};
