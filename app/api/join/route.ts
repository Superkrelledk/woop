// =====================================================================
// API: /api/join  –  "Log ind" med en holdkode
// Kaldes fra app/page.tsx, når holdet trykker "Start".
// Ind:  { code: "ROD" }
// Ud:   { team: 0 }                  hvis koden findes
//       { error: "Ukendt holdkode" } hvis ikke
// =====================================================================
import { teamCodes } from "@/lib/secrets";

export async function POST(request: Request) {
  const { code } = await request.json();

  // Fjern mellemrum og lav til store bogstaver, så "  rod " også virker
  const team = teamCodes[String(code).trim().toUpperCase()];

  if (team === undefined) return Response.json({ error: "Ukendt holdkode" }, { status: 404 });
  return Response.json({ team });
}
