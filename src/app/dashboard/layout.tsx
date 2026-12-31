'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import PageTransition from '@/components/atoms/PageTransition';
import { DashboardShellSkeleton } from '@/components/atoms/Skeleton';
import SunMoonMorphIcon from '@/components/atoms/SunMoonMorphIcon';
import {
  LayoutDashboard, FolderGit2, Calendar, Shield, Users,
  LogOut, ChevronRight, User, Menu, X, Mail,
} from 'lucide-react';

const sidebarLinks = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', href: '/dashboard/projects', icon: FolderGit2 },
  { label: 'Events', href: '/dashboard/events', icon: Calendar },
  { label: 'Team', href: '/dashboard/members', icon: Users },
  { label: 'Inquiries', href: '/dashboard/contact', icon: Mail },
  { label: 'Vault', href: '/vault', icon: Shield },
  { label: 'Profile', href: '/dashboard/profile', icon: User },
];

function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return <DashboardShellSkeleton />;
  }

  if (!user) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-base)' }}>
      <style>{`
        .sidebar {
          width: 240px;
          flex-shrink: 0;
          background: var(--bg-surface);
          border-right: 1px solid var(--border-subtle);
          display: flex;
          flex-direction: column;
          padding: 1.5rem 0;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
          transition: transform 0.3s ease;
          z-index: 50;
        }
        .main-layout {
          display: flex;
          flex: 1;
        }
        .mobile-header {
          display: none;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1.5rem;
          background: var(--bg-surface);
          border-bottom: 1px solid var(--border-subtle);
          position: sticky;
          top: 0;
          z-index: 40;
        }
        .mobile-overlay {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          z-index: 45;
        }
        @media (max-width: 768px) {
          .sidebar {
            position: fixed;
            transform: translateX(-100%);
          }
          .sidebar.open {
            transform: translateX(0);
          }
          .mobile-header {
            display: flex;
          }
          .mobile-overlay.open {
            display: block;
          }
          .hide-desktop {
            display: flex;
          }
          @media (min-width: 769px) {
            .hide-desktop {
              display: none !important;
            }
          }
        }
      `}</style>

      {/* Mobile Top Header */}
      <div className="mobile-header">
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ width: '9px', height: '9px', backgroundColor: '#EC170F', boxShadow: '0 0 10px #EC170F' }} />
          <span style={{ fontWeight: 900, fontSize: '0.95rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-primary)' }}>
            TECH<span style={{ color: '#EC170F' }}>.</span>TEAM
          </span>
          <span style={{ fontSize: '0.62rem', fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-muted)', paddingLeft: '8px', borderLeft: '1px solid var(--border-subtle)' }}>
            TEAMOS
          </span>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-pressed={theme === 'dark'}
            style={{ width: '34px', height: '34px', background: 'transparent', border: '1px solid var(--border-subtle)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <SunMoonMorphIcon theme={theme} size={16} />
          </button>
          <button 
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex' }}
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      <div className="main-layout">
        {/* Mobile Overlay */}
        <div 
          className={`mobile-overlay ${mobileMenuOpen ? 'open' : ''}`}
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Sidebar */}
        <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div style={{ padding: '0 1.25rem 1.5rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{ width: '9px', height: '9px', backgroundColor: '#EC170F', boxShadow: '0 0 10px #EC170F', flexShrink: 0 }} />
            <span style={{ fontWeight: 900, fontSize: '1rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-primary)' }}>
              TECH<span style={{ color: '#EC170F' }}>.</span>TEAM
            </span>
            <span style={{ fontSize: '0.62rem', fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-muted)', paddingLeft: '8px', borderLeft: '1px solid var(--border-subtle)' }}>
              OS
            </span>
          </Link>
          {mobileMenuOpen && (
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="hide-desktop"
              aria-label="Close navigation menu"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', cursor: 'pointer', padding: '6px', borderRadius: '2px' }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav style={{ padding: '1rem 0.75rem', flex: 1 }}>
          <p style={{ fontSize: '0.66rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.12em', padding: '0 0.5rem', marginBottom: '0.65rem' }}>
            TeamOS Menu
          </p>
          {sidebarLinks.map(({ label, href, icon: Icon }) => {
            const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
            return (
              <Link key={href} href={href} onClick={() => setMobileMenuOpen(false)} style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '9px 12px', borderRadius: '2px', marginBottom: '3px',
                textDecoration: 'none', fontSize: '0.8rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: isActive ? 700 : 500,
                letterSpacing: '0.04em', textTransform: 'uppercase',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-primary-soft)' : 'transparent',
                border: isActive ? '1px solid rgba(236,23,15,0.35)' : '1px solid transparent',
                borderLeft: isActive ? '3px solid #EC170F' : '3px solid transparent',
                transition: 'all 0.2s',
              }}
                onMouseEnter={(e) => { if (!isActive) { e.currentTarget.style.background = 'var(--bg-chip)'; e.currentTarget.style.color = 'var(--text-primary)'; } }}
                onMouseLeave={(e) => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; } }}
              >
                <Icon size={15} style={{ color: isActive ? '#EC170F' : 'inherit', flexShrink: 0 }} />
                {label}
                {isActive && <ChevronRight size={12} style={{ marginLeft: 'auto', color: '#EC170F' }} />}
              </Link>
            );
          })}
        </nav>

        {/* User card */}
        <div style={{ padding: '0 0.75rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
          <div style={{
            padding: '10px 12px', borderRadius: '2px',
            background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
            display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px',
          }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '2px', flexShrink: 0,
              background: '#EC170F',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8rem', fontWeight: 900, color: 'white',
            }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</p>
              <p style={{ fontSize: '0.65rem', fontFamily: 'JetBrains Mono, monospace', color: '#EC170F', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-pressed={theme === 'dark'}
            style={{
              width: '100%', padding: '8px 12px', borderRadius: '2px', marginBottom: '8px',
              background: 'transparent', border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)', fontSize: '0.72rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.06em',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
              transition: 'all 0.2s',
            }}
          >
            <SunMoonMorphIcon theme={theme} size={16} />
            <span>{theme === 'dark' ? 'Night Mode' : 'Day Mode'}</span>
          </button>
          <button
            id="sidebar-logout-btn"
            onClick={logout}
            style={{
              width: '100%', padding: '9px 12px', borderRadius: '2px',
              background: 'var(--accent-primary-soft)', border: '1px solid rgba(236,23,15,0.35)',
              color: '#EC170F', fontSize: '0.74rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.06em',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#EC170F'; e.currentTarget.style.color = '#FFFFFF'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--accent-primary-soft)'; e.currentTarget.style.color = '#EC170F'; }}
          >
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'auto', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <PageTransition>
          {children}
        </PageTransition>
      </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell>{children}</DashboardShell>
  );
}
