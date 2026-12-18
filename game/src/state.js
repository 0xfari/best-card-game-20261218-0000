// Duel state and rules: energy, the suit chain, shield, and the ladder of foes.
import { CARDS, STARTER_DECK, FOES, suitAdvantage } from "./cards.js";

let uid = 1;
export function makeCard(id) { return { uid: uid++, id, ...CARDS[id] }; }

export function shuffled(ids, rng = Math.random) {
  const deck = ids.map(makeCard);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function newRun() {
  return {
    screen: "title", foeIndex: 0, deckIds: [...STARTER_DECK],
    playerHp: 40, playerMaxHp: 40, score: 0, duelsWon: 0,
    duel: null, rewardChoices: [], log: [],
  };
}

export function startDuel(run, rng = Math.random) {
  const foe = FOES[run.foeIndex];
  run.duel = {
    foe, foeHp: foe.hp, foeShield: 0,
    playerShield: 0, energy: 3, maxEnergy: 3, turn: 1,
    drawPile: shuffled(run.deckIds, rng), hand: [], discard: [],
    foeDraw: shuffled(foe.deck, rng), foeHand: [], foeDiscard: [],
    chainSuit: null, chainCount: 0, intent: null, busy: false,
    lastPlayed: null, foeLastPlayed: null,
  };
  drawCards(run, 5, rng);
  drawFoeCards(run, 4, rng);
  run.screen = "duel";
  run.log = [`${foe.name} — ${foe.title}.`, foe.taunt];
  return run.duel;
}

export function drawCards(run, n, rng = Math.random) {
  const d = run.duel;
  for (let i = 0; i < n; i++) {
    if (!d.drawPile.length) {
      d.drawPile = shuffled(d.discard.map((c) => c.id), rng);
      d.discard = [];
    }
    if (d.drawPile.length && d.hand.length < 8) d.hand.push(d.drawPile.pop());
  }
}

export function drawFoeCards(run, n, rng = Math.random) {
  const d = run.duel;
  for (let i = 0; i < n; i++) {
    if (!d.foeDraw.length) {
      d.foeDraw = shuffled(d.foeDiscard.map((c) => c.id), rng);
      d.foeDiscard = [];
    }
    if (d.foeDraw.length) d.foeHand.push(d.foeDraw.pop());
  }
}

// Chain rule: playing a card whose suit matches the previous card played this
// turn extends the chain; every chain link adds +2 to strikes and guards.
export function chainBonus(d, card) {
  return d.chainSuit === card.suit ? d.chainCount * 2 : 0;
}

export function strikeDamage(d, card, defenderSuit) {
  let dmg = card.power + chainBonus(d, card);
  if (suitAdvantage(card.suit, defenderSuit)) dmg += 3;
  return dmg;
}

export function dealDamage(target, amount) {
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  target.hp -= amount - absorbed;
  return { absorbed, hpLoss: amount - absorbed };
}

// Resolve one player card. Returns an event describing what happened so the
// renderer can animate it and the log can narrate it.
export function playCard(run, handIndex, rng = Math.random) {
  const d = run.duel;
  const card = d.hand[handIndex];
  if (!card || d.busy || card.cost > d.energy) return null;
  const chained = d.chainSuit === card.suit;
  d.energy -= card.cost;
  d.hand.splice(handIndex, 1);
  d.discard.push(card);
  d.lastPlayed = card;
  const foeTarget = { hp: d.foeHp, shield: d.foeShield };
  const meTarget = { hp: run.playerHp, shield: d.playerShield };
  const ev = { card, chained, damage: 0, shieldGain: 0, mend: 0, drew: 0 };

  if (card.kind === "strike" || card.kind === "drain") {
    ev.damage = strikeDamage(d, card, d.foe.suit);
    const hit = dealDamage(foeTarget, ev.damage);
    ev.hpLoss = hit.hpLoss;
    if (card.id === "pyre") meTarget.shield = Math.max(0, meTarget.shield - 2);
    if (card.id === "quake") meTarget.shield += 5;
    if (card.id === "deluge") meTarget.hp = Math.min(run.playerMaxHp, meTarget.hp + 4);
    if (card.id === "cyclone") d.energy += 1;
    if (card.id === "storm") { drawCards(run, 1, rng); ev.drew = 1; }
    if (card.id === "gust" && chained) { drawCards(run, 1, rng); ev.drew = 1; }
    if (card.kind === "drain") {
      ev.mend = Math.floor(hit.hpLoss / 2);
      meTarget.hp = Math.min(run.playerMaxHp, meTarget.hp + ev.mend);
    }
  } else if (card.kind === "guard") {
    ev.shieldGain = card.power + chainBonus(d, card);
    meTarget.shield += ev.shieldGain;
    if (card.id === "thorn") {
      ev.damage = 3;
      dealDamage(foeTarget, 3);
    }
  } else if (card.kind === "mend") {
    ev.mend = card.power + chainBonus(d, card);
    meTarget.hp = Math.min(run.playerMaxHp, meTarget.hp + ev.mend);
  } else if (card.kind === "draw") {
    drawCards(run, card.power, rng);
    ev.drew = card.power;
  } else if (card.kind === "energy") {
    d.energy += card.power;
    if (chained) { drawCards(run, 1, rng); ev.drew = 1; }
  }

  d.foeHp = foeTarget.hp; d.foeShield = foeTarget.shield;
  run.playerHp = meTarget.hp; d.playerShield = meTarget.shield;
  d.chainCount = chained ? d.chainCount + 1 : 1;
  d.chainSuit = card.suit;
  run.score += ev.damage * 10 + (chained ? 25 : 0);
  return ev;
}

export function endPlayerTurn(run) {
  const d = run.duel;
  d.discard.push(...d.hand);
  d.hand = [];
  d.chainSuit = null;
  d.chainCount = 0;
}

export function startPlayerTurn(run, rng = Math.random) {
  const d = run.duel;
  d.turn += 1;
  d.energy = d.maxEnergy;
  d.playerShield = Math.floor(d.playerShield / 2);
  drawCards(run, 5, rng);
}

export function duelOutcome(run) {
  if (run.duel.foeHp <= 0) return "won";
  if (run.playerHp <= 0) return "lost";
  return null;
}
