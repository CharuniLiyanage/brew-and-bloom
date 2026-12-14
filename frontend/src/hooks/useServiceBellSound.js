
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  unlockServiceBellAudio,
  isServiceBellAudioReady,
  playServiceBell,
  stopServiceBell,
} from "../utils/serviceBellSound";

// ==========================================
// CONFIGURATION
// ==========================================

const STORAGE_KEY =
  "brew-and-bloom:staff-service-bell-sound";

const REPEAT_INTERVAL = 10000;

// ==========================================
// LOAD SOUND PREFERENCE
// ==========================================

function loadSoundPreference() {
  try {
    return (
      window.localStorage.getItem(
        STORAGE_KEY
      ) !== "false"
    );
  } catch {
    return true;
  }
}

// ==========================================
// SAVE SOUND PREFERENCE
// ==========================================

function saveSoundPreference(enabled) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      String(enabled)
    );
  } catch {
    // Sound works without localStorage.
  }
}

// ==========================================
// SERVICE BELL SOUND HOOK
// ==========================================

export default function useServiceBellSound({
  requests = [],
  isLoading = false,
  needsRefresh = false,
}) {
  const [soundEnabled, setSoundEnabled] =
    useState(loadSoundPreference);

  const [audioReady, setAudioReady] =
    useState(isServiceBellAudioReady);

  const [soundError, setSoundError] =
    useState("");

  const [isUnlocking, setIsUnlocking] =
    useState(false);

  const mounted = useRef(false);

  const actionVersion = useRef(0);

  const enabledRef = useRef(soundEnabled);

  const previousPendingIds = useRef(
    new Set()
  );

  const lastRingTime = useRef(0);

  const wasActive = useRef(false);

  // ==========================================
  // PENDING REQUESTS
  // ==========================================

  const pendingRequests = requests.filter(
    (request) =>
      request.status === "PENDING"
  );

  const pendingCount =
    pendingRequests.length;

  const pendingKey = JSON.stringify(
    pendingRequests
      .map((request) => String(request.id))
      .sort()
  );

  // ==========================================
  // PLAY SOUND
  // ==========================================

  const ringBell = useCallback(() => {
    if (!isServiceBellAudioReady()) {
      setAudioReady(false);
      return false;
    }

    try {
      const played = playServiceBell();

      if (played) {
        lastRingTime.current = Date.now();

        setSoundError("");
      }

      return played;
    } catch {
      setSoundError(
        "Unable to play notification sound."
      );

      return false;
    }
  }, []);

  // ==========================================
  // COMPONENT LIFECYCLE
  // ==========================================

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;

      actionVersion.current++;

      stopServiceBell();
    };
  }, []);

  // ==========================================
  // AUTOMATIC AUDIO ACTIVATION
  // ==========================================

  useEffect(() => {
    if (!soundEnabled) {
      return;
    }

    let cancelled = false;

    const activateAudio = async () => {
      if (
        cancelled ||
        !mounted.current ||
        !enabledRef.current
      ) {
        return;
      }

      const version = actionVersion.current;

      try {
        const ready =
          await unlockServiceBellAudio();

        if (
          cancelled ||
          !mounted.current ||
          !enabledRef.current ||
          version !== actionVersion.current
        ) {
          return;
        }

        if (ready) {
          setAudioReady(true);
          setSoundError("");
        }
      } catch {
        // Browser may require a user interaction.
        // Retry on the next click or key press.
      }
    };

    // Attempt activation when the staff portal opens.

    activateAudio();

    // Automatically unlock audio on staff interaction.

    window.addEventListener(
      "pointerdown",
      activateAudio,
      true
    );

    window.addEventListener(
      "keydown",
      activateAudio,
      true
    );

    window.addEventListener(
      "click",
      activateAudio,
      true
    );

    return () => {
      cancelled = true;

      window.removeEventListener(
        "pointerdown",
        activateAudio,
        true
      );

      window.removeEventListener(
        "keydown",
        activateAudio,
        true
      );

      window.removeEventListener(
        "click",
        activateAudio,
        true
      );
    };
  }, [soundEnabled]);

  // ==========================================
  // ENABLE SOUND MANUALLY
  // ==========================================

  const enableSound = useCallback(async () => {
    const version = ++actionVersion.current;

    enabledRef.current = true;

    setSoundEnabled(true);
    setIsUnlocking(true);
    setSoundError("");

    saveSoundPreference(true);

    try {
      const ready =
        await unlockServiceBellAudio();

      if (
        !mounted.current ||
        !enabledRef.current ||
        version !== actionVersion.current
      ) {
        return false;
      }

      if (!ready) {
        throw new Error(
          "Browser audio is unavailable."
        );
      }

      setAudioReady(true);

      return true;
    } catch {
      if (
        mounted.current &&
        version === actionVersion.current
      ) {
        setAudioReady(false);

        setSoundError(
          "Click anywhere on the staff portal to activate audio."
        );
      }

      return false;
    } finally {
      if (
        mounted.current &&
        version === actionVersion.current
      ) {
        setIsUnlocking(false);
      }
    }
  }, []);

  // ==========================================
  // DISABLE SOUND MANUALLY
  // ==========================================

  const disableSound = useCallback(() => {
    actionVersion.current++;

    enabledRef.current = false;

    setSoundEnabled(false);
    setIsUnlocking(false);
    setSoundError("");

    saveSoundPreference(false);

    stopServiceBell();

    lastRingTime.current = 0;
    wasActive.current = false;
  }, []);

  // ==========================================
  // TOGGLE SOUND
  // ==========================================

  const toggleSound = useCallback(() => {
    if (enabledRef.current) {
      disableSound();
    } else {
      return enableSound();
    }
  }, [
    enableSound,
    disableSound,
  ]);

  // ==========================================
  // TEST SOUND
  // ==========================================

  const testSound = useCallback(async () => {
    const version = ++actionVersion.current;

    setIsUnlocking(true);
    setSoundError("");

    try {
      const ready =
        await unlockServiceBellAudio();

      if (
        !mounted.current ||
        version !== actionVersion.current
      ) {
        return false;
      }

      if (!ready) {
        throw new Error(
          "Audio is unavailable."
        );
      }

      setAudioReady(true);

      return ringBell();
    } catch {
      if (
        mounted.current &&
        version === actionVersion.current
      ) {
        setAudioReady(false);

        setSoundError(
          "Unable to test notification sound."
        );
      }

      return false;
    } finally {
      if (
        mounted.current &&
        version === actionVersion.current
      ) {
        setIsUnlocking(false);
      }
    }
  }, [ringBell]);

  // ==========================================
  // DETECT NEW PENDING REQUESTS
  // ==========================================

  useEffect(() => {
    if (isLoading || needsRefresh) {
      wasActive.current = false;

      stopServiceBell();

      return;
    }

    const currentIds = new Set(
      JSON.parse(pendingKey)
    );

    const hasNewRequest = [
      ...currentIds,
    ].some(
      (id) =>
        !previousPendingIds.current.has(id)
    );

    previousPendingIds.current =
      currentIds;

    if (currentIds.size === 0) {
      stopServiceBell();

      lastRingTime.current = 0;
      wasActive.current = false;

      return;
    }

    const canRing =
      soundEnabled &&
      audioReady;

    if (!canRing) {
      wasActive.current = false;
      return;
    }

    const justActivated =
      !wasActive.current;

    wasActive.current = true;

    // Ring when a new request arrives or when
    // audio becomes available for pending requests.

    if (
      justActivated ||
      hasNewRequest
    ) {
      if (
        Date.now() -
          lastRingTime.current >
        1200
      ) {
        ringBell();
      }
    }
  }, [
    pendingKey,
    isLoading,
    needsRefresh,
    soundEnabled,
    audioReady,
    ringBell,
  ]);

  // ==========================================
  // REPEAT BELL EVERY 10 SECONDS
  // ==========================================

  useEffect(() => {
    if (
      !soundEnabled ||
      !audioReady ||
      isLoading ||
      needsRefresh ||
      pendingCount === 0
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (!enabledRef.current) {
        return;
      }

      const elapsed =
        Date.now() -
        lastRingTime.current;

      if (elapsed >= REPEAT_INTERVAL) {
        ringBell();
      }
    }, 500);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    soundEnabled,
    audioReady,
    pendingCount,
    isLoading,
    needsRefresh,
    ringBell,
  ]);

  // ==========================================
  // RETURN SOUND STATE AND ACTIONS
  // ==========================================

  return {
    soundEnabled,
    audioReady,
    soundError,
    isUnlocking,
    pendingCount,
    enableSound,
    disableSound,
    toggleSound,
    testSound,
  };
}
