'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useInView, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Plus, Minus } from 'lucide-react';
import LatestProjectsShowcase from '@/components/organisms/LatestProjectsShowcase';
import LiquidTextHero from '@/components/organisms/LiquidTextHero';
import TeamCarousel from '@/components/molecules/TeamCarousel';
import EventCard from '@/components/molecules/EventCard';
import QuoteModal from '@/components/molecules/QuoteModal';
import ProjectShowcaseModal from '@/components/molecules/ProjectShowcaseModal';
import AeroShards from '@/components/atoms/AeroShards';
import TechStackTicker from '@/components/atoms/TechStackTicker';
import LiquidAmbientField from '@/components/atoms/LiquidAmbientField';

interface PortfolioProps {
  stats: {
    projectsCount: number;
    eventsCount: number;
    membersCount: number;
  };
  featuredProjects: Array<any>;
  teamMembers: Array<any>;
  recentEvents: Array<any>;
}

function AnimatedStat({
  value,
  suffix = '',
  pad = false,
  color,
  label,
}: {
  value: number;
  suffix?: string;
  pad?: boolean;
  color: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || value <= 0) return;
    const duration = 900;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  const effectiveDisplay = value <= 0 ? 0 : display;
  const formatted = pad ? String(effectiveDisplay).padStart(2, '0') : String(effectiveDisplay);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{
        padding: '1.5rem 0',
        borderLeft: '2px solid transparent',
      }}
    >
      <div
        className="editorial-display-heading"
        style={{ fontSize: 'clamp(3.2rem, 5vw, 4.5rem)', color, marginBottom: '0.35rem' }}
      >
        {formatted}
        {suffix}
      </div>
      <div className="editorial-metadata">{label}</div>
    </motion.div>
  );
}

const sectionReveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
};

