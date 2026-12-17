# Woop – escape room på skolen

Woop er en webapp til telefonen, der gør skolen til et escape room. Holdene går rundt mellem fire poster på skolen. Ved hver post svarer de på en gåde og får en kodebrik. Når de har alle brikker, låser de finalen op med slutkoden. Et stopur måler, hvor lang tid holdet brugte.

## Sådan foregår en runde

1. Holdet skriver sin **holdkode** og trykker Start. Stopuret starter.
2. Appen viser **én post ad gangen**: navn, afstand ("120 m væk") og gåden. Kortet flyver hen til posten.
3. Holdet går hen til posten og skriver svaret. Serveren godkender det kun, hvis holdet står **inden for 50 m** og svaret er rigtigt.
4. Et rigtigt svar giver en **kodebrik** og et **hint** til næste post. Brikkerne vises øverst, fx `4 _ 1 _`.
5. Efter sidste post skriver holdet **slutkoden** (alle brikker i rækkefølge). Stopuret stopper.

Hvert hold har sin egen faste rute, så holdene ikke står ved den samme post samtidig.

## Kom i gang

Kræver [Node.js](https://nodejs.org) version 20.9 eller nyere.

```bash
npm install     # hent pakkerne (kun første gang)
npm run dev     # start appen på http://localhost:3000
```

Andre kommandoer:

| Kommando        | Hvad den gør                                  |
| --------------- | --------------------------------------------- |
| `npm run dev:phone` | starter appen, så den kan testes på telefonen (se nedenfor) |
| `npm run lint`  | tjekker koden for typiske fejl                 |
| `npm run build` | bygger den færdige version (tjek før deploy)  |
| `npm start`     | kører den byggede version                     |

## Test på computeren

1. Åbn http://localhost:3000 og skriv holdkoden `ROD`.
2. Brug knapperne under **"Test: stå ved"** for at lade, som om I står ved en post. Så kan hele runden testes uden at gå rundt.
3. Svarene står i `lib/secrets.ts`. Slutkoden er `4719`.

Holdkoder: `ROD`, `BLA`, `GRON`, `GUL`, `LILLA` (Hold 1-5).

**Husk:** fjern test-knapperne i `app/page.tsx`, før appen bruges rigtigt.

## Test på telefonen

Telefonen giver kun lokation over **HTTPS**. Start appen sådan her, og åbn `https://<computerens IP>:3000` på telefonen (samme wifi):

```bash
npm run dev:phone
```

Accepter advarslen om certifikatet. Skolens net kan blokere trafik mellem enheder, så brug evt. et hotspot fra telefonen.

Computerens IP finder du på Mac under Systemindstillinger → Netværk. IP-områderne, som telefonen må komme fra, står i `allowedDevOrigins` i `next.config.ts`.

## Filerne

```
app/
  page.tsx            Skærmen og hele spillet (login, post, svar, finale, stopur)
  layout.tsx          Rammen om siden: titel, sprog, fælles CSS
  globals.css         Indlæser Tailwind
  api/
    join/route.ts     Serveren: tjekker holdkoden
    answer/route.ts   Serveren: tjekker position og svar, giver kodebrik og hint
    finale/route.ts   Serveren: tjekker slutkoden
components/
  PostMap.tsx         Kortet (MapLibre) med nåle for posterne og holdets position
lib/
  posts.ts            Posterne, holdenes ruter, radius og afstandsberegning
  secrets.ts          Holdkoder, svar, hints og kodebrikker (kun serveren)
```

Alle filer har en forklaring øverst og kommentarer på dansk.

## Hvor ændrer man hvad?

| Jeg vil ...                         | Ret i                                            |
| ----------------------------------- | ------------------------------------------------ |
| flytte en post eller ændre en gåde  | `lib/posts.ts`                                   |
| ændre svar, hints eller kodebrikker | `lib/secrets.ts` (samme rækkefølge som posterne) |
| ændre holdkoder                     | `lib/secrets.ts`                                 |
| ændre holdenes rækkefølge           | `teams` i `lib/posts.ts`                         |
| ændre hvor tæt man skal stå         | `radius` i `lib/posts.ts`                        |
| ændre skærmen                       | `app/page.tsx`                                   |

Koordinater finder man ved at højreklikke i Google Maps. Bemærk at kortet bruger rækkefølgen længdegrad, breddegrad (`lng`, `lat`).

## Teknologi

- **Next.js 16** (React) – både skærmen og serveren (`app/api/`) ligger i samme projekt.
- **MapLibre GL** med kort fra **OpenFreeMap** – gratis og kræver ingen nøgle.
- **Tailwind CSS** – styling direkte i koden med klasser som `rounded-lg bg-white`.
- **TypeScript**.

## Sikkerhed

- Svarene ligger i `lib/secrets.ts`, som kun kan bruges på serveren (`import "server-only"`). De sendes aldrig til telefonen.
- Serveren tjekker holdkode, position, svar og slutkode.

## Kendte begrænsninger og næste skridt

- **Ingen database:** holdets fremskridt gemmes kun på telefonen. Genindlæses siden, starter holdet forfra. Arrangøren kan heller ikke se holdene live.
- **Positionen kommer fra telefonen:** en teknisk elev kan i princippet sende falske koordinater.
- **GPS er upræcis indendørs** (ofte 20-50 m). Test ved posterne, og justér `radius`.
- **Test-knapperne** skal fjernes før brug.
- Idéer til videreudvikling: database (fx SQLite), side til arrangøren, QR-kode ved hver post, flere opgavetyper (quiz, foto, lyd).
