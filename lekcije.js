// Interaktivne lekcije: ena lekcija na kartico iz StudyLocka. Povezava na lekcijo: #k=<id kartice>.
import { ustvari, CSS as LCSS } from './lekcije/lib.js';
const API = 'https://studylock.blaz-gregorc05.workers.dev/api/public/today', K = 'ucilnica.kartice.v1';
const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const danes = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Ljubljana' }).format(new Date());
const lepDatum = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('sl-SI', { weekday: 'short', day: 'numeric', month: 'numeric' });
let st = {}; try { st = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
const shrani = () => { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} };
// reel, ki spada h kartici (dodatek)
const VIDEO = { L01: 'mat01-krivulje', L02: 'mat01-krivulje', L09: 'mat06-jacobi', L11: 'mat07-trojni', L12: 'mat07-trojni', L13: 'mat08-gradient', L14: 'mat08-gradient', L15: 'mat08-divrot', 'L16-rotor': 'mat08-divrot', 'L16-potencial': 'mat09-potencial', L18: 'mat10-delo', L19: 'mat12-green', L20: 'mat09-potencial', L22: 'mat11-pretok', L23: 'mat12-gauss', L24: 'mat12-stokes', L27: 'mat13-kompleksna', L31: 'mat18-residui', L32: 'mat18-residui' };
const videoZa = (id) => { const m = id.match(/MAT-(L\d+)-(.*)/); return m ? VIDEO[`${m[1]}-${m[2]}`] || VIDEO[m[1]] : null; };

export const CSS = LCSS + `
.lk h2{font-size:22px;line-height:1.25;margin:6px 0 8px}
.lk .plain{white-space:pre-line;color:#c9d4e6;font-size:15px}
.lk .plain b{color:#ffd27a}
.lk .koraki{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.lk .korak{display:flex;gap:10px;align-items:flex-start;text-align:left;padding:12px 14px;border-radius:14px;font-size:15px;line-height:1.35;width:100%}
.lk .korak i{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid #28344a;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:800}
.lk .korak.ok{border-color:#3ecf8e;background:rgba(62,207,142,.1)}.lk .korak.ok i{background:#3ecf8e;border-color:#3ecf8e;color:#0b1019}
.lk .korak.ne{animation:lktres .3s;border-color:#ff6b6b}@keyframes lktres{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.lk .krit{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-top:1px solid #28344a;font-size:15px;cursor:pointer}
.lk .krit:first-of-type{border-top:0}.lk .krit input{width:22px;height:22px;accent-color:#3ecf8e;flex:none;margin-top:1px}
.lk .razlaga{font-size:16px;line-height:1.65;color:#dbe3f0}.lk .razlaga .katex{font-size:1.02em;color:#ffd27a}
.lk .ocena{font-size:30px;font-weight:800;margin:6px 0}
.lk .vir{display:block;margin-top:8px;padding:11px 13px;border-radius:12px;background:#1c2638;color:#e8edf5;text-decoration:none;font-size:14px}
.lk .vir small{color:#93a1b8;display:block}
.lk textarea{width:100%;min-height:90px;background:#0b1019;border:1px solid #28344a;border-radius:12px;color:#e8edf5;font:inherit;padding:12px;margin-top:8px}
.znak{font-size:11px;font-weight:700;border-radius:7px;padding:2px 7px;background:#1c2638;color:#ffc530;margin-left:6px;white-space:nowrap}
`;

let podatki = null;
async function nalozi() {
  if (podatki) return podatki;
  const [posnetek, ziv, modeli] = await Promise.all([
    fetch('lekcije/kartice.json', { cache: 'no-cache' }).then((r) => r.json()).catch(() => ({ dnevi: {}, karte: {} })),
    fetch(API).then((r) => r.json()).catch(() => null),
    fetch('lekcije/modeli.json', { cache: 'no-cache' }).then((r) => r.json()).catch(() => [])]);
  const karte = { ...posnetek.karte }; for (const k of [...(ziv?.new_cards || []), ...(ziv?.trener?.cards || [])]) karte[k.id] = { ...karte[k.id], ...k };
  const dnevi = { ...posnetek.dnevi }; if (ziv?.date) dnevi[ziv.date] = { ...(dnevi[ziv.date] || {}), karte: (ziv.new_cards || []).map((k) => k.id), nlm: ziv.notebooklm };
  const prvic = {}; for (const d of Object.keys(dnevi).sort()) for (const id of dnevi[d].karte || []) if (!prvic[id]) prvic[id] = d;
  return (podatki = { karte, dnevi, prvic, modeli: new Set(modeli), roki: ziv?.exams || {}, trener: ziv?.trener || null, datum: ziv?.date || null, nlm: ziv?.notebooklm || null, ure: ziv?.hours_today ?? null, koncepti: (ziv?.concepts || []).filter((c) => (ziv.today_concept_ids || []).includes(c.id)) });
}
const opravljena = (id) => st[id]?.ocena != null && st[id].ocena >= 0.99;

