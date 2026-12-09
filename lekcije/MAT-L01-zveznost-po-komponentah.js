// Zveznost po komponentah: za dani ε iščeš δ; vsaka komponenta mora ostati v pasu ε/3, zato velja najmanjša delta.
export default {
  naslov: 'Poišči skupno delto',
  navodilo: 'Graf kaže odmike komponent v_i(t) − v_i(t₀) okoli t₀ = 1. Z drsnikom ε nastaviš rumeni pas ±ε/3, z drsnikom δ širino okna. Na odebeljenem delu mora vsaka krivulja ostati v pasu.',
  montiraj(host, L) {
    const B = L.B, t0 = 1, F = [{ ime: 'v = (t, t², 3)', v2: (t) => t * t }, { ime: 's skokom v t₀', v2: (t) => (t < 1 ? t * t : t * t + 0.4) }];
    const g = L.gumbi(F.map((f) => f.ime)), P = L.platno({ visina: 320, x: [-1.1, 1.1] });
    const se = L.drsnik({ oznaka: 'ε', min: 0.3, max: 0.9, korak: 0.01, vrednost: 0.6 }), sd = L.drsnik({ oznaka: 'δ', min: 0.01, max: 0.8, korak: 0.01, vrednost: 0.4 }), iz = L.izpis();
    let ok1 = false, ok2 = false, eps = 0.6, del = 0.4;
    L.naloge([
      { b: 'Pri v = (t, t², 3) in ε vsaj 0,6 nastavi δ tako, da vse komponente ostanejo v pasu ε/3.', ok: () => g.izbran === 0 && eps >= 0.6 && ok1 && ok2 },
      { b: 'Past: nastavi δ, ki zadošča za v₁, ne pa za v₂. Zato se vzame najmanjša od treh delt, ne največja.', ok: () => g.izbran === 0 && ok1 && !ok2 },
      { b: 'Stisni ε na 0,3 in spet najdi dober δ. Za vsak ε se najde, zato je v zvezna.', ok: () => g.izbran === 0 && eps <= 0.305 && ok1 && ok2 },
      { b: 'Izberi funkcijo s skokom in δ spusti pod 0,05: v₂ ne pride v pas pri nobenem δ, zato vektor ni zvezen.', ok: () => g.izbran === 1 && del <= 0.05 && !ok2 },
    ]);
    P.naRisanje(() => {
      const f = F[g.izbran]; eps = se.v; del = sd.v; const e3 = eps / 3, d1 = (u) => u, d2 = (u) => f.v2(t0 + u) - f.v2(t0), nr = (u) => Math.hypot(d1(u), d2(u));
      let s1 = 0, s2 = 0, sn = 0; for (let i = 1; i < 400; i++) { const u = -del + 2 * del * i / 400; s1 = Math.max(s1, Math.abs(d1(u))); s2 = Math.max(s2, Math.abs(d2(u))); sn = Math.max(sn, nr(u)); }
      ok1 = s1 <= e3 + 1e-9; ok2 = s2 <= e3 + 1e-9; const okn = sn < eps;
      P.pocisti(); P.mreza(0.5); P.lik([[-del, -2], [del, -2], [del, 2], [-del, 2]], 'rgba(110,168,255,.10)'); P.lik([[-1.1, -e3], [1.1, -e3], [1.1, e3], [-1.1, e3]], 'rgba(255,197,48,.13)');
      P.crta([[-1.1, e3], [1.1, e3]], B.rum, 1, [4, 4]); P.crta([[-1.1, -e3], [1.1, -e3]], B.rum, 1, [4, 4]); P.crta([[-1.1, eps], [1.1, eps]], B.bela, 1, [2, 5]);
      P.crta([[-del, -2], [-del, 2]], B.mod, 1.5, [5, 4]); P.crta([[del, -2], [del, 2]], B.mod, 1.5, [5, 4]);
      const risi = (fn, barva, pas) => { for (let i = 0; i < 300; i++) { const u = -1.1 + 2.2 * i / 300, w = u + 2.2 / 300, a = fn(u), b = fn(w); if (Math.abs(a - b) > 0.2) continue; const noter = Math.abs(u) < del && Math.abs(w) <= del; P.crta([[u, a], [w, b]], noter && pas && Math.max(Math.abs(a), Math.abs(b)) > pas ? B.rde : barva, noter ? 4.5 : 1.5); } };
      risi(nr, 'rgba(255,255,255,.75)', eps); risi(d1, B.mod, e3); risi(d2, B.vij, e3);
      P.napis('Δv₁', 0.8, 0.8, B.mod, 12, 'left', 10, 6); P.napis('Δv₂', -0.75, d2(-0.75), B.vij, 12, 'left', 0, 18); P.napis('‖Δv‖', -0.45, nr(-0.45), B.bela, 12, 'right', -8, 4);
      P.napis('+ε/3', -1.1, e3, B.rum, 11, 'left', 4, -3); P.napis('ε', -1.1, eps, B.bela, 11, 'left', 4, -3); P.napis('−δ', -del, P.yMin, B.mod, 11, 'center', 0, -5); P.napis('+δ', del, P.yMin, B.mod, 11, 'center', 0, -5); P.napis('t − t₀', 1.1, 0, B.siv, 11, 'right', -4, 14);
      const z = (x) => (x ? '<u>✓</u>' : '<s>✗</s>'), dd1 = e3, dd2 = Math.sqrt(1 + e3) - 1;
      iz.pisi(`ε/3 = ${L.dec(e3)}   okno |t − 1| &lt; δ = ${L.dec(del)}<br><i>sup|Δv₁| = ${L.dec(s1)}</i> ${z(ok1)}  sup|Δv₂| = ${L.dec(s2)} ${z(ok2)}<br>Δv₃ = 0 ${z(1)}  <b>sup‖Δv‖ = ${L.dec(sn)}</b> ${okn ? '&lt;' : '≥'} ε ${z(okn)}<br>` + (g.izbran === 0 ? `potrebne δ: ${L.dec(dd1, 3)}; ${L.dec(dd2, 3)}; poljubna<br><u>→ najmanjša: δ ≤ ${L.dec(Math.min(dd1, dd2), 3)}</u>` : `<s>skok 0,40 &gt; ε/3: za v₂ ni nobene δ</s>`));
    });
  },
};
