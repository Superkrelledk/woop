import { finaleCode } from "@/lib/secrets";

export async function POST(request: Request) {
  const { code } = await request.json();
  return Response.json({ ok: String(code).trim() === finaleCode });
}
