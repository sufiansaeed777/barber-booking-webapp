// src/components/BarberPoleAnimation.tsx
import React from 'react';
import { motion } from 'framer-motion';

function BarberPoleAnimation() {
  return (
    <motion.div
      className="relative"
      whileHover={{ scale: 1.1 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      {/* Pole container */}
      <div className="relative w-3 h-8 rounded-full overflow-hidden shadow-lg">
        {/* Animated stripes */}
        <div className="barber-pole-bg absolute inset-0"></div>
        
        {/* Glass effect overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent"></div>
        
        {/* Top cap */}
        <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-4 h-2 bg-gray-300 rounded-t-full shadow-sm"></div>
        
        {/* Bottom cap */}
        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-4 h-2 bg-gray-300 rounded-b-full shadow-sm"></div>
      </div>
      
      {/* Glow effect */}
      <div className="absolute inset-0 blur-sm opacity-60">
        <div className="barber-pole-bg w-full h-full rounded-full"></div>
      </div>
    </motion.div>
  );
}

export default BarberPoleAnimation;