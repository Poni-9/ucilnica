// Vaje: neskončne računske naloge (z naključnimi števili, takojšnjim preverjanjem in celotno rešitvijo)
// in kviz ABCD iz Blaževih virov (strežnik /api/public/quiz). Izbor daje prednost šibkim tipom in predmetom
// današnjega plana (StudyLock). Formati nalog so vzeti iz gradiv: KS (računanje IP, dB/dBm), Meritve
// (negotovost po »Ta najbolj enostaven način …«, obremenitev instrumenta), DS (zbirka nalog 2022), MAT III (2. kolokvij).
const API = 'https://studylock.blaz-gregorc05.workers.dev/api/public';
const K = 'ucilnica.vaje.v1';
const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const danes = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Ljubljana' }).format(new Date());
let st = { tipi: {}, kviz: {}, dnevi: {} };
try { st = { ...st, ...(JSON.parse(localStorage.getItem(K)) || {}) }; } catch (e) {}
const shrani = () => { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} };

// ---------- pomožne ----------
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const izberi = (a) => a[Math.floor(Math.random() * a.length)];
const num = (s) => { const x = parseFloat(String(s).trim().replace(/\s/g, '').replace(',', '.').replace(/[·×x]10\^?/i, 'e')); return Number.isFinite(x) ? x : NaN; };
const blizu = (a, b, rel = 0.01, abs = 0) => Number.isFinite(a) && Math.abs(a - b) <= Math.max(abs, Math.abs(b) * rel);
const fmt = (x, d = 3) => { if (!Number.isFinite(x)) return '–'; const r = Number(x.toPrecision(d)); return String(r).replace('.', ','); };
const PREDPONE = [['T', 1e12], ['G', 1e9], ['M', 1e6], ['k', 1e3], ['', 1], ['m', 1e-3], ['µ', 1e-6], ['n', 1e-9], ['p', 1e-12], ['f', 1e-15], ['a', 1e-18]];
const zEnoto = (w, enota = 'W') => { for (const [p, f] of PREDPONE) if (Math.abs(w) >= f * 0.9999) return `${fmt(w / f)} ${p}${enota}`; return `${fmt(w)} ${enota}`; };
const vWatih = (vrednost, enota) => { const p = (PREDPONE.find(([pp]) => enota === pp + 'W') || ['', 1])[1]; return num(vrednost) * p; };
const enoteSel = (id) => `<select data-f="${id}">${['kW', 'W', 'mW', 'µW', 'nW', 'pW', 'fW', 'aW'].map((e) => `<option ${e === 'mW' ? 'selected' : ''}>${e}</option>`).join('')}</select>`;
const quad = (a) => a.join('.');
const ip2n = (a) => ((a[0] << 24) >>> 0) + (a[1] << 16) + (a[2] << 8) + a[3];
const n2ip = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const normIp = (s) => String(s).trim().replace(/\s/g, '').split('.').map((x) => String(parseInt(x, 10))).join('.');
const bin = (s) => String(s).replace(/[\s_]/g, '').replace(/^0+(?=.)/, '').toUpperCase();

