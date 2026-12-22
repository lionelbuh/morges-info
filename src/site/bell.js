/**
 * The shop bell of the Grand-Rue walk: a small brass bell that rings when a door opens, made in the browser
 * (Web Audio: no sound file, no outside service). The visitor can silence it; that choice is kept on
 * their device. It only ever rings after a touch or a click, as browsers require.
 */
const KEY = 'th-sound';
let ctx = null;

export function soundOn() {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}

export function setSound(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* kept for this visit only */ }
}

/** the bell over a shop door: two bright strikes that ring on, slightly out of tune with each other */
export function ringBell() {
  if (!soundOn()) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    ctx = ctx || new Ctx();
    if (ctx.state === 'suspended') ctx.resume();
    const out = ctx.createGain();
    out.gain.value = 0.16;
    out.connect(ctx.destination);
    const now = ctx.currentTime;
    [0, 0.17].forEach((at, k) => {
      // a bell's partials: its fundamental and its brighter, faster-fading overtones
      [[1, 1, 1.4], [2.76, 0.42, 0.7], [5.4, 0.2, 0.35], [1.003, 0.6, 1.2]].forEach(([ratio, level, decay]) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = (k ? 1568 : 1760) * ratio;
        gain.gain.setValueAtTime(0, now + at);
        gain.gain.linearRampToValueAtTime(level * (k ? 0.75 : 1), now + at + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + at + decay);
        osc.connect(gain).connect(out);
        osc.start(now + at);
        osc.stop(now + at + decay + 0.05);
      });
    });
  } catch { /* no sound: the walk goes on */ }
}
