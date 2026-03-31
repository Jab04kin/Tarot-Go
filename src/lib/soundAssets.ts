import type { SoundTheme } from "@/lib/storage";

const MEDITATION_TRACKS = [
  require("../../assets/sounds/music/meditation/ambient-relax.mp3"),
  require("../../assets/sounds/music/meditation/ambient-relax-2.mp3"),
  require("../../assets/sounds/music/meditation/ambient-relax-3.mp3"),
] as const;

const MYSTIC_TRACKS = [
  require("../../assets/sounds/music/mystic/ritual-ambient-folk.mp3"),
  require("../../assets/sounds/music/mystic/ritual-ambient-folk-2.mp3"),
  require("../../assets/sounds/music/mystic/slavic-ritual-drums.mp3"),
] as const;

export const SOUND_THEME_TRACKS: Record<SoundTheme, readonly number[]> = {
  meditation: MEDITATION_TRACKS,
  mystic: MYSTIC_TRACKS,
};

export const FLIP_SOUND = require("../../assets/sounds/sound effects/flipcard.wav");
