// Ploskovni integral 1. vrste: ploskev r(u,v) = (u, v, k(u²+v²)/2) nad D = [−1,1]² razrežeš na n² parcel.
// Σ f(Tᵢ)·pl(Sᵢ) (Tᵢ = sredina parcele, pl(Sᵢ) ≈ √(EG−F²)·ΔuΔv) → ∬_D f(r(u,v)) √(EG−F²) du dv.
export default {
  naslov: 'Razreži ploskev na parcele in seštej',
  navodilo: 'S k nastavi strmino ploskve, z n število parcel, z u in v premikaj točko. Rumena puščica je r_u × r_v: njena dolžina je faktor površine. Pogled vrtiš s prstom.',
  async montiraj(host, L) {
    const S = await L.prizor3d({ visina: 300, razdalja: 6.2, cilj: [0, 0.55, 0], nagib: 0.6 }), { THREE } = S; S.osi(1.7);
    const F = [{ ime: 'f = 1 (površina)', f: () => 1 }, { ime: 'ρ = 1 + z (masa)', f: (x, y, z) => 1 + z }];
    const gf = L.gumbi(F.map((p) => p.ime));
    const dk = L.drsnik({ oznaka: 'k', min: 0, max: 2, korak: 0.1, vrednost: 1, mest: 1 }), dn = L.drsnik({ oznaka: 'n', min: 1, max: 12, korak: 1, vrednost: 2, mest: 0 });
    const du = L.drsnik({ oznaka: 'u', min: -1, max: 1, korak: 0.1, vrednost: 0.5, mest: 1 }), dv = L.drsnik({ oznaka: 'v', min: -1, max: 1, korak: 0.1, vrednost: -0.3, mest: 1 });
    let obrnjeno = false, videlObrat = false, deli = [], kljuc = '', kP = '', prava = 1, vs = 0, fak = 1;
    L.gumb('Obrni stran ploskve', () => { obrnjeno = !obrnjeno; videlObrat = true; }); const iz = L.izpis();
    const zf = (x, y, k) => k * (x * x + y * y) / 2, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    // odvoda parametrizacije, E, F, G in faktor na dva načina: √(EG−F²) in |r_u × r_v|
    const odv = (u, v, k) => { const ru = [1, 0, k * u], rv = [0, 1, k * v], n = [ru[1] * rv[2] - ru[2] * rv[1], ru[2] * rv[0] - ru[0] * rv[2], ru[0] * rv[1] - ru[1] * rv[0]], E = dot(ru, ru), Fm = dot(ru, rv), G = dot(rv, rv); return { ru, rv, n, E, Fm, G, fak: Math.sqrt(E * G - Fm * Fm), nn: Math.hypot(...n) }; };
    const vsota = (n, k, f) => { let s = 0; const d = 2 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = -1 + (i + 0.5) * d, v = -1 + (j + 0.5) * d; s += f(u, v, zf(u, v, k)) * odv(u, v, k).fak * d * d; } return s; };
    const pu = S.puscica('#ff6b6b'), pv = S.puscica('#3ecf8e'), pn = S.puscica('#ffc530', 0.055), tocka = S.krogla('#ffffff', 0.07);
    const parcela = S.dodaj(new THREE.PlaneGeometry(1, 1, 6, 6), new THREE.MeshBasicMaterial({ color: '#ffc530', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })); parcela.frustumCulled = false;
    const zgradi = (k, n) => { deli.forEach((m) => { S.sc.remove(m); m.geometry?.dispose(); }); const pred = new Set(S.sc.children);
      S.ploskev((x, y) => zf(x, y, k), { x: [-1, 1], y: [-1, 1], n: 24, barva: '#3f7fd8', mreza: false });
      for (let i = 0; i <= n; i++) { const c = -1 + 2 * i / n, a = [], b = []; for (let j = 0; j <= 24; j++) { const s = -1 + j / 12; a.push(S.v(c, s, zf(c, s, k) + 0.012)); b.push(S.v(s, c, zf(s, c, k) + 0.012)); } S.crta(a, '#ffffff'); S.crta(b, '#ffffff'); }
      deli = S.sc.children.filter((c) => !pred.has(c)); };
    L.naloge([
      { b: 'Nastavi k = 0: ploskev je ravna, faktor površine je 1 in ∬ dS = pl(D) = 4.', ok: () => dk.v === 0 && gf.izbran === 0 && Math.abs(prava - 4) < 0.01 },
      { b: 'Pri f = 1 in k ≥ 1 povečuj n, dokler se vsota od integrala ne razlikuje za manj kot 0,3 %.', ok: () => gf.izbran === 0 && dk.v >= 1 && dn.v >= 2 && Math.abs(vs - prava) / prava < 0.003 },
      { b: 'Pri k = 1 poišči točko z največjim faktorjem √(EG−F²) = √3 ≈ 1,73. Tam je ploskev najbolj strma.', ok: () => dk.v === 1 && Math.abs(fak - Math.sqrt(3)) < 0.03 },
      { b: 'Past: obrni stran ploskve. Normala se obrne, integral 1. vrste pa ostane enak (šteje le dolžina |r_u × r_v|).', ok: () => videlObrat },
    ]);
    S.naRisanje(() => {
      const k = dk.v, n = dn.v, u = du.v, v = dv.v, f = F[gf.izbran].f, zn = obrnjeno ? -1 : 1;
      if (k + '|' + n !== kljuc) { kljuc = k + '|' + n; zgradi(k, n); }
      if (k + '|' + gf.izbran !== kP) { kP = k + '|' + gf.izbran; prava = vsota(160, k, f); }
      const o = odv(u, v, k), z = zf(u, v, k), T = S.v(u, v, z); fak = o.fak; vs = vsota(n, k, f);
      tocka.position.copy(T); pu.postavi(T, T.clone().add(S.v(...o.ru).multiplyScalar(0.7))); pv.postavi(T, T.clone().add(S.v(...o.rv).multiplyScalar(0.7))); pn.postavi(T, T.clone().add(S.v(...o.n).multiplyScalar(0.7 * zn)));
      const d = 2 / n, i = Math.min(n - 1, Math.floor((u + 1) / d)), j = Math.min(n - 1, Math.floor((v + 1) / d)), p = parcela.geometry.attributes.position;
      for (let q = 0; q < p.count; q++) { const x = -1 + (i + (q % 7) / 6) * d, y = -1 + (j + Math.floor(q / 7) / 6) * d; p.setXYZ(q, x, zf(x, y, k) + 0.02, -y); } p.needsUpdate = true;
      iz.pisi(`r = (u; v; k(u²+v²)/2), D = [−1,1]²<br><s>E = ${L.dec(o.E)}</s>  F = ${L.dec(o.Fm)}  <u>G = ${L.dec(o.G)}</u><br><b>√(EG−F²) = ${L.dec(o.fak)}</b>   |r_u × r_v| = ${L.dec(o.nn)}<br>Σ f(Tᵢ)·pl(Sᵢ), ${n * n} parcel: <i>${L.dec(vs, 3)}</i><br>∬_S f dS = <b>${L.dec(prava, 3)}</b>   razlika ${L.dec(Math.abs(vs - prava) / prava * 100, 1)} %<br>stran: ${obrnjeno ? 'spodnja' : 'zgornja'} (vrednost enaka)`);
    });
  },
};
