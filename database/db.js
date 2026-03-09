const knex = require('knex');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const db = knex({
  client: 'sqlite3',
  connection: { filename: path.join(__dirname, 'campus_resources.db') },
  useNullAsDefault: true,
});

async function initDb() {
  const hasUsers = await db.schema.hasTable('users');
  if (!hasUsers) {
    await db.schema.createTable('users', t => {
      t.string('id').primary();
      t.string('name').notNullable();
      t.string('email').unique().notNullable();
      t.string('password_hash').notNullable();
      t.string('role').notNullable().defaultTo('student');
      t.string('avatar_initials');
      t.timestamp('created_at').defaultTo(db.fn.now());
    });
  }

  const hasResources = await db.schema.hasTable('resources');
  if (!hasResources) {
    await db.schema.createTable('resources', t => {
      t.string('id').primary();
      t.string('title').notNullable();
      t.text('description');
      t.string('filename').notNullable();
      t.string('original_name').notNullable();
      t.string('file_type').notNullable();
      t.integer('file_size').notNullable();
      t.string('uploader_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
      t.integer('download_count').defaultTo(0);
      t.string('category').defaultTo('General');
      t.timestamp('created_at').defaultTo(db.fn.now());
    });
  }

  const hasRequests = await db.schema.hasTable('requests');
  if (!hasRequests) {
    await db.schema.createTable('requests', t => {
      t.string('id').primary();
      t.string('resource_id').notNullable().references('id').inTable('resources').onDelete('CASCADE');
      t.string('requester_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
      t.string('status').notNullable().defaultTo('pending');
      t.text('message');
      t.timestamp('created_at').defaultTo(db.fn.now());
      t.timestamp('updated_at').defaultTo(db.fn.now());
      t.unique(['resource_id', 'requester_id']);
    });
  }

  const hasSemester = await db.schema.hasColumn('resources', 'semester');
  if (!hasSemester) {
    await db.schema.table('resources', t => { t.string('semester').defaultTo(''); });
  }
  const hasProfessor = await db.schema.hasColumn('resources', 'professor');
  if (!hasProfessor) {
    await db.schema.table('resources', t => { t.string('professor').defaultTo(''); });
  }

  const hasRatings = await db.schema.hasTable('ratings');
  if (!hasRatings) {
    await db.schema.createTable('ratings', t => {
      t.string('id').primary();
      t.string('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
      t.string('resource_id').notNullable().references('id').inTable('resources').onDelete('CASCADE');
      t.integer('stars');
      t.integer('helpful');
      t.timestamp('created_at').defaultTo(db.fn.now());
      t.unique(['user_id', 'resource_id']);
    });
  }

  const admin = await db('users').where({ email: 'admin@campus.edu' }).first();
  if (!admin) {
    const passwordHash = bcrypt.hashSync('admin123', 10);
    await db('users').insert({
      id: uuidv4(),
      name: 'Campus Admin',
      email: 'admin@campus.edu',
      password_hash: passwordHash,
      role: 'admin',
      avatar_initials: 'CA',
    });
  }

  const userCount = await db('users').count('id as count').first();
  if (userCount.count <= 1) {
    await autoSeed();
  }

  console.log('✅ Database ready');
}

async function autoSeed() {
  const { DUMMY_USERS, DUMMY_RESOURCES } = require('./seedData');
  const fs = require('fs');
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

  console.log('🌱 Auto-seeding initial dummy data...');
  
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
    const filePath = path.join(uploadsDir, filename);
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
  }
}

module.exports = { db, initDb };
