# EduShare - Campus Resource Sharing Platform

EduShare is a full-stack web platform where students can upload, share, and request access to academic resources - notes, lab reports, assignments, and study guides. Built to solve the peer-to-peer resource discovery problem that Google Classroom doesn't support.

---

## Getting Started

### 1. Backend
```bash
npm run dev
# Runs on http://localhost:3000
```

### 2. Frontend
```bash
cd client
npm run dev
# Runs on http://localhost:5173
```

### 3. Seed Data (Automatic)
The platform **automatically populates** with 5 student accounts and 25 placeholder resources the first time you run the backend. No manual steps are required.

To manually reset or re-seed the data at any time, run:
```bash
node scripts/seed.js
```

---

## Demo Access

### Admin
Navigate to `/admin-portal` after logging in.
- **Email**: `admin@campus.edu`
- **Password**: `admin123`

> Admins are created only via `seed.js` - there is no public admin registration.

### Students
Log in using any of the following demo accounts:
- **Password**: `student123`
- **Emails**:
  - `alex@campus.edu`
  - `jordan@campus.edu`
  - `taylor@campus.edu`
  - `casey@campus.edu`
  - `morgan@campus.edu`

---

## Note on Uploads

All seeded resources use 100-byte placeholder files - no real academic content is included.

`.gitignore` excludes: `node_modules/`, `uploads/`, `*.db`, `.env`
