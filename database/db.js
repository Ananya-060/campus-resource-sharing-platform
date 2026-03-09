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
    console.log('✅ Default admin seeded: admin@campus.edu / admin123');
  }

  console.log('✅ Database ready');
}

module.exports = { db, initDb };
