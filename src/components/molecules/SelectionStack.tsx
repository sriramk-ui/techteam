'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Layers, ChevronUp, ChevronDown, Check } from 'lucide-react';
import HoldToConfirmButton from '@/components/atoms/HoldToConfirmButton';

export interface StackedItem {
  id: string;
  title: string;
  subtitle?: string;
  accent?: string;
}

interface SelectionStackDockProps {
  items: StackedItem[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onItemClick?: (id: string) => void;
  onBulkDelete?: () => void | Promise<void>;
  deleteLabel?: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  unitLabel?: string;
}

export function SelectionStackDock({
  items,
  onRemove,
  onClear,
  onItemClick,
  onBulkDelete,
  deleteLabel = 'Hold to Delete',
  primaryAction,
  unitLabel = 'selected',
}: SelectionStackDockProps) {
  const [expanded, setExpanded] = useState(false);

  const visibleCards = items.slice(0, 4);

  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          key="selection-stack-dock"
          initial={{ opacity: 0, y: 40, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 36, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          onMouseLeave={() => setExpanded(false)}
          className="selection-stack-dock"
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 155,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
            maxWidth: 'min(92vw, 620px)',
            width: 'max-content',
          }}
        >
          {/* Fanned-out card stack tray */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                style={{
                  width: 'min(90vw, 440px)',
                  maxHeight: '280px',
                  overflowY: 'auto',
                  padding: '12px',
                  borderRadius: '14px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-default)',
                  backdropFilter: 'blur(22px)',
                  WebkitBackdropFilter: 'blur(22px)',
                  boxShadow: '0 22px 60px rgba(0, 0, 0, 0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px 4px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.68rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, letterSpacing: '0.1em', color: '#EC170F', textTransform: 'uppercase' }}>
                    Selection Stack ({items.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px', display: 'flex' }}
                    aria-label="Collapse stack"
                  >
                    <ChevronDown size={14} />
                  </button>
                </div>

                {items.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: -12, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 16, scale: 0.92 }}
                    transition={{ delay: idx * 0.025, type: 'spring', stiffness: 400, damping: 28 }}
                    onClick={() => onItemClick?.(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)',
                      cursor: onItemClick ? 'pointer' : 'default',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '2px',
                          background: item.accent || '#EC170F',
                          flexShrink: 0,
                          boxShadow: `0 0 8px ${item.accent || '#EC170F'}80`,
                        }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p
                          style={{
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            margin: 0,
                          }}
                        >
                          {item.title}
                        </p>
                        {item.subtitle && (
                          <p
                            style={{
                              fontSize: '0.68rem',
                              fontFamily: 'JetBrains Mono, monospace',
                              color: 'var(--text-muted)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              margin: 0,
                            }}
                          >
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(item.id);
                      }}
                      aria-label={`Remove ${item.title} from stack`}
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '6px',
                        border: '1px solid var(--border-subtle)',
                        background: 'transparent',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <X size={12} />
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact floating stacked bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 12px',
              borderRadius: '14px',
              background: 'var(--bg-card)',
              border: '1px solid rgba(236, 23, 15, 0.45)',
              backdropFilter: 'blur(22px) saturate(160%)',
              WebkitBackdropFilter: 'blur(22px) saturate(160%)',
              boxShadow: '0 18px 46px rgba(0, 0, 0, 0.42), 0 0 28px rgba(236, 23, 15, 0.14)',
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            {/* Layered card-stack preview trigger */}
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '2px 4px',
                color: 'var(--text-primary)',
              }}
            >
              <div style={{ position: 'relative', width: `${28 + Math.max(0, visibleCards.length - 1) * 9}px`, height: '28px' }}>
                {visibleCards.map((card, i) => {
                  const rot = expanded ? (i - (visibleCards.length - 1) / 2) * 10 : (i - 1) * 4;
                  const offsetX = expanded ? i * 11 : i * 7;
                  return (
                    <motion.span
                      key={card.id}
                      layout
                      initial={{ scale: 0, rotate: -18, opacity: 0 }}
                      animate={{
                        scale: 1,
                        rotate: rot,
                        x: offsetX,
                        y: expanded ? -2 : i * -1,
                        opacity: 1,
                      }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 2,
                        width: '24px',
                        height: '24px',
                        borderRadius: '5px',
                        background: 'var(--bg-elevated)',
                        border: `1.5px solid ${card.accent || '#EC170F'}`,
                        boxShadow: '0 4px 10px rgba(0,0,0,0.35)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.62rem',
                        fontFamily: 'JetBrains Mono, monospace',
                        fontWeight: 800,
                        color: 'var(--text-primary)',
                        zIndex: i + 1,
                      }}
                    >
                      {card.title.charAt(0).toUpperCase()}
                    </motion.span>
                  );
                })}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Layers size={14} color="#EC170F" />
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  {items.length} {unitLabel}
                </span>
                <ChevronUp
                  size={14}
                  style={{
                    color: 'var(--text-muted)',
                    transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease',
                  }}
                />
              </div>
            </button>

            <span style={{ width: '1px', height: '20px', background: 'var(--border-subtle)' }} />

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={onClear}
                style={{
                  padding: '7px 11px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  background: 'transparent',
                  color: 'var(--text-secondary)',
                  fontSize: '0.72rem',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                }}
              >
                Clear
              </button>

              {primaryAction && (
                <button
                  type="button"
                  onClick={primaryAction.onClick}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 14px',
                    borderRadius: '6px',
                    border: '1px solid #EC170F',
                    background: '#EC170F',
                    color: '#FFFFFF',
                    fontSize: '0.72rem',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {primaryAction.icon}
                  <span>{primaryAction.label}</span>
                </button>
              )}

              {onBulkDelete && (
                <HoldToConfirmButton
                  variant="button"
                  label={`${deleteLabel} (${items.length})`}
                  holdingLabel="Hold..."
                  confirmedLabel="Removed"
                  duration={1100}
                  onConfirm={onBulkDelete}
                />
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* === Stacked Member Multi-Selector for Project / Event Modals === */
interface StackedMemberSelectorProps {
  members: { _id: string; name: string }[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  accent?: string;
}

export function StackedMemberSelector({
  members,
  selectedIds,
  onToggle,
  accent = '#EC170F',
}: StackedMemberSelectorProps) {
  const [fanned, setFanned] = useState(false);
  const selectedMembers = members.filter((m) => selectedIds.includes(m._id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Live visual selection stack header */}
      <div
        onMouseEnter={() => setFanned(true)}
        onMouseLeave={() => setFanned(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          borderRadius: '10px',
          background: 'var(--bg-elevated)',
          border: `1px solid ${selectedMembers.length > 0 ? `${accent}55` : 'var(--border-subtle)'}`,
          minHeight: '46px',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        {selectedMembers.length > 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: fanned ? '6px' : '0px', transition: 'gap 0.22s ease' }}>
            <AnimatePresence initial={false}>
              {selectedMembers.map((m, i) => {
                const initials = m.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2);
                const hue = (m.name.charCodeAt(0) * 137) % 360;

                return (
                  <motion.button
                    key={m._id}
                    type="button"
                    layout
                    initial={{ scale: 0, x: -12, opacity: 0 }}
                    animate={{
                      scale: 1,
                      x: 0,
                      opacity: 1,
                      marginLeft: !fanned && i > 0 ? -10 : 0,
                    }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                    onClick={() => onToggle(m._id)}
                    title={`Click to remove ${m.name}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: fanned ? '6px' : 0,
                      height: '30px',
                      padding: fanned ? '0 10px 0 3px' : '0',
                      width: fanned ? 'auto' : '30px',
                      borderRadius: '999px',
                      border: '2px solid var(--bg-card)',
                      background: `linear-gradient(135deg, hsl(${hue}, 65%, 42%), hsl(${(hue + 50) % 360}, 65%, 32%))`,
                      color: '#FFFFFF',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                      zIndex: selectedMembers.length - i,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.28)',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <span
                      style={{
                        width: fanned ? '22px' : '100%',
                        height: fanned ? '22px' : '100%',
                        borderRadius: '999px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: fanned ? 'rgba(0,0,0,0.2)' : 'transparent',
                        flexShrink: 0,
                      }}
                    >
                      {initials}
                    </span>
                    {fanned && (
                      <>
                        <span style={{ whiteSpace: 'nowrap', fontSize: '0.72rem', fontWeight: 700 }}>{m.name}</span>
                        <X size={11} />
                      </>
                    )}
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
            Stack members below...
          </span>
        )}

        <span
          style={{
            fontSize: '0.66rem',
            fontFamily: 'JetBrains Mono, monospace',
            fontWeight: 700,
            color: selectedMembers.length > 0 ? accent : 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          {selectedMembers.length} stacked
        </span>
      </div>

      {/* Toggle chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {members.map((m) => {
          const selected = selectedIds.includes(m._id);
          return (
            <motion.button
              key={m._id}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => onToggle(m._id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 12px',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: 600,
                border: `1px solid ${selected ? accent : 'var(--border-subtle)'}`,
                background: selected ? `${accent}22` : 'transparent',
                color: selected ? 'var(--text-primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'border-color 0.2s, background 0.2s, color 0.2s',
              }}
            >
              {selected && <Check size={12} color={accent} />}
              <span>{m.name}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
