// Deterministic demo states for screenshots: ?shot=title|table|win|loss
// stages a real mid-duel position through the same rules the player uses.
import { newRun, startDuel, makeCard } from "./state.js";
import { chooseIntent } from "./ai.js";

function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function shotRun(kind) {
  const run = newRun();
  const rng = seeded(20261218);
  if (kind === "title") return run;
  if (kind === "table") {
    run.foeIndex = 2;               // Captain Vex, the final duel
    run.playerHp = 27;
    run.score = 1840;
    run.duelsWon = 2;
    startDuel(run, rng);
    const d = run.duel;
    d.turn = 6;
    d.foeHp = 31;
    d.foeShield = 6;
    d.playerShield = 9;
    d.energy = 2;
    d.hand = ["cinder", "spark", "oak", "undertow", "surge"].map(makeCard);
    d.chainSuit = "ember";
    d.chainCount = 2;
    d.lastPlayed = makeCard("spark");
    d.foeLastPlayed = makeCard("cyclone");
    d.foeHand = ["pyre", "zephyr", "storm", "cinder"].map(makeCard);
    chooseIntent(run);
    run.log = ["You chained Ember ×2 — Spark Jab struck for 10.",
               "Captain Vex telegraphs Pyre Oath. Guard, or finish him first."];
    return run;
  }
  if (kind === "win") {
    run.foeIndex = 2;
    run.duelsWon = 3;
    run.playerHp = 18;
    run.score = 3260;
    startDuel(run, rng);
    run.duel.foeHp = 0;
    run.screen = "won";
    return run;
  }
  // loss
  run.foeIndex = 1;
  run.duelsWon = 1;
  run.playerHp = 0;
  run.score = 1170;
  startDuel(run, rng);
  run.screen = "lost";
  return run;
}
