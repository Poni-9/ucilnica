// Parametrizacija ploskve: dva parametra, dve koordinatni krivulji, r_u × r_v ≠ 0. Sfera (pol!), graf z(x,y) in izrojena »ploskev«, ki je v resnici krivulja.
export default {
  naslov: 'Sprehodi se po koordinatni mreži',
  navodilo: 'Z drsnikoma premikaj točko. Rdeča krivulja nastane, ko spreminjaš prvi parameter, zelena pri drugem; puščici sta njuni tangenti. Pogled vrtiš s prstom.',
  async montiraj(host, L) {
    const PI = Math.PI, R = 2, kv = Math.sqrt;
    const PL = [
      { ime: 'sfera', a: ['θ', 'φ'], U: [0, PI], V: [0, 2 * PI], zac: [1.1, 0.6], r: (t, f) => [R * Math.sin(t) * Math.cos(f), R * Math.sin(t) * Math.sin(f), R * Math.cos(t)],
        dod: (T, u) => `|n| po formuli R²·sin θ = ${L.dec(R * R * Math.sin(u))}\nF = x²+y²+z²−4 = ${L.dec(T[0] ** 2 + T[1] ** 2 + T[2] ** 2 - 4)}   z = ±${L.dec(kv(Math.max(0, 4 - T[0] ** 2 - T[1] ** 2)))}` },
      { ime: 'graf z(x, y)', a: ['u', 'v'], U: [-1.5, 1.5], V: [-1.5, 1.5], zac: [0.8, -0.5], r: (u, v) => [u, v, (u * u + v * v) / 2],
        dod: (T) => `r(u, v) = (u; v; z(u, v)),  z = (x²+y²)/2\nF = z − z(x, y) = ${L.dec(T[2] - (T[0] ** 2 + T[1] ** 2) / 2)}` },
      { ime: 'izrojena', a: ['u', 'v'], U: [-1, 1], V: [-1, 1], zac: [0.5, -0.2], r: (u, v) => [u + v, u + v, (u + v) ** 2 / 2],
        dod: () => `r(u, v) = (u+v; u+v; (u+v)²/2)\nle u+v šteje: <s>krivulja</s>, ne ploskev` },
    ];
    const S = await L.prizor3d({ visina: 330, razdalja: 8.6, cilj: [0, 0.2, 0], nagib: 0.4 }), { THREE } = S; S.osi(3);
    let izb = 0, deli = [], kljuc = '', obiskan = [new Set(), new Set(), new Set()], polFi = null, vidPol = false, zMin = 9, zMax = -9;
    const P3 = (p) => S.v(p[0], p[1], p[2]), lin = (I, s) => I[0] + (I[1] - I[0]) * s;
    const zgradi = () => { deli.forEach((d) => S.sc.remove(d)); const pred = new Set(S.sc.children), p = PL[izb], n = 36, poz = [], ind = [];
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const q = P3(p.r(lin(p.U, i / n), lin(p.V, j / n))); poz.push(q.x, q.y, q.z); }
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; ind.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setIndex(ind); g.computeVertexNormals(); S.dodaj(g, S.steklo('#3f7fd8', 0.42));
      for (let k = 0; k <= 8; k++) { const a = [], b = []; for (let i = 0; i <= 48; i++) { a.push(P3(p.r(lin(p.U, k / 8), lin(p.V, i / 48)))); b.push(P3(p.r(lin(p.U, i / 48), lin(p.V, k / 8)))); } S.crta(a, '#6f8fc8'); S.crta(b, '#6f8fc8'); }
      deli = S.sc.children.filter((c) => !pred.has(c)); kljuc = ''; };
    L.gumbi(PL.map((p) => p.ime), (i) => { izb = i; zgradi(); pokazi(); });
    const dr = PL.map((p) => [0, 1].map((k) => L.drsnik({ oznaka: p.a[k], min: +(k ? p.V : p.U)[0].toFixed(2), max: +(k ? p.V : p.U)[1].toFixed(2), korak: 0.01, vrednost: p.zac[k] })));
    const pokazi = () => dr.forEach((par, i) => par.forEach((d) => (d.el.style.display = i === izb ? '' : 'none'))); zgradi(); pokazi(); const iz = L.izpis();
    const pu = S.puscica('#ff6b6b'), pv = S.puscica('#3ecf8e'), tocka = S.krogla('#ffffff', 0.11);
    const cev = (barva) => { const m = S.dodaj(new THREE.BufferGeometry(), S.snov(barva, { emissive: barva, emissiveIntensity: 0.4 })); m.nastavi = (t) => { let d = 0; for (let i = 1; i < t.length; i++) d += t[i].distanceTo(t[i - 1]); m.visible = d > 0.02; if (!m.visible) return; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(t), 80, 0.035, 6); }; return m; };
    const cu = cev('#ff6b6b'), cvv = cev('#3ecf8e'); let nn = 1, T = [0, 0, 0];
    L.naloge([
      { b: 'Na sferi nastavi θ = π/2 ≈ 1,57 in φ = 0. Dobiš točko (2, 0, 0), ki reši x²+y²+z² = 4.', ok: () => izb === 0 && Math.abs(T[0] - 2) < 0.03 && Math.abs(T[2]) < 0.15 },
      { b: 'Pojdi na severni pol (θ = 0) in tam premikaj φ: točka se ne premakne, r_θ × r_φ = 0.', ok: () => vidPol },
      { b: 'Pri istem φ poišči točko na severni in točko na južni polobli: isti (x, y), dva z-ja, zato z = z(x, y) ne opiše cele sfere.', ok: () => zMax > 0.8 && zMin < -0.8 },
      { b: 'Izberi izrojeno parametrizacijo in premakni oba drsnika: r_u × r_v = 0 povsod, mreža se sesede v krivuljo.', ok: () => obiskan[2].size >= 2 },
    ]);
    S.naRisanje(() => {
      const p = PL[izb], u = dr[izb][0].v, v = dr[izb][1].v, e = 1e-4; T = p.r(u, v);
      const od = (k) => { const a = p.r(u + (k ? 0 : e), v + (k ? e : 0)), b = p.r(u - (k ? 0 : e), v - (k ? e : 0)); return a.map((x, i) => (x - b[i]) / (2 * e)); };
      const ru = od(0), rv = od(1), n = [ru[1] * rv[2] - ru[2] * rv[1], ru[2] * rv[0] - ru[0] * rv[2], ru[0] * rv[1] - ru[1] * rv[0]]; nn = Math.hypot(...n);
      if (Math.abs(u - p.zac[0]) > 0.1) obiskan[izb].add(0); if (Math.abs(v - p.zac[1]) > 0.1) obiskan[izb].add(1);
      if (izb === 0) { zMin = Math.min(zMin, T[2]); zMax = Math.max(zMax, T[2]); if (u < 0.04) { if (polFi === null) polFi = v; else if (Math.abs(v - polFi) > 0.5) vidPol = true; } else polFi = null; }
      const k = izb + '|' + u + '|' + v; if (k !== kljuc) { kljuc = k; const a = [], b = []; for (let i = 0; i <= 60; i++) { a.push(P3(p.r(lin(p.U, i / 60), v))); b.push(P3(p.r(u, lin(p.V, i / 60)))); } cu.nastavi(a); cvv.nastavi(b); }
      const t = P3(T); tocka.position.copy(t); pu.postavi(t, t.clone().add(P3(ru).multiplyScalar(0.6))); pv.postavi(t, t.clone().add(P3(rv).multiplyScalar(0.6)));
      const tr = (w) => `(${L.dec(w[0])}; ${L.dec(w[1])}; ${L.dec(w[2])})`;
      iz.pisi(`T = ${tr(T)}\n<s>r_${p.a[0]}</s> = ${tr(ru)}\n<u>r_${p.a[1]}</u> = ${tr(rv)}\n<b>|r_${p.a[0]} × r_${p.a[1]}| = ${L.dec(nn)}</b>  ${nn > 0.05 ? '→ regularna' : '→ <s>NI regularna</s>'}\n${p.dod(T, u)}`);
    });
  },
};
