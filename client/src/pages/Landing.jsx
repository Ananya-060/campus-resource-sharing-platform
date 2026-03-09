import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Users, Upload as UploadIcon, Share2, ShieldCheck, ArrowRight, GraduationCap, Star, FileText, CheckCircle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const fadeUp = { hidden: { opacity: 0, y: 32 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.12, duration: 0.55, ease: [0.4, 0, 0.2, 1] } }) };
const fadeIn = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.5 } } };

const features = [
    { icon: UploadIcon, title: 'Share Resources', desc: 'Upload notes, papers & study materials for your campus' },
    { icon: BookOpen, title: 'Browse & Search', desc: 'Find academic resources uploaded by fellow students' },
    { icon: CheckCircle, title: 'Request Access', desc: 'Send a request and get approved to download files' },
    { icon: ShieldCheck, title: 'Secure & Trusted', desc: 'Role-based access with JWT-secured authentication' },
];

export default function Landing() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [tab, setTab] = useState('login');
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '' });

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            const url = tab === 'login' ? '/api/auth/login' : '/api/auth/register';
            const body = tab === 'login' ? { email: form.email, password: form.password } : form;
            const { data } = await axios.post(url, body);
            login(data);
            toast.success(tab === 'login' ? `Welcome back, ${data.user.name}!` : `Welcome to EduShare, ${data.user.name}!`);
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--cream)', overflowX: 'hidden' }}>
            <section className="hero">
                <div className="hero-bg-pattern">
                    <div className="hero-orb" style={{ width: 500, height: 500, top: '-100px', right: '-100px', animationDelay: '0s' }} />
                    <div className="hero-orb" style={{ width: 300, height: 300, bottom: '50px', left: '10%', animationDelay: '2s' }} />
                    <div className="hero-orb" style={{ width: 200, height: 200, top: '40%', right: '35%', animationDelay: '4s', background: 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)' }} />
                </div>

                <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center', padding: '6rem 1.5rem' }}>
                    <motion.div className="hero-content" variants={fadeIn} initial="hidden" animate="visible">
                        <motion.div className="hero-eyebrow" variants={fadeUp} custom={0} initial="hidden" animate="visible">
                            <GraduationCap size={14} />
                            Campus Academic Network
                        </motion.div>
                        <motion.h1 className="hero-title" variants={fadeUp} custom={1} initial="hidden" animate="visible">
                            Share Knowledge,<br /><span>Grow Together</span>
                        </motion.h1>
                        <motion.p className="hero-subtitle" variants={fadeUp} custom={2} initial="hidden" animate="visible">
                            EduShare is your campus-wide platform to upload, discover, and access academic resources — notes, papers, assignments, and more.
                        </motion.p>
                        <motion.div className="hero-actions" variants={fadeUp} custom={3} initial="hidden" animate="visible">
                            <button onClick={() => { setTab('register'); document.getElementById('auth-card').scrollIntoView({ behavior: 'smooth' }); }}
                                className="btn btn-gold btn-lg">
                                Get Started <ArrowRight size={18} />
                            </button>
                            <button onClick={() => document.getElementById('auth-card').scrollIntoView({ behavior: 'smooth' })}
                                className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: '2px solid rgba(255,255,255,0.25)' }}>
                                Sign In
                            </button>
                        </motion.div>
                    </motion.div>

                    <div className="hero-visual" style={{ flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
                        {[
                            { icon: FileText, title: 'Study Notes', desc: '2,400+ materials shared', delay: 0 },
                            { icon: Users, title: 'Active Students', desc: '850 campus members', delay: 1.5 },
                            { icon: Star, title: 'Top Rated', desc: 'Quality-vetted content', delay: 3 },
                        ].map(({ icon: Icon, title, desc, delay }) => (
                            <motion.div key={title} className="feature-float-card"
                                style={{ animationDelay: `${delay}s`, maxWidth: 260 }}
                                initial={{ opacity: 0, x: 40 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: delay * 0.3 + 0.5, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}>
                                <div className="fc-icon"><Icon size={20} /></div>
                                <h4>{title}</h4>
                                <p>{desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section style={{ padding: '5rem 0', background: '#fff' }}>
                <div className="container">
                    <motion.div style={{ textAlign: 'center', marginBottom: '3rem' }}
                        initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
                        <h2 style={{ marginBottom: '0.75rem' }}>Everything you need to collaborate</h2>
                        <p style={{ color: 'var(--text-muted)', maxWidth: 480, margin: '0 auto', fontSize: '1.05rem' }}>
                            A complete academic resource ecosystem built for your campus community.
                        </p>
                    </motion.div>
                    <div className="grid-4">
                        {features.map(({ icon: Icon, title, desc }, i) => (
                            <motion.div key={title} className="card" style={{ padding: '1.75rem', textAlign: 'center' }}
                                initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.45 }}>
                                <div style={{ width: 52, height: 52, borderRadius: 'var(--radius-md)', background: 'var(--navy-100)', color: 'var(--navy-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                    <Icon size={24} />
                                </div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem', fontFamily: 'Inter, sans-serif', fontWeight: 600 }}>{title}</h3>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="auth-card" style={{ padding: '5rem 0', background: 'linear-gradient(135deg, var(--navy-900) 0%, var(--navy-700) 100%)' }}>
                <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
                    <motion.div className="auth-card"
                        initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }} transition={{ duration: 0.55 }}>
                        <div className="auth-logo">
                            <div className="logo-icon">
                                <BookOpen size={28} color="#d4b44c" />
                            </div>
                            <h2>{tab === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
                            <p>{tab === 'login' ? 'Sign in to access your campus resources' : 'Join your campus academic community'}</p>
                        </div>

                        <div className="tabs" style={{ width: '100%', marginBottom: '1.5rem' }}>
                            <button className={`tab-btn ${tab === 'login' ? 'active' : ''}`} style={{ flex: 1 }} onClick={() => setTab('login')}>Sign In</button>
                            <button className={`tab-btn ${tab === 'register' ? 'active' : ''}`} style={{ flex: 1 }} onClick={() => setTab('register')}>Register</button>
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.form key={tab} onSubmit={handleSubmit}
                                initial={{ opacity: 0, x: tab === 'login' ? -20 : 20 }}
                                animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: tab === 'login' ? 20 : -20 }}
                                transition={{ duration: 0.25 }}>
                                {tab === 'register' && (
                                    <div className="form-group">
                                        <label>Full Name</label>
                                        <input className="form-control" name="name" placeholder="e.g. Priya Sharma" value={form.name} onChange={handleChange} required />
                                    </div>
                                )}
                                <div className="form-group">
                                    <label>College Email</label>
                                    <input className="form-control" name="email" type="email" placeholder="name@college.edu" value={form.email} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Password</label>
                                    <input className="form-control" name="password" type="password" placeholder={tab === 'register' ? 'Min. 6 characters' : '••••••••'} value={form.password} onChange={handleChange} required />
                                </div>
                                {tab === 'login' && (
                                    <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', cursor: 'pointer' }}>Forgot Password?</p>
                                    </div>
                                )}
                                <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: '1.25rem' }}>
                                    {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Please wait...</> : tab === 'login' ? 'Sign In to EduShare' : 'Create My Account'}
                                </button>
                            </motion.form>
                        </AnimatePresence>

                        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
                            <button onClick={() => setTab(tab === 'login' ? 'register' : 'login')} style={{ background: 'none', border: 'none', color: 'var(--navy-600)', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem' }}>
                                {tab === 'login' ? 'Register here' : 'Sign in'}
                            </button>
                        </p>
                    </motion.div>
                </div>
            </section>

            <footer style={{ background: 'var(--navy-900)', color: 'rgba(255,255,255,0.5)', textAlign: 'center', padding: '1.5rem', fontSize: '0.82rem' }}>
                © {new Date().getFullYear()} EduShare — Campus Resource Sharing Platform. Built for academic excellence.
            </footer>
        </div>
    );
}
