// Rendering: the drowned-court table, both hands, readable cards, intent
// banner, life and shield totals, chain meter, and the title/win/loss screens.
import { SUITS, FOES } from "./cards.js";
import { chainBonus, strikeDamage } from "./state.js";
import { intentText } from "./ai.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardFace(card, opts = {}) {
  const suit = SUITS[card.suit];
  const playable = opts.playable;
  const chain = opts.chainBonus > 0;
  const shownPower = opts.shownPower ?? card.power;
  return `
  <button class="card suit-${card.suit} ${playable ? "playable" : "dim"} ${chain ? "chained" : ""}"
      data-hand="${opts.index ?? ""}" style="--suit:${suit.color};--deep:${suit.deep};--tilt:${opts.tilt ?? 0}deg"
      ${playable ? "" : "disabled"} aria-label="${esc(card.name)}, cost ${card.cost}, ${esc(card.text)}">
    <span class="card-top"><span class="cost">${card.cost}</span><span class="glyph">${suit.glyph}</span></span>
    <span class="card-art">${suit.glyph}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-suit">${suit.name} · ${card.kind}</span>
    <span class="card-text">${esc(card.text)}</span>
    <span class="card-power">${shownPower}${chain ? `<em>+${opts.chainBonus} chain</em>` : ""}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ""}
  </button>`;
}

function cardBack(tilt) {
  return `<div class="card back" style="--tilt:${tilt}deg"><span class="back-glyph">≋</span><span class="back-name">DROWNED<br>COURT</span></div>`;
}