export default function LandingPageClient({
  stats,
  featuredProjects = [],
  teamMembers = [],
  recentEvents = [],
}: PortfolioProps) {
  const [windowDimensions, setWindowDimensions] = useState({ w: 1200, h: 800 });

  // Modal states
  const [isQuoteModalOpen, setQuoteModalOpen] = useState<boolean>(false);
  const [quoteService, setQuoteService] = useState<string>('Custom Web Apps & SaaS');
  const [showcaseProject, setShowcaseProject] = useState<any | null>(null);

  // Interactive expanded expertise state
  const [expandedCategory, setExpandedCategory] = useState<number>(0);

  // Scroll-linked timeline rail
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.8', 'end 0.5'],
  });
  const railScaleY = useTransform(timelineProgress, [0, 1], [0, 1]);

  useEffect(() => {
    const handleResize = () => {
      setWindowDimensions({ w: window.innerWidth, h: window.innerHeight });
    };

    const handleOpenQuote = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.service) {
        setQuoteService(customEvent.detail.service);
      }
      setQuoteModalOpen(true);
    };

    const initRaf = requestAnimationFrame(handleResize);
    window.addEventListener('resize', handleResize);
    window.addEventListener('open-quote-modal', handleOpenQuote);
    return () => {
      cancelAnimationFrame(initRaf);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('open-quote-modal', handleOpenQuote);
    };
  }, []);

  const expertiseCategories = [
    {
      num: '01',
      title: 'WEB ENGINEERING',
      desc: 'High-performance Next.js 16 & React 19 web applications with SSR, edge caching, and atomic design systems.',
      tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'GraphQL'],
      accent: '#EC170F',
    },
    {
      num: '02',
      title: 'AI & MACHINE LEARNING',
      desc: 'Autonomous agent frameworks, LLM integrations, fine-tuned Python pipelines, and predictive analytics tools.',
      tech: ['Python', 'PyTorch', 'OpenAI', 'LangChain', 'Vector DBs'],
      accent: '#0B3B9B',
    },
    {
      num: '03',
      title: 'DATA & CLOUD SYSTEMS',
      desc: 'Scalable MongoDB document architectures, Mongoose ORM, microservices, and automated CI/CD pipelines.',
      tech: ['MongoDB', 'Docker', 'AWS', 'Redis', 'Node.js'],
      accent: '#EC170F',
    },
    {
      num: '04',
      title: 'UI / UX & CREATIVE DIRECTION',
      desc: 'Editorial visual systems, motion design, micro-interactions, dark mode palettes, and responsive grid layouts.',
      tech: ['Figma', 'Framer Motion', 'Editorial Grid', 'Design Tokens'],
      accent: '#0B3B9B',
    },
    {
      num: '05',
      title: 'APP DEVELOPMENT',
      desc: 'Cross-platform progressive web apps and mobile solutions built for speed, offline support, and security.',
      tech: ['PWA', 'React Native', 'REST API', 'JWT Security'],
      accent: '#EC170F',
    },
    {
      num: '06',
      title: '3D WEBGL & INTERACTIVE',
      desc: 'Custom Three.js shaders, 3D particle fields, interactive canvas visuals, and scroll-driven WebGL experiences.',
      tech: ['Three.js', 'WebGL', 'GLSL Shaders', 'Canvas API'],
      accent: '#0B3B9B',
    },
  ];

  const timelineMilestones = [
    { year: '2024', title: 'FOUNDATION & FIRST MILESTONE', desc: 'Tech Team established as an elite student-driven engineering studio. Shipped 5 core web platforms.' },
    { year: '2025', title: 'NATIONAL EXPANSION & HACKATHONS', desc: 'Won 5+ national hackathons and expanded engineering capabilities into AI agents & 3D WebGL.' },
    { year: '2026', title: 'NEXT-GEN DIGITAL PRODUCTS', desc: 'Scaling full-stack SaaS platforms, enterprise client projects, and high-impact digital experiences.' },
  ];

  return (
    <div style={{ minHeight: '100vh', position: 'relative', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      {/* 3D WebGL AeroShards Background Layer */}
      <AeroShards
        backgroundColor="transparent"
        shardColor="#EC170F"
        accentColor="#0B3B9B"
        placement="full"
        density={windowDimensions.w < 768 ? 0.55 : 1.15}
        shardSize={1.0}
        speed={0.8}
        spin={0.8}
        interaction="repel"
        interactionRadius={2.8}
        interactionStrength={0.6}
      />

      {/* Grid Overlay */}
      <div className="grid-bg" style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />

      {/* Next-Gen Liquid Ambient Auroras + GPU Spring Cursor Light */}
      <LiquidAmbientField />

      {/* HERO SECTION */}
      <LiquidTextHero />

      {/* Marquee Ticker Strip */}
      <TechStackTicker />

      {/* 01 — WORK / PROJECTS SECTION */}
      <section
        id="work"
        style={{
          position: 'relative',
          zIndex: 1,
          padding: 'clamp(4rem, 7vw, 7rem) clamp(1.25rem, 3vw, 2rem)',
          maxWidth: '1320px',
          margin: '0 auto',
        }}
      >
        <motion.div {...sectionReveal} style={{ marginBottom: '3.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
            <span className="editorial-section-number">01 — WORK</span>
            <span style={{ height: '1px', width: '50px', background: '#EC170F' }} />
          </div>
          <h2
            className="editorial-display-heading"
            style={{ fontSize: 'clamp(2.4rem, 6vw, 5rem)' }}
          >
            SELECTED <span style={{ color: '#EC170F' }}>PROJECTS.</span>
          </h2>
        </motion.div>

        <LatestProjectsShowcase
          projects={featuredProjects}
          totalCount={stats?.projectsCount || 0}
          onProjectClick={(p) => setShowcaseProject(p)}
        />
      </section>

      <div style={{ padding: '0 clamp(1.25rem, 3vw, 2rem)' }}>
        <hr className="editorial-hr-constrained" />
      </div>

      {/* 02 — TEAM / PEOPLE SECTION */}
      <section
        id="team"
        style={{
          position: 'relative',
          zIndex: 1,
          padding: 'clamp(4rem, 6vw, 6rem) clamp(1.25rem, 3vw, 2rem)',
          maxWidth: '1320px',
          margin: '0 auto',
        }}
      >
        <motion.div
          {...sectionReveal}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '2rem',
            marginBottom: '3.5rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
              <span className="editorial-section-number">02 — PEOPLE</span>
              <span style={{ height: '1px', width: '50px', background: '#EC170F' }} />
            </div>
            <h2
              className="editorial-display-heading"
              style={{ fontSize: 'clamp(2.4rem, 6vw, 5rem)' }}
            >
              MEET THE <span style={{ color: '#EC170F' }}>TEAM.</span>
            </h2>
          </div>

          <Link href="/team" className="editorial-btn-secondary">
            <span>VIEW ALL ({stats?.membersCount || teamMembers.length})</span>
            <ArrowRight size={14} />
          </Link>
        </motion.div>

        {teamMembers.length > 0 && <TeamCarousel members={teamMembers} />}
      </section>

      <div style={{ padding: '0 clamp(1.25rem, 3vw, 2rem)' }}>
        <hr className="editorial-hr-constrained" />
      </div>

      {/* 03 — EXPERTISE / TECHNOLOGY SECTION */}
      <section
        id="expertise"
        style={{
          position: 'relative',
          zIndex: 1,
          padding: 'clamp(4rem, 6vw, 6rem) clamp(1.25rem, 3vw, 2rem)',
          maxWidth: '1320px',
          margin: '0 auto',
        }}
      >
        <motion.div {...sectionReveal} style={{ marginBottom: '3.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
            <span className="editorial-section-number">03 — EXPERTISE</span>
            <span style={{ height: '1px', width: '50px', background: '#EC170F' }} />
          </div>
          <h2
            className="editorial-display-heading"
            style={{ fontSize: 'clamp(2.2rem, 5.5vw, 4.5rem)', maxWidth: '1000px' }}
          >
            WE BUILD WITH <br />
            <span style={{ color: '#EC170F' }}>TECHNOLOGY.</span>
          </h2>
        </motion.div>

        {/* Animated Editorial Accordion */}
        <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
          {expertiseCategories.map((cat, idx) => {
            const isExpanded = expandedCategory === idx;
            return (
              <div
                key={cat.num}
                style={{
                  position: 'relative',
                  borderBottom: '1px solid var(--border-subtle)',
                  background: isExpanded ? 'var(--accent-primary-soft)' : 'transparent',
                  transition: 'background 0.25s ease',
                }}
              >
                {/* Left active geometric accent bar */}
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{ scaleY: isExpanded ? 1 : 0, opacity: isExpanded ? 1 : 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: '3px',
                    transformOrigin: 'top',
                    background: cat.accent,
                  }}
                />

                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedCategory(isExpanded ? -1 : idx)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: 'clamp(1.25rem, 3vw, 2rem) clamp(0.75rem, 2vw, 1.5rem)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(1rem, 3vw, 2rem)', minWidth: 0 }}>
                    <span
                      className="editorial-section-number"
                      style={{ fontSize: '1rem', color: isExpanded ? cat.accent : 'var(--text-muted)', transition: 'color 0.2s' }}
                    >
                      {cat.num}
                    </span>
                    <h3
                      className="editorial-display-heading"
                      style={{
                        fontSize: 'clamp(1.25rem, 3vw, 2.3rem)',
                        color: isExpanded ? cat.accent : 'var(--text-primary)',
                        transition: 'color 0.2s',
                      }}
                    >
                      {cat.title}
                    </h3>
                  </div>

                  <span
                    className="editorial-metadata"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: isExpanded ? cat.accent : 'var(--text-muted)',
                      flexShrink: 0,
                    }}
                  >
                    {isExpanded ? <Minus size={14} /> : <Plus size={14} />}
                    <span className="hidden sm:inline">{isExpanded ? 'COLLAPSE' : 'EXPAND'}</span>
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div
                        style={{
                          padding: '0 clamp(0.75rem, 2vw, 1.5rem) 2rem clamp(0.75rem, 5vw, 4.5rem)',
                          display: 'grid',
                          gridTemplateColumns: 'minmax(0, 1fr) auto',
                          gap: '2rem',
                          alignItems: 'center',
                        }}
                      >
                        <div style={{ maxWidth: '820px' }}>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.75, marginBottom: '1.5rem' }}>
                            {cat.desc}
                          </p>

                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {cat.tech.map((t) => (
                              <span
                                key={t}
                                className="editorial-chip"
                                style={{ borderColor: `${cat.accent}44` }}
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Subtle animated geometric liquid emblem */}
                        <motion.div
                          aria-hidden="true"
                          className="hidden md:flex"
                          initial={{ opacity: 0, scale: 0.7, rotate: -20 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          style={{
                            width: '88px',
                            height: '88px',
                            alignItems: 'center',
                            justifyContent: 'center',
                            position: 'relative',
                            flexShrink: 0,
                          }}
                        >
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                            style={{
                              position: 'absolute',
                              inset: 0,
                              borderRadius: '32% 68% 60% 40% / 44% 38% 62% 56%',
                              border: `1.5px solid ${cat.accent}`,
                              opacity: 0.55,
                              boxShadow: `0 0 24px ${cat.accent}35`,
                            }}
                          />
                          <motion.div
                            animate={{ rotate: -360 }}
                            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                            style={{
                              position: 'absolute',
                              inset: '14px',
                              borderRadius: '58% 42% 36% 64% / 52% 60% 40% 48%',
                              border: `1px solid ${cat.accent === '#EC170F' ? '#0B3B9B' : '#EC170F'}`,
                              opacity: 0.65,
                            }}
                          />
                          <span
                            style={{
                              fontFamily: 'JetBrains Mono, monospace',
                              fontSize: '0.78rem',
                              fontWeight: 800,
                              color: cat.accent,
                            }}
                          >
                            {cat.num}
                          </span>
                        </motion.div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* 04 — EVENTS & HACKATHONS SECTION */}
      {recentEvents.length > 0 && (
        <>
          <div style={{ padding: '0 clamp(1.25rem, 3vw, 2rem)' }}>
            <hr className="editorial-hr-constrained" />
          </div>
          <section
            id="events"
            style={{
              position: 'relative',
              zIndex: 1,
              padding: 'clamp(4rem, 6vw, 6rem) clamp(1.25rem, 3vw, 2rem)',
              maxWidth: '1320px',
              margin: '0 auto',
            }}
          >
            <motion.div
              {...sectionReveal}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                flexWrap: 'wrap',
                gap: '2rem',
                marginBottom: '3.5rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                  <span className="editorial-section-number">04 — EVENTS</span>
                  <span style={{ height: '1px', width: '50px', background: '#EC170F' }} />
                </div>
                <h2
                  className="editorial-display-heading"
                  style={{ fontSize: 'clamp(2.4rem, 6vw, 5rem)' }}
                >
                  WHERE WE <span style={{ color: '#EC170F' }}>COMPETE.</span>
                </h2>
              </div>

              <Link href="/events" className="editorial-btn-secondary">
                <span>ALL ACHIEVEMENTS</span>
                <ArrowRight size={14} />
              </Link>
            </motion.div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '1.75rem',
              }}
            >
              {recentEvents.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          </section>
        </>
      )}

      <div style={{ padding: '0 clamp(1.25rem, 3vw, 2rem)' }}>
        <hr className="editorial-hr-constrained" />
      </div>

      {/* 05 — ABOUT & STATISTICS SECTION */}
      <section
        id="about"
        style={{
          position: 'relative',
          zIndex: 1,
          padding: 'clamp(4rem, 6vw, 6rem) clamp(1.25rem, 3vw, 2rem)',
          maxWidth: '1320px',
          margin: '0 auto',
        }}
      >
        <motion.div {...sectionReveal} style={{ marginBottom: '3.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
            <span className="editorial-section-number">05 — ABOUT</span>
            <span style={{ height: '1px', width: '50px', background: '#EC170F' }} />
          </div>

          <h2
            className="editorial-display-heading"
            style={{ fontSize: 'clamp(2.3rem, 6.5vw, 5.4rem)', maxWidth: '1100px', marginBottom: '2rem' }}
          >
            <span className="metallic-text">WE DON&apos;T JUST USE TECHNOLOGY.</span> <br />
            <span style={{ color: '#EC170F', textShadow: '0 0 36px rgba(236,23,15,0.28)' }}>WE BUILD WITH IT.</span>
          </h2>

          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: 'clamp(1rem, 1.8vw, 1.15rem)',
              lineHeight: 1.8,
              maxWidth: '820px',
            }}
          >
            Tech Team is an elite student engineering collective dedicated to designing and building production-grade digital products, full-stack applications, and competitive AI systems. We bridge the gap between creative visual design and complex software architecture.
          </p>
        </motion.div>

        {/* Animated Statistics Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem 2rem',
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '1.5rem',
          }}
        >
          <AnimatedStat value={stats?.projectsCount || 0} suffix="+" color="#EC170F" label="PROJECTS SHIPPED" />
          <AnimatedStat value={stats?.membersCount || 0} pad color="var(--text-primary)" label="CORE ENGINEERS" />
          <AnimatedStat value={stats?.eventsCount || 0} suffix="+" color="#0B3B9B" label="EVENTS & HACKATHONS" />
          <AnimatedStat value={5} pad suffix="+" color="#EC170F" label="NATIONAL AWARDS" />
        </div>
      </section>

      <div style={{ padding: '0 clamp(1.25rem, 3vw, 2rem)' }}>
        <hr className="editorial-hr-constrained" />
      </div>

      {/* 06 — MILESTONES SCROLL TIMELINE SECTION */}
      <section
        id="milestones"
        style={{
          position: 'relative',
          zIndex: 1,
          padding: 'clamp(4rem, 6vw, 6rem) clamp(1.25rem, 3vw, 2rem)',
          maxWidth: '1320px',
          margin: '0 auto',
        }}
      >
        <motion.div {...sectionReveal} style={{ marginBottom: '3.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
            <span className="editorial-section-number">06 — TIMELINE</span>
            <span style={{ height: '1px', width: '50px', background: '#EC170F' }} />
          </div>
          <h2
            className="editorial-display-heading"
            style={{ fontSize: 'clamp(2.4rem, 6vw, 5rem)' }}
          >
            OUR <span style={{ color: '#EC170F' }}>MILESTONES.</span>
          </h2>
        </motion.div>

        <div ref={timelineRef} style={{ position: 'relative', paddingLeft: '28px' }}>
          {/* Base rail */}
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '6px',
              top: '16px',
              bottom: '16px',
              width: '1px',
              background: 'var(--border-subtle)',
            }}
          />
          {/* Scroll-driven active red progress rail */}
          <motion.span
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '5px',
              top: '16px',
              bottom: '16px',
              width: '3px',
              transformOrigin: 'top',
              scaleY: railScaleY,
              background: 'linear-gradient(180deg, #EC170F 0%, #0B3B9B 100%)',
              boxShadow: '0 0 14px rgba(236, 23, 15, 0.45)',
            }}
          />

          <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
            {timelineMilestones.map((m, idx) => (
              <motion.div
                key={m.year}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.48, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="timeline-row"
                style={{
                  position: 'relative',
                  padding: '2.25rem 0',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                {/* Node dot */}
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '-26px',
                    top: '2.85rem',
                    width: '9px',
                    height: '9px',
                    background: idx === 1 ? '#0B3B9B' : '#EC170F',
                    boxShadow: `0 0 12px ${idx === 1 ? 'rgba(11,59,155,0.6)' : 'rgba(236,23,15,0.65)'}`,
                  }}
                />
                <div className="editorial-display-heading" style={{ fontSize: 'clamp(2.2rem, 4vw, 2.9rem)', color: idx === 1 ? '#0B3B9B' : '#EC170F' }}>
                  {m.year}
                </div>
                <div>
                  <h3 className="editorial-display-heading" style={{ fontSize: 'clamp(1.15rem, 2.4vw, 1.5rem)', marginBottom: '0.5rem' }}>
                    {m.title}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7, margin: 0, maxWidth: '680px' }}>
                    {m.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Modals */}
      <QuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        initialService={quoteService}
      />

      <ProjectShowcaseModal
        project={showcaseProject}
        onClose={() => setShowcaseProject(null)}
      />
    </div>
  );
}
