import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Users, BookOpen, Inbox, Download, Trash2, TrendingUp, BarChart3, Star, ThumbsUp } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

function BarChart({ data, labelKey, valueKey, color = 'var(--navy-600)' }) {
    if (!data || data.length === 0) return <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '1rem' }}>No data yet.</p>;
    const max = Math.max(...data.map(d => Number(d[valueKey])));
    return (
        <div className="bar-chart">
            {data.map((d, i) => (
                <div key={i} className="bar-row">
                    <span className="bar-label">{d[labelKey]}</span>
                    <div className="bar-track">
                        <motion.div className="bar-fill"
                            style={{ background: color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${max > 0 ? (Number(d[valueKey]) / max) * 100 : 0}%` }}
                            transition={{ delay: i * 0.07, duration: 0.5, ease: [0.4, 0, 0.2, 1] }} />
                    </div>
                    <span className="bar-value">{d[valueKey]}</span>
                </div>
            ))}
        </div>
    );
}

function Sparkline({ data }) {
    if (!data || data.length === 0) return <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '1rem' }}>No uploads in the last 7 days.</p>;
    const max = Math.max(...data.map(d => Number(d.count)), 1);
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        const found = data.find(x => x.day === key);
        days.push({ day: key, count: found ? Number(found.count) : 0 });
    }
    return (
        <div className="sparkline">
            {days.map((d, i) => (
                <div key={i} className="spark-col">
                    <div className="spark-bar-wrap">
                        <motion.div className="spark-bar"
                            initial={{ height: 0 }}
                            animate={{ height: `${(d.count / max) * 100}%` }}
                            transition={{ delay: i * 0.06, duration: 0.4 }} />
                    </div>
                    <span className="spark-label">{new Date(d.day + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                </div>
            ))}
        </div>
    );
}

export default function AdminPanel() {
    const [tab, setTab] = useState('overview');
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [resources, setResources] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analyticsLoading, setAnalyticsLoading] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [s, u, r] = await Promise.all([
                axios.get('/api/admin/stats'),
                axios.get('/api/admin/users'),
                axios.get('/api/admin/resources'),
            ]);
            setStats(s.data); setUsers(u.data); setResources(r.data);
        } catch { toast.error('Failed to load admin data'); }
        finally { setLoading(false); }
    };

    const fetchAnalytics = async () => {
        setAnalyticsLoading(true);
        try {
            const { data } = await axios.get('/api/admin/analytics');
            setAnalytics(data);
        } catch { toast.error('Failed to load analytics'); }
        finally { setAnalyticsLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);
    useEffect(() => { if (tab === 'analytics' && !analytics) fetchAnalytics(); }, [tab]);

    const deleteUser = async (id, name) => {
        if (!confirm(`Remove user "${name}"? This will delete all their resources.`)) return;
        try {
            await axios.delete(`/api/admin/users/${id}`);
            toast.success(`User ${name} removed`);
            fetchData();
        } catch (err) { toast.error(err.response?.data?.error || 'Failed to remove user'); }
    };

    const deleteResource = async (id, title) => {
        if (!confirm(`Delete resource "${title}"?`)) return;
        try {
            await axios.delete(`/api/admin/resources/${id}`);
            toast.success('Resource deleted');
            fetchData();
        } catch (err) { toast.error(err.response?.data?.error || 'Failed to delete'); }
    };

    const statCards = stats ? [
        { label: 'Students', value: stats.totalUsers, icon: Users, color: 'navy' },
        { label: 'Resources', value: stats.totalResources, icon: BookOpen, color: 'gold' },
        { label: 'Total Downloads', value: stats.totalDownloads, icon: Download, color: 'green' },
        { label: 'Pending Reviews', value: stats.pendingRequests, icon: Inbox, color: 'red' },
    ] : [];

    return (
        <div className="page">
            <div className="container">
                <motion.div className="page-title" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}><ShieldCheck size={30} color="var(--navy-700)" /> Admin Panel</h1>
                    <p>Monitor users, resources, and platform activity</p>
                </motion.div>

                {loading ? (
                    <div className="loading-center"><div className="spinner" /><span>Loading admin data…</span></div>
                ) : (
                    <>
                        <div className="grid-4" style={{ marginBottom: '2rem' }}>
                            {statCards.map(({ label, value, icon: Icon, color }, i) => (
                                <motion.div key={label} className="stat-card"
                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.08 }}>
                                    <div className={`stat-icon ${color}`}><Icon size={24} /></div>
                                    <div>
                                        <div className="stat-value">{value ?? 0}</div>
                                        <div className="stat-label">{label}</div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {stats && (
                            <motion.div className="card" style={{ marginBottom: '2rem', padding: '1.25rem 1.5rem' }}
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
                                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <TrendingUp size={18} color="var(--green-500)" />
                                        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            <strong style={{ color: 'var(--green-700)' }}>{stats.approvedRequests}</strong> approved &nbsp;·&nbsp;
                                            <strong style={{ color: 'var(--gold-600)' }}>{stats.pendingRequests}</strong> pending &nbsp;·&nbsp;
                                            <strong style={{ color: 'var(--text-primary)' }}>{stats.totalRequests}</strong> total requests
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        <div className="tabs">
                            <button className={`tab-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>Overview</button>
                            <button className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>Users ({users.length})</button>
                            <button className={`tab-btn ${tab === 'resources' ? 'active' : ''}`} onClick={() => setTab('resources')}>Resources ({resources.length})</button>
                            <button className={`tab-btn ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>
                                <BarChart3 size={14} /> Analytics
                            </button>
                        </div>

                        <AnimatePresence mode="wait">
                            {tab === 'overview' && (
                                <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <div className="grid-2">
                                        <div className="card">
                                            <div className="card-header"><h3 style={{ fontSize: '1rem', fontFamily: 'Inter', fontWeight: 600 }}>Top Contributors</h3></div>
                                            <div className="card-body" style={{ padding: 0 }}>
                                                {users.sort((a, b) => b.resource_count - a.resource_count).slice(0, 5).map(u => (
                                                    <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
                                                        <div className="avatar-badge" style={{ width: 32, height: 32, fontSize: '0.75rem', flexShrink: 0 }}>{u.avatar_initials}</div>
                                                        <div style={{ flex: 1 }}>
                                                            <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{u.name}</p>
                                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</p>
                                                        </div>
                                                        <span className="badge badge-approved">{u.resource_count} resources</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="card">
                                            <div className="card-header"><h3 style={{ fontSize: '1rem', fontFamily: 'Inter', fontWeight: 600 }}>Recent Uploads</h3></div>
                                            <div className="card-body" style={{ padding: 0 }}>
                                                {resources.slice(0, 5).map(r => (
                                                    <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
                                                        <BookOpen size={18} color="var(--navy-400)" style={{ flexShrink: 0 }} />
                                                        <div style={{ flex: 1, minWidth: 0 }}>
                                                            <p style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>{r.title}</p>
                                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>by {r.uploader_name} · {r.download_count} downloads</p>
                                                        </div>
                                                        <span className="badge badge-admin">{r.file_type}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {tab === 'users' && (
                                <motion.div key="users" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <div className="card" style={{ overflow: 'hidden' }}>
                                        <div style={{ overflowX: 'auto' }}>
                                            <table className="data-table">
                                                <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Resources</th><th>Requests</th><th>Joined</th><th>Action</th></tr></thead>
                                                <tbody>
                                                    {users.map(u => (
                                                        <tr key={u.id}>
                                                            <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div className="avatar-badge" style={{ width: 30, height: 30, fontSize: '0.7rem', flexShrink: 0 }}>{u.avatar_initials}</div><strong>{u.name}</strong></div></td>
                                                            <td>{u.email}</td>
                                                            <td><span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-pending'}`}>{u.role}</span></td>
                                                            <td>{u.resource_count}</td>
                                                            <td>{u.request_count}</td>
                                                            <td>{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                                                            <td>{u.role !== 'admin' && (<button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id, u.name)}><Trash2 size={13} /></button>)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {tab === 'resources' && (
                                <motion.div key="resources" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <div className="card" style={{ overflow: 'hidden' }}>
                                        <div style={{ overflowX: 'auto' }}>
                                            <table className="data-table">
                                                <thead><tr><th>Title</th><th>Uploader</th><th>Type</th><th>Category</th><th>Downloads</th><th>Uploaded</th><th>Action</th></tr></thead>
                                                <tbody>
                                                    {resources.map(r => (
                                                        <tr key={r.id}>
                                                            <td style={{ maxWidth: 200 }}><span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500, color: 'var(--text-primary)' }}>{r.title}</span></td>
                                                            <td>{r.uploader_name}</td>
                                                            <td><span className="badge badge-admin">{r.file_type}</span></td>
                                                            <td>{r.category}</td>
                                                            <td>{r.download_count}</td>
                                                            <td>{new Date(r.created_at).toLocaleDateString('en-IN')}</td>
                                                            <td><button className="btn btn-danger btn-sm" onClick={() => deleteResource(r.id, r.title)}><Trash2 size={13} /></button></td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {tab === 'analytics' && (
                                <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    {analyticsLoading ? (
                                        <div className="loading-center"><div className="spinner" /><span>Loading analytics…</span></div>
                                    ) : analytics ? (
                                        <div className="analytics-layout">
                                            <div className="analytics-row">
                                                <div className="card analytics-card">
                                                    <div className="card-header">
                                                        <h3 style={{ fontSize: '1rem', fontFamily: 'Inter', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <BarChart3 size={16} color="var(--navy-600)" /> By Category
                                                        </h3>
                                                    </div>
                                                    <div className="card-body">
                                                        <BarChart data={analytics.byCategory} labelKey="category" valueKey="count" color="linear-gradient(90deg,var(--navy-600),var(--navy-400))" />
                                                    </div>
                                                </div>
                                                <div className="card analytics-card">
                                                    <div className="card-header">
                                                        <h3 style={{ fontSize: '1rem', fontFamily: 'Inter', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <BarChart3 size={16} color="var(--gold-600)" /> By File Type
                                                        </h3>
                                                    </div>
                                                    <div className="card-body">
                                                        <BarChart data={analytics.byFileType} labelKey="file_type" valueKey="count" color="linear-gradient(90deg,var(--gold-500),var(--gold-400))" />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="analytics-row">
                                                <div className="card analytics-card" style={{ flex: 2 }}>
                                                    <div className="card-header">
                                                        <h3 style={{ fontSize: '1rem', fontFamily: 'Inter', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <TrendingUp size={16} color="var(--green-500)" /> Uploads — Last 7 Days
                                                        </h3>
                                                    </div>
                                                    <div className="card-body">
                                                        <Sparkline data={analytics.recentUploads} />
                                                    </div>
                                                </div>
                                                <div className="card analytics-card" style={{ flex: 1 }}>
                                                    <div className="card-header">
                                                        <h3 style={{ fontSize: '1rem', fontFamily: 'Inter', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <ThumbsUp size={16} color="var(--green-700)" /> Community Feedback
                                                        </h3>
                                                    </div>
                                                    <div className="card-body">
                                                        {analytics.helpfulStats ? (
                                                            <div className="helpful-stats">
                                                                <div className="helpful-stat-item helpful-yes">
                                                                    <ThumbsUp size={20} />
                                                                    <span className="helpful-stat-value">{analytics.helpfulStats.helpful || 0}</span>
                                                                    <span className="helpful-stat-label">Helpful votes</span>
                                                                </div>
                                                                <div className="helpful-stat-item helpful-no">
                                                                    <span style={{ fontSize: '1.4rem' }}>👎</span>
                                                                    <span className="helpful-stat-value">{analytics.helpfulStats.not_helpful || 0}</span>
                                                                    <span className="helpful-stat-label">Not helpful</span>
                                                                </div>
                                                            </div>
                                                        ) : <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No votes yet.</p>}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="analytics-row">
                                                <div className="card analytics-card">
                                                    <div className="card-header">
                                                        <h3 style={{ fontSize: '1rem', fontFamily: 'Inter', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <Download size={16} color="var(--navy-600)" /> Top by Downloads
                                                        </h3>
                                                    </div>
                                                    <div className="card-body" style={{ padding: 0 }}>
                                                        {analytics.topDownloaded.length === 0
                                                            ? <p style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No downloads yet.</p>
                                                            : analytics.topDownloaded.map((r, i) => (
                                                                <div key={r.id} className="analytics-resource-row">
                                                                    <span className="analytics-rank">#{i + 1}</span>
                                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                                        <p style={{ fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>{r.title}</p>
                                                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>by {r.uploader_name}</p>
                                                                    </div>
                                                                    <span className="badge badge-approved">{r.download_count} ↓</span>
                                                                </div>
                                                            ))
                                                        }
                                                    </div>
                                                </div>
                                                <div className="card analytics-card">
                                                    <div className="card-header">
                                                        <h3 style={{ fontSize: '1rem', fontFamily: 'Inter', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                            <Star size={16} color="var(--gold-600)" /> Top Rated
                                                        </h3>
                                                    </div>
                                                    <div className="card-body" style={{ padding: 0 }}>
                                                        {analytics.topRated.length === 0
                                                            ? <p style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No ratings yet.</p>
                                                            : analytics.topRated.map((r, i) => (
                                                                <div key={r.id} className="analytics-resource-row">
                                                                    <span className="analytics-rank">#{i + 1}</span>
                                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                                        <p style={{ fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>{r.title}</p>
                                                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>by {r.uploader_name}</p>
                                                                    </div>
                                                                    <span className="badge badge-pending" style={{ background: 'var(--gold-100)', color: 'var(--gold-600)', borderColor: 'var(--border-gold)' }}>
                                                                        ★ {r.avg_stars} ({r.rating_count})
                                                                    </span>
                                                                </div>
                                                            ))
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : null}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </>
                )}
            </div>
        </div>
    );
}
