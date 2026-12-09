// Möbiusova preslikava f(z) = (az + b)/(cz + d): levo krožnica (ali premica) skozi tri vlečljive točke, desno njena slika.
// Slika je narisana tako, da se preslika 360 točk izvora; krožnica skozi pol −d/c postane premica, premica postane krožnica skozi a/c. Pri ad − bc = 0 se vse zlije v eno točko.
export default {
  naslov: 'Tri točke določijo krožnico',
  navodilo: 'Levo vleci tri točke: skoznje gre krožnica, če so v vrsti, pa premica. Desno je njena slika. Rdeči križec levo je pol −d/c, rdeči obroček desno je a/c, slika neskončnosti.',
  montiraj(host, L) {
    const B = L.B, PI = Math.PI, C1 = -2.07, C2 = 2.07, K1 = 0.95, K2 = 0.65, PW = 1.95;
    const mn = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], dl = (a, b) => { const n = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; }, pl = (a, b) => [a[0] + b[0], a[1] + b[1]], od = (a, b) => [a[0] - b[0], a[1] - b[1]];
    const kz = (z, n = 2) => `${L.dec(z[0], n)} ${z[1] < 0 && L.dec(z[1], n) !== L.dec(0, n) ? '−' : '+'} ${L.dec(Math.abs(z[1]), n)}i`;
    const F = [
      { ime: '1/z', a: [0, 0], b: [1, 0], c: [1, 0], d: [0, 0] },
      { ime: '(z − i)/(z + i)', a: [1, 0], b: [0, -1], c: [1, 0], d: [0, 1] },
      { ime: '(2z + 4)/(z + 2)', a: [2, 0], b: [4, 0], c: [1, 0], d: [2, 0] },
    ];
    for (const e of F) { e.f = (z) => dl(pl(mn(e.a, z), e.b), pl(mn(e.c, z), e.d)); e.det = od(mn(e.a, e.d), mn(e.b, e.c)); e.izr = Math.hypot(e.det[0], e.det[1]) < 1e-9; e.pol = dl([-e.d[0], -e.d[1]], e.c); e.inf = dl(e.a, e.c); e.q = dl([-e.det[0], -e.det[1]], mn(e.c, e.c)); }
    const g = L.gumbi(F.map((e) => e.ime), () => { T.forEach((t) => (t.premik = false)); }), P = L.platno({ visina: 178, x: [-4.1, 4.1] }), iz = L.izpis();
    const zT = (t) => [(t.x - C1) / K1, t.y / K1], zL = (z) => [C1 + z[0] * K1, z[1] * K1], wD = (w) => [C2 + w[0] * K2, w[1] * K2];
    const omeji = (p) => { p.x = L.cl(p.x, C1 - 1.85, C1 + 1.85); p.y = L.cl(p.y, -1.85, 1.85); const e = F[g.izbran], dr = T.filter((t) => t !== p);
      if (!e.izr) { const q = zL(e.pol); if (Math.hypot(p.x - q[0], p.y - q[1]) < 0.17) { p.x = q[0]; p.y = q[1]; return; } }
      const u = [dr[1].x - dr[0].x, dr[1].y - dr[0].y], n = Math.hypot(u[0], u[1]); if (n > 0.3) { const s = ((p.x - dr[0].x) * u[0] + (p.y - dr[0].y) * u[1]) / n / n, h = [dr[0].x + s * u[0], dr[0].y + s * u[1]]; if (Math.hypot(p.x - h[0], p.y - h[1]) < 0.11) { p.x = h[0]; p.y = h[1]; } } };
    const T = [[-1, 0.5, B.rum], [0.7, 1.2, B.mod], [0.9, -0.8, B.zel]].map(([x, y, barva]) => P.vlecljiva({ x: C1 + x * K1, y: y * K1, barva, r: 9, omeji }));
    // krožnica skozi tri točke; null, če so kolinearne
    const krozn = (A, Bt, C) => { const D = 2 * (A[0] * (Bt[1] - C[1]) + Bt[0] * (C[1] - A[1]) + C[0] * (A[1] - Bt[1])); if (Math.abs(D) < 1e-3) return null; const a2 = A[0] ** 2 + A[1] ** 2, b2 = Bt[0] ** 2 + Bt[1] ** 2, c2 = C[0] ** 2 + C[1] ** 2, S = [(a2 * (Bt[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - Bt[1])) / D, (a2 * (C[0] - Bt[0]) + b2 * (A[0] - C[0]) + c2 * (Bt[0] - A[0])) / D]; return { S, r: Math.hypot(A[0] - S[0], A[1] - S[1]) }; };
    let st = { izvor: '', slika: '', polNa: false };
    const prem = () => T.some((t) => t.premik);
    L.naloge([
      { b: '1/z: premakni točko, da krožnica ne gre skozi pol 0. Slika je spet krožnica.', ok: () => g.izbran === 0 && prem() && st.izvor === 'k' && st.slika === 'k' },
      { b: 'Povleci eno točko na rdeči križec (pol −d/c). Krožnica skozi pol se preslika v premico.', ok: () => prem() && st.izvor === 'k' && st.slika === 'p' },
      { b: 'Postavi tri točke v vrsto (prilepijo se), stran od pola. Premica se preslika v krožnico, ki gre skozi a/c.', ok: () => prem() && st.izvor === 'p' && st.slika === 'k' },
      { b: 'Past: izberi (2z + 4)/(z + 2). Tu je ad − bc = 0 in vsa krožnica se zlije v eno samo točko: to ni Möbiusova preslikava.', ok: () => g.izbran === 2 && prem() && st.slika === 't' },
    ]);
    const okno = (cx, f) => { const c = P.c; c.save(); c.beginPath(); c.rect(P.sx(cx - PW), P.sy(PW), P.sx(cx + PW) - P.sx(cx - PW), P.sy(-PW) - P.sy(PW)); c.clip(); f(); c.restore(); c.strokeStyle = '#28344a'; c.lineWidth = 1; c.strokeRect(P.sx(cx - PW), P.sy(PW), P.sx(cx + PW) - P.sx(cx - PW), P.sy(-PW) - P.sy(PW)); };
    const pot = (tocke, barva, deb) => { let kos = []; for (const t of tocke) { if (Number.isFinite(t[0]) && Math.abs(t[0]) < 60 && Math.abs(t[1]) < 60) kos.push(t); else { if (kos.length > 1) P.crta(kos, barva, deb); kos = []; } } if (kos.length > 1) P.crta(kos, barva, deb); };
    const kriz = (x, y, b) => { P.crta([[x - 0.1, y - 0.1], [x + 0.1, y + 0.1]], b, 2.5); P.crta([[x - 0.1, y + 0.1], [x + 0.1, y - 0.1]], b, 2.5); };
    P.naRisanje(() => {
      const e = F[g.izbran], [A, Bt, C] = T.map(zT), k = krozn(A, Bt, C); P.pocisti();
      // 360 točk izvora: krožnica S + r e^{it} ali premica A + u·tan(s)
      const u = od(C, A), un = Math.hypot(u[0], u[1]) || 1, vz = [];
      for (let i = 0; i < 360; i++) { if (k) { const t = 2 * PI * i / 360; vz.push([k.S[0] + k.r * Math.cos(t), k.S[1] + k.r * Math.sin(t)]); } else { const t = 3 * Math.tan(PI * (i + 0.5) / 360 - PI / 2); vz.push([A[0] + t * u[0] / un, A[1] + t * u[1] / un]); } }
      const dPol = k ? Math.abs(Math.hypot(e.pol[0] - k.S[0], e.pol[1] - k.S[1]) - k.r) : Math.abs((e.pol[0] - A[0]) * u[1] - (e.pol[1] - A[1]) * u[0]) / un, polNa = !e.izr && dPol < 0.04;
      const sl = vz.map((z) => e.f([z[0] + 1e-9, z[1]])), ks = e.izr || polNa ? null : krozn(sl[k ? 0 : 150], sl[k ? 120 : 180], sl[k ? 240 : 210]);
      st = { izvor: k ? 'k' : 'p', slika: e.izr ? 't' : polNa ? 'p' : 'k', polNa };
      okno(C1, () => { P.crta([zL([-3, 0]), zL([3, 0])], 'rgba(160,185,230,.3)', 1); P.crta([zL([0, -3]), zL([0, 3])], 'rgba(160,185,230,.3)', 1); pot((k ? [...vz, vz[0]] : vz).map(zL), B.bela, 2.5); if (!e.izr) kriz(...zL(e.pol), B.rde); });
      okno(C2, () => { P.crta([wD([-4, 0]), wD([4, 0])], 'rgba(160,185,230,.3)', 1); P.crta([wD([0, -4]), wD([0, 4])], 'rgba(160,185,230,.3)', 1);
        if (e.izr) P.tocka(...wD(sl[0]), B.bela, 7); else { pot((k && !polNa ? [...sl, sl[0]] : sl).map(wD), B.bela, 2.5); const q = wD(e.inf); P.krog(q[0], q[1], 0.11, B.rde, 2.5); }
        T.forEach((t) => { const w = e.f(zT(t)); if (Number.isFinite(w[0]) && Math.hypot(w[0], w[1]) < 50) P.tocka(...wD(w), t.barva, 5.5); }); });
      P.napis('z', C1 - PW, PW, B.siv, 13, 'left', 6, 16); P.napis('w = f(z)', C2 - PW, PW, B.siv, 13, 'left', 6, 16); P.puscica(-0.09, 0, 0.09, 0, B.siv, 2); P.risiVlecljive();
      const opis = (q) => `krožnica, r = ${L.dec(q.r, 1)},\n  središče ${kz(q.S, 1)}`;
      iz.pisi(`f(z) = ${e.ime}\nad − bc = <b>${kz(e.det, 0)}</b>${e.izr ? ' <s>(ni dovoljeno)</s>' : ''}\n${e.izr ? 'f(z) = 2(z + 2)/(z + 2) = 2: konstanta' : `= ${kz(e.inf, 0)} + (${kz(e.q, 0)})/(z + (${kz(dl(e.d, e.c), 0)}))`}\nizvor: <i>${k ? opis(k) : 'premica'}</i>${polNa ? '\n  <s>gre skozi pol −d/c</s>' : ''}\nslika: <u>${e.izr ? 'ena sama točka ' + kz(sl[0], 0) : ks ? opis(ks) : 'premica'}</u>`);
    });
  },
};
