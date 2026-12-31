'use client';

import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface SunMoonMorphIconProps {
  theme: 'dark' | 'light';
  size?: number;
  accentColor?: string;
}

const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

const STARS = [
  { cx: 18.2, cy: 5.5, r: 0.9, delay: 0 },
  { cx: 20.5, cy: 10.6, r: 0.65, delay: 0.35 },
  { cx: 15.8, cy: 4.1, r: 0.55, delay: 0.7 },
];

export default function SunMoonMorphIcon({
  theme,
  size = 22,
  accentColor,
}: SunMoonMorphIconProps) {
  const prefersReducedMotion = useReducedMotion();
  const rawId = useId();
  const maskId = `sun-moon-mask-${rawId.replace(/:/g, '')}`;
  const isDark = theme === 'dark';

  // Strictly preserve existing Tech Team Studio brand palette
  const activeColor = accentColor ?? (isDark ? '#EC170F' : '#0B3B9B');
  const springTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 260, damping: 22, mass: 0.85 };

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      animate={{
        rotate: isDark ? -14 : 0,
        y: isDark && !prefersReducedMotion ? [0, -1.2, 0] : 0,
      }}
      transition={{
        rotate: springTransition,
        y: isDark && !prefersReducedMotion
          ? { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.2 },
      }}
      style={{
        overflow: 'visible',
        filter: isDark
          ? 'drop-shadow(0 0 6px rgba(236, 23, 15, 0.55))'
          : 'drop-shadow(0 0 6px rgba(11, 59, 155, 0.38))',
      }}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          {/* Sliding cutout circle carves the crescent moon seamlessly (r stays positive to avoid SVG overshoot warnings) */}
          <motion.circle
            fill="black"
            r={5.6}
            initial={false}
            animate={{
              cx: isDark ? 15.8 : 27,
              cy: isDark ? 8.2 : -3,
            }}
            transition={springTransition}
          />
        </mask>
      </defs>

      {/* Core celestial body (Sun disc <-> Crescent Moon) */}
      <motion.circle
        cx="12"
        cy="12"
        fill={activeColor}
        mask={`url(#${maskId})`}
        initial={false}
        animate={{
          r: isDark ? 6.4 : 4.8,
        }}
        transition={springTransition}
      />

      {/* Rotating & retracting sun rays */}
      <motion.g
        initial={false}
        animate={{
          rotate: !isDark && !prefersReducedMotion ? 360 : 45,
          scale: isDark ? 0.25 : 1,
          opacity: isDark ? 0 : 1,
        }}
        transition={{
          rotate:
            !isDark && !prefersReducedMotion
              ? { duration: 18, repeat: Infinity, ease: 'linear' }
              : springTransition,
          scale: springTransition,
          opacity: { duration: prefersReducedMotion ? 0 : 0.28 },
        }}
        style={{ transformOrigin: '12px 12px' }}
      >
        {RAY_ANGLES.map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const x1 = 12 + Math.cos(rad) * 7.6;
          const y1 = 12 + Math.sin(rad) * 7.6;
          const x2 = 12 + Math.cos(rad) * (isDark ? 7.6 : 10.2);
          const y2 = 12 + Math.sin(rad) * (isDark ? 7.6 : 10.2);
          return (
            <motion.line
              key={angle}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={activeColor}
              strokeWidth="1.8"
              strokeLinecap="round"
              initial={false}
              animate={{ x2, y2 }}
              transition={springTransition}
            />
          );
        })}
      </motion.g>

      {/* Subtle twinkling stars emerging in Night Mode */}
      {STARS.map((star, idx) => (
        <motion.circle
          key={idx}
          cx={star.cx}
          cy={star.cy}
          r={star.r}
          fill="#F8FAFC"
          initial={false}
          animate={
            isDark
              ? {
                  scale: prefersReducedMotion ? 1 : [0.7, 1.25, 0.7],
                  opacity: prefersReducedMotion ? 0.9 : [0.4, 1, 0.4],
                }
              : { scale: 0, opacity: 0 }
          }
          transition={
            isDark && !prefersReducedMotion
              ? {
                  scale: { duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: star.delay },
                  opacity: { duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: star.delay },
                }
              : { duration: 0.2 }
          }
          style={{ transformOrigin: `${star.cx}px ${star.cy}px` }}
        />
      ))}
    </motion.svg>
  );
}
