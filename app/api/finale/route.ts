// =====================================================================
// API: /api/finale  –  Tjek slutkoden
// Kaldes fra app/page.tsx, når holdet trykker "Lås op".
// Ind:  { code: "4719" }
// Ud:   { ok: true } hvis koden er rigtig, ellers { ok: false }
// Mellemrum tæller ikke, så "4 7 1 9" virker også.
// Den rigtige kode står i lib/secrets.ts (finaleCode).
// =====================================================================
import { finaleCode } from "@/lib/secrets";

export async function POST(request: Request) {
  const { code } = await request.json();
  return Response.json({ ok: String(code).replace(/\s+/g, "") === finaleCode });
}
