'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { 
  Shield, X, Eye, EyeOff, Trash2, Save, 
  Loader2, Plus, AlertTriangle, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { VaultEditorSkeleton } from '@/components/atoms/Skeleton';

interface VaultEditorProps {
  projectId: string;
  projectTitle: string;
  onClose: () => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '11px 14px', borderRadius: '2px',
  background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
  color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none', 
  fontFamily: 'JetBrains Mono, monospace', transition: 'all 0.2s ease',
};

export default function VaultEditor({ projectId, projectTitle, onClose }: VaultEditorProps) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [credentials, setCredentials] = useState<{ process: string, email: string, password: string }[]>([]);
  
  const headers = { 
    'Content-Type': 'application/json', 
    'Authorization': `Bearer ${token}` 
  };

  useEffect(() => {
    async function fetchVault() {
      try {
        const res = await fetch(`/api/vault/${projectId}`, { headers });
        const data = await res.json();
        if (res.ok && data.decryptedData) {
          try {
            const parsed = JSON.parse(data.decryptedData);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setCredentials(parsed);
            } else {
              setCredentials([{ process: '', email: '', password: '' }]);
            }
          } catch {
            setCredentials([{ process: '', email: '', password: '' }]);
          }
        } else {
          setCredentials([{ process: '', email: '', password: '' }]);
        }
      } catch (err) {
        setError('Failed to load secrets');
      } finally {
        setLoading(false);
      }
    }
    fetchVault();
  }, [projectId, token]);

  const handleSave = async () => {
    const validPairs = credentials.filter(c => c.process.trim() || c.email.trim() || c.password.trim());
    
    setSaving(true);
    setError('');
    
    try {
      const res = await fetch(`/api/vault/${projectId}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ data: JSON.stringify(validPairs) }),
      });
      
      if (res.ok) {
        onClose();
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to save secrets');
      }
    } catch (err) {
      setError('Network error occurred');
    } finally {
      setSaving(false);
    }
  };

  const addRow = () => setCredentials([...credentials, { process: '', email: '', password: '' }]);
  const removeRow = (index: number) => setCredentials(credentials.filter((_, i) => i !== index));
  const updateRow = (index: number, field: 'process' | 'email' | 'password', val: string) => {
    const newPairs = [...credentials];
    newPairs[index][field] = val;
    setCredentials(newPairs);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ 
        position: 'fixed', inset: 0, zIndex: 1000, 
        display: 'flex', alignItems: 'center', justifyContent: 'center', 
        padding: '1.5rem', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)'
      }}
    >
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="glass-strong" 
        style={{ 
          width: '100%', maxWidth: '720px', borderRadius: '2px', 
          padding: '2.25rem', maxHeight: '90vh', overflowY: 'auto',
          border: '1px solid #EC170F',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.48)',
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#fca5a5', marginBottom: '6px' }}>
              <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', display: 'flex' }}>
                <Shield size={20} />
              </div>
              <h2 style={{ fontWeight: 800, fontSize: '1.25rem', margin: 0, letterSpacing: '-0.02em' }}>Secure Vault</h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: '4px' }}>
              Managing secrets for <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{projectTitle}</span>
            </p>
          </div>
          <button 
            onClick={onClose} 
            aria-label="Close vault editor"
            style={{ 
              background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', 
              borderRadius: '2px', cursor: 'pointer', color: 'var(--text-muted)',
              width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <VaultEditorSkeleton />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ 
                  padding: '12px 16px', borderRadius: '12px', background: 'rgba(239,68,68,0.08)', 
                  border: '1px solid rgba(239,68,68,0.2)',
                  color: '#fca5a5', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '10px' 
                }}
              >
                <AlertTriangle size={16} /> {error}
              </motion.div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Stored Credentials
              </label>
              <button 
                onClick={() => setRevealed(!revealed)}
                style={{ 
                  background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', 
                  borderRadius: '8px', cursor: 'pointer', color: '#c4b5fd', 
                  display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px',
                  fontSize: '0.75rem', fontWeight: 600, transition: 'all 0.2s'
                }}
              >
                {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
                {revealed ? 'Mask Passwords' : 'Show Passwords'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <AnimatePresence initial={false}>
                {credentials.map((cred, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10, scale: 0.95 }}
                    style={{ 
                      display: 'grid', gridTemplateColumns: '1.2fr 1.8fr 1.8fr auto', gap: '10px', 
                      alignItems: 'center', padding: '4px'
                    }}
                  >
                    <div style={{ position: 'relative' }}>
                      <input 
                        style={{ ...inputStyle, paddingLeft: i === 0 ? '12px' : '12px' }} 
                        placeholder="Service/Process" 
                        value={cred.process} 
                        onChange={e => updateRow(i, 'process', e.target.value)} 
                      />
                    </div>
                    <input 
                      style={inputStyle} 
                      placeholder="Email / Username" 
                      value={cred.email} 
                      onChange={e => updateRow(i, 'email', e.target.value)} 
                    />
                    <div style={{ position: 'relative' }}>
                      <input 
                        style={inputStyle} 
                        placeholder="Password" 
                        type={revealed ? 'text' : 'password'}
                        value={cred.password} 
                        onChange={e => updateRow(i, 'password', e.target.value)} 
                      />
                      {!revealed && cred.password && (
                        <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.3 }}>
                          <Lock size={12} />
                        </div>
                      )}
                    </div>
                    <button 
                      onClick={() => removeRow(i)} 
                      style={{ 
                        width: '42px', height: '42px', borderRadius: '10px', border: 'none', 
                        background: 'rgba(239,68,68,0.08)', color: '#fca5a5', 
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.2s'
                      }}
                      title="Remove Row"
                    >
                      <Trash2 size={16} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>

              <motion.button 
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={addRow}
                style={{ 
                  marginTop: '8px', padding: '12px', borderRadius: '2px', 
                  border: '1px dashed var(--border-default)', background: 'var(--bg-elevated)',
                  color: 'var(--text-secondary)', fontSize: '0.78rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, 
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  transition: 'all 0.2s', textTransform: 'uppercase',
                }}
              >
                <Plus size={16} /> Add New Credential
              </motion.button>
            </div>

            <div style={{ 
              display: 'flex', gap: '12px', justifyContent: 'flex-end', 
              marginTop: '1.5rem', paddingTop: '1.75rem', borderTop: '1px solid var(--border-subtle)' 
            }}>
              <button 
                onClick={onClose} 
                className="editorial-btn-secondary"
                style={{ padding: '10px 20px', fontSize: '0.78rem' }}
              >
                Cancel
              </button>
              <button 
                onClick={handleSave} 
                disabled={saving} 
                className="editorial-btn-primary"
                style={{
                  padding: '10px 24px', fontSize: '0.78rem',
                  opacity: saving ? 0.65 : 1,
                  cursor: saving ? 'not-allowed' : 'pointer',
                }}
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {saving ? 'Encrypting...' : 'Securely Save Vault'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
