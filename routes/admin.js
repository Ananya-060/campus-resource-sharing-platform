const express = require('express');
const { db } = require('../database/db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [totalUsers, totalResources, totalRequests, pendingRequests, approvedRequests, dlRow] = await Promise.all([
      db('users').where({ role: 'student' }).count('id as c').first(),
      db('resources').count('id as c').first(),
      db('requests').count('id as c').first(),
      db('requests').where({ status: 'pending' }).count('id as c').first(),
      db('requests').where({ status: 'approved' }).count('id as c').first(),
      db('resources').sum('download_count as c').first(),
    ]);
    res.json({
      totalUsers: totalUsers.c || 0,
      totalResources: totalResources.c || 0,
      totalRequests: totalRequests.c || 0,
      pendingRequests: pendingRequests.c || 0,
      approvedRequests: approvedRequests.c || 0,
      totalDownloads: dlRow.c || 0,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load stats' });
  }
});

router.get('/users', requireAdmin, async (req, res) => {
  try {
    const users = await db('users as u')
      .select('u.*',
        db.raw('(SELECT COUNT(*) FROM resources WHERE uploader_id = u.id) as resource_count'),
        db.raw('(SELECT COUNT(*) FROM requests WHERE requester_id = u.id) as request_count')
      ).orderBy('u.created_at', 'desc');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load users' });
  }
});

router.delete('/users/:id', requireAdmin, async (req, res) => {
  try {
    const user = await db('users').where({ id: req.params.id }).first();
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ error: 'Cannot delete admin accounts' });
    await db('users').where({ id: req.params.id }).delete();
    res.json({ message: 'User removed successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove user' });
  }
});

router.get('/resources', requireAdmin, async (req, res) => {
  try {
    const resources = await db('resources as r')
      .join('users as u', 'r.uploader_id', 'u.id')
      .select('r.*', 'u.name as uploader_name', 'u.email as uploader_email')
      .orderBy('r.created_at', 'desc');
    res.json(resources);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load resources' });
  }
});

router.delete('/resources/:id', requireAdmin, async (req, res) => {
  try {
    const resource = await db('resources').where({ id: req.params.id }).first();
    if (!resource) return res.status(404).json({ error: 'Resource not found' });

    const fs = require('fs');
    const path = require('path');
    const filePath = path.join(__dirname, '..', 'uploads', resource.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await db('resources').where({ id: req.params.id }).delete();
    res.json({ message: 'Resource deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete resource' });
  }
});

router.get('/analytics', requireAdmin, async (req, res) => {
  try {
    const [byCategory, byFileType, topDownloaded, topRated, recentUploads, helpfulStats] = await Promise.all([
      db('resources').select('category').count('id as count').groupBy('category').orderBy('count', 'desc'),
      db('resources').select('file_type').count('id as count').groupBy('file_type').orderBy('count', 'desc'),
      db('resources as r').join('users as u', 'r.uploader_id', 'u.id')
        .select('r.id', 'r.title', 'r.download_count', 'r.file_type', 'u.name as uploader_name')
        .orderBy('r.download_count', 'desc').limit(5),
      db('resources as r').join('users as u', 'r.uploader_id', 'u.id')
        .leftJoin('ratings as rt', 'r.id', 'rt.resource_id')
        .select('r.id', 'r.title', 'r.file_type', 'u.name as uploader_name')
        .count('rt.id as rating_count')
        .avg('rt.stars as avg_stars')
        .groupBy('r.id').having(db.raw('COUNT(rt.id) > 0'))
        .orderBy('avg_stars', 'desc').limit(5),
      db.raw(`
        SELECT date(created_at) as day, COUNT(*) as count
        FROM resources
        WHERE created_at >= date('now', '-6 days')
        GROUP BY date(created_at)
        ORDER BY day ASC
      `),
      db('ratings').select(
        db.raw('COUNT(CASE WHEN helpful = 1 THEN 1 END) as helpful'),
        db.raw('COUNT(CASE WHEN helpful = 0 THEN 1 END) as not_helpful')
      ).first(),
    ]);

    res.json({
      byCategory,
      byFileType,
      topDownloaded,
      topRated: topRated.map(r => ({ ...r, avg_stars: r.avg_stars ? parseFloat(r.avg_stars).toFixed(1) : null })),
      recentUploads: recentUploads,
      helpfulStats,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

module.exports = router;
