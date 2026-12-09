// Nove koordinate v trojnem integralu: koordinatna škatlica (Δr, Δφ, Δz) oziroma (Δr, Δθ, Δφ). Njena prostornina = |J| · produkt prirastkov.
export default {
  naslov: 'Premikaj koordinatno škatlico',
  navodilo: 'Škatlica ima v novih koordinatah vedno enake prirastke. Z drsniki jo premikaj po prostoru: robovi (rdeč, zelen, moder) se daljšajo in krajšajo, prostornina pa se spreminja kot |J|. Pogled vrtiš s prstom.',
  async montiraj(host, L) {
    const PI = Math.PI, st = PI / 180, FI = 0.6, DR = 0.5, DF = 0.6, DT = 0.4, DZ = 0.5;
    const pokazi = (i) => { th.el.style.display = i ? '' : 'none'; z.el.style.display = i ? 'none' : ''; };
    const g = L.gumbi(['cilindrične', 'sferične'], pokazi), S = await L.prizor3d({ visina: 320, razdalja: 6, cilj: [0.55, 0.55, -0.35], kot: 0.3, nagib: 0.42 }), { THREE } = S; S.osi(2.6);
    const r = L.drsnik({ oznaka: 'r', min: 0.25, max: 2, korak: 0.05, vrednost: 1 }), th = L.drsnik({ oznaka: 'θ', min: 12, max: 168, korak: 1, vrednost: 55, enota: '°', mest: 0 }), z = L.drsnik({ oznaka: 'z', min: -0.5, max: 1.5, korak: 0.05, vrednost: 0.8 }), iz = L.izpis(); pokazi(0);
    const T = [(p, f, h) => S.v(p * Math.cos(f), p * Math.sin(f), h), (p, t, f) => S.v(p * Math.sin(t) * Math.cos(f), p * Math.sin(t) * Math.sin(f), p * Math.cos(t))];
    const robovi = Array.from({ length: 12 }, () => S.crta([S.v(0, 0, 0), S.v(0, 0, 1)], '#ffffff')), vod = [0, 1, 2, 3].map((i) => S.crta([S.v(0, 0, 0), S.v(0, 0, 1)], i === 3 ? '#ffc530' : '#93a1b8'));
    const pus = ['#ff6b6b', '#3ecf8e', '#6ea8ff'].map((b) => S.puscica(b, 0.035)), pika = S.krogla('#ffc530', 0.06), stene = Array.from({ length: 6 }, () => S.dodaj(new THREE.PlaneGeometry(1, 1, 6, 6), S.steklo('#ffd766', 0.22)));
    const lok = (f, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
    // primer s kartice: valj r ≤ 2, 0 ≤ z ≤ 3 v cilindričnih koordinatah, Riemannova vsota |J| = r po r
    let valj = 0; for (let i = 0; i < 40; i++) valj += ((i + 0.5) * 0.05) * 0.05 * 2 * PI * 3;
    let J = 1; const videl = new Set();
    L.naloge([
      { b: 'Cilindrične: škatlico odmakni od osi z na r = 2. Zeleni rob r·Δφ in prostornina sta dvakrat večja kot pri r = 1: |J| = r.', ok: () => g.izbran === 0 && r.v >= 1.95 },
      { b: 'Sferične: postavi škatlico na ekvator (θ = 90°). Tam je sin θ = 1 in |J| = r².', ok: () => g.izbran === 1 && Math.abs(th.v - 90) <= 3 },
      { b: 'Sferične: potisni škatlico k osi z (θ pod 15°). Modri rob r·sin θ·Δφ se sesede, |J| gre proti 0.', ok: () => g.izbran === 1 && th.v < 15 },
      { b: 'Past: od kod meriš kot? Nastavi r = 1 in θ = 30° od osi z: |J| = r² sin θ = 0,5, isto kot r² cos ϑ za ϑ = 60° od ravnine xy.', ok: () => g.izbran === 1 && Math.abs(r.v - 1) < 0.03 && Math.abs(th.v - 30) <= 2 },
    ]);
    S.naRisanje(() => {
      const sf = g.izbran === 1, f = T[g.izbran], R = r.v, t = th.v * st;
      const sr = sf ? [R, t, FI] : [R, FI, z.v], d = sf ? [DR, DT, DF] : [DR, DF, DZ], lo = sr.map((c, i) => c - d[i] / 2), hi = sr.map((c, i) => c + d[i] / 2);
      let n = 0; for (let os = 0; os < 3; os++) for (const a of [0, 1]) for (const b of [0, 1]) { const o1 = (os + 1) % 3, o2 = (os + 2) % 3; robovi[n++].geometry.setFromPoints(lok((s) => { const q = []; q[os] = s; q[o1] = a ? hi[o1] : lo[o1]; q[o2] = b ? hi[o2] : lo[o2]; return f(...q); }, lo[os], hi[os])); }
      stene.forEach((m, k) => { const os = k >> 1, o1 = (os + 1) % 3, o2 = (os + 2) % 3, q = m.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const w = []; w[os] = k & 1 ? hi[os] : lo[os]; w[o1] = lo[o1] + d[o1] * (i % 7) / 6; w[o2] = lo[o2] + d[o2] * Math.floor(i / 7) / 6; const X = f(...w); q.setXYZ(i, X.x, X.y, X.z); } q.needsUpdate = true; m.geometry.computeVertexNormals(); });
      const kot0 = f(...lo); pus.forEach((p, i) => { const q = [...lo]; q[i] = hi[i]; p.postavi(kot0, f(...q)); });
      const sred = f(...sr), nog = new THREE.Vector3(sred.x, 0, sred.z); pika.position.copy(sred);
      vod[0].geometry.setFromPoints([new THREE.Vector3(), sf ? sred : nog]); vod[1].geometry.setFromPoints([nog, sred]); vod[2].geometry.setFromPoints(sf ? [new THREE.Vector3(), nog] : lok((s) => T[0](R, s, 0), 0, 2 * PI, 48));
      vod[3].geometry.setFromPoints(sf ? lok((s) => T[1](0.6, s, FI), 0, t) : lok((s) => T[0](0.6, s, 0), 0, FI));
      if (sf) { J = R * R * Math.sin(t); videl.add(1);
        const Vt = (hi[0] ** 3 - lo[0] ** 3) / 3 * (Math.cos(lo[1]) - Math.cos(hi[1])) * DF;
        iz.pisi(`T = r(sinθ cosφ, sinθ sinφ, cosθ)\n<s>Δr ${L.dec(DR)}</s> · <u>rΔθ ${L.dec(R * DT)}</u> · <i>r sinθ Δφ ${L.dec(R * Math.sin(t) * DF)}</i>\n<b>|J| = r² sin θ = ${L.dec(J)}</b>\n(= r² cos ϑ za ϑ = ${L.dec(90 - th.v, 0)}°: ${L.dec(R * R * Math.cos(PI / 2 - t))})\nškatlica ${L.dec(Vt, 3)}; |J|·ΔrΔθΔφ = ${L.dec(J * DR * DT * DF, 3)}`);
      } else { J = R;
        const Vt = (hi[0] ** 2 - lo[0] ** 2) / 2 * DF * DZ;
        iz.pisi(`T(r,φ,z) = (r cos φ, r sin φ, z)\n<s>Δr ${L.dec(DR)}</s> · <u>rΔφ ${L.dec(R * DF)}</u> · <i>Δz ${L.dec(DZ)}</i>\n<b>|J| = r = ${L.dec(J)}</b>\nškatlica ${L.dec(Vt, 3)}; |J|·ΔrΔφΔz = ${L.dec(J * DR * DF * DZ, 3)}\nvalj r≤2, 0≤z≤3: Σ r·ΔrΔφΔz = ${L.dec(valj)}\n(točno 12π = ${L.dec(12 * PI)})`); }
    });
  },
};
