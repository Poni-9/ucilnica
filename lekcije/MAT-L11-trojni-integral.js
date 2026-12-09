// Trojni integral: telo razrežeš na n³ kock, vsota Σ f(Pᵢ)·V(Vᵢ) → ∭ f dV. Rumeni stolpec kaže notranji integral po z, zelena črta meje za y pri izbranem x.
export default {
  naslov: 'Sestavi telo iz kock',
  navodilo: 'Z drsnikom n drobi telo na kocke: šteje vsaka, ki ima središče Pᵢ v telesu. Z drsnikoma x in y premikaj rumeni stolpec in glej, kako se meje za y in z spreminjajo. Pogled vrtiš s prstom.',
  async montiraj(host, L) {
    const TE = [
      { ime: 'kvader 2×3×4', ym: () => 3, zm: () => 4, ymz: '3', zmz: '4', pot: [[0, 0, 0], [2, 0, 0], [2, 3, 0], [0, 3, 0], [0, 0, 0], [0, 0, 4], [2, 0, 4], [2, 0, 0], [2, 0, 4], [2, 3, 4], [2, 3, 0], [2, 3, 4], [0, 3, 4], [0, 3, 0], [0, 3, 4], [0, 0, 4]] },
      { ime: 'klin', ym: (x) => 3 - 1.5 * x, zm: (x, y) => 4 - 2 * x - 4 * y / 3, ymz: '3 − 1,5x', zmz: '4 − 2x − 4y/3', pot: [[0, 0, 0], [2, 0, 0], [0, 3, 0], [0, 0, 0], [0, 0, 4], [2, 0, 0], [0, 3, 0], [0, 0, 4]] },
    ];
    // f in njen notranji integral ∫₀^h f dz (za točno vrednost po mejah)
    const F = [{ ime: 'f = 1', f: () => 1, Fz: (h) => h }, { ime: 'f = 2', f: () => 2, Fz: (h) => 2 * h }, { ime: 'f = z', f: (x, y, z) => z, Fz: (h) => h * h / 2 }];
    let staro = '', vsota = 0, tocno = 0, kock = 0; const videlN = new Set();
    const gt = L.gumbi(TE.map((t) => t.ime)), gf = L.gumbi(F.map((f) => f.ime));
    const S = await L.prizor3d({ visina: 320, razdalja: 11.2, cilj: [1, 1.9, -1.4], kot: 0.75, nagib: 0.4 }), { THREE } = S; S.osi(4.6);
    const n = L.drsnik({ oznaka: 'n', min: 1, max: 8, korak: 1, vrednost: 2, mest: 0 }), xs = L.drsnik({ oznaka: 'x', min: 0, max: 2, korak: 0.05, vrednost: 0.6 }), ys = L.drsnik({ oznaka: 'y', min: 0, max: 3, korak: 0.05, vrednost: 0.9 }), iz = L.izpis();
    const kocke = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false, roughness: 0.6 }), 512); S.sc.add(kocke);
    const obris = S.crta([S.v(0, 0, 0), S.v(1, 0, 0)], '#ffffff'), palica = (b) => S.dodaj(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: b, emissive: b, emissiveIntensity: 0.6 }));
    const stolpec = palica('#ffc530'), crtaY = palica('#3ecf8e'), crtaX = palica('#ff6b6b'), tmp = new THREE.Object3D(), barva = new THREE.Color();
    const postavi = (m, a, b, deb) => { const A = S.v(...a), Bv = S.v(...b); m.position.copy(A).add(Bv).multiplyScalar(0.5); m.scale.set(Math.max(deb, Math.abs(Bv.x - A.x)), Math.max(deb, Math.abs(Bv.y - A.y)), Math.max(deb, Math.abs(Bv.z - A.z))); };
    L.naloge([
      { b: 'Kvader, f = 1: vsota je 24 pri vsakem n (integral enice je prostornina). Preveri pri n = 1 in pri n ≥ 4.', ok: () => videlN.has(1) && [4, 5, 6, 7, 8].some((k) => videlN.has(k)) },
      { b: 'Kvader s konstantno gostoto f = 2: masa je 2 · 24 = 48.', ok: () => gt.izbran === 0 && gf.izbran === 1 && Math.abs(vsota - 48) < 0.01 },
      { b: 'Klin, f = 1: pri n = 1 kocka izpade (vsota 0). Drobi do n ≥ 6, da se vsota približa prostornini 4.', ok: () => gt.izbran === 1 && gf.izbran === 0 && n.v >= 6 && Math.abs(vsota - 4) < 0.15 },
      { b: 'Past: notranje meje niso stalne. Na klinu potisni x do 2: za y in z ne ostane nič prostora (obe zgornji meji padeta na 0).', ok: () => gt.izbran === 1 && xs.v >= 1.9 },
    ]);
    S.naRisanje(() => {
      const t = TE[gt.izbran], f = F[gf.izbran], N = n.v, kljuc = [gt.izbran, gf.izbran, N].join();
      if (kljuc !== staro) { staro = kljuc; obris.geometry.setFromPoints(t.pot.map((p) => S.v(...p)));
        const dx = 2 / N, dy = 3 / N, dz = 4 / N; kock = 0; vsota = 0;
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) { const x = (i + 0.5) * dx, y = (j + 0.5) * dy, z = (k + 0.5) * dz; if (y >= t.ym(x) || z >= t.zm(x, y)) continue;
          const w = f.f(x, y, z); vsota += w * dx * dy * dz; tmp.position.copy(S.v(x, y, z)); tmp.scale.set(dx * 0.9, dz * 0.9, dy * 0.9); tmp.updateMatrix(); kocke.setMatrixAt(kock, tmp.matrix); kocke.setColorAt(kock, barva.setHSL(0.6 - 0.12 * w, 0.75, 0.6)); kock++; }
        kocke.count = kock; kocke.instanceMatrix.needsUpdate = true; if (kocke.instanceColor) kocke.instanceColor.needsUpdate = true;
        // točna vrednost po mejah: ∫₀² dx ∫₀^ym dy ∫₀^zm f dz (zunanja dva integrala s sredinskim pravilom, y = s·ym)
        tocno = 0; const M = 120; for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) { const x = (i + 0.5) * 2 / M, ym = t.ym(x); tocno += f.Fz(t.zm(x, (j + 0.5) / M * ym)) * ym / M * 2 / M; }
        if (gt.izbran === 0 && gf.izbran === 0) videlN.add(N); }
      const x = xs.v, ym = t.ym(x), y = Math.min(ys.v, ym), zm = Math.max(0, t.zm(x, y));
      postavi(crtaX, [0, 0, 0], [2, 0, 0], 0.04); postavi(crtaY, [x, 0, 0], [x, ym, 0], 0.06); postavi(stolpec, [x, y, 0], [x, y, zm], 0.09);
      iz.pisi(`∭f dV = ∫dx∫dy∫f dz;  <s>0 ≤ x ≤ 2</s>\nx = ${L.dec(x)}: <u>0 ≤ y ≤ ${t.ymz} = ${L.dec(ym)}</u>\ny = ${L.dec(y)}: <b>0 ≤ z ≤ ${t.zmz} = ${L.dec(zm)}</b>\nΣ f(Pᵢ)·V(Vᵢ), ${kock} od ${N ** 3} kock: <b>${L.dec(vsota)}</b>\ntočno po mejah: <u>${L.dec(tocno)}</u>`);
    });
  },
};
