import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from "expo-audio";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { FLIP_SOUND, SOUND_THEME_TRACKS } from "@/lib/soundAssets";
import { Platform } from "@/lib/platform";
import {
  getSoundSettings,
  setSoundSettings,
  type SoundTheme,
  type StoredSoundSettings,
} from "@/lib/storage";

type SoundSettingsContextValue = StoredSoundSettings & {
  setMusicEnabled: (v: boolean) => void;
  setMusicVolume: (v: number) => void;
  setSfxEnabled: (v: boolean) => void;
  setVibrationEnabled: (v: boolean) => void;
  setSoundTheme: (t: SoundTheme) => void;
  playFlipSound: () => void;
};

const SoundSettingsContext = createContext<SoundSettingsContextValue | null>(
  null
);

async function configureAudioMode(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
      shouldPlayInBackground: false,
    });
  } catch {
    /* ignore */
  }
}

function safePlay(player: AudioPlayer): void {
  try {
    const r = player.play();
    if (r !== undefined && typeof (r as Promise<unknown>).then === "function") {
      void (r as Promise<unknown>).catch(() => {});
    }
  } catch {
    /* ignore */
  }
}

async function settleAudioPlayerRemove(player: AudioPlayer): Promise<void> {
  try {
    const r = player.remove();
    if (r != null && typeof (r as PromiseLike<void>).then === "function") {
      await (r as Promise<void>).catch(() => {});
    }
  } catch {
    /* ignore */
  }
}

