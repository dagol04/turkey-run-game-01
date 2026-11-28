// All sound is synthesised with WebAudio — no audio files, no network.
// A gobble is a wobbling oscillator; a thud is filtered noise; a fanfare is
// a little arpeggio. Sound starts only after the player's first gesture,
// which is also when browsers allow an AudioContext to run.
export function createSound() {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const ac = ensure();
    if (!ac || !enabled) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur);
  }

  function noise(dur, vol, lowpass) {
    const ac = ensure();
    if (!ac || !enabled) return;
    const t = ac.currentTime;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t);
  }

  return {
    unlock() {
      ensure();
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    jump() {
      tone(280, 0.16, 'sine', 0.18, 620);
    },
    dash() {
      noise(0.18, 0.12, 2400);
      tone(520, 0.12, 'triangle', 0.1, 900);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.16);
      setTimeout(() => tone(1318, 0.12, 'sine', 0.14), 70);
    },
    gobble() {
      // A turkey gobble: three quick descending wobbles.
      const ac = ensure();
      if (!ac || !enabled) return;
      [0, 0.09, 0.18].forEach((delay, i) => {
        setTimeout(() => tone(340 - i * 40, 0.09, 'sawtooth', 0.07, 180), delay * 1000);
      });
    },
    thud() {
      noise(0.22, 0.3, 500);
      tone(120, 0.2, 'sine', 0.25, 60);
    },
    spotted() {
      tone(220, 0.1, 'square', 0.1, 440);
      tone(220, 0.1, 'square', 0.1, 440);
    },
    stageClear() {
      [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.16), i * 110));
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'sawtooth', 0.14), i * 160));
    },
    escaped() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.16), i * 130));
    },
  };
}
