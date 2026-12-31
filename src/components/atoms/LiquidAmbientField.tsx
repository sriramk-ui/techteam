'use client';

import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export default function LiquidAmbientField() {
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);

  const springX = useSpring(mouseX, { stiffness: 65, damping: 24, mass: 0.6 });
  const springY = useSpring(mouseY, { stiffness: 65, damping: 24, mass: 0.6 });

  const { scrollYProgress } = useScroll();
  const orbOneY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const orbTwoY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX - 320);
      mouseY.set(e.clientY - 320);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mouseX, mouseY, prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="liquid-ambient-field"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Slowly flowing red editorial liquid aurora */}
      <motion.div
        className="liquid-aurora-orb liquid-aurora-red"
        style={{ y: prefersReducedMotion ? 0 : orbOneY }}
      />

      {/* Slowly flowing royal/electric blue liquid aurora */}
      <motion.div
        className="liquid-aurora-orb liquid-aurora-blue"
        style={{ y: prefersReducedMotion ? 0 : orbTwoY }}
      />

      {/* Delicate electric center mist */}
      <div className="liquid-aurora-orb liquid-aurora-electric" />

      {/* GPU-accelerated spring mouse-following specular light reflection */}
      {!prefersReducedMotion && (
        <motion.div
          className="liquid-cursor-light"
          style={{
            x: springX,
            y: springY,
          }}
        />
      )}
    </div>
  );
}
