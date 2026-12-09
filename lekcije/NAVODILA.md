# Interaktivni modeli za lekcije (navodila za avtorja)

Učilnica ima za vsako kartico iz StudyLocka (ustni izpit, Matematika III, FE) lekcijo: vprašanje → **interaktivni model** → koraki odgovora → razlaga → samoocena. Ogrodje je narejeno (`lekcije.js`). Tvoja naloga je samo **model**: datoteka `lekcije/<idKartice>.js`.

Kartice (vprašanje, razlaga, kriteriji) so v `lekcije/kartice.json` pod `karte[<id>]`. Najprej preberi kartico: model mora pomagati razumeti točno to, kar kartica sprašuje, in uporabljati njene oznake in njen primer.

## Oblika modela
```js
export default {
  naslov: 'Kratek naslov (kaj delaš z rokami)',
  navodilo: 'En ali dva stavka: kaj primeš, kaj premikaš, kaj opazuješ.',
  montiraj(host, L) { /* zgradi z L.*; lahko async; ne vračaj nič ali vrni funkcijo za čiščenje */ },
};
```
Zgleda, ki ju OBVEZNO preberi: `lekcije/MAT-L16-rotor.js` (2D, vlečljiv predmet) in `lekcije/MAT-L04-ploskev-normala.js` (3D, drsniki). Knjižnica: `lekcije/lib.js` (preberi jo v celoti, je kratka):
- `L.platno({visina, x:[min,max], sredinaY})` → 2D platno v svetovnih koordinatah: `pocisti, mreza, crta, graf, krivulja, puscica, tocka, krog, lik, napis, vlecljiva({x,y,omeji}), risiVlecljive, naRisanje(t => …)`, `P.naTap = (x,y) => …`.
- `await L.prizor3d({visina, razdalja, cilj, nagib})` → three.js prizor z vrtenjem s prstom: `sc, THREE, dodaj, ploskev(f), puscica(barva).postavi(od,do), krogla, crta, osi, v(x,y,z)` (matematične koordinate, z navzgor), `naRisanje`.
- `L.drsnik({oznaka,min,max,korak,vrednost,enota})` → `.v`; `L.gumbi([imena], i => …)` → `.izbran`; `L.gumb(ime, f)`; `L.izpis()` → `.pisi(html)` (oznake `<b>` rumeno, `<i>` modro, `<u>` zeleno, `<s>` rdeče); `L.besedilo(html)`; `L.naloge([{b, ok: () => pogoj}])`; `L.dec(x, mest)`; barve `L.B`.

## Kaj je dober model
1. **Roke na stvari**: uporabnik nekaj prime ali nastavi (vlečljiva točka, drsnik, izbira primera) in takoj vidi posledico v sliki IN v številkah (`L.izpis`). Ne animacija, ki jo samo gleda.
2. **3–4 naloge** (`L.naloge`), ki jih model sam preveri iz stanja: vsaka naj vodi do enega spoznanja s kartice (»poišči točko, kjer …«, »nastavi tako, da …«, »najdi primer, kjer pogoj odpove«). Vsaj ena naloga naj pokaže past ali protiprimer s kartice. Naloge morajo biti rešljive s prstom na telefonu (tolerance naj bodo prijazne, ne ±0,001).
3. **Matematično pravilno**: vsaka številka je izračunana v kodi iz stanja (ne zapisana na pamet). Formule in oznake kot na kartici. Preveri poseben primer s kartice na dva načina.
4. **Telefon**: širina ≈ 350 px, platno visoko 280–340 px, besedilo izpisa kratko (3–5 vrstic). Dotik: vlečljive točke velike. Vse v slovenščini z decimalno vejico (`L.dec`).
5. Model naj bo samostojen: brez omrežja, brez zunanjih knjižnic razen `lib.js` (three.js samo prek `L.prizor3d`). 60–120 vrstic na model je dovolj.
6. Če tema nima naravne slike (definicija, dokaz), naredi model iz konkretnega primera: uporabnik spreminja parameter in gleda, kdaj trditev drži in kdaj odpove.

## Preizkus (obvezno za vsak model)
`python3 lekcije/preizkus.py <idKartice>` → izpiše napake konzole in shrani `/tmp/lekcija-<id>.png` (posnetek modela na telefonu). Poglej sliko z orodjem Read. Napak v konzoli ne sme biti; slika mora biti berljiva, nič ne sme viseti čez rob. Popravi in ponovi. (Skripta sama osveži `lekcije/modeli.json`.)

## Meje
Ne spreminjaj `lekcije.js`, `lekcije/lib.js`, `index.html`, tujih modelov in ne delaj git commitov. Če v `lib.js` res nekaj manjka, to napiši v svojem modelu. Na koncu kratko poročaj: za vsako kartico naslov modela, naloge, kaj si preveril in kaj ni dobro.
