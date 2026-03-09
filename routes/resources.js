const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../database/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_TYPES = {
    'application/pdf': 'PDF',
    'application/msword': 'DOC',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
    'text/plain': 'TXT',
    'image/jpeg': 'Image',
    'image/png': 'Image',
    'image/gif': 'Image',
    'application/vnd.ms-powerpoint': 'PPT',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PPTX',
};

const storage = multer.diskStorage({
    destination: path.join(__dirname, '..', 'uploads'),
    filename: (req, file, cb) => cb(null, uuidv4() + path.extname(file.originalname)),
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (ALLOWED_TYPES[file.mimetype]) cb(null, true);
        else cb(new Error('Invalid file type. Allowed: PDF, DOC, DOCX, TXT, Images, PPT'));
    },
});

router.post('/upload', requireAuth, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
        const { title, description, category, semester, professor } = req.body;
        if (!title) return res.status(400).json({ error: 'Title is required' });

        const id = uuidv4();
        const fileType = ALLOWED_TYPES[req.file.mimetype] || 'File';

        await db('resources').insert({
            id, title: title.trim(),
            description: description?.trim() || '',
            filename: req.file.filename,
            original_name: req.file.originalname,
            file_type: fileType,
            file_size: req.file.size,
            uploader_id: req.user.id,
            category: category || 'General',
            semester: semester?.trim() || '',
            professor: professor?.trim() || '',
            download_count: 0,
        });

        res.status(201).json({ message: 'Resource uploaded successfully', id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Upload failed' });
    }
});

router.get('/', requireAuth, async (req, res) => {
    try {
        const { search, category, sort, file_type, semester, professor } = req.query;
        let query = db('resources as r')
            .join('users as u', 'r.uploader_id', 'u.id')
            .select(
                'r.*',
                'u.name as uploader_name',
                'u.avatar_initials',
                db.raw(`(SELECT COUNT(*) FROM requests rq WHERE rq.resource_id = r.id AND rq.requester_id = ? AND rq.status = 'approved') as has_access`, [req.user.id]),
                db.raw(`(SELECT status FROM requests rq WHERE rq.resource_id = r.id AND rq.requester_id = ? LIMIT 1) as my_request_status`, [req.user.id]),
                db.raw(`(SELECT ROUND(AVG(CASE WHEN stars IS NOT NULL THEN stars END),1) FROM ratings rt WHERE rt.resource_id = r.id) as avg_stars`),
                db.raw(`(SELECT COUNT(*) FROM ratings rt WHERE rt.resource_id = r.id AND rt.stars IS NOT NULL) as rating_count`),
                db.raw(`(SELECT COUNT(*) FROM ratings rt WHERE rt.resource_id = r.id AND rt.helpful = 1) as helpful_count`),
                db.raw(`(SELECT stars FROM ratings rt WHERE rt.resource_id = r.id AND rt.user_id = ? LIMIT 1) as user_stars`, [req.user.id]),
                db.raw(`(SELECT helpful FROM ratings rt WHERE rt.resource_id = r.id AND rt.user_id = ? LIMIT 1) as user_helpful`, [req.user.id])
            );

        if (search) query = query.where(function () {
            this.where('r.title', 'like', `%${search}%`)
                .orWhere('r.description', 'like', `%${search}%`)
                .orWhere('r.professor', 'like', `%${search}%`);
        });
        if (category && category !== 'all') query = query.where('r.category', category);
        if (file_type && file_type !== 'all') query = query.where('r.file_type', file_type);
        if (semester && semester.trim()) query = query.where('r.semester', 'like', `%${semester}%`);
        if (professor && professor.trim()) query = query.where('r.professor', 'like', `%${professor}%`);

        if (sort === 'most_downloaded') {
            query = query.orderBy('r.download_count', 'desc');
        } else {
            query = query.orderBy('r.created_at', 'desc');
        }

        const resources = await query;
        res.json(resources);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load resources' });
    }
});

router.get('/:id', requireAuth, async (req, res) => {
    try {
        const resource = await db('resources as r')
            .join('users as u', 'r.uploader_id', 'u.id')
            .select('r.*', 'u.name as uploader_name', 'u.email as uploader_email')
            .where('r.id', req.params.id).first();
        if (!resource) return res.status(404).json({ error: 'Resource not found' });
        res.json(resource);
    } catch (err) {
        res.status(500).json({ error: 'Failed to load resource' });
    }
});

router.delete('/:id', requireAuth, async (req, res) => {
    try {
        const resource = await db('resources').where({ id: req.params.id }).first();
        if (!resource) return res.status(404).json({ error: 'Resource not found' });
        if (resource.uploader_id !== req.user.id && req.user.role !== 'admin')
            return res.status(403).json({ error: 'Permission denied' });

        const fs = require('fs');
        const filePath = path.join(__dirname, '..', 'uploads', resource.filename);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        await db('resources').where({ id: req.params.id }).delete();
        res.json({ message: 'Resource deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Delete failed' });
    }
});

router.use((err, req, res, next) => {
    if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'File too large. Max 10MB.' });
    res.status(400).json({ error: err.message });
});

module.exports = router;
