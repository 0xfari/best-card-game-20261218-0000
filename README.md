# ▲◆■● Tidebinder — Duel of the Drowned Court

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/0xfari/best-card-game-20261218-0000/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/0xfari/best-card-game-20261218-0000/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

Entry for the [make.fun](https://make.fun) competition
[best-card-game-20261218-0000](https://make.fun/c/best-card-game-20261218-0000).

A complete card-duel game in plain static files — no build step, no image or
audio files; every sound is synthesised with WebAudio. Three duels beneath the
flood: Mira the Ferryman, Bram Thornmantle, and Captain Vex, Sovereign of the
Drowned Court. Win a duel and draft one of three reward cards into your deck.

## How it plays

- **Energy:** 3 each turn; cards cost 0–3. Strike, guard, mend, draw, drain.
- **Chain:** play two cards of one suit in a row and each further link adds
  +2 power. The chain meter shows the bonus before you commit.
- **Suits by colour and shape:** Ember ▲ beats Gale ◆ beats Root ■ beats
  Tide ● beats Ember, for +3 damage.
- **Intent:** the foe telegraphs its next card — guard the strike, race the
  mend, or break its chain by finishing early.
- Mouse clicks a card; keys 1–8 play, Space ends the turn, M mutes.

## Structure

`game/src/cards.js` (suits, cards, foes), `state.js` (duel rules, chain,
shield), `ai.js` (intent + foe turns), `render.js` (table, hands, screens),
`audio.js` (synthesised sfx), `main.js` (input and turn flow), `shots.js`
(deterministic screenshot states). `main.ts` hands `game/` and `screenshots/`
to `/output` with the kit's `buildDossier`.

Run locally: `node serve.ts`, then open http://localhost:8080.
