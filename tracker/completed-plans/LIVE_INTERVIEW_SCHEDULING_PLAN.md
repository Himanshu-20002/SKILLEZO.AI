# SKILLEZO.AI — Interview Coach Implementation Plan (Phased)

**Date:** December 7, 2026  
**Purpose:** Phased implementation plan integrating **Live 1-on-1 Human Interviews** alongside **AI Mock Interviews** inside `/dashboard/interview-coach` and renaming the sidebar item from **AI Mock Interview** to **Interview Coach**.

---

## Phase 1: Database Model & Backend API (`server/`)

**Goal:** Build the data layer and REST endpoints for candidate live interview requests and admin scheduling.

1. **Create Mongoose Model (`server/src/database/models/LiveInterview.model.ts`):**
   * Fields: `userId`, `candidateName`, `candidateEmail`, `targetRole`, `experienceLevel`, `preferredDate`, `preferredTimeSlot`, `notes`, `status` (`PENDING | SCHEDULED | COMPLETED | CANCELLED`), `scheduledAt`, `interviewerName`, `meetingLink`, `adminNotes`.
2. **Create Module (`server/src/modules/live-interviews/`):**
   * `live-interview.dto.ts`: Zod validation schemas for booking creation, admin scheduling, and status updates.
   * `live-interview.service.ts` & `live-interview.controller.ts`:
     * **Candidate:** `POST /api/live-interviews` (create `PENDING` request), `GET /api/live-interviews/my`, `PATCH /api/live-interviews/:id/cancel`.
     * **Admin:** `GET /api/admin/live-interviews` (filter by status/search), `PATCH /api/admin/live-interviews/:id/schedule`, `PATCH /api/admin/live-interviews/:id/status`.
3. **Mount Routes:** Register `/api/live-interviews` and `/api/admin/live-interviews` (`requireAuth` + `requireRole([UserRole.ADMIN])`).
4. **Phase 1 Check:** Run `cd server; npx tsc --noEmit` (0 errors).

---

## Phase 2: Instant Admin & Candidate Notifications (`server/`)

**Goal:** Ensure neither Admin nor Candidate misses a booking or meeting link update.

1. **Candidate Books → Admin Notified:**
   * Inside `LiveInterviewService.createRequest`, query `ADMIN` accounts and dispatch an in-app notification via `NotificationService` with candidate name, target role, preferred slot, and direct link to `/admin/dashboard?tab=live-interviews`.
2. **Admin Schedules → Candidate Notified:**
   * Inside `LiveInterviewService.scheduleInterview`, send both an **in-app notification** (`NotificationService`) and an **email** (`email.service.ts`) to the candidate with the confirmed date/time, interviewer name, and **Google Meet / Zoom link**.
3. **Cancellation Alerts:**
   * Notify Admin if a candidate cancels, and notify Candidate if Admin cancels/reschedules.

---

## Phase 3: Sidebar & Candidate Interview Coach UI (`client/`)

**Goal:** Unify **Live 1-on-1 Interview** and **AI Mock Interview** inside `/dashboard/interview-coach`.

1. **Sidebar Rename (`client/components/layout/Sidebar.tsx`):**
   * Rename **`AI Mock Interview`** → **`Interview Coach`** (keeping `href: '/dashboard/interview-coach'`, updating badge to `LIVE + AI`).
2. **Client Service (`client/services/live-interview.service.ts`):**
   * Add typed `apiFetch` wrappers for `createRequest`, `getMyRequests`, and `cancelRequest`.
3. **Unified Interview Coach Page (`client/app/dashboard/interview-coach/page.tsx`):**
   * Keep the **AI Mock Interview** wizard, session list, and Readiness Evaluation Reports intact.
   * Add **Schedule Live 1-on-1 Interview** button + booking modal (target role, experience level, preferred date, time slot, optional notes).
   * Add **My Live 1-on-1 Interviews** section showing status badges (`Pending Confirmation`, `Scheduled`, `Completed`, `Cancelled`), confirmed date/time, interviewer name, and a **Join Live Interview** button when `meetingLink` is set.

---

## Phase 4: Admin Command Center UI & Final Verification (`client/` + `server/`)

**Goal:** Give Admin a dedicated queue to schedule interviews and verify the complete flow end-to-end.

1. **Admin Client Service (`client/services/admin.service.ts`):**
   * Add `getLiveInterviews`, `scheduleLiveInterview`, and `updateLiveInterviewStatus`.
2. **Admin Dashboard Tab (`client/app/admin/dashboard/page.tsx`):**
   * Add **Live Interviews** tab (with pending count badge).
   * Display table of candidate requests (name, email, target role, preferred slot, status).
   * Add **Schedule & Send Link** modal (confirmed date/time, interviewer name, Google Meet / Zoom link, optional preparation notes).
3. **End-to-End Verification:**
   * Run `cd server; npx tsc --noEmit` and `cd client; npx tsc --noEmit` (0 errors).
   * Test full flow: Candidate submits request → Admin receives notification → Admin schedules & attaches link → Candidate receives notification & clicks **Join Live Interview** → AI Mock Interview flow still works normally.
