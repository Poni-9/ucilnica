// Krivuljni integral 2. vrste = delo: lomljena pot z vlečljivimi oglišči v polju sile. Delo po odsekih (Simpson), obrat smeri zamenja predznak, sklenjena pot = cirkulacija.
export default {
  naslov: 'Potegni pot skozi polje in seštej delo',
  navodilo: 'Vleci oglišča poti. Zelen odsek opravi pozitivno delo, rdeč negativno. Rumena puščica na odseku je tangencialni del sile. Konec poti lahko pripelješ na začetek.',
  montiraj(host, L) {
    const B = L.B, F = [
      { ime: 'teža (0, −1)', v: () => [0, -1], kon: (z, k) => `kontrola: −(y_k − y_z) = ${L.dec(-(k[1] - z[1]))}` },
      { ime: 'vrtinec (−y, x)', v: (x, y) => [-y, x], kon: (z, k, skl, pl) => (skl ? `kontrola: 2·(±ploščina) = ${L.dec(2 * pl)}` : 'polje nima potenciala') },
      { ime: '(x, y)', v: (x, y) => [x, y], kon: (z, k) => `kontrola: ½(‖r_k‖² − ‖r_z‖²) = ${L.dec((k[0] ** 2 + k[1] ** 2 - z[0] ** 2 - z[1] ** 2) / 2)}` },
    ];
    const gm = L.gumbi(F.map((p) => p.ime)), P = L.platno({ visina: 320, x: [-3, 3] }); let obr = false, obrnil = false, W = 0, Wi = [], skl = false, pravok = false;
    L.gumb('⇄ Obrni smer poti', () => { if (Math.abs(W) > 0.3) obrnil = true; obr = !obr; }); const iz = L.izpis();
    const rob = (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -2.7, 2.7); p.y = L.cl(Math.round(p.y * 10) / 10, -2.4, 2.4); };
    const T = [[-2, -1.5], [-0.5, 1], [1, -0.5], [2, 1.5]].map(([x, y], i) => P.vlecljiva({ x, y, r: i % 3 ? 10 : 13, barva: i % 3 ? B.bela : B.rum, omeji: rob }));
    T[3].omeji = (p) => { rob(p); if (Math.hypot(p.x - T[0].x, p.y - T[0].y) < 0.3) { p.x = T[0].x; p.y = T[0].y; } }; T[0].omeji = (p) => { rob(p); if (Math.hypot(p.x - T[3].x, p.y - T[3].y) < 0.3) { p.x = T[3].x; p.y = T[3].y; } };
    const delo = (v, a, b) => { const n = 20, g = (t) => { const q = v(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); return q[0] * (b[0] - a[0]) + q[1] * (b[1] - a[1]); }; let s = g(0) + g(1); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(i / n); return s / (3 * n); };
    L.naloge([
      { b: 'V polju teže postavi en odsek vodoravno (pravokotno na silo). Njegovo delo je 0: šteje samo tangencialna komponenta.', ok: () => gm.izbran === 0 && pravok },
      { b: 'Nastavi pot z delom, različnim od 0, in pritisni »Obrni smer poti«. Delo zamenja predznak.', ok: () => obrnil },
      { b: 'V vrtincu (−y, x) pripelji konec poti na začetek. Integral po sklenjeni poti je cirkulacija in tu ni nič.', ok: () => gm.izbran === 1 && skl && Math.abs(W) > 0.5 },
      { b: 'Isto sklenjeno pot preizkusi v polju teže. Cirkulacija je 0, kakorkoli premakneš oglišča.', ok: () => gm.izbran === 0 && skl && Math.abs(W) < 0.005 && Wi.some((w) => Math.abs(w) > 0.3) },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], pot = (obr ? [...T].reverse() : T).map((q) => [q.x, q.y]); P.pocisti(); P.mreza(1);
      for (let x = -2.5; x <= 2.5; x += 1) for (let y = -2.5; y <= 2.5; y += 1) { const [u, w] = p.v(x, y), m = Math.hypot(u, w) || 1, d = Math.min(0.8, m * 0.3); P.puscica(x - u / m * d / 2, y - w / m * d / 2, x + u / m * d / 2, y + w / m * d / 2, 'rgba(110,168,255,.45)', 2); }
      Wi = []; pravok = false; skl = Math.hypot(T[0].x - T[3].x, T[0].y - T[3].y) < 1e-6;
      for (let i = 0; i < 3; i++) { const a = pot[i], b = pot[i + 1], w = delo(p.v, a, b), dl = Math.hypot(b[0] - a[0], b[1] - a[1]), bar = w > 0.03 ? B.zel : w < -0.03 ? B.rde : B.siv; Wi.push(w); if (dl > 0.8 && Math.abs(w) < 0.03) pravok = true;
        P.crta([a, b], bar, 4.5); if (dl < 0.3) continue; const s = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = [(b[0] - a[0]) / dl, (b[1] - a[1]) / dl], f = p.v(s[0], s[1]), ft = f[0] * e[0] + f[1] * e[1], m = 0.45;
        P.puscica(a[0], a[1], a[0] + (b[0] - a[0]) * 0.32, a[1] + (b[1] - a[1]) * 0.32, bar, 4.5); // glava puščice = smer poti
        P.puscica(s[0], s[1], s[0] + m * f[0], s[1] + m * f[1], B.mod, 2.5); P.puscica(s[0], s[1], s[0] + m * ft * e[0], s[1] + m * ft * e[1], B.rum, 3.5); P.napis('W' + '₁₂₃'[i], s[0], s[1], B.bela, 12, 'center', -18 * e[1], 4 - 18 * e[0]); }
      W = Wi[0] + Wi[1] + Wi[2]; P.risiVlecljive(); const zac = pot[0], kon = pot[3];
      if (skl) P.napis('začetek = konec', zac[0], zac[1], B.rum, 12, 'center', 0, -20); else { P.napis('začetek', zac[0], zac[1], B.rum, 12, 'center', 0, -20); P.napis('konec', kon[0], kon[1], B.rum, 12, 'center', 0, -20); }
      const pl = pot.reduce((s, a, i) => { const b = pot[(i + 1) % 4]; return s + a[0] * b[1] - a[1] * b[0]; }, 0) / 2; // predznačena ploščina (pozitivna v nasprotni smeri urinega kazalca)
      const kos = (w) => (w > 0.03 ? `<u>${L.dec(w)}</u>` : w < -0.03 ? `<s>(${L.dec(w)})</s>` : L.dec(w));
      iz.pisi(`v = ${p.ime}   smer: ${obr ? '<s>obrnjena</s>' : 'prvotna'}<br>∫ v·dr = W₁ + W₂ + W₃<br>= ${Wi.map(kos).join(' + ')}<br><b>${skl ? 'cirkulacija ∮ v·dr' : 'delo ∫ v·dr'} = ${L.dec(W)}</b><br><i>${p.kon(zac, kon, skl, pl)}</i>`);
    });
  },
};
