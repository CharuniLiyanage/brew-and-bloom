let audioContext = null;

const activeVoices = new Set();

const RING_DURATION = 5;

// ==========================================
// GET AUDIO CONTEXT
// ==========================================

function getAudioContext() {
  const AudioContextClass =
    window.AudioContext ||
    window.webkitAudioContext;

  if (!AudioContextClass) {
    throw new Error(
      "Web Audio API is not supported."
    );
  }

  if (
    !audioContext ||
    audioContext.state === "closed"
  ) {
    audioContext = new AudioContextClass();
  }

  return audioContext;
}

// ==========================================
// UNLOCK BROWSER AUDIO
// ==========================================

export async function unlockServiceBellAudio() {
  const context = getAudioContext();

  if (context.state !== "running") {
    await context.resume();
  }

  return context.state === "running";
}

// ==========================================
// CHECK AUDIO AVAILABILITY
// ==========================================

export function isServiceBellAudioReady() {
  return audioContext?.state === "running";
}

// ==========================================
// CREATE RING TONE
// ==========================================

function createRingTone(
  context,
  startTime,
  frequency,
  duration,
  volume
) {
  const oscillator =
    context.createOscillator();

  const gain = context.createGain();

  oscillator.type = "sine";

  oscillator.frequency.setValueAtTime(
    frequency,
    startTime
  );

  gain.gain.setValueAtTime(
    0.0001,
    startTime
  );

  gain.gain.exponentialRampToValueAtTime(
    volume,
    startTime + 0.008
  );

  gain.gain.setValueAtTime(
    volume,
    startTime + duration - 0.025
  );

  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    startTime + duration
  );

  oscillator.connect(gain);
  gain.connect(context.destination);

  const voice = {
    oscillator,
    gain,
  };

  activeVoices.add(voice);

  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();

    activeVoices.delete(voice);
  };

  oscillator.start(startTime);

  oscillator.stop(
    startTime + duration + 0.01
  );
}

// ==========================================
// PLAY 5-SECOND SERVICE RING
// ==========================================

export function playServiceBell() {
  if (!isServiceBellAudioReady()) {
    return false;
  }

  // Do not restart an already playing ring.

  if (activeVoices.size > 0) {
    return false;
  }

  const context = audioContext;

  const startTime =
    context.currentTime + 0.01;

  const pulseDuration = 0.12;

  const pulseInterval = 0.16;

  // Continuous electronic ringing pattern.

  for (
    let offset = 0;
    offset + pulseDuration <= RING_DURATION;
    offset += pulseInterval
  ) {
    const pulseStart =
      startTime + offset;

    createRingTone(
      context,
      pulseStart,
      850,
      pulseDuration,
      0.12
    );

    createRingTone(
      context,
      pulseStart,
      1250,
      pulseDuration,
      0.065
    );
  }

  return true;
}

// ==========================================
// STOP ALL RINGING IMMEDIATELY
// ==========================================

export function stopServiceBell() {
  activeVoices.forEach(
    ({ oscillator, gain }) => {
      try {
        oscillator.stop();
      } catch {
        // Already stopped.
      }

      oscillator.disconnect();
      gain.disconnect();
    }
  );

  activeVoices.clear();
}