"use client";

import { create } from "zustand";

export type Track = {
  id: string;
  title: string;
  artist: string;
  src: string;
  album?: string;
  duration?: string; // display label, e.g. "3:42"
  coverUrl?: string;
};

// Customize your playlist here
export const PLAYLIST: Track[] = [
  {
    id: "all-red",
    title: "ALL RED",
    artist: "Playboi Carti",
    src: "/assets/MUSIC/ALLRED.mp3",
    album: "Single",
    duration: "2:28",
  },
  {
    id: "laugh-now",
    title: "Laugh Now, Cry Later",
    artist: "Drake, Lil Durk",
    src: "/assets/MUSIC/laugh_now.mp3",
    album: "Single",
    duration: "5:01",
  },
  {
    id: "logical",
    title: "logical",
    artist: "Olivia Rodrigo",
    src: "/assets/MUSIC/logical.mp3",
    album: "GUTS",
    duration: "3:52",
  },
  {
    id: "perfect",
    title: "Perfect",
    artist: "Ed Sheeran",
    src: "/assets/MUSIC/perfect.mp3",
    album: "÷ (Divide)",
    duration: "4:23",
  },
];

type MusicState = {
  tracks: Track[];
  currentIndex: number;
  isPlaying: boolean;
  volume: number;
  error: string | null;
  play: () => Promise<void>;
  pause: () => void;
  toggle: () => Promise<void>;
  selectTrack: (
    indexOrId: number | string,
    autoPlay?: boolean,
  ) => Promise<void>;
  next: () => Promise<void>;
  prev: () => Promise<void>;
  setVolume: (volume: number) => void;
};

let audio: HTMLAudioElement | null = null;
let listenersBound = false;

function getAudio(
  get: () => MusicState,
  set: (partial: Partial<MusicState>) => void,
): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;

  const { tracks, currentIndex, volume } = get();
  const currentTrack = tracks[currentIndex];
  if (!currentTrack) return null;

  if (!audio) {
    audio = new Audio(currentTrack.src);
    audio.preload = "none";
    audio.loop = false;
    audio.volume = volume;
  }

  if (!listenersBound) {
    listenersBound = true;
    audio.addEventListener("play", () => set({ isPlaying: true, error: null }));
    audio.addEventListener("pause", () => set({ isPlaying: false }));
    audio.addEventListener("ended", () => {
      // Auto-advance to the next track in the playlist
      void get().next();
    });
    audio.addEventListener("error", () => {
      set({ isPlaying: false, error: "could not load audio track" });
    });
  }

  return audio;
}

export const useMusicStore = create<MusicState>((set, get) => ({
  tracks: PLAYLIST,
  currentIndex: 0,
  isPlaying: false,
  volume: 1.0,
  error: null,

  play: async () => {
    const el = getAudio(get, set);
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
    const el = getAudio(get, set);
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

  selectTrack: async (indexOrId, autoPlay = true) => {
    const { tracks } = get();
    if (tracks.length === 0) return;

    const nextIndex =
      typeof indexOrId === "number"
        ? Math.max(0, Math.min(tracks.length - 1, indexOrId))
        : tracks.findIndex((t) => t.id === indexOrId);

    if (nextIndex === -1) return;

    const track = tracks[nextIndex];
    set({ currentIndex: nextIndex, error: null });

    const el = getAudio(get, set);
    if (!el) return;

    el.src = track.src;
    el.load();

    if (autoPlay) {
      await get().play();
    }
  },

  next: async () => {
    const { tracks, currentIndex } = get();
    if (tracks.length === 0) return;
    const nextIndex = (currentIndex + 1) % tracks.length;
    await get().selectTrack(nextIndex, true);
  },

  prev: async () => {
    const { tracks, currentIndex } = get();
    if (tracks.length === 0) return;
    const el = getAudio(get, set);
    // If > 3 seconds into the song, restart it instead of jumping back
    if (el && el.currentTime > 3) {
      el.currentTime = 0;
      if (!get().isPlaying) await get().play();
      return;
    }
    const prevIndex = (currentIndex - 1 + tracks.length) % tracks.length;
    await get().selectTrack(prevIndex, true);
  },

  setVolume: (volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    const el = getAudio(get, set);
    if (el) {
      el.volume = clamped;
    }
    set({ volume: clamped });
  },
}));
