// Ločna dolžina prostorske krivulje: vijačnica r(t) = (a cos t, a sin t, b t); ℓ = ∫|ṙ|dt proti tetivi med krajiščema.
export default {
  naslov: 'Izmeri vijačnico z vrvico',
  navodilo: 'Z drsniki nastavi polmer a, vzpon b in konec T vijačnice. Rumena puščica je hitrost ṙ v končni točki, rdeča je tetiva med krajiščema. Pogled vrtiš s prstom.',
  async montiraj(host, L) {
    const S = await L.prizor3d({ visina: 330, razdalja: 16, cilj: [0, 2.6, 0], nagib: 0.35 }); S.osi(2.6);
    const sa = L.drsnik({ oznaka: 'a', min: 0, max: 2, korak: 0.05, vrednost: 1.5 }), sb = L.drsnik({ oznaka: 'b', min: 0, max: 0.5, korak: 0.05, vrednost: 0.3 }), sT = L.drsnik({ oznaka: 'T', min: 0.5, max: 12.6, korak: 0.1, vrednost: 4, mest: 1 }), iz = L.izpis();
    const { THREE } = S, M = 120, r = (a, b, t) => S.v(a * Math.cos(t), a * Math.sin(t), b * t);
    const cev = S.dodaj(new THREE.BufferGeometry(), S.snov('#6ea8ff', { emissive: '#6ea8ff', emissiveIntensity: 0.35 })), tet = S.puscica('#ff6b6b', 0.035), ph = S.puscica('#ffc530', 0.05), k0 = S.krogla('#ffffff', 0.1), k1 = S.krogla('#ffc530', 0.12);
    let a = 1.5, b = 0.3, T = 4, l = 0, te = 0;
    L.naloge([
      { b: 'Zavrti pogled, da vidiš vijačnico od zgoraj in od strani.', ok: () => S.zavrten },
      { b: 'Nastavi b = 0 in T ≈ 6,3 (cel krog). Krajišči se stakneta, tetiva je skoraj 0, dolžina pa 2πa: dolžina loka ni razdalja med krajiščema.', ok: () => b === 0 && a >= 0.5 && T > 5 && te < 0.2 },
      { b: 'Nastavi a = 0 (b nad 0): krivulja je daljica. Samo tu je ℓ enaka tetivi.', ok: () => a === 0 && b > 0 },
      { b: 'Nastavi a, b in T tako, da bo ℓ = 10 (±0,2).', ok: () => Math.abs(l - 10) < 0.2 },
    ]);
    S.naRisanje(() => {
      const nov = a !== sa.v || b !== sb.v || T !== sT.v || !cev.geometry.attributes.position; a = sa.v; b = sb.v; T = sT.v; const p0 = r(a, b, 0), p1 = r(a, b, T);
      if (nov) { cev.geometry.dispose(); cev.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: M + 1 }, (_, i) => r(a, b, T * i / M).add(S.v(0, 0, i * 1e-6)))), 240, 0.045, 6); }
      S.cilj.set(0, b * T / 2, 0); S.razdalja = 5.5 + 1.5 * Math.max(b * T, 2 * a, 1.5);
      k0.position.copy(p0); k1.position.copy(p1); tet.postavi(p0, p1); ph.postavi(p1, p1.clone().add(S.v(-a * Math.sin(T), a * Math.cos(T), b)));
      const hit = (t) => Math.hypot(-a * Math.sin(t), a * Math.cos(t), b); let sim = hit(0) + hit(T); for (let i = 1; i < 200; i++) sim += (i % 2 ? 4 : 2) * hit(T * i / 200); l = sim * T / 600;
      te = p0.distanceTo(p1);
      iz.pisi(`r(t) = (a cos t; a sin t; b t)<br><b>|ṙ| = √(a²+b²) = ${L.dec(hit(T))}</b>   t ∈ [0; T]<br><b>ℓ = ∫|ṙ|dt = ${L.dec(l)}</b>   (|ṙ|·T = ${L.dec(Math.hypot(a, b) * T)})<br><s>tetiva |r(T)−r(0)| = |∫ṙdt| = ${L.dec(te)}</s>`);
    });
  },
};
