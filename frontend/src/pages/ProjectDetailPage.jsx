import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectsAPI, tasksAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, X, ArrowLeft, Pencil, Trash2, Users, ChevronDown } from 'lucide-react';

const STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
const statusColors = { TODO: 'todo', IN_PROGRESS: 'inprogress', IN_REVIEW: 'inreview', DONE: 'done' };
const priorityColors = { LOW: 'low', MEDIUM: 'medium', HIGH: 'high', URGENT: 'urgent' };

function TaskModal({ onClose, onSuccess, projectId, members, task }) {
  const editing = !!task;
  const [form, setForm] = useState(task ? {
    title: task.title, description: task.description || '', status: task.status,
    priority: task.priority, dueDate: task.dueDate || '', assigneeId: task.assignee?.id || ''
  } : { title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '', assigneeId: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...form, assigneeId: form.assigneeId || null, dueDate: form.dueDate || null };
    try {
      if (editing) await tasksAPI.update(task.id, payload);
      else await tasksAPI.create(projectId, payload);
      toast.success(editing ? 'Task updated!' : 'Task created!');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{editing ? 'Edit Task' : 'Create Task'}</h2>
          <button className="btn-icon" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" placeholder="Task title" value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="Describe the task..." value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input className="form-input" type="date" value={form.dueDate}
                onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Assignee</label>
              <select className="form-select" value={form.assigneeId} onChange={e => setForm(p => ({ ...p, assigneeId: e.target.value ? parseInt(e.target.value) : '' }))}>
                <option value="">Unassigned</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.fullName}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="loader" style={{ width: 14, height: 14 }} /> : editing ? 'Update Task' : <><Plus size={14} /> Create Task</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const [changing, setChanging] = useState(false);

  const handleStatusChange = async (newStatus) => {
    setChanging(true);
    try {
      await tasksAPI.updateStatus(task.id, newStatus);
      onStatusChange(task.id, newStatus);
    } catch { toast.error('Failed to update status'); }
    finally { setChanging(false); }
  };

  return (
    <div className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10, borderLeft: `3px solid var(--status-${statusColors[task.status]})`, transition: 'box-shadow 0.15s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <p style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4, flex: 1 }}>{task.title}</p>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn-icon" style={{ padding: 5 }} onClick={() => onEdit(task)}><Pencil size={12} /></button>
          <button className="btn-icon" style={{ padding: 5, color: 'var(--danger)' }} onClick={() => onDelete(task.id)}><Trash2 size={12} /></button>
        </div>
      </div>
      {task.description && <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{task.description}</p>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <span className={`badge badge-${priorityColors[task.priority]}`}>{task.priority}</span>
        {task.overdue && <span className="badge badge-overdue">Overdue</span>}
      </div>
      {task.dueDate && <p style={{ fontSize: 11, color: task.overdue ? 'var(--danger)' : 'var(--text-muted)' }}>Due: {task.dueDate}</p>}
      {task.assignee && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: '#fff' }}>
            {task.assignee.fullName[0]}
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{task.assignee.fullName}</span>
        </div>
      )}
      <select className="form-select" style={{ fontSize: 12, padding: '4px 8px' }}
        value={task.status} onChange={e => handleStatusChange(e.target.value)} disabled={changing}>
        {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
      </select>
    </div>
  );
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('ALL');

  const allMembers = project ? [project.owner, ...project.members] : [];

  const load = async () => {
    try {
      const [p, t] = await Promise.all([projectsAPI.getById(id), tasksAPI.getByProject(id)]);
      setProject(p.data.data);
      setTasks(t.data.data);
    } catch { toast.error('Failed to load project'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleDelete = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(taskId);
      setTasks(p => p.filter(t => t.id !== taskId));
      toast.success('Task deleted');
    } catch { toast.error('Failed to delete task'); }
  };

  const handleStatusChange = (taskId, newStatus) => {
    setTasks(p => p.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    toast.success('Status updated');
  };

  if (loading) return <div className="page-loader"><div className="loader" /></div>;
  if (!project) return <div>Project not found</div>;

  const filtered = filter === 'ALL' ? tasks : tasks.filter(t => t.status === filter);
  const isOwner = project.owner.id === parseInt(user.userId);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Link to="/projects" className="btn btn-secondary btn-sm" style={{ marginBottom: 16 }}>
          <ArrowLeft size={13} /> Back to Projects
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>{project.name}</h1>
            {project.description && <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: 14 }}>{project.description}</p>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
              <Users size={13} color="var(--text-muted)" />
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {allMembers.map(m => m.fullName).join(', ')}
              </span>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => { setEditingTask(null); setShowModal(true); }}>
            <Plus size={15} /> Add Task
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        {['ALL', ...STATUSES].map(s => {
          const count = s === 'ALL' ? tasks.length : tasks.filter(t => t.status === s).length;
          return (
            <button key={s} onClick={() => setFilter(s)}
              className={`badge badge-${s === 'ALL' ? 'member' : statusColors[s]}`}
              style={{ cursor: 'pointer', border: filter === s ? '1.5px solid currentColor' : '1.5px solid transparent', padding: '5px 12px', fontSize: 12 }}>
              {s === 'ALL' ? 'All' : s.replace('_', ' ')} ({count})
            </button>
          );
        })}
      </div>

      {/* Kanban columns */}
      {filter === 'ALL' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {STATUSES.map(status => {
            const col = tasks.filter(t => t.status === status);
            return (
              <div key={status}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span className={`badge badge-${statusColors[status]}`}>{status.replace('_', ' ')}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>{col.length}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {col.map(task => (
                    <TaskCard key={task.id} task={task}
                      onEdit={t => { setEditingTask(t); setShowModal(true); }}
                      onDelete={handleDelete}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                  {col.length === 0 && (
                    <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, border: '1px dashed var(--border)', borderRadius: 'var(--radius)' }}>
                      No tasks
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
          {filtered.map(task => (
            <TaskCard key={task.id} task={task}
              onEdit={t => { setEditingTask(t); setShowModal(true); }}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          ))}
          {filtered.length === 0 && (
            <div className="empty-state"><p>No tasks in this status</p></div>
          )}
        </div>
      )}

      {showModal && (
        <TaskModal
          projectId={id}
          task={editingTask}
          members={allMembers}
          onClose={() => { setShowModal(false); setEditingTask(null); }}
          onSuccess={load}
        />
      )}
    </div>
  );
}
