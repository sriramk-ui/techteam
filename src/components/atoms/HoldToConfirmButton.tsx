'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Check } from 'lucide-react';

interface HoldToConfirmButtonProps {
  onConfirm: () => void | Promise<void>;
  label?: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  duration?: number;
  variant?: 'button' | 'icon';
  color?: string;
  bg?: string;
  borderColor?: string;
  icon?: React.ReactNode;
  size?: number;
  disabled?: boolean;
  title?: string;
  ariaLabel?: string;
  style?: React.CSSProperties;
  className?: string;
}

export default function HoldToConfirmButton({
  onConfirm,
  label = 'Hold to Delete',
  holdingLabel = 'Keep Holding...',
  confirmedLabel = 'Deleted',
  duration = 950,
  variant = 'button',
  color = '#fca5a5',
  bg = 'rgba(239, 68, 68, 0.1)',
  borderColor = 'rgba(239, 68, 68, 0.35)',
  icon,
  size = 28,
  disabled = false,
  title,
  ariaLabel,
  style,
  className = '',
}: HoldToConfirmButtonProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const confirmedRef = useRef(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelFrame = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cancelFrame();
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const triggerConfirm = useCallback(async () => {
    if (confirmedRef.current) return;
    confirmedRef.current = true;
    setHolding(false);
    setProgress(1);
    setConfirmed(true);
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(35);
      }
    } catch {
      // Ignore vibration errors
    }

    await onConfirm();

    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      confirmedRef.current = false;
      setConfirmed(false);
      setProgress(0);
    }, 900);
  }, [onConfirm]);

  const startHold = useCallback(
    (e?: React.SyntheticEvent) => {
      if (e) e.stopPropagation();
      if (disabled || confirmedRef.current) return;
      cancelFrame();
      setHolding(true);
      setShowHint(true);
      startTimeRef.current = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTimeRef.current;
        const pct = Math.min(elapsed / duration, 1);
        setProgress(pct);
        if (pct >= 1) {
          cancelFrame();
          triggerConfirm();
        } else {
          rafRef.current = requestAnimationFrame(tick);
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [disabled, duration, triggerConfirm]
  );

  const endHold = useCallback((e?: React.SyntheticEvent) => {
    if (e) e.stopPropagation();
    if (confirmedRef.current) return;
    cancelFrame();
    setHolding(false);
    setProgress(0);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      startHold(e);
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      endHold(e);
    }
  };

  if (variant === 'icon') {
    const r = (size - 4) / 2;
    const circumference = 2 * Math.PI * r;
    const dashOffset = circumference * (1 - progress);

    return (
      <div
        style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
        onMouseEnter={() => setShowHint(true)}
        onMouseLeave={() => {
          setShowHint(false);
          endHold();
        }}
      >
        <AnimatePresence>
          {(holding || showHint) && !confirmed && (
            <motion.span
              initial={{ opacity: 0, y: 4, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 2, scale: 0.9 }}
              transition={{ duration: 0.14 }}
              style={{
                position: 'absolute',
                bottom: 'calc(100% + 6px)',
                right: 0,
                padding: '3px 7px',
                borderRadius: '4px',
                fontSize: '0.62rem',
                fontFamily: 'JetBrains Mono, monospace',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                color: '#FFFFFF',
                background: holding ? '#EC170F' : 'rgba(7, 6, 14, 0.92)',
                border: `1px solid ${holding ? '#EC170F' : 'rgba(236, 23, 15, 0.45)'}`,
                boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
                pointerEvents: 'none',
                zIndex: 40,
              }}
            >
              {holding ? `${Math.round(progress * 100)}%` : 'HOLD'}
            </motion.span>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          disabled={disabled}
          title={title || 'Hold to delete'}
          aria-label={ariaLabel || title || 'Hold to delete'}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerLeave={endHold}
          onPointerCancel={endHold}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          animate={{
            scale: holding ? 0.9 : confirmed ? [1.14, 1] : 1,
          }}
          transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          className={className}
          style={{
            position: 'relative',
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: '7px',
            border: `1px solid ${confirmed ? '#10b981' : holding ? '#EC170F' : borderColor}`,
            background: confirmed ? 'rgba(16, 185, 129, 0.22)' : holding ? 'rgba(236, 23, 15, 0.26)' : bg,
            color: confirmed ? '#6ee7b7' : holding ? '#FFFFFF' : color,
            cursor: disabled ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            userSelect: 'none',
            WebkitUserSelect: 'none',
            touchAction: 'none',
            boxShadow: holding ? '0 0 16px rgba(236, 23, 15, 0.5)' : 'none',
            transition: 'background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease',
            ...style,
          }}
        >
          {/* SVG circular hold progress ring */}
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            style={{
              position: 'absolute',
              inset: 0,
              transform: 'rotate(-90deg)',
              pointerEvents: 'none',
            }}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={confirmed ? '#10b981' : '#EC170F'}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                opacity: holding || confirmed ? 1 : 0,
                transition: holding ? 'none' : 'opacity 0.15s ease, stroke-dashoffset 0.18s ease',
              }}
            />
          </svg>

          {confirmed ? <Check size={Math.max(11, Math.round(size * 0.44))} /> : icon ?? <Trash2 size={Math.max(11, Math.round(size * 0.43))} />}
        </motion.button>
      </div>
    );
  }

  // Full pill / button variant with liquid horizontal fill progress
  return (
    <motion.button
      type="button"
      disabled={disabled}
      title={title || label}
      aria-label={ariaLabel || label}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={startHold}
      onPointerUp={endHold}
      onPointerLeave={endHold}
      onPointerCancel={endHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      animate={{
        scale: holding ? 0.96 : confirmed ? [1.04, 1] : 1,
      }}
      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
      className={className}
      style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '7px',
        padding: '8px 14px',
        borderRadius: '6px',
        border: `1px solid ${confirmed ? '#10b981' : holding ? '#EC170F' : borderColor}`,
        background: confirmed ? 'rgba(16, 185, 129, 0.18)' : bg,
        color: confirmed ? '#6ee7b7' : holding ? '#FFFFFF' : color,
        fontSize: '0.75rem',
        fontFamily: 'JetBrains Mono, monospace',
        fontWeight: 700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        cursor: disabled ? 'not-allowed' : 'pointer',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        touchAction: 'none',
        boxShadow: holding ? '0 0 22px rgba(236, 23, 15, 0.42)' : 'none',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease, color 0.15s ease',
        ...style,
      }}
    >
      {/* Flowing progress fill */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: 'left center',
          transform: `scaleX(${progress})`,
          background: confirmed
            ? 'linear-gradient(90deg, #10b981, #059669)'
            : 'linear-gradient(90deg, #C4120B, #EC170F, #FF4D4D)',
          opacity: confirmed ? 0.3 : 0.85,
          transition: holding ? 'none' : 'transform 0.2s ease-out',
          pointerEvents: 'none',
        }}
      />

      <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
        {confirmed ? <Check size={13} /> : icon ?? <Trash2 size={13} />}
        <span>
          {confirmed
            ? confirmedLabel
            : holding
              ? `${holdingLabel} ${Math.round(progress * 100)}%`
              : label}
        </span>
      </span>
    </motion.button>
  );
}
