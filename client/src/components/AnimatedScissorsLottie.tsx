import React from 'react';
import Lottie from 'react-lottie-player';
import scissorsJson from '@/lotties/scissors.json'; // path to the file you downloaded

export default function AnimatedScissorsLottie() {
  return (
    <Lottie
      play
      loop
      animationData={scissorsJson}
      style={{ width: 120, height: 120 }}
      className="mx-auto"
      aria-hidden="true"
    />
  );
}
