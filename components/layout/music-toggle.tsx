"use client";

import { useMusicStore } from "@/store/music";
import { Music } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";

export function MusicToggle() {
  const { isPlaying, toggle } = useMusicStore();
  const reduceMotion = useReducedMotion();
  const label = isPlaying ? "pause christmas music" : "play christmas music";

  async function handleToggle() {
    await toggle();
    const latestError = useMusicStore.getState().error;
    if (latestError) {
      toast.error(latestError);
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={handleToggle}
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
  );
}
