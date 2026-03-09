# 🎓 EduShare Project Overview

This document provides a complete technical and functional breakdown of the **EduShare: Campus Resource Sharing Platform**.

---

## 🛠️ Tech Stack

### Frontend (Client)
*   **Framework**: [React](https://react.dev/) (Vite)
*   **Animations**: [Framer Motion](https://www.framer.com/motion/) (smooth transitions, staggered grids)
*   **Icons**: [Lucide React](https://lucide.dev/) (professional vector icons)
*   **Routing**: [React Router v6](https://reactrouter.com/)
*   **API Client**: [Axios](https://axios-http.com/)

### Backend (Server)
*   **Runtime**: [Node.js](https://nodejs.org/)
*   **Framework**: [Express.js](https://expressjs.com/)
*   **Authentication**: [JWT](https://jwt.io/) (JSON Web Tokens)
*   **Password Hashing**: [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
*   **Middleware**: Custom [auth.js](file:///c:/Users/ADMIN/Desktop/CRSP/routes/auth.js) for role-based access control (Student vs Admin).

### Database
*   **Engine**: [SQLite3](https://www.sqlite.org/) (File-based, zero configuration)
*   **Query Builder**: [Knex.js](https://knexjs.org/) (handles schema migrations and complex queries)

---

## 📂 Feature Breakdown (Tabs)

### 1. 🔍 Dashboard (Main Hub)
*   **Smart Search**: Real-time filtering by title or description.
*   **Advanced Filters**: Toggleable panel to filter by Category (Notes, Lab Reports, etc.), File Type, and Upload Date.
*   **Star Ratings**: Community-driven 5-star rating system.
*   **Helpful Votes**: Users can vote if a resource was "Helpful" or "Not Helpful."
*   **Access Control**: Resources are either public or restricted; users request access to downloads.

### 2. 📤 Upload
*   **Secure Uploads**: Handled via `multer`. Validates file presence and type.
*   **Metadata**: Users provide title, description, category, and academic details (Professor/Semester).
*   **Progress Bar**: Real-time feedback during file transmission.

### 3. 📥 Requests
*   **Pending/Approved/My**: Three sub-sections to manage resource access requests.
*   **Approval Flow**: Resource owners receive notifications and can grant/deny access with a single click.

### 4. 👤 Profile
*   **Statistics**: Displays "Resources Shared" and "Total Downloads."
*   **Account Info**: Name, Email, and Role (Student/Admin).
*   **Logout**: Securely clears JWT from local storage.

### 5. 🛡️ Admin Panel (Confidential)
*   **URL**: `/admin-portal` (Hidden from navigation)
*   **Overview**: Summary of top contributors and recent platform activity.
*   **User Management**: View and remove users (and their data).
*   **Resource Management**: Full control over platform content.
*   **Analytics**: Visual charts for Category distribution, File Type trends, 7-day Upload history, and Community Feedback metrics.

---

## 🚀 How to Run

### 1. Backend
```bash
# In the root directory:
npm install
npm run dev
```
*   Server runs on: [http://localhost:3000](http://localhost:3000)
*   Database: [database/campus_resources.db](file:///c:/Users/ADMIN/Desktop/CRSP/database/campus_resources.db) (auto-generated)

### 2. Frontend
```bash
# In the /client directory:
npm install
npm run dev
```
*   Client runs on: [http://localhost:5173](http://localhost:5173)

### 3. Seeding (Optional but Recommended)
```bash
# In the root directory:
node scripts/seed.js
```
*   Populates the platform with **1 Admin**, **5 Students**, and **25 dummy resources**.

---

## 🧪 Dummy Data (GitHub Safe)
*   **The Problem**: Real academic PDFs may trigger plagiarism detectors or contain sensitive info.
*   **The Solution**: [seed.js](file:///c:/Users/ADMIN/Desktop/CRSP/scripts/seed.js) generates **100-byte placeholder files** (valid .pdf, .docx, .pptx extension) that represent note sets, lab reports, and study guides.
*   **Credentials**:
    *   **Admin**: `admin@campus.edu` / `admin123`
    *   **Students**: `alex@campus.edu` (all use `student123` password)

---

## 📜 Repository Cleanliness
*   **[.gitignore](file:///c:/Users/ADMIN/Desktop/CRSP/.gitignore)**: Blocks `node_modules/`, `uploads/`, `*.db`, and `.env*`.
*   **No Comments**: All internal developer comments have been stripped for a professional, "lean" codebase look.
*   **Environment**: No hardcoded secrets; defaults are provided for development ease.
