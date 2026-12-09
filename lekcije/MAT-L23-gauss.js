// Gaussov izrek v ravninskem prerezu: sklenjen rob je krožnica, telo krog. Pretok skozi rob (številsko po robu) = ∬ div v (številsko po notranjosti).
// Polje »izvir + ponor« je gladko (zvonca): v = q(1 − e^(−r²/2s²))/(2πr)·e_r, div v = q/(2πs²)·e^(−r²/2s²), skupna izdatnost q.
// Stolpec kaže korak dokaza: ∫ ∂v₂/∂y dy = v₂(zgoraj) − v₂(spodaj).
export default {
  naslov: 'Ujemi izvire v sklenjen rob',
  navodilo: 'Ravninski prerez: sklenjena ploskev je tu krožnica, telo je krog. Krog primi in premikaj, z R ga povečaj. Puščice na robu kažejo v·n, n je zunanja normala (zelena ven, rdeča noter). Bela črta je stolpec iz dokaza.',
  montiraj(host, L) {
    const B = L.B, s = 0.3, IZ = [{ x: -0.8, y: 0.4, q: 3 }, { x: 0.8, y: -0.4, q: -2 }];
    const zvonca = (x, y) => { let a = 0, b = 0; for (const p of IZ) { const dx = x - p.x, dy = y - p.y, r2 = dx * dx + dy * dy, k = r2 < 1e-8 ? p.q / (4 * Math.PI * s * s) : p.q * (1 - Math.exp(-r2 / (2 * s * s))) / (2 * Math.PI * r2); a += k * dx; b += k * dy; } return [a, b]; };
    const F = [{ ime: 'izvir + ponor', v: zvonca, ds: 'dva zvonca' }, { ime: '(x, y)', v: (x, y) => [x, y], ds: '1 + 1 = 2' }, { ime: '(−y, x)', v: (x, y) => [-y, x], ds: '0 (solenoidalno)' }];
    const odv = (p, x, y) => { const e = 1e-4; return [(p.v(x + e, y)[0] - p.v(x - e, y)[0]) / (2 * e), (p.v(x, y + e)[1] - p.v(x, y - e)[1]) / (2 * e)]; };   // ∂v₁/∂x, ∂v₂/∂y
    const gm = L.gumbi(F.map((p) => p.ime), () => { obisk = []; }), P = L.platno({ visina: 310, x: [-3, 3] });
    const dR = L.drsnik({ oznaka: 'R', min: 0.5, max: 2, korak: 0.05, vrednost: 0.7 }), dS = L.drsnik({ oznaka: 'stolpec', min: -0.9, max: 0.9, korak: 0.05, vrednost: 0.3 });
    let odprto = false, obisk = [], kljuc = '', fi = 0, divI = 0, st = [0, 0]; L.gumb('Odstrani / vrni zgornji lok', () => { odprto = !odprto; }); const iz = L.izpis();
    const C = P.vlecljiva({ x: 0.3, y: 1.6, r: 13, omeji: (p) => { p.x = L.cl(Math.round(p.x * 20) / 20, -2.4, 2.4); p.y = L.cl(Math.round(p.y * 20) / 20, -2.1, 2.1); } });
    const racunaj = (p, R) => { fi = 0; divI = 0; const N = 360;
      for (let i = 0; i < N; i++) { const t = (i + 0.5) / N * 2 * Math.PI, c = Math.cos(t), z = Math.sin(t); if (odprto && z > 0) continue; const [a, b] = p.v(C.x + R * c, C.y + R * z); fi += (a * c + b * z) * R * 2 * Math.PI / N; }
      for (let i = 0; i < 40; i++) for (let j = 0; j < 72; j++) { const r = (i + 0.5) / 40 * R, t = (j + 0.5) / 72 * 2 * Math.PI, [a, b] = odv(p, C.x + r * Math.cos(t), C.y + r * Math.sin(t)); divI += (a + b) * r * (R / 40) * (2 * Math.PI / 72); }
      const xs = C.x + dS.v * R, pol = Math.sqrt(R * R - (dS.v * R) ** 2), y1 = C.y - pol, y2 = C.y + pol; let I = 0; for (let i = 0; i < 100; i++) I += odv(p, xs, y1 + (i + 0.5) / 100 * (y2 - y1))[1] * (y2 - y1) / 100;
      st = [I, p.v(xs, y2)[1] - p.v(xs, y1)[1], xs, y1, y2]; };
    L.naloge([
      { b: 'Zajemi samo izvir (zelen). Pretok skozi rob je enak izdatnosti izvira: ≈ +3.', ok: () => gm.izbran === 0 && !odprto && Math.abs(fi - 3) < 0.12 && Math.abs(divI - 3) < 0.15 },
      { b: 'Zajemi izvir in ponor hkrati. Pretok je vsota vsega znotraj: 3 − 2 = 1.', ok: () => gm.izbran === 0 && !odprto && Math.abs(fi - 1) < 0.12 && IZ.every((q) => Math.hypot(q.x - C.x, q.y - C.y) < dR.v - 0.6) },
      { b: 'Pri (−y, x) je div v = 0. Krog postavi na tri različna mesta: skupni pretok skozi sklenjen rob je vedno 0.', ok: () => gm.izbran === 2 && obisk.length >= 3 },
      { b: 'Past: pri (x, y) odstrani zgornji lok. Rob ni več sklenjen in pretok ni več enak ∬ div v.', ok: () => gm.izbran === 1 && odprto && Math.abs(fi - divI) > 0.3 },
    ]);
    P.naRisanje(() => {
      const p = F[gm.izbran], R = dR.v, k = [gm.izbran, C.x, C.y, R, dS.v, odprto].join('|'); if (k !== kljuc) { kljuc = k; racunaj(p, R); }
      if (gm.izbran === 2 && !odprto && C.premik && Math.abs(fi) < 0.02 && !obisk.some(([a, b]) => Math.hypot(a - C.x, b - C.y) < 0.8)) obisk.push([C.x, C.y]);
      P.pocisti(); P.mreza(1);
      if (gm.izbran === 0) for (const q of IZ) for (const f of [2.4, 1.6, 0.8]) P.krog(q.x, q.y, f * s, 'rgba(0,0,0,0)', 0, q.q > 0 ? 'rgba(62,207,142,.2)' : 'rgba(255,107,107,.2)');
      for (let x = -2.5; x <= 2.5; x += 1) for (let y = -2.5; y <= 2.5; y += 1) { const [a, b] = p.v(x, y), m = Math.hypot(a, b) || 1, d = Math.max(0.2, Math.min(0.75, m * 0.5)); P.puscica(x - a / m * d / 2, y - b / m * d / 2, x + a / m * d / 2, y + b / m * d / 2, 'rgba(110,168,255,.5)', 2); }
      P.krog(C.x, C.y, R, 'rgba(0,0,0,0)', 0, fi > 0.02 ? 'rgba(62,207,142,.1)' : fi < -0.02 ? 'rgba(255,107,107,.1)' : 'rgba(255,255,255,.05)');
      P.krivulja((t) => [C.x + R * Math.cos(t), C.y + R * Math.sin(t)], Math.PI, 2 * Math.PI, B.rum, 3); if (odprto) P.crta(Array.from({ length: 41 }, (_, i) => [C.x + R * Math.cos(i / 40 * Math.PI), C.y + R * Math.sin(i / 40 * Math.PI)]), B.siv, 1.5, [4, 6]); else P.krivulja((t) => [C.x + R * Math.cos(t), C.y + R * Math.sin(t)], 0, Math.PI, B.rum, 3);
      for (let i = 0; i < 16; i++) { const t = (i + 0.5) / 16 * 2 * Math.PI, c = Math.cos(t), z = Math.sin(t); if (odprto && z > 0) continue; const x = C.x + R * c, y = C.y + R * z, [a, b] = p.v(x, y), n = a * c + b * z, d = L.cl(n * 0.5, -0.6, 0.6); P.puscica(x, y, x + d * c, y + d * z, n > 0 ? B.zel : B.rde, 2.5); }
      P.crta([[st[2], st[3]], [st[2], st[4]]], B.bela, 2); P.tocka(st[2], st[3], B.bela, 4); P.tocka(st[2], st[4], B.bela, 4); P.risiVlecljive();
      const enako = Math.abs(fi - divI) < 0.05;
      iz.pisi(`v = ${p.ime}   div v = ${p.ds}<br><b>pretok skozi rob ∮ v·n ds = ${L.dec(fi)}</b><br><i>∬ div v dx dy = ${L.dec(divI)}</i>   ${odprto ? '<s>rob ni sklenjen: izrek ne velja</s>' : enako ? '<u>enako ✓</u>' : ''}<br>stolpec x = ${L.dec(st[2])}: ∫ ∂v₂/∂y dy = ${L.dec(st[0])}<br>v₂(zgoraj) − v₂(spodaj) = ${L.dec(st[1])}`);
    });
  },
};
