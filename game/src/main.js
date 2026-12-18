// Tidebinder entry point: input (mouse + keyboard), turn flow with animated
// beats between the player's cards and the foe's answer, and screen routing.
import { newRun, startDuel, playCard, endPlayerTurn, startPlayerTurn, duelOutcome, makeCard } from "./state.js";
import { chooseIntent, playFoeTurn } from "./ai.js";
import { REWARD_POOL } from "./cards.js";
import { renderTitle, renderDuel, renderReward, renderEnd } from "./render.js";
import { sfx, toggleMute, isMuted } from "./audio.js";
import { shotRun } from "./shots.js";

const stage = document.getElementById("stage");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);
let run = params.has("shot") ? shotRun(params.get("shot")) : newRun();
let fx = {};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function draw() {
  fx.muted = isMuted();
  if (run.screen === "title") stage.innerHTML = renderTitle(run);
  else if (run.screen === "duel") stage.innerHTML = renderDuel(run, fx);
  else if (run.screen === "reward") stage.innerHTML = renderReward(run);
  else stage.innerHTML = renderEnd(run, run.screen === "won");
  status.textContent = run.log[run.log.length - 1] ?? "";
}

function narrate(ev, who) {
  const bits = [];
  if (ev.damage) bits.push(`strikes for ${ev.damage}${ev.hpLoss !== undefined && ev.hpLoss < ev.damage ? ` (${ev.hpLoss} through shield)` : ""}`);
  if (ev.shieldGain) bits.push(`gains ${ev.shieldGain} shield`);
  if (ev.mend) bits.push(`mends ${ev.mend}`);
  if (ev.drew) bits.push(`draws ${ev.drew}`);
  run.log.push(`${who} plays ${ev.card.name}${ev.chained ? " (chained!)" : ""} — ${bits.join(", ") || "the tide shifts"}.`);
}

async function afterDuelCheck() {
  const outcome = duelOutcome(run);
  if (!outcome) return false;
  run.duel.busy = true;
  draw();
  await sleep(750);
  if (outcome === "lost") {
    run.screen = "lost";
    sfx("lose");
  } else {
    run.duelsWon += 1;
    run.score += 500 + Math.max(0, run.playerHp) * 10;
    sfx("win");
    if (run.foeIndex >= 2) {
      run.screen = "won";
    } else {
      const pool = [...REWARD_POOL].sort(() => Math.random() - 0.5).slice(0, 3);
      run.rewardChoices = pool.map(makeCard);
      run.screen = "reward";
      run.playerHp = Math.min(run.playerMaxHp, run.playerHp + 12);
    }
  }
  fx = {};
  draw();
  return true;
}

async function onPlayCard(index) {
  if (run.screen !== "duel" || run.duel.busy) return;
  const ev = playCard(run, index);
  if (!ev) return;
  sfx(ev.chained ? "chain" : ev.damage ? "strike" : ev.shieldGain ? "guard" : ev.mend ? "mend" : "play");
  narrate(ev, "You");
  fx = { banner: ev.damage ? `-${ev.damage}` : ev.shieldGain ? `🛡 +${ev.shieldGain}` : "" };
  draw();
  if (await afterDuelCheck()) return;
  await sleep(260);
  fx = {};
  draw();
}

async function onEndTurn() {
  if (run.screen !== "duel" || run.duel.busy) return;
  const d = run.duel;
  d.busy = true;
  endPlayerTurn(run);
  run.log.push(`${d.foe.name} answers…`);
  draw();
  await sleep(620);
  const events = playFoeTurn(run);
  for (const ev of events) {
    narrate(ev, d.foe.name.split(" ")[0]);
    sfx(ev.damage ? "hurt" : ev.shieldGain ? "guard" : "play");
    fx = { banner: ev.damage ? `-${ev.damage}` : "", shake: ev.damage > 0 };
    draw();
    await sleep(680);
    if (await afterDuelCheck()) return;
  }
  if (!events.length) run.log.push(`${d.foe.name} holds back, watching.`);
  startPlayerTurn(run);
  d.busy = false;
  fx = {};
  sfx("deal");
  draw();
}

function beginDuel() {
  startDuel(run);
  chooseIntent(run);
  fx = {};
  sfx("deal");
  draw();
}

stage.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action], [data-hand]");
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === "start" || action === "restart") { run = newRun(); beginDuel(); return; }
  if (action === "end") { onEndTurn(); return; }
  if (action === "mute") { toggleMute(); draw(); return; }
  if (btn.dataset.hand !== undefined && btn.dataset.hand !== "") {
    const i = Number(btn.dataset.hand);
    if (run.screen === "reward") {
      run.deckIds.push(run.rewardChoices[i].id);
      run.foeIndex += 1;
      sfx("click");
      beginDuel();
    } else onPlayCard(i);
  }
});

window.addEventListener("keydown", (e) => {
  if (e.key === "m" || e.key === "M") { toggleMute(); draw(); return; }
  if (run.screen === "title" && (e.key === "Enter" || e.key === " ")) { run = newRun(); beginDuel(); return; }
  if ((run.screen === "won" || run.screen === "lost") && e.key === "Enter") { run = newRun(); beginDuel(); return; }
  if (e.key >= "1" && e.key <= "8") {
    const i = Number(e.key) - 1;
    if (run.screen === "reward" && run.rewardChoices[i]) {
      run.deckIds.push(run.rewardChoices[i].id);
      run.foeIndex += 1;
      beginDuel();
    } else onPlayCard(i);
  }
  if ((e.key === " " || e.key === "Enter") && run.screen === "duel") { e.preventDefault(); onEndTurn(); }
});

draw();
