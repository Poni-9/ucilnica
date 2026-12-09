// Zamenjava pri posplošenem integralu: F_M(y) = ∫_0^M f dx → F(y) in F_M′(y) = ∫_0^M f_y dx → F′(y). Za integriranje po y zadošča enakomerna konvergenca F_M, za odvajanje mora enakomerno konvergirati ∫ f_y dx.
export default {
  naslov: 'Pošlji M proti neskončno',
  navodilo: 'Levo je F_M(y) in limita F(y) = y, desno F_M′(y) = ∫₀^M f_y dx in F′(y) = 1. Z drsnikom večaj M in glej, kateri graf ostane v pasu ±0,1 okoli limite na celem [0, 1].',
  montiraj(host, L) {
    const B = L.B, E = Math.exp, EPS = 0.1, simp = (g, a, b, n) => { let s = g(a) + g(b); for (let i = 1; i < n; i++) s += g(a + (b - a) * i / n) * (i % 2 ? 4 : 2); return s * (b - a) / n / 3; };
    const PR = [
      { ime: 'f = y·e^(−x)', f: (x, y) => y * E(-x), fy: (x) => E(-x) },
      { ime: 'f = y³·e^(−y²x)', f: (x, y) => y ** 3 * E(-y * y * x), fy: (x, y) => (3 * y * y - 2 * x * y ** 4) * E(-y * y * x) },
    ];
    const g = L.gumbi(PR.map((p) => p.ime)), P = L.platno({ visina: 270, x: [-0.2, 2.5], sredinaY: 0.72 }), dM = L.drsnik({ oznaka: 'M', min: 0.5, max: 100, korak: 0.5, vrednost: 2, mest: 1 }), iz = L.izpis();
    let kljuc = '', A = [], Dd = [], mF = 9, mD = 9, IM = 0, d0 = 0; const N = 200, X2 = 1.35;
    L.naloge([
      { b: 'Pri y·e^(−x) (primer s kartice) povečaj M, da sta oba grafa v pasu. Obe konvergenci sta enakomerni: smeš zamenjati integrala in odvajati pod integralom.', ok: () => g.izbran === 0 && mF < EPS && mD < EPS },
      { b: 'Pri y³·e^(−y²x) povečaj M, da je levi graf F_M v pasu. Napaka ∫₀¹F_M dy je največ (d − c)·max|F_M − F|, zato zamenjava vrstnega reda integriranja velja.', ok: () => g.izbran === 1 && mF < EPS },
      { b: 'Past: pri istem primeru potisni M do 100. Desni graf pri y = 0 ostane na 0, čeprav je F′(0) = 1. Konvergenca prvotnega integrala za odvajanje ni dovolj.', ok: () => g.izbran === 1 && dM.v >= 95 && mD > 0.5 },
    ]);
    P.naRisanje(() => {
      const p = PR[g.izbran], M = dM.v, k = g.izbran + '|' + M; P.pocisti();
      if (k !== kljuc) { kljuc = k; A = []; Dd = []; mF = mD = 0; const n = Math.max(200, Math.round(M * 8) * 2);
        for (let i = 0; i <= N; i++) { const y = i / N, a = simp((x) => p.f(x, y), 0, M, n), d = simp((x) => p.fy(x, y), 0, M, n); A.push([y, a]); Dd.push([y, d]); mF = Math.max(mF, Math.abs(a - y)); mD = Math.max(mD, Math.abs(d - 1)); }
        IM = simp((y) => A[Math.round(y * N)][1], 0, 1, N); d0 = Dd[0][1]; }
      for (const [x0, ime, lim] of [[0, 'F_M(y) → F(y) = y', (y) => y], [X2, 'F_M′(y) → F′(y) = 1', () => 1]]) {
        P.lik([[x0, lim(0) - EPS], [x0 + 1, lim(1) - EPS], [x0 + 1, lim(1) + EPS], [x0, lim(0) + EPS]], 'rgba(62,207,142,.2)'); P.crta([[x0, lim(0)], [x0 + 1, lim(1)]], B.zel, 1.5, [5, 4]);
        P.crta([[x0 - 0.05, 0], [x0 + 1.07, 0]], B.siv, 1.5); P.crta([[x0, -0.03], [x0, 1.5]], B.siv, 1.5); P.crta([[x0 - 0.03, 1], [x0 + 0.03, 1]], B.siv, 1.5);
        P.napis('1', x0, 1, B.siv, 11, 'right', -6, 4); P.napis('0', x0, 0, B.siv, 11, 'center', 0, 15); P.napis('1', x0 + 1, 0, B.siv, 11, 'center', 0, 15); P.napis('y', x0 + 1.07, 0, B.siv, 11, 'left', 2, 4); P.napis(ime, x0, 1.5, x0 ? B.rum : B.mod, 12, 'left', -8, -6);
        const t = (x0 ? Dd : A), bar = x0 ? B.rum : B.mod; let kos = [], rd = null; const ris = () => { if (kos.length > 1) P.crta(kos, rd ? B.rde : bar, 3); };
        for (const [y, v] of t) { const z = Math.abs(v - lim(y)) >= EPS; if (rd !== null && z !== rd) { const zad = kos[kos.length - 1]; ris(); kos = [zad]; } rd = z; kos.push([x0 + y, v]); } ris();
      }
      P.tocka(X2, d0, mD >= EPS ? B.rde : B.rum, 5);
      const v = (m) => (m < EPS ? `<u>${L.dec(m, 3)} < 0,1 v pasu</u>` : `<s>${L.dec(m, 3)} ≥ 0,1 uide</s>`);
      iz.pisi(`<i>max|F_M − F|</i> = ${v(mF)}\n∫₀¹F_M dy = <b>${L.dec(IM, 3)}</b>,  ∫₀¹F dy = 0,500\nnapaka ${L.dec(Math.abs(IM - 0.5), 3)} ≤ (d−c)·max = ${L.dec(mF, 3)}\n<b>max|F_M′ − F′|</b> = ${v(mD)}\nF_M′(0) = ∫₀^M f_y(x; 0)dx = <b>${L.dec(d0, 2)}</b>; F′(0) = 1`);
    });
  },
};
