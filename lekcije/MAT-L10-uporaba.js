// Uporaba dvojnega integrala: nad enotskim kvadratom D je zgornji graf f₁ in dno f₂ = c. Ploščina D, prostornina med grafoma, površina grafa; ploskvica in njena senca.
export default {
  naslov: 'Nagni streho nad kvadratom',
  navodilo: 'Z drsniki nagni zgornjo ploskev, dvigni dno in premikaj rumeno ploskvico. Njena senca na dnu je vedno enako velika, ploskvica sama pa raste s faktorjem √(1 + fₓ² + fᵧ²). Pogled vrtiš s prstom.',
  async montiraj(host, L) {
    const PL = [{ ime: 'ravnina', zapis: 'z = 2 + a·(x − ½)', f: (x, a) => 2 + a * (x - 0.5), fx: (x, a) => a }, { ime: 'žleb', zapis: 'z = 2 + a·(x² − x)', f: (x, a) => 2 + a * (x * x - x), fx: (x, a) => a * (2 * x - 1) }];
    const N = 20, d = 0.24, g = L.gumbi(PL.map((p) => p.ime));
    const S = await L.prizor3d({ visina: 320, razdalja: 5.8, cilj: [0.5, 1.15, -0.5], kot: -0.6, nagib: 0.62 }), { THREE } = S; S.osi(1.6);
    const a = L.drsnik({ oznaka: 'a', min: 0, max: 2, korak: 0.05, vrednost: 0.6 }), c = L.drsnik({ oznaka: 'dno c', min: 0, max: 1, korak: 0.05, vrednost: 0.3 }), x0 = L.drsnik({ oznaka: 'x', min: 0.15, max: 0.85, korak: 0.01, vrednost: 0.7 }), iz = L.izpis();
    const streha = S.dodaj(new THREE.PlaneGeometry(1, 1, N, N), new THREE.MeshStandardMaterial({ color: '#3f7fd8', emissive: '#1c4a94', emissiveIntensity: 0.6, side: THREE.DoubleSide, roughness: 0.55, transparent: true, opacity: 0.85 }));
    const dno = S.dodaj(new THREE.PlaneGeometry(1, 1), S.steklo('#9fb4d8', 0.35)), senca = S.dodaj(new THREE.PlaneGeometry(d, d), S.snov('#8a6a12', { side: THREE.DoubleSide }));
    const ploskvica = S.dodaj(new THREE.PlaneGeometry(d, d), new THREE.MeshStandardMaterial({ color: '#ffc530', emissive: '#ffc530', emissiveIntensity: 0.35, side: THREE.DoubleSide }));
    const robovi = [0, 1, 2, 3].map(() => S.crta([S.v(0, 0, 0), S.v(0, 0, 1)], '#93a1b8')), zarki = [0, 1, 2, 3].map(() => S.crta([S.v(0, 0, 0), S.v(0, 0, 1)], '#ffc530')), pn = S.puscica('#ffc530', 0.03);
    let V = 0, Pov = 0, fak = 1;
    L.naloge([
      { b: 'Primer s kartice: z = 2 brez nagiba (a = 0) in dno c = 0. Prostornina je 2, površina zgornje ploskve 1.', ok: () => a.v === 0 && c.v === 0 },
      { b: 'Nagni ravnino na a = 1: površina zraste na √2 ≈ 1,41, ploščina projekcije D ostane 1.', ok: () => g.izbran === 0 && Math.abs(Pov - Math.SQRT2) < 0.03 },
      { b: 'Dvigni dno na c = 1: prostornina med grafoma je ∬(f₁ − f₂), torej za 1 manjša kot pri c = 0.', ok: () => c.v === 1 },
      { b: 'Past: površina ni ploščina projekcije. Na žlebu z a ≥ 1 poišči ploskvico, ki ima kljub temu faktor 1 (vodoravna, fₓ = 0).', ok: () => g.izbran === 1 && a.v >= 1 && fak < 1.003 },
    ]);
    S.naRisanje(() => {
      const p = PL[g.izbran], A = a.v, C = c.v, q = streha.geometry.attributes.position;
      for (let i = 0; i < q.count; i++) { const x = (i % (N + 1)) / N, y = 1 - Math.floor(i / (N + 1)) / N; q.setXYZ(i, x, p.f(x, A), -y); } q.needsUpdate = true; streha.geometry.computeVertexNormals();
      const k = dno.geometry.attributes.position; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([x, y], i) => k.setXYZ(i, x, C, -y)); k.needsUpdate = true;
      [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([x, y], i) => robovi[i].geometry.setFromPoints([S.v(x, y, C), S.v(x, y, p.f(x, A))]));
      // Riemannovi vsoti po mreži N × N (sredine celic): prostornina in površina
      V = 0; Pov = 0; for (let i = 0; i < N; i++) { const x = (i + 0.5) / N; V += (p.f(x, A) - C) / N; Pov += Math.sqrt(1 + p.fx(x, A) ** 2) / N; }
      // ploskvica: tangentni paralelogram nad kvadratkom d × d s središčem (x, ½), in njena senca na dnu
      const x = x0.v, fx = p.fx(x, A), z = p.f(x, A) + 0.012; fak = Math.sqrt(1 + fx * fx);
      const pp = ploskvica.geometry.attributes.position, ss = senca.geometry.attributes.position;
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([u, w], i) => { const X = x + u * d / 2, Y = 0.5 + w * d / 2, Z = z + fx * u * d / 2; pp.setXYZ(i, X, Z, -Y); ss.setXYZ(i, X, C + 0.012, -Y); zarki[i].geometry.setFromPoints([S.v(X, Y, C), S.v(X, Y, Z)]); });
      pp.needsUpdate = ss.needsUpdate = true; ploskvica.geometry.computeVertexNormals();
      const T = S.v(x, 0.5, z); pn.postavi(T, T.clone().add(S.v(-fx, 0, 1).normalize().multiplyScalar(0.7)));
      iz.pisi(`f₁: ${p.zapis}, f₂ = c\nploščina D = ∬ 1 dxdy = 1,00\nprostornina = ∬(f₁−f₂) dxdy = <b>${L.dec(V)}</b>\npovršina = ∬√(1+fₓ²+fᵧ²) dxdy = <b>${L.dec(Pov)}</b>\nploskvica: fₓ = ${L.dec(fx)}, fᵧ = 0\nploskvica : senca = <u>${L.dec(fak)}</u>`);
    });
  },
};