export function SoundSettingsProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [webAudioUnlocked, setWebAudioUnlocked] = useState(
    () => Platform.OS !== "web"
  );
  const [state, setState] = useState<StoredSoundSettings>({
    musicEnabled: true,
    musicVolume: 0.35,
    sfxEnabled: true,
    vibrationEnabled: true,
    soundTheme: "mystic",
  });

  const bgRef = useRef<AudioPlayer | null>(null);
  const bgPollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playbackGenRef = useRef(0);
  const bgSessionKeyRef = useRef<string>("");
  const musicVolumeRef = useRef(state.musicVolume);

  useEffect(() => {
    musicVolumeRef.current = state.musicVolume;
  }, [state.musicVolume]);

  useEffect(() => {
    void (async () => {
      const s = await getSoundSettings();
      setState(s);
      setHydrated(true);
    })();
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    const unlock = () => {
      setWebAudioUnlocked(true);
    };
    document.addEventListener("pointerdown", unlock, { once: true });
    document.addEventListener("keydown", unlock, { once: true });
    return () => {
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
    };
  }, []);

  const setMusicEnabled = useCallback((v: boolean) => {
    setState((prev) => {
      const next = { ...prev, musicEnabled: v };
      void setSoundSettings(next);
      return next;
    });
  }, []);

  const setMusicVolume = useCallback((v: number) => {
    const musicVolume = Math.max(0, Math.min(1, v));
    setState((prev) => {
      const next = { ...prev, musicVolume };
      void setSoundSettings(next);
      return next;
    });
  }, []);

  const setSfxEnabled = useCallback((v: boolean) => {
    setState((prev) => {
      const next = { ...prev, sfxEnabled: v };
      void setSoundSettings(next);
      return next;
    });
  }, []);

  const setVibrationEnabled = useCallback((v: boolean) => {
    setState((prev) => {
      const next = { ...prev, vibrationEnabled: v };
      void setSoundSettings(next);
      return next;
    });
  }, []);

  const setSoundTheme = useCallback((t: SoundTheme) => {
    setState((prev) => {
      const next = { ...prev, soundTheme: t };
      void setSoundSettings(next);
      return next;
    });
  }, []);

  const unloadBg = useCallback(async () => {
    if (bgPollIntervalRef.current) {
      clearInterval(bgPollIntervalRef.current);
      bgPollIntervalRef.current = null;
    }
    const p = bgRef.current;
    bgRef.current = null;
    if (!p) return;
    try {
      p.pause();
    } catch {
      /* ignore */
    }
    await settleAudioPlayerRemove(p);
  }, []);

  const playTrackAt = useCallback(
    async (trackIndex: number, gen: number, theme: SoundTheme) => {
      if (gen !== playbackGenRef.current) return;
      await unloadBg();
      if (gen !== playbackGenRef.current) return;

      const tracks = SOUND_THEME_TRACKS[theme];
      if (tracks.length === 0) return;
      const src = tracks[trackIndex % tracks.length]!;
      const vol = musicVolumeRef.current;
      if (vol <= 0) return;

      try {
        await configureAudioMode();
        if (gen !== playbackGenRef.current) return;

        const player = createAudioPlayer(src);
        player.volume = vol;
        player.loop = false;
        bgRef.current = player;

        if (bgPollIntervalRef.current) {
          clearInterval(bgPollIntervalRef.current);
        }
        bgPollIntervalRef.current = setInterval(() => {
          if (gen !== playbackGenRef.current) {
            if (bgPollIntervalRef.current) {
              clearInterval(bgPollIntervalRef.current);
              bgPollIntervalRef.current = null;
            }
            return;
          }
          const pl = bgRef.current;
          if (!pl) return;
          const dur = pl.duration;
          const cur = pl.currentTime;
          if (!Number.isFinite(dur) || dur <= 0) return;
          if (cur < dur - 0.25) return;
          if (bgPollIntervalRef.current) {
            clearInterval(bgPollIntervalRef.current);
            bgPollIntervalRef.current = null;
          }
          void playTrackAt(trackIndex + 1, gen, theme);
        }, 320);

        safePlay(player);
      } catch {
        /* ignore */
      }
    },
    [unloadBg]
  );

  useEffect(() => {
    if (!hydrated) return;
    if (Platform.OS === "web" && !webAudioUnlocked) return;

    if (!state.musicEnabled || state.musicVolume <= 0) {
      playbackGenRef.current += 1;
      void unloadBg();
      bgSessionKeyRef.current = "";
      return;
    }

    const key = `${state.soundTheme}|${state.musicEnabled}`;
    const needRestartFromFirstTrack = bgSessionKeyRef.current !== key;
    bgSessionKeyRef.current = key;

    if (needRestartFromFirstTrack) {
      const gen = ++playbackGenRef.current;
      void (async () => {
        await unloadBg();
        if (gen !== playbackGenRef.current) return;
        await configureAudioMode();
        if (gen !== playbackGenRef.current) return;
        await playTrackAt(0, gen, state.soundTheme);
      })();
      return;
    }

    const p = bgRef.current;
    if (p) {
      p.volume = state.musicVolume;
      return;
    }

    const gen = ++playbackGenRef.current;
    void (async () => {
      await configureAudioMode();
      if (gen !== playbackGenRef.current) return;
      await playTrackAt(0, gen, state.soundTheme);
    })();
  }, [
    hydrated,
    state.musicEnabled,
    state.soundTheme,
    state.musicVolume,
    webAudioUnlocked,
    unloadBg,
    playTrackAt,
  ]);

  useEffect(() => {
    return () => {
      playbackGenRef.current += 1;
      void unloadBg();
    };
  }, [unloadBg]);

  const playFlipSound = useCallback(() => {
    if (!state.sfxEnabled || !hydrated) return;
    void (async () => {
      await configureAudioMode();
      try {
        const player = createAudioPlayer(FLIP_SOUND);
        player.volume = 0.85;
        let kill: ReturnType<typeof setTimeout> | undefined;
        const sub = player.addListener("playbackStatusUpdate", (st) => {
          if (!st.didJustFinish) return;
          if (kill) clearTimeout(kill);
          sub.remove();
          void settleAudioPlayerRemove(player);
        });
        kill = setTimeout(() => {
          sub.remove();
          void settleAudioPlayerRemove(player);
        }, 6000);
        safePlay(player);
      } catch {
        /* ignore */
      }
    })();
  }, [state.sfxEnabled, hydrated]);

  const value = useMemo(
    (): SoundSettingsContextValue => ({
      ...state,
      setMusicEnabled,
      setMusicVolume,
      setSfxEnabled,
      setVibrationEnabled,
      setSoundTheme,
      playFlipSound,
    }),
    [
      state,
      setMusicEnabled,
      setMusicVolume,
      setSfxEnabled,
      setVibrationEnabled,
      setSoundTheme,
      playFlipSound,
    ]
  );

  return (
    <SoundSettingsContext.Provider value={value}>
      {children}
    </SoundSettingsContext.Provider>
  );
}

export function useSoundSettings(): SoundSettingsContextValue {
  const ctx = useContext(SoundSettingsContext);
  if (!ctx) {
    throw new Error("useSoundSettings requires SoundSettingsProvider");
  }
  return ctx;
}
