# 🚀 SKILLEZO.AI — Client Handover & Delivery Guide

**Product:** SKILLEZO.AI — Intelligent Career & Hiring Platform  
**Prepared For:** Client Leadership & Operations Team  
**Date:** December 9, 2026  
**Repository:** `https://github.com/skilledhyre22/SKILLEZO.git` (`main`)

---

## 1. 🔐 Access & Credentials

> **Security Note:** Please change the default Admin password immediately after your first login. Never commit `.env` files to version control.

### A. Admin Command Center Login
| Portal | URL (Production / Local) | Email | Temporary Password |
| :--- | :--- | :--- | :--- |
| **Admin Login** | `/admin/login` | `admin@gmail.com` | `password@99` |

### B. Client MongoDB Atlas Database (Configured & Seeded)
| Setting | Value |
| :--- | :--- |
| **Cluster** | `skillezo.i8ouqha.mongodb.net` (`atlas-j53tvb-shard-0`) |
| **Database User** | `teamskilledhyre_db_user` |
| **Database Name** | `test` *(default)* |
| **Seeded Baseline** | 1 Admin User (`admin@gmail.com`), 12 Direct Jobs, 8 Learning Tracks (23 Resources), 5 PDF Vault Guides |

### C. Required Third-Party Service Keys (Production `.env`)
Ensure the following keys are set in your hosting provider (**Railway** for Backend, **Vercel** for Frontend):

| Service | Variable(s) | Purpose |
| :--- | :--- | :--- |
| **Database** | `MONGODB_URI` | Client MongoDB Atlas connection string |
| **Auth** | `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CLIENT_URL` | Session security, OAuth callbacks, CORS |
| **Google OAuth** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Sign in with Google |
| **AI Engine** | `GEMINI_API_KEY`, `AI_PROVIDER`, `AI_MODEL` | Resume analysis, Career Coach, AI Mock Interview |
| **Email** | `RESEND_API_KEY`, `EMAIL_FROM` | Verification, password reset & Live 1-on-1 confirmation emails |
| **Jobs Feed** | `JOOBLE_API_KEY`, `JOOBLE_API_BASE_URL` | External job listings integration |
| **Payments** | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Subscriptions & token top-ups (switch from Test to Live keys for production billing) |

---

## 2. ⚙️ Setup & Deployment Instructions

### A. Railway (Backend Deployment)
1. Open your **Railway Backend Service → Variables**.
2. Set `MONGODB_URI` to your client Atlas URI:
   ```env
   MONGODB_URI=mongodb+srv://teamskilledhyre_db_user:<PASSWORD>@skillezo.i8ouqha.mongodb.net/?retryWrites=true&w=majority
   ```
3. Remove any legacy `MONGODB_DIRECT_HOSTS` or `MONGODB_REPLICA_SET` variables from the previous cluster.
4. Set `NODE_ENV=production`, `CLIENT_URL=<your-frontend-domain>`, and `BETTER_AUTH_URL=<your-backend-domain>`.
5. In **MongoDB Atlas → Security → Network Access**, ensure `0.0.0.0/0` is whitelisted so Railway can connect.
6. Save variables to trigger an automatic redeploy.

### B. Local Development Setup
```bash
# 1. Backend
cd server
npm install
npm run dev          # Starts Express API on http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev          # Starts Next.js app on http://localhost:3000
```

---


## 4. 📦 Deliverability & Handover Readiness

| Deliverable | Status | Details |
| :--- | :---: | :--- |
| **Source Code (GitHub)** | 🟢 Ready | Pushed to `skilledhyre22/SKILLEZO.git` (`main`) |
| **TypeScript Build Integrity** | 🟢 Verified | **0 errors** across `server` and `client` (`tsc --noEmit`) |
| **Client MongoDB Migration** | 🟢 Complete | Connected to `skillezo.i8ouqha.mongodb.net` & seeded |
| **Admin Credentials & Roles** | 🟢 Provisioned | `admin@gmail.com` active with admin privileges |
| **Email & Notification Templates** | 🟢 Verified | High-contrast Gmail-safe HTML templates deployed |
| **Phase 2 Roadmap** | 🟢 Documented | Organized in `tracker/phase-2-roadmap/` for post-launch expansion |
