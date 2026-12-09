// Zveza Stokes–Green: krožna ploskev S (polmer R) v polju v = (f(x,y), g(x,y), 0), nagnjena okoli osi x za kot θ. n = (0, −sin θ, cos θ).
// rot v = (0, 0, g_x − f_y), zato je rot v·n = (g_x − f_y)·n₃. Pri θ = 0 je n = (0,0,1), dS = dxdy in Stokes je Greenova formula.
// Kroženje se računa številsko po robu, dvojni integral številsko po ploskvi; odvodi f in g s končnimi razlikami.
export default {
  naslov: 'Položi Stokesa v ravnino xy',
  navodilo: 'S θ nagibaj ploskev v polju v = (f, g, 0), z R ji spremeni polmer. Rdeče puščice so rot v (vedno navpične), rumena je normala n. Pri θ = 0° dobiš Greenovo formulo. Spodaj izberi, kaj integriraš.',
  async montiraj(host, L) {
    const S = await L.prizor3d({ visina: 300, razdalja: 7.6, cilj: [0, 0.3, 0], nagib: 0.55, kot: 0.5 }), { THREE } = S; S.osi(2.3);
    const POLJA = [{ ime: '(−y, x, 0)', f: (x, y) => -y, g: (x) => x }, { ime: '(0, x + x²/2, 0)', f: () => 0, g: (x) => x + x * x / 2 }, { ime: '(y, x, 0)', f: (x, y) => y, g: (x) => x }];
    const INT = [{ ime: 'gₓ − fᵧ', w: (d) => d.gx - d.fy }, { ime: 'fᵧ − gₓ', w: (d) => d.fy - d.gx }, { ime: 'fₓ + gᵧ', w: (d) => d.fx + d.gy }];
    const odv = (p, x, y) => { const e = 1e-4; return { fx: (p.f(x + e, y) - p.f(x - e, y)) / (2 * e), fy: (p.f(x, y + e) - p.f(x, y - e)) / (2 * e), gx: (p.g(x + e, y) - p.g(x - e, y)) / (2 * e), gy: (p.g(x, y + e) - p.g(x, y - e)) / (2 * e) }; };
    const gp = L.gumbi(POLJA.map((p) => p.ime)), dt = L.drsnik({ oznaka: 'θ', min: 0, max: 90, korak: 5, vrednost: 40, enota: '°', mest: 0 }), dR = L.drsnik({ oznaka: 'R', min: 0.5, max: 1.6, korak: 0.05, vrednost: 1.25 });
    L.besedilo('Pod dvojnim integralom je:'); const gi = L.gumbi(INT.map((p) => p.ime)), iz = L.izpis(); let kroz = 0, dvoj = 0, zadnji = 0, kot = 0;
    for (let a = -2; a <= 2; a++) { S.crta([S.v(a, -2, 0), S.v(a, 2, 0)], '#33425e'); S.crta([S.v(-2, a, 0), S.v(2, a, 0)], '#33425e'); }
    const plosca = S.dodaj(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }));
    plosca.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 64 }, (_, i) => new THREE.Vector3(Math.cos(i / 32 * Math.PI), Math.sin(i / 32 * Math.PI), 0))), new THREE.LineBasicMaterial({ color: '#ffc530' })));
    const MR = [], pP = []; for (let x = -1.6; x <= 1.61; x += 0.8) for (let y = -1.6; y <= 1.61; y += 0.8) { MR.push([x, y]); pP.push(S.puscica('#6ea8ff', 0.022)); }
    const TO = [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]], pR = TO.map(() => S.puscica('#ff6b6b', 0.04)), pN = S.puscica('#ffc530', 0.05), hodec = S.krogla('#ffffff', 0.1);
    L.naloge([
      { b: 'Položi ploskev v ravnino xy (θ = 0°). Tam je n = (0, 0, 1), rot v·n = gₓ − fᵧ in dS = dxdy: Stokes postane Green.', ok: () => dt.v === 0 && gi.izbran === 0 && Math.abs(kroz - dvoj) < 0.05 },
      { b: 'V ravnini xy pri (−y, x, 0) nastavi R tako, da bo ∮ f dx + g dy = 2·πR² = 2π ≈ 6,28.', ok: () => dt.v === 0 && gp.izbran === 0 && Math.abs(kroz - 2 * Math.PI) < 0.35 },
      { b: 'Past predznaka: pri (−y, x, 0) izberi fᵧ − gₓ. Dvojni integral dobi napačen predznak.', ok: () => gp.izbran === 0 && gi.izbran === 1 && Math.abs(kroz + dvoj) < 0.05 && Math.abs(kroz) > 0.5 },
      { b: 'Postavi ploskev pokonci (θ = 90°). Rotor (0, 0, gₓ − fᵧ) leži v ploskvi: pretok in kroženje sta 0.', ok: () => dt.v === 90 && gi.izbran === 0 && Math.abs(kroz) < 0.02 && Math.abs(dvoj) < 0.02 },
    ]);
    S.naRisanje((t) => {
      const dtt = Math.min(0.05, t - zadnji); zadnji = t; const p = POLJA[gp.izbran], th = dt.v * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), R = dR.v, nu = [0, -s, c];
      const tocka = (r, a) => [r * Math.cos(a), r * Math.sin(a) * c, r * Math.sin(a) * s];   // točka nagnjene ploskve
      kroz = 0; for (let i = 0, N = 240; i < N; i++) { const a = (i + 0.5) / N * 2 * Math.PI, [x, y] = tocka(R, a), da = 2 * Math.PI / N; kroz += p.f(x, y) * (-R * Math.sin(a) * da) + p.g(x, y) * (R * Math.cos(a) * c * da); }
      dvoj = 0; for (let i = 0; i < 30; i++) for (let j = 0; j < 60; j++) { const r = (i + 0.5) / 30 * R, [x, y] = tocka(r, (j + 0.5) / 60 * 2 * Math.PI); dvoj += INT[gi.izbran].w(odv(p, x, y)) * nu[2] * r * (R / 30) * (2 * Math.PI / 60); }
      plosca.scale.setScalar(R); plosca.rotation.x = th - Math.PI / 2;
      MR.forEach(([x, y], i) => { const T = S.v(x, y, 0); pP[i].postavi(T, T.clone().add(S.v(p.f(x, y), p.g(x, y), 0).multiplyScalar(0.3))); });
      TO.forEach(([a, b], i) => { const q = [a * R, b * R * c, b * R * s], d = odv(p, q[0], q[1]), T = S.v(...q); pR[i].postavi(T, T.clone().add(S.v(0, 0, (d.gx - d.fy) * 0.45))); });
      pN.postavi(new THREE.Vector3(), S.v(...nu).multiplyScalar(1.6)); kot += dtt * 0.9; hodec.position.copy(S.v(...tocka(R, kot)));
      const prav = gi.izbran === 0, uj = Math.abs(kroz - dvoj) < 0.05;
      iz.pisi(`v = (f; g; 0) = ${p.ime}<br><s>rot v = (0; 0; gₓ − fᵧ)</s>   <b>n = (0; ${L.dec(nu[1])}; ${L.dec(nu[2])})</b><br><b>∮_C f dx + g dy = ${L.dec(kroz)}</b><br><i>∬_S (${INT[gi.izbran].ime})·n₃ dS = ${L.dec(dvoj)}</i>   ${uj ? '<u>✓</u>' : '<s>✗</s>'}<br>` +
        (dt.v === 0 ? (prav ? '<u>θ = 0: n₃ = 1, dS = dxdy → Greenova formula</u>' : uj ? '<s>ujema se le pri tem polju; pravi izraz je gₓ − fᵧ</s>' : '<s>napačen izraz: rot v·n = gₓ − fᵧ</s>') : `nagnjeno: rot v·n = (gₓ − fᵧ)·${L.dec(nu[2])}`));
    });
  },
};