// ---------- generatorji ----------
// vsak vrne { naslov, html (besedilo + polja z data-f), preveri(odgovori) -> {ok, polja:{f:bool}}, resitev (html) }
const G = {
  // ===== KS =====
  'ks-ip': { predmet: 'KS', ime: 'Računanje IP (Network ID, Host ID, Broadcast)', vir: 'KS – Naloge IP računanje; n_05 Nastavitve IP in računanje', gen() {
    const p = izberi([8, 16, 24, 24, 25, 26, 26, 27, 28, 29, 30]); const a = [R(1, 223), R(0, 255), R(0, 255), R(1, 254)];
    const mask = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0, n = ip2n(a), net = (n & mask) >>> 0, host = (n & ~mask) >>> 0, bc = (net | ~mask) >>> 0, upor = 2 ** (32 - p) - 2;
    const pr = { net: quad(n2ip(net)), host: quad(n2ip(host)), bc: quad(n2ip(bc)), up: String(upor) };
    return { html: `<p class="vq">${quad(a)}/${p}</p>
      <label>Network ID <input data-f="net" inputmode="decimal" placeholder="a.b.c.d"></label><label>Host ID <input data-f="host" inputmode="decimal" placeholder="a.b.c.d"></label>
      <label>Broadcast <input data-f="bc" inputmode="decimal" placeholder="a.b.c.d"></label><label>Število uporabnih naslovov <input data-f="up" inputmode="numeric"></label>`,
      preveri: (o) => { const polja = { net: normIp(o.net) === pr.net, host: normIp(o.host) === pr.host, bc: normIp(o.bc) === pr.bc, up: String(parseInt(o.up, 10)) === pr.up }; return { ok: Object.values(polja).every(Boolean), polja }; },
      resitev: `Maska /${p} = ${quad(n2ip(mask))} (${p} enic, ${32 - p} ničel).<br>Network ID = IP AND maska = <b>${pr.net}</b><br>Host ID = IP AND NOT maska = <b>${pr.host}</b><br>Broadcast = Network ID z vsemi gostiteljskimi biti 1 = <b>${pr.bc}</b><br>Uporabnih: 2<sup>${32 - p}</sup> − 2 = <b>${upor}</b> (odštejemo naslov omrežja in broadcast).` };
  } },
  'ks-dbm-w': { predmet: 'KS', ime: 'Pretvorba dBm → moč', vir: 'KS – n_08 Primeri dB in dBm', gen() {
    const d = R(-12, 4) * 10 + izberi([0, 0, 0, 3, 7, -3]); const w = 1e-3 * 10 ** (d / 10);
    return { html: `<p class="vq">Pretvori <b>${d} dBm</b> v moč. Zapiši z enoto najbližjega velikostnega razreda.</p><div class="vrow"><input data-f="v" inputmode="decimal" placeholder="vrednost">${enoteSel('e')}</div>`,
      preveri: (o) => { const x = vWatih(o.v, o.e); const ok = blizu(x, w, 0.03); return { ok, polja: { v: ok } }; },
      resitev: `P = 1 mW · 10<sup>dBm/10</sup> = 1 mW · 10<sup>${d}/10</sup> = <b>${zEnoto(w)}</b>.<br>Pomnilnik: +3 dB ≈ ×2, +10 dB = ×10, 0 dBm = 1 mW, 30 dBm = 1 W, −30 dBm = 1 µW.` };
  } },
  'ks-dbm-plus': { predmet: 'KS', ime: 'Signal v dBm + ojačanje v dB', vir: 'KS – n_08 Primeri dB in dBm', gen() {
    const d = -R(50, 105), g = R(10, 45), w = 1e-3 * 10 ** ((d + g) / 10);
    return { html: `<p class="vq">Signal moči <b>${d} dBm</b> se je povečal za <b>${g} dB</b>. Koliko vatov ima močnejši signal?</p><div class="vrow"><input data-f="v" inputmode="decimal">${enoteSel('e')}</div>`,
      preveri: (o) => { const ok = blizu(vWatih(o.v, o.e), w, 0.03); return { ok, polja: { v: ok } }; },
      resitev: `V decibelih se ojačanja seštevajo: ${d} dBm + ${g} dB = ${d + g} dBm.<br>P = 1 mW · 10<sup>${d + g}/10</sup> = <b>${zEnoto(w)}</b>.` };
  } },
  'ks-razmerje': { predmet: 'KS', ime: 'Razmerje dveh signalov v dBm', vir: 'KS – n_08 Primeri dB in dBm', gen() {
    const a = -R(60, 110), b = a + R(5, 60), k = 10 ** ((b - a) / 10);
    return { html: `<p class="vq">Prvi signal znaša <b>${a} dBm</b>, drugi <b>${b} dBm</b>. Kolikokrat je višji signal večji od nižjega?</p><div class="vrow"><input data-f="v" inputmode="decimal" placeholder="krat"></div>`,
      preveri: (o) => { const ok = blizu(num(o.v), k, 0.03); return { ok, polja: { v: ok } }; },
      resitev: `Razlika ${b} − (${a}) = ${b - a} dB → razmerje 10<sup>${b - a}/10</sup> = <b>${fmt(k)}-krat</b>.` };
  } },
  'ks-w-dbm': { predmet: 'KS', ime: 'Moč → dBm', vir: 'KS – n_08 Primeri dB in dBm', gen() {
    const e = izberi([[1e-3, 'mW'], [1e-6, 'µW'], [1e-9, 'nW'], [1, 'W'], [1e-12, 'pW']]), v = izberi([1, 2, 5, 10, 20, 50, 100, 200, 500]), d = 10 * Math.log10(v * e[0] / 1e-3);
    return { html: `<p class="vq">Koliko dBm je <b>${v} ${e[1]}</b>?</p><div class="vrow"><input data-f="v" inputmode="decimal" placeholder="dBm"></div>`,
      preveri: (o) => { const ok = blizu(num(o.v), d, 0, 0.15); return { ok, polja: { v: ok } }; },
      resitev: `P[dBm] = 10·log<sub>10</sub>(P / 1 mW) = 10·log<sub>10</sub>(${fmt(v * e[0] / 1e-3)}) = <b>${fmt(d, 4)} dBm</b>.` };
  } },
  // ===== Meritve =====
  'mer-instrument': { predmet: 'Meritve', ime: 'Negotovost meritve z instrumentom', vir: 'Meritve – »Ta najbolj enostaven način izračunavanja negotovosti«; izpiti M-UNI', gen() {
    const v = izberi([['I', 'mA', [20, 100, 200]], ['U', 'V', [2, 10, 20, 200]], ['U', 'mV', [200, 2000]], ['R', 'Ω', [200, 2000]]]); const D = izberi(v[2]);
    const x = Number((D * R(20, 98) / 100).toPrecision(3)), a = izberi([0.05, 0.1, 0.2, 0.5, 1]), b = izberi([0.05, 0.1, 0.2, 0.3, 0.5]);
    const M = a / 100 * x + b / 100 * D, u = M / Math.sqrt(3), w = 100 * u / x;
    return { html: `<p class="vq">Instrument z mejo pogreška <b>M = ±(${String(a).replace('.', ',')} % odčitka + ${String(b).replace('.', ',')} % območja)</b> na območju <b>${D} ${v[1]}</b> pokaže <b>${v[0]} = ${String(x).replace('.', ',')} ${v[1]}</b>. Izračunaj standardno negotovost (pravokotna porazdelitev).</p>
      <label>u(${v[0]}) v ${v[1]} <input data-f="u" inputmode="decimal"></label><label>w(${v[0]}) v % <input data-f="w" inputmode="decimal"></label>`,
      preveri: (o) => { const polja = { u: blizu(num(o.u), u, 0.02), w: blizu(num(o.w), w, 0.02) }; return { ok: polja.u && polja.w, polja }; },
      resitev: `M = ${a}/100 · ${x} + ${b}/100 · ${D} = ${fmt(M, 4)} ${v[1]}<br>u = M/√3 = <b>${fmt(u, 4)} ${v[1]}</b><br>w = u/${v[0]} = <b>${fmt(w, 3)} %</b>` };
  } },
  'mer-produkt': { predmet: 'Meritve', ime: 'Negotovost produkta/kvocienta (P = U·I, R = U/I)', vir: 'Meritve – »Ta najbolj enostaven način …« (množenje in deljenje)', gen() {
    const U = R(20, 230), I = R(50, 900) / 1000, wU = izberi([0.1, 0.2, 0.3, 0.5, 0.8]), wI = izberi([0.2, 0.3, 0.5, 1, 1.2]); const kv = Math.random() < 0.5;
    const y = kv ? U / I : U * I, ime = kv ? 'R = U/I' : 'P = U·I', en = kv ? 'Ω' : 'W', w = Math.sqrt(wU ** 2 + wI ** 2), u = w / 100 * y;
    return { html: `<p class="vq">Izmerili smo U = ${U} V z w(U) = ${String(wU).replace('.', ',')} % in I = ${String(I).replace('.', ',')} A z w(I) = ${String(wI).replace('.', ',')} %. Izračunaj ${ime}, njegovo relativno in razširjeno negotovost (k = 2).</p>
      <label>${ime.split(' ')[0]} v ${en} <input data-f="y" inputmode="decimal"></label><label>w v % <input data-f="w" inputmode="decimal"></label><label>U<sub>k=2</sub> v ${en} <input data-f="U" inputmode="decimal"></label>`,
      preveri: (o) => { const polja = { y: blizu(num(o.y), y, 0.005), w: blizu(num(o.w), w, 0.02), U: blizu(num(o.U), 2 * u, 0.03) }; return { ok: Object.values(polja).every(Boolean), polja }; },
      resitev: `${ime} = <b>${fmt(y, 4)} ${en}</b><br>Pri množenju/deljenju se seštevajo KVADRATI RELATIVNIH negotovosti: w = √(${wU}² + ${wI}²) = <b>${fmt(w, 3)} %</b><br>u = w·${ime.split(' ')[0]} = ${fmt(u, 3)} ${en}; razširjena U = 2·u = <b>${fmt(2 * u, 3)} ${en}</b>` };
  } },
  'mer-vsota': { predmet: 'Meritve', ime: 'Negotovost vsote/razlike', vir: 'Meritve – »Ta najbolj enostaven način …« (seštevanje in odštevanje)', gen() {
    const a = R(100, 900), b = R(50, 500), ua = R(2, 30) / 10, ub = R(2, 30) / 10, raz = Math.random() < 0.4, y = raz ? a - b : a + b, u = Math.sqrt(ua ** 2 + ub ** 2);
    return { html: `<p class="vq">R<sub>1</sub> = ${a} Ω (u = ${String(ua).replace('.', ',')} Ω), R<sub>2</sub> = ${b} Ω (u = ${String(ub).replace('.', ',')} Ω). Izračunaj ${raz ? 'R = R<sub>1</sub> − R<sub>2</sub>' : 'zaporedno vezavo R = R<sub>1</sub> + R<sub>2</sub>'} in u(R).</p>
      <label>R v Ω <input data-f="y" inputmode="decimal"></label><label>u(R) v Ω <input data-f="u" inputmode="decimal"></label>`,
      preveri: (o) => { const polja = { y: blizu(num(o.y), y, 0, 0.01), u: blizu(num(o.u), u, 0.02) }; return { ok: polja.y && polja.u, polja }; },
      resitev: `R = <b>${y} Ω</b><br>Pri seštevanju IN odštevanju se seštevajo kvadrati ABSOLUTNIH negotovosti (nikoli se ne odštevajo!): u = √(${ua}² + ${ub}²) = <b>${fmt(u, 3)} Ω</b>` };
  } },
  'mer-obremenitev': { predmet: 'Meritve', ime: 'Sistematični pogrešek zaradi voltmetra', vir: 'Meritve – izpiti M-UNI (vpliv vključitve instrumenta)', gen() {
    const U0 = R(5, 50), Ri = izberi([100, 470, 1000, 4700, 10000, 47000]), Rv = izberi([1e5, 1e6, 1e7, 2e5]), U = U0 * Rv / (Ri + Rv), E = U - U0, e = 100 * E / U0;
    return { html: `<p class="vq">Napetost vira U<sub>0</sub> = ${U0} V z notranjo upornostjo R<sub>i</sub> = ${Ri} Ω merimo z voltmetrom z notranjo upornostjo R<sub>V</sub> = ${fmt(Rv)} Ω. Koliko pokaže voltmeter in kolikšen je sistematični pogrešek?</p>
      <label>U (kaže) v V <input data-f="U" inputmode="decimal"></label><label>E = U − U<sub>0</sub> v mV <input data-f="E" inputmode="decimal"></label><label>e v % <input data-f="e" inputmode="decimal"></label>`,
      preveri: (o) => { const polja = { U: blizu(num(o.U), U, 1e-5, 5e-4), E: blizu(num(o.E), E * 1000, 0.02), e: blizu(num(o.e), e, 0.02) }; return { ok: Object.values(polja).every(Boolean), polja }; },
      resitev: `Delilnik: U = U<sub>0</sub>·R<sub>V</sub>/(R<sub>i</sub>+R<sub>V</sub>) = <b>${fmt(U, 6)} V</b><br>E = U − U<sub>0</sub> = <b>${fmt(E * 1000, 4)} mV</b> (negativen – voltmeter vedno kaže manj)<br>e = E/U<sub>0</sub> ≈ −R<sub>i</sub>/(R<sub>i</sub>+R<sub>V</sub>) = <b>${fmt(e, 3)} %</b>` };
  } },
  // ===== DS =====
  'ds-pretvorba': { predmet: 'DS', ime: 'Številski sistemi', vir: 'DS – predavanje 1 Številski sistemi in kode', gen() {
    const n = R(5, 255), t = izberi(['d2b', 'b2d', 'h2b', 'b2h', 'd2h', 'h2d', 'd2o']);
    const B = n.toString(2), H = n.toString(16).toUpperCase(), O = n.toString(8);
    const q = { d2b: [`${n}<sub>10</sub> → dvojiško`, B], b2d: [`${B}<sub>2</sub> → desetiško`, String(n)], h2b: [`${H}<sub>16</sub> → dvojiško`, B], b2h: [`${B}<sub>2</sub> → šestnajstiško`, H], d2h: [`${n}<sub>10</sub> → šestnajstiško`, H], h2d: [`${H}<sub>16</sub> → desetiško`, String(n)], d2o: [`${n}<sub>10</sub> → osmiško`, O] }[t];
    return { html: `<p class="vq">${q[0]}</p><input data-f="v" autocomplete="off" autocapitalize="characters">`,
      preveri: (o) => { const ok = bin(o.v) === bin(q[1]); return { ok, polja: { v: ok } }; },
      resitev: `<b>${q[1]}</b><br>${n} = ${B}<sub>2</sub> = ${H}<sub>16</sub> = ${O}<sub>8</sub>. Hex ↔ bin: vsaka hex števka = 4 biti (${H.split('').map((c) => parseInt(c, 16).toString(2).padStart(4, '0')).join(' ')}).` };
  } },
  'ds-komplement': { predmet: 'DS', ime: 'Dvojiški komplement (8 bitov)', vir: 'DS – predavanje 1 Številski sistemi in kode', gen() {
    const t = izberi(['d2b', 'b2d', 'sum']); const enc = (x) => ((x + 256) % 256).toString(2).padStart(8, '0');
    if (t === 'sum') { const a = R(-128, 127), b = R(-128, 127), s = a + b, ov = s > 127 || s < -128;
      return { html: `<p class="vq">Seštej v 8-bitnem dvojiškem komplementu: ${enc(a)} + ${enc(b)}. Zapiši 8-bitni rezultat in ali pride do prekoračitve (overflow).</p><label>rezultat <input data-f="r" autocomplete="off"></label><label>overflow <select data-f="o"><option value="">–</option><option value="0">ne</option><option value="1">da</option></select></label>`,
        preveri: (o) => { const polja = { r: bin(o.r).padStart(8, '0') === enc(s), o: o.o === (ov ? '1' : '0') }; return { ok: polja.r && polja.o, polja }; },
        resitev: `${a} + ${b} = ${s}. Rezultat (spodnjih 8 bitov): <b>${enc(s)}</b>. Overflow: <b>${ov ? 'da' : 'ne'}</b> – nastane, ko seštejemo dve števili z enakim predznakom in dobimo nasprotni predznak (izven −128 … 127).` }; }
    const x = R(-128, 127);
    if (t === 'd2b') return { html: `<p class="vq">${x}<sub>10</sub> → 8-bitni dvojiški komplement</p><input data-f="v" autocomplete="off">`, preveri: (o) => { const ok = bin(o.v).padStart(8, '0') === enc(x); return { ok, polja: { v: ok } }; },
      resitev: `<b>${enc(x)}</b>${x < 0 ? ` – za negativno: |${x}| = ${enc(-x)}, invertiraj bite in prištej 1.` : ''}` };
    return { html: `<p class="vq">${enc(x)} (8-bitni dvojiški komplement) → desetiško</p><input data-f="v" inputmode="numeric">`, preveri: (o) => { const ok = parseInt(o.v, 10) === x; return { ok, polja: { v: ok } }; },
      resitev: `<b>${x}</b> – najvišji bit ima težo −128: ${enc(x).split('').map((c, i) => c === '1' ? (i ? 2 ** (7 - i) : -128) : null).filter((v) => v !== null).join(' + ') || 0}.` };
  } },
  'ds-karnaugh': { predmet: 'DS', ime: 'Minimizacija s Karnaughjevim diagramom (DNO)', vir: 'DS – predavanji 2–3, zbirka nalog 1.2', gen() {
    const n = izberi([3, 4, 4]), V = 'abcd'.slice(0, n).split(''), N = 2 ** n, f = [], dc = [];
    for (let m = 0; m < N; m++) { const r = Math.random(); if (n === 4 && r < 0.12) dc.push(m); else if (r < 0.5) f.push(m); }
    if (!f.length) f.push(R(0, N - 1)); const min = minimiziraj(n, f, dc);
    return { html: `<p class="vq">f(${V.join(',')}) = Σm(${f.join(',')})${dc.length ? ` + d(${dc.join(',')})` : ''}<br>Zapiši minimalno disjunktivno obliko (vsota produktov).</p>${kmapHtml(n, f, dc)}
      <p class="mali">Zapis: a'b + cd' &nbsp;(negacija z ' ali !, IN brez znaka ali *, ALI z +)</p><input data-f="v" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="npr. a'c + bd">`,
      preveri: (o) => { const r = preveriIzraz(o.v, n, f, dc, min); return { ok: r.ok, polja: { v: r.ok }, sporocilo: r.msg }; },
      resitev: `Minimalna oblika (${min.cleni} členi, ${min.literali} literalov): <b>${esc(min.izraz)}</b><br>Postopek: na diagramu poišči čim večje skupine 1, 2, 4, 8 sosednjih enic (tudi čez rob, don't care smeš uporabiti), vsaka enica mora biti pokrita, nobena skupina ni odveč.` };
  } },
  'ds-ff': { predmet: 'DS', ime: 'Pomnilne celice (JK, T, D, SR)', vir: 'DS – predavanje 7 Sekvenčna vezja', gen() {
    const t = izberi(['JK', 'T', 'D', 'SR']), Q = R(0, 1); let vh, Qn, raz;
    if (t === 'JK') { const J = R(0, 1), Kk = R(0, 1); vh = `J = ${J}, K = ${Kk}`; Qn = J && Kk ? 1 - Q : J ? 1 : Kk ? 0 : Q; raz = 'JK: 00 drži, 01 reset, 10 set, 11 preklop. Q⁺ = JQ\' + K\'Q'; }
    else if (t === 'T') { const T = R(0, 1); vh = `T = ${T}`; Qn = T ? 1 - Q : Q; raz = 'T: Q⁺ = T ⊕ Q (1 → preklop)'; }
    else if (t === 'D') { const D = R(0, 1); vh = `D = ${D}`; Qn = D; raz = 'D: Q⁺ = D'; }
    else { let S = R(0, 1), Rr = R(0, 1); if (S && Rr) Rr = 0; vh = `S = ${S}, R = ${Rr}`; Qn = S ? 1 : Rr ? 0 : Q; raz = 'SR: 00 drži, 01 reset, 10 set, 11 prepovedano. Q⁺ = S + R\'Q'; }
    return { html: `<p class="vq">${t} pomnilna celica: Q = ${Q}, ${vh}. Kaj je Q⁺ po fronti ure?</p><div class="vrow"><button data-izb="0">0</button><button data-izb="1">1</button></div><input data-f="v" type="hidden">`,
      preveri: (o) => { const ok = o.v === String(Qn); return { ok, polja: { v: ok } }; }, resitev: `Q⁺ = <b>${Qn}</b>. ${raz}` };
  } },
  // ===== MAT III (2. kolokvij) =====
  'mat-divrot': { predmet: 'MAT III', ime: 'div in rot vektorskega polja v točki', vir: 'MAT III – 2. kolokvij (vektorska polja)', gen() {
    const c = () => R(-3, 3), k = () => [c(), c(), c(), c()]; // F_i = a·x·y + b·y·z + c·z·x + d·x^2 (permutirano)
    const P = k(), Q = k(), S = k(), T = [R(-2, 2), R(-2, 2), R(-2, 2)], [x, y, z] = T;
    const comp = (q) => ({ f: (X, Y, Z) => q[0] * X * Y + q[1] * Y * Z + q[2] * Z * X + q[3] * X * X, dx: (X, Y, Z) => q[0] * Y + q[2] * Z + 2 * q[3] * X, dy: (X, Y, Z) => q[0] * X + q[1] * Z, dz: (X, Y, Z) => q[1] * Y + q[2] * X, s: zapis(q) });
    const F = [comp(P), comp(Q), comp(S)];
    const div = F[0].dx(x, y, z) + F[1].dy(x, y, z) + F[2].dz(x, y, z);
    const rot = [F[2].dy(x, y, z) - F[1].dz(x, y, z), F[0].dz(x, y, z) - F[2].dx(x, y, z), F[1].dx(x, y, z) - F[0].dy(x, y, z)];
    return { html: `<p class="vq">F = (${F[0].s}, ${F[1].s}, ${F[2].s})<br>Izračunaj div F in rot F v točki T(${x}, ${y}, ${z}).</p>
      <label>div F(T) <input data-f="d" inputmode="numeric"></label><div class="vrow"><label>rot<sub>x</sub> <input data-f="r1" inputmode="numeric"></label><label>rot<sub>y</sub> <input data-f="r2" inputmode="numeric"></label><label>rot<sub>z</sub> <input data-f="r3" inputmode="numeric"></label></div>`,
      preveri: (o) => { const polja = { d: num(o.d) === div, r1: num(o.r1) === rot[0], r2: num(o.r2) === rot[1], r3: num(o.r3) === rot[2] }; return { ok: Object.values(polja).every(Boolean), polja }; },
      resitev: `div F = ∂P/∂x + ∂Q/∂y + ∂R/∂z = <b>${div}</b><br>rot F = (∂R/∂y − ∂Q/∂z, ∂P/∂z − ∂R/∂x, ∂Q/∂x − ∂P/∂y) = <b>(${rot.join(', ')})</b><br>Če je rot F = 0 povsod na enostavno povezanem območju, je polje potencialno.` };
  } },
  'mat-kompleksna': { predmet: 'MAT III', ime: 'Kompleksna števila', vir: 'MAT III – 2. kolokvij (kompleksna števila)', gen() {
    const a = R(-5, 5), b = R(-5, 5) || 1, c = R(-4, 4), d = R(-4, 4) || 1, t = izberi(['mul', 'div', 'abs']);
    if (t === 'abs') { const r = Math.hypot(a, b); return { html: `<p class="vq">z = ${zk(a, b)}. Izračunaj |z| in z·z̄.</p><label>|z| <input data-f="m" inputmode="decimal"></label><label>z·z̄ <input data-f="p" inputmode="numeric"></label>`,
      preveri: (o) => { const polja = { m: blizu(num(o.m), r, 0.005), p: num(o.p) === a * a + b * b }; return { ok: polja.m && polja.p, polja }; }, resitev: `|z| = √(${a}² + ${b}²) = <b>${fmt(r, 4)}</b>, z·z̄ = |z|² = <b>${a * a + b * b}</b>` }; }
    if (t === 'mul') { const re = a * c - b * d, im = a * d + b * c; return { html: `<p class="vq">(${zk(a, b)})·(${zk(c, d)}) = ?</p><div class="vrow"><label>Re <input data-f="re" inputmode="numeric"></label><label>Im <input data-f="im" inputmode="numeric"></label></div>`,
      preveri: (o) => { const polja = { re: num(o.re) === re, im: num(o.im) === im }; return { ok: polja.re && polja.im, polja }; }, resitev: `(a+bi)(c+di) = (ac − bd) + (ad + bc)i = <b>${zk(re, im)}</b>` }; }
    const n2 = c * c + d * d, re = (a * c + b * d) / n2, im = (b * c - a * d) / n2;
    return { html: `<p class="vq">(${zk(a, b)}) / (${zk(c, d)}) = ? (zapiši Re in Im, ulomek ali decimalno)</p><div class="vrow"><label>Re <input data-f="re" inputmode="decimal"></label><label>Im <input data-f="im" inputmode="decimal"></label></div>`,
      preveri: (o) => { const v = (s) => { const m = String(s).replace(',', '.').match(/^\s*(-?[\d.]+)\s*\/\s*(-?[\d.]+)\s*$/); return m ? m[1] / m[2] : num(s); }; const polja = { re: blizu(v(o.re), re, 0.005, 1e-9), im: blizu(v(o.im), im, 0.005, 1e-9) }; return { ok: polja.re && polja.im, polja }; },
      resitev: `Pomnoži s konjugiranim imenovalcem: (${zk(a, b)})(${zk(c, -d)}) / ${n2} = <b>${a * c + b * d}/${n2} + (${b * c - a * d}/${n2})i</b>` };
  } },
};
const zk = (a, b) => (a ? String(a) : '') + (b ? (b < 0 ? ` − ${-b === 1 ? '' : -b}i` : `${a ? ' + ' : ''}${b === 1 ? '' : b}i`) : (a ? '' : '0'));
function zapis(q) { const t = [[q[0], 'xy'], [q[1], 'yz'], [q[2], 'zx'], [q[3], 'x²']].filter(([k]) => k); if (!t.length) return '0'; return t.map(([k, v], i) => `${k < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`).join(''); }

