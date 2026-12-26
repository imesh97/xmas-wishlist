"use client";

import { useState } from "react";
import { useMusicStore } from "@/store/music";
import {
  Music,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";

export function MusicToggle() {
  const [open, setOpen] = useState(false);
  const {
    tracks,
    currentIndex,
    isPlaying,
    volume,
    toggle,
    selectTrack,
    next,
    prev,
    setVolume,
  } = useMusicStore();
  const reduceMotion = useReducedMotion();

  const currentTrack = tracks[currentIndex];
  const label = isPlaying
    ? `now playing: ${currentTrack?.title ?? "christmas music"}`
    : "open christmas playlist";

  function notifyIfError() {
    const latestError = useMusicStore.getState().error;
    if (latestError) {
      toast.error(latestError);
    }
  }

  async function handleToggle() {
    await toggle();
    notifyIfError();
  }

  async function handleSelect(index: number) {
    if (index === currentIndex) {
      await toggle();
    } else {
      await selectTrack(index, true);
    }
    notifyIfError();
  }

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={label}
              aria-pressed={isPlaying}
              className={cn(
                "relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors",
                isPlaying
                  ? "bg-gold/20 text-gold"
                  : "text-cream/70 hover:text-gold hover:bg-gold/10",
              )}
            >
              <Music className="h-4.5 w-4.5" />
              {isPlaying && !reduceMotion && (
                <motion.span
                  className="absolute inset-0 rounded-full border border-gold/60"
                  animate={{ scale: [1, 1.25], opacity: [0.7, 0] }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              )}
            </button>
          }
        />
        <TooltipContent side="bottom">{label}</TooltipContent>
      </Tooltip>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-md bg-forest-dark text-cream border border-gold/30 max-h-[85vh] overflow-y-auto scrollbar-thin">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-snow">
              sex music
            </DialogTitle>
            <DialogDescription className="text-cream/70">
              pick a track for the vibe.
            </DialogDescription>
          </DialogHeader>

          {/* Now Playing controls */}
          {currentTrack && (
            <div className="rounded-xl bg-forest/80 border border-gold/25 p-4 space-y-4">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.2em] text-gold-light">
                  {isPlaying ? "now playing" : "paused"}
                </p>
                <p className="font-display text-lg text-snow truncate">
                  {currentTrack.title}
                </p>
                <p className="text-xs text-cream/65 truncate">
                  {currentTrack.artist}
                  {currentTrack.album ? ` · ${currentTrack.album}` : ""}
                </p>
              </div>

              <div className="flex items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => void prev().then(notifyIfError)}
                  aria-label="Previous track"
                  className="h-9 w-9 rounded-full bg-transparent border-gold/30 text-cream hover:bg-gold/15 hover:text-snow"
                >
                  <SkipBack className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  onClick={() => void handleToggle()}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  className="h-11 w-11 rounded-full bg-berry hover:bg-berry-dark text-snow"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5 ml-0.5" />
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => void next().then(notifyIfError)}
                  aria-label="Next track"
                  className="h-9 w-9 rounded-full bg-transparent border-gold/30 text-cream hover:bg-gold/15 hover:text-snow"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setVolume(volume > 0 ? 0 : 1.0)}
                  aria-label={volume === 0 ? "Unmute" : "Mute"}
                  className="text-cream/70 hover:text-gold transition-colors"
                >
                  {volume === 0 ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Volume"
                  className="flex-1 accent-[#C6A15B] cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Track list */}
          <div className="space-y-1.5 mt-2">
            {tracks.map((track, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => void handleSelect(idx)}
                  className={cn(
                    "w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors border",
                    active
                      ? "bg-forest/90 border-gold/40 text-snow"
                      : "bg-forest/40 border-transparent text-cream/80 hover:bg-forest/70 hover:border-gold/20 hover:text-snow",
                  )}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-light">
                    {active && isPlaying ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5 ml-0.5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">
                      {track.title}
                    </p>
                    <p className="text-xs text-cream/55 truncate">
                      {track.artist}
                    </p>
                  </div>
                  {track.duration && (
                    <span className="text-xs text-cream/50 tabular-nums shrink-0">
                      {track.duration}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
