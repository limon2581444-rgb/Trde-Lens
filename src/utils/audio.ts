// Web Audio API Sound Synthesizer for Do You Really Love

let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playPop() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.15);
  } catch (e) {
    console.warn('Audio play failed', e);
  }
}

export function playDodgingSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.15);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.18);
  } catch (e) {
    console.warn('Audio play failed', e);
  }
}

export function playYesCelebration() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Play a delightful sparkling arpeggio in F-major / C-major harmony
    const notes = [349.23, 440.00, 523.25, 698.46, 880.00, 1046.50]; // F4, A4, C5, F5, A5, C6
    
    notes.forEach((freq, idx) => {
      const noteDelay = idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + noteDelay);
      
      gain.gain.setValueAtTime(0, now + noteDelay);
      gain.gain.linearRampToValueAtTime(0.12, now + noteDelay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + noteDelay + 0.6);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now + noteDelay);
      osc.stop(now + noteDelay + 0.6);
    });
  } catch (e) {
    console.warn('Audio play failed', e);
  }
}

// Romantic ambient looping synthesizer state
let ambientInterval: any = null;
let ambientSynthGain: GainNode | null = null;

export function startAmbientMusic() {
  try {
    const ctx = getAudioContext();
    if (ambientInterval) return;

    // Main volume gain node for ambient music to allow smooth fading
    ambientSynthGain = ctx.createGain();
    ambientSynthGain.gain.setValueAtTime(0, ctx.currentTime);
    // Smooth, gradual fade-in to prevent clicks
    ambientSynthGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.2);
    ambientSynthGain.connect(ctx.destination);

    // Warm, lush chord progression (Fmaj7 - Cmaj7 - Am7 - G)
    const progression = [
      [174.61, 220.00, 261.63, 329.63], // Fmaj7 (F3, A3, C4, E4)
      [261.63, 329.63, 392.00, 493.88], // Cmaj7 (C4, E4, G4, B4)
      [220.00, 261.63, 329.63, 392.00], // Am7 (A3, C4, E4, G4)
      [196.00, 246.94, 293.66, 392.00], // G (G3, B3, D4, G4)
    ];

    let bar = 0;
    const playBar = () => {
      const now = ctx.currentTime;
      const chords = progression[bar % progression.length];
      
      // Play arpeggiated backing chords gently
      chords.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.2);
        
        gain.gain.setValueAtTime(0, now + idx * 0.2);
        gain.gain.linearRampToValueAtTime(0.03, now + idx * 0.2 + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.2 + 2.5);
        
        osc.connect(gain);
        gain.connect(ambientSynthGain!);
        
        osc.start(now + idx * 0.2);
        osc.stop(now + idx * 0.2 + 3.0);
      });

      // Play a random sweet melody note on top to make it feel alive and acoustic
      const melodyNotes = [349.23, 392.00, 440.00, 523.25, 587.33, 659.25, 698.46]; // F4, G4, A4, C5, D5, E5, F5
      const selectMelodyNote = melodyNotes[Math.floor(Math.random() * melodyNotes.length)];
      
      const melodyOsc = ctx.createOscillator();
      const melodyGain = ctx.createGain();
      
      melodyOsc.type = 'sine';
      melodyOsc.frequency.setValueAtTime(selectMelodyNote, now + 1.2);
      
      melodyGain.gain.setValueAtTime(0, now + 1.2);
      melodyGain.gain.linearRampToValueAtTime(0.04, now + 1.2 + 0.05);
      melodyGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2 + 1.8);
      
      melodyOsc.connect(melodyGain);
      melodyGain.connect(ambientSynthGain!);
      
      melodyOsc.start(now + 1.2);
      melodyOsc.stop(now + 1.2 + 2.0);

      bar++;
    };

    // Trigger the loop immediately and schedule recurring bars
    playBar();
    ambientInterval = setInterval(playBar, 3000);
  } catch (e) {
    console.warn('Ambient music failed', e);
  }
}

export function stopAmbientMusic() {
  if (ambientInterval) {
    clearInterval(ambientInterval);
    ambientInterval = null;
  }
  if (ambientSynthGain) {
    try {
      const ctx = getAudioContext();
      // Smooth fade-out over 1 second to make silence natural
      ambientSynthGain.gain.setValueAtTime(ambientSynthGain.gain.value, ctx.currentTime);
      ambientSynthGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.0);
      
      const oldGain = ambientSynthGain;
      setTimeout(() => {
        try {
          oldGain.disconnect();
        } catch (_) {}
      }, 1000);
      ambientSynthGain = null;
    } catch (e) {
      console.warn('Fade out failed', e);
    }
  }
}
