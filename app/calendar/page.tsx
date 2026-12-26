import { Suspense } from "react";
import type { Metadata } from "next";
import { Countdown } from "@/components/hub/countdown";
import { FallingSnow } from "@/components/layout/falling-snow";
import { CalendarGrid } from "@/components/calendar/calendar-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, Rocket } from "lucide-react";

export const metadata: Metadata = {
  title: "calendar",
  description:
    "twenty-four candy canes, one for every day until christmas. open each day's surprise.",
};

function CountdownFallback() {
  return (
    <div className="grid grid-cols-4 gap-3 max-w-xl mx-auto">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-20 rounded-xl bg-forest/80 border border-gold/20"
        />
      ))}
    </div>
  );
}

function CalendarGridFallback() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 sm:gap-4">
      {Array.from({ length: 24 }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-28 rounded-2xl bg-forest/80 border border-gold/20"
        />
      ))}
    </div>
  );
}

export default function CalendarPage() {
  return (
    <div className="relative bg-forest-dark min-h-screen overflow-x-clip">
      {/* twinkling light string across the top */}
      <div
        className="absolute inset-x-0 top-0 flex justify-around px-6 pt-3 pointer-events-none"
        aria-hidden
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full animate-twinkle"
            style={{
              background: i % 2 === 0 ? "#C6A15B" : "#A83232",
              animationDelay: `${(i % 6) * 0.5}s`,
            }}
          />
        ))}
      </div>

      <FallingSnow />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 py-14 sm:pt-20 sm:pb-16">
        {/* Heading */}
        <div className="text-center space-y-5 mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-light flex items-center justify-center gap-2">
            <CalendarDays className="h-4 w-4" />
            ADVENT CALENDAR
            <CalendarDays className="h-4 w-4" />
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-snow text-balance">
            ~ the candy canes ~
          </h1>
          <p className="text-sm sm:text-base text-cream/60 max-w-md mx-auto">
            <span className="text-red-500">cum.</span>{" "}
            <span className="text-cream/60">cum.</span>{" "}
            <span className="text-red-500">cum.</span>{" "}
            <span className="text-cream/60">cum.</span>{" "}
            <span className="text-red-500">cum.</span>{" "}
            <span className="text-cream/60">cum.</span>{" "}
            <span className="text-red-500">cum.</span>{" "}
            <span className="text-cream/60">cum.</span>{" "}
            <span className="text-red-500 hidden sm:inline">cum.</span>{" "}
            <span className="text-cream/60 hidden sm:inline">cum.</span>{" "}
            <span className="text-red-500 hidden sm:inline">cum.</span>
          </p>
        </div>

        {/* Countdown */}
        <div className="mb-14">
          <Suspense fallback={<CountdownFallback />}>
            <Countdown />
          </Suspense>
        </div>

        {/* Candy canes */}
        <Suspense fallback={<CalendarGridFallback />}>
          <CalendarGrid />
        </Suspense>

        <p className="mt-8 text-center text-xs text-cream/40 flex items-center justify-center gap-2">
          <Rocket className="h-3 w-3" />
          come back for the next treat
          <Rocket className="h-3 w-3" />
        </p>
      </div>
    </div>
  );
}
