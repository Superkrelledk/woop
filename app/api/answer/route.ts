// =====================================================================
// API: /api/answer  –  Tjek et svar ved en post
// Kaldes fra app/page.tsx, når holdet trykker "Svar".
// Ind:  { team, step, answer, lat, lng }
//       team = hold-nummer, step = hvor langt holdet er på ruten (0 = første post),
//       lat/lng = holdets position lige nu
// Ud:   { ok: true, index, piece, hint }  ved rigtigt svar
//       { ok: false, message }            ved forkert svar eller for langt væk
// Svarene tjekkes her på serveren, så de aldrig sendes til elevernes telefon.
// OBS: Positionen kommer fra telefonen, så en snu elev kan i princippet snyde med den.
// =====================================================================
import { distance, posts, radius, teams } from "@/lib/posts";
import { secrets } from "@/lib/secrets";

// Gør tekst ens, så "  En  STOL " og "en stol" tæller som det samme svar
function normalize(text: string) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

// Er svaret et af de godkendte svar?
function isCorrect(given: string, accepted: string[]) {
  return accepted.some((answer) => normalize(answer) === normalize(given));
}

export async function POST(request: Request) {
  const { team, step, answer, lat, lng } = await request.json();

  // 1. Findes holdet, og er trinnet gyldigt?
  const route = teams[team]?.route;
  if (!route || step < 0 || step >= route.length) {
    return Response.json({ ok: false, message: "Ugyldigt hold eller trin." }, { status: 400 });
  }

  // 2. Står holdet tæt nok på posten?
  const index = route[step]; // hvilken post (nr. i posts) holdet er ved nu
  if (typeof lat !== "number" || typeof lng !== "number") {
    // Uden position kan afstanden ikke regnes ud, så svaret afvises
    return Response.json({ ok: false, message: "Mangler jeres position." }, { status: 400 });
  }
  const meters = distance({ lat, lng }, posts[index]);
  if (meters > radius) {
    return Response.json({ ok: false, message: `I står ${Math.round(meters)} m fra posten. Gå tættere på.` });
  }

  // 3. Er svaret rigtigt?
  if (!isCorrect(String(answer), secrets[index].answers)) {
    return Response.json({ ok: false, message: "Forkert svar. Prøv igen." });
  }

  // 4. Rigtigt! Send kodebrikken og hintet til næste post (eller besked om finalen)
  const last = step + 1 >= route.length;
  return Response.json({
    ok: true,
    index,
    piece: secrets[index].piece,
    hint: last ? "Alle brikker er fundet. Saml koden og lås finalen op!" : secrets[route[step + 1]].hint,
  });
}
