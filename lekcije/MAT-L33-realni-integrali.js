// Realni integrali z residui. Druga družina: pot [−R, R] + zgornja polkrožnica, drsnik R. Prva družina: ∫₀^2π dφ/(a + cos φ) z z = e^{iφ} po enotski krožnici.
// Vse številke so numerični integrali po narisani poti; primerjajo se z 2πi·Σ Res (residui izračunani kot lim (z−a)f(z)).
export default {
  naslov: 'Raztegni polkrog do neskončnosti',
  navodilo: 'Z drsnikom R večaj polkrožno pot. Modri del je integral po realni osi, rdeči po loku. Skupaj dasta 2πi·Σ Res znotraj. Opazuj, kdaj lok izgine in kdaj ne.',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI, c = Math.SQRT1_2;
    const mn = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], dl = (a, b) => { const n = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; };
    const kz = (z) => `${L.dec(z[0])} ${z[1] < 0 && L.dec(z[1]) !== '0,00' ? '−' : '+'} ${L.dec(Math.abs(z[1]))}i`;
    const z2 = (z) => mn(z, z), p1 = (z) => [z[0] + 1, z[1]];
    const M = [
      { ime: '1/(1+x²)', f: (z) => dl([1, 0], p1(z2(z))), zg: [[0, 1]], sp: [[0, -1]], tocno: PI, tz: 'π', st: 2 },
      { ime: '1/(1+x⁴)', f: (z) => dl([1, 0], p1(z2(z2(z)))), zg: [[c, c], [-c, c]], sp: [[c, -c], [-c, -c]], tocno: PI / Math.SQRT2, tz: 'π/√2', st: 4 },
      { ime: 'x/(1+x²)', f: (z) => dl(z, p1(z2(z))), zg: [[0, 1]], sp: [[0, -1]], tocno: null, st: 1 },
      { ime: '1/(a+cos φ)' },
    ];
    // residuum v enostavnem polu a: lim (z − a) f(z), izračunan tik ob polu
    for (const m of M) if (m.f) m.res = m.zg.map((a) => { const h = [1e-6, 1e-6]; return mn(h, m.f([a[0] + h[0], a[1] + h[1]])); });
    // Simpson za kompleksno funkcijo parametra t
    const simpson = (F, a, b, n) => { let s = [0, 0]; const h = (b - a) / n; for (let k = 0; k <= n; k++) { const w = k === 0 || k === n ? 1 : k % 2 ? 4 : 2, v = F(a + k * h); s = [s[0] + w * v[0], s[1] + w * v[1]]; } return [s[0] * h / 3, s[1] * h / 3]; };
    const g = L.gumbi(M.map((m) => m.ime), (i) => { R.el.style.display = i === 3 ? 'none' : ''; A.el.style.display = i === 3 ? '' : 'none'; }), P = L.platno({ visina: 290, x: [-6, 6], sredinaY: 1.9 });
    const R = L.drsnik({ oznaka: 'R', min: 0.5, max: 30, korak: 0.1, vrednost: 2, mest: 1 }), A = L.drsnik({ oznaka: 'a', min: 1.05, max: 2, korak: 0.05, vrednost: 1.5 }), iz = L.izpis(); A.el.style.display = 'none';
    const vid = { malo: false, lok0: false, a0: A.v, aPremik: false }; let lokA = 9, osV = 0;
    L.naloge([
      { b: '1/(1+x²): nastavi R pod 0,9 (pol i je zunaj, vsota je 0), nato R tako velik, da je prispevek loka pod 0,15. Integral po osi gre proti π.', ok: () => vid.malo && vid.lok0 },
      { b: '1/(1+x⁴): v zgornji polravnini sta dva pola. Povečaj R, da se integral po osi ujema s π/√2 = 2,22 na 0,01.', ok: () => g.izbran === 1 && Math.abs(osV - PI / Math.SQRT2) < 0.01 },
      { b: 'Past: x/(1+x²), stopnji se razlikujeta le za 1. Daj R nad 20: lok ne izgine, ostane πi, zato metoda odpove.', ok: () => g.izbran === 2 && R.v > 20 && lokA > 3 },
      { b: 'Prva družina: pri 1/(a+cos φ) premikaj a. En pol je vedno v enotskem krogu, drugi zunaj; šteje le notranji.', ok: () => vid.aPremik },
    ]);
    const kriz = (x, y, b) => { P.crta([[x - 0.14, y - 0.14], [x + 0.14, y + 0.14]], b, 3); P.crta([[x - 0.14, y + 0.14], [x + 0.14, y - 0.14]], b, 3); };
    P.naRisanje(() => {
      const m = M[g.izbran]; P.pocisti();
      if (m.f) {
        const r = R.v, s = Math.min(1, 4.6 / r), naPoti = Math.abs(r - 1) < 0.04;
        const os = simpson((x) => m.f([x, 0]), -r, r, 6000), lok = simpson((t) => { const e = [r * Math.cos(t), r * Math.sin(t)]; return mn(m.f(e), [-e[1], e[0]]); }, 0, PI, 4000);
        let mx = 0; for (let k = 0; k <= 400; k++) { const v = m.f([r * Math.cos(PI * k / 400), r * Math.sin(PI * k / 400)]); mx = Math.max(mx, Math.hypot(v[0], v[1])); }
        let vs = [0, 0]; if (r > 1) for (const q of m.res) vs = [vs[0] + q[0], vs[1] + q[1]]; const izrek = mn([0, 2 * PI], vs);
        lokA = Math.hypot(lok[0], lok[1]); osV = os[0]; if (g.izbran === 0 && !naPoti) { if (r < 0.9) vid.malo = true; if (r > 1.1 && lokA < 0.15) vid.lok0 = true; }
        P.crta([[-6, 0], [6, 0]], 'rgba(160,185,230,.45)', 1.5); P.crta([[0, P.yMin], [0, P.yMax]], 'rgba(160,185,230,.45)', 1.5);
        P.lik(Array.from({ length: 61 }, (_, k) => [r * s * Math.cos(PI * k / 60), r * s * Math.sin(PI * k / 60)]), 'rgba(255,197,48,.08)');
        P.crta([[-r * s, 0], [r * s, 0]], B.mod, 4); P.puscica(-0.3, 0, 0.3, 0, B.mod, 4); P.krivulja((t) => [r * s * Math.cos(t), r * s * Math.sin(t)], 0, PI, B.rde, 3, 90); P.puscica(0.2, r * s, -0.25, r * s, B.rde, 3.5);
        for (const a of m.zg) kriz(a[0] * s, a[1] * s, r > 1 ? B.zel : B.siv); for (const a of m.sp) kriz(a[0] * s, a[1] * s, B.siv);
        P.napis('−R', -r * s, 0, B.mod, 13, 'center', 0, 18); P.napis('R = ' + L.dec(r, 1), r * s, 0, B.mod, 13, 'center', 0, 18); P.napis('lok', r * s * 0.72, r * s * 0.72, B.rde, 13); P.napis(m.zg.length > 1 ? 'pola' : 'pol i', m.zg[0][0] * s, m.zg[0][1] * s, r > 1 ? B.zel : B.siv, 12, 'left', 9, -7);
        iz.pisi(`f(z) = ${m.ime.replace(/x/g, 'z')}, razlika stopenj ${m.st}\n` + (naPoti ? '<s>pol je na poti: integral ne obstaja</s>' : `∫ po osi [−R, R] = <i>${L.dec(os[0])}</i>\n∫ po loku = <s>${kz(lok)}</s>\n  ocena πR·max|f| = ${L.dec(PI * r * mx)}\nvsota = <u>${kz([os[0] + lok[0], os[1] + lok[1]])}</u>\n2πi·Σ Res = <b>${kz(izrek)}</b>\n${m.tocno ? `R → ∞: lok → 0, ∫ = ${m.tz} = ${L.dec(m.tocno)}` : '<s>lok → πi, ne izgine</s>'}`));
      } else {
        // ∫₀^2π dφ/(a + cos φ) = ∮_{|z|=1} 2 dz / (i (z² + 2az + 1)); pola z = −a ± √(a² − 1)
        const a = A.v, k = 1.5, oy = 1.9, q = Math.sqrt(a * a - 1), zn = -a + q, zu = -a - q; if (Math.abs(a - vid.a0) > 0.3) vid.aPremik = true;
        const num = simpson((t) => [1 / (a + Math.cos(t)), 0], 0, 2 * PI, 2000)[0], F = (z) => dl([0, -2], [z[0] * z[0] - z[1] * z[1] + 2 * a * z[0] + 1, 2 * z[0] * z[1] + 2 * a * z[1]]);
        const res = mn([1e-6, 0], F([zn + 1e-6, 0])), izrek = mn([0, 2 * PI], res);
        P.crta([[-6, oy], [6, oy]], 'rgba(160,185,230,.45)', 1.5); P.crta([[0, P.yMin], [0, P.yMax]], 'rgba(160,185,230,.45)', 1.5);
        P.krog(0, oy, k, B.rum, 3, 'rgba(255,197,48,.08)'); P.puscica(0.2, oy + k, -0.25, oy + k, B.rum, 3.5); P.napis('|z| = 1', k * 0.72, oy + k * 0.72, B.rum, 13);
        kriz(zn * k, oy, B.zel); kriz(zu * k, oy, B.siv); P.napis('z₁', zn * k, oy, B.zel, 13, 'center', 0, -12); P.napis('z₂', zu * k, oy, B.siv, 13, 'center', 0, -12);
        iz.pisi(`∫₀^2π dφ/(a + cos φ) = <u>${L.dec(num)}</u>\nz = e^(iφ): cos φ = (z + 1/z)/2,\ndφ = dz/(iz), pot je |z| = 1:\n∮ 2 dz / (i(z² + 2az + 1))\n<u>z₁ = ${L.dec(zn)}</u> znotraj, z₂ = ${L.dec(zu)} zunaj\nRes(z₁) = ${kz(res)}\n2πi·Res(z₁) = <b>${kz(izrek)}</b>\n2π/√(a² − 1) = ${L.dec(2 * PI / q)}`);
      }
    });
  },
};
