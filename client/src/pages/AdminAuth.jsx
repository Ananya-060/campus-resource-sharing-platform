import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowLeft, BookOpen } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function AdminAuth() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ email: '', password: '' });

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await axios.post('/api/auth/login', form);
            if (data.user.role !== 'admin') {
                toast.error('Unauthorized. This portal is for administrators only.');
                return;
            }
            login(data);
            toast.success(`Welcome to the Admin Portal, ${data.user.name}`);
            navigate('/admin');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--navy-900)', color: '#fff' }}>
            <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }}
                style={{ width: '100%', maxWidth: 400, padding: '2.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}
            >
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ width: 60, height: 60, background: 'var(--gold-500)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                        <ShieldCheck size={32} color="var(--navy-900)" />
                    </div>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>Admin Portal</h2>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label style={{ color: 'rgba(255,255,255,0.8)' }}>Admin Identity (Email)</label>
                        <input 
                            className="form-control" 
                            style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                            name="email" 
                            type="email" 
                            placeholder="admin@campus.edu" 
                            value={form.email} 
                            onChange={handleChange} 
                            required 
                        />
                    </div>
                    <div className="form-group">
                        <label style={{ color: 'rgba(255,255,255,0.8)' }}>Security Key (Password)</label>
                        <input 
                            className="form-control" 
                            style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                            name="password" 
                            type="password" 
                            placeholder="••••••••" 
                            value={form.password} 
                            onChange={handleChange} 
                            required 
                        />
                    </div>
                    <button type="submit" className="btn btn-gold btn-full btn-lg" style={{ marginTop: '1.5rem' }} disabled={loading}>
                        {loading ? <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : 'Authorize Access'}
                    </button>
                    <button type="button" onClick={() => navigate('/')} className="btn btn-ghost btn-full btn-sm" style={{ marginTop: '1rem', color: 'rgba(255,255,255,0.5)' }}>
                        <ArrowLeft size={16} style={{ marginRight: 8 }} /> Return to Main Landing
                    </button>
                </form>

                <div style={{ marginTop: '3rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: 0.5 }}>
                        <BookOpen size={16} />
                        <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>EDUSHARE SECURE PORTAL</span>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
