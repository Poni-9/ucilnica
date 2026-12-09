// Nabla kot stroj: izbereš operacijo (∇f, ∇·v, ∇×v, ∇·∇f, ∇×∇f, ∇·(∇×v)) in polje, sondo T; izhod je skalar ali vektor.
// Vsi odvodi so izračunani številsko (središčne razlike v 3D) iz izbranega polja.
export default {
  naslov: 'Nabla kot stroj: kaj gre noter, kaj pride ven',
  navodilo: 'Izberi operacijo in polje, sondo T vleci po ravnini (višino z nastaviš z drsnikom). Glej, ali je izhod število ali vektor.',
  montiraj(host, L) {
    const B = L.B, h = 0.01, os = [0, 1, 2];
    const od = (F, i) => (p) => { const a = [...p], b = [...p]; a[i] += h; b[i] -= h; const A = F(a), C = F(b); return typeof A === 'number' ? (A - C) / (2 * h) : A.map((q, k) => (q - C[k]) / (2 * h)); };
    const grad = (f) => (p) => os.map((i) => od(f, i)(p)), div = (v) => (p) => os.reduce((s, i) => s + od(v, i)(p)[i], 0);
    const rot = (v) => (p) => { const J = os.map((i) => od(v, i)(p)); return [J[1][2] - J[2][1], J[2][0] - J[0][2], J[0][1] - J[1][0]]; }; // J[i][k] = ∂v_k/∂x_i
    const SK = [{ ime: 'x²+y²+z²', f: ([x, y, z]) => x * x + y * y + z * z }, { ime: 'x·y + z²', f: ([x, y, z]) => x * y + z * z }, { ime: 'y·sin x', f: ([x, y]) => y * Math.sin(x) }];
    const VE = [{ ime: '(−y, x, 0)', f: ([x, y]) => [-y, x, 0] }, { ime: '(x, y, z)', f: ([x, y, z]) => [x, y, z] }, { ime: '(y², xz, xy)', f: ([x, y, z]) => [y * y, x * z, x * y] }];
    const OP = [
      { ime: '∇f', vh: 's', iz: 'v', r: grad, opis: 'grad f = (f_x; f_y; f_z)' },
      { ime: '∇·v', vh: 'v', iz: 's', r: div, opis: 'div v = ∂v₁/∂x + ∂v₂/∂y + ∂v₃/∂z' },
      { ime: '∇×v', vh: 'v', iz: 'v', r: rot, opis: 'rot v (vektorski produkt)' },
      { ime: '∇·∇f', vh: 's', iz: 's', r: (f) => div(grad(f)), opis: 'Δf = f_xx + f_yy + f_zz' },
      { ime: '∇×∇f', vh: 's', iz: 'v', r: (f) => rot(grad(f)), opis: 'rot(grad f)' },
      { ime: '∇·(∇×v)', vh: 'v', iz: 's', r: (v) => div(rot(v)), opis: 'div(rot v)' },
    ];
    const videno = new Set(), osvezi = () => { const s = OP[go.izbran].vh === 's'; es.style.display = s ? '' : 'none'; ev.style.display = s ? 'none' : ''; };
    const go = L.gumbi(OP.map((o) => o.ime), osvezi), gs = L.gumbi(SK.map((p) => p.ime)), es = host.lastElementChild, gv = L.gumbi(VE.map((p) => p.ime)), ev = host.lastElementChild;
    const P = L.platno({ visina: 300, x: [-3, 3] }), dz = L.drsnik({ oznaka: 'z', min: -2, max: 2, korak: 0.5, vrednost: 0, mest: 1 }), iz = L.izpis(); osvezi();
    const T = P.vlecljiva({ x: 1.5, y: -1, r: 13, omeji: (p) => { p.x = L.cl(Math.round(p.x * 4) / 4, -2.5, 2.5); p.y = L.cl(Math.round(p.y * 4) / 4, -2, 2); } });
    let izh = 0; const je = (a, b, t = 0.08) => a.every((q, i) => Math.abs(q - b[i]) < t);
    L.naloge([
      { b: 'Izberi ∇f na f = x²+y²+z² in postavi T v (1; 1; 0). Izhod je vektor (2; 2; 0) = (2x; 2y; 2z).', ok: () => go.izbran === 0 && gs.izbran === 0 && je(izh, [2, 2, 0]) },
      { b: 'Na v = (−y, x, 0) preizkusi ∇·v in ∇×v. Skalarni produkt da število 0, vektorski da vektor (0; 0; 2).', ok: () => videno.has('1-0') && videno.has('2-0') },
      { b: 'Dvakrat nabla: ∇·∇f na f = x²+y²+z² da skalar 2 + 2 + 2 = 6 v vsaki točki. Premakni T.', ok: () => go.izbran === 3 && gs.izbran === 0 && T.premik && Math.abs(izh - 6) < 0.01 },
      { b: 'Past: ∇×∇f in ∇·(∇×v) sta vedno nič. Preveri oboje na zadnjem polju (y·sin x oziroma (y², xz, xy)).', ok: () => videno.has('4-2') && videno.has('5-2') },
    ]);
    P.naRisanje(() => {
      const o = OP[go.izbran], sk = o.vh === 's', polje = sk ? SK[gs.izbran] : VE[gv.izbran], z = dz.v, p = [T.x, T.y, z]; P.pocisti(); videno.add(go.izbran + '-' + (sk ? gs.izbran : gv.izbran));
      if (sk) { const d = 0.5; let mx = 1e-9; for (let x = -3; x < 3; x += d) for (let y = -3; y < 3; y += d) mx = Math.max(mx, Math.abs(polje.f([x + d / 2, y + d / 2, z])));
        for (let x = -3; x < 3; x += d) for (let y = -3; y < 3; y += d) { const q = polje.f([x + d / 2, y + d / 2, z]) / mx; P.lik([[x, y], [x + d, y], [x + d, y + d], [x, y + d]], q >= 0 ? `rgba(255,120,90,${0.55 * q})` : `rgba(90,150,255,${-0.55 * q})`); } }
      P.mreza(1);
      if (!sk) for (let x = -2.5; x <= 2.5; x += 1) for (let y = -2.5; y <= 2.5; y += 1) { const [a, b] = polje.f([x, y, z]), m = Math.hypot(a, b) || 1, d = Math.min(0.8, m * 0.25); P.puscica(x - a / m * d / 2, y - b / m * d / 2, x + a / m * d / 2, y + b / m * d / 2, 'rgba(110,168,255,.6)', 2); }
      izh = o.r(polje.f)(p); let vr;
      if (o.iz === 'v') { const m = 0.3, n = Math.hypot(...izh); P.puscica(T.x, T.y, T.x + m * izh[0], T.y + m * izh[1], B.rum, 4);
        if (Math.abs(izh[2]) > 0.02) { const r = Math.min(0.75, 0.22 + 0.1 * Math.abs(izh[2])); P.krog(T.x, T.y, r, B.rum, 2.5); P.napis(izh[2] > 0 ? '⊙ k tebi' : '⊗ stran', T.x, T.y - r, B.rum, 12, 'center', 0, 16); }
        vr = `<b>izhod: VEKTOR (${izh.map((q) => L.dec(q)).join('; ')})</b>` + (n < 0.005 ? '<br><u>ničelni vektor – velja za vsako polje</u>' : ''); }
      else { P.krog(T.x, T.y, Math.min(0.9, 0.2 + 0.09 * Math.abs(izh)), izh > 0.005 ? B.zel : izh < -0.005 ? B.rde : B.siv, 2.5, 'rgba(255,255,255,.08)'); P.napis(L.dec(izh, 1), T.x, T.y, B.bela, 15, 'center', 0, -22);
        vr = `<b>izhod: SKALAR ${L.dec(izh)}</b>` + (go.izbran === 5 && Math.abs(izh) < 0.005 ? '<br><u>nič – velja za vsako polje</u>' : ''); }
      P.risiVlecljive(); if (sk) P.napis('barva: f (rdeče +, modro −)', -2.9, P.yMin, B.siv, 11, 'left', 4, -8);
      iz.pisi(`vhod: ${sk ? 'SKALAR f = ' : 'VEKTOR v = '}${polje.ime}<br><i>${o.ime}: ${o.opis}</i><br>T = (${L.dec(T.x)}; ${L.dec(T.y)}; ${L.dec(z, 1)})<br>${vr}`);
    });
  },
};
