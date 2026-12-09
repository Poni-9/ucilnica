// Analitičnost: diferenčni kvocient q = [f(z₀+Δz) − f(z₀)]/Δz za Δz = h·e^(iφ). Levo ravnina z (z₀ vlečljiv, Δz puščica), desno ravnina kvocienta.
// Modra krivulja desno so kvocienti za vse smeri φ pri danem h. Če se pri h → 0 skrči v točko, odvod obstaja. Rdeča: u_x + i·v_x, zelena: v_y − i·u_y (številsko).
export default {
  naslov: 'Zavrti Δz in glej kvocient',
  navodilo: 'Levo primi točko z₀, s φ vrti smer koraka Δz, s h ga krajšaj. Desno je diferenčni kvocient: modra krivulja so vrednosti za vse smeri. Odvod obstaja, če se krivulja pri h → 0 skrči v eno točko.',
  montiraj(host, L) {
    const B = L.B, OX = 3.3, RP = 1.55, M = 0.4, c = (a, b) => `${L.dec(a)} ${b < -0.005 ? '−' : '+'} ${L.dec(Math.abs(b))}i`;
    const F = [{ ime: 'z²', f: (x, y) => [x * x - y * y, 2 * x * y] }, { ime: 'z̄', f: (x, y) => [x, -y] }, { ime: '|z|²', f: (x, y) => [x * x + y * y, 0] }];
    const gm = L.gumbi(F.map((p) => p.ime), () => { smeri.clear(); }), P = L.platno({ visina: 200, x: [-1.6, 4.9] });
    const dfi = L.drsnik({ oznaka: 'φ', min: 0, max: 345, korak: 15, vrednost: 30, enota: '°', mest: 0 }), dh = L.drsnik({ oznaka: 'h', min: 0.02, max: 0.8, korak: 0.02, vrednost: 0.5 }), iz = L.izpis();
    const Z = P.vlecljiva({ x: 0.6, y: 0.4, r: 12, omeji: (p) => { p.x = L.cl(Math.round(p.x * 10) / 10, -1, 1); p.y = L.cl(Math.round(p.y * 10) / 10, -1, 1); } });
    const smeri = new Set(); let vod = false, nav = false, vIzh = false, stran = false;
    const kvoc = (p, x, y, h, a) => { const dx = h * Math.cos(a), dy = h * Math.sin(a), f1 = p.f(x + dx, y + dy), f0 = p.f(x, y), u = f1[0] - f0[0], v = f1[1] - f0[1], d = dx * dx + dy * dy; return [(u * dx + v * dy) / d, (v * dx - u * dy) / d]; };
    const parc = (p, x, y) => { const e = 1e-5, a = p.f(x + e, y), b = p.f(x - e, y), g = p.f(x, y + e), d = p.f(x, y - e); return { ux: (a[0] - b[0]) / (2 * e), vx: (a[1] - b[1]) / (2 * e), uy: (g[0] - d[0]) / (2 * e), vy: (g[1] - d[1]) / (2 * e) }; };
    const cr = (d) => [Math.abs(d.ux - d.vy) < 1e-6, Math.abs(d.uy + d.vx) < 1e-6];
    const okno = (cx, f) => { const g = P.c; g.save(); g.beginPath(); g.rect(P.sx(cx - RP), 0, (2 * RP) * (P.sx(1) - P.sx(0)), P.H); g.clip(); f(); g.restore(); };
    L.naloge([
      { b: 'Pri z² skrajšaj korak na h ≤ 0,06 in zavrti φ v vsaj tri smeri. Kvocient ostane pri 2z₀: odvod obstaja.', ok: () => gm.izbran === 0 && smeri.size >= 3 },
      { b: 'Pri z̄ primerjaj realno smer (φ = 0°, kvocient 1) in imaginarno (φ = 90°, kvocient −1). Odvoda ni nikjer.', ok: () => vod && nav },
      { b: 'Pri |z|² postavi z₀ v izhodišče. Tam Cauchy-Riemannova pogoja veljata in f′(0) = 0.', ok: () => vIzh },
      { b: 'Past: zdaj z₀ premakni stran od izhodišča. Pogoja odpovesta: |z|² je odvedljiva le v eni točki, zato ni analitična nikjer.', ok: () => vIzh && stran },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], a = dfi.v * Math.PI / 180, h = dh.v, q = kvoc(p, Z.x, Z.y, h, a), d = parc(p, Z.x, Z.y), [c1, c2] = cr(d), odvedljiva = c1 && c2;
      // analitičnost: C-R mora veljati tudi v okolici z₀
      const okolica = [0, 1, 2, 3, 4, 5].every((i) => { const t = i * Math.PI / 3, k = cr(parc(p, Z.x + 0.05 * Math.cos(t), Z.y + 0.05 * Math.sin(t))); return k[0] && k[1]; });
      if (gm.izbran === 0 && h <= 0.06) smeri.add(dfi.v); if (gm.izbran === 1) { if (dfi.v % 180 === 0) vod = true; if (dfi.v % 180 === 90) nav = true; }
      if (gm.izbran === 2) { if (Z.x === 0 && Z.y === 0) vIzh = true; else if (vIzh && Math.hypot(Z.x, Z.y) >= 0.5) stran = true; }
      P.pocisti();
      okno(0, () => { P.crta([[-RP, 0], [RP, 0]], 'rgba(160,185,230,.4)', 1); P.crta([[0, -2], [0, 2]], 'rgba(160,185,230,.4)', 1); P.krog(Z.x, Z.y, h, 'rgba(110,168,255,.6)', 1.2); P.risiVlecljive(); P.puscica(Z.x, Z.y, Z.x + h * Math.cos(a), Z.y + h * Math.sin(a), B.bela, 2.5); P.napis('z₀', Z.x, Z.y, B.rum, 12, 'right', -12, 16); P.napis('Δz', Z.x + h * Math.cos(a), Z.y + h * Math.sin(a), B.bela, 12); });
      okno(OX, () => { P.crta([[OX - RP, 0], [OX + RP, 0]], 'rgba(160,185,230,.4)', 1); P.crta([[OX, -2], [OX, 2]], 'rgba(160,185,230,.4)', 1); for (const r of [1, 2, 3]) { P.krog(OX, 0, r * M, 'rgba(120,150,200,.25)', 1); P.napis(String(r), OX + r * M, 0, B.siv, 10, 'left', 2, 11); }
        P.crta(Array.from({ length: 73 }, (_, i) => { const k = kvoc(p, Z.x, Z.y, h, i / 36 * Math.PI); return [OX + k[0] * M, k[1] * M]; }), B.mod, 2);
        P.tocka(OX + d.ux * M, d.vx * M, B.rde, 6); P.tocka(OX + d.vy * M, -d.uy * M, B.zel, 4); P.crta([[OX, 0], [OX + q[0] * M, q[1] * M]], 'rgba(255,197,48,.5)', 1.5); P.tocka(OX + q[0] * M, q[1] * M, B.rum, 5); });
      P.crta([[RP + 0.1, -3], [RP + 0.1, 3]], B.crta, 1.5); P.napis('ravnina z', -RP, P.yMax, B.siv, 12, 'left', 6, 16); P.napis('kvocient Δf/Δz', OX - RP, P.yMax, B.siv, 12, 'left', 6, 16);
      iz.pisi(`f(z) = ${p.ime}   z₀ = ${c(Z.x, Z.y)}<br><b>[f(z₀+Δz) − f(z₀)]/Δz = ${c(...q)}</b><br><s>realna smer: uₓ + ivₓ = ${c(d.ux, d.vx)}</s><br><u>imag. smer:  vᵧ − iuᵧ = ${c(d.vy, -d.uy)}</u><br>C-R: uₓ = vᵧ ${c1 ? '<u>✓</u>' : '<s>✗</s>'}   uᵧ = −vₓ ${c2 ? '<u>✓</u>' : '<s>✗</s>'}<br>` +
        (!odvedljiva ? '<s>v z₀ ni odvedljiva (kvocient je odvisen od smeri)</s>' : okolica ? `<u>f′(z₀) = ${c(d.ux, d.vx)}; C-R velja tudi v okolici: analitična</u>` : `<b>f′(z₀) = ${c(d.ux, d.vx)}</b>, <s>a v okolici ne: v z₀ ni analitična</s>`));
    });
  },
};
