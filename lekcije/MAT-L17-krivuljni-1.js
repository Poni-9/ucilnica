// Krivuljni integral 1. vrste: žica z linearno gostoto f, razrezana na loke. Vsota Σ f(Pᵢ)·Δsᵢ → ∫_C f ds = masa. Delilne točke so vlečljive.
export default {
  naslov: 'Razreži žico na loke',
  navodilo: 'Bele delilne točke vleci po žici. Vsak lok prispeva f(Pᵢ)·Δsᵢ: debelina loka kaže gostoto v rumeni točki Pᵢ. Loke razpolavljaj in glej, kako se vsota bliža masi žice.',
  montiraj(host, L) {
    const B = L.B, K = [
      { ime: 'daljica', zapis: 'r(t) = (2t, 0), 0 ≤ t ≤ 1', r: (t) => [2 * t, 0], v: () => 2, b: 1 },
      { ime: 'polkrožnica', zapis: 'r(t) = (1 − cos t, sin t), 0 ≤ t ≤ π', r: (t) => [1 - Math.cos(t), Math.sin(t)], v: () => 1, b: Math.PI },
      { ime: 'parabola', zapis: 'r(t) = (2t, 4t(1 − t)), 0 ≤ t ≤ 1', r: (t) => [2 * t, 4 * t * (1 - t)], v: (t) => Math.hypot(2, 4 - 8 * t), b: 1 },
    ], F = [{ ime: 'f = 1', f: () => 1 }, { ime: 'f = x', f: (x) => x }, { ime: 'f = 1 + y', f: (x, y) => 1 + y }];
    // ∫ f(r(t))·‖r′(t)‖ dt od t0 do t1 (Simpson)
    const integ = (k, f, t0, t1, n = 40) => { let s = 0; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * f(...k.r(t)) * k.v(t); } return s * (t1 - t0) / (3 * n); };
    let raven = 0, obrnjeno = false, obrnil = false, S = 0, I = 0; const u = [0.2, 0.45, 0.7];
    const postavi = () => toc.forEach((p, i) => { [p.x, p.y] = K[gk.izbran].r(u[i] * K[gk.izbran].b); });
    const gk = L.gumbi(K.map((k) => k.ime), () => postavi()), gf = L.gumbi(F.map((f) => f.ime), null, 1), P = L.platno({ visina: 280, x: [-0.4, 2.4], sredinaY: 0.45 });
    const toc = u.map((_, i) => P.vlecljiva({ x: 0, y: 0, r: 9, barva: B.bela, omeji: (p) => { const k = K[gk.izbran]; let naj = 0, nd = 1e9;
      for (let j = 0; j <= 300; j++) { const [x, y] = k.r(j / 300 * k.b), d = Math.hypot(x - p.x, y - p.y); if (d < nd) { nd = d; naj = j / 300; } }
      u[i] = L.cl(naj, (i ? u[i - 1] : 0) + 0.06, (i < 2 ? u[i + 1] : 1) - 0.06); [p.x, p.y] = k.r(u[i] * k.b); } })); postavi();
    L.gumb('razpolovi loke', () => { raven = Math.min(4, raven + 1); }); L.gumb('spet 4 loki', () => { raven = 0; }); L.gumb('obrni smer', () => { obrnjeno = !obrnjeno; obrnil = true; });
    const iz = L.izpis();
    L.naloge([
      { b: 'Primer s kartice: daljica, f = x. Premikaj delilne točke: vsota je vedno 2 = ∫₀¹ 2t·2 dt.', ok: () => gk.izbran === 0 && gf.izbran === 1 && toc.some((p) => p.premik) && Math.abs(S - 2) < 1e-6 },
      { b: 'Izberi polkrožnico in f = 1: integral enice je dolžina žice, π ≈ 3,142.', ok: () => gk.izbran === 1 && gf.izbran === 0 && Math.abs(S - Math.PI) < 1e-3 },
      { b: 'Parabola, f = 1 + y: razpolavljaj loke, dokler se vsota od integrala ne razlikuje za manj kot 0,005.', ok: () => gk.izbran === 2 && gf.izbran === 2 && raven > 0 && Math.abs(S - I) < 0.005 },
      { b: 'Past: obrni smer. Δt zamenja predznak, dolžine Δs = ‖r′‖·|Δt| ostanejo pozitivne, zato se vsota ne spremeni.', ok: () => obrnil && obrnjeno },
    ]);
    P.naRisanje(() => {
      const k = K[gk.izbran], f = F[gf.izbran].f, m = 2 ** raven, meje = [0, ...u, 1], voz = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < m; j++) voz.push((meje[i] + (meje[i + 1] - meje[i]) * j / m) * k.b); voz.push(k.b); if (obrnjeno) voz.reverse();
      P.pocisti(); P.mreza(0.5); S = 0; let dolz = 0, prvi = '';
      for (let i = 0; i + 1 < voz.length; i++) { const t0 = voz[i], t1 = voz[i + 1], tm = (t0 + t1) / 2, ds = Math.abs(integ(k, () => 1, t0, t1)), Pi = k.r(tm), w = f(...Pi); S += w * ds; dolz += ds;
        P.krivulja(k.r, t0, t1, i % 2 ? B.vij : B.mod, 2 + 5 * w, 12); if (m <= 4) P.tocka(Pi[0], Pi[1], B.rum, 3.5);
        if (i === 0) { prvi = `Δt ${L.dec(t1 - t0)} · ‖r′‖ ${L.dec(k.v(tm))} → Δs₁ ${L.dec(ds)}\nf(P₁)·Δs₁ = ${L.dec(w)} · ${L.dec(ds)} = ${L.dec(w * ds, 3)}`; P.krivulja(k.r, t0, t1, B.rum, 1.5, 12); } }
      for (const t of voz) { const [x, y] = k.r(t); P.tocka(x, y, B.bela, 2.5); }
      const [z0, z1] = [k.r(voz[0]), k.r(voz[voz.length - 1])]; P.napis('začetek', z0[0], z0[1], B.zel, 12, 'center', 0, 24); P.napis('konec', z1[0], z1[1], B.rde, 12, 'center', 0, 24);
      P.napis(k.zapis, 2.35, 1.38, B.siv, 12, 'right', 0, 0); P.risiVlecljive();
      I = integ(k, f, 0, k.b, 400);
      iz.pisi(`${prvi}\nΣ f(Pᵢ)·Δsᵢ (lokov: ${voz.length - 1}) = <b>${L.dec(S, 3)}</b>\n∫f ds = ∫f(r(t))‖r′(t)‖dt = <u>${L.dec(I, 3)}</u>\ndolžina žice Σ Δsᵢ = ${L.dec(dolz, 3)}`);
    });
  },
};
