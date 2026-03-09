import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Upload as UploadIcon, FileText, X, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['General', 'Mathematics', 'Science', 'Engineering', 'Arts', 'Business', 'Language', 'History'];
const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = { 'application/pdf': ['.pdf'], 'application/msword': ['.doc'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'], 'text/plain': ['.txt'], 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'application/vnd.ms-powerpoint': ['.ppt'], 'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'] };

function bytesToMB(b) { return (b / (1024 * 1024)).toFixed(2); }

export default function Upload() {
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [form, setForm] = useState({ title: '', description: '', category: 'General', professor: '', semester: '' });
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState('');

    const onDrop = useCallback((accepted, rejected) => {
        setError('');
        if (rejected.length > 0) {
            const r = rejected[0];
            if (r.errors[0]?.code === 'file-too-large') setError('File too large. Max 10 MB allowed.');
            else setError('Invalid file type. Accepted: PDF, DOC, DOCX, TXT, Images, PPT.');
            return;
        }
        if (accepted.length) setFile(accepted[0]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop, accept: ALLOWED, maxSize: MAX_SIZE, multiple: false
    });

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async e => {
        e.preventDefault();
        if (!file) { setError('Please select a file to upload.'); return; }
        if (!form.title.trim()) { setError('Title is required.'); return; }
        setLoading(true); setError(''); setProgress(0);
        try {
            const fd = new FormData();
            fd.append('file', file);
            fd.append('title', form.title);
            fd.append('description', form.description);
            fd.append('category', form.category);
            fd.append('professor', form.professor);
            fd.append('semester', form.semester);
            await axios.post('/api/resources/upload', fd, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: e => setProgress(Math.round((e.loaded * 100) / e.total)),
            });
            toast.success('Resource uploaded successfully! 🎉');
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Upload failed. Please try again.');
        } finally { setLoading(false); }
    };

    return (
        <div className="page">
            <div className="container" style={{ maxWidth: 700 }}>
                <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                    <button className="btn btn-ghost btn-sm" style={{ marginBottom: '1rem' }} onClick={() => navigate('/dashboard')}>
                        <ArrowLeft size={16} /> Back to Dashboard
                    </button>
                    <div className="page-title">
                        <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}><UploadIcon size={30} color="var(--navy-700)" /> Share a Resource</h1>
                        <p>Upload your notes, papers, or study materials to help your campus community</p>
                    </div>
                </motion.div>

                <motion.div className="card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4 }}>
                    <div className="card-body">
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Select File *</label>
                                {!file ? (
                                    <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
                                        <input {...getInputProps()} />
                                        <div className="dz-icon"><UploadIcon size={40} /></div>
                                        <h4>{isDragActive ? 'Drop it here!' : 'Drag & drop your file'}</h4>
                                        <p>or <strong style={{ color: 'var(--navy-600)' }}>click to browse</strong></p>
                                        <p style={{ marginTop: '0.5rem', fontSize: '0.78rem' }}>PDF, DOC, DOCX, TXT, Images, PPT — Max 10 MB</p>
                                    </div>
                                ) : (
                                    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                                        style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--green-100)', border: '2px solid rgba(46,125,82,0.3)', borderRadius: 'var(--radius-md)', padding: '1rem 1.25rem' }}>
                                        <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', background: 'var(--green-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                                            <FileText size={22} />
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <p style={{ fontWeight: 600, color: 'var(--green-700)', fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</p>
                                            <p style={{ fontSize: '0.78rem', color: 'var(--green-700)', opacity: 0.7 }}>{bytesToMB(file.size)} MB</p>
                                        </div>
                                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFile(null)}><X size={16} /></button>
                                    </motion.div>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Resource Title *</label>
                                <input className="form-control" name="title" placeholder="e.g. Linear Algebra Notes — Unit 3" value={form.title} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea className="form-control" name="description" placeholder="Briefly describe what this resource covers…" value={form.description} onChange={handleChange} rows={3} />
                            </div>
                            <div className="form-group">
                                <label>Category</label>
                                <select className="form-control" name="category" value={form.category} onChange={handleChange}>
                                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label>Professor <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(optional)</span></label>
                                    <input className="form-control" name="professor" placeholder="e.g. Dr. Kumar" value={form.professor} onChange={handleChange} />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label>Semester <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(optional)</span></label>
                                    <input className="form-control" name="semester" placeholder="e.g. Fall 2024" value={form.semester} onChange={handleChange} />
                                </div>
                            </div>

                            {loading && progress > 0 && (
                                <div className="form-group">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                                        <span>Uploading…</span><span>{progress}%</span>
                                    </div>
                                    <div className="upload-progress"><div className="upload-progress-bar" style={{ width: `${progress}%` }} /></div>
                                </div>
                            )}

                            {error && (
                                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                                    style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--red-100)', border: '1px solid rgba(192,57,43,0.3)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', marginBottom: '1rem', color: 'var(--red-500)', fontSize: '0.875rem' }}>
                                    <AlertCircle size={16} /> {error}
                                </motion.div>
                            )}

                            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                                {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Uploading…</> : <><UploadIcon size={18} /> Upload Resource</>}
                            </button>
                        </form>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