// ---------- Karnaugh: Quine–McCluskey + najmanjše pokritje ----------
function minimiziraj(n, f, dc) {
  const pc = (x) => x.toString(2).split('1').length - 1; let grp = [...f, ...dc].map((m) => ({ v: m, mask: 0 }));
  const primi = []; const kljuc = (t) => t.v + '/' + t.mask;
  while (grp.length) { const nov = new Map(), upor = new Set();
    for (let i = 0; i < grp.length; i++) for (let j = i + 1; j < grp.length; j++) { const A = grp[i], B = grp[j]; if (A.mask !== B.mask) continue; const d = A.v ^ B.v; if (pc(d) === 1 && (A.v & ~A.mask) !== (B.v & ~B.mask) && !(A.v & A.mask & d)) { const t = { v: A.v & ~d, mask: A.mask | d }; nov.set(kljuc(t), t); upor.add(kljuc(A)); upor.add(kljuc(B)); } }
    for (const t of grp) if (!upor.has(kljuc(t)) && !primi.some((p) => kljuc(p) === kljuc(t))) primi.push(t); grp = [...nov.values()]; }
  const pokrije = (p, m) => (m & ~p.mask) === (p.v & ~p.mask);
  let naj = null; const P = primi.filter((p) => f.some((m) => pokrije(p, m)));
  const lit = (p) => n - pc(p.mask);
  for (let k = 1; k <= P.length && !naj; k++) { const komb = (s, iz) => { if (iz.length === k) { if (f.every((m) => iz.some((p) => pokrije(p, m)))) { const L = iz.reduce((a, p) => a + lit(p), 0); if (!naj || L < naj.L) naj = { iz: [...iz], L }; } return; } for (let i = s; i < P.length; i++) { iz.push(P[i]); komb(i + 1, iz); iz.pop(); } }; komb(0, []); }
  const V = 'abcd'.slice(0, n); const clen = (p) => { let s = ''; for (let b = 0; b < n; b++) { const bit = 1 << (n - 1 - b); if (p.mask & bit) continue; s += V[b] + (p.v & bit ? '' : "'"); } return s || '1'; };
  return { cleni: naj.iz.length, literali: naj.L, izraz: naj.iz.map(clen).join(' + ') };
}
function preveriIzraz(s, n, f, dc, min) {
  const V = 'abcd'.slice(0, n); let src = String(s || '').toLowerCase().replace(/[¬~]/g, '!').replace(/[∨|]/g, '+').replace(/[·∧&*]/g, '').replace(/\s+/g, '');
  if (!src) return { ok: false, msg: 'Vpiši izraz.' };
  if (src === '1') { const vse = [...Array(2 ** n).keys()].every((m) => dc.includes(m) || f.includes(m)); return vse ? { ok: true, msg: 'Pravilno.' } : { ok: false, msg: 'Funkcija ni konstantno 1.' }; }
  const cleni = src.split('+'); const T = [];
  for (const c of cleni) { const t = []; let i = 0; while (i < c.length) { let neg = false; if (c[i] === '!') { neg = true; i++; } const ch = c[i]; if (!V.includes(ch)) return { ok: false, msg: `Neznan znak »${c[i] ?? ''}«. Uporabljaj ${V.split('').join(', ')}.` }; i++; while (c[i] === "'" || c[i] === '’') { neg = !neg; i++; } t.push([V.indexOf(ch), neg]); } if (!t.length) return { ok: false, msg: 'Prazen člen.' }; T.push(t); }
  const val = (m) => T.some((t) => t.every(([b, neg]) => (((m >> (n - 1 - b)) & 1) === 1) !== neg));
  for (let m = 0; m < 2 ** n; m++) { if (dc.includes(m)) continue; if (val(m) !== f.includes(m)) return { ok: false, msg: `Izraz ni enakovreden funkciji (napaka pri mintermu ${m}).` }; }
  const L = T.reduce((a, t) => a + t.length, 0);
  if (T.length > min.cleni || L > min.literali) return { ok: false, msg: `Pravilno, a ni minimalno: ti imaš ${T.length} členov / ${L} literalov, minimum je ${min.cleni} / ${min.literali}.` };
  return { ok: true, msg: 'Pravilno in minimalno.' };
}
function kmapHtml(n, f, dc) {
  const gray = [0, 1, 3, 2], vr = n === 3 ? [0, 1] : gray, st = gray, V = 'abcd';
  const rowVar = n === 3 ? 'a' : 'ab', colVar = n === 3 ? 'bc' : 'cd';
  const lab = (x, bits) => x.toString(2).padStart(bits, '0');
  let h = `<table class="kmap"><tr><th>${rowVar}\\${colVar}</th>${st.map((c) => `<th>${lab(c, 2)}</th>`).join('')}</tr>`;
  for (const r of vr) { h += `<tr><th>${lab(r, n === 3 ? 1 : 2)}</th>`; for (const c of st) { const m = n === 3 ? (r << 2) | c : (r << 2) | c; h += `<td class="${f.includes(m) ? 'e' : dc.includes(m) ? 'x' : ''}">${f.includes(m) ? 1 : dc.includes(m) ? '–' : 0}<small>${m}</small></td>`; } h += '</tr>'; }
  return h + '</table>';
}

