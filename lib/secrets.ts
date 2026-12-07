import "server-only";

export const teams: Record<string, number> = { ROD: 0, BLA: 1, GRON: 2, GUL: 3 };

export const secrets = [
  { answers: ["stol", "en stol"], hint: "Gå derhen, hvor der dufter af mad.", piece: "4" },
  { answers: ["tastatur", "et tastatur", "keyboard"], hint: "Find stedet med servere og netværkskabler.", piece: "7" },
  { answers: ["fodspor", "skridt"], hint: "Gå til hovedforløbets bygning.", piece: "1" },
  { answers: ["grøn", "groen", "gron"], hint: "Find dem, der laver plakater og grafik.", piece: "9" },
];

export const finaleCode = secrets.map((s) => s.piece).join("");
