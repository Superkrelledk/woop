// =====================================================================
// FORSIDEN – hele spillet
// Det her er den eneste side i appen (http://localhost:3000).
// OBS: Alt nulstilles, hvis siden genindlæses – der er ingen database endnu.
// Flow:  1. Login med holdkode  →  2. Svar ved hver post på ruten  →  3. Skriv slutkoden
// Kortet ligger i components/PostMap.tsx, data i lib/posts.ts,
// og svarene tjekkes på serveren i app/api/ (join, answer, finale).
// =====================================================================
"use client"; // Kører i browseren, fordi siden bruger GPS, knapper og stopur

// Hent det, siden skal bruge, fra andre filer.
// "@/" betyder projektets rodmappe, så "@/lib/posts" er filen lib/posts.ts.
import { useEffect, useState } from "react"; // React-funktioner til at huske ting (tilstand) og køre kode på bestemte tidspunkter
import PostMap, { type Position } from "@/components/PostMap"; // kortet
import { distance, posts, radius, teams } from "@/lib/posts"; // poster, hold og afstandsberegning

// Fælles udseende (Tailwind-klasser), så de samme stile ikke skal skrives mange gange
const chip = "rounded-lg px-3 py-2 text-sm font-semibold shadow"; // små knapper
const box = "absolute left-4 right-4 mx-auto max-w-md rounded-xl bg-white text-zinc-900 shadow-lg"; // hvide bokse oven på kortet
const field = "w-full rounded-lg border border-zinc-300 p-2"; // tekstfelter
const button = "mt-2 w-full rounded-lg bg-sky-500 p-2 font-semibold text-white"; // store blå knapper

// Sender data til en af vores API-ruter (fx "/api/join") og returnerer svaret
// "async" betyder, at funktionen skal vente på svar fra serveren (det gør "await")
async function send(url: string, body: object) {
  const res = await fetch(url, {
    method: "POST", // POST = vi sender data til serveren
    headers: { "Content-Type": "application/json" }, // fortæl serveren, at vi sender JSON
    body: JSON.stringify(body), // lav JavaScript-objektet om til tekst
  });
  return res.json(); // lav serverens svar om til et JavaScript-objekt igen
}

