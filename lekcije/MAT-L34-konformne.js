// Konformnost: levo mreža v ravnini z in dva žarka iz z₀ pod kotom α, desno njuna slika s f. Kot med slikama je izmerjen iz slike (končne razlike), ne iz formule.
// z² v točki 0 (f′ = 0) kot podvoji; z̄ ohrani velikost kota, a obrne smisel vrtenja (antikonformna).
export default {
  naslov: 'Izmeri kot pred preslikavo in po njej',
  navodilo: 'Levo je ravnina z, desno njena slika w = f(z). Rumeno točko z₀ vleci po levi mreži. Iz nje gresta rdeč in zelen žarek pod kotom α; desno vidiš njuni sliki in izmerjeni kot med njima.',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI, C1 = -2.07, C2 = 2.07, K1 = 1.3, PW = 1.95;
    const mn = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], dl = (a, b) => { const n = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; };
    const kz = (z) => `${L.dec(z[0])} ${z[1] < 0 && L.dec(z[1]) !== '0,00' ? '−' : '+'} ${L.dec(Math.abs(z[1]))}i`;
    const a = [1.3 * Math.cos(2 * PI / 9), 1.3 * Math.sin(2 * PI / 9)], Bk = [0.4, 0.3];
    const F = [
      { ime: 'z²', f: (z) => mn(z, z), k: 0.62 },
      { ime: '1/z', f: (z) => dl([1, 0], z), k: 0.95 },
      { ime: 'az + B', f: (z) => { const w = mn(a, z); return [w[0] + Bk[0], w[1] + Bk[1]]; }, k: 0.6, op: 'a = 1,3·e^(40°·i), B = 0,40 + 0,30i' },
      { ime: 'z̄', f: (z) => [z[0], -z[1]], k: 1.3 },
    ];
    const g = L.gumbi(F.map((e) => e.ime), () => { T.premik = false; }), P = L.platno({ visina: 178, x: [-4.1, 4.1] });
    const al = L.drsnik({ oznaka: 'α (°)', min: 20, max: 85, korak: 5, vrednost: 60, mest: 0 }), iz = L.izpis();
    const T = P.vlecljiva({ x: C1 + 0.9 * K1, y: 0.6 * K1, r: 9, omeji: (p) => { p.x = L.cl(p.x, C1 - 1.85, C1 + 1.85); p.y = L.cl(p.y, -1.85, 1.85); const r = Math.hypot(p.x - C1, p.y) / K1;
      if (g.izbran === 1) { if (r < 0.25) { const q = r < 1e-6 ? [1, 0] : [(p.x - C1) / K1 / r, p.y / K1 / r]; p.x = C1 + 0.25 * K1 * q[0]; p.y = 0.25 * K1 * q[1]; } } else if (r < 0.13) { p.x = C1; p.y = 0; } } });
    let kot = 0, r0 = 1;
    L.naloge([
      { b: 'z²: postavi z₀ kamorkoli stran od 0 in spreminjaj α. Kot po preslikavi je vedno enak kotu pred njo.', ok: () => g.izbran === 0 && T.premik && r0 > 0.4 && Math.abs(kot - al.v) < 0.5 },
      { b: 'z²: pripelji z₀ v točko 0 (prilepi se). Tam je f′ = 0 in kot se podvoji: preslikava tam ni konformna.', ok: () => g.izbran === 0 && r0 === 0 && Math.abs(kot - 2 * al.v) < 0.5 },
      { b: '1/z: premici mreže se ukrivita v krožnice, kot pa ostane α. Premakni z₀ in preveri.', ok: () => g.izbran === 1 && T.premik && Math.abs(kot - al.v) < 0.5 },
      { b: 'Past: z̄ ohrani velikost kota, a obrne smisel vrtenja (kot −α). To je antikonformna preslikava.', ok: () => g.izbran === 3 && T.premik && Math.abs(kot + al.v) < 0.5 },
    ]);
    const okno = (cx, f) => { const c = P.c; c.save(); c.beginPath(); c.rect(P.sx(cx - PW), P.sy(PW), P.sx(cx + PW) - P.sx(cx - PW), P.sy(-PW) - P.sy(PW)); c.clip(); f(); c.restore(); c.strokeStyle = '#28344a'; c.lineWidth = 1; c.strokeRect(P.sx(cx - PW), P.sy(PW), P.sx(cx + PW) - P.sx(cx - PW), P.sy(-PW) - P.sy(PW)); };
    // lomljenka s prekinitvami tam, kjer slika pobegne (npr. 1/z ob 0)
    const pot = (tocke, barva, deb) => { let kos = []; for (const t of tocke) { if (Number.isFinite(t[0]) && Math.abs(t[0]) < 30 && Math.abs(t[1]) < 30) kos.push(t); else { if (kos.length > 1) P.crta(kos, barva, deb); kos = []; } } if (kos.length > 1) P.crta(kos, barva, deb); };
    P.naRisanje(() => {
      T.omeji(T); const e = F[g.izbran], z0 = [(T.x - C1) / K1, T.y / K1], w0 = e.f(z0), zL = (z) => [C1 + z[0] * K1, z[1] * K1], wD = (w) => [C2 + w[0] * e.k, w[1] * e.k]; r0 = Math.hypot(z0[0], z0[1]); P.pocisti();
      const th = PI / 18, alfa = al.v * PI / 180, d1 = [Math.cos(th), Math.sin(th)], d2 = [Math.cos(th + alfa), Math.sin(th + alfa)], zar = (d, t) => [z0[0] + t * d[0], z0[1] + t * d[1]];
      // izmerjeni kot med slikama žarkov: arg( (f(z₀+h·d₂) − f(z₀)) / (f(z₀+h·d₁) − f(z₀)) )
      const h = 1e-3, raz = (d) => { const w = e.f(zar(d, h)); return [w[0] - w0[0], w[1] - w0[1]]; }, t1 = raz(d1), t2 = raz(d2), q = dl(t2, t1); kot = Math.atan2(q[1], q[0]) * 180 / PI;
      // odvod iz dveh smeri: če se ne ujemata, f′ ne obstaja
      const od = (s) => { const p = e.f([z0[0] + s[0] * h, z0[1] + s[1] * h]), m = e.f([z0[0] - s[0] * h, z0[1] - s[1] * h]); return dl([p[0] - m[0], p[1] - m[1]], [2 * h * s[0], 2 * h * s[1]]); }, D1 = od([1, 0]), D2 = od([0, 1]), obstaja = Math.hypot(D1[0] - D2[0], D1[1] - D2[1]) < 1e-3, ad = Math.hypot(D1[0], D1[1]);
      const N = 60, lin = (fz) => Array.from({ length: N + 1 }, (_, i) => fz(-1.5 + 3 * i / N));
      okno(C1, () => { for (let c = -1.5; c <= 1.51; c += 0.5) { P.crta(lin((t) => zL([c, t])), 'rgba(110,168,255,.5)', 1); P.crta(lin((t) => zL([t, c])), 'rgba(197,139,255,.5)', 1); }
        P.crta([zL(z0), zL(zar(d1, 0.85))], B.rde, 3); P.crta([zL(z0), zL(zar(d2, 0.85))], B.zel, 3); P.krivulja((t) => [T.x + 0.42 * Math.cos(t), T.y + 0.42 * Math.sin(t)], th, th + alfa, B.rum, 2, 20); });
      okno(C2, () => { for (let c = -1.5; c <= 1.51; c += 0.5) { pot(lin((t) => wD(e.f([c, t + 1e-7]))), 'rgba(110,168,255,.5)', 1); pot(lin((t) => wD(e.f([t + 1e-7, c]))), 'rgba(197,139,255,.5)', 1); }
        const sl = (d) => Array.from({ length: 31 }, (_, i) => wD(e.f(zar(d, 0.85 * i / 30)))); pot(sl(d1), B.rde, 3); pot(sl(d2), B.zel, 3);
        const W = wD(w0), a1 = Math.atan2(t1[1], t1[0]); P.krivulja((t) => [W[0] + 0.42 * Math.cos(t), W[1] + 0.42 * Math.sin(t)], a1, a1 + kot * PI / 180, B.rum, 2, 20); P.tocka(W[0], W[1], B.rum, 5); });
      P.napis('z', C1 - PW, PW, B.siv, 13, 'left', 6, 16); P.napis('w = f(z)', C2 - PW, PW, B.siv, 13, 'left', 6, 16); P.puscica(-0.09, 0, 0.09, 0, B.siv, 2); P.risiVlecljive();
      const sodba = Math.abs(kot - al.v) < 0.5 ? '<u>kot in smisel ohranjena: konformna</u>' : Math.abs(kot + al.v) < 0.5 ? '<s>smisel vrtenja obrnjen: antikonformna</s>' : '<s>kot se ne ohrani: tu ni konformna</s>';
      iz.pisi(`f(z) = ${e.ime}${e.op ? '\n' + e.op : ''}\nz₀ = ${kz(z0)}\nf(z₀) = ${kz(w0)}\n${obstaja ? `f′(z₀) = <i>${kz(D1)}</i>\nrazteg |f′| = ${L.dec(ad)}, zasuk ${ad < 1e-6 ? 'ni določen' : L.dec(Math.atan2(D1[1], D1[0]) * 180 / PI, 0) + '°'}` : '<s>f′(z₀) ne obstaja</s>: količnik je odvisen\nod smeri (v smeri 1: ' + L.dec(D1[0], 0) + ', v smeri i: ' + L.dec(D2[0], 0) + ')'}\nkot: prej <b>${L.dec(al.v, 0)}°</b> → potem <b>${L.dec(kot, 0)}°</b>\n${sodba}`);
    });
  },
};
