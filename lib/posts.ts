export const posts = [
  { title: "Kantinen", lng: 10.40951, lat: 55.38119, question: "Jeg har fire ben, men kan ikke gå. Du sidder på mig, når du spiser. Hvad er jeg?" },
  { title: "SOP IT, Netværk & Data", lng: 10.41116, lat: 55.3807, question: "Jeg har taster, men ingen låse. Hvad er jeg?" },
  { title: "Hovedforløb", lng: 10.41022, lat: 55.3812, question: "Jo mere du tager af mig, jo mere efterlader du. Hvad er jeg?" },
  { title: "SOP Mediegrafiker", lng: 10.40889, lat: 55.38128, question: "Hvilken farve får du, når du blander blå og gul?" },
];

export const radius = 50;

export function distance(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}
