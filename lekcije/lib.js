// Pripomočki za interaktivne modele v lekcijah (2D platno, 3D prizor, drsniki, izpisi, naloge).
// Model je modul lekcije/<idKartice>.js:  export default { naslov, navodilo, montiraj(host, L) { ...; return () => pocisti; } }
// L je ta knjižnica. Vse, kar model ustvari prek L.*, se samo počisti, ko uporabnik zapusti lekcijo.
export const BARVE = { rum: '#ffc530', bela: '#ffffff', mod: '#6ea8ff', zel: '#3ecf8e', rde: '#ff6b6b', vij: '#c58bff', siv: '#93a1b8', crta: '#33425e', ozadje: '#0b1019' };
export const dec = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('.', ',').replace('-', '−');
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };

export function ustvari(host, idKartice) {
  const cistila = [], B = BARVE; let rafi = [];
  const L = { B, dec, cl,
    // ---- drsnik: L.drsnik({oznaka:'t', min:0, max:6.28, korak:0.01, vrednost:1}) → {v, nastavi(x)} ----
    drsnik({ oznaka = '', min = 0, max = 1, korak = 0.01, vrednost = 0, enota = '', mest = 2 } = {}) {
      const e = el(`<label class="lk-drsnik"><span>${oznaka}</span><input type="range" min="${min}" max="${max}" step="${korak}" value="${vrednost}"><b></b></label>`); host.append(e);
      const inp = e.querySelector('input'), b = e.querySelector('b'), o = { get v() { return parseFloat(inp.value); }, nastavi(x) { inp.value = x; pisi(); }, naSpremembo: null, el: e };
      const pisi = () => { b.textContent = dec(o.v, mest) + (enota ? ' ' + enota : ''); }; inp.addEventListener('input', () => { pisi(); o.naSpremembo?.(o.v); }); pisi(); return o; },
    // ---- gumbi: L.gumbi(['z²','1/z'], i => ...) → {izbran} ----
    gumbi(imena, naIzbiro, zacetni = 0) { const e = el(`<div class="lk-gumbi"></div>`); host.append(e); const o = { izbran: zacetni };
      imena.forEach((ime, i) => { const g = el(`<button>${ime}</button>`); g.classList.toggle('akt', i === zacetni); g.onclick = () => { o.izbran = i; [...e.children].forEach((x, j) => x.classList.toggle('akt', j === i)); naIzbiro?.(i); }; e.append(g); }); return o; },
    gumb(ime, naKlik) { const g = el(`<button class="lk-gumb">${ime}</button>`); g.onclick = naKlik; host.append(g); return g; },
    // ---- izpis številk/besedila: const iz = L.izpis(); iz.pisi('κ = <b>0,25</b>') ----
    izpis() { const e = el(`<div class="lk-izpis"></div>`); host.append(e); return { el: e, pisi(h) { if (e._h !== h) { e.innerHTML = h; e._h = h; } } }; },
    besedilo(h) { const e = el(`<p class="lk-bes">${h}</p>`); host.append(e); return e; },
    // ---- naloge: L.naloge([{b:'Postavi točko na vrh', ok:()=>pogoj}, ...]) – pogoj se preverja sproti; opravljena ostane opravljena ----
    naloge(seznam) { const K = 'ucilnica.naloge.' + idKartice; let st = {}; try { st = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
      const e = el(`<div class="lk-naloge"><div class="lk-nas">Preizkusi</div></div>`); host.append(e);
      const vr = seznam.map((n, i) => { const r = el(`<div class="lk-nal ${st[i] ? 'ok' : ''}"><i>${st[i] ? '✓' : i + 1}</i><span>${n.b}</span></div>`); e.append(r); return r; });
      const iv = setInterval(() => seznam.forEach((n, i) => { if (st[i]) return; let ok = false; try { ok = !!n.ok(); } catch (x) {} if (ok) { st[i] = 1; vr[i].classList.add('ok', 'nov'); vr[i].querySelector('i').textContent = '✓'; try { localStorage.setItem(K, JSON.stringify(st)); } catch (x) {} host.dispatchEvent(new CustomEvent('naloga', { bubbles: true })); } }), 250);
      cistila.push(() => clearInterval(iv)); return { opravljene: () => seznam.filter((_, i) => st[i]).length, vse: seznam.length }; },
    // ---- 2D platno v svetovnih koordinatah: const P = L.platno({visina:320, x:[-3,3], sredinaY:0}) ----
    platno({ visina = 320, x = [-3, 3], sredinaY = 0 } = {}) {
      const cv = el(`<canvas class="lk-platno" style="height:${visina}px"></canvas>`); host.append(cv); const c = cv.getContext('2d'); let W = 0, H = 0, m = 1; const vlec = []; let drzi = null;
      const meri = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; if (!W) return; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); m = W / (x[1] - x[0]); };
      const P = { c, cv, get W() { return W; }, get H() { return H; }, x,
        sx: (wx) => (wx - x[0]) * m, sy: (wy) => H / 2 - (wy - sredinaY) * m, wx: (px) => px / m + x[0], wy: (py) => (H / 2 - py) / m + sredinaY,
        get yMin() { return sredinaY - H / 2 / m; }, get yMax() { return sredinaY + H / 2 / m; },
        pocisti() { if (!W) meri(); c.clearRect(0, 0, W, H); },
        mreza(korak = 1, osi = true) { c.lineWidth = 1; c.strokeStyle = 'rgba(120,150,200,.13)'; c.beginPath(); for (let a = Math.ceil(x[0] / korak) * korak; a <= x[1]; a += korak) { c.moveTo(P.sx(a), 0); c.lineTo(P.sx(a), H); } for (let a = Math.ceil(P.yMin / korak) * korak; a <= P.yMax; a += korak) { c.moveTo(0, P.sy(a)); c.lineTo(W, P.sy(a)); } c.stroke();
          if (osi) { c.strokeStyle = 'rgba(160,185,230,.45)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, P.sy(0)); c.lineTo(W, P.sy(0)); c.moveTo(P.sx(0), 0); c.lineTo(P.sx(0), H); c.stroke(); } },
        crta(tocke, barva = B.bela, deb = 2.5, crtkano) { c.strokeStyle = barva; c.lineWidth = deb; c.lineJoin = c.lineCap = 'round'; c.setLineDash(crtkano || []); c.beginPath(); tocke.forEach(([a, b], i) => (i ? c.lineTo(P.sx(a), P.sy(b)) : c.moveTo(P.sx(a), P.sy(b)))); c.stroke(); c.setLineDash([]); },
        graf(f, barva = B.mod, deb = 2.5, od = x[0], do_ = x[1], n = 240) { const t = []; for (let i = 0; i <= n; i++) { const a = od + (do_ - od) * i / n, b = f(a); if (Number.isFinite(b)) t.push([a, b]); } P.crta(t, barva, deb); },
        krivulja(r, t0, t1, barva = B.mod, deb = 2.5, n = 240) { const t = []; for (let i = 0; i <= n; i++) t.push(r(t0 + (t1 - t0) * i / n)); P.crta(t, barva, deb); },
        puscica(x0, y0, x1, y1, barva = B.rum, deb = 3) { const X0 = P.sx(x0), Y0 = P.sy(y0), X1 = P.sx(x1), Y1 = P.sy(y1), a = Math.atan2(Y1 - Y0, X1 - X0), h = deb * 3.4; if (Math.hypot(X1 - X0, Y1 - Y0) < 3) return; c.strokeStyle = c.fillStyle = barva; c.lineWidth = deb; c.lineCap = 'round'; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1 - h * 0.6 * Math.cos(a), Y1 - h * 0.6 * Math.sin(a)); c.stroke(); c.beginPath(); c.moveTo(X1, Y1); c.lineTo(X1 - h * Math.cos(a - 0.45), Y1 - h * Math.sin(a - 0.45)); c.lineTo(X1 - h * Math.cos(a + 0.45), Y1 - h * Math.sin(a + 0.45)); c.fill(); },
        tocka(a, b, barva = B.rum, r = 6) { c.fillStyle = barva; c.beginPath(); c.arc(P.sx(a), P.sy(b), r, 0, 7); c.fill(); },
        krog(a, b, r, barva = B.siv, deb = 2, polni) { c.beginPath(); c.arc(P.sx(a), P.sy(b), r * m, 0, 7); if (polni) { c.fillStyle = polni; c.fill(); } c.strokeStyle = barva; c.lineWidth = deb; c.stroke(); },
        lik(tocke, polni, rob) { c.beginPath(); tocke.forEach(([a, b], i) => (i ? c.lineTo(P.sx(a), P.sy(b)) : c.moveTo(P.sx(a), P.sy(b)))); c.closePath(); if (polni) { c.fillStyle = polni; c.fill(); } if (rob) { c.strokeStyle = rob; c.lineWidth = 1.5; c.stroke(); } },
        napis(s, a, b, barva = B.siv, vel = 13, poravnava = 'left', dx = 6, dy = -6) { c.fillStyle = barva; c.font = `600 ${vel}px system-ui,sans-serif`; c.textAlign = poravnava; c.fillText(s, P.sx(a) + dx, P.sy(b) + dy); },
        // vlečljiva točka: const T = P.vlecljiva({x:1, y:1, barva, omeji:(p)=>{...}}) – T.x, T.y se spreminjata z vlečenjem; riše se s P.risiVlecljive()
        vlecljiva(t) { t.barva = t.barva || B.rum; t.r = t.r || 11; vlec.push(t); cv.style.touchAction = 'none'; return t; },
        risiVlecljive() { for (const t of vlec) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(P.sx(t.x), P.sy(t.y), t.r + 7, 0, 7); c.fill(); P.tocka(t.x, t.y, t.barva, t.r); c.strokeStyle = '#0b1019'; c.lineWidth = 2; c.stroke(); } },
        naRisanje(f) { let id = 0, ziv = true, viden = true; const io = new IntersectionObserver((e) => (viden = e[0].isIntersecting)); io.observe(cv); const k = (ms) => { if (!ziv) return; if (viden) { if (!W || cv.clientWidth !== W) meri(); f(ms / 1000); } id = requestAnimationFrame(k); }; id = requestAnimationFrame(k); cistila.push(() => { ziv = false; cancelAnimationFrame(id); io.disconnect(); }); } };
      const kje = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.addEventListener('pointerdown', (e) => { const [px, py] = kje(e); let naj = null, nd = 34; for (const t of vlec) { const d = Math.hypot(P.sx(t.x) - px, P.sy(t.y) - py); if (d < nd) { nd = d; naj = t; } } if (naj) { drzi = naj; cv.setPointerCapture(e.pointerId); e.preventDefault(); } else P.naTap?.(P.wx(px), P.wy(py)); });
      cv.addEventListener('pointermove', (e) => { if (!drzi) return; const [px, py] = kje(e); drzi.x = cl(P.wx(px), x[0], x[1]); drzi.y = cl(P.wy(py), P.yMin, P.yMax); drzi.omeji?.(drzi); drzi.premik = true; });
      const spusti = () => { drzi = null; }; cv.addEventListener('pointerup', spusti); cv.addEventListener('pointercancel', spusti);
      return P; },
    // ---- 3D prizor (three.js): const S = await L.prizor3d({visina:340}); S.sc.add(...); S.naRisanje(t => ...) ; vrtenje pogleda z vlečenjem ----
    async prizor3d({ visina = 340, razdalja = 9, cilj = [0, 0, 0], kot = 0.7, nagib = 0.45 } = {}) {
      const THREE = await import('three'); const cv = el(`<canvas class="lk-platno" style="height:${visina}px;touch-action:none"></canvas>`); host.append(cv);
      const gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }), sc = new THREE.Scene(), kam = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
      sc.add(new THREE.HemisphereLight('#cfe0ff', '#1a1612', 1.1)); const s = new THREE.DirectionalLight('#fff', 2.2); s.position.set(4, 8, 5); sc.add(s);
      const S = { THREE, sc, kam, gl, cv, kot, nagib, razdalja, cilj: new THREE.Vector3(...cilj),
        snov: (barva, o = {}) => new THREE.MeshStandardMaterial({ color: barva, roughness: 0.5, ...o }), steklo: (barva = '#a9d4ff', op = 0.3) => new THREE.MeshStandardMaterial({ color: barva, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false, roughness: 0.2 }),
        dodaj(geo, mat, x = 0, y = 0, z = 0) { const me = new THREE.Mesh(geo, mat); me.position.set(x, y, z); sc.add(me); return me; },
        // ploskev z = f(x, y) (v three je navpična os y): S.ploskev((x,y)=>..., {x:[-2,2], y:[-2,2], n:40, barva})
        ploskev(f, { x = [-2, 2], y = [-2, 2], n = 40, barva = '#4d9bff', mreza = true } = {}) { const g = new THREE.PlaneGeometry(x[1] - x[0], y[1] - y[0], n, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i) + (x[0] + x[1]) / 2, Y = p.getY(i) + (y[0] + y[1]) / 2; p.setXYZ(i, X, f(X, Y), -Y); } g.computeVertexNormals(); const me = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: barva, side: THREE.DoubleSide, roughness: 0.55, transparent: true, opacity: 0.9 })); sc.add(me); if (mreza) { const w = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.PlaneGeometry(x[1] - x[0], y[1] - y[0], 10, 10)), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25 })); const q = w.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const X = q.getX(i) + (x[0] + x[1]) / 2, Y = q.getY(i) + (y[0] + y[1]) / 2; q.setXYZ(i, X, f(X, Y) + 0.004, -Y); } sc.add(w); } return me; },
        // matematične koordinate (x, y, z navzgor) → three (x, z, −y)
        v: (x, y, z) => new THREE.Vector3(x, z, -y),
        puscica(barva, deb = 0.045) { const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: barva, emissive: barva, emissiveIntensity: 0.35 }), st = new THREE.Mesh(new THREE.CylinderGeometry(deb, deb, 1, 12), mat), ko = new THREE.Mesh(new THREE.ConeGeometry(deb * 2.6, deb * 6, 16), mat); g.add(st, ko); sc.add(g);
          g.postavi = (od, do_) => { const d = new THREE.Vector3().subVectors(do_, od), dl = d.length(); g.visible = dl > deb * 7; if (!g.visible) return; g.position.copy(od); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); st.scale.y = dl - deb * 6; st.position.y = (dl - deb * 6) / 2; ko.position.y = dl - deb * 3; }; return g; },
        krogla(barva, r = 0.09) { return S.dodaj(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshStandardMaterial({ color: barva, emissive: barva, emissiveIntensity: 0.3 })); },
        crta(tocke, barva = '#fff') { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(tocke), new THREE.LineBasicMaterial({ color: barva })); sc.add(l); return l; },
        osi(d = 2.5) { for (const [a, b] of [[S.v(d, 0, 0), '#ff6b6b'], [S.v(0, d, 0), '#3ecf8e'], [S.v(0, 0, d), '#6ea8ff']]) S.crta([new THREE.Vector3(), a], b); },
        naRisanje(f) { let id = 0, ziv = true, viden = true, W = 0; const io = new IntersectionObserver((e) => (viden = e[0].isIntersecting)); io.observe(cv);
          const k = (ms) => { if (!ziv) return; if (viden) { if (cv.clientWidth !== W) { W = cv.clientWidth; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(W, cv.clientHeight, false); kam.aspect = W / cv.clientHeight; kam.updateProjectionMatrix(); }
            f(ms / 1000); kam.position.set(S.cilj.x + S.razdalja * Math.cos(S.nagib) * Math.sin(S.kot), S.cilj.y + S.razdalja * Math.sin(S.nagib), S.cilj.z + S.razdalja * Math.cos(S.nagib) * Math.cos(S.kot)); kam.lookAt(S.cilj); gl.render(sc, kam); } id = requestAnimationFrame(k); }; id = requestAnimationFrame(k);
          cistila.push(() => { ziv = false; cancelAnimationFrame(id); io.disconnect(); gl.dispose(); }); } };
      let z = null; cv.addEventListener('pointerdown', (e) => { z = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', (e) => { if (!z) return; S.kot -= (e.clientX - z[0]) * 0.008; S.nagib = cl(S.nagib + (e.clientY - z[1]) * 0.006, -0.2, 1.45); z = [e.clientX, e.clientY]; S.zavrten = true; }); const sp = () => (z = null); cv.addEventListener('pointerup', sp); cv.addEventListener('pointercancel', sp);
      return S; },
    naKoncu(f) { cistila.push(f); },
  };
  return { L, pocisti() { cistila.forEach((f) => { try { f(); } catch (e) {} }); } };
}

