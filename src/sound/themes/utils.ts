export function envelope(
  audio: AudioContext,
  gain: GainNode,
  peak: number,
  attack = 0.004,
  decay = 0.09,
) {
  const now = audio.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak), now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);
}

export function roleWeight(role: string) {
  if (role === "shortcut") return 1.35;
  if (role === "enter") return 1.25;
  if (role === "space") return 1.18;
  if (role === "backspace") return 1.05;
  if (role === "modifier") return 0.82;
  if (role === "letter") return 0.72;
  return 0.9;
}

export function codeHash(code: string) {
  let hash = 0;
  for (let index = 0; index < code.length; index += 1) {
    hash = (hash * 31 + code.charCodeAt(index)) >>> 0;
  }
  return hash;
}

export function makeNoiseBuffer(audio: AudioContext, lengthSeconds: number) {
  const buffer = audio.createBuffer(1, Math.max(1, audio.sampleRate * lengthSeconds), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }
  return buffer;
}
