// =====================================================================
// POSTER OG HOLD
// Her står alt det, der er "offentligt" om spillet: hvor posterne er,
// hvilke spørgsmål der stilles, og hvilken rækkefølge holdene går i.
// Svarene står IKKE her, men i lib/secrets.ts (så eleverne ikke kan se dem).
// =====================================================================

// De fire poster på skolen.
// - title:    navnet der vises i appen og på kortet
// - lng/lat:  koordinater (længdegrad/breddegrad). Find dem fx ved at højreklikke i Google Maps.
// - question: spørgsmålet holdet skal svare på ved posten
// Rækkefølgen betyder noget: posten øverst er nr. 0, den næste nr. 1 osv.
// Samme rækkefølge bruges i lib/secrets.ts.
export const posts = [
  { title: "Kantinen", lng: 10.40951, lat: 55.38119, question: "Jeg har fire ben, men kan ikke gå. Du sidder på mig, når du spiser. Hvad er jeg?" }, // nr. 0
  { title: "SOP IT, Netværk & Data", lng: 10.41022, lat: 55.3812, question: "Jeg har taster, men ingen låse. Hvad er jeg?" }, // nr. 1
  { title: "Hovedforløb", lng: 10.41116, lat: 55.3807, question: "Jo mere du tager af mig, jo mere efterlader du. Hvad er jeg?" }, // nr. 2
  { title: "SOP Mediegrafiker", lng: 10.40889, lat: 55.38128, question: "Hvilken farve får du, når du blander blå og gul?" }, // nr. 3
];

// De fem hold og deres rute.
// route er en liste af post-numre (se nr. ovenfor). [0, 1, 3, 2] betyder:
// Kantinen → SOP IT → SOP Mediegrafiker → Hovedforløb.
// Ruterne er lagt, så hold 1-4 aldrig står ved samme post på samme tid.
// Hold 5 deler post med ét andet hold, men aldrig med det samme hold to gange i træk.
// Holdkoden (fx "ROD") der fører til hvert hold, står i lib/secrets.ts.
export const teams = [
  { name: "Hold 1", route: [0, 1, 3, 2] },
  { name: "Hold 2", route: [1, 2, 0, 3] },
  { name: "Hold 3", route: [2, 3, 1, 0] },
  { name: "Hold 4", route: [3, 0, 2, 1] },
  { name: "Hold 5", route: [0, 2, 1, 3] },
];

// Hvor tæt (i meter) holdet skal stå på posten, før de må svare.
export const radius = 50;

// Regner afstanden i meter ud mellem to punkter på jorden.
// Bruges både på skærmen ("120 m væk") og på serveren (tjek af afstand ved svar).
// Matematikken hedder "haversine-formlen" – du behøver ikke forstå den for at bruge funktionen.
export function distance(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (deg: number) => (deg * Math.PI) / 180; // grader → radianer
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h)); // 6371000 = jordens radius i meter
}
