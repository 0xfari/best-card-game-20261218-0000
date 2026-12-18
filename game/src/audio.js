// Synthesised sound: card slides, strikes, shields and the win flourish are
// all WebAudio oscillators — no audio files, nothing to download.
let ctx = null;
let muted = false;

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    const a = ac();
    const t = a.currentTime + delay;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the duel */ }
}

export function sfx(name) {
  if (name === "deal") tone(520, 0.09, "triangle", 0.05, 760);
  else if (name === "play") { tone(340, 0.1, "triangle", 0.09, 520); }
  else if (name === "strike") { tone(180, 0.16, "sawtooth", 0.1, 70); tone(920, 0.07, "square", 0.04, 420); }
  else if (name === "guard") tone(240, 0.18, "sine", 0.1, 360);
  else if (name === "mend") { tone(523, 0.14, "sine", 0.08); tone(784, 0.18, "sine", 0.08, null, 0.09); }
  else if (name === "chain") tone(660, 0.1, "triangle", 0.09, 990);
  else if (name === "hurt") tone(140, 0.2, "sawtooth", 0.09, 80);
  else if (name === "win") [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.24, "triangle", 0.11, null, i * 0.13));
  else if (name === "lose") [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, "sine", 0.1, null, i * 0.16));
  else if (name === "click") tone(700, 0.05, "triangle", 0.05);
}
