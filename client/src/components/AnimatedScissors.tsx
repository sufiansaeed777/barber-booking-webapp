import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * A barber‑shop scissors loop built entirely with SVG + Framer Motion.
 * • The blades rotate open → close → open (2 s loop)
 * • Works out‑of‑the‑box, no external files
 * • Automatically respects “prefers‑reduced‑motion”
 */
export default function AnimatedScissors({
  size = 120,
  stroke = '#ffffff',
}: {
  size?: number;
  stroke?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const bladeVariants = {
    open:  { rotate:  25 },
    close: { rotate: -10 },
  };

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      stroke={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="6"
      aria-hidden="true"
    >
      {/* --- pivot pin --- */}
      <circle cx="50" cy="50" r="5" fill={stroke} stroke="none" />

      {/* --- lower blade --- */}
      <motion.line
        x1="50" y1="50" x2="90" y2="20"
        variants={bladeVariants}
        initial="open"
        animate={prefersReducedMotion ? 'open' : 'close'}
        transition={{ repeat: Infinity, repeatType: 'mirror', duration: 1.0, ease: 'easeInOut' }}
        transformOrigin="50px 50px"
      />

      {/* --- upper blade --- */}
      <motion.line
        x1="50" y1="50" x2="90" y2="80"
        variants={bladeVariants}
        initial="close"
        animate={prefersReducedMotion ? 'close' : 'open'}
        transition={{ repeat: Infinity, repeatType: 'mirror', duration: 1.0, ease: 'easeInOut' }}
        transformOrigin="50px 50px"
      />

      {/* --- handle rings --- */}
      <circle cx="20" cy="25" r="12" />
      <circle cx="20" cy="75" r="12" />
      {/* connecting arms */}
      <line x1="28" y1="32" x2="50" y2="50" />
      <line x1="28" y1="68" x2="50" y2="50" />
    </motion.svg>
  );
}