// ---------- kviz ABCD (Leitner) ----------
let kviz = null;
async function naloziKviz() { if (kviz) return kviz; try { kviz = (await (await fetch(API + '/quiz', { cache: 'no-cache' })).json()).items || []; } catch (e) { kviz = []; } return kviz; }
const PREDALI = [0, 1, 3, 7, 14]; // dni do ponovitve po predalu
const zapadel = (q) => { const s = st.kviz[q.id]; return !s || (s.due || '') <= danes(); };
function kvizNaloga(q) {
  const vrstni = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
  return { kviz: true, q, html: `<p class="vq">${esc(q.question)}</p><div class="abcd">${vrstni.map((i, j) => `<button data-izb="${i}"><b>${'ABCD'[j]}</b> ${esc(q.options[i])}</button>`).join('')}</div><input data-f="v" type="hidden">`,
    preveri: (o) => { const ok = String(q.correct) === o.v; return { ok, polja: { v: ok } }; },
    resitev: `Pravilno: <b>${esc(q.options[q.correct])}</b><br>${esc(q.explanation)}<br><span class="mali">Vir: ${esc(q.source)}</span>` };
}

// ---------- izbor naslednje naloge ----------
let danPredmeti = null;
async function predmetiDanes() { if (danPredmeti) return danPredmeti; try { const j = await (await fetch(API + '/today')).json(); const m = { MAT: 'MAT III', KS: 'KS', MER: 'Meritve', DS: 'DS' }; danPredmeti = new Set((j.today_concept_ids || []).map((id) => m[id.replace(/\d+$/, '')]).filter(Boolean)); } catch (e) { danPredmeti = new Set(); } return danPredmeti; }
function utez(tip, danesP) { const s = st.tipi[tip] || { n: 0, ok: 0, niz: 0 }; let w = 1 + 2 / (1 + s.niz); if (s.n >= 3 && s.ok / s.n < 0.7) w *= 2; if (danesP.has(G[tip].predmet)) w *= 2; return w; }
async function naslednja(predmet, nacin) {
  const danesP = await predmetiDanes(), Q = await naloziKviz();
  const kv = Q.filter((q) => (predmet === 'Vse' || q.subject === predmet) && zapadel(q));
  const tipi = Object.keys(G).filter((t) => predmet === 'Vse' || G[t].predmet === predmet);
  const hoceKviz = nacin === 'abcd' || (nacin === 'mix' && kv.length && Math.random() < 0.5);
  if (hoceKviz && kv.length) { kv.sort((a, b) => (st.kviz[a.id]?.box || 0) - (st.kviz[b.id]?.box || 0) || Math.random() - 0.5); return kvizNaloga(kv[Math.floor(Math.random() * Math.min(5, kv.length))]); }
  if (nacin === 'abcd') return null;
  if (!tipi.length) return null;
  const w = tipi.map((t) => utez(t, danesP)), sum = w.reduce((a, b) => a + b, 0); let r = Math.random() * sum, tip = tipi[0];
  for (let i = 0; i < tipi.length; i++) { r -= w[i]; if (r <= 0) { tip = tipi[i]; break; } }
  return { tip, ...G[tip].gen() };
}
function zabelezi(n, ok) {
  const d = danes(); const dd = (st.dnevi[d] = st.dnevi[d] || { n: 0, ok: 0 }); dd.n++; if (ok) dd.ok++;
  if (n.kviz) { const s = (st.kviz[n.q.id] = st.kviz[n.q.id] || { box: 0 }); s.box = ok ? Math.min(4, (s.box || 0) + 1) : 0; const due = new Date(d + 'T12:00:00'); due.setDate(due.getDate() + PREDALI[s.box]); s.due = due.toISOString().slice(0, 10); }
  else { const s = (st.tipi[n.tip] = st.tipi[n.tip] || { n: 0, ok: 0, niz: 0 }); s.n++; if (ok) { s.ok++; s.niz++; } else s.niz = 0; }
  shrani();
}

