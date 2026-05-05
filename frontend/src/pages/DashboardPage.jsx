import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FolderKanban, CheckSquare, Clock, AlertTriangle, TrendingUp, ArrowRight } from 'lucide-react';

const statusColors = { TODO: 'todo', IN_PROGRESS: 'inprogress', IN_REVIEW: 'inreview', DONE: 'done' };
const priorityColors = { LOW: 'low', MEDIUM: 'medium', HIGH: 'high', URGENT: 'urgent' };

function StatCard({ icon: Icon, label, value, color, sublabel }) {
  return (
    <div className="card" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <div style={{ background: `${color}20`, borderRadius: 10, padding: 12, display: 'flex', flexShrink: 0 }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <p style={{ fontSize: 28, fontWeight: 800, lineHeight: 1 }}>{value}</p>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 3 }}>{label}</p>
        {sublabel && <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sublabel}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.get().then(r => setData(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="loader" /></div>;

  const progress = data?.totalTasks > 0 ? Math.round((data.doneTasks / data.totalTasks) * 100) : 0;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.fullName?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>Here's what's happening across your projects</p>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard icon={FolderKanban} label="Total Projects" value={data?.totalProjects ?? 0} color="var(--accent)" />
        <StatCard icon={CheckSquare} label="Total Tasks" value={data?.totalTasks ?? 0} color="var(--info)" />
        <StatCard icon={TrendingUp} label="Completed" value={data?.doneTasks ?? 0} color="var(--success)" sublabel={`${progress}% done`} />
        <StatCard icon={AlertTriangle} label="Overdue" value={data?.overdueTasks ?? 0} color="var(--danger)" />
      </div>

      {/* Progress bar */}
      {data?.totalTasks > 0 && (
        <div className="card" style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <p style={{ fontWeight: 700, fontSize: 15 }}>Overall Progress</p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{data.doneTasks} of {data.totalTasks} tasks completed</p>
            </div>
            <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--success)' }}>{progress}%</span>
          </div>
          <div style={{ height: 8, background: 'var(--bg-hover)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: 'var(--success)', borderRadius: 4, transition: 'width 0.6s ease' }} />
          </div>
          <div style={{ display: 'flex', gap: 20, marginTop: 12, fontSize: 13, color: 'var(--text-muted)' }}>
            <span>🔵 In Progress: {data.inProgressTasks}</span>
            <span>⚪ Todo: {data.todoTasks}</span>
            <span>✅ Done: {data.doneTasks}</span>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Tasks */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Tasks</h2>
            <Link to="/my-tasks" className="btn btn-secondary btn-sm">View all <ArrowRight size={12} /></Link>
          </div>
          {data?.recentTasks?.length === 0 ? (
            <div className="empty-state"><p>No tasks yet</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data?.recentTasks?.map(task => (
                <div key={task.id} style={{ padding: '10px 12px', background: 'var(--bg-hover)', borderRadius: 'var(--radius)', borderLeft: `3px solid var(--status-${statusColors[task.status]})` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.4 }}>{task.title}</p>
                    <span className={`badge badge-${statusColors[task.status]}`}>{task.status.replace('_', ' ')}</span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{task.projectName}</p>
                  {task.overdue && <span className="badge badge-overdue" style={{ marginTop: 4 }}>Overdue</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Projects */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Projects</h2>
            <Link to="/projects" className="btn btn-secondary btn-sm">View all <ArrowRight size={12} /></Link>
          </div>
          {data?.recentProjects?.length === 0 ? (
            <div className="empty-state"><p>No projects yet</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data?.recentProjects?.map(project => {
                const pct = project.totalTasks > 0 ? Math.round((project.completedTasks / project.totalTasks) * 100) : 0;
                return (
                  <Link key={project.id} to={`/projects/${project.id}`} style={{ textDecoration: 'none' }}>
                    <div style={{ padding: '10px 12px', background: 'var(--bg-hover)', borderRadius: 'var(--radius)', transition: 'background 0.15s' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{project.name}</p>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{pct}%</span>
                      </div>
                      <div style={{ height: 4, background: 'var(--border)', borderRadius: 2 }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent)', borderRadius: 2 }} />
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>{project.totalTasks} tasks · {project.members.length + 1} members</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
