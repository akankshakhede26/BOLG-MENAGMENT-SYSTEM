# Blog Management System (MERN + React Vite)

A full-stack **Blog Management System** built with MongoDB, Express, React (Vite + Material UI + Redux Toolkit), and Node.js. It supports **Reader** and **Writer** roles, editorial blog discovery with 10-per-page pagination, category filtering, likes, saved bookmarks, a slide-over profile drawer, a dedicated blog reader view with native browser sharing, and a database seed script.

## Key Features

- **Role-Based Authentication (`Reader` & `Writer`)**:
  - **Reader**: Browse published blogs, search, filter by category, sort, like posts, bookmark/save articles, and switch to Writer anytime from the Profile Drawer.
  - **Writer**: Everything Readers can do, plus create, publish/save drafts, edit, and delete their own blog posts.
- **Profile Drawer**:
  - Slide-over profile panel showing avatar, role badge, bio, location, website link, published/saved counts, saved bookmarks, dark/light mode switch, and inline profile editing.
- **Editorial Blog Feed & 10-per-Page Pagination**:
  - Featured Hero banner on page 1, responsive 3-column grid, search across title/summary/content/tags/author, category filter pills, sort (`Newest`, `Oldest`, `Most Liked`), and server-driven pagination (10 blogs per page).
- **Dedicated Blog View & Browser Share**:
  - Full article page (`/blogs/:id`) with cover image, reading time, author bio card, related category posts, likes, bookmarks, and native `navigator.share` integration with social/clipboard fallbacks.
- **Database Seeding**:
  - Built-in seed script (`npm run seed`) populating 15 categories, 7 sample user profiles (5 Writers + 2 Readers), and 26 blog posts.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/akankshakhede26/BOLG-MENAGMENT-SYSTEM.git
cd BOLG-MENAGMENT-SYSTEM
```

### 2. Configure Backend & Seed Database

```bash
cd server
npm install
```

Create `server/.env` (see [server/.env.example](server/.env.example)):

```env
MONGO_URI=mongodb://127.0.0.1:27017/BlogApp
```

Optional — seed sample categories, users, and blog posts:

```bash
npm run seed
```

Start the backend server (runs on `http://localhost:5001`):

```bash
npm start
```

### 3. Start Frontend (React + Vite)

```bash
cd ../client
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Accounts (after `npm run seed`)

Password for all demo accounts: `password123`

- **Writers**: `aarav@example.com`, `maya@example.com`, `liam@example.com`, `sofia@example.com`, `noah@example.com`
- **Readers**: `emma@example.com`, `rohan@example.com`

## Using Docker

```bash
docker-compose up --build
```

Access the app at [http://localhost:3000](http://localhost:3000), and stop containers with:

```bash
docker-compose down
```
