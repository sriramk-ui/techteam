'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';

interface LiquidMagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  variant?: 'primary' | 'secondary';
  style?: React.CSSProperties;
  className?: string;
  ariaLabel?: string;
}

export default function LiquidMagneticButton({
  children,
  href,
  onClick,
  variant = 'primary',
  style,
  className = '',
  ariaLabel,
}: LiquidMagneticButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [sheen, setSheen] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    setOffset({
      x: (relX - 0.5) * 10,
      y: (relY - 0.5) * 8,
    });
    setSheen({
      x: Math.max(0, Math.min(100, relX * 100)),
      y: Math.max(0, Math.min(100, relY * 100)),
      active: true,
    });
  };

  const handleLeave = () => {
    setOffset({ x: 0, y: 0 });
    setSheen((prev) => ({ ...prev, active: false }));
  };

  const baseClass =
    variant === 'primary' ? 'editorial-btn-primary liquid-mag-btn' : 'editorial-btn-secondary liquid-mag-btn';

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(90px circle at ${sheen.x}% ${sheen.y}%, ${
            variant === 'primary' ? 'rgba(255,255,255,0.34)' : 'rgba(236,23,15,0.22)'
          }, transparent 70%)`,
          opacity: sheen.active ? 1 : 0,
          transition: 'opacity 0.25s ease',
        }}
      />
      <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
        {children}
      </span>
    </>
  );

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 320, damping: 20, mass: 0.6 }}
      style={{ display: 'inline-block' }}
    >
      {href ? (
        <Link
          href={href}
          onClick={onClick}
          aria-label={ariaLabel}
          className={`${baseClass} ${className}`}
          style={{ position: 'relative', overflow: 'hidden', ...style }}
        >
          {innerContent}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onClick}
          aria-label={ariaLabel}
          className={`${baseClass} ${className}`}
          style={{ position: 'relative', overflow: 'hidden', ...style }}
        >
          {innerContent}
        </button>
      )}
    </motion.div>
  );
}
