'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type ThemeMode = 'dark' | 'light';

export interface ThemeTransitionOrigin {
  clientX: number;
  clientY: number;
}

interface ThemeContextValue {
  theme: ThemeMode;
  isTransitioning: boolean;
  setTheme: (next: ThemeMode, origin?: ThemeTransitionOrigin) => void;
  toggleTheme: (origin?: ThemeTransitionOrigin | React.MouseEvent) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface RippleWave {
  id: number;
  x: number;
  y: number;
  radius: number;
  targetTheme: ThemeMode;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [ripple, setRipple] = useState<RippleWave | null>(null);
  const waveIdRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('theme') as ThemeMode | null;
    const attrTheme = document.documentElement.getAttribute('data-theme') as ThemeMode | null;
    const initial: ThemeMode = saved === 'light' || saved === 'dark'
      ? saved
      : attrTheme === 'light' || attrTheme === 'dark'
        ? attrTheme
        : 'dark';
    document.documentElement.setAttribute('data-theme', initial);
    if (initial !== theme) {
      const raf = requestAnimationFrame(() => setThemeState(initial));
      return () => cancelAnimationFrame(raf);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const applyThemeDOM = useCallback((next: ThemeMode) => {
    setThemeState(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Ignore storage quota/privacy errors
    }
  }, []);

  const triggerThemeFlow = useCallback(
    (next: ThemeMode, origin?: ThemeTransitionOrigin) => {
      if (next === theme && document.documentElement.getAttribute('data-theme') === next) return;

      const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
      const x = origin?.clientX ?? vw - 44;
      const y = origin?.clientY ?? vh / 2;
      const maxRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Dual staggered luminous liquid ripple rings radiating from origin
      if (!prefersReducedMotion) {
        waveIdRef.current += 1;
        setRipple({ id: waveIdRef.current, x, y, radius: maxRadius, targetTheme: next });
        setIsTransitioning(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          setRipple(null);
          setIsTransitioning(false);
        }, 900);
      }

      const root = document.documentElement;
      root.style.setProperty('--theme-origin-x', `${x}px`);
      root.style.setProperty('--theme-origin-y', `${y}px`);
      root.style.setProperty('--theme-radius', `${maxRadius}px`);

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
      };

      if (doc.startViewTransition && !prefersReducedMotion) {
        root.classList.add('theme-transitioning');
        const transition = doc.startViewTransition(() => {
          applyThemeDOM(next);
        });

        transition.ready
          .then(() => {
            root.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${maxRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 720,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Fallback already handled if animation rejects
          });

        transition.finished
          .finally(() => {
            root.classList.remove('theme-transitioning');
          });
      } else {
        applyThemeDOM(next);
      }
    },
    [theme, applyThemeDOM]
  );

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin | React.MouseEvent) => {
      let coords: ThemeTransitionOrigin | undefined;
      if (origin && 'clientX' in origin && 'clientY' in origin) {
        if ('currentTarget' in origin && origin.currentTarget instanceof HTMLElement) {
          const rect = origin.currentTarget.getBoundingClientRect();
          coords = {
            clientX: origin.clientX || rect.left + rect.width / 2,
            clientY: origin.clientY || rect.top + rect.height / 2,
          };
        } else {
          coords = { clientX: origin.clientX, clientY: origin.clientY };
        }
      }
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      triggerThemeFlow(next, coords);
    },
    [theme, triggerThemeFlow]
  );

  const setTheme = useCallback(
    (next: ThemeMode, origin?: ThemeTransitionOrigin) => {
      triggerThemeFlow(next, origin);
    },
    [triggerThemeFlow]
  );

  return (
    <ThemeContext.Provider value={{ theme, isTransitioning, setTheme, toggleTheme }}>
      {children}

      {/* Dual staggered liquid ripple rings radiating from the switcher */}
      <AnimatePresence>
        {ripple && (
          <React.Fragment key={ripple.id}>
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0, opacity: 0.85 }}
              animate={{ scale: 1, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'fixed',
                left: ripple.x - ripple.radius,
                top: ripple.y - ripple.radius,
                width: ripple.radius * 2,
                height: ripple.radius * 2,
                borderRadius: '50%',
                pointerEvents: 'none',
                zIndex: 9998,
                border:
                  ripple.targetTheme === 'light'
                    ? '3px solid rgba(11, 59, 155, 0.55)'
                    : '3px solid rgba(236, 23, 15, 0.6)',
                boxShadow:
                  ripple.targetTheme === 'light'
                    ? 'inset 0 0 90px rgba(248, 250, 252, 0.32), 0 0 70px rgba(11, 59, 155, 0.25)'
                    : 'inset 0 0 90px rgba(7, 6, 14, 0.35), 0 0 70px rgba(236, 23, 15, 0.28)',
              }}
            />
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0, opacity: 0.65 }}
              animate={{ scale: 0.88, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.68, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'fixed',
                left: ripple.x - ripple.radius,
                top: ripple.y - ripple.radius,
                width: ripple.radius * 2,
                height: ripple.radius * 2,
                borderRadius: '50%',
                pointerEvents: 'none',
                zIndex: 9997,
                border:
                  ripple.targetTheme === 'light'
                    ? '1.5px solid rgba(236, 23, 15, 0.35)'
                    : '1.5px solid rgba(11, 59, 155, 0.5)',
              }}
            />
          </React.Fragment>
        )}
      </AnimatePresence>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
