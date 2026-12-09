// Ploskev, tangentna ravnina in normala: premikaš točko (u, v) po ploskvi, vidiš r_u, r_v, n = r_u × r_v in ravnino.
export default {
  naslov: 'Prisloni ploščico na ploskev',
  navodilo: 'Z drsnikoma premikaj točko po ploskvi. Rdeča in zelena puščica sta r_u in r_v, rumena je normala. Pogled vrtiš s prstom.',
  async montiraj(host, L) {
    const P = [{ ime: 'paraboloid z = (x² + y²)/2', f: (x, y) => (x * x + y * y) / 2, fx: (x) => x, fy: (x, y) => y }, { ime: 'sedlo z = (x² − y²)/2', f: (x, y) => (x * x - y * y) / 2, fx: (x) => x, fy: (x, y) => -y }, { ime: 'ravnina z = x + y', f: (x, y) => (x + y) / 2 + 0 * x, fx: () => 0.5, fy: () => 0.5 }];
    let izb = 0, mreze = [];
    const S = await L.prizor3d({ visina: 340, razdalja: 12.5, cilj: [0, 0.9, 0], nagib: 0.5 }), { THREE } = S; S.osi(2.6);
    const narisiPloskev = () => { mreze.forEach((m) => S.sc.remove(m)); const pred = new Set(S.sc.children); S.ploskev(P[izb].f, { x: [-2, 2], y: [-2, 2], barva: '#3f7fd8' }); mreze = S.sc.children.filter((c) => !pred.has(c)); };
    L.gumbi(P.map((p) => p.ime.split(' ')[0]), (i) => { izb = i; narisiPloskev(); }); narisiPloskev();
    const u = L.drsnik({ oznaka: 'u = x', min: -1.8, max: 1.8, korak: 0.05, vrednost: 1.2 }), v = L.drsnik({ oznaka: 'v = y', min: -1.8, max: 1.8, korak: 0.05, vrednost: 0.6 }), iz = L.izpis();
    const pu = S.puscica('#ff6b6b'), pv = S.puscica('#3ecf8e'), pn = S.puscica('#ffc530', 0.055), tocka = S.krogla('#ffffff', 0.1);
    const ploscica = S.dodaj(new THREE.PlaneGeometry(1.9, 1.9), S.steklo('#ffe9a8', 0.35));
    let n = [0, 0, 1];
    L.naloge([
      { b: 'Zavrti pogled, da ploskev vidiš od strani.', ok: () => S.zavrten },
      { b: 'Na paraboloidu poišči točko, kjer normala kaže naravnost navzgor: n = (0, 0, 1).', ok: () => izb === 0 && Math.abs(n[0]) < 0.03 && Math.abs(n[1]) < 0.03 },
      { b: 'Na paraboloidu nastavi točko, kjer je n = (−1, −1, 1).', ok: () => izb === 0 && Math.abs(n[0] + 1) < 0.06 && Math.abs(n[1] + 1) < 0.06 },
      { b: 'Izberi ravnino: premikaj točko in preveri, da se normala nikjer ne spremeni.', ok: () => izb === 2 && (u.premaknjen = u.premaknjen || Math.abs(u.v - 1.2) > 0.5) },
    ]);
    S.naRisanje(() => {
      const p = P[izb], x = u.v, y = v.v, z = p.f(x, y), zx = p.fx(x, y), zy = p.fy(x, y); n = [-zx, -zy, 1];
      const T = S.v(x, y, z), ru = S.v(1, 0, zx), rv = S.v(0, 1, zy), nn = S.v(...n);
      tocka.position.copy(T); pu.postavi(T, T.clone().add(ru)); pv.postavi(T, T.clone().add(rv)); pn.postavi(T, T.clone().add(nn.clone().normalize().multiplyScalar(1.5)));
      ploscica.position.copy(T); ploscica.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nn.clone().normalize());
      const d = n[0] * x + n[1] * y + z;
      iz.pisi(`T = (${L.dec(x)}; ${L.dec(y)}; ${L.dec(z)})<br><s>r_u</s> = (1; 0; ${L.dec(zx)})   <u>r_v</u> = (0; 1; ${L.dec(zy)})<br><b>n = r_u × r_v = (${L.dec(n[0])}; ${L.dec(n[1])}; 1)</b><br>ravnina: ${L.dec(n[0])}·x + ${L.dec(n[1])}·y + z = ${L.dec(d)}`);
    });
  },
};
