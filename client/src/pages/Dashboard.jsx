import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Upload as UploadIcon, BookOpen, Download, Send, FileText, Calendar, RefreshCw, Star, ThumbsUp, ThumbsDown, SlidersHorizontal, ChevronDown } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['all', 'General', 'Mathematics', 'Science', 'Engineering', 'Arts', 'Business', 'Language', 'History'];
const FILE_TYPES = ['all', 'PDF', 'DOC', 'DOCX', 'TXT', 'Image', 'PPT', 'PPTX'];
const SORT_OPTIONS = [
    { value: 'most_recent', label: 'Most Recent' },
    { value: 'most_downloaded', label: 'Most Downloaded' },
];

function StarWidget({ resource, onRated }) {
    const [hoveredStar, setHoveredStar] = useState(0);
    const [loading, setLoading] = useState(false);
    const avgStars = resource.avg_stars ? parseFloat(resource.avg_stars) : 0;
    const userStars = resource.user_stars;
    const userHelpful = resource.user_helpful;

    const rate = async (stars) => {
        setLoading(true);
        try {
            const { data } = await axios.post('/api/ratings', { resource_id: resource.id, stars });
            onRated(resource.id, data);
        } catch { toast.error('Failed to save rating'); }
        finally { setLoading(false); }
    };

    const voteHelpful = async (helpful) => {
        setLoading(true);
        try {
            const newValue = userHelpful === helpful ? null : helpful;
            const { data } = await axios.post('/api/ratings', { resource_id: resource.id, helpful: newValue });
            onRated(resource.id, data);
        } catch { toast.error('Failed to save vote'); }
        finally { setLoading(false); }
    };

    return (
        <div className="rating-widget">
            <div className="stars-row">
                {[1, 2, 3, 4, 5].map(s => (
                    <button
                        key={s}
                        className={`star-btn ${s <= (hoveredStar || userStars || Math.round(avgStars)) ? 'filled' : ''} ${s <= hoveredStar ? 'hovered' : ''}`}
                        onMouseEnter={() => setHoveredStar(s)}
                        onMouseLeave={() => setHoveredStar(0)}
                        onClick={() => rate(s)}
                        disabled={loading}
                        title={`Rate ${s} star${s > 1 ? 's' : ''}`}
                    >
                        <Star size={13} />
                    </button>
                ))}
                {avgStars > 0 && (
                    <span className="avg-stars-label">{avgStars.toFixed(1)} ({resource.rating_count})</span>
                )}
            </div>
            <div className="helpful-row">
                <button
                    className={`helpful-btn ${userHelpful === 1 ? 'active-helpful' : ''}`}
                    onClick={() => voteHelpful(1)}
                    disabled={loading}
                    title="Helpful"
                >
                    <ThumbsUp size={12} /> {resource.helpful_count > 0 ? resource.helpful_count : ''}
                </button>
                <button
                    className={`helpful-btn ${userHelpful === 0 ? 'active-nothelpful' : ''}`}
                    onClick={() => voteHelpful(0)}
                    disabled={loading}
                    title="Not helpful"
                >
                    <ThumbsDown size={12} />
                </button>
            </div>
        </div>
    );
}

function ResourceCard({ resource, onRequest, onDownload, onRated, index }) {
    const { user } = useAuth();
    const isOwner = resource.uploader_id === user?.id;
    const canDownload = isOwner || user?.role === 'admin' || resource.has_access;

    return (
        <motion.div className="resource-card"
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            whileHover={{ y: -4 }}>
            <div className="resource-card-top">
                <div className="resource-file-badge">
                    <FileText size={12} />
                    {resource.file_type}
                </div>
                <h3>{resource.title}</h3>
                {(resource.professor || resource.semester) && (
                    <div className="resource-meta-tags">
                        {resource.professor && <span className="meta-tag">👤 {resource.professor}</span>}
                        {resource.semester && <span className="meta-tag">📅 {resource.semester}</span>}
                    </div>
                )}
            </div>
            <div className="resource-card-body">
                <div className="resource-owner">
                    <div className="avatar-sm">{resource.avatar_initials || resource.uploader_name?.[0]}</div>
                    <span>{isOwner ? 'You' : resource.uploader_name}</span>
                </div>
                <p className="resource-desc">{resource.description || 'No description provided.'}</p>
                <div className="resource-meta">
                    <span><Download size={12} /> {resource.download_count} downloads</span>
                    <span><Calendar size={12} /> {new Date(resource.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                </div>
                <span className="badge badge-pending" style={{ background: 'var(--navy-50)', color: 'var(--navy-700)', borderColor: 'var(--border)' }}>
                    {resource.category}
                </span>
                <StarWidget resource={resource} onRated={onRated} />
            </div>
            <div className="resource-card-actions">
                {canDownload ? (
                    <button className="btn btn-success btn-sm" style={{ flex: 1 }} onClick={() => onDownload(resource)}>
                        <Download size={14} /> Download
                    </button>
                ) : resource.my_request_status === 'pending' ? (
                    <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} disabled>
                        <Send size={14} /> Requested
                    </button>
                ) : resource.my_request_status === 'rejected' ? (
                    <button className="btn btn-danger btn-sm" style={{ flex: 1 }} disabled>Rejected</button>
                ) : (
                    <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => onRequest(resource)}>
                        <Send size={14} /> Request
                    </button>
                )}
            </div>
        </motion.div>
    );
}

