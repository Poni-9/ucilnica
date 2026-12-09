// Stokesov izrek: zanka C (krožnica, R = 1,5, v ravnini xy) in opna S nad njo, z = h(1 − (x²+y²)/R²). Opno napihuješ z drsnikom h.
// Kroženje ∮_C v·dr (številsko po robu) in pretok rotorja ∬_S rot v·n dS (številsko po opni, normala grafa (−z_x, −z_y, 1)) se računata ločeno.
export default {
  naslov: 'Napihni opno na zanki',
  navodilo: 'S h napihni ali vboči opno, ki je vpeta na rumeno zanko C. Rdeče puščice so rot v, rumene normala n, bela kroglica hodi po robu. Primerjaj kroženje po robu s pretokom rotorja skozi opno.',
  async montiraj(host, L) {
    const S = await L.prizor3d({ visina: 310, razdalja: 7.6, cilj: [0, 0.3, 0], nagib: 0.5 }), { THREE } = S, R = 1.5; S.osi(2.3);
    const POLJA = [
      { ime: '(−y, x, 0)', v: (x, y) => [-y, x, 0], rot: () => [0, 0, 2], rs: '(0; 0; 2)' },
      { ime: '(0, x(1+z), 0)', v: (x, y, z) => [0, x * (1 + z), 0], rot: (x, y, z) => [-x, 0, 1 + z], rs: '(−x; 0; 1+z)' },
      { ime: 'grad(xy)', v: (x, y) => [y, x, 0], rot: () => [0, 0, 0], rs: '(0; 0; 0)' },
    ];
    const gp = L.gumbi(POLJA.map((p) => p.ime)), dh = L.drsnik({ oznaka: 'h', min: -1.5, max: 2, korak: 0.1, vrednost: 0.5, mest: 1 });
    let smer = 1, nor = 1, neskl = false, kroz = 0, pret = 0;
    L.gumb('Obrni normalo n', () => { nor = -nor; }); L.gumb('Obrni smer hoje po C', () => { smer = -smer; }); const iz = L.izpis();
    const g = (x, y, h) => h * (1 - (x * x + y * y) / (R * R)), nrm = (x, y, h) => [2 * h * x / (R * R), 2 * h * y / (R * R), 1];   // (−z_x, −z_y, 1)
    const geo = new THREE.RingGeometry(0.0001, R, 40, 12), pos = geo.attributes.position, xy = Array.from({ length: pos.count }, (_, i) => [pos.getX(i), pos.getY(i)]);
    const opna = S.dodaj(geo, new THREE.MeshBasicMaterial({ color: '#6ea8ff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); opna.frustumCulled = false;
    const zica = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.22 })); zica.frustumCulled = false; S.sc.add(zica);
    S.crta(Array.from({ length: 81 }, (_, i) => S.v(R * Math.cos(i / 40 * Math.PI), R * Math.sin(i / 40 * Math.PI), 0)), '#ffc530');
    const TO = [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]], pN = TO.map(() => S.puscica('#ffc530', 0.035)), pR = TO.map(() => S.puscica('#ff6b6b', 0.04)), pV = Array.from({ length: 8 }, () => S.puscica('#6ea8ff', 0.03));
    const hodec = S.krogla('#ffffff', 0.11), pH = S.puscica('#ffffff', 0.035); let kot = 0, zadnji = 0;
    L.naloge([
      { b: 'Pri (−y, x, 0) napihni opno do h ≥ 1,5. Ploskev se spremeni, kroženje po robu in pretok rotorja ostaneta enaka.', ok: () => gp.izbran === 0 && dh.v >= 1.5 && smer * nor > 0 && Math.abs(kroz - pret) < 0.05 },
      { b: 'Izberi (0, x(1+z), 0), kjer se rotor po prostoru spreminja, in opno vboči navzdol (h ≤ −1). Še vedno enako.', ok: () => gp.izbran === 1 && dh.v <= -1 && smer * nor > 0 && Math.abs(kroz - pret) < 0.05 },
      { b: 'Past: obrni samo normalo. Predznaka se ne ujemata več. Popravi tako, da obrneš še smer hoje po robu.', ok: () => neskl && smer < 0 && nor < 0 },
      { b: 'Izberi gradientno polje grad(xy): rot v = 0, zato je kroženje po vsaki sklenjeni zanki 0.', ok: () => gp.izbran === 2 && Math.abs(kroz) < 0.01 },
    ]);
    S.naRisanje((t) => {
      const dt = Math.min(0.05, t - zadnji); zadnji = t; const p = POLJA[gp.izbran], h = dh.v;
      for (let i = 0; i < pos.count; i++) pos.setXYZ(i, xy[i][0], g(xy[i][0], xy[i][1], h), -xy[i][1]); pos.needsUpdate = true;
      kroz = 0; for (let i = 0, N = 240; i < N; i++) { const a = (i + 0.5) / N * 2 * Math.PI, v = p.v(R * Math.cos(a), R * Math.sin(a), 0); kroz += smer * (-v[0] * Math.sin(a) + v[1] * Math.cos(a)) * R * 2 * Math.PI / N; }
      pret = 0; for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) { const r = (i + 0.5) / 60 * R, a = (j + 0.5) / 60 * 2 * Math.PI, x = r * Math.cos(a), y = r * Math.sin(a), ro = p.rot(x, y, g(x, y, h)), n = nrm(x, y, h); pret += nor * (ro[0] * n[0] + ro[1] * n[1] + ro[2] * n[2]) * r * (R / 60) * (2 * Math.PI / 60); }
      if (smer * nor < 0 && Math.abs(kroz) > 0.5) neskl = true;
      TO.forEach(([x, y], i) => { const z = g(x, y, h), T = S.v(x, y, z), n = nrm(x, y, h), dl = Math.hypot(...n), ro = p.rot(x, y, z); pN[i].postavi(T, T.clone().add(S.v(...n).multiplyScalar(nor * 0.7 / dl))); pR[i].postavi(T, T.clone().add(S.v(...ro).multiplyScalar(0.4))); });
      pV.forEach((pu, i) => { const a = i * Math.PI / 4, x = R * Math.cos(a), y = R * Math.sin(a), T = S.v(x, y, 0); pu.postavi(T, T.clone().add(S.v(...p.v(x, y, 0)).multiplyScalar(0.4))); });
      kot += smer * dt * 0.9; const H = S.v(R * Math.cos(kot), R * Math.sin(kot), 0); hodec.position.copy(H); pH.postavi(H, H.clone().add(S.v(-Math.sin(kot), Math.cos(kot), 0).multiplyScalar(0.75 * smer)));
      const skl = smer * nor > 0;
      iz.pisi(`v = ${p.ime}   <s>rot v = ${p.rs}</s><br><b>∮_C v·dr = ${L.dec(kroz)}</b>   hoja: ${smer > 0 ? 'x → y' : 'y → x'}<br><b>∬_S rot v·n dS = ${L.dec(pret)}</b>   n: ${nor > 0 ? 'gor' : 'dol'}<br>${skl ? '<u>orientaciji skladni (S je pri hoji na levi): enako ✓</u>' : '<s>orientaciji neskladni: nasprotni predznak ✗</s>'}`);
    });
  },
};
