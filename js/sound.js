// Short beeps made with the Web Audio API, so no audio files are needed.
let context = null;

const TONES = {
  count: [440],
  win: [523, 659, 784],
  loss: [330, 247],
  draw: [392, 392],
};

function playSound(name) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  context = context || new AudioContextClass();
  if (context.state === 'suspended') context.resume();

  TONES[name].forEach((frequency, i) => {
    const start = context.currentTime + i * 0.12;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.15, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.12);
  });
}
