"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CalendarDayWithMeta } from "@/config/calendar";

type Props = {
  day: CalendarDayWithMeta;
  onOpen: (day: CalendarDayWithMeta) => void;
};

/**
 * Hand-drawn candy cane: a hook + shaft path stroked with a diagonal
 * stripe pattern (red/white, or green/white every third cane).
 */
export function CandyCane({ day, onOpen }: Props) {
  const reduceMotion = useReducedMotion();
  const { locked, isToday, isRevealed } = day;

  // Green-accented variant every third cane
  const variant = day.day % 3 === 0 ? "green" : "red";
  const patternId = `cane-stripes-${variant}-${day.day}`;
  const tilt = day.day % 2 === 0 ? -3 : 3;
  const lift = (day.day * 7) % 5; // 0-4 px vertical variety

  const stripeColor = variant === "green" ? "#5B7F5A" : "#A83232";

  return (
    <motion.button
      type="button"
      onClick={() => onOpen(day)}
      aria-label={
        locked
          ? `December ${day.day} — locked`
          : `Open December ${day.day}: ${day.title}`
      }
      className={cn(
        "group relative flex flex-col items-center rounded-2xl py-4 px-2 outline-none transition-colors",
        "focus-visible:ring-2 focus-visible:ring-gold",
        locked ? "cursor-not-allowed" : "cursor-pointer",
      )}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ delay: Math.min(day.day * 0.03, 0.5), duration: 0.4 }}
      whileHover={
        locked || reduceMotion
          ? undefined
          : { rotate: [0, tilt - 2, tilt + 2, 0], y: -3 }
      }
      whileTap={locked || reduceMotion ? undefined : { scale: 0.96 }}
    >
      {/* today pulsing ring */}
      {isToday && (
        <span
          className="absolute inset-1 rounded-2xl border-2 border-gold/70 animate-pulse"
          aria-hidden
        />
      )}

      <div
        className="relative"
        style={{ transform: `rotate(${tilt}deg)`, marginTop: lift }}
      >
        <svg
          width="52"
          height="92"
          viewBox="0 0 60 110"
          fill="none"
          className={cn(
            "drop-shadow-md transition-all duration-300",
            locked && "opacity-35 saturate-0",
            isToday && "drop-shadow-[0_0_10px_rgba(198,161,91,0.55)]",
            !locked &&
              !isToday &&
              "group-hover:drop-shadow-[0_0_8px_rgba(198,161,91,0.4)]",
          )}
          aria-hidden
        >
          <defs>
            <pattern
              id={patternId}
              width="12"
              height="12"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="12" height="12" fill="#FFFEFA" />
              <rect width="6" height="12" fill={stripeColor} />
            </pattern>
          </defs>
          {/* soft under-shadow */}
          <path
            d="M17 32 C17 12, 47 12, 47 32 L47 98"
            stroke="rgba(11,36,27,0.18)"
            strokeWidth="15"
            strokeLinecap="round"
            transform="translate(1.5,2.5)"
          />
          {/* striped cane */}
          <path
            d="M17 32 C17 12, 47 12, 47 32 L47 98"
            stroke={`url(#${patternId})`}
            strokeWidth="13"
            strokeLinecap="round"
          />
          {/* subtle sheen */}
          <path
            d="M14 33 C14 14, 40 10, 45 26"
            stroke="rgba(255,254,250,0.5)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>

        {/* wax-seal day number hanging from the hook */}
        <span
          className={cn(
            "absolute -bottom-1 left-1/2 -translate-x-1/2 flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[16px] font-black shadow-sm",
            locked
              ? "bg-cream-deep text-forest/40 border-forest/10"
              : "bg-gold text-forest-dark border-gold-dark shadow-gold/30",
          )}
        >
          {day.day}
        </span>

        {/* lock mark for future days */}
        {locked && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-forest-dark/80 text-cream/80">
            <Lock className="h-2.5 w-2.5" />
          </span>
        )}

        {/* today snowflake marker */}
        {isToday && !locked && (
          <span
            className="absolute -top-2 -left-2 text-gold text-sm animate-twinkle"
            aria-hidden
          >
            ❄
          </span>
        )}
      </div>

      {/* revealed days show a peek of the title */}
      {isRevealed && !locked && (
        <span className="mt-2 max-w-[140px] truncate text-[14px] text-cream/50">
          {day.title}
        </span>
      )}
      {locked && (
        <span className="mt-2 text-[10px] text-cream/35">Dec {day.day}</span>
      )}
    </motion.button>
  );
}
