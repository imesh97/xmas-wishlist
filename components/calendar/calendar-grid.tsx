"use client";

import { useMemo, useState } from "react";
import { CandyCane } from "@/components/calendar/candy-cane";
import { CalendarDayDialog } from "@/components/calendar/calendar-day-dialog";
import { getEasternNow } from "@/lib/utils";
import {
  calendarConfig,
  type CalendarDay,
  type CalendarDayWithMeta,
} from "@/config/calendar";
import { toast } from "sonner";

function computeDays(): CalendarDayWithMeta[] {
  const { month, day: today } = getEasternNow();

  return calendarConfig.days.map((day) => {
    const isDecember = month === 12;
    const locked = isDecember ? day.day > today : true; // before December, all locked
    return {
      ...day,
      locked,
      isToday: isDecember && day.day === today,
      isRevealed: isDecember && day.day <= today,
    };
  });
}

export function CalendarGrid() {
  const days = useMemo(() => computeDays(), []);
  const [selected, setSelected] = useState<CalendarDay | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  function handleOpen(day: CalendarDayWithMeta) {
    if (day.locked) {
      toast(`not yet - come back on December ${day.day}!`, {
        description: "the candy canes reveal themselves one day at a time.",
      });
      return;
    }
    setSelected(day);
    setDialogOpen(true);
  }

  return (
    <>
      <div className="relative">
        {/* soft golden glow behind the garland */}
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 30%, rgba(198,161,91,0.12), transparent 70%)",
          }}
          aria-hidden
        />

        {/* garland string */}
        <div
          className="absolute top-2 inset-x-8 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent"
          aria-hidden
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1 sm:gap-2 pt-6">
          {days.map((day) => (
            <CandyCane key={day.day} day={day} onOpen={handleOpen} />
          ))}
        </div>
      </div>

      <CalendarDayDialog
        day={selected}
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setSelected(null);
        }}
      />
    </>
  );
}
