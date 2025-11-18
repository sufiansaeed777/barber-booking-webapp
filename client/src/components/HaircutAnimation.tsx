// src/components/HaircutAnimation.tsx
import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Hair‑cut animation:
 * • Three vertical “hair” strands.
 * • Scissors close → a small segment is sliced off.
 * • The cut piece rotates & falls with gravity, then resets (loop).
 */
export default function HaircutAnimation({
  size = 160,
  hairColor = '#714428',       // medium‑brown hair
  scissorColor = '#ffffff',    // white scissors (adapt to your theme)
}: {
  size?: number;
  hairColor?: string;
  scissorColor?: string;
}) {
  const prefersReduce = useReducedMotion();

  /* ------------ animation variants ------------ */
  const blades = {
    open:  { rotate: 25 },
    shut:  { rotate: -5 },
  };
  const cutPiece = {
    intact: { y: 0, rotate: 0, opacity: 1 },
    fall:   { y: 60, rotate: 45, opacity: 0, transition: { duration: 0.8 } },
  };

  /* ------------ SVG ------------ */
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="4"
      aria-hidden="true"
    >
      {/* hair – three strands */}
      <line x1="45" y1="15" x2="45" y2="105" stroke={hairColor} />
      <line x1="60" y1="15" x2="60" y2="105" stroke={hairColor} />
      <line x1="75" y1="15" x2="75" y2="105" stroke={hairColor} />

      {/* tiny segment that gets cut (middle strand) */}
      <motion.line
        x1="60"
        y1="50"
        x2="60"
        y2="70"
        stroke={hairColor}
        variants={cutPiece}
        initial="intact"
        animate={prefersReduce ? 'intact' : 'fall'}
        transition={{
          repeat: Infinity,
          repeatType: 'loop',
          times: [0, 0.5, 1],
          duration: 2,
          ease: 'easeInOut',
        }}
      />

      {/* scissors pivot */}
      <circle cx="30" cy="60" r="4" fill={scissorColor} stroke="none" />

      {/* upper blade */}
      <motion.line
        x1="30"
        y1="60"
        x2="80"
        y2="40"
        stroke={scissorColor}
        variants={blades}
        initial="open"
        animate={prefersReduce ? 'open' : 'shut'}
        transition={{
          repeat: Infinity,
          repeatType: 'mirror',
          duration: 1,
          ease: 'easeInOut',
        }}
        transformOrigin="30px 60px"
      />

      {/* lower blade */}
      <motion.line
        x1="30"
        y1="60"
        x2="80"
        y2="80"
        stroke={scissorColor}
        variants={blades}
        initial="shut"
        animate={prefersReduce ? 'shut' : 'open'}
        transition={{
          repeat: Infinity,
          repeatType: 'mirror',
          duration: 1,
          ease: 'easeInOut',
        }}
        transformOrigin="30px 60px"
      />

      {/* handle rings */}
      <circle cx="12" cy="40" r="10" stroke={scissorColor} />
      <circle cx="12" cy="80" r="10" stroke={scissorColor} />
      <line x1="18" y1="47" x2="30" y2="60" stroke={scissorColor} />
      <line x1="18" y1="73" x2="30" y2="60" stroke={scissorColor} />
    </motion.svg>
  );
}
