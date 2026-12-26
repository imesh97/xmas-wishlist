"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion, useReducedMotion } from "framer-motion";
import {
  Music,
  Sparkles,
  Gift,
  Mail,
  Megaphone,
  ExternalLink,
} from "lucide-react";
import type { CalendarDay } from "@/config/calendar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  day: CalendarDay | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const typeConfig = {
  playlist: { icon: Music, label: "The playlist" },
  trivia: { icon: Sparkles, label: "Christmas trivia" },
  activity: { icon: Gift, label: "Holi-day activity" },
  message: { icon: Mail, label: "A little message" },
  announcement: { icon: Megaphone, label: "Festive announcement" },
} as const;

export function CalendarDayDialog({ day, open, onOpenChange }: Props) {
  const reduceMotion = useReducedMotion();

  if (!day) return null;

  const config = typeConfig[day.contentType];
  const Icon = config.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-forest-dark border-gold/40 border-[1.5px] overflow-hidden">
        {reduceMotion ? (
          <DialogContentInner
            day={day}
            icon={Icon}
            label={config.label}
            onOpenChange={onOpenChange}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
          >
            <DialogContentInner
              day={day}
              icon={Icon}
              label={config.label}
              onOpenChange={onOpenChange}
            />
          </motion.div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DialogContentInner({
  day,
  icon: Icon,
  label,
}: {
  day: CalendarDay;
  icon: typeof Music;
  label: string;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <div className="relative">
      {/* punched-tag hole */}
      <div className="flex justify-center mb-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest text-gold border-4 border-gold/50 shadow-card">
          <Icon className="h-5 w-5" />
        </span>
      </div>

      <DialogHeader className="text-center space-y-1">
        <p className="text-xs uppercase tracking-[0.25em] text-gold-dark font-semibold">
          <span className="sm:hidden">—</span> December {day.day} —{" "}
          <br className="sm:hidden" />
          {label}
        </p>
        <DialogTitle className="font-display text-2xl text-cream font-black">
          {day.title}
        </DialogTitle>
        <DialogDescription className="text-sm text-cream/40 leading-relaxed -mt-1">
          &quot;{day.description}&quot;
        </DialogDescription>
      </DialogHeader>

      {day.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={day.imageUrl}
          alt={day.title}
          className="mt-4 w-full rounded-xl border border-gold/30 object-cover"
        />
      )}

      {day.externalUrl && (
        <a
          href={day.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants(),
            "mt-5 w-full bg-berry hover:bg-berry-dark text-snow",
          )}
        >
          <ExternalLink className="mr-2 h-4 w-4" />
          {day.urlLabel ?? "open link"}
        </a>
      )}
    </div>
  );
}
