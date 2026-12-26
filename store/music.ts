"use client";

import { create } from "zustand";

// The Source
const TRACK_SRC = "/assets/MUSIC/laugh_now.mp3";

type MusicState = {
  isPlaying: boolean;
  volume: number;
  error: string | null;
  play: () => Promise<void>;
  pause: () => void;
  toggle: () => Promise<void>;
  setVolume: (volume: number) => void;
};

let audio: HTMLAudioElement | null = null;
let listenersBound = false;

function getAudio(
  set: (partial: Partial<MusicState>) => void,
): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;

  if (!audio) {
    audio = new Audio(TRACK_SRC);
    audio.preload = "none";
    audio.loop = true;
    audio.volume = 1.0;
  }

  if (!listenersBound) {
    listenersBound = true;
    audio.addEventListener("play", () => set({ isPlaying: true, error: null }));
    audio.addEventListener("pause", () => set({ isPlaying: false }));
    audio.addEventListener("ended", () => set({ isPlaying: false }));
    audio.addEventListener("error", () => {
      set({ isPlaying: false, error: "could not load audio track" });
    });
  }

  return audio;
}

export const useMusicStore = create<MusicState>((set, get) => ({
  isPlaying: false,
  volume: 0.5,
  error: null,

  play: async () => {
    const el = getAudio(set);
    if (!el) return;

    try {
      await el.play();
    } catch (err) {
      set({
        isPlaying: false,
        error: err instanceof Error ? err.message : "playback blocked",
      });
    }
  },

  pause: () => {
    const el = getAudio(set);
    if (!el) return;
    el.pause();
  },

  toggle: async () => {
    if (get().isPlaying) {
      get().pause();
    } else {
      await get().play();
    }
  },

  setVolume: (volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    const el = getAudio(set);
    if (el) {
      el.volume = clamped;
    }
    set({ volume: clamped });
  },
}));