function hpBar(hp, max, cls) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${Math.max(0, hp)} / ${max} LIFE</span></div>`;
}

function portrait(name, suit, cls) {
  const s = SUITS[suit];
  return `<div class="portrait ${cls}" style="--suit:${s.color};--deep:${s.deep}">
    <span class="portrait-glyph">${s.glyph}</span><span class="portrait-name">${esc(name)}</span></div>`;
}

export function renderTitle(run) {
  return `
  <section class="screen title-screen">
    <div class="title-suits">${Object.values(SUITS).map((s) => `<span style="color:${s.color}">${s.glyph}</span>`).join("")}</div>
    <h1>TIDEBINDER</h1>
    <p class="subtitle">Duel of the Drowned Court</p>
    <p class="lede">Three duels beneath the flood. Read your foe's intent, chain one suit
      into the next, and bind the tide before it binds you.</p>
    <div class="howto">
      <div><b>⚡ Energy</b><span>3 each turn. Cards cost 0–3.</span></div>
      <div><b>⛓ Chain</b><span>Same suit twice: +2 power per link.</span></div>
      <div><b>▲◆■● Suits</b><span>Ember▶Gale▶Root▶Tide: +3 damage.</span></div>
      <div><b>👁 Intent</b><span>The foe shows its next card. Counter it.</span></div>
    </div>
    <button class="big-btn" data-action="start">Begin the first duel</button>
    <p class="controls">Mouse: click a card · Keys 1–8: play card · Space: end turn · M: mute</p>
    <div class="ladder">${FOES.map((f, i) => `<span class="${i === run.foeIndex ? "next" : ""}">${i + 1}. ${esc(f.name)} · ${f.hp} life</span>`).join("<i>→</i>")}</div>
  </section>`;
}

export function renderDuel(run, fx = {}) {
  const d = run.duel;
  const foe = d.foe;
  const tilt = (i, n) => (i - (n - 1) / 2) * 3;
  const hand = d.hand.map((card, i) => cardFace(card, {
    index: i, key: i + 1, tilt: tilt(i, d.hand.length),
    playable: !d.busy && card.cost <= d.energy,
    chainBonus: chainBonus(d, card),
    shownPower: (card.kind === "strike" || card.kind === "drain")
      ? strikeDamage(d, card, foe.suit) : card.power + chainBonus(d, card),
  })).join("");
  const foeHand = d.foeHand.map((_, i) => cardBack(tilt(i, d.foeHand.length))).join("");
  const energyPips = Array.from({ length: Math.max(d.maxEnergy, d.energy) }, (_, i) =>
    `<span class="pip ${i < d.energy ? "on" : ""}"></span>`).join("");
  const chain = d.chainSuit
    ? `<span class="chain-meter" style="--suit:${SUITS[d.chainSuit].color}">${SUITS[d.chainSuit].glyph} CHAIN ×${d.chainCount} — next ${SUITS[d.chainSuit].name} card +${d.chainCount * 2}</span>`
    : `<span class="chain-meter idle">Play two of one suit to start a chain</span>`;
  return `
  <section class="screen duel-screen ${fx.shake ? "shake" : ""}">
    <header class="duel-head">
      <span class="brand">TIDEBINDER</span>
      <span class="duel-meta">Duel ${run.foeIndex + 1} of 3 · Turn ${d.turn} · Score ${run.score}</span>
      <button class="mini-btn" data-action="mute">${fx.muted ? "🔇 Sound off" : "🔊 Sound on"}</button>
    </header>
    <div class="foe-row">
      ${portrait(foe.name, foe.suit, "foe")}
      <div class="foe-info">
        <div class="foe-name">${esc(foe.name)} <small>${esc(foe.title)}</small></div>
        ${hpBar(d.foeHp, foe.hp, "foe-hp")}
        <div class="intent">👁 Intent: <b>${esc(foe.name.split(" ")[0])} ${esc(intentText(run))}</b>
          ${d.intent ? `<span class="intent-card" style="--suit:${SUITS[d.intent.suit].color}">${SUITS[d.intent.suit].glyph} ${esc(d.intent.name)}</span>` : ""}
          <span class="shield-tag">🛡 ${d.foeShield} shield</span></div>
      </div>
      <div class="foe-hand">${foeHand}</div>
    </div>
    <div class="table-mid">
      <div class="pile">🂠 Deck<br><b>${d.drawPile.length}</b></div>
      <div class="played-zone">
        ${d.foeLastPlayed ? `<div class="played foe-played">${cardFace(d.foeLastPlayed, {})}</div>` : ""}
        ${fx.banner ? `<div class="banner">${esc(fx.banner)}</div>` : `<div class="versus">⚔</div>`}
        ${d.lastPlayed ? `<div class="played my-played">${cardFace(d.lastPlayed, {})}</div>` : ""}
      </div>
      <div class="pile">♻ Discard<br><b>${d.discard.length}</b></div>
    </div>
    <div class="player-row">
      ${portrait("You, the Tidebinder", "tide", "me")}
      <div class="player-info">
        ${hpBar(run.playerHp, run.playerMaxHp, "my-hp")}
        <div class="player-tags"><span class="shield-tag">🛡 ${d.playerShield} shield</span>${chain}</div>
      </div>
      <div class="energy-box"><span class="energy-label">ENERGY</span><div class="pips">${energyPips}</div></div>
      <button class="end-btn" data-action="end" ${d.busy ? "disabled" : ""}>End turn ⏎</button>
    </div>
    <div class="hand">${hand || `<p class="empty-hand">No cards — end your turn.</p>`}</div>
    <footer class="log">${run.log.slice(-2).map((l) => `<span>${esc(l)}</span>`).join("")}</footer>
  </section>`;
}

export function renderReward(run) {
  return `
  <section class="screen reward-screen">
    <h2 class="win-title">DUEL WON</h2>
    <p class="subtitle">${esc(run.duel.foe.name)} yields. The court offers a card for your deck.</p>
    <p class="lede">Life ${Math.max(0, run.playerHp)} / ${run.playerMaxHp} · Score ${run.score} · Choose one:</p>
    <div class="reward-row">${run.rewardChoices.map((card, i) =>
      cardFace(card, { index: i, playable: true, key: i + 1 })).join("")}</div>
    <p class="controls">Click a card, or press 1–3. It joins your deck for the next duel.</p>
  </section>`;
}

export function renderEnd(run, won) {
  return `
  <section class="screen end-screen ${won ? "won" : "lost"}">
    <div class="title-suits">${Object.values(SUITS).map((s) => `<span style="color:${s.color}">${s.glyph}</span>`).join("")}</div>
    <h2 class="end-title">${won ? "THE TIDE IS BOUND" : "THE TIDE TAKES YOU"}</h2>
    <p class="subtitle">${won
      ? "Captain Vex kneels. The Drowned Court is yours, Tidebinder."
      : `${esc(run.duel?.foe.name ?? "The court")} wins this duel. The flood keeps its crown — for now.`}</p>
    <div class="end-stats">
      <div><b>${run.duelsWon} / 3</b><span>duels won</span></div>
      <div><b>${run.score}</b><span>final score</span></div>
      <div><b>${Math.max(0, run.playerHp)}</b><span>life left</span></div>
    </div>
    <button class="big-btn" data-action="restart">${won ? "Duel again" : "Rise and retry"}</button>
    <p class="controls">Press Enter to play again</p>
  </section>`;
}
