const { db } = require('../database/db');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const DUMMY_USERS = [
    { name: 'Alex Thompson', email: 'alex@campus.edu', initials: 'AT' },
    { name: 'Jordan Lee', email: 'jordan@campus.edu', initials: 'JL' },
    { name: 'Taylor Swift', email: 'taylor@campus.edu', initials: 'TS' },
    { name: 'Casey Montgomery', email: 'casey@campus.edu', initials: 'CM' },
    { name: 'Morgan Freeman', email: 'morgan@campus.edu', initials: 'MF' }
];

const DUMMY_RESOURCES = [
    { title: 'Intro to Theoretical Widgets', category: 'General', type: 'PDF', professor: 'Dr. Aris', desc: 'Just some basic concepts we covered in the first week. Hope it helps!' },
    { title: 'Advanced Calculus Practice Set', category: 'Mathematics', type: 'PDF', professor: 'Prof. Sarah Miller', desc: 'Worked through these for the midterm. Most of the solutions are verified.' },
    { title: 'Biology Lab Report Structure', category: 'Science', type: 'DOCX', professor: 'Dr. Robert Chen', desc: 'A quick guide on how to format the weekly lab reports correctly.' },
    { title: 'History of Campus Architecture', category: 'History', type: 'PDF', professor: 'Prof. Elena Vance', desc: 'Found this in the archive. Really cool pictures of the old library.' },
    { title: 'Structural Integrity Basics', category: 'Engineering', type: 'PPTX', professor: 'Dr. James Wilson', desc: 'The slides from Tuesday\'s lecture. Good summary of the main formulas.' },
    { title: 'Creative Writing: Story Prompts', category: 'Arts', type: 'TXT', professor: 'Ms. Clara Oswald', desc: 'A bunch of prompts I used for my short story assignment.' },
    { title: 'Microeconomics Cheat Sheet', category: 'Business', type: 'PDF', professor: 'Dr. Martha Jones', desc: 'Condensed the first five chapters into two pages. Perfect for quick review.' },
    { title: 'Language & Syntax Notes', category: 'Language', type: 'DOC', professor: 'Prof. River Song', desc: 'Notes on the syntactic structures we discussed in the seminar.' },
    { title: 'Quantum Mechanics Summary', category: 'Science', type: 'PDF', professor: 'Dr. Amy Pond', desc: 'Really tried to simplify the wave-particle duality part.' },
    { title: 'Digital Ethics Discussion', category: 'General', type: 'TXT', professor: 'Prof. Wilfred Mott', desc: 'My initial thoughts for the group presentation next Friday.' },
    { title: 'Organic Chemistry Review', category: 'Science', type: 'PDF', professor: 'Dr. Donna Noble', desc: 'Summarized the reaction mechanisms for the upcoming quiz.' },
    { title: 'Linear Algebra Cheat Sheet', category: 'Mathematics', type: 'PDF', professor: 'Prof. Rose Tyler', desc: 'All the main transformations and matrix properties on one page.' },
    { title: 'Project Management 101', category: 'Business', type: 'PPTX', professor: 'Dr. Mickey Smith', desc: 'Slides from the guest lecture on Agile methodologies.' },
    { title: 'Shakespearean Sonnets Analysis', category: 'Arts', type: 'DOCX', professor: 'Prof. Martha Jones', desc: 'A deep dive into the themes of time and love in the late sonnets.' },
    { title: 'Thermal Dynamics Notes', category: 'Engineering', type: 'PDF', professor: 'Dr. Jack Harkness', desc: 'Handwritten notes from the seminar. High quality scan.' },
    { title: 'World War II Timeline', category: 'History', type: 'PDF', professor: 'Prof. Wilfred Mott', desc: 'Detailed timeline of the major events in the European theater.' },
    { title: 'Introduction to Python', category: 'Engineering', type: 'TXT', professor: 'Dr. Sarah Jane Smith', desc: 'Basic syntax and list of useful libraries for data analysis.' },
    { title: 'Macroeconomics Overview', category: 'Business', type: 'PDF', professor: 'Prof. Bill Potts', desc: 'Focuses on GDP, inflation, and unemployment metrics.' },
    { title: 'Renaissance Art Guide', category: 'Arts', type: 'PDF', professor: 'Dr. Nardole', desc: 'Visual guide to the core masterpieces of the 15th century.' },
    { title: 'Genetics Study Guide', category: 'Science', type: 'DOC', professor: 'Prof. Tegan Jovanka', desc: 'Covers Mendelian inheritance and modern genotyping methods.' },
    { title: 'Calculus III Vector Fields', category: 'Mathematics', type: 'PDF', professor: 'Dr. Harry Sullivan', desc: 'Visual aids for understanding divergance and curl.' },
    { title: 'Ancient Greek Philosophy', category: 'History', type: 'PDF', professor: 'Prof. Ian Chesterton', desc: 'Readings and summaries of Plato\'s Republic.' },
    { title: 'Business Law Essentials', category: 'Business', type: 'PDF', professor: 'Dr. Barbara Wright', desc: 'Key contracts and torts concepts for undergrads.' },
    { title: 'Fluid Mechanics Equations', category: 'Engineering', type: 'TXT', professor: 'Prof. Jamie McCrimmon', desc: 'Essential formulas for the semester project.' },
    { title: 'Sociological Theory Basics', category: 'General', type: 'PDF', professor: 'Dr. Polly Wright', desc: 'Introductory notes on Marx, Weber, and Durkheim.' }
];

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

async function seed() {
    console.log('🌱 Expanding dummy data seed with multiple users and resources...');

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
        
        const passwordHash = bcrypt.hashSync('student123', 10);
        const userIds = [];

        for (const u of DUMMY_USERS) {
            let user = await db('users').where({ email: u.email }).first();
            if (!user) {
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
                console.log(`👤 Created user: ${u.name}`);
            } else {
                userIds.push(user.id);
            }
        }

        const adminEmail = 'admin@campus.edu';
        let admin = await db('users').where({ email: adminEmail }).first();
        if (!admin) {
            const adminId = uuidv4();
            await db('users').insert({
                id: adminId,
                name: 'System Admin',
                email: adminEmail,
                password_hash: bcrypt.hashSync('admin123', 10),
                role: 'admin',
                avatar_initials: 'AD'
            });
            console.log(`🔑 Created admin: ${adminEmail}`);
            userIds.push(adminId);
        } else {
            userIds.push(admin.id);
        }

        for (const res of DUMMY_RESOURCES) {
            const id = uuidv4();
            const filename = `${uuidv4()}.${res.type.toLowerCase()}`;
            const filePath = path.join(UPLOADS_DIR, filename);
            const uploaderId = userIds[Math.floor(Math.random() * userIds.length)];

            fs.writeFileSync(filePath, `Title: ${res.title}\n\nAcademic resource shared on EduShare. Created for the 2025 semester.`);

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

            console.log(`✅ Seeded: ${res.title} (${res.category})`);
        }

        console.log(`✨ Seeding complete! Added ${DUMMY_RESOURCES.length} resources across ${DUMMY_USERS.length} dummy users.`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seed();
