const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../database/db');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password)
            return res.status(400).json({ error: 'Name, email, and password are required' });
        if (password.length < 6)
            return res.status(400).json({ error: 'Password must be at least 6 characters' });

        const existing = await db('users').where({ email: email.toLowerCase().trim() }).first();
        if (existing) return res.status(409).json({ error: 'An account with this email already exists' });

        const passwordHash = bcrypt.hashSync(password, 10);
        const id = uuidv4();
        const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

        await db('users').insert({
            id, name: name.trim(),
            email: email.toLowerCase().trim(),
            password_hash: passwordHash,
            role: 'student',
            avatar_initials: initials,
        });

        const token = jwt.sign({ id, name, email: email.toLowerCase().trim(), role: 'student' }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ token, user: { id, name, email: email.toLowerCase().trim(), role: 'student', avatar_initials: initials } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

        const user = await db('users').where({ email: email.toLowerCase().trim() }).first();
        if (!user || !bcrypt.compareSync(password, user.password_hash))
            return res.status(401).json({ error: 'Invalid email or password' });

        const token = jwt.sign(
            { id: user.id, name: user.name, email: user.email, role: user.role },
            JWT_SECRET, { expiresIn: '7d' }
        );
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar_initials: user.avatar_initials } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Login failed' });
    }
});

router.get('/me', requireAuth, async (req, res) => {
    try {
        const user = await db('users').select('id', 'name', 'email', 'role', 'avatar_initials', 'created_at').where({ id: req.user.id }).first();
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get profile' });
    }
});

module.exports = router;
