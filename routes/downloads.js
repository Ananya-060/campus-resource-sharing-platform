const express = require('express');
const path = require('path');
const fs = require('fs');
const { db } = require('../database/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/:resourceId', requireAuth, async (req, res) => {
    try {
        const resource = await db('resources').where({ id: req.params.resourceId }).first();
        if (!resource) return res.status(404).json({ error: 'Resource not found' });

        const isOwner = resource.uploader_id === req.user.id;
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            const approval = await db('requests')
                .where({ resource_id: req.params.resourceId, requester_id: req.user.id, status: 'approved' })
                .first();
            if (!approval) return res.status(403).json({ error: 'Access not approved. Please request access first.' });
        }

        const filePath = path.join(__dirname, '..', 'uploads', resource.filename);
        if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found on server' });

        await db('resources').where({ id: resource.id }).increment('download_count', 1);

        res.setHeader('Content-Disposition', `attachment; filename="${resource.original_name}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.sendFile(filePath);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Download failed' });
    }
});

module.exports = router;
