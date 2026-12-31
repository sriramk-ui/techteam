'use client';

import React from 'react';

interface SkeletonBlockProps {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
  style?: React.CSSProperties;
  className?: string;
}

export function SkeletonBlock({
  width = '100%',
  height = 16,
  radius = 6,
  style,
  className = '',
}: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer ${className}`}
      style={{
        width,
        height,
        borderRadius: radius,
        flexShrink: 0,
        ...style,
      }}
    />
  );
}

export function SkeletonText({
  lines = 3,
  lineHeight = 13,
  gap = 8,
  lastWidth = '62%',
}: {
  lines?: number;
  lineHeight?: number;
  gap?: number;
  lastWidth?: string;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }} aria-hidden="true">
      {Array.from({ length: lines }).map((_, idx) => (
        <SkeletonBlock
          key={idx}
          height={lineHeight}
          width={idx === lines - 1 ? lastWidth : '100%'}
          radius={4}
        />
      ))}
    </div>
  );
}

/* === Dashboard Auth Shell Skeleton === */
export function DashboardShellSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)' }}
    >
      {/* Sidebar placeholder */}
      <aside
        style={{
          width: '240px',
          flexShrink: 0,
          background: 'var(--bg-surface)',
          borderRight: '1px solid var(--border-subtle)',
          padding: '1.5rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
        }}
        className="hidden md:flex"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 0.25rem' }}>
          <SkeletonBlock width={30} height={30} radius={7} />
          <SkeletonBlock width={130} height={18} radius={5} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
          <SkeletonBlock width={52} height={10} radius={4} style={{ marginBottom: 4 }} />
          {Array.from({ length: 7 }).map((_, i) => (
            <SkeletonBlock key={i} height={38} radius={10} />
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <SkeletonBlock height={54} radius={10} />
          <SkeletonBlock height={36} radius={10} />
        </div>
      </aside>

      {/* Main content placeholder */}
      <div style={{ flex: 1, padding: '2rem', maxWidth: '1200px' }}>
        <SkeletonBlock width={160} height={14} radius={4} style={{ marginBottom: 10 }} />
        <SkeletonBlock width={280} height={34} radius={6} style={{ marginBottom: 32 }} />
        <DashboardOverviewSkeleton />
      </div>
    </div>
  );
}

/* === Dashboard Overview Skeleton === */
export function DashboardOverviewSkeleton() {
  return (
    <div role="status" aria-label="Loading overview">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            <SkeletonBlock width={40} height={40} radius={10} />
            <SkeletonBlock width={56} height={32} radius={6} />
            <SkeletonBlock width="68%" height={13} radius={4} />
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '1.5rem',
        }}
      >
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <SkeletonBlock width={140} height={20} radius={5} />
            <SkeletonBlock width={96} height={14} radius={4} />
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <SkeletonBlock width="65%" height={15} radius={4} />
                <SkeletonBlock height={5} radius={4} />
              </div>
              <SkeletonBlock width={72} height={24} radius={8} />
            </div>
          ))}
        </div>

        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <SkeletonBlock width={120} height={18} radius={5} style={{ marginBottom: 4 }} />
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBlock key={i} height={44} radius={12} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* === Dashboard Projects Grid Skeleton === */
export function ProjectGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading projects"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '1.25rem',
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '2px',
            overflow: 'hidden',
          }}
        >
          <SkeletonBlock height={200} radius={0} />
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <SkeletonBlock width={40} height={12} radius={3} />
              <SkeletonBlock width={70} height={12} radius={3} />
            </div>
            <SkeletonBlock width="78%" height={26} radius={4} />
            <SkeletonText lines={3} />
            <div style={{ display: 'flex', gap: '8px', paddingTop: '0.5rem' }}>
              <SkeletonBlock width={68} height={24} radius={3} />
              <SkeletonBlock width={82} height={24} radius={3} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
              <SkeletonBlock width={116} height={34} radius={2} />
              <div style={{ display: 'flex', gap: '8px' }}>
                <SkeletonBlock width={28} height={28} radius={4} />
                <SkeletonBlock width={28} height={28} radius={4} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* === Dashboard Events Grid Skeleton === */
export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading events"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '1.25rem',
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          <SkeletonBlock width={84} height={22} radius={6} />
          <SkeletonBlock width="72%" height={20} radius={5} />
          <SkeletonBlock width={120} height={14} radius={4} />
          <SkeletonBlock height={30} radius={6} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
            <SkeletonBlock width={58} height={20} radius={4} />
            <SkeletonBlock width={44} height={16} radius={4} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* === Dashboard Members Grid Skeleton === */
export function MemberGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading team members"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '1.25rem',
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            padding: '2rem 1.75rem',
            minHeight: '320px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
              <SkeletonBlock width={28} height={14} radius={3} />
              <SkeletonBlock width={104} height={22} radius={2} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
              <SkeletonBlock width={76} height={76} radius={2} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <SkeletonBlock width="85%" height={20} radius={4} />
                <SkeletonBlock width="60%" height={12} radius={3} />
              </div>
            </div>
            <SkeletonText lines={3} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <SkeletonBlock width={18} height={18} radius={4} />
              <SkeletonBlock width={18} height={18} radius={4} />
              <SkeletonBlock width={18} height={18} radius={4} />
            </div>
            <SkeletonBlock width={86} height={14} radius={3} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* === Dashboard Inquiries List Skeleton === */
export function InquiryListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading inquiries" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            padding: '1.5rem',
            borderRadius: '12px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
              <SkeletonBlock width={180} height={20} radius={5} />
              <SkeletonBlock width={220} height={14} radius={4} />
            </div>
            <SkeletonBlock width={140} height={16} radius={4} />
          </div>
          <SkeletonBlock width={190} height={26} radius={6} />
          <SkeletonBlock height={68} radius={8} />
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <SkeletonBlock width={110} height={30} radius={6} />
              <SkeletonBlock width={96} height={30} radius={6} />
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <SkeletonBlock width={132} height={30} radius={6} />
              <SkeletonBlock width={34} height={30} radius={6} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* === Vault Skeleton === */
export function VaultPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading vault"
      style={{ minHeight: '100vh', background: 'var(--bg-base)' }}
    >
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>
        <SkeletonBlock width={140} height={14} radius={4} style={{ marginBottom: '1rem' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <SkeletonBlock width={210} height={32} radius={6} />
            <SkeletonBlock width={320} height={14} radius={4} />
          </div>
          <SkeletonBlock width={148} height={42} radius={10} />
        </div>
        <SkeletonBlock height={44} radius={10} style={{ marginBottom: '2rem' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              style={{
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.5rem',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <SkeletonBlock width={34} height={34} radius={8} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <SkeletonBlock width={160} height={16} radius={4} />
                    <SkeletonBlock width={90} height={12} radius={4} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <SkeletonBlock width={82} height={32} radius={8} />
                  <SkeletonBlock width={32} height={32} radius={8} />
                </div>
              </div>
              <SkeletonBlock height={40} radius={8} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* === Vault Editor Modal Rows Skeleton === */
export function VaultEditorSkeleton() {
  return (
    <div role="status" aria-label="Decrypting vault" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SkeletonBlock width={130} height={12} radius={3} />
        <SkeletonBlock width={120} height={30} radius={8} />
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr 1.8fr auto', gap: '10px', alignItems: 'center' }}>
          <SkeletonBlock height={44} radius={10} />
          <SkeletonBlock height={44} radius={10} />
          <SkeletonBlock height={44} radius={10} />
          <SkeletonBlock width={42} height={42} radius={10} />
        </div>
      ))}
      <SkeletonBlock height={46} radius={12} />
    </div>
  );
}

/* === Public Editorial Route Skeletons === */
export function PublicProjectsSkeleton() {
  return (
    <div role="status" aria-label="Loading projects showcase" style={{ minHeight: '85vh', background: 'var(--bg-base)' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '5rem 2rem 6rem' }}>
        <div style={{ marginBottom: '3.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <SkeletonBlock width={180} height={14} radius={3} />
          <SkeletonBlock width="min(560px, 90%)" height={72} radius={4} />
          <SkeletonText lines={2} lastWidth="55%" />
        </div>
        <div className="editorial-hr" style={{ margin: '2rem 0 3rem' }} />
        <div style={{ display: 'flex', gap: '12px', marginBottom: '3rem', flexWrap: 'wrap' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBlock key={i} width={104} height={36} radius={2} />
          ))}
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '2rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              overflow: 'hidden',
            }}
          >
            <SkeletonBlock height={340} radius={0} />
            <div style={{ padding: '3rem 2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <SkeletonBlock width={32} height={14} radius={3} />
                  <SkeletonBlock width={76} height={14} radius={3} />
                </div>
                <SkeletonBlock width="72%" height={38} radius={4} />
                <SkeletonText lines={3} />
                <div style={{ display: 'flex', gap: '8px', marginTop: '0.5rem' }}>
                  <SkeletonBlock width={68} height={24} radius={2} />
                  <SkeletonBlock width={86} height={24} radius={2} />
                  <SkeletonBlock width={74} height={24} radius={2} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1.25rem', borderTop: '1px solid var(--border-subtle)' }}>
                <SkeletonBlock width={140} height={36} radius={2} />
                <SkeletonBlock width={80} height={36} radius={2} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PublicTeamSkeleton() {
  return (
    <div role="status" aria-label="Loading team" style={{ minHeight: '85vh', background: 'var(--bg-base)', paddingBottom: '6rem' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '5rem 2rem 2rem' }}>
        <div style={{ marginBottom: '3.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <SkeletonBlock width={190} height={14} radius={3} />
          <SkeletonBlock width="min(520px, 85%)" height={72} radius={4} />
          <SkeletonText lines={2} lastWidth="50%" />
        </div>
        <div className="editorial-hr" style={{ margin: '2rem 0 3.5rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                padding: '2.5rem 2rem',
                minHeight: '380px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                  <SkeletonBlock width={28} height={14} radius={3} />
                  <SkeletonBlock width={116} height={24} radius={2} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.75rem' }}>
                  <SkeletonBlock width={84} height={84} radius={2} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <SkeletonBlock width="80%" height={24} radius={4} />
                    <SkeletonBlock width="65%" height={12} radius={3} />
                  </div>
                </div>
                <SkeletonText lines={3} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1.25rem', borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <SkeletonBlock width={18} height={18} radius={4} />
                  <SkeletonBlock width={18} height={18} radius={4} />
                </div>
                <SkeletonBlock width={94} height={14} radius={3} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PublicEventsSkeleton() {
  return (
    <div role="status" aria-label="Loading events" style={{ minHeight: '85vh', background: 'var(--bg-base)', paddingBottom: '6rem' }}>
      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '5rem 2rem 2rem' }}>
        <div style={{ marginBottom: '3.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <SkeletonBlock width={190} height={14} radius={3} />
          <SkeletonBlock width="min(560px, 88%)" height={72} radius={4} />
          <SkeletonText lines={2} lastWidth="58%" />
        </div>
        <div className="editorial-hr" style={{ margin: '2rem 0 3.5rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                padding: '2.5rem 2rem',
                minHeight: '340px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                  <SkeletonBlock width={82} height={38} radius={4} />
                  <SkeletonBlock width={94} height={24} radius={2} />
                </div>
                <SkeletonBlock width={68} height={12} radius={3} style={{ marginBottom: '0.75rem' }} />
                <SkeletonBlock width="84%" height={28} radius={4} style={{ marginBottom: '1rem' }} />
                <SkeletonBlock width={150} height={14} radius={3} />
              </div>
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
                <SkeletonBlock width={120} height={16} radius={3} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