export const CSS = `
.lk-platno{display:block;width:100%;background:#0b1019;border:1px solid #28344a;border-radius:16px;margin:10px 0}
.lk-drsnik{display:flex;align-items:center;gap:10px;margin:8px 2px;color:#93a1b8;font-size:14px}
.lk-drsnik span{min-width:34px;font-weight:700;color:#e8edf5}
.lk-drsnik input{flex:1;accent-color:#ffc530;height:36px;min-width:0}
.lk-drsnik b{min-width:62px;text-align:right;color:#ffc530;font:700 14px ui-monospace,Menlo,monospace}
.lk-gumbi{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.lk-gumbi button,.lk-gumb{padding:9px 14px;border-radius:99px;font-size:14px;font-weight:600}
.lk-gumbi button.akt{background:#ffc530;color:#12161f;border-color:#ffc530}
.lk-izpis{white-space:pre-wrap;overflow-wrap:anywhere;font:600 13.5px/1.55 ui-monospace,Menlo,Consolas,monospace;color:#e8edf5;background:#0b1019;border:1px solid #28344a;border-radius:12px;padding:10px 12px;margin:8px 0;min-height:22px}
.lk-izpis b{color:#ffc530}.lk-izpis i{color:#6ea8ff;font-style:normal}.lk-izpis u{color:#3ecf8e;text-decoration:none}.lk-izpis s{color:#ff6b6b;text-decoration:none}
.lk-bes{color:#c9d4e6;font-size:15px;margin:8px 2px}
.lk-naloge{margin:12px 0 4px}.lk-nas{font-size:12px;text-transform:uppercase;letter-spacing:.9px;color:#93a1b8;font-weight:700;margin-bottom:6px}
.lk-nal{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid #28344a;font-size:15px}
.lk-nal i{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid #28344a;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:800;color:#93a1b8}
.lk-nal.ok i{background:#3ecf8e;border-color:#3ecf8e;color:#0b1019}.lk-nal.ok span{color:#93a1b8}
.lk-nal.nov{animation:lkn .5s}@keyframes lkn{0%{transform:scale(1)}40%{transform:scale(1.04);background:rgba(62,207,142,.15)}100%{transform:scale(1)}}
`;
