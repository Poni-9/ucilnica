// Jutranje obvestilo prek ntfy.sh. Do PLAN_OD pošlje današnjo snov iz Blaževega razporeda (StudyLock API), potem dnevni korak iz plan.js.
import { zgradiNacrt, danesISO, indeksDneva, NTFY_TOPIC, APP_URL } from '../plan.js';
const PLAN_OD = '2027-02-07', API = 'https://studylock.blaz-gregorc05.workers.dev/api/public/today';
let telo;
if (danesISO() < PLAN_OD) {
  const d = await fetch(API).then((r) => r.json()).catch(() => null);
  const idji = new Set(d?.today_concept_ids || []), danes = (d?.concepts || []).filter((c) => idji.has(c.id));
  const sez = await fetch(APP_URL + 'video/seznam.json').then((r) => r.json()).catch(() => []);
  const zReelom = danes.filter((c) => sez.some((v) => v.koncept === c.id)).length;
  const rok = Object.entries(d?.exams || {}).map(([i, dat]) => [i, Math.ceil((Date.parse(dat) - Date.now()) / 864e5)]).filter(([, n]) => n >= 0).sort((a, b) => a[1] - b[1])[0];
  telo = { topic: NTFY_TOPIC, title: danes.length ? `Danes: ${danes.length} konceptov` : 'Učilnica', tags: ['zap'], click: APP_URL,
    message: (danes.map((c) => `• ${c.subject}: ${c.title}`).join('\n') || 'Današnje snovi ni bilo mogoče prebrati.') + (zReelom ? `\n▶ ${zReelom} z reelom` : '') + (rok ? `\n${rok[0]} čez ${rok[1]} dni` : ''),
    actions: [{ action: 'view', label: 'Odpri reele', url: APP_URL }] };
} else {
  const dnevi = zgradiNacrt(), i = indeksDneva(danesISO());
  if (i < 0 || i >= dnevi.length) { console.log('Danes ni naloge.'); process.exit(0); }
  const x = dnevi[i];
  telo = { topic: NTFY_TOPIC, title: `Dan ${x.st}: ${x.naslov}`, message: `${x.predmet} · ${x.tip} · ≈${x.min} min\n${x.naloga}`, tags: ['zap'], click: `${APP_URL}#d=${i}`, actions: [{ action: 'view', label: 'Odpri nalogo', url: `${APP_URL}#d=${i}` }] };
}
if (process.argv.includes('--suho')) { console.log(JSON.stringify(telo, null, 2)); process.exit(0); }
const r = await fetch('https://ntfy.sh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(telo) });
console.log(r.status, await r.text()); if (!r.ok) process.exit(1);
