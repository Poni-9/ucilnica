// Feed reelov v slogu IG: navpično drsenje, samodejno predvajanje, všečki, zapiski, povezave na razlago.
const API = 'https://studylock.blaz-gregorc05.workers.dev/api/public/today';
const K = 'ucilnica.feed.v1', OMEJITEV_MIN = 30;
const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let st = { like: {}, zap: {}, videno: {}, cas: {} }; try { st = { ...st, ...JSON.parse(localStorage.getItem(K)) }; } catch (e) {}
const shrani = () => { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} };
const danes = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Ljubljana' }).format(new Date());
let zvok = false, pocisti = [];

export const CSS = `
#vf{position:fixed;inset:0 0 calc(62px + env(safe-area-inset-bottom)) 0;overflow-y:scroll;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none;background:#000}
#vf::-webkit-scrollbar{display:none}
.vr{height:100%;scroll-snap-align:start;scroll-snap-stop:always;position:relative;display:flex;justify-content:center;background:#000;overflow:hidden}
.vr video{height:100%;width:100%;max-width:calc(100vh*9/16);object-fit:cover;background:#0b0f17}
.vr .dno{position:absolute;left:0;right:64px;bottom:0;padding:40px 14px 10px;background:linear-gradient(transparent,rgba(0,0,0,.78));pointer-events:none}
.vr .dno>*{pointer-events:auto}
.vr .kdo{display:flex;align-items:center;gap:10px;font-weight:700;font-size:15px}
.vr .kdo i{width:34px;height:34px;border-radius:50%;background:#ffc530;color:#12161f;display:grid;place-items:center;font-style:normal;font-weight:900}
.vr .kdo span{font-weight:600;font-size:12px;border:1px solid rgba(255,255,255,.5);border-radius:8px;padding:2px 8px}
.vr .kdo span.d{border-color:#ffc530;color:#ffc530}
.vr .nas{margin:8px 0 2px;font-size:14px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vr.odprt .nas{white-space:normal}
.vr.odprt .dno{background:linear-gradient(transparent,rgba(0,0,0,.92) 18%)}
.vr .vec{color:#c9d4e6;font-size:14px;max-height:0;overflow:hidden;transition:max-height .25s}
.vr.odprt .vec{max-height:50vh;overflow:auto}
.vr .vec a,.vr .vec .ref{display:block;margin-top:8px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.12);color:#fff;text-decoration:none}
.vr .vec .ref small{color:#aab6cc}
.vr .gumbi{position:absolute;right:8px;bottom:22px;display:flex;flex-direction:column;gap:18px;align-items:center}
.vr .gumbi button{background:none;border:0;color:#fff;padding:0;font-size:12px;font-weight:600;display:flex;flex-direction:column;align-items:center;gap:3px;text-shadow:0 1px 4px #000}
.vr .gumbi svg{width:32px;height:32px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.7))}
.vr .gumbi .da svg{fill:#ff3b5c;stroke:#ff3b5c}
.vr .crta{position:absolute;left:0;bottom:0;height:3px;background:#ffc530;width:0}
.vr .srce{position:absolute;top:50%;left:50%;font-size:120px;transform:translate(-50%,-50%) scale(0);pointer-events:none;transition:transform .18s}
.vr .srce.p{transform:translate(-50%,-50%) scale(1)}
.vr .stanje{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.55);border-radius:99px;padding:14px 20px;font-weight:700;pointer-events:none;opacity:0;transition:opacity .2s}
.vr .stanje.p{opacity:1}
.vr.karta{flex-direction:column;align-items:center;justify-content:center;padding:30px;text-align:center;background:linear-gradient(160deg,#3a2c12,#0e1420)}
.vr.karta h2{font-size:34px;margin:0 0 10px}
.list{position:fixed;left:0;right:0;bottom:0;z-index:30;background:#161e2e;border-radius:22px 22px 0 0;padding:14px 16px calc(18px + env(safe-area-inset-bottom));max-height:70vh;overflow:auto;box-shadow:0 -10px 40px rgba(0,0,0,.6)}
.list h3{margin:4px 0 12px;font-size:16px;text-align:center}
.list .z{background:#1c2638;border-radius:12px;padding:10px 12px;margin:8px 0;font-size:15px}
.list .z small{display:block;color:#93a1b8;font-size:12px;margin-top:4px}
.list form{display:flex;gap:8px;margin-top:10px}
.list form button{flex:none}
.list input{flex:1;min-width:0;background:#0e1420;border:1px solid #28344a;border-radius:99px;color:#fff;padding:12px 16px;font:inherit}
.senca{position:fixed;inset:0;z-index:29;background:rgba(0,0,0,.4)}
.vftop{position:fixed;top:0;left:0;right:0;z-index:5;display:flex;justify-content:space-between;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;font-weight:800;font-size:18px;text-shadow:0 1px 6px #000;pointer-events:none}
.vftop b{color:#ffc530}
.vftop span{font-size:12px;font-weight:600;background:rgba(0,0,0,.45);border-radius:99px;padding:5px 10px}
`;
const IK = {
  srce: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.200 2.800 4.500 6.500 4.500c2.100 0 3.900 1.200 5.500 3.300 1.600-2.100 3.400-3.300 5.500-3.300 3.700 0 5.600 3.700 4.100 7.200C19.500 16.400 12 21 12 21z"/></svg>',
  kom: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M21 11.500a8.400 8.400 0 0 1-12.300 7.500L3 21l2-5.300A8.400 8.400 0 1 1 21 11.500z"/></svg>',
  deli: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M22 3 11 14M22 3l-7 19-4-8-8-4 19-7z"/></svg>',
  knj: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM4 21a2 2 0 0 0 2 2h13"/></svg>',
  zvokDa: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/></svg>',
  zvokNe: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9H4zM17 9l5 6M22 9l-5 6"/></svg>',
};

