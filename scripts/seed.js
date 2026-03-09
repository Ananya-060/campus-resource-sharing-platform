const { db } = require('../database/db');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const { DUMMY_USERS, DUMMY_RESOURCES } = require('../database/seedData');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

async function seed() {
    console.log('🌱 Manually re-seeding dummy data...');

    try {
        if (fs.existsSync(UPLOADS_DIR)) {
            const files = fs.readdirSync(UPLOADS_DIR);
            for (const file of files) {
                fs.unlinkSync(path.join(UPLOADS_DIR, file));
            }
        } else {
            fs.mkdirSync(UPLOADS_DIR, { recursive: true });
        }

        await db('resources').delete();
        await db('users').where({ role: 'student' }).delete();
        
        const passwordHash = bcrypt.hashSync('student123', 10);
        const userIds = [];

        for (const u of DUMMY_USERS) {
            const id = uuidv4();
            await db('users').insert({
                id,
                name: u.name,
                email: u.email,
                password_hash: passwordHash,
                role: 'student',
                avatar_initials: u.initials
            });
            userIds.push(id);
        }

        const admin = await db('users').where({ role: 'admin' }).first();
        if (admin) userIds.push(admin.id);

        for (const res of DUMMY_RESOURCES) {
            const id = uuidv4();
            const filename = `${uuidv4()}.${res.type.toLowerCase()}`;
            const filePath = path.join(UPLOADS_DIR, filename);
            const uploaderId = userIds[Math.floor(Math.random() * userIds.length)];

            fs.writeFileSync(filePath, `Title: ${res.title}\n\nAcademic resource shared on EduShare.`);

            await db('resources').insert({
                id,
                title: res.title,
                description: res.desc,
                filename,
                original_name: `${res.title.replace(/\s+/g, '_')}.${res.type.toLowerCase()}`,
                file_type: res.type,
                file_size: fs.statSync(filePath).size,
                uploader_id: uploaderId,
                category: res.category,
                semester: '2025 Even Semester',
                professor: res.professor,
                download_count: Math.floor(Math.random() * 100),
                created_at: db.fn.now()
            });
        }

        console.log(`✨ Re-seeding complete!`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seed();
