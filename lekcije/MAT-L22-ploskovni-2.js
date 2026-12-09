// Ploskovni integral 2. vrste: kvadraten okvir (stranica a) v konstantnem polju v nagibaš okoli osi y za kot θ.
// Okvir je graf z = h(x,y) = x·tan θ; pretok Φ = v·n·a² in isto po formuli za graf ∬_D v·(−h_x, −h_y, 1) dxdy.
export default {
  naslov: 'Nagibaj okvir v toku',
  navodilo: 'S θ nagibaj okvir v polju v (modro), z a mu spremeni stranico. Skozi okvir gre le komponenta polja vzdolž enotske normale n (rumena; na kartici grški ni); zelena puščica je (v·n)n.',
  async montiraj(host, L) {
    const S = await L.prizor3d({ visina: 300, razdalja: 7.6, cilj: [0, -0.2, 0], nagib: 0.4, kot: -0.7 }), { THREE } = S; S.osi(2.2);
    const V = [[0, 0, 2], [1, 0, 1], [2, 0, 0]], gv = L.gumbi(V.map((v) => `v = (${v.join(', ')})`));
    const dt = L.drsnik({ oznaka: 'θ', min: -90, max: 90, korak: 5, vrednost: 30, enota: '°', mest: 0 }), da = L.drsnik({ oznaka: 'a', min: 0.6, max: 2, korak: 0.1, vrednost: 1.5, mest: 1 });
    let obrnjeno = false, fi = 0, vn = 0; L.gumb('Obrni stran (n → −n)', () => { obrnjeno = !obrnjeno; }); const iz = L.izpis();
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], kriz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const stirik = (barva, op) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = S.dodaj(g, new THREE.MeshBasicMaterial({ color: barva, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); m.frustumCulled = false; m.postavi = (t) => { t.forEach((q, i) => g.attributes.position.setXYZ(i, q.x, q.y, q.z)); g.attributes.position.needsUpdate = true; }; return m; };
    const senca = stirik('#93a1b8', 0.22), okvir = stirik('#ffe9a8', 0.45), rob = S.crta([0, 1, 2, 3, 4].map(() => new THREE.Vector3()), '#ffc530'); rob.frustumCulled = false;
    const tok = Array.from({ length: 8 }, () => S.puscica('#6ea8ff', 0.018)), pv = S.puscica('#6ea8ff', 0.05), pn = S.puscica('#ffc530', 0.045), pk = S.puscica('#3ecf8e', 0.065), O = new THREE.Vector3();
    L.naloge([
      { b: 'Pri v = (0, 0, 2) postavi okvir pokonci (θ = ±90°). Polje drsi mimo: pretok je 0.', ok: () => gv.izbran === 0 && Math.abs(dt.v) === 90 },
      { b: 'Pri v = (0, 0, 2) nastavi nagib, pri katerem je pretok natanko polovica največjega (cos θ = ½).', ok: () => gv.izbran === 0 && Math.abs(Math.abs(vn) - 1) < 0.03 },
      { b: 'Pri v = (1, 0, 1) poišči nagib z največjim pretokom: normala kaže vzdolž polja.', ok: () => gv.izbran === 1 && vn > 1.4 },
      { b: 'Past: obrni stran ploskve. Pretok ohrani velikost in zamenja predznak.', ok: () => obrnjeno && Math.abs(fi) > 0.5 },
    ]);
    S.naRisanje(() => {
      const th = dt.v * Math.PI / 180, a = da.v, h = a / 2, v = V[gv.izbran], zn = obrnjeno ? -1 : 1, c = Math.cos(th), s = Math.sin(th);
      const ru = [c, 0, s], rv = [0, 1, 0], nu = kriz(ru, rv).map((x) => zn * x); vn = dot(v, nu); fi = vn * a * a;   // |r_u × r_v| = 1
      const og = [[-h, -h], [h, -h], [h, h], [-h, h]], T = og.map(([p, q]) => S.v(p * c, q, p * s)); okvir.postavi(T); senca.postavi(og.map(([p, q]) => S.v(p * c, q, -1.6))); rob.geometry.setFromPoints([...T, T[0]]);
      const dl = Math.hypot(...v), e = v.map((x) => x / dl), e2 = kriz(e, [0, 1, 0]); let m = 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if (!i && !j) continue; const b = [0.8 * j * e2[0], 0.8 * i, 0.8 * j * e2[2]]; tok[m++].postavi(S.v(b[0] - 2 * e[0], b[1] - 2 * e[1], b[2] - 2 * e[2]), S.v(b[0] + 2 * e[0], b[1] + 2 * e[1], b[2] + 2 * e[2])); }
      pv.postavi(O, S.v(...v).multiplyScalar(0.75)); pn.postavi(O, S.v(...nu).multiplyScalar(1.5)); pk.postavi(O, S.v(...nu).multiplyScalar(vn * 0.75));
      const graf = Math.abs(dt.v) < 88, hx = Math.tan(th), I = zn * (-v[0] * hx + v[2]) * (a * c) * a;
      iz.pisi(`v = (${v.join('; ')})<br><b>n = (${L.dec(nu[0])}; ${L.dec(nu[1])}; ${L.dec(nu[2])})</b><br><u>v·n = ${L.dec(vn)}</u> (pravokotna komponenta)<br><b>Φ = ∬_S v·n dS = v·n·a² = ${L.dec(fi)}</b><br>` +
        (graf ? `graf z = h(x,y), h_x = ${L.dec(hx)}, pl(D) = ${L.dec(a * a * c)}:<br><i>∬_D v·(${zn > 0 ? '−h_x; −h_y; 1' : 'h_x; h_y; −1'}) dxdy = ${L.dec(I)}</i>` : `okvir stoji pokonci: ni graf z = h(x,y), senca D ima ploščino 0`) + `<br>stran: ${obrnjeno ? 'spodnja' : 'zgornja'}`);
    });
  },
};
