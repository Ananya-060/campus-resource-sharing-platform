const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../database/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, async (req, res) => {
    try {
        const { resource_id, stars, helpful } = req.body;
        if (!resource_id) return res.status(400).json({ error: 'resource_id is required' });
        if (stars !== undefined && (stars < 1 || stars > 5))
            return res.status(400).json({ error: 'stars must be 1-5' });

        const resource = await db('resources').where({ id: resource_id }).first();
        if (!resource) return res.status(404).json({ error: 'Resource not found' });

        const existing = await db('ratings').where({ user_id: req.user.id, resource_id }).first();
        if (existing) {
            const update = {};
            if (stars !== undefined) update.stars = stars;
            if (helpful !== undefined) update.helpful = helpful;
            await db('ratings').where({ id: existing.id }).update(update);
        } else {
            await db('ratings').insert({
                id: uuidv4(),
                user_id: req.user.id,
                resource_id,
                stars: stars ?? null,
                helpful: helpful ?? null,
            });
        }

        const agg = await db('ratings').where({ resource_id })
            .select(
                db.raw('ROUND(AVG(CASE WHEN stars IS NOT NULL THEN stars END), 1) as avg_stars'),
                db.raw('COUNT(CASE WHEN stars IS NOT NULL THEN 1 END) as rating_count'),
                db.raw('COUNT(CASE WHEN helpful = 1 THEN 1 END) as helpful_count'),
                db.raw('COUNT(CASE WHEN helpful = 0 THEN 1 END) as not_helpful_count')
            ).first();

        const userRating = await db('ratings').where({ user_id: req.user.id, resource_id }).first();
        res.json({ ...agg, user_stars: userRating?.stars ?? null, user_helpful: userRating?.helpful ?? null });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to save rating' });
    }
});

router.get('/:resource_id', requireAuth, async (req, res) => {
    try {
        const { resource_id } = req.params;
        const agg = await db('ratings').where({ resource_id })
            .select(
                db.raw('ROUND(AVG(CASE WHEN stars IS NOT NULL THEN stars END), 1) as avg_stars'),
                db.raw('COUNT(CASE WHEN stars IS NOT NULL THEN 1 END) as rating_count'),
                db.raw('COUNT(CASE WHEN helpful = 1 THEN 1 END) as helpful_count'),
                db.raw('COUNT(CASE WHEN helpful = 0 THEN 1 END) as not_helpful_count')
            ).first();

        const userRating = await db('ratings').where({ user_id: req.user.id, resource_id }).first();
        res.json({ ...agg, user_stars: userRating?.stars ?? null, user_helpful: userRating?.helpful ?? null });
    } catch (err) {
        res.status(500).json({ error: 'Failed to load ratings' });
    }
});

module.exports = router;
