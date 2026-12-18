// The foe's brain: it telegraphs one intent card, then plays a readable hand.
// A player who watches the intent can guard the strike, race the mend, or
// break the foe's chain by finishing the duel a turn early.
import { dealDamage, drawFoeCards } from "./state.js";
import { suitAdvantage } from "./cards.js";

export function chooseIntent(run) {
  const d = run.duel;
  // Prefer the strongest affordable strike; mend when hurt; guard otherwise.
  const sorted = [...d.foeHand].sort((a, b) => b.power - a.power);
  const hurt = d.foeHp <= d.foe.hp * 0.45;
  let pick = null;
  if (hurt) pick = sorted.find((c) => c.kind === "mend" || c.kind === "drain");
  if (!pick) pick = sorted.find((c) => c.kind === "strike" || c.kind === "drain");
  if (!pick) pick = sorted[0] ?? null;
  d.intent = pick;
  return pick;
}

export function intentText(run) {
  const d = run.duel;
  if (!d.intent) return "watching you…";
  const c = d.intent;
  if (c.kind === "strike" || c.kind === "drain") {
    const bonus = suitAdvantage(c.suit, "tide") ? 3 : 0;
    return `will strike for ${c.power + bonus}`;
  }
  if (c.kind === "guard") return `will raise ${c.power} shield`;
  if (c.kind === "mend") return `will mend ${c.power} life`;
  return "is gathering strength";
}

// Play the foe's whole turn: the intent card first, then fillers while its
// energy lasts. Returns the list of events for animation and narration.
export function playFoeTurn(run, rng = Math.random) {
  const d = run.duel;
  const events = [];
  let energy = 3 + Math.min(1, Math.floor(d.turn / 6));
  d.foeShield = Math.floor(d.foeShield / 2);
  const order = [];
  if (d.intent && d.foeHand.includes(d.intent)) order.push(d.intent);
  for (const c of [...d.foeHand].sort((a, b) => b.power - a.power)) {
    if (!order.includes(c)) order.push(c);
  }
  let chainSuit = null, chainCount = 0;
  for (const card of order) {
    if (card.cost > energy || run.playerHp <= 0) continue;
    energy -= card.cost;
    d.foeHand.splice(d.foeHand.indexOf(card), 1);
    d.foeDiscard.push(card);
    d.foeLastPlayed = card;
    const chained = chainSuit === card.suit;
    const bonus = chained ? chainCount * 2 : 0;
    const ev = { card, chained, damage: 0, shieldGain: 0, mend: 0 };
    if (card.kind === "strike" || card.kind === "drain") {
      ev.damage = card.power + bonus + (suitAdvantage(card.suit, "tide") ? 3 : 0);
      const me = { hp: run.playerHp, shield: d.playerShield };
      const hit = dealDamage(me, ev.damage);
      ev.hpLoss = hit.hpLoss;
      run.playerHp = me.hp; d.playerShield = me.shield;
      if (card.kind === "drain") {
        ev.mend = Math.floor(hit.hpLoss / 2);
        d.foeHp = Math.min(d.foe.hp, d.foeHp + ev.mend);
      }
    } else if (card.kind === "guard") {
      ev.shieldGain = card.power + bonus;
      d.foeShield += ev.shieldGain;
    } else if (card.kind === "mend") {
      ev.mend = card.power + bonus;
      d.foeHp = Math.min(d.foe.hp, d.foeHp + ev.mend);
    } else if (card.kind === "draw") {
      drawFoeCards(run, card.power, rng);
    } else if (card.kind === "energy") {
      energy += card.power;
    }
    chainCount = chained ? chainCount + 1 : 1;
    chainSuit = card.suit;
    events.push(ev);
  }
  d.foeDiscard.push(...d.foeHand);
  d.foeHand = [];
  drawFoeCards(run, 4, rng);
  chooseIntent(run);
  return events;
}
