import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectsAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, FolderKanban, Users, CheckSquare, AlertTriangle, X, Trash2, ArrowRight } from 'lucide-react';

function ProjectModal({ onClose, onSuccess, users }) {
  const [form, setForm] = useState({ name: '', description: '', memberIds: [] });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await projectsAPI.create(form);
      toast.success('Project created!');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally { setLoading(false); }
  };

  const toggleMember = (id) => {
    setForm(p => ({
      ...p,
      memberIds: p.memberIds.includes(id) ? p.memberIds.filter(m => m !== id) : [...p.memberIds, id]
    }));
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Create New Project</h2>
          <button className="btn-icon" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Project Name *</label>
            <input className="form-input" placeholder="e.g. Mobile App Redesign" value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="What is this project about?" value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Add Members</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 180, overflowY: 'auto' }}>
              {users.map(u => (
                <label key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius)', background: form.memberIds.includes(u.id) ? 'var(--accent-light)' : 'var(--bg-hover)', cursor: 'pointer', border: `1px solid ${form.memberIds.includes(u.id) ? 'var(--accent)' : 'transparent'}` }}>
                  <input type="checkbox" checked={form.memberIds.includes(u.id)} onChange={() => toggleMember(u.id)} style={{ accentColor: 'var(--accent)' }} />
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600 }}>{u.fullName}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{u.email}</p>
                  </div>
                  <span className={`badge badge-${u.role.toLowerCase()}`} style={{ marginLeft: 'auto' }}>{u.role}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="loader" style={{ width: 14, height: 14 }} /> : <><Plus size={14} /> Create Project</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const { user, isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = () => {
    Promise.all([projectsAPI.getAll(), usersAPI.getAll()]).then(([p, u]) => {
      setProjects(p.data.data);
      setUsers(u.data.data.filter(u2 => u2.id !== parseInt(user.userId)));
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this project and all its tasks?')) return;
    try {
      await projectsAPI.delete(id);
      toast.success('Project deleted');
      setProjects(p => p.filter(pr => pr.id !== id));
    } catch { toast.error('Failed to delete project'); }
  };

  if (loading) return <div className="page-loader"><div className="loader" /></div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>Projects</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>{projects.length} project{projects.length !== 1 ? 's' : ''} accessible</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> New Project
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="card empty-state">
          <FolderKanban size={48} />
          <p>No projects yet</p>
          <small>{isAdmin ? 'Create your first project to get started' : 'You have not been added to any project yet'}</small>
          {isAdmin && <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowModal(true)}><Plus size={14} /> Create Project</button>}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 18 }}>
          {projects.map(project => {
            const pct = project.totalTasks > 0 ? Math.round((project.completedTasks / project.totalTasks) * 100) : 0;
            const isOwner = project.owner.id === parseInt(user.userId);
            return (
              <div key={project.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, transition: 'border-color 0.15s', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{project.name}</h3>
                    {project.description && <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>{project.description}</p>}
                  </div>
                  {isOwner && (
                    <button className="btn-icon" style={{ color: 'var(--danger)', borderColor: 'transparent' }} onClick={() => handleDelete(project.id)}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><CheckSquare size={13} /> {project.totalTasks} tasks</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Users size={13} /> {project.members.length + 1} members</span>
                  {project.overdueTasks > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--danger)' }}><AlertTriangle size={13} /> {project.overdueTasks} overdue</span>}
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5, color: 'var(--text-muted)' }}>
                    <span>Progress</span><span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{pct}%</span>
                  </div>
                  <div style={{ height: 5, background: 'var(--bg-hover)', borderRadius: 3 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: pct === 100 ? 'var(--success)' : 'var(--accent)', borderRadius: 3, transition: 'width 0.4s' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff' }}>
                      {project.owner.fullName[0]}
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{isOwner ? 'You' : project.owner.fullName}</span>
                  </div>
                  <Link to={`/projects/${project.id}`} className="btn btn-secondary btn-sm">
                    View <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && <ProjectModal onClose={() => setShowModal(false)} onSuccess={load} users={users} />}
    </div>
  );
}
