import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, BookOpen, Send, Calendar, LogOut as LogoutIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function Profile() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [myResources, setMyResources] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/api/resources')
            .then(({ data }) => setMyResources(data.filter(r => r.uploader_id === user?.id)))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const handleLogout = () => {
        logout();
        toast.success('Signed out');
        navigate('/');
    };

    return (
        <div className="page">
            <div className="container" style={{ maxWidth: 700 }}>
                <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="page-title">
                        <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}><User size={30} color="var(--navy-700)" /> My Profile</h1>
                        <p>Your account details and contributions</p>
                    </div>
                </motion.div>

                <motion.div className="card" style={{ marginBottom: '1.5rem' }}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <div className="card-body">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, var(--navy-800), var(--navy-500))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.5rem', fontWeight: 700, border: '3px solid var(--gold-400)', flexShrink: 0 }}>
                                {user?.avatar_initials || user?.name?.[0]}
                            </div>
                            <div style={{ flex: 1 }}>
                                <h2 style={{ fontSize: '1.4rem', marginBottom: '0.2rem' }}>{user?.name}</h2>
                                <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{user?.email}</p>
                                <span className={`badge ${user?.role === 'admin' ? 'badge-admin' : 'badge-approved'}`} style={{ textTransform: 'capitalize' }}>
                                    {user?.role}
                                </span>
                            </div>
                            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                                <LogoutIcon size={16} /> Sign Out
                            </button>
                        </div>
                    </div>
                </motion.div>

                <motion.div className="grid-2" style={{ marginBottom: '1.5rem' }}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <div className="stat-card">
                        <div className="stat-icon navy"><BookOpen size={22} /></div>
                        <div>
                            <div className="stat-value">{loading ? '–' : myResources.length}</div>
                            <div className="stat-label">Resources Shared</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon gold"><Send size={22} /></div>
                        <div>
                            <div className="stat-value">{loading ? '–' : myResources.reduce((s, r) => s + r.download_count, 0)}</div>
                            <div className="stat-label">Total Downloads</div>
                        </div>
                    </div>
                </motion.div>

                {!loading && myResources.length > 0 && (
                    <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <div className="card-header"><h3 style={{ fontSize: '1rem', fontFamily: 'Inter', fontWeight: 600 }}>My Uploads</h3></div>
                        <div className="card-body" style={{ padding: 0 }}>
                            {myResources.map(r => (
                                <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
                                    <BookOpen size={18} color="var(--navy-400)" style={{ flexShrink: 0 }} />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>{r.title}</p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.category} · {r.download_count} downloads</p>
                                    </div>
                                    <span className="badge badge-admin">{r.file_type}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
