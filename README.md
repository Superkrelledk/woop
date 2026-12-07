# Woop

Escape room-app til telefonen (SOP-projekt). Skolen bliver til et digitalt escape room: hold joiner med en kode, løser én post ad gangen og låser til sidst finalen op.

## Status

- MapLibre-kort med OpenFreeMap-stil, zoom-knapper og "find mig"-knap
- 4 poster på skolen; kun den aktuelle post vises (rød markør med popup)
- Rundtur: hvert hold starter ved sin egen post: `posts[(team + step) % posts.length]`
- Mangler: backend (Node.js + Express + SQLite), opgaver, hints/kodebrikker, finale

Planlægning sker på Trello-boardet "Woop".

## Kør lokalt

```bash
npm install
npm run dev
```

Åbn http://localhost:3000.

## Test på telefon

Lokation (geolocation) virker kun over HTTPS, så brug:

```bash
npm run dev:phone
```

Telefonen skal være på samme net som PC'en. Åbn `https://<PC'ens IP>:3000` og accepter det selvsignerede certifikat.

## Teknologi

- Next.js 16 (App Router), React 19, Tailwind 4
- maplibre-gl + OpenFreeMap
- Senere: Node.js + Express + SQLite (tabeller: hunts, posts, teams, answers)