export default function Dashboard() {
    const navigate = useNavigate();
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('all');
    const [fileType, setFileType] = useState('all');
    const [sort, setSort] = useState('most_recent');
    const [professor, setProfessor] = useState('');
    const [semester, setSemester] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [requesting, setRequesting] = useState(null);

    const fetchResources = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (search) params.search = search;
            if (category !== 'all') params.category = category;
            if (fileType !== 'all') params.file_type = fileType;
            if (sort) params.sort = sort;
            if (professor.trim()) params.professor = professor;
            if (semester.trim()) params.semester = semester;
            const { data } = await axios.get('/api/resources', { params });
            setResources(data);
        } catch { toast.error('Failed to load resources'); }
        finally { setLoading(false); }
    }, [search, category, fileType, sort, professor, semester]);

    useEffect(() => {
        const t = setTimeout(fetchResources, search || professor || semester ? 400 : 0);
        return () => clearTimeout(t);
    }, [fetchResources]);

    const handleRated = (resourceId, ratingData) => {
        setResources(prev => prev.map(r => r.id === resourceId ? {
            ...r,
            avg_stars: ratingData.avg_stars,
            rating_count: ratingData.rating_count,
            helpful_count: ratingData.helpful_count,
            user_stars: ratingData.user_stars,
            user_helpful: ratingData.user_helpful,
        } : r));
    };

    const handleRequest = async (resource) => {
        setRequesting(resource.id);
        try {
            await axios.post('/api/requests', { resource_id: resource.id });
            toast.success('Access request sent!');
            fetchResources();
        } catch (err) { toast.error(err.response?.data?.error || 'Failed to send request'); }
        finally { setRequesting(null); }
    };

    const handleDownload = async (resource) => {
        try {
            const resp = await axios.get(`/api/download/${resource.id}`, { responseType: 'blob' });
            const url = URL.createObjectURL(new Blob([resp.data]));
            const a = document.createElement('a');
            a.href = url; a.download = resource.original_name; a.click();
            URL.revokeObjectURL(url);
            toast.success('Download started!');
        } catch { toast.error('Download failed. Access may not be approved yet.'); }
    };

    const activeFilterCount = [fileType !== 'all', !!professor.trim(), !!semester.trim()].filter(Boolean).length;

    return (
        <div className="page">
            <div className="container">
                <motion.div className="page-title" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}><BookOpen size={32} color="var(--navy-700)" /> Resource Library</h1>
                            <p>Discover and access academic resources shared by your campus community</p>
                        </div>
                        <motion.button className="btn btn-primary" onClick={() => navigate('/upload')}
                            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                            <UploadIcon size={16} /> Share a Resource
                        </motion.button>
                    </div>
                </motion.div>

                <motion.div className="smart-search-bar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
                    <div className="search-bar" style={{ flex: 1, maxWidth: 440 }}>
                        <Search size={18} className="search-icon" />
                        <input placeholder="Search by title, topic, or professor…" value={search} onChange={e => setSearch(e.target.value)} />
                    </div>

                    <div className="filter-select-wrap">
                        <select className="filter-select" value={sort} onChange={e => setSort(e.target.value)}>
                            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                        <ChevronDown size={14} className="select-chevron" />
                    </div>

                    <button className={`btn btn-outline btn-sm filter-toggle-btn ${showFilters ? 'active' : ''}`}
                        onClick={() => setShowFilters(s => !s)}>
                        <SlidersHorizontal size={14} />
                        Filters
                        {activeFilterCount > 0 && <span className="filter-count-badge">{activeFilterCount}</span>}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={fetchResources}><RefreshCw size={14} /></button>
                </motion.div>

                <AnimatePresence>
                    {showFilters && (
                        <motion.div className="filter-panel"
                            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.22 }}>
                            <div className="filter-panel-inner">
                                <div className="filter-field">
                                    <label>File Type</label>
                                    <div className="filter-select-wrap">
                                        <select className="filter-select" value={fileType} onChange={e => setFileType(e.target.value)}>
                                            {FILE_TYPES.map(t => <option key={t} value={t}>{t === 'all' ? 'All Types' : t}</option>)}
                                        </select>
                                        <ChevronDown size={14} className="select-chevron" />
                                    </div>
                                </div>
                                <div className="filter-field">
                                    <label>Professor</label>
                                    <input className="filter-input" placeholder="e.g. Dr. Smith" value={professor} onChange={e => setProfessor(e.target.value)} />
                                </div>
                                <div className="filter-field">
                                    <label>Semester</label>
                                    <input className="filter-input" placeholder="e.g. Fall 2024" value={semester} onChange={e => setSemester(e.target.value)} />
                                </div>
                                {activeFilterCount > 0 && (
                                    <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-end', marginBottom: '0.1rem' }}
                                        onClick={() => { setFileType('all'); setProfessor(''); setSemester(''); }}>
                                        Clear Filters
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.div className="category-pills" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
                    {CATEGORIES.map(c => (
                        <button key={c} className={`category-pill ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
                            {c === 'all' ? '📚 All' : c}
                        </button>
                    ))}
                </motion.div>

                {!loading && (
                    <motion.p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        {resources.length} resource{resources.length !== 1 ? 's' : ''} found
                    </motion.p>
                )}

                {loading ? (
                    <div className="loading-center"><div className="spinner" /> <span>Loading resources…</span></div>
                ) : resources.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon"><BookOpen size={36} /></div>
                        <h3>No resources found</h3>
                        <p>{search ? 'Try a different search term' : 'Be the first to share a resource!'}</p>
                        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/upload')}>
                            <UploadIcon size={16} /> Upload Now
                        </button>
                    </div>
                ) : (
                    <div className="grid-3">
                        {resources.map((r, i) => (
                            <ResourceCard key={r.id} resource={r} index={i}
                                onRequest={handleRequest}
                                onDownload={handleDownload}
                                onRated={handleRated} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
