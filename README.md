# Učilnica

Vsak dan en korak (20–40 min): najprej predmeti tega semestra na FE, potem letni semester, poleti pa orodja in projekt za delo v elektroenergetiki (ELES).

**Odpri:** https://poni-9.github.io/ucilnica/

- `plan.js` — celoten učni načrt (enote, viri, vprašanja). Tu urejaš vsebino.
- `index.html` — aplikacija (deluje na telefonu in računalniku, namesti se na začetni zaslon).
- `.github/workflows/obvestilo.yml` — vsako jutro pošlje današnjo nalogo kot obvestilo prek [ntfy](https://ntfy.sh).

## Obvestila na telefon

1. Namesti aplikacijo ntfy.
2. Naroči se na temo, ki je zapisana v `plan.js` (`NTFY_TOPIC`) in v aplikaciji pod Nastavitve.

Uro obvestila spremeniš v `obvestilo.yml` (vrstica `cron`, čas je v UTC).
