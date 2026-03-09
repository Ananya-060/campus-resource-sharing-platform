import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Inbox, Send, CheckCircle, XCircle, Clock, FileText, Download } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

function StatusBadge({ status }) {
    const map = { pending: 'badge-pending', approved: 'badge-approved', rejected: 'badge-rejected' };
    const icons = { pending: <Clock size={11} />, approved: <CheckCircle size={11} />, rejected: <XCircle size={11} /> };
    return <span className={`badge ${map[status]}`}>{icons[status]} {status}</span>;
}

function RequestItem({ req, showActions, onApprove, onReject, onDownload }) {
    return (
        <motion.div className="request-item"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }} layout>
            <div className="request-item-left">
                <div className="request-item-icon"><FileText size={20} /></div>
                <div className="request-item-info" style={{ flex: 1, minWidth: 0 }}>
                    <h4>{req.resource_title}</h4>
                    <p>
                        {showActions ? `From: ${req.requester_name} (${req.requester_email})` : `Owner: ${req.owner_name}`}
                        &nbsp;·&nbsp;{new Date(req.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                </div>
            </div>
            <div className="request-item-actions">
                <StatusBadge status={req.status} />
                {showActions && req.status === 'pending' && (
                    <>
                        <button className="btn btn-success btn-sm" onClick={() => onApprove(req.id)}><CheckCircle size={14} /> Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => onReject(req.id)}><XCircle size={14} /> Reject</button>
                    </>
                )}
                {!showActions && req.status === 'approved' && (
                    <button className="btn btn-primary btn-sm" onClick={() => onDownload(req)}><Download size={14} /></button>
                )}
            </div>
        </motion.div>
    );
}

export default function Requests() {
    const [tab, setTab] = useState('my');
    const [myReqs, setMyReqs] = useState([]);
    const [incoming, setIncoming] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [m, i] = await Promise.all([
                axios.get('/api/requests/my'),
                axios.get('/api/requests/incoming'),
            ]);
            setMyReqs(m.data);
            setIncoming(i.data);
        } catch { toast.error('Failed to load requests'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchAll(); }, []);

    const handleApprove = async (id) => {
        try {
            await axios.patch(`/api/requests/${id}`, { status: 'approved' });
            toast.success('Request approved!');
            fetchAll();
        } catch (err) { toast.error(err.response?.data?.error || 'Failed to approve'); }
    };

    const handleReject = async (id) => {
        try {
            await axios.patch(`/api/requests/${id}`, { status: 'rejected' });
            toast.success('Request rejected.');
            fetchAll();
        } catch (err) { toast.error(err.response?.data?.error || 'Failed to reject'); }
    };

    const handleDownload = async (req) => {
        try {
            const resp = await axios.get(`/api/download/${req.resource_id}`, { responseType: 'blob' });
            const url = URL.createObjectURL(new Blob([resp.data]));
            const a = document.createElement('a');
            a.href = url; a.download = req.resource_title; a.click();
            URL.revokeObjectURL(url);
            toast.success('Download started!');
        } catch { toast.error('Download failed.'); }
    };

    const pendingCount = incoming.filter(r => r.status === 'pending').length;

    return (
        <div className="page">
            <div className="container">
                <motion.div className="page-title" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Inbox size={30} color="var(--navy-700)" /> Requests</h1>
                    <p>Manage access requests for academic resources</p>
                </motion.div>

                <div className="tabs">
                    <button className={`tab-btn ${tab === 'my' ? 'active' : ''}`} onClick={() => setTab('my')}>
                        <Send size={14} style={{ display: 'inline', marginRight: 4 }} /> My Requests ({myReqs.length})
                    </button>
                    <button className={`tab-btn ${tab === 'incoming' ? 'active' : ''}`} onClick={() => setTab('incoming')}>
                        <Inbox size={14} style={{ display: 'inline', marginRight: 4 }} /> Incoming
                        {pendingCount > 0 && <span className="badge badge-pending" style={{ marginLeft: 6 }}>{pendingCount}</span>}
                    </button>
                </div>

                {loading ? (
                    <div className="loading-center"><div className="spinner" /><span>Loading requests…</span></div>
                ) : (
                    <AnimatePresence mode="wait">
                        {tab === 'my' ? (
                            <motion.div key="my" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                                {myReqs.length === 0 ? (
                                    <div className="empty-state">
                                        <div className="empty-icon"><Send size={36} /></div>
                                        <h3>No requests yet</h3>
                                        <p>Go to the dashboard and request access to resources you need.</p>
                                    </div>
                                ) : (
                                    <AnimatePresence>{myReqs.map(r => (
                                        <RequestItem key={r.id} req={r} showActions={false} onDownload={handleDownload} />
                                    ))}</AnimatePresence>
                                )}
                            </motion.div>
                        ) : (
                            <motion.div key="incoming" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                                {incoming.length === 0 ? (
                                    <div className="empty-state">
                                        <div className="empty-icon"><Inbox size={36} /></div>
                                        <h3>No incoming requests</h3>
                                        <p>When students request access to your resources, they'll appear here.</p>
                                    </div>
                                ) : (
                                    <AnimatePresence>{incoming.map(r => (
                                        <RequestItem key={r.id} req={r} showActions onApprove={handleApprove} onReject={handleReject} />
                                    ))}</AnimatePresence>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
}
