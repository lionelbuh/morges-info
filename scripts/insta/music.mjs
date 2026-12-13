/**
 * Original music for the Instagram series, pure synthesis (no samples, no third-party recordings),
 * written as a 16-bit stereo WAV. Every track opens and closes on the Morges.info 5-note sound logo.
 *   modern  Morges aujourd'hui: electro-pop, 118 BPM, four-on-the-floor, side-chained chords, plucked arpeggio
 *   warm    Les commerces de Morges: bright piano in C major, soft pulse, 96 BPM
 */
import { writeFileSync } from 'node:fs';

const SR = 44100;
const midi = (n) => 440 * 2 ** ((n - 69) / 12);
const LOGO = [[0, 72], [0.22, 76], [0.44, 79], [0.9, 77], [1.12, 84]];

export function seriesMusic(mood, seconds, file) {
  const LEN = Math.round(seconds * SR);
  const L = new Float32Array(LEN), R = new Float32Array(LEN);
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
  const add = (i, v, pan = 0) => { if (i >= 0 && i < LEN) { L[i] += v * (1 - pan); R[i] += v * (1 + pan); } };
  const BPM = mood === 'modern' ? 118 : 96, B = 60 / BPM, BAR = 4 * B;

  const kick = (t0, vel = 0.9) => { const s = Math.round(t0 * SR); for (let i = 0; i < 0.35 * SR; i++) { const t = i / SR; add(s + i, Math.sin(2 * Math.PI * (45 + 110 * Math.exp(-t * 30)) * t) * Math.exp(-t * 7) * vel); } };
  const hat = (t0, vel = 0.12, open = false) => { const s = Math.round(t0 * SR); let p = 0; for (let i = 0; i < (open ? 0.18 : 0.05) * SR; i++) { const w = rnd(); add(s + i, (w - p) * Math.exp(-(i / SR) * (open ? 18 : 70)) * vel, 0.25); p = w; } };
  const clap = (t0, vel = 0.35) => { const s = Math.round(t0 * SR); for (let i = 0; i < 0.22 * SR; i++) { const t = i / SR; add(s + i, rnd() * Math.exp(-t * 22) * vel * (t < 0.03 ? 1.5 : 1), -0.15); } };
  const duck = (t) => 0.35 + 0.65 * Math.min(1, ((t % B) / B) * 3.2);
  const saw = (f, t) => [-0.006, 0, 0.007].reduce((v, d) => v + 2 * ((f * (1 + d) * t) % 1) - 1, 0) / 3;
  const pad = (t0, dur, notes, vel) => { const s = Math.round(t0 * SR); let lp = 0; for (let i = 0; i < dur * SR; i++) { const t = i / SR, T = t0 + t; let v = 0; for (const n of notes) v += mood === 'modern' ? saw(midi(n), t) : Math.sin(2 * Math.PI * midi(n) * t) + 0.3 * Math.sin(4 * Math.PI * midi(n) * 1.002 * t); lp += (v - lp) * 0.08; add(s + i, lp * Math.min(1, t * 6) * Math.min(1, (dur - t) * 6) * vel * (mood === 'modern' ? duck(T) : 1), Math.sin(T * 1.3) * 0.3); } };
  const bass = (t0, dur, n, vel = 0.28) => { const s = Math.round(t0 * SR), f = midi(n); for (let i = 0; i < dur * SR; i++) { const t = i / SR; add(s + i, (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t)) * vel * Math.min(1, t * 200) * Math.min(1, (dur - t) * 60) * duck(t0 + t)); } };
  const pluck = (t0, n, vel = 0.09, pan = 0) => { const s = Math.round(t0 * SR), f = midi(n); for (let i = 0; i < 0.4 * SR; i++) { const t = i / SR; add(s + i, Math.sin(2 * Math.PI * f * t + 1.2 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 12)) * Math.exp(-t * 9) * vel, pan); } };
  const piano = (t0, n, vel = 0.3, dur = 2.2, pan = 0) => { const s = Math.round(t0 * SR), f = midi(n); for (let i = 0; i < dur * SR; i++) { const t = i / SR; let v = 0; for (const [h, a, d] of [[1, 1, 2.2], [2, 0.45, 3.2], [3, 0.22, 4.5], [4, 0.12, 6]]) v += a * Math.sin(2 * Math.PI * f * h * 1.0006 ** h * t) * Math.exp(-t * d); add(s + i, v * vel * Math.min(1, t * 300) * Math.min(1, (dur - t) * 8), pan); } };
  const marimba = (t0, n, vel = 0.45) => { const s = Math.round(t0 * SR), f = midi(n); for (let i = 0; i < 1.2 * SR; i++) { const t = i / SR; add(s + i, (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(8 * Math.PI * f * t) * Math.exp(-t * 14)) * Math.exp(-t * 5.5) * Math.min(1, t * 400) * vel); } };

  const end = seconds - 2.6;
  for (const [t, n] of LOGO) marimba(t, n, 0.5);
  const start = 1.6;
  if (mood === 'modern') {
    const PROG = [[57, 60, 64, 69], [53, 57, 60, 65], [55, 60, 64, 67], [55, 59, 62, 67]], ROOT = [45, 41, 48, 43];
    for (let bar = 0; start + bar * BAR < end; bar++) {
      const t0 = start + bar * BAR, k = bar % 4, full = bar >= 2;
      pad(t0, BAR, PROG[k], full ? 0.075 : 0.05);
      for (let q = 0; q < 4; q++) {
        const tb = t0 + q * B; if (tb >= end) break;
        if (full || q % 2 === 0) kick(tb);
        hat(tb + B / 2, 0.13, q === 3);
        if (full) { hat(tb + B / 4, 0.05); hat(tb + (3 * B) / 4, 0.05); }
        if (full && (q === 1 || q === 3)) clap(tb);
        if (full) bass(tb + B / 2, B / 2 - 0.01, ROOT[k] - 12 + 12 * (q % 2));
        for (let e = 0; e < 2; e++) pluck(tb + (e * B) / 2, PROG[k][(q * 2 + e) % 4] + 12, full ? 0.08 : 0.06, e ? 0.35 : -0.35);
      }
    }
    pad(end, 2.4, [57, 60, 64, 69], 0.05);
  } else {
    const PROG = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]]; // C Am F G
    for (let bar = 0; start + bar * BAR < end; bar++) {
      const t0 = start + bar * BAR, ch = PROG[bar % 4];
      pad(t0, BAR + 0.4, ch.map((x) => x + 12), 0.03);
      piano(t0, ch[0] - 12, 0.26, 3.2);
      const arp = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 24, ch[3] + 12, ch[2] + 12, ch[1] + 12, ch[3] + 12];
      arp.forEach((n, k) => { const t = t0 + (k * B) / 2; if (t < end) piano(t, n, 0.15, 1.5, k % 2 ? 0.25 : -0.25); });
      if (bar >= 2) for (let q = 0; q < 4; q++) { const t = t0 + q * B; if (t < end) { kick(t, q % 2 ? 0.25 : 0.4); hat(t + B / 2, 0.06); } }
    }
  }
  for (const [t, n] of LOGO) marimba(end + 0.2 + t, n, 0.5);

  let m = 0;
  for (let i = 0; i < LEN; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
  const buf = Buffer.alloc(44 + LEN * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + LEN * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(LEN * 4, 40);
  for (let i = 0; i < LEN; i++) {
    const g = (0.9 / m) * Math.min(1, (LEN - i) / (SR * 0.4));
    buf.writeInt16LE(Math.round(Math.tanh(L[i] * g * 1.15) * 30000), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.tanh(R[i] * g * 1.15) * 30000), 46 + i * 4);
  }
  writeFileSync(file, buf);
}
