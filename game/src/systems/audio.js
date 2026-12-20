export function createAudio() {
  let context = null;
  let muted = false;
  let engineOscillator = null;
  let engineGain = null;
  let windOscillator = null;
  let windGain = null;

  function boot() {
    if (context) return;
    context = new AudioContext();
    engineOscillator = context.createOscillator();
    engineGain = context.createGain();
    engineOscillator.type = 'sawtooth';
    engineGain.gain.value = 0;
    engineOscillator.connect(engineGain).connect(context.destination);
    engineOscillator.start();

    windOscillator = context.createOscillator();
    windGain = context.createGain();
    windOscillator.type = 'triangle';
    windGain.gain.value = 0;
    windOscillator.connect(windGain).connect(context.destination);
    windOscillator.start();
  }

  function tone(frequency = 660, duration = 0.11) {
    if (muted) return;
    boot();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.07, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }

  return {
    setMuted(value) {
      muted = value;
      if (engineGain) engineGain.gain.value = value ? 0 : 0.018;
      if (windGain) windGain.gain.value = value ? 0 : 0.01;
    },
    engine(throttle, speed, span = 1) {
      if (!context || muted) return;
      engineOscillator.frequency.setTargetAtTime(48 + throttle * 75 + speed * 0.18, context.currentTime, 0.08);
      engineGain.gain.setTargetAtTime(0.009 + throttle * 0.012, context.currentTime, 0.1);
      windOscillator.frequency.setTargetAtTime(70 + speed * 1.7, context.currentTime, 0.12);
      windGain.gain.setTargetAtTime(0.002 + (1 - span) * 0.016, context.currentTime, 0.12);
    },
    tone,
    start: boot,
  };
}
