'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import LiquidMagneticButton from '@/components/atoms/LiquidMagneticButton';

export default function LiquidTextHero() {
  const [isHovered, setIsHovered] = useState(false);
  const [displacementScale, setDisplacementScale] = useState(0);
  const [baseFreq, setBaseFreq] = useState(0.012);
  const scaleRef = useRef(0);
  const freqRef = useRef(0.012);
  const requestRef = useRef<number | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);
  const prismLeftY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const prismRightY = useTransform(scrollYProgress, [0, 1], [0, 95]);

  // Animate liquid wave distortion smoothly using refs so it never stalls mid-decay
  useEffect(() => {
    if (prefersReducedMotion) {
      scaleRef.current = 0;
      freqRef.current = 0.012;
      return;
    }

    const targetScale = isHovered ? 42 : 0;
    const targetFreq = isHovered ? 0.032 : 0.012;

    const animate = () => {
      const sDiff = targetScale - scaleRef.current;
      const fDiff = targetFreq - freqRef.current;

      const nextScale = Math.abs(sDiff) < 0.35 ? targetScale : scaleRef.current + sDiff * 0.14;
      const nextFreq = Math.abs(fDiff) < 0.0005 ? targetFreq : freqRef.current + fDiff * 0.14;

      scaleRef.current = nextScale;
      freqRef.current = nextFreq;
      setDisplacementScale(nextScale);
      setBaseFreq(nextFreq);

      if (nextScale !== targetScale || nextFreq !== targetFreq) {
        requestRef.current = requestAnimationFrame(animate);
      } else {
        requestRef.current = null;
      }
    };

    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = null;
      }
    };
  }, [isHovered, prefersReducedMotion]);

  return (
    <section
      ref={heroRef}
      className="relative w-full min-h-[calc(100vh-68px)] bg-transparent text-[var(--text-primary)] transition-colors duration-300 flex flex-col justify-between overflow-hidden px-4 sm:px-8 pt-8 pb-6 sm:pt-12 sm:pb-8 select-none"
    >
      
      {/* SVG Liquid Distortion Filter Definition */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="liquid-wave-filter" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={`${baseFreq} ${baseFreq * 1.5}`}
              numOctaves="3"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={displacementScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Background High-Tech Ambient Neon Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[20%] left-[10%] w-[500px] h-[500px] rounded-full bg-[#EC170F]/15 blur-[140px]" />
        <div className="absolute top-[40%] right-[5%] w-[600px] h-[600px] rounded-full bg-[#0B3B9B]/20 blur-[160px]" />
        <div className="absolute -bottom-[10%] left-[30%] w-[450px] h-[450px] rounded-full bg-[#EC170F]/10 blur-[120px]" />
        
        {/* Floating translucent liquid-glass prism accents in scroll parallax */}
        <motion.div
          aria-hidden="true"
          className="hidden md:block absolute top-[18%] left-[7%] w-28 h-28 rounded-3xl pointer-events-none"
          style={{
            y: prefersReducedMotion ? 0 : prismLeftY,
            rotate: 22,
            border: '1px solid rgba(236, 23, 15, 0.22)',
            background: 'linear-gradient(135deg, rgba(236,23,15,0.08), rgba(255,255,255,0.02))',
            backdropFilter: 'blur(8px)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
          }}
        />
        <motion.div
          aria-hidden="true"
          className="hidden md:block absolute bottom-[22%] right-[8%] w-36 h-36 rounded-full pointer-events-none"
          style={{
            y: prefersReducedMotion ? 0 : prismRightY,
            border: '1px solid rgba(11, 59, 155, 0.28)',
            background: 'radial-gradient(circle at 30% 30%, rgba(11,59,155,0.16), rgba(11,59,155,0.03) 70%)',
            backdropFilter: 'blur(10px)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16)',
          }}
        />
        
        {/* Subtle Background Grid Overlay */}
        <div 
          className="absolute inset-0 opacity-[0.04] dark:opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(rgba(120, 120, 120, 0.4) 1px, transparent 1px)`,
            backgroundSize: '32px 32px'
          }}
        />
      </div>

      {/* Top Tagline Pill - Positioned Comfortably Below Navbar */}
      <div className="relative z-10 w-full flex justify-center pt-8 sm:pt-12 pb-6 sm:pb-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-md transition-colors duration-300"
        >
          <span className="w-2 h-2 rounded-full bg-[#EC170F] animate-pulse" />
          <span className="text-xs font-mono tracking-widest text-[var(--text-primary)] uppercase">
            Tech Team Portfolio • 2026 Edition
          </span>
        </motion.div>
      </div>

      {/* Main Center Headline Container */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center py-2 sm:py-4 w-full">
        
        {/* Giant Ultra-Tall Condensed Headline with Scroll Depth Parallax */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative cursor-pointer group"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{
            y: prefersReducedMotion ? 0 : headlineY,
            opacity: prefersReducedMotion ? 1 : headlineOpacity,
          }}
        >
          <h1
            className="font-condensed text-[9.5vw] sm:text-[10.5vw] md:text-[11.5vw] leading-[0.84] tracking-[0.02em] font-extrabold uppercase transition-all duration-300 drop-shadow-[0_10px_30px_rgba(0,0,0,0.15)] dark:drop-shadow-[0_15px_40px_rgba(0,0,0,0.8)]"
            style={{
              filter: displacementScale > 0.5 ? 'url(#liquid-wave-filter)' : 'none',
              transform: isHovered ? 'scale(1.015)' : 'scale(1)',
              transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            <span className="metallic-text">
              CREATIVE
            </span>{' '}
            <span className="text-[#EC170F] drop-shadow-[0_0_28px_rgba(236,23,15,0.48)]">
              ENGINEERING
            </span>
            <br />
            <span className="text-[var(--text-primary)]">
              THE NEXT IDEA<span className="text-[#EC170F]">.</span>
            </span>
          </h1>

          {/* Subtitle banner (prevents orphan trailing bullet on narrow phones) */}
          <div className="mt-4 sm:mt-6 flex items-center justify-center gap-2 sm:gap-3 px-2 flex-wrap">
            <span className="hidden sm:inline-block w-2 h-2 rounded-full bg-[#0B3B9B] shrink-0" />
            <span className="font-mono text-[10.5px] sm:text-sm text-[var(--text-secondary)] tracking-wider sm:tracking-widest uppercase">
              Student-Driven Studio
            </span>
            <span className="text-[#EC170F] hidden sm:inline" aria-hidden="true">•</span>
            <span className="font-mono text-[10.5px] sm:text-sm text-[var(--text-secondary)] tracking-wider sm:tracking-widest uppercase whitespace-nowrap">
              Build • Compete • Deliver
            </span>
            <span className="hidden sm:inline-block w-2 h-2 rounded-full bg-[#EC170F] shrink-0" />
          </div>

          {/* Hero Primary & Secondary Liquid Magnetic CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 sm:mt-10 flex items-center justify-center gap-3 sm:gap-4 flex-wrap"
          >
            <LiquidMagneticButton
              href="/projects"
              variant="primary"
              style={{ padding: '13px 26px', fontSize: '0.78rem' }}
            >
              <span>EXPLORE WORK</span>
              <span aria-hidden="true">→</span>
            </LiquidMagneticButton>
            <LiquidMagneticButton
              onClick={() => window.dispatchEvent(new CustomEvent('open-quote-modal'))}
              variant="secondary"
              style={{ padding: '13px 26px', fontSize: '0.78rem', background: 'var(--bg-surface)' }}
            >
              <span>START A PROJECT</span>
            </LiquidMagneticButton>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom Row: Copyright, Centered Stamp Badge, Metadata Tags */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto grid grid-cols-1 md:grid-cols-3 items-center gap-5 pt-6 pb-4 border-t border-[var(--border-subtle)]">
        
        {/* Left: Location & Copyright */}
        <div className="flex items-center gap-3 text-[11px] sm:text-xs font-mono text-[var(--text-secondary)] whitespace-nowrap flex-wrap justify-center md:justify-start order-2 md:order-1">
          <span>© 2026 TECH TEAM</span>
          <span className="w-1 h-1 rounded-full bg-[var(--border-default)]" />
          <span className="text-[var(--text-primary)]">WE BUILD • WE COMPETE • WE DELIVER</span>
        </div>

        {/* Center: Rotating Circular Stamp Badge */}
        <div className="relative flex items-center justify-center shrink-0 order-1 md:order-2">
          <Link href="/projects" className="group relative block w-24 h-24 sm:w-28 sm:h-28" aria-label="Scroll to explore projects">
            {/* Spinning Text SVG */}
            <motion.svg
              className="w-full h-full text-[var(--text-primary)] group-hover:text-[#EC170F] transition-colors"
              viewBox="0 0 100 100"
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            >
              <path
                id="stampCirclePath"
                d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                fill="none"
              />
              <text className="text-[8.8px] font-mono font-bold tracking-[0.14em] uppercase fill-current">
                <textPath xlinkHref="#stampCirclePath" textLength="232">
                  EXPLORE WORK • TECH TEAM STUDIO •
                </textPath>
              </text>
            </motion.svg>

            {/* Inner Icon Arrow */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 rounded-full border border-[var(--border-default)] group-hover:border-[#EC170F] group-hover:bg-[#EC170F]/10 flex items-center justify-center transition-all duration-300">
                <svg className="w-4 h-4 text-[var(--text-primary)] group-hover:text-[#EC170F] group-hover:translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </div>
            </div>
          </Link>
        </div>

        {/* Right: Minimal Pill Badges */}
        <div className="flex items-center justify-center md:justify-end gap-3 sm:gap-4 text-[11px] sm:text-xs font-mono tracking-widest uppercase text-[var(--text-secondary)] order-3">
          <span className="hover:text-[#EC170F] transition-colors cursor-pointer">VISUALS</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#EC170F]" />
          <span className="hover:text-[#EC170F] transition-colors cursor-pointer">CODE</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#0B3B9B]" />
          <span className="hover:text-[#EC170F] transition-colors cursor-pointer">EXPERIENCE</span>
        </div>

      </div>

    </section>
  );
}
