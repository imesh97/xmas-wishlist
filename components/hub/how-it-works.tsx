"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  UserPlus,
  ListChecks,
  Share2,
  Sparkles,
  Activity,
  Mouth,
  BowlChopsticks,
  Wine,
  Martini,
  Heart,
} from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    number: "01",
    title: "join brazzers forever",
    description:
      "sign in using Google and join my army of private wish-makers.",
  },
  {
    icon: ListChecks,
    number: "02",
    title: "create your wishlist",
    description:
      "create as many wishlists as you like and fill me with things you'd love.",
  },
  {
    icon: Share2,
    number: "03",
    title: "share the magic",
    description:
      "flex this to your friends. they will love it. i promise. don't tell them about me.",
  },
];

export function HowItWorks() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-16 sm:pt-12 sm:pb-12 overflow-x-clip">
      <div
        className="pointer-events-none absolute bottom-1/2 right-1/2 h-48 w-48 rounded-full bg-gold/10 blur-3xl"
        aria-hidden
      />
      {/* garland string */}
      <div
        className="top-2 inset-x-8 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent mb-16 sm:mb-20"
        aria-hidden
      />
      <div className="text-center space-y-3 mb-10 sm:mb-14">
        <p className="text-xs uppercase tracking-[0.25em] text-snow flex items-center justify-center gap-2">
          <Heart className="h-3.5 w-3.5 mr-1" />
          Hot... it works!
          <Heart className="h-3.5 w-3.5" />
        </p>
        <h2 className="font-display text-2xl sm:text-4xl text-gold-light">
          three little steps, to a perfect you.
        </h2>
      </div>
      <div className="grid gap-6 sm:grid-cols-3">
        {steps.map((step, i) => (
          <motion.div
            key={step.number}
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: i * 0.15, duration: 0.5 }}
            className="group relative min-w-0 overflow-hidden rounded-2xl bg-forest/80 border border-gold/25 hover:border-gold/45 p-6 sm:p-8 shadow-card hover:shadow-card-hover transition-all cursor-pointer"
          >
            <div
              className="pointer-events-none absolute top-0 left-1/3 h-56 w-56 rounded-full bg-gold/10 blur-3xl"
              aria-hidden
            />
            <div className="relative">
              <div className="flex items-start justify-between mb-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-dark/70 border border-gold/30 text-gold-light group-hover:bg-gold-dark/80 group-hover:border-gold-dark group-hover:text-snow transition-colors">
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="font-display text-3xl text-gold-light">
                  {step.number}
                </span>
              </div>
              <h3 className="font-display text-xl text-snow mb-2 break-words">
                {step.title}
              </h3>
              <p className="text-sm text-cream/75 leading-relaxed break-words">
                {step.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
      {/* garland string */}
      <div
        className="mt-16 sm:mt-21 top-2 inset-x-8 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent"
        aria-hidden
      />
    </section>
  );
}
