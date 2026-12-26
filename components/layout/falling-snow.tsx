"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Flake = {
  id: number;
  left: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
};

export function FallingSnow({ count = 36 }: { count?: number }) {
  const reduceMotion = useReducedMotion();
  const [flakes, setFlakes] = useState<Flake[]>([]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setFlakes(
        Array.from({ length: count }, (_, flakeId) => ({
          id: flakeId,
          left: Math.random() * 100,
          size: 3 + Math.random() * 4,
          opacity: 0.3 + Math.random() * 0.45,
          duration: 8 + Math.random() * 10,
          delay: -(Math.random() * 12),
        })),
      );
    });

    return () => cancelAnimationFrame(id);
  }, [count]);

  if (reduceMotion || flakes.length === 0) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {flakes.map((flake) => (
        <motion.span
          key={flake.id}
          className="absolute rounded-full bg-snow"
          style={{
            left: `${flake.left}%`,
            top: -10,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
          }}
          animate={{ y: ["0vh", "110vh"] }}
          transition={{
            duration: flake.duration,
            delay: flake.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}
