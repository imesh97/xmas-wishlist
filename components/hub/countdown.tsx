"use client";

import { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { getEasternNow } from "@/lib/utils";

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  past: boolean;
};

const units = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Mins" },
  { key: "seconds", label: "Secs" },
] as const;

const ET_TIME_ZONE = "America/New_York";

const etPartsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: ET_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const map = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)]),
  );

  const hour = map.hour === 24 ? 0 : map.hour;
  const asUtc = Date.UTC(
    map.year,
    map.month - 1,
    map.day,
    hour,
    map.minute,
    map.second,
  );

  return asUtc - date.getTime();
}

function zonedTimeToUtcMs(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  timeZone = ET_TIME_ZONE,
): number {
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, second);
  const offset = getTimeZoneOffsetMs(new Date(utcGuess), timeZone);
  let result = utcGuess - offset;

  // Re-check once in case the guess crossed a DST transition boundary.
  const refinedOffset = getTimeZoneOffsetMs(new Date(result), timeZone);
  if (refinedOffset !== offset) {
    result = utcGuess - refinedOffset;
  }

  return result;
}

function getEasternParts(now: Date) {
  const parts = etPartsFormatter.formatToParts(now);
  const map = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)]),
  );

  return {
    year: map.year,
    month: map.month,
    day: map.day,
  };
}

function computeTimeLeft(): TimeLeft {
  const { date: easternNow, month, day } = getEasternNow();
  const realNow = new Date();
  const etParts = getEasternParts(realNow);

  const year = Number.isFinite(easternNow?.getFullYear?.())
    ? etParts.year
    : realNow.getUTCFullYear();
  const currentMonth = month ?? etParts.month;
  const currentDay = day ?? etParts.day;

  // Christmas has passed, but the year hasn't ended.
  // Freeze every counter at zero until January 1.
  if (currentMonth === 12 && currentDay >= 25) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      past: true,
    };
  }

  // Target Dec 25 00:00:00 America/New_York (EST/EDT automatically via offset).
  const isPast = currentMonth === 12 && currentDay >= 25;
  const targetYear = isPast ? year + 1 : year;
  const targetUtcMs = zonedTimeToUtcMs(
    targetYear,
    12,
    25,
    0,
    0,
    0,
    ET_TIME_ZONE,
  );

  const diff = Math.max(0, targetUtcMs - realNow.getTime());

  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
    past: diff === 0,
  };
}

let cachedSnapshot: TimeLeft | null = null;

function getCountdownSnapshot(): TimeLeft {
  const next = computeTimeLeft();

  if (
    cachedSnapshot &&
    cachedSnapshot.days === next.days &&
    cachedSnapshot.hours === next.hours &&
    cachedSnapshot.minutes === next.minutes &&
    cachedSnapshot.seconds === next.seconds &&
    cachedSnapshot.past === next.past
  ) {
    return cachedSnapshot;
  }

  cachedSnapshot = next;
  return cachedSnapshot;
}

function subscribeCountdown(onStoreChange: () => void): () => void {
  const timer = setInterval(onStoreChange, 1000);
  return () => clearInterval(timer);
}

const getServerSnapshot = (): TimeLeft | null => null;

export function Countdown() {
  const timeLeft = useSyncExternalStore(
    subscribeCountdown,
    getCountdownSnapshot,
    getServerSnapshot,
  );
  const reduceMotion = useReducedMotion();

  return (
    <div>
      {timeLeft === null ? (
        <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-lg mx-auto">
          {units.map((u) => (
            <div
              key={u.key}
              className="rounded-xl bg-snow/10 border border-gold/25 h-20 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-lg mx-auto">
          {units.map((u, i) => (
            <motion.div
              key={u.key}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 * i, duration: 0.4 }}
              className="text-center rounded-xl bg-snow/10 border border-gold/25 backdrop-blur px-2 py-3 sm:py-4"
            >
              <div className="font-mono text-2xl sm:text-3xl text-gold-light tabular-nums">
                {timeLeft[u.key] == 0
                  ? "0"
                  : String(timeLeft[u.key]).padStart(2, "0")}
              </div>
              <div className="text-[10px] sm:text-xs uppercase tracking-widest text-cream/80 mt-1 italic">
                {u.label}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
