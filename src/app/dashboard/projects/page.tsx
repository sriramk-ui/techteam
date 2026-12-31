'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import ProjectCard, { getProjectCoverSrc } from '@/components/molecules/ProjectCard';
import VaultEditor from '@/components/organisms/VaultEditor';
import {
  Plus, X, FolderGit2, Save, Trash2, Edit2, Upload, ImageIcon, Check,
} from 'lucide-react';
import { ProjectGridSkeleton } from '@/components/atoms/Skeleton';
import HoldToConfirmButton from '@/components/atoms/HoldToConfirmButton';
import { SelectionStackDock, StackedMemberSelector } from '@/components/molecules/SelectionStack';
import { useToast } from '@/context/ToastContext';

interface Project {
  _id: string;
  title: string;
  description: string;
  status: 'Planning' | 'Active' | 'Completed';
  visibility: 'public' | 'private';
  progress: number;
  githubUrl?: string;
  demoUrl?: string;
  projectUrl?: string;
  notes?: string;
  coverImage?: string;
  assignedMembers?: { _id: string; name: string }[];
}

interface Member { _id: string; name: string }

const emptyForm = {
  title: '',
  description: '',
  status: 'Planning' as 'Planning' | 'Active' | 'Completed',
  visibility: 'private' as 'public' | 'private',
  progress: 0,
  githubUrl: '',
  demoUrl: '',
  projectUrl: '',
  notes: '',
  coverImage: '',
  assignedMembers: [] as string[],
};

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', borderRadius: '8px',
  background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
  color: 'var(--text-primary)', fontSize: '0.875rem', outline: 'none',
  fontFamily: 'inherit', transition: 'border-color 0.2s',
};