export const CSS = `
.vj .chips{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 8px}.vj .chips button{padding:7px 12px;font-size:14px;border-radius:999px}.vj .chips button.akt{background:var(--acc);color:#0e1420;border-color:var(--acc)}
.vj .vq{font-size:18px;line-height:1.5;margin:6px 0 12px}.vj label{display:block;margin:8px 0;font-size:14px;color:var(--mut)}
.vj input,.vj select{width:100%;margin-top:4px;padding:12px;border-radius:12px;border:1px solid var(--line);background:#0b1019;color:var(--txt);font:600 17px ui-monospace,monospace}
.vj .vrow{display:flex;gap:8px;align-items:flex-end}.vj .vrow>*{flex:1}.vj .vrow select{flex:0 0 96px}
.vj input.ok{border-color:var(--ok)}.vj input.ne{border-color:#ff6b6b}
.vj .abcd{display:flex;flex-direction:column;gap:8px}.vj .abcd button,.vj .vrow button{text-align:left;padding:13px;font-size:15px;line-height:1.35}.vj .abcd button b{color:var(--acc);margin-right:6px}
.vj button.izb{border-color:var(--acc);background:rgba(255,176,32,.12)}.vj button.prav{border-color:var(--ok);background:rgba(62,207,142,.14)}.vj button.nap{border-color:#ff6b6b;background:rgba(255,107,107,.12)}
.vj .res{margin-top:14px;padding:14px;border-radius:14px;background:var(--card2);line-height:1.6;font-size:15px}.vj .res.ok{border:1px solid var(--ok)}.vj .res.ne{border:1px solid #ff6b6b}
.vj .kmap{border-collapse:collapse;margin:6px 0 10px;font:600 16px ui-monospace,monospace}.vj .kmap th,.vj .kmap td{border:1px solid var(--line);padding:8px 12px;text-align:center}
.vj .kmap th{color:var(--mut);font-size:13px}.vj .kmap td.e{background:rgba(255,176,32,.18);color:var(--acc2)}.vj .kmap td.x{color:var(--mut)}.vj .kmap small{display:block;font-size:10px;color:var(--mut);font-weight:400}
.vj .gumbi{display:flex;gap:8px;margin-top:14px}.vj .gumbi button{flex:1;padding:14px;font-weight:700}.vj .gumbi .glavni{background:var(--acc);color:#0e1420;border-color:var(--acc)}
`;

