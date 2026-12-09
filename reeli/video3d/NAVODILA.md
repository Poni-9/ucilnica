# Kako narediti en 3D reel (navodila za avtorja/agenta)

Cilj: navpičen video 1080×1920, 45–65 s, ki študentu FE (2. letnik) v eni minuti da **predstavo** o enem konceptu in potem **natančno** izjavo (definicija/izrek s pogoji), kratek primer in kaj povedati na ustnem.
Slog: kot dober Instagram reel – en fizičen predmet na temnem odru, velik naslov-vprašanje, malo besedila, stalno gibanje. Ne šolska prosojnica.

## Datoteke (vse v `reeli/video3d/`)
- `studio.js` – skupni oder in pripomočki (NE spreminjaj; če nujno rabiš nov pripomoček, ga napiši v svojem reelu).
- `reeli/<id>.json` – besedilo za glas. `reeli/<id>.js` – 3D prizor in napisi. Zgled, ki ga OBVEZNO najprej preberi: `reeli/mat12-gauss.json` in `reeli/mat12-gauss.js`.
- `python3 tts.py <id>` – naredi glas in čase (out/<id>.cas.json). `python3 render.py <id> --predogled` – naredi `out/<id>-pregled.jpg` (stolpci = prizori, vrstice = 30 %, 62 %, 97 % prizora). Poglej sliko z orodjem Read in popravljaj, dokler ni dobro. Polnega izrisa (brez --predogled) NE zaganjaj.

## Besedilo (`<id>.json`)
```json
{"koncept":"MAT08","predmet":"MAT III","naslov":"Gradient","vir":"<datoteka in izrek/definicija, od koder je natančna izjava>",
 "zamenjave":{"iks":"x"}, "prizori":[{"g":"Kratki stavki. Vprašanje? Odgovor."}, ...]}
```
- 6–7 prizorov, skupaj 110–150 besed (≈ 45–65 s). Vsak prizor 2–4 kratki stavki. Govori se v 2. osebi, pogovorno-knjižno, brez mašil.
- Zgradba: (1) kavelj = konkretno vprašanje ob predmetu, ki ga vidiš; (2–3) zamisel skozi predmet; (4) ime in natančna izjava; (5) kratek računski primer; (6) "na izpitu povej" – pogoji / past.
- Glas je sintetičen: formule piši Z BESEDAMI (»iks na kvadrat«, »de er«), brez simbolov, kratic in tujk, ki jih glas ne zna prebrati. `zamenjave` zamenja posamezno izgovorjeno besedo (točno kot stoji v besedilu, z ločilom vred) z zapisom za podnapis.
- Vsebina mora biti pravilna. Natančno izjavo (izrek, pogoji, oznake) vzemi iz `/home/claude/viri/MAT3_zbirka_definicij_in_izrekov.txt` (profesorjeva zbirka; uporabljaj njene oznake) in v "vir" zapiši številko izreka/definicije. Vsak račun v primeru preveri na dva načina.

## Prizor (`<id>.js`) – default export
`{ znacka, naslovi, ozadje?, tla?, sonce?, okolje?, zgradi(S), ponastavi(S), korak(S, dt, k), postavi(S, k, T), napisi(S, k, T), kamera?(k, T) }`
- `k = {s, t, u, d}`: indeks prizora, čas v prizoru [s], delež 0–1, trajanje prizora. Vse animacije veži na `k.u` (trajanje določa glas!).
- `zgradi` enkrat ustvari vsa telesa. `ponastavi` postavi simulacijo na začetek (kliče se pred prvim korakom). `korak` je fizikalni korak s stalnim dt = 1/30 (deterministično – za naključje uporabljaj samo `rnd()` iz studio.js). `postavi` nastavi vidnost/položaje za sliko. `napisi` riše 2D kartice.
- `naslovi[s] = ['BELA VRSTICA', 'RUMENA VRSTICA' | null]` – kratko, z velikimi črkami; prvi naslov je vprašanje-kavelj.
- `znacka`: `'UČILNICA · MAT III · <št. koncepta>'`.
- Pripomočki na `S`: `sc, kam, THREE`, materiali `les, temno, snov(barva,{...}), steklo(barva,op), sveti(barva,moc)`, `dodaj(geo, mat, x,y,z, starsi)`, `okvirKocke(a, mat, starsi)`, `puscica(barva, deb)` → `.postavi(od, do)`, `delci(N, polmer, mat)` → `{D, prost(), osvezi(), pocisti()}`, `bliski(N)` → `{sprozi(p, normala, barva, vel), korak(dt), pocisti()}`; 2D: `txt, okv, al, kartica(y,h,a), stevec(x, ime, vrednost, barva, a, y), kljukice([[besedilo, u_pojava],...], u, y0), integral(x,y,v,n,barva,sklenjen)`. Barve: `RUM, BEL, MOD, ZEL, RDE, VIJ, SIV`; funkcije `cl, ramp, ease, lerp, pop, rnd`.
- Kamera sama kroži okoli točke (0, 1.95, 0); glavni predmet naj bo velik približno 2–2,6 enote in središče na višini ≈ 2,2 (na podstavku), tla so y = 0. `kamera(k,T)` lahko vrne `{R, h, cilj, a0, hitrost}`.

## Razporeditev slike (px)
- 0–520: značka in naslov (riše studio). 560–1100: 3D predmet. **1090–1420: kartice** (števci, formula, kljukice). 1480–1640: podnapisi (riše studio). Kartice ne smejo prekriti bistva predmeta in ne podnapisov.
- Na zaslonu naj bo naenkrat ena misel: največ ena formula ali dva števca.

## Pravila kakovosti (preveri na predogledu)
1. **Fizikalno smiselno**: nič ne nastane iz nič in nič ne skoči brez vzroka. Stvari se gibljejo po fizikalnih zakonih (svetloba naravnost, žoga pada s pospeškom, puščice rastejo zvezno). Vsak delec ima viden izvor in ponor.
2. Ena metafora na reel, od prvega do zadnjega prizora isti predmet. Predmet naj bo vsakdanji in konkreten (žarnica, hrib z žogo, reka z veslom, vrv …), matematika pride nanj.
3. Vsak prizor se vidno razlikuje od prejšnjega (nekaj se pojavi, premakne, spremeni barvo).
4. Številke na zaslonu morajo biti resnične (štete ali izračunane v kodi), ne okrasne.
5. Brez prekrivanja besedil, brez besedila izven zaslona, brez napak v konzoli (render.py jih izpiše).
6. Slovenščina s šumniki, decimalna vejica.

## Ko končaš
Poročaj: id, naslov, kavelj, vir izjave, trajanje (iz izpisa tts.py), kaj si preveril v računu in kaj morda še ni dobro. Ne delaj git commitov in ne spreminjaj datotek drugih reelov.
