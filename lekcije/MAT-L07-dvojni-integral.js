// Dvojni integral kot limita integralskih vsot: D = [0,1]² razdeliš na parcele, nad vsako stoji stolpec višine m_i, f(x_i, y_i) ali M_i. Spodnja ≤ izbrana ≤ zgornja; razlika gre proti 0 le, če se premer parcel manjša.
export default {
  naslov: 'Zloži stolpce pod ploskev',
  navodilo: 'Z n drobiš kvadrat D = [0, 1]² na parcele. Zadnja vrsta gumbov določi višino stolpcev (minimum, vrednost v izbrani točki, maksimum), drsnik t premika izbrano točko po parceli. Pogled vrtiš s prstom.',
  async montiraj(host, L) {
    const FU = [{ ime: 'f = 2', f: () => 2 }, { ime: 'f = 1 + x² + y²', f: (x, y) => 1 + x * x + y * y }], VIS = ['mᵢ (min)', 'f(xᵢ, yᵢ)', 'Mᵢ (max)'], BAR = ['#3ecf8e', '#ffc530', '#ff6b6b'], K = 3;
    const S = await L.prizor3d({ visina: 320, razdalja: 9.2, cilj: [1.5, 1.1, -1.5], kot: -0.55, nagib: 0.5 }), { THREE } = S;
    S.crta([S.v(0, 0, 0), S.v(3.4, 0, 0)], '#ff6b6b'); S.crta([S.v(0, 0, 0), S.v(0, 3.4, 0)], '#3ecf8e'); S.crta([S.v(0, 0, 0), S.v(0, 0, 3.3)], '#6ea8ff');
    const gf = L.gumbi(FU.map((p) => p.ime), null, 1), gd = L.gumbi(['mreža n × n', 'trakovi n × 1']), gv = L.gumbi(VIS, null, 1);
    const dn = L.drsnik({ oznaka: 'n', min: 1, max: 16, korak: 1, vrednost: 3, mest: 0 }), dt = L.drsnik({ oznaka: 't', min: 0, max: 1, korak: 0.05, vrednost: 0.5 }), iz = L.izpis();
    let kljuc = '', stolpci = [], plo = [], izbF = -1, sp = 0, zg = 0, izb = 0, nVid = new Set(), tVid = false; const kocka = new THREE.BoxGeometry(1, 1, 1), tocno = FU.map((p) => { let s = 0; for (let i = 0; i < 200; i++) for (let j = 0; j < 200; j++) s += p.f((i + 0.5) / 200, (j + 0.5) / 200); return s / 40000; });
    L.naloge([
      { b: 'Izberi f = 2 in preizkusi vsaj tri različne n. Vsota je vedno 2·Σwᵢ = 2·pl(D) = 2, ne glede na delitev.', ok: () => gf.izbran === 0 && nVid.size >= 3 },
      { b: 'Pri f = 1 + x² + y² in mreži n × n povečaj n, da pade razlika (zgornja − spodnja) pod 0,3.', ok: () => gf.izbran === 1 && gd.izbran === 0 && zg - sp < 0.3 },
      { b: 'Pri n vsaj 8 izberi višino f(xᵢ, yᵢ) in premikaj t: vsota ostane ujeta med spodnjo in zgornjo, izbira točk v limiti ni pomembna.', ok: () => gf.izbran === 1 && gv.izbran === 1 && dn.v >= 8 && tVid },
      { b: 'Past: preklopi na trakove n × 1 in daj n = 16. Parcel je veliko, a njihov premer ostane nad 1, zato razlika ne pade pod 1.', ok: () => gf.izbran === 1 && gd.izbran === 1 && dn.v >= 16 },
    ]);
    S.naRisanje(() => {
      const p = FU[gf.izbran], n = dn.v, t = dt.v, ny = gd.izbran ? 1 : n, k = [gf.izbran, gd.izbran, gv.izbran, n, t].join('|');
      if (gf.izbran === 0) nVid.add(n); if (dn.v >= 8 && gv.izbran === 1 && Math.abs(t - 0.5) > 0.2) tVid = true; if (k === kljuc) return; kljuc = k;
      if (izbF !== gf.izbran) { izbF = gf.izbran; plo.forEach((o) => S.sc.remove(o)); const pred = new Set(S.sc.children), me = S.ploskev((X, Y) => p.f(X / K, Y / K), { x: [0, K], y: [0, K], barva: '#6ea8ff' }); me.material.opacity = 0.22; me.material.depthWrite = false; plo = S.sc.children.filter((c) => !pred.has(c)); }
      stolpci.forEach((o) => { S.sc.remove(o); }); stolpci = []; const mat = S.snov(BAR[gv.izbran], { transparent: true, opacity: 0.92 }), dx = 1 / n, dyy = 1 / ny; sp = zg = izb = 0; let mxR = 0;
      for (let i = 0; i < n; i++) for (let j = 0; j < ny; j++) { let mi = Infinity, Mi = -Infinity; for (let a = 0; a <= 6; a++) for (let b = 0; b <= 6; b++) { const v = p.f((i + a / 6) * dx, (j + b / 6) * dyy); mi = Math.min(mi, v); Mi = Math.max(Mi, v); }
        const fi = p.f((i + t) * dx, (j + t) * dyy), w = dx * dyy; sp += mi * w; zg += Mi * w; izb += fi * w; mxR = Math.max(mxR, Mi - mi); const h = [mi, fi, Mi][gv.izbran];
        const me = new THREE.Mesh(kocka, mat); me.scale.set(K * dx * 0.94, h, K * dyy * 0.94); me.position.copy(S.v(K * (i + 0.5) * dx, K * (j + 0.5) * dyy, h / 2)); S.sc.add(me); stolpci.push(me); }
      iz.pisi(`parcel ${n * ny}, wᵢ = ${L.dec(dx * dyy, 3)}, premer ${L.dec(Math.hypot(dx, dyy))}\n<u>spodnja ${L.dec(sp, 3)}</u> ≤ <b>izbrana ${L.dec(izb, 3)}</b> ≤ <s>zgornja ${L.dec(zg, 3)}</s>\nrazlika <b>${L.dec(zg - sp, 3)}</b> ≤ max(Mᵢ−mᵢ)·pl(D) = ${L.dec(mxR, 3)}\n<i>∬_D f dx dy = ${L.dec(tocno[gf.izbran], 3)}</i>`);
    });
  },
};