let stanjeUI = { predmet: 'Vse', nacin: 'mix' };
export async function prikazi(app) {
  const d = st.dnevi[danes()] || { n: 0, ok: 0 }, Q = await naloziKviz();
  const sp = (p) => Q.filter((q) => p === 'Vse' || q.subject === p).length;
  const wrap = $(`<div class="vj"><section class="card"><div class="lbl" style="margin-top:0">Vaje · danes ${d.ok}/${d.n} pravilnih</div>
    <div class="chips" id="vp">${['Vse', 'MAT III', 'KS', 'Meritve', 'DS'].map((p) => `<button data-p="${p}" class="${stanjeUI.predmet === p ? 'akt' : ''}">${p}</button>`).join('')}</div>
    <div class="chips" id="vn">${[['mix', 'Mešano'], ['rac', 'Računske'], ['abcd', `ABCD (${sp(stanjeUI.predmet)})`]].map(([k, t]) => `<button data-n="${k}" class="${stanjeUI.nacin === k ? 'akt' : ''}">${t}</button>`).join('')}</div>
    <p class="mali" style="margin:0">Naloge se generirajo z novimi števili v nedogled. Šibkejši tipi in predmeti današnjega plana pridejo pogosteje; zgrešena vprašanja ABCD se vrnejo še isti dan.</p></section>
    <section class="card" id="vnal"></section></div>`);
  app.append(wrap);
  wrap.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { stanjeUI.predmet = b.dataset.p; app.innerHTML = ''; prikazi(app); }));
  wrap.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => { stanjeUI.nacin = b.dataset.n; app.innerHTML = ''; prikazi(app); }));
  nova(wrap.querySelector('#vnal'));
}
async function nova(host) {
  const n = await naslednja(stanjeUI.predmet, stanjeUI.nacin);
  if (!n) { host.innerHTML = `<p>${stanjeUI.nacin === 'abcd' ? 'Za ta izbor danes ni zapadlih vprašanj ABCD (ali jih še ni v banki). Preklopi na Računske ali Mešano.' : 'Za ta predmet še ni računskih nalog.'}</p>`; return; }
  const g = n.kviz ? { predmet: n.q.subject, ime: 'Kviz ABCD', vir: n.q.source } : G[n.tip];
  host.innerHTML = `<div class="meta"><span class="tag f1">${esc(g.predmet)}</span><span class="tag">${esc(g.ime)}</span></div>${n.html}
    <div class="gumbi"><button class="glavni" data-a="preveri">Preveri</button><button data-a="pokazi">Pokaži rešitev</button></div><div class="res" hidden></div>`;
  const vals = () => Object.fromEntries([...host.querySelectorAll('[data-f]')].map((e) => [e.dataset.f, e.value]));
  host.querySelectorAll('[data-izb]').forEach((b) => (b.onclick = () => { host.querySelectorAll('[data-izb]').forEach((x) => x.classList.remove('izb')); b.classList.add('izb'); host.querySelector('[data-f="v"]').value = b.dataset.izb; }));
  let koncano = false; const res = host.querySelector('.res');
  const zakljuci = (r, prikazanoBrez) => {
    koncano = true; zabelezi(n, r.ok && !prikazanoBrez);
    for (const [f, ok] of Object.entries(r.polja || {})) host.querySelectorAll(`input[data-f="${f}"]:not([type=hidden])`).forEach((e) => e.classList.add(ok ? 'ok' : 'ne'));
    host.querySelectorAll('[data-izb]').forEach((b) => { const pr = n.kviz ? String(n.q.correct) === b.dataset.izb : r.ok ? b.classList.contains('izb') : false; if (pr) b.classList.add('prav'); else if (b.classList.contains('izb')) b.classList.add('nap'); });
    res.hidden = false; res.className = 'res ' + (r.ok && !prikazanoBrez ? 'ok' : 'ne');
    res.innerHTML = `<b>${prikazanoBrez ? 'Rešitev' : r.ok ? '✓ Pravilno' : '✗ Ni še prav'}</b>${r.sporocilo ? ' – ' + esc(r.sporocilo) : ''}<br>${n.resitev}<div class="mali" style="margin-top:8px">Vir: ${esc(g.vir)}</div>`;
    const gb = host.querySelector('.gumbi'); gb.innerHTML = '<button class="glavni" data-a="naprej">Naslednja →</button>'; gb.querySelector('button').onclick = () => nova(host);
  };
  host.querySelector('[data-a="preveri"]').onclick = () => { if (koncano) return; const v = vals(); if (Object.values(v).every((x) => !String(x).trim())) return; zakljuci(n.preveri(v), false); };
  host.querySelector('[data-a="pokazi"]').onclick = () => { if (!koncano) zakljuci({ ok: false, polja: {} }, true); };
}
export const _test = { G, minimiziraj, preveriIzraz };
