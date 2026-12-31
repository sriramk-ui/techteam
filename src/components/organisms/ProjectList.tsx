'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, X, ExternalLink, Layers } from 'lucide-react';
import ProjectCard from '@/components/molecules/ProjectCard';
import ProjectShowcaseModal from '@/components/molecules/ProjectShowcaseModal';
import { SelectionStackDock } from '@/components/molecules/SelectionStack';

interface ProjectListProps {
  initialProjects: any[];
}

const filterOptions = ['All', 'Planning', 'Active', 'Completed'];

export default function ProjectList({ initialProjects }: ProjectListProps) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [showcaseProject, setShowcaseProject] = useState<any | null>(null);
  const [stackedIds, setStackedIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const filteredProjects = initialProjects.filter((p) => {
    if (activeFilter === 'All') return true;
    return p.status === activeFilter;
  });

  const stackedProjects = useMemo(
    () => stackedIds.map((id) => initialProjects.find((p) => p._id === id)).filter(Boolean),
    [stackedIds, initialProjects]
  );

  const toggleStack = (id: string) => {
    setStackedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <>
      {/* Editorial Filter Pills with flowing layoutId indicator */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '3rem' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {filterOptions.map((f) => {
            const isActive = activeFilter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setActiveFilter(f)}
                style={{
                  position: 'relative',
                  padding: '8px 20px',
                  background: 'transparent',
                  border: `1px solid ${isActive ? '#EC170F' : 'var(--border-subtle)'}`,
                  color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'color 0.2s ease, border-color 0.2s ease',
                  zIndex: 1,
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="project-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: '#EC170F',
                      zIndex: -1,
                    }}
                  />
                )}
                [{f}]
              </button>
            );
          })}
        </div>

        <span
          className="editorial-metadata"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <Layers size={13} color="#EC170F" />
          CLICK <strong style={{ color: 'var(--text-primary)' }}>STACK</strong> TO COMPARE
        </span>
      </div>

      {/* Editorial Block List */}
      {filteredProjects.length > 0 ? (
        <div key={activeFilter} className="animate-fade-in">
          {filteredProjects.map((project, idx) => (
            <ProjectCard
              key={project._id}
              project={project}
              index={idx}
              onCardClick={(p) => setShowcaseProject(p)}
              selectable
              isSelected={stackedIds.includes(project._id)}
              onToggleSelect={() => toggleStack(project._id)}
            />
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-muted)' }}>
          <Code2 size={40} style={{ marginBottom: '1rem', opacity: 0.3 }} />
          <p style={{ fontFamily: 'JetBrains Mono, monospace' }}>NO PROJECTS FOUND IN THIS CATEGORY.</p>
        </div>
      )}

      {/* Floating Selection Stack Dock */}
      <SelectionStackDock
        items={stackedProjects.map((p: any) => ({
          id: p._id,
          title: p.title,
          subtitle: `${p.status} · ${p.progress ?? 0}%`,
          accent: p.status === 'Completed' ? '#06b6d4' : p.status === 'Active' ? '#10b981' : '#EC170F',
        }))}
        onRemove={toggleStack}
        onClear={() => setStackedIds([])}
        onItemClick={(id) => {
          const proj = initialProjects.find((p) => p._id === id);
          if (proj) setShowcaseProject(proj);
        }}
        primaryAction={{
          label: 'Compare',
          icon: <Layers size={13} />,
          onClick: () => setCompareOpen(true),
        }}
        unitLabel="stacked"
      />

      {/* Compare Modal for Stacked Projects */}
      <AnimatePresence>
        {compareOpen && stackedProjects.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCompareOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 320,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
              background: 'rgba(7, 6, 14, 0.86)',
              backdropFilter: 'blur(16px)',
            }}
          >
            <motion.div
              initial={{ scale: 0.94, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 16, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '980px',
                maxHeight: '85vh',
                overflowY: 'auto',
                padding: '2rem',
                background: 'var(--bg-card)',
                border: '1px solid #EC170F',
                borderRadius: '4px',
                boxShadow: '0 25px 70px rgba(0,0,0,0.55)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <span className="editorial-section-number">STACK COMPARISON ({stackedProjects.length})</span>
                  <h2 className="editorial-display-heading" style={{ fontSize: '2rem', marginTop: '4px' }}>
                    SELECTED <span style={{ color: '#EC170F' }}>STACK.</span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareOpen(false)}
                  style={{
                    width: '36px',
                    height: '36px',
                    background: 'transparent',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '1rem',
                }}
              >
                {stackedProjects.map((proj: any) => (
                  <div
                    key={proj._id}
                    style={{
                      padding: '1.25rem',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.68rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: '#EC170F', textTransform: 'uppercase' }}>
                          {proj.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleStack(proj._id)}
                          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                          aria-label={`Remove ${proj.title}`}
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                        {proj.title}
                      </h3>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '1rem' }}>
                        {proj.description}
                      </p>
                      <div style={{ marginBottom: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-muted)', marginBottom: '4px' }}>
                          <span>PROGRESS</span>
                          <span>{proj.progress ?? 0}%</span>
                        </div>
                        <div style={{ height: '4px', background: 'var(--border-subtle)', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${proj.progress ?? 0}%`, background: '#EC170F' }} />
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setCompareOpen(false);
                          setShowcaseProject(proj);
                        }}
                        className="editorial-btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.7rem' }}
                      >
                        INSPECT
                      </button>
                      {(proj.projectUrl || proj.demoUrl) && (
                        <a
                          href={proj.projectUrl || proj.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="editorial-btn-primary"
                          style={{ padding: '6px 12px', fontSize: '0.7rem' }}
                        >
                          OPEN <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Showcase Modal */}
      <ProjectShowcaseModal
        project={showcaseProject}
        onClose={() => setShowcaseProject(null)}
      />
    </>
  );
}
