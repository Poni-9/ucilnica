// Pošlje današnjo nalogo kot potisno obvestilo prek ntfy.sh. Zažene ga GitHub Actions vsako jutro.
import { zgradiNacrt, danesISO, indeksDneva, NTFY_TOPIC, APP_URL } from '../plan.js';

const dnevi = zgradiNacrt();
const i = indeksDneva(danesISO());
if (i < 0 || i >= dnevi.length) { console.log('Danes ni naloge (izven načrta).'); process.exit(0); }
const d = dnevi[i];
const telo = {
  topic: NTFY_TOPIC,
  title: `Dan ${d.st}: ${d.naslov}`,
  message: `${d.predmet} · ${d.tip} · ≈${d.min} min\n${d.naloga}`,
  tags: ['zap'],
  click: `${APP_URL}#d=${i}`,
  actions: [
    { action: 'view', label: 'Odpri nalogo', url: `${APP_URL}#d=${i}` },
    ...(d.viri[0] ? [{ action: 'view', label: 'Prvi vir', url: d.viri[0].u }] : []),
  ],
};
if (process.argv.includes('--suho')) { console.log(JSON.stringify(telo, null, 2)); process.exit(0); }
const r = await fetch('https://ntfy.sh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(telo) });
console.log(r.status, await r.text());
if (!r.ok) process.exit(1);
