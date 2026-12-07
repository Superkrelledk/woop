import { teams } from "@/lib/secrets";

export async function POST(request: Request) {
  const { code } = await request.json();
  const team = teams[String(code).trim().toUpperCase()];
  if (team === undefined) return Response.json({ error: "Ukendt kode" }, { status: 404 });
  return Response.json({ team });
}
