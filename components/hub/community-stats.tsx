"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Users, ListChecks, Gift, Star } from "lucide-react";
import type { CommunityStats as Stats } from "@/types";

const cards = [
  {
    key: "participants",
    label: "Participants",
    icon: Users,
    singular: "wish-maker",
  },
  {
    key: "wishlists",
    label: "Wishlists created",
    icon: ListChecks,
    singular: "wishlist",
  },
  {
    key: "items",
    label: "Wishes added",
    icon: Gift,
    singular: "wish",
  },
] as const;

export function CommunityStats({ stats }: { stats: Stats }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-forest-dark pt-0 pb-20 sm:pt-8 sm:pb-20">
      <div
        className="pointer-events-none absolute bottom-1/4 left-1/2 h-48 w-48 rounded-full bg-gold/10 blur-3xl"
        aria-hidden
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center space-y-3 mb-10">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-light flex items-center justify-center gap-2">
            <Star className="h-3.5 w-3.5 mr-1" />
            Trap gyals
            <Star className="h-3.5 w-3.5" />
          </p>
          <h2 className="font-display text-3xl sm:text-4xl text-snow">
            your swishes are multiplying!
          </h2>
        </div>

        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-3 max-w-3xl mx-auto">
          {cards.map((card, i) => (
            <motion.div
              key={card.key}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.45 }}
              className="group relative min-w-0 overflow-hidden rounded-2xl bg-forest/80 border border-gold/25 hover:border-gold/45 p-6 text-center shadow-card hover:shadow-card-hover transition-all cursor-pointer"
            >
              <div
                className="pointer-events-none absolute top-0 left-1/3 h-56 w-56 rounded-full bg-gold/10 blur-3xl"
                aria-hidden
              />
              <div className="relative">
                <card.icon className="h-6 w-6 text-gold mx-auto mb-1" />
                <div className="font-display text-4xl sm:text-5xl text-gold-light tabular-nums">
                  {stats[card.key].toLocaleString()}
                </div>
                <div className="text-xs uppercase tracking-widest text-cream/75 mt-2 italic">
                  {card.label}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