let katexP = null;
function katex() { return katexP || (katexP = new Promise((res) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css'; document.head.append(l); const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js'; s.onload = () => res(window.katex); s.onerror = () => res(null); document.head.append(s); })); }
async function matematika(besedilo) { const kt = await katex(); return esc(besedilo).replace(/\\\((.+?)\\\)/g, (m, f) => { const izv = f.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'); try { return kt ? kt.renderToString(izv, { throwOnError: false }) : izv; } catch (e) { return izv; } }).replace(/\. (?=[A-ZČŠŽ])/g, '. '); }

let cistilo = null;
export function ustavi() { cistilo?.(); cistilo = null; }

export async function prikaziDanes(app) {
  // Danes = isti dnevni cilj kot jutranji mail in Ustni trener (strežnik), ne stari posnetek razporeda.
  ustavi(); const P = await nalozi(), d = danes();
  const vrsta = (id, extra = '') => { const k = P.karte[id]; if (!k) return ''; const ok = !!k.odgovorjeno_danes; return `<li data-k="${esc(id)}"><span class="kljuk ${ok ? 'da' : ''}">${ok ? '✓' : ''}</span><div><div>${esc(k.question)}${P.modeli.has(id) ? '<span class="znak">model</span>' : ''}</div><small>${esc(k.chapter)}${extra}</small></div></li>`; };
  const rok = Object.entries(P.roki).map(([i, dat]) => [i, Math.ceil((Date.parse(dat) - Date.now()) / 864e5)]).filter(([, n]) => n >= 0).sort((a, b) => a[1] - b[1])[0];
  const glava = `<div class="lbl" style="margin-top:0">Danes · ${lepDatum(d)}${P.ure != null ? ` · plan ${P.ure} h` : ''}${rok ? ` · ${esc(rok[0])} čez ${rok[1]} dni` : ''}</div>`;
  if (!P.trener || P.datum !== d) { app.append($(`<div><section class="card">${glava}<p class="mali">Današnjega plana ni bilo mogoče naložiti. Preveri povezavo in osveži.</p></section></div>`)); return; }
  const ids = (P.trener.ids || []).filter((id) => P.karte[id]), nove = ids.filter((id) => P.karte[id].nova), pon = ids.filter((id) => !P.karte[id].nova);
  const nar = ids.filter((id) => P.karte[id].odgovorjeno_danes).length;
  const poPredmetih = {}; for (const c of P.koncepti) (poPredmetih[c.subject] = poPredmetih[c.subject] || []).push(c);
  app.append($(`<div><section class="card">${glava}
    <p class="mali" style="margin-top:0">Ustno MAT III: ${ids.length} kartic${nove.length ? ` (${nove.length} novih + ${pon.length} ponovitev)` : ''}. Kljukica = odgovorjeno v Ustnem trenerju danes.</p>
    <div class="bar" style="margin-top:10px"><div style="width:${100 * nar / (ids.length || 1)}%"></div></div><p class="mali" style="margin:6px 0 0">${nar} od ${ids.length} danes opravljenih</p></section>
    ${nove.length ? `<section class="card"><div class="lbl" style="margin-top:0">Nove · ${nove.length}</div><ul class="seznam">${nove.map((id) => vrsta(id)).join('')}</ul></section>` : ''}
    ${pon.length ? `<section class="card"><div class="lbl" style="margin-top:0">Ponovitve · ${pon.length}</div><ul class="seznam">${pon.map((id) => vrsta(id)).join('')}</ul></section>` : ''}
    ${P.koncepti.length ? `<section class="card"><div class="lbl" style="margin-top:0">Pisni del danes · ${P.koncepti.length} konceptov</div>${Object.entries(poPredmetih).map(([s, cs]) => `<p class="mali" style="margin:10px 0 4px"><b>${esc(s)}</b></p><ul class="seznam">${cs.map((c) => `<li><span class="kljuk"></span><div><div>${esc(c.title)}</div><small>${esc((c.refs || []).map((r) => r.src + (r.pages ? ' str. ' + r.pages : '')).join(' · '))}</small></div></li>`).join('')}</ul>`).join('')}</section>` : ''}
    </div>`));
  app.querySelectorAll('[data-k]').forEach((li) => (li.onclick = () => { location.hash = 'k=' + li.dataset.k; }));
}

// Trener: iste kartice in isti vrstni red kot današnji izbor v Ustnem trenerju, s sporočilom dneva.
export async function prikaziTrenerja(app) {
  ustavi(); const P = await nalozi(), T = P.trener;
  if (!T) { app.append($('<section class="card"><h2>Trener</h2><p class="mali">Današnjega izbora trenutno ni mogoče naložiti. Preveri povezavo in poskusi znova.</p></section>')); return; }
  const nove = T.cards.filter((k) => k.nova).length, odg = T.cards.filter((k) => k.odgovorjeno_danes).length;
  const vrsta = (k, i) => { const s = st[k.id]; return `<li data-k="${esc(k.id)}"><span class="kljuk ${k.odgovorjeno_danes ? 'da' : ''}">${k.odgovorjeno_danes ? '✓' : i + 1}</span><div><div>${esc(k.question)}</div><small>${k.nova ? 'NOVA' : 'ponovitev'}${P.modeli.has(k.id) ? ' · interaktivni model' : ''}${s?.ocena != null ? ' · samoocena ' + Math.round(s.ocena * 100) + ' %' : ''}</small></div></li>`; };
  app.append($(`<div><section class="card"><div class="lbl" style="margin-top:0">Trener · ${lepDatum(P.datum || danes())}</div>
      <p style="margin:6px 0 4px;font-size:17px">💬 ${esc(T.message)}</p>
      <p class="mali" style="margin:0">${nove} novih + ${T.cards.length - nove} ponovitev · v Ustnem trenerju odgovorjeno danes ${odg}/${T.cards.length}</p>
      <div class="bar" style="margin-top:12px"><div style="width:${100 * odg / (T.cards.length || 1)}%"></div></div></section>
    <section class="card"><div class="lbl" style="margin-top:0">Iste kartice kot v trenerju</div><p class="mali" style="margin-top:0">Tapni kartico za razlago, model in korake. Oceno za 10 pa daš v Ustnem trenerju.</p>
      ${T.cards.length ? `<ul class="seznam">${T.cards.map(vrsta).join('')}</ul>` : '<p class="mali">Danes ni kartic.</p>'}</section>
    <section class="card"><a class="vir" href="https://poni-9.github.io/ustni-trener/" target="_blank" rel="noopener" style="display:block;padding:12px 14px;border-radius:12px;background:#1c2638;color:#e8edf5;text-decoration:none">Odpri Ustni trener ↗<small style="display:block;color:#93a1b8">tam kartice poveš na glas in dobiš oceno</small></a>
      ${P.nlm ? `<a href="${esc(P.nlm)}" target="_blank" rel="noopener" style="display:block;margin-top:8px;padding:12px 14px;border-radius:12px;background:#1c2638;color:#e8edf5;text-decoration:none">🎧 NotebookLM za danes ↗<small style="display:block;color:#93a1b8">podcast, video, kartice, kviz</small></a>` : ''}</section></div>`));
  app.querySelectorAll('[data-k]').forEach((li) => (li.onclick = () => { location.hash = 'k=' + li.dataset.k; }));
}

export async function prikaziLekcijo(app, id) {
  ustavi(); const P = await nalozi(), k = P.karte[id];
  if (!k) { app.append($(`<section class="card"><h2>Te kartice ne najdem</h2><p class="mali">${esc(id)}</p><button class="glavni" onclick="location.hash=''">Na današnje kartice</button></section>`)); return; }
  const s = (st[id] = st[id] || {}), vsi = Object.keys(P.prvic), i = vsi.indexOf(id), video = videoZa(id);
  const plain = esc(k.plain || '').replace(/^(Sprašujejo|Odgovor za 10|Ne pozabi):/gm, '<b>$1:</b>');
  const m10 = (k.plain || '').match(/Odgovor za 10:\s*(.+)/), koraki = m10 && m10[1].includes('→') ? m10[1].split('→').map((x) => x.trim().replace(/\.$/, '')) : (k.criteria || []);
  const stran = $(`<div class="lk">
    <section class="card"><div class="meta"><span class="tag f1">${esc(k.subject)}</span><span class="tag">${esc(k.chapter)}</span>${P.prvic[id] ? `<span class="tag">${lepDatum(P.prvic[id])}</span>` : ''}</div>
      <h2>${esc(k.question)}</h2><div class="plain">${plain}</div></section>
    <section class="card" id="lkmodel" hidden><div class="lbl" style="margin-top:0">Poskusi sam</div><h2 id="lkmn"></h2><p class="mali" id="lkmo" style="margin-top:0"></p><div id="lkhost"></div></section>
    <section class="card"><div class="lbl" style="margin-top:0">Sestavi odgovor po vrsti</div><p class="mali" style="margin-top:0">Tapkaj korake v vrstnem redu, kot bi jih povedal na ustnem.</p><div class="koraki"></div></section>
    <section class="card"><details ${s.ocena != null ? '' : 'open'}><summary style="padding:0"><div>Razlaga</div><span>odpri / zapri</span></summary><div class="razlaga" style="margin-top:12px">…</div></details></section>
    <section class="card"><div class="lbl" style="margin-top:0">Zdaj ti: povej za 10</div><p class="mali" style="margin-top:0">Odgovor povej na glas ali ga napiši. Potem pošteno odkljukaj, kaj si res povedal.</p>
      <textarea placeholder="Tvoj odgovor (ni obvezno) …">${esc(s.odgovor || '')}</textarea><div class="kriteriji"></div><div class="ocena"></div></section>
    <section class="card"><div class="lbl" style="margin-top:0">Viri</div>${k.excerptText ? `<div class="vir">${esc(k.excerptText)}<small>povzetek iz gradiva</small></div>` : ''}${k.pdfRef ? `<div class="vir">${esc(k.pdfRef)}<small>kje je v tvojih PDF-jih</small></div>` : ''}
      <a class="vir" href="https://poni-9.github.io/ustni-trener/" target="_blank" rel="noopener">Ustni trener ↗<small>vadi isto vprašanje ustno</small></a>${video ? `<a class="vir" href="#video=${video}">▶ Kratek video na to temo<small>dodatek, 1 minuta</small></a>` : ''}
      ${P.dnevi[danes()]?.nlm ? `<a class="vir" href="${esc(P.dnevi[danes()].nlm)}" target="_blank" rel="noopener">NotebookLM za danes ↗</a>` : ''}</section>
    <div class="nav2" style="margin-bottom:20px"><button ${i <= 0 ? 'disabled' : ''} data-go="${vsi[i - 1] || ''}">← Prejšnja</button><button data-go="">Vse kartice</button><button ${i < 0 || i >= vsi.length - 1 ? 'disabled' : ''} data-go="${vsi[i + 1] || ''}">Naslednja →</button></div></div>`);
  app.append(stran);
  stran.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => { location.hash = b.dataset.go ? 'k=' + b.dataset.go : ''; }));
  // koraki po vrsti
  const kz = stran.querySelector('.koraki'); let naVrsti = 0; const mes = koraki.map((x, j) => [x, j]).sort((a, b) => ((a[1] * 7 + 3) % koraki.length) - ((b[1] * 7 + 3) % koraki.length) || a[1] - b[1]);
  mes.forEach(([x, j]) => { const b = $(`<button class="korak"><i></i><span>${esc(x)}</span></button>`); b.onclick = () => { if (b.classList.contains('ok')) return; if (j === naVrsti) { b.classList.add('ok'); b.querySelector('i').textContent = ++naVrsti; b.style.order = naVrsti; if (naVrsti === koraki.length) { s.koraki = 1; shrani(); } } else { b.classList.remove('ne'); void b.offsetWidth; b.classList.add('ne'); } }; b.style.order = 99; kz.append(b); });
  // razlaga
  matematika(k.explanation || '').then((h) => { stran.querySelector('.razlaga').innerHTML = h; });
  // samoocena
  const kr = stran.querySelector('.kriteriji'), oc = stran.querySelector('.ocena'), ta = stran.querySelector('textarea'); s.krit = s.krit || [];
  const pisi = () => { const n = (k.criteria || []).length, da = s.krit.filter(Boolean).length; if (!s.krit.some((x) => x != null)) { oc.textContent = ''; return; } s.ocena = n ? da / n : 0; s.datum = danes(); shrani(); oc.innerHTML = `${Math.round(s.ocena * 10)}/10 ${s.ocena >= 0.99 ? '<span style="color:#3ecf8e">✓ znaš</span>' : `<span class="mali" style="font-weight:400">manjka: ${n - da}</span>`}`; };
  (k.criteria || []).forEach((c, j) => { const r = $(`<label class="krit"><input type="checkbox" ${s.krit[j] ? 'checked' : ''}><span>${esc(c)}</span></label>`); r.querySelector('input').onchange = (e) => { s.krit[j] = e.target.checked; for (let q = 0; q < k.criteria.length; q++) if (s.krit[q] == null) s.krit[q] = false; pisi(); }; kr.append(r); });
  ta.onchange = () => { s.odgovor = ta.value; shrani(); }; pisi();
  // interaktivni model
  if (P.modeli.has(id)) { try { const mod = (await import(`./lekcije/${id}.js`)).default, host = stran.querySelector('#lkhost'), { L, pocisti } = ustvari(host, id);
      stran.querySelector('#lkmn').textContent = mod.naslov || ''; stran.querySelector('#lkmo').textContent = mod.navodilo || ''; stran.querySelector('#lkmodel').hidden = false;
      const konec = await mod.montiraj(host, L); cistilo = () => { try { konec?.(); } catch (e) {} pocisti(); }; } catch (e) { console.error('model', id, e); } }
}
