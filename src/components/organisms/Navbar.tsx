'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import SunMoonMorphIcon from '@/components/atoms/SunMoonMorphIcon';

const navLinks = [
  { num: '01', label: 'WORK', href: '/projects', sectionId: 'work' },
  { num: '02', label: 'TEAM', href: '/team', sectionId: 'team' },
  { num: '03', label: 'EXPERTISE', href: '/#expertise', sectionId: 'expertise' },
  { num: '04', label: 'EVENTS', href: '/events', sectionId: 'events' },
  { num: '05', label: 'ABOUT', href: '/#about', sectionId: 'about' },
  { num: '06', label: 'TIMELINE', href: '/#milestones', sectionId: 'milestones' },
  { num: '07', label: 'CONTACT', href: '/contact', sectionId: 'contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, sectionId?: string) => {
    if (href === '/contact' || href === '/#contact' || sectionId === 'contact') {
      if (pathname === '/') {
        e.preventDefault();
        const element = document.getElementById('contact');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        window.dispatchEvent(new CustomEvent('open-quote-modal'));
        setMobileOpen(false);
        return;
      }
    }

    if (pathname === '/' && href.startsWith('/#')) {
      e.preventDefault();
      const targetId = href.replace('/#', '');
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    setMobileOpen(false);
  };

  return (
    <header
      style={{
        position: 'fixed',
        top: scrolled ? '12px' : 0,
        left: 0,
        right: 0,
        zIndex: mobileOpen ? 220 : 100,
        padding: scrolled ? '0 clamp(0.75rem, 2.5vw, 1.5rem)' : 0,
        pointerEvents: 'none',
        transition: 'top 0.38s cubic-bezier(0.22, 1, 0.36, 1), padding 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        className={scrolled ? 'liquid-glass-pill' : ''}
        style={{
          pointerEvents: 'auto',
          maxWidth: scrolled ? '1180px' : '1320px',
          margin: '0 auto',
          padding: scrolled ? '0 clamp(1rem, 2.5vw, 1.5rem)' : '0 clamp(1rem, 3vw, 2rem)',
          height: scrolled ? '56px' : '68px',
          borderRadius: scrolled ? '999px' : '0px',
          background: scrolled ? undefined : 'var(--bg-nav)',
          backdropFilter: scrolled ? undefined : 'blur(16px)',
          borderBottom: scrolled ? undefined : '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          transition:
            'max-width 0.42s cubic-bezier(0.22, 1, 0.36, 1), height 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.42s cubic-bezier(0.22, 1, 0.36, 1), padding 0.35s ease, box-shadow 0.35s ease',
        }}
      >
        {/* Editorial Brand / Logo */}
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            textDecoration: 'none',
          }}
        >
          <div
            style={{
              width: '10px',
              height: '10px',
              backgroundColor: '#EC170F',
              boxShadow: '0 0 10px #EC170F',
            }}
          />
          <span
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontWeight: 900,
              fontSize: '1.05rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--text-primary)',
            }}
          >
            TECH<span style={{ color: '#EC170F' }}>.</span>TEAM
          </span>
          <span
            style={{
              fontSize: '0.66rem',
              fontFamily: 'JetBrains Mono, monospace',
              color: 'var(--text-muted)',
              letterSpacing: '0.1em',
              paddingLeft: '8px',
              borderLeft: '1px solid var(--border-subtle)',
              whiteSpace: 'nowrap',
            }}
            className="hidden-studio-tag"
          >
            STUDIO
          </span>
        </Link>

        {/* Minimal Editorial Desktop Navigation Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.05rem', flexShrink: 0 }} className="hidden-mobile">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href, link.sectionId)}
                style={{
                  position: 'relative',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 4px',
                  textDecoration: 'none',
                  fontSize: '0.72rem',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  whiteSpace: 'nowrap',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  transition: 'color 0.2s ease',
                }}
                className="nav-editorial-link"
              >
                <span style={{ color: '#EC170F', fontSize: '0.65rem' }}>{link.num}</span>
                <span>{link.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="liquid-nav-active-line"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: '-2px',
                      height: '2px',
                      borderRadius: '999px',
                      background: 'linear-gradient(90deg, #EC170F, #0B3B9B)',
                      boxShadow: '0 0 10px rgba(236,23,15,0.65)',
                    }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right CTA & Theme Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
          {/* Quick CTA */}
          <Link
            href="/contact"
            onClick={(e) => handleNavClick(e, '/contact', 'contact')}
            className="editorial-btn-primary nav-cta-btn"
            style={{
              padding: '8px 14px',
              fontSize: '0.72rem',
              whiteSpace: 'nowrap',
            }}
          >
            <span>GET IN TOUCH</span>
            <ArrowUpRight size={13} />
          </Link>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            style={{
              width: '36px',
              height: '36px',
              flexShrink: 0,
              background: 'transparent',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <SunMoonMorphIcon theme={theme} size={18} />
          </button>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              width: '36px',
              height: '36px',
              flexShrink: 0,
              background: 'none',
              border: '1px solid var(--border-subtle)',
              cursor: 'pointer',
              color: 'var(--text-primary)',
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            className="mobile-menu-btn"
            aria-label="Toggle Navigation Menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="liquid-glass-pill"
            style={{
              pointerEvents: 'auto',
              margin: '10px clamp(0.75rem, 2.5vw, 1.5rem) 0',
              borderRadius: '20px',
              padding: '1.25rem 1.5rem 1.5rem',
              position: 'relative',
              zIndex: 230,
            }}
          >
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href, link.sectionId)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 0',
                  textDecoration: 'none',
                  color: 'var(--text-primary)',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <span style={{ color: '#EC170F' }}>{link.num}</span>
                <span>{link.label}</span>
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={(e) => handleNavClick(e, '/contact', 'contact')}
              className="editorial-btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '1.25rem', padding: '12px 18px', fontSize: '0.78rem' }}
            >
              <span>GET IN TOUCH</span>
              <ArrowUpRight size={14} />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .nav-editorial-link:hover {
          color: #EC170F !important;
        }
        @media (min-width: 1180px) {
          .hidden-mobile { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
        }
        @media (max-width: 1179px) {
          .hidden-mobile { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
        @media (max-width: 1279px) {
          .hidden-studio-tag { display: none !important; }
        }
        @media (max-width: 520px) {
          .nav-cta-btn { display: none !important; }
        }
      `}</style>
    </header>
  );
}