// Laver millisekunder om til "mm:ss", fx 125000 → "02:05"
function formatTime(ms: number) {
  const s = Math.floor(ms / 1000); // antal hele sekunder
  // padStart(2, "0") sætter et 0 foran enkeltcifrede tal, så 5 bliver "05"
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

// Selve siden. "export default" gør, at Next.js kan finde og vise den.
export default function Home() {
  // ---- Tilstand (på engelsk "state"): alt det, siden skal huske. Når en af dem ændres, tegnes siden igen ----
  // Mønstret er altid: const [værdi, sætVærdi] = useState(startværdi)
  // Man ændrer værdien ved at kalde sætVærdi(nyVærdi), fx setStep(2).
  const [team, setTeam] = useState<number | null>(null); // holdets nummer (null = ikke logget ind)
  const [step, setStep] = useState(0); // hvor langt holdet er på ruten (0 = første post)
  const [pieces, setPieces] = useState<string[]>(posts.map(() => "_")); // fundne kodebrikker, "_" = mangler
  const [gps, setGps] = useState<Position | null>(null); // telefonens rigtige GPS-position
  const [testPost, setTestPost] = useState<number | null>(null); // TEST: lader som om man står ved denne post
  const [input, setInput] = useState(""); // det, der står i tekstfeltet lige nu
  const [message, setMessage] = useState(""); // besked til holdet (fejl, hint osv.)
  const [startedAt, setStartedAt] = useState(0); // tidspunkt holdet loggede ind
  const [now, setNow] = useState(0); // tidspunkt lige nu (opdateres hvert sekund af stopuret)
  const [won, setWon] = useState(false); // true når finalen er låst op

  // ---- Værdier der regnes ud fra tilstanden ----
  // De regnes forfra, hver gang siden tegnes, så de passer altid til den nyeste tilstand.
  // "a ? b : c" betyder: hvis a er sand, brug b, ellers brug c.
  const route = team === null ? [] : teams[team].route; // holdets rute, fx [0, 1, 3, 2]
  const postIndex = step < route.length ? route[step] : null; // nummeret på den post holdet skal til (null = alle klaret)
  const post = postIndex === null ? null : posts[postIndex]; // selve posten (navn, koordinater, spørgsmål)

  // Hvis en "Test: stå ved"-knap er trykket, bruges postens position i stedet for rigtig GPS
  const position = testPost !== null ? posts[testPost] : gps;
  const meters = post && position ? Math.round(distance(position, post)) : null; // afstand til posten

  // Kortet viser den post man tester ved, ellers holdets nuværende post
  // ("a ?? b" betyder: brug a, men hvis a er null, så brug b)
  const selected = testPost ?? postIndex;

  // Stopuret: tæl hvert sekund, fra holdet logger ind, til finalen er låst op
  // useEffect kører koden, når siden er tegnet, og igen hver gang team eller won ændrer sig.
  useEffect(() => {
    if (team === null || won) return; // ikke logget ind endnu, eller færdig: intet stopur
    const timer = setInterval(() => setNow(Date.now()), 1000); // opdatér "now" hvert 1000. millisekund
    return () => clearInterval(timer); // stop stopuret igen, når holdet er færdigt (eller før et nyt startes)
  }, [team, won]);

  // ---- Knapper ----

  // "Start": tjek holdkoden på serveren (app/api/join)
  async function join() {
    const data = await send("/api/join", { code: input });
    if (data.error) return setMessage(data.error); // forkert kode: vis fejlen og stop her
    setTeam(data.team); // rigtig kode: nu er holdet logget ind
    setStartedAt(Date.now()); // start stopuret
    setNow(Date.now());
    setInput(""); // tøm tekstfeltet
    setMessage(""); // fjern gamle beskeder
  }

  // "Svar": send svar og position til serveren (app/api/answer)
  async function answer() {
    if (!position) return setMessage("Venter på jeres position. Tillad lokation i browseren."); // ingen GPS endnu
    const data = await send("/api/answer", { team, step, answer: input, lat: position.lat, lng: position.lng });
    setMessage(data.ok ? data.hint : data.message); // vis hint ved rigtigt svar, ellers fejlbeskeden
    if (!data.ok) return; // forkert svar eller for langt væk: bliv på samme post
    // Læg den nye kodebrik på sin plads. Brikkerne står i post-rækkefølge, ikke i holdets rækkefølge.
    setPieces(pieces.map((p, i) => (i === data.index ? data.piece : p)));
    setStep(step + 1); // videre til næste post
    setTestPost(null); // slå test-positionen fra igen
    setInput(""); // tøm tekstfeltet
  }

  // "Lås op": tjek slutkoden på serveren (app/api/finale)
  async function finale() {
    const data = await send("/api/finale", { code: input });
    if (data.ok) {
      setWon(true);
      setNow(Date.now()); // stop stopuret på det præcise tidspunkt
    } else {
      setMessage("Forkert kode. Tjek jeres kodebrikker.");
    }
  }

  // ---- Det, der vises på skærmen ----
  // Koden herunder ligner HTML, men er JSX. Forskellene:
  // - "className" i stedet for "class"
  // - {...} betyder: indsæt JavaScript her, fx {post.title}
  // - "a && <p>...</p>" betyder: vis kun <p>, hvis a er sand
  // - <>...</> er en usynlig beholder, så man kan returnere flere elementer på én gang

  // Login-boksen (vises før holdet har skrevet en holdkode)
  function login() {
    return (
      <div className={`${box} top-1/3 p-4`}>
        <h1 className="mb-2 text-xl font-bold">Woop</h1>
        {/* Tekstfeltet: hver gang man taster, gemmes teksten i "input" */}
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Holdkode" className={field} />
        <button onClick={join} className={button}>Start</button>
        {/* Fejlbesked med rød tekst, fx "Ukendt holdkode" */}
        {message && <p className="mt-2 text-sm text-rose-600">{message}</p>}
      </div>
    );
  }

  // Boksen nederst. Viser én af tre ting, alt efter hvor langt holdet er:
  function progress() {
    // 3. Finalen er låst op
    if (won) {
      return (
        <>
          <p className="text-lg font-bold">Finalen er låst op!</p>
          <p className="text-sm text-zinc-500">
            {/* "team!" fortæller TypeScript, at team ikke kan være null her */}
            {teams[team!].name} klarede det på {formatTime(now - startedAt)}.
          </p>
        </>
      );
    }

    // 2. Alle poster er klaret – skriv slutkoden
    if (!post) {
      return (
        <>
          <h2 className="font-bold">Finale</h2>
          <p className="my-2">Skriv alle kodebrikkerne i rækkefølge.</p>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Slutkode" className={field} />
          <button onClick={finale} className={button}>Lås op</button>
        </>
      );
    }

    // 1. Holdet er i gang – vis posten, afstanden og spørgsmålet
    return (
      <>
        {/* Fx "Post 2 af 4 · 120 m væk". step starter på 0, derfor step + 1 */}
        <p className="text-sm text-zinc-500">
          Post {step + 1} af {route.length} ·{" "}
          {meters === null ? "Finder jeres position..." : meters <= radius ? "I er ved posten!" : `${meters} m væk`}
        </p>
        <h2 className="text-lg font-bold">{post.title}</h2>
        <p className="my-2">{post.question}</p>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Jeres svar" className={field} />
        <button onClick={answer} className={button}>Svar</button>
      </>
    );
  }

  // Hele siden: kortet bagerst og boksene ovenpå
  return (
    <div className="relative flex-1">
      {/* Kortet ligger bagerst og fylder hele skærmen.
          selected = hvilken post kortet skal vise, onPosition = gem GPS-positionen i "gps" */}
      <PostMap selected={selected} onPosition={setGps} />

      {/* Ikke logget ind: vis login. Logget ind: vis spillet */}
      {team === null ? (
        login()
      ) : (
        <>
          {/* Boksen øverst: holdnavn, stopur og kodebrikker */}
          <div className={`${box} top-4 p-3`}>
            {/* Kodebrikkerne vises som fx "4 _ 1 _", hvor "_" er en brik, holdet mangler */}
            <div className="flex justify-between font-semibold">
              <span>{teams[team].name}</span>
              <span className="font-mono">{formatTime(now - startedAt)}</span>
              <span className="font-mono tracking-widest">{pieces.join(" ")}</span>
            </div>

            {/* TEST: knapper der lader som om, man står ved en post. Fjern dem, før appen bruges rigtigt */}
            <p className="mb-1 mt-3 text-xs font-semibold uppercase text-zinc-500">Test: stå ved</p>
            <div className="flex flex-wrap gap-2">
              {/* posts.map laver én knap pr. post. "key" skal være unik, så React kan holde styr på knapperne */}
              {posts.map((p, i) => (
                <button
                  key={p.title}
                  onClick={() => setTestPost(testPost === i ? null : i)} // tryk igen for at slå fra
                  className={`${chip} ${testPost === i ? "bg-amber-400" : "bg-zinc-100"}`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          {/* Boksen nederst: post, spørgsmål, svar eller finale (se progress() ovenfor) */}
          <div className={`${box} bottom-6 p-4`}>
            {progress()}
            {/* Hint eller fejlbesked fra serveren. Skjules, når finalen er låst op */}
            {message && !won && <p className="mt-2 text-sm">{message}</p>}
          </div>
        </>
      )}
    </div>
  );
}