export default function ProjectsManagerPage() {
  const { token, isAdmin } = useAuth();
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Project | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  const [activeVaultProject, setActiveVaultProject] = useState<{ id: string; title: string } | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchProjects = useCallback(async () => {
    const res = await fetch('/api/projects', { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    setProjects(data.projects || []);
    setLoading(false);
  }, [token]);

  useEffect(() => {
    if (!token) return;
    fetchProjects();
    fetch('/api/users', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(d => setMembers(d.users || []));
  }, [token, fetchProjects]);

  function openCreate() {
    setEditTarget(null);
    setForm(emptyForm);
    setError('');
    setShowModal(true);
  }

  function openEdit(proj: Project) {
    setEditTarget(proj);
    setForm({
      title: proj.title, description: proj.description,
      status: proj.status, visibility: proj.visibility,
      progress: proj.progress, githubUrl: proj.githubUrl || '',
      demoUrl: proj.demoUrl || '', projectUrl: proj.projectUrl || '',
      notes: proj.notes || '', coverImage: proj.coverImage || proj.projectUrl || proj.demoUrl || '',
      assignedMembers: (proj.assignedMembers || []).map(m => m._id),
    });
    setError('');
    setShowModal(true);
  }

  async function handleUploadCoverImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Image upload failed');
        return;
      }

      setForm((f) => ({ ...f, coverImage: data.url }));
    } catch {
      setError('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSave() {
    if (!form.title || !form.description) { setError('Title and description are required.'); return; }
    setSaving(true); setError('');
    try {
      const url = editTarget ? `/api/projects/${editTarget._id}` : '/api/projects';
      const method = editTarget ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setError(data.message || 'Error saving project'); return; }
      setShowModal(false);
      showToast(editTarget ? 'Project updated.' : 'Project created.', 'success');
      fetchProjects();
    } catch { setError('Network error.'); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE', headers });
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    showToast(res.ok ? 'Project deleted.' : 'Failed to delete project.', res.ok ? 'success' : 'error');
    fetchProjects();
  }

  async function handleBulkDelete() {
    const results = await Promise.all(
      selectedIds.map((id) => fetch(`/api/projects/${id}`, { method: 'DELETE', headers }))
    );
    const failed = results.filter((r) => !r.ok).length;
    setSelectedIds([]);
    showToast(
      failed === 0
        ? `Deleted ${results.length} project(s).`
        : `Deleted ${results.length - failed}, ${failed} failed.`,
      failed === 0 ? 'success' : 'error'
    );
    fetchProjects();
  }

  function toggleStackSelect(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  function toggleMember(id: string) {
    setForm(f => ({
      ...f,
      assignedMembers: f.assignedMembers.includes(id)
        ? f.assignedMembers.filter(m => m !== id)
        : [...f.assignedMembers, id],
    }));
  }

  return (
    <div style={{ padding: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: '1.6rem', color: 'var(--text-primary)' }}>Projects</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '2px' }}>{projects.length} total projects</p>
        </div>
        {isAdmin && (
          <button
            id="create-project-btn"
            onClick={openCreate}
            className="editorial-btn-primary"
            style={{ padding: '10px 20px', fontSize: '0.78rem' }}
          >
            <Plus size={15} /> New Project
          </button>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <ProjectGridSkeleton count={4} />
      ) : projects.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {projects.map((proj) => {
            const isSelected = selectedIds.includes(proj._id);
            return (
              <div key={proj._id} style={{ position: 'relative' }}>
                <ProjectCard 
                  project={proj} 
                  showVisibility 
                  isSelected={isSelected}
                  onVaultClick={() => setActiveVaultProject({ id: proj._id, title: proj.title })}
                />
                {isAdmin && (
                  <div style={{ display: 'flex', gap: '6px', position: 'absolute', top: '12px', right: '12px', zIndex: 10 }}>
                    <button
                      type="button"
                      onClick={() => toggleStackSelect(proj._id)}
                      title={isSelected ? 'Remove from selection stack' : 'Add to selection stack'}
                      aria-label={isSelected ? 'Remove from selection stack' : 'Add to selection stack'}
                      style={{
                        width: '28px', height: '28px', borderRadius: '7px',
                        border: `1px solid ${isSelected ? '#EC170F' : 'rgba(255,255,255,0.22)'}`,
                        background: isSelected ? '#EC170F' : 'rgba(7,6,14,0.75)',
                        color: '#FFFFFF', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      {isSelected ? <Check size={13} /> : <span style={{ width: '10px', height: '10px', borderRadius: '2px', border: '1.5px solid currentColor' }} />}
                    </button>
                    <button onClick={() => openEdit(proj)} style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid rgba(139,92,246,0.35)', background: 'rgba(139,92,246,0.2)', color: '#c4b5fd', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Edit project">
                      <Edit2 size={12} />
                    </button>
                    <HoldToConfirmButton
                      variant="icon"
                      size={28}
                      title="Hold to delete project"
                      ariaLabel={`Hold to delete ${proj.title}`}
                      onConfirm={() => handleDelete(proj._id)}
                      bg="rgba(239,68,68,0.18)"
                      borderColor="rgba(239,68,68,0.4)"
                      color="#fca5a5"
                      icon={<Trash2 size={12} />}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-muted)' }}>
          <FolderGit2 size={40} style={{ opacity: 0.3, marginBottom: '1rem' }} />
          <p>No projects yet. {isAdmin ? 'Create one to get started!' : 'Ask an admin to add projects.'}</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="glass-strong" style={{ borderRadius: 'var(--radius-xl)', padding: '2rem', width: '100%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto', border: '1px solid var(--border-default)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                {editTarget ? 'Edit Project' : 'Create Project'}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {error && <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#fca5a5', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</div>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>Title *</label>
                <input id="proj-title" style={inputStyle} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Project title..." />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>Description *</label>
                <textarea id="proj-desc" style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What does this project do?" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>Status</label>
                  <select id="proj-status" style={inputStyle} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as typeof form.status }))}>
                    <option value="Planning">Planning</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>Visibility</label>
                  <select id="proj-visibility" style={inputStyle} value={form.visibility} onChange={e => setForm(f => ({ ...f, visibility: e.target.value as 'public' | 'private' }))}>
                    <option value="private">Private</option>
                    <option value="public">Public</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>Progress ({form.progress}%)</label>
                <input type="range" min={0} max={100} value={form.progress} onChange={e => setForm(f => ({ ...f, progress: +e.target.value }))} style={{ width: '100%', accentColor: 'var(--accent-primary)' }} />
              </div>

              {/* Landing Page Preview / Cover Image Upload Option */}
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 700, color: '#f59e0b', marginBottom: '5px' }}>
                  <ImageIcon size={14} /> Landing Page Display Image (Cover Image)
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    style={inputStyle}
                    value={form.coverImage}
                    onChange={e => setForm(f => ({ ...f, coverImage: e.target.value }))}
                    placeholder="https://... website URL or image URL"
                  />
                  <label
                    style={{
                      padding: '10px 14px',
                      borderRadius: '8px',
                      background: 'rgba(245, 158, 11, 0.15)',
                      border: '1px solid rgba(245, 158, 11, 0.4)',
                      color: '#f59e0b',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      cursor: uploadingImage ? 'not-allowed' : 'pointer',
                      whiteSpace: 'nowrap',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      flexShrink: 0,
                    }}
                  >
                    <Upload size={14} /> {uploadingImage ? 'Uploading...' : 'Upload File'}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      disabled={uploadingImage}
                      onChange={handleUploadCoverImage}
                    />
                  </label>
                </div>
                <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Tip: Upload screenshot image file OR paste your website URL (e.g. <code>https://dsc-panimalar-ads.in/</code>) to generate live screenshot automatically!
                </span>
                {form.coverImage && (
                  <div style={{ marginTop: '8px', position: 'relative', width: '100%', height: '140px', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(245,158,11,0.3)', background: '#090d16' }}>
                    <img src={getProjectCoverSrc(form.coverImage)} alt="Landing Page Cover Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f, coverImage: '' }))}
                      style={{
                        position: 'absolute', top: '8px', right: '8px', width: '26px', height: '26px', borderRadius: '50%',
                        background: 'rgba(0,0,0,0.7)', border: 'none', color: 'white', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>GitHub URL</label>
                  <input style={inputStyle} value={form.githubUrl} onChange={e => setForm(f => ({ ...f, githubUrl: e.target.value }))} placeholder="https://github.com/..." />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>Demo URL</label>
                  <input style={inputStyle} value={form.demoUrl} onChange={e => setForm(f => ({ ...f, demoUrl: e.target.value }))} placeholder="https://..." />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>Project URL (Hyperlink)</label>
                <input style={inputStyle} value={form.projectUrl} onChange={e => setForm(f => ({ ...f, projectUrl: e.target.value }))} placeholder="https://yourproject.com — makes the title a clickable link" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>Notes (internal)</label>
                <textarea style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Private notes..." />
              </div>
              {members.length > 0 && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>Assign Members</label>
                  <StackedMemberSelector
                    members={members}
                    selectedIds={form.assignedMembers}
                    onToggle={toggleMember}
                    accent="#8b5cf6"
                  />
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button onClick={() => setShowModal(false)} style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid var(--border-default)', background: 'transparent', color: 'var(--text-secondary)', fontSize: '0.875rem', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button
                  id="proj-save-btn"
                  onClick={handleSave}
                  disabled={saving}
                  className="editorial-btn-primary"
                  style={{
                    padding: '10px 20px', fontSize: '0.78rem',
                    opacity: saving ? 0.65 : 1,
                    cursor: saving ? 'not-allowed' : 'pointer',
                  }}
                >
                  <Save size={14} /> {saving ? 'Saving...' : 'Save Project'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vault Editor Modal */}
      {activeVaultProject && (
        <VaultEditor 
          projectId={activeVaultProject.id}
          projectTitle={activeVaultProject.title}
          onClose={() => setActiveVaultProject(null)}
        />
      )}

      {/* Floating Selection Stack Dock for Admin Bulk Actions */}
      {isAdmin && (
        <SelectionStackDock
          items={selectedIds
            .map((id) => projects.find((p) => p._id === id))
            .filter(Boolean)
            .map((p) => ({
              id: p!._id,
              title: p!.title,
              subtitle: `${p!.status} · ${p!.visibility}`,
              accent: p!.status === 'Completed' ? '#06b6d4' : p!.status === 'Active' ? '#10b981' : '#f59e0b',
            }))}
          onRemove={toggleStackSelect}
          onClear={() => setSelectedIds([])}
          onBulkDelete={handleBulkDelete}
          deleteLabel="Hold to Delete"
          unitLabel="projects"
        />
      )}
    </div>
  );
}
