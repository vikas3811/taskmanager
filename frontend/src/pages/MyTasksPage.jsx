import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tasksAPI } from '../services/api';
import { AlertTriangle, CheckSquare, Clock, ArrowRight } from 'lucide-react';

const statusColors  = { TODO: 'todo', IN_PROGRESS: 'inprogress', IN_REVIEW: 'inreview', DONE: 'done' };
const priorityColors = { LOW: 'low', MEDIUM: 'medium', HIGH: 'high', URGENT: 'urgent' };

export default function MyTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    Promise.all([tasksAPI.getMyTasks(), tasksAPI.getOverdue()]).then(([t, o]) => {
      setTasks(t.data.data);
      setOverdue(o.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await tasksAPI.updateStatus(id, status);
      setTasks(p => p.map(t => t.id === id ? { ...t, status } : t));
    } catch {}
  };

  const STATUSES = ['ALL', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];
  const filtered = filter === 'ALL' ? tasks : tasks.filter(t => t.status === filter);

  if (loading) return <div className="page-loader"><div className="loader" /></div>;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>My Tasks</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>Tasks assigned to you across all projects</p>
      </div>

      {overdue.length > 0 && (
        <div className="card" style={{ marginBottom: 20, borderColor: 'rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <AlertTriangle size={16} color="var(--danger)" />
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--danger)' }}>{overdue.length} Overdue Task{overdue.length > 1 ? 's' : ''}</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {overdue.map(task => (
              <div key={task.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-hover)', borderRadius: 'var(--radius)' }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600 }}>{task.title}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{task.projectName} · Due {task.dueDate}</p>
                </div>
                <Link to={`/projects/${task.projectId}`} className="btn btn-secondary btn-sm">
                  View <ArrowRight size={11} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {STATUSES.map(s => {
          const count = s === 'ALL' ? tasks.length : tasks.filter(t => t.status === s).length;
          return (
            <button key={s} onClick={() => setFilter(s)}
              className={`badge badge-${s === 'ALL' ? 'member' : statusColors[s]}`}
              style={{ cursor: 'pointer', border: filter === s ? '1.5px solid currentColor' : '1.5px solid transparent', padding: '6px 14px', fontSize: 12 }}>
              {s === 'ALL' ? 'All' : s.replace('_', ' ')} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <CheckSquare size={40} />
          <p>No tasks found</p>
          <small>{filter === 'ALL' ? 'You have no tasks assigned to you' : `No tasks with status "${filter.replace('_', ' ')}"`}</small>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(task => (
            <div key={task.id} className="card" style={{ padding: '14px 18px', borderLeft: `3px solid var(--status-${statusColors[task.status]})`, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <p style={{ fontSize: 14, fontWeight: 600 }}>{task.title}</p>
                  {task.overdue && <span className="badge badge-overdue">Overdue</span>}
                </div>
                <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                  <span>📁 {task.projectName}</span>
                  {task.dueDate && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={11} /> {task.dueDate}</span>}
                  <span className={`badge badge-${priorityColors[task.priority]}`}>{task.priority}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <select className="form-select" style={{ fontSize: 12, padding: '4px 8px', width: 'auto' }}
                  value={task.status} onChange={e => handleStatusChange(task.id, e.target.value)}>
                  {['TODO','IN_PROGRESS','IN_REVIEW','DONE'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
                <Link to={`/projects/${task.projectId}`} className="btn btn-secondary btn-sm">
                  <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
