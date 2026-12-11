// =====================================================================
// HEMMELIGHEDER: holdkoder, svar, hints og kodebrikker
// Denne fil bruges KUN af serveren (app/api/...). Linjen herunder sørger for,
// at Next.js giver en fejl, hvis nogen kommer til at bruge filen i browseren.
// Så kan eleverne ikke finde svarene ved at kigge i sidens kode.
// =====================================================================
import "server-only";

// Holdkoder → hold-nummer (plads i "teams" i lib/posts.ts, hvor 0 = Hold 1).
// Skriv koderne uden æ, ø og å, så de er nemme at taste på en telefon.
export const teamCodes: Record<string, number> = { ROD: 0, BLA: 1, GRON: 2, GUL: 3, LILLA: 4 };

// Én linje pr. post – i SAMME rækkefølge som "posts" i lib/posts.ts.
// - answers: alle svar der godkendes (store/små bogstaver og ekstra mellemrum er ligegyldige)
// - hint:    vises til det hold, der skal gå HEN til denne post som det næste
// - piece:   kodebrikken holdet får, når de svarer rigtigt her
export const secrets = [
  { answers: ["stol", "en stol"], hint: "Gå derhen, hvor der dufter af mad.", piece: "4" }, // Kantinen
  { answers: ["tastatur", "et tastatur", "keyboard"], hint: "Find stedet med servere og netværkskabler.", piece: "7" }, // SOP IT
  { answers: ["fodspor", "skridt"], hint: "Gå til hovedforløbets bygning.", piece: "1" }, // Hovedforløb
  { answers: ["grøn", "groen", "gron"], hint: "Find dem, der laver plakater og grafik.", piece: "9" }, // SOP Mediegrafiker
];

// Slutkoden til finalen = alle brikker sat sammen i post-rækkefølge (her "4719").
// Den er den samme for alle hold, uanset hvilken rute de har gået.
export const finaleCode = secrets.map((s) => s.piece).join("");
