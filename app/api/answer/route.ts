import { distance, posts, radius } from "@/lib/posts";
import { secrets } from "@/lib/secrets";

function isCorrect(given: string, accepted: string[]) {
  // TODO(human)
  return false;
}

export async function POST(request: Request) {
  const { team, step, answer, lat, lng } = await request.json();
  const index = (team + step) % posts.length;
  const post = posts[index];

  if (distance({ lat, lng }, post) > radius) {
    return Response.json({ ok: false, message: "I står ikke ved posten endnu. Gå tættere på." });
  }
  if (!isCorrect(String(answer), secrets[index].answers)) {
    return Response.json({ ok: false, message: "Forkert svar. Prøv igen." });
  }

  const last = step + 1 >= posts.length;
  const next = (team + step + 1) % posts.length;
  return Response.json({
    ok: true,
    index,
    piece: secrets[index].piece,
    hint: last ? "Alle brikker er fundet. Saml koden og lås finalen op!" : secrets[next].hint,
  });
}
