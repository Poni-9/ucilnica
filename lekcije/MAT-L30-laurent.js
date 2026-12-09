// Laurentova vrsta: f(z) = 1/((z−1)(z−2)) ima okoli z₀ = 0 tri različne razvoje (krog, kolobar, zunanjost), okoli z₀ = 1 pa razvoj v preluknjani okolici.
// Uporabnik vleče z in dodaja člene: delne vsote S_N gredo proti f(z) samo v območju konvergence; zunaj podivjajo.
export default {
  naslov: 'Seštevaj vrsto v kolobarju',
  navodilo: 'Izberi razvoj, vleci rumeno točko z in z drsnikom N dodajaj člene. Zeleno območje je kolobar konvergence. Bela lomljenka so delne vsote (vrednosti, narisane v isti ravnini), zeleni križec je prava vrednost f(z).',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI;
    const mn = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], dl = (a, b) => { const n = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; };
    const kz = (z) => `${L.dec(z[0])} ${z[1] < 0 && L.dec(z[1]) !== '0,00' ? '−' : '+'} ${L.dec(Math.abs(z[1]))}i`;
    const f = (z) => dl([1, 0], mn([z[0] - 1, z[1]], [z[0] - 2, z[1]]));
    // razvoj: Σ a(n)(z−z0)^n + Σ c(n)/(z−z0)^n na kolobarju r < |z−z0| < R
    const RAZ = [
      { ime: '|z| < 1', z0: 0, r: 0, R: 1, a: (n) => 1 - 2 ** -(n + 1), c: () => 0, zap: 'Σ (1 − 1/2ⁿ⁺¹)·zⁿ  (Taylor)' },
      { ime: '1 < |z| < 2', z0: 0, r: 1, R: 2, a: (n) => -(2 ** -(n + 1)), c: () => -1, zap: '−Σ zⁿ/2ⁿ⁺¹ − Σ 1/zⁿ' },
      { ime: '|z| > 2', z0: 0, r: 2, R: Infinity, a: () => 0, c: (n) => 2 ** (n - 1) - 1, zap: 'Σ (2ⁿ⁻¹ − 1)/zⁿ' },
      { ime: '0 < |z−1| < 1', z0: 1, r: 0, R: 1, a: () => -1, c: (n) => (n === 1 ? -1 : 0), zap: '−1/(z−1) − Σ (z−1)ⁿ' },
    ];
    // c₁ še drugače: (1/2πi)∮ f(w) dw po krožnici v kolobarju (trapezno pravilo)
    for (const e of RAZ) { const ro = Number.isFinite(e.R) ? (e.r + e.R) / 2 : e.r + 1, n = 720; let s = [0, 0]; for (let k = 0; k < n; k++) { const t = 2 * PI * k / n, w = [ro * Math.cos(t), ro * Math.sin(t)], v = mn(f([e.z0 + w[0], w[1]]), w); s = [s[0] + v[0] / n, s[1] + v[1] / n]; } e.c1 = s; e.ro = ro; }
    const g = L.gumbi(RAZ.map((e) => e.ime)), P = L.platno({ visina: 320, x: [-3.3, 3.3] });
    const N = L.drsnik({ oznaka: 'N', min: 0, max: 30, korak: 1, vrednost: 3, mest: 0 }), iz = L.izpis();
    const Z = P.vlecljiva({ x: -0.5, y: 0.5, omeji: (p) => { for (const a of [1, 2]) if (Math.hypot(p.x - a, p.y) < 0.13) p.y = p.y < 0 ? -0.13 : 0.13; } });
    let nap = 0, noter = false;
    L.naloge([
      { b: 'Taylor (|z| < 1): postavi z v krog in dodajaj člene, dokler napaka |S_N − f(z)| ne pade pod 0,01.', ok: () => g.izbran === 0 && noter && nap < 0.01 },
      { b: 'Ista Taylorjeva vrsta: povleci z iz kroga čez pol z = 1 in nastavi N vsaj 15. Delne vsote podivjajo (napaka nad 5).', ok: () => g.izbran === 0 && !noter && N.v >= 15 && nap > 5 },
      { b: 'Kolobar 1 < |z| < 2: tu rabiš oba dela, regularnega in glavnega. Spravi napako pod 0,01.', ok: () => g.izbran === 1 && noter && nap < 0.01 },
      { b: 'Past: v razvoju za |z| > 2 spravi napako pod 0,01 in poglej c₁. Je 0, čeprav ima f pola: residua v 1 in 2 se odštejeta.', ok: () => g.izbran === 2 && noter && nap < 0.01 },
    ]);
    P.naRisanje(() => {
      const e = RAZ[g.izbran], w = [Z.x - e.z0, Z.y], ro = Math.hypot(w[0], w[1]); noter = ro > e.r && ro < e.R; P.pocisti();
      P.krog(e.z0, 0, Number.isFinite(e.R) ? e.R : 9, 'rgba(62,207,142,.8)', 1.5, 'rgba(62,207,142,.16)'); if (e.r > 0) P.krog(e.z0, 0, e.r, 'rgba(62,207,142,.8)', 1.5, B.ozadje);
      P.mreza(1); P.krog(e.z0, 0, e.ro, 'rgba(147,161,184,.6)', 1); P.tocka(e.z0, 0, B.siv, 4); P.napis('z₀', e.z0, 0, B.siv, 12, 'right', -6, 16);
      for (const a of [1, 2]) { P.crta([[a - 0.1, -0.1], [a + 0.1, 0.1]], B.rde, 3); P.crta([[a - 0.1, 0.1], [a + 0.1, -0.1]], B.rde, 3); } P.napis('pola 1 in 2', 2.15, 0, B.rde, 12, 'left', 0, 18);
      // delne vsote: S_N = Σ_{n=0}^{N} a_n w^n + Σ_{n=1}^{N} c_n / w^n
      let S = [e.a(0), 0], p = [1, 0], q = [1, 0]; const iw = dl([1, 0], w), pot = [[0, 0], [S[0], S[1]]];
      for (let n = 1; n <= N.v; n++) { p = mn(p, w); q = mn(q, iw); const c = e.c(n), a = e.a(n); if (c) { S = [S[0] + c * q[0], S[1] + c * q[1]]; pot.push([S[0], S[1]]); } if (a) { S = [S[0] + a * p[0], S[1] + a * p[1]]; pot.push([S[0], S[1]]); } }
      const fz = f([Z.x, Z.y]); nap = Math.hypot(S[0] - fz[0], S[1] - fz[1]); if (!Number.isFinite(nap)) nap = Infinity;
      const vid = []; for (const t of pot) { if (!(Math.hypot(t[0], t[1]) < 60)) break; vid.push(t); }
      P.crta(vid, 'rgba(255,255,255,.85)', 1.5); if (vid.length === pot.length) { P.tocka(S[0], S[1], B.bela, 4.5); P.napis('S_N', S[0], S[1], B.bela, 12); }
      P.crta([[fz[0] - 0.13, fz[1]], [fz[0] + 0.13, fz[1]]], B.zel, 3); P.crta([[fz[0], fz[1] - 0.13], [fz[0], fz[1] + 0.13]], B.zel, 3); P.napis('f(z)', fz[0], fz[1], B.zel, 12, 'left', 8, 16);
      P.risiVlecljive(); P.napis('z', Z.x, Z.y, B.rum, 14, 'left', 14, -10);
      const vel = (x) => (x < 1000 ? L.dec(x, x < 0.1 ? 4 : 2) : 'nad 1000');
      iz.pisi(`f = 1/((z−1)(z−2)), ${e.ime}:\n${e.zap}\nz = ${kz([Z.x, Z.y])} ${noter ? '<u>v območju</u>' : '<s>zunaj območja</s>'}\nS_N  = ${nap < 1000 ? kz(S) : '<s>podivja</s>'}\nf(z) = <u>${kz(fz)}</u>\nnapaka |S_N − f(z)| = <b>${vel(nap)}</b>\nc₁ = <b>${L.dec(e.c(1), 0)}</b> · ∮f/2πi = ${kz(e.c1)}`);
    });
  },
};
