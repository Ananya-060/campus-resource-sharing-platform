const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../database/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, async (req, res) => {
  try {
    const { resource_id, message } = req.body;
    if (!resource_id) return res.status(400).json({ error: 'resource_id is required' });

    const resource = await db('resources').where({ id: resource_id }).first();
    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    if (resource.uploader_id === req.user.id)
      return res.status(400).json({ error: 'You cannot request your own resource' });

    const existing = await db('requests').where({ resource_id, requester_id: req.user.id }).first();
    if (existing) return res.status(409).json({ error: 'You have already sent a request for this resource', status: existing.status });

    const id = uuidv4();
    await db('requests').insert({ id, resource_id, requester_id: req.user.id, status: 'pending', message: message || '' });
    res.status(201).json({ message: 'Request sent successfully', id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send request' });
  }
});

router.get('/my', requireAuth, async (req, res) => {
  try {
    const requests = await db('requests as rq')
      .join('resources as r', 'rq.resource_id', 'r.id')
      .join('users as u', 'r.uploader_id', 'u.id')
      .select('rq.*', 'r.title as resource_title', 'r.description as resource_desc', 'r.file_type', 'u.name as owner_name', 'u.avatar_initials as owner_initials')
      .where('rq.requester_id', req.user.id)
      .orderBy('rq.created_at', 'desc');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load requests' });
  }
});

router.get('/incoming', requireAuth, async (req, res) => {
  try {
    const requests = await db('requests as rq')
      .join('resources as r', 'rq.resource_id', 'r.id')
      .join('users as u', 'rq.requester_id', 'u.id')
      .select('rq.*', 'r.title as resource_title', 'r.file_type', 'u.name as requester_name', 'u.email as requester_email', 'u.avatar_initials as requester_initials')
      .where('r.uploader_id', req.user.id)
      .orderBy('rq.created_at', 'desc');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load incoming requests' });
  }
});

router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status))
      return res.status(400).json({ error: 'Status must be "approved" or "rejected"' });

    const request = await db('requests as rq')
      .join('resources as r', 'rq.resource_id', 'r.id')
      .select('rq.*', 'r.uploader_id')
      .where('rq.id', req.params.id).first();

    if (!request) return res.status(404).json({ error: 'Request not found' });
    if (request.uploader_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ error: 'Permission denied' });

    await db('requests').where({ id: req.params.id }).update({ status, updated_at: new Date().toISOString() });
    res.json({ message: `Request ${status} successfully` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update request' });
  }
});

module.exports = router;
