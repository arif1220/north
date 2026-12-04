# NORTH HAVEN FINE FURNITURE — GITHUB & HOSTINGER DEPLOYMENT GUIDE

This document details pushing the **NORTH HAVEN Fine Furniture** (`northhavenca.com`) codebase cleanly to **GitHub** and deploying to **Hostinger Shared Hosting**.

---

## Production Architecture
```
React + Vite Static Bundle + Three.js 3D Studio (`dist/`)
        ↓
Apache (.htaccess)
        ↓
PHP 8+ REST API (`api.php` → `api/index.php`)
        ↓
MySQL / MariaDB (`127.0.0.1:3306` · `u463894253_NorthHavenCa2`)
```
Node.js, Express, `server.ts`, and `data/store.json` are **NOT** used on Hostinger production.

---

## Part 1: Pushing Safely to GitHub

Your `.gitignore` automatically protects secrets and local state from being committed (`api/config.local.php`, `.env*`, `data/store.json`, `data/admin_auth.json`, `dist/`, `node_modules/`).

```bash
git init
git add .
git commit -m "North Haven 3D interactive furniture storefront & PHP/MySQL CMS"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

---

## Part 2: Hostinger Deployment Procedure

### STEP 1: Verify Hostinger MySQL Database Details
In **Hostinger hPanel → Databases → Management**, verify:
- **Host**: `127.0.0.1`
- **Port**: `3306`
- **Database**: `u463894253_NorthHavenCa2`
- **Username**: `u463894253_northhavenca`

### STEP 2: Import the Canonical SQL Dump
1. Open **phpMyAdmin** for `u463894253_NorthHavenCa2`.
2. Go to the **Import** tab and upload `database/north_haven_production.sql` with `utf8mb4`.
3. Verify all 10 tables exist:
   - `users`, `categories`, `products`, `pages`, `page_sections`, `site_settings`, `media`, `contact_inquiries`, `ai_settings`, `ai_conversations`.

### STEP 3: Build the Static Frontend (`dist/`)
Run locally (or configure GitHub Actions / Hostinger Node build):
```bash
npm install
npm run build
```
Confirm `dist/` contains static assets (`index.html`, `assets/`, `uploads/.htaccess`) with zero server-side Node bundles.

### STEP 4: Upload Files to `public_html/`
Upload to `public_html/` via Hostinger File Manager, Git Deployment, or SFTP:
1. All files inside `dist/` (`index.html`, `assets/`, `uploads/.htaccess`).
2. Backend & Apache routing files:
   - `.htaccess`
   - `api.php`
   - `api/index.php`
   - `api/config.php`
   - `api/database.php`
3. Ensure `public_html/uploads/` exists with `public_html/uploads/.htaccess` in place (disables script execution inside `/uploads/`).

### STEP 5: Configure Server Secrets (`api/config.local.php`)
Copy `api/config.local.example.php` to `public_html/api/config.local.php` directly on Hostinger (never commit this file to Git):
```php
<?php
define('DB_PASS', 'YOUR_HOSTINGER_MYSQL_PASSWORD');
define('GEMINI_API_KEY', 'YOUR_GEMINI_API_KEY');
```

### STEP 6: Set Your Administrator Password (First-Time Launch)
1. Open `https://northhavenca.com/admin/login` (or `/admin/login` on your Hostinger domain).
2. On first launch after importing `north_haven_production.sql`, the screen automatically shows **Set Admin Password** (`First-Time Setup`).
3. Choose your secure admin username and password (minimum 8 characters) — the backend hashes it with `PASSWORD_BCRYPT` inside MySQL `users`.
4. You can rotate your password anytime inside **Admin CMS → Password & Security**.

### STEP 7: Configure Permissions & HTTPS
- Directories (`public_html`, `public_html/api`, `public_html/uploads`): `755`
- Files (`index.html`, `.htaccess`, `api.php`, `api/*.php`): `644`
- Enable Free SSL + Force HTTPS in Hostinger hPanel.