async function podatki() {
  const [sez, api] = await Promise.all([
    fetch('video/seznam.json', { cache: 'no-cache' }).then((r) => r.json()).catch(() => []),
    fetch(API).then((r) => r.json()).catch(() => null)]);
  return { sez, api };
}
function vrstniRed(sez, api) {
  const d = danes(), danesId = new Set(api?.today_concept_ids || []), roki = api?.exams || {};
  const doIzpita = (predmet) => { let n = 999; for (const [ime, dat] of Object.entries(roki)) if (ime.toUpperCase().startsWith(predmet.toUpperCase().slice(0, 3))) n = Math.min(n, Math.max(0, (Date.parse(dat) - Date.parse(d)) / 864e5)); return n; };
  const tocke = (v) => (danesId.has(v.koncept) ? -1000 : 0) + (st.videno[v.id] ? 40 : 0) + doIzpita(v.predmet) * 0.5 + Math.random() * 25;
  const r = sez.map((v) => ({ ...v, danes: danesId.has(v.koncept), _t: tocke(v) })).sort((a, b) => a._t - b._t);
  return r;
}

export async function prikazi(app, { naNacrt } = {}) {
  pocisti.forEach((f) => f()); pocisti = [];
  const { sez, api } = await podatki();
  const koncept = Object.fromEntries((api?.concepts || []).map((c) => [c.id, c]));
  const feed = $('<div id="vf"></div>'), vrh = $(`<div class="vftop"><div>Učilnica<b>.</b></div><span id="vfcas"></span></div>`);
  app.append(feed, vrh);
  if (!sez.length) { feed.append($('<section class="vr karta"><h2>Reeli se še delajo</h2><p>Prvi paket (MAT III) pride kmalu.</p></section>')); return; }
  let vrsta = vrstniRed(sez, api), stKrog = 0;
  const d = danes(); st.cas[d] = st.cas[d] || 0; let opozorjen = st.cas[d] >= OMEJITEV_MIN * 60 + 300 ? 2 : 0;
  const casEl = vrh.querySelector('#vfcas'), pisiCas = () => { casEl.textContent = `danes ${Math.floor(st.cas[d] / 60)} min`; }; pisiCas();

  function kartaDovolj() {
    const el = $(`<section class="vr karta"><h2>Dovolj – zdaj za mizo.</h2><p style="font-size:18px;color:#ffd27a;max-width:420px">Danes si gledal ${OMEJITEV_MIN} minut. Reel ti da predstavo, točke na izpitu pa dajo rešene naloge.</p>
      <button class="glavni" style="max-width:340px">Grem reševat ✓</button><button style="margin-top:12px" data-se>Še 5 minut</button></section>`);
    el.querySelector('.glavni').onclick = () => naNacrt?.(); el.querySelector('[data-se]').onclick = () => { opozorjen = 2; el.nextElementSibling?.scrollIntoView({ behavior: 'smooth' }); };
    return el;
  }
  function reel(v) {
    const c = koncept[v.koncept], viri = (c?.refs || []).slice(0, 4).map((r) => `<div class="ref">${esc(r.title)}<small> · str. ${esc(r.pages)}${r.task ? ' · naloga ' + r.task : ''}</small></div>`).join('');
    const el = $(`<section class="vr" data-id="${esc(v.id)}">
      <video playsinline loop preload="none" poster="video/${esc(v.id)}.jpg" data-src="video/${esc(v.id)}.mp4"></video>
      <div class="srce">❤️</div><div class="stanje"></div>
      <div class="dno"><div class="kdo"><i>U</i>ucilnica <span>${esc(v.predmet)}</span>${v.danes ? '<span class="d">danes</span>' : ''}</div>
        <div class="nas" data-vec><b>${esc(v.naslov)}</b> · razlaga in viri ›</div>
        <div class="vec">${c?.exam ? `<div class="ref">Na izpitu: ${esc(c.exam)}</div>` : ''}${c?.podano ? `<div class="ref">${esc(c.podano)}</div>` : ''}
          ${viri ? '<div style="margin-top:10px;font-weight:700">Razlaga v tvojem gradivu</div>' + viri : ''}
          ${v.vir ? `<div class="ref">Izjava v videu: <small>${esc(v.vir)}</small></div>` : ''}
          <a href="https://poni-9.github.io/ustni-trener/" target="_blank" rel="noopener">Ustni trener ↗</a>
          ${v.danes && api?.notebooklm ? `<a href="${esc(api.notebooklm)}" target="_blank" rel="noopener">NotebookLM za danes ↗</a>` : ''}</div></div>
      <div class="gumbi"><button data-like class="${st.like[v.id] ? 'da' : ''}">${IK.srce}<span>${st.like[v.id] ? 'všeč' : ''}</span></button>
        <button data-kom>${IK.kom}<span>${(st.zap[v.id] || []).length || ''}</span></button><button data-deli>${IK.deli}</button><button data-zvok>${zvok ? IK.zvokDa : IK.zvokNe}</button></div>
      <div class="crta"></div></section>`);
    const vid = el.querySelector('video'), stanje = el.querySelector('.stanje'), srce = el.querySelector('.srce');
    const pokazi = (s) => { stanje.textContent = s; stanje.classList.add('p'); setTimeout(() => stanje.classList.remove('p'), 700); };
    const vsec = (v2) => { st.like[v.id] = v2 ?? !st.like[v.id]; if (!st.like[v.id]) delete st.like[v.id]; shrani(); const b = el.querySelector('[data-like]'); b.classList.toggle('da', !!st.like[v.id]); b.querySelector('span').textContent = st.like[v.id] ? 'všeč' : ''; };
    let zadnji = 0, casovnik = 0;
    vid.onclick = () => { const zdaj = Date.now(); if (zdaj - zadnji < 300) { clearTimeout(casovnik); vsec(true); srce.classList.add('p'); setTimeout(() => srce.classList.remove('p'), 600); }
      else casovnik = setTimeout(() => { if (!zvok) { zvok = true; document.querySelectorAll('#vf video').forEach((x) => (x.muted = false)); document.querySelectorAll('[data-zvok]').forEach((b) => (b.innerHTML = IK.zvokDa)); pokazi('🔊'); if (vid.paused) vid.play(); } else if (vid.paused) { vid.play(); pokazi('▶'); } else { vid.pause(); pokazi('❚❚'); } }, 300); zadnji = zdaj; };
    vid.ontimeupdate = () => { el.querySelector('.crta').style.width = (100 * vid.currentTime / (vid.duration || 1)) + '%'; if (vid.currentTime > (vid.duration || 99) * 0.8 && !st.videno[v.id]) { st.videno[v.id] = d; shrani(); } };
    el.querySelector('[data-like]').onclick = () => vsec();
    el.querySelector('[data-vec]').onclick = () => el.classList.toggle('odprt');
    el.querySelector('[data-zvok]').onclick = () => { zvok = !zvok; document.querySelectorAll('#vf video').forEach((x) => (x.muted = !zvok)); document.querySelectorAll('[data-zvok]').forEach((b) => (b.innerHTML = zvok ? IK.zvokDa : IK.zvokNe)); };
    el.querySelector('[data-deli]').onclick = () => { const url = location.origin + location.pathname + '#video=' + v.id; if (navigator.share) navigator.share({ title: v.naslov, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => pokazi('povezava kopirana')); };
    el.querySelector('[data-kom]').onclick = () => { vid.pause(); const senca = $('<div class="senca"></div>'), l = $(`<div class="list"><h3>Moji zapiski · ${esc(v.naslov)}</h3><div class="zz"></div><form><input placeholder="Zapiši, kar si si zapomnil …" maxlength="400"><button class="glavni" style="width:auto;margin:0;padding:12px 18px">Dodaj</button></form><p class="mali" style="margin:10px 0 0">Zapiski so samo tvoji in shranjeni na tej napravi.</p></div>`);
      const ris = () => { l.querySelector('.zz').innerHTML = (st.zap[v.id] || []).map((z) => `<div class="z">${esc(z.t)}<small>${esc(z.d)}</small></div>`).join('') || '<p class="mali">Še brez zapiskov. Najboljši zapisek: razloži koncept v enem stavku.</p>'; el.querySelector('[data-kom] span').textContent = (st.zap[v.id] || []).length || ''; }; ris();
      l.querySelector('form').onsubmit = (e) => { e.preventDefault(); const i = l.querySelector('input'); if (!i.value.trim()) return; (st.zap[v.id] = st.zap[v.id] || []).push({ t: i.value.trim(), d }); shrani(); i.value = ''; ris(); };
      senca.onclick = () => { senca.remove(); l.remove(); vid.play().catch(() => {}); }; document.body.append(senca, l); };
    return el;
  }
  const dodaj = () => { for (const v of vrsta) feed.append(reel(v)); stKrog++; };
  const ciljni = new URLSearchParams(location.hash.slice(1)).get('video'); if (ciljni) vrsta.sort((a, b) => (b.id === ciljni) - (a.id === ciljni));
  dodaj();
  const io = new IntersectionObserver((es) => es.forEach((e) => { const vid = e.target.querySelector('video'); if (!vid) return;
    if (e.isIntersecting) { if (!vid.src) vid.src = vid.dataset.src; vid.muted = !zvok; vid.play().catch(() => { vid.muted = true; vid.play().catch(() => {}); });
      if (e.target === feed.lastElementChild || e.target === feed.children[feed.children.length - 2]) { vrsta = vrstniRed(sez, api); const od = feed.children.length; dodaj(); [...feed.children].slice(od).forEach((x) => io.observe(x)); } }
    else { vid.pause(); if (Math.abs(e.boundingClientRect.top) > innerHeight * 2) { vid.removeAttribute('src'); vid.load(); } } }), { root: feed, threshold: 0.6 });
  [...feed.children].forEach((x) => io.observe(x));
  const ura = setInterval(() => { const igra = [...feed.querySelectorAll('video')].some((x) => !x.paused && !x.ended && x.readyState > 2); if (!igra || document.hidden) return; st.cas[d] += 1; if (st.cas[d] % 10 === 0) { shrani(); pisiCas(); }
    const meja = OMEJITEV_MIN * 60 + (opozorjen === 2 ? 300 : 0); if (st.cas[d] >= meja && opozorjen !== 1 && !(opozorjen === 2 && st.cas[d] < meja)) { opozorjen = 1; const akt = [...feed.children].find((x) => { const r = x.getBoundingClientRect(); return r.top > -10 && r.top < 10; }); const k = kartaDovolj(); (akt || feed.lastElementChild).after(k); k.scrollIntoView({ behavior: 'smooth' }); } }, 1000);
  pocisti.push(() => { clearInterval(ura); io.disconnect(); shrani(); document.querySelectorAll('.list,.senca').forEach((x) => x.remove()); });
}
export function ustavi() { pocisti.forEach((f) => f()); pocisti = []; }
