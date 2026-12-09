# SKILLEZO.AI — Career Launchpad: Revised Optimal Implementation & Integration Plan

**Date:** December 4, 2026  
**Source Blueprint:** *SKILLEZO Career Launchpad — Product Requirements, Business Model & Functional Workflows*  
**Platform Mandate:** **100% Native SKILLEZO Stack** (Next.js 16 + React 19 + Express 5 + MongoDB Mongoose 9 + Better Auth + Razorpay — **no ASP.NET Core / Azure SQL**)  
**Operating Model:** **SKILLEZO (SaaS Career Intelligence, Discovery, Booking & Progress)** ↔ **CODZSKILL (Mentor Registration, Availability, Live Google Meet & Courses)**

---

## 1. Strategic Architecture — Optimal Skillezo ↔ Codzskill Split

By keeping **SKILLEZO** as the candidate-facing SaaS platform and **CODZSKILL** as the mentor & training operations engine, we deliver **100% of the Career Launchpad business goals** without building a duplicate mentor KYC, calendar, or payout system inside Skillezo:

| Capability                                                                              | Owned by **SKILLEZO.AI** (SaaS) | Owned by **CODZSKILL** (Mentors & Training) |
| :-------------------------------------------------------------------------------------- | :-----------------------------: | :-----------------------------------------: |
| Free Registration, Resume Intelligence, ATS, Employability Index, Skill Gap, Career GPS |              ✅ Yes              |                      —                      |
| Career Assessment / Intake & Smart Low-Score Recommendations                            |              ✅ Yes              |                      —                      |
| Mentor Directory, Courses & Mentorship Program Showcase                                 |    ✅ Displays synced catalog    |       ✅ Source of truth & enrollment        |
| 1-on-1 Session Slot Selection, Slot Hold, Checkout, Coupons & Invoices                  |              ✅ Yes              |         Receives confirmed booking          |
| Mentor Registration, KYC/PAN/Bank Verification, Availability & Payouts                  |     ❌ Not built in Skillezo     |                    ✅ Yes                    |
| Hosting Live Google Meet Sessions & Recording Mentor Notes/Roadmaps                     |  Candidate joins from Skillezo  |          ✅ Mentor hosts & submits           |
| Structured Career Roadmap, Tasks, Evidence Uploads & Progress Tracking                  |    ✅ Tracked inside Skillezo    |           Mentor creates/updates            |
| Verified Session Reviews & Admin Oversight                                              |              ✅ Yes              |                      —                      |

---

## 2. End-to-End Connected Workflows

### Workflow 1: Candidate Discovery, Assessment & Smart Recommendations
1. Candidate signs in to Skillezo (basic platform remains **₹0 / free**).
2. Candidate completes a quick **Career Launchpad Intake** (career goal, preferred language, challenges, optional salary context) pre-filled from their existing `Profile` and `Resume`, with **explicit consent** to share intelligence with an assigned mentor.
3. **Smart Recommendation Engine:**
   * If **Employability Index < threshold** (configurable in Admin, e.g., `65%`) or **Skill Gap Analysis** shows missing core skills, Skillezo automatically recommends:
     * A **1-on-1 Live Interview / Career Consultation** (`₹499 Starter` / `₹999 Plus`), or
     * Relevant **Codzskill Courses / Mentorship Programs** matched to the missing skills.
4. Clicking a full **Course** or **1-on-1 Mentorship Program** redirects the candidate directly to that specific **Codzskill** page (with signed context/UTM parameters for seamless attribution).

### Workflow 2: 1-on-1 Live Session Booking (No Double-Booking)
1. Candidate browses synced mentor profiles / service types (`20 / 30 / 45 / 60 min`) on `/dashboard/career-launchpad`.
2. Skillezo fetches **live available slots** from Codzskill (`GET /api/launchpad/slots`) and renders them in the candidate's local timezone.
3. Selecting a slot places a **temporary slot hold** (e.g., 10-minute TTL) while the candidate reviews price, taxes, cancellation/refund policy, and the **non-guarantee disclosure** (*guidance only, no guaranteed job/placement*).
4. Candidate completes payment on Skillezo (**Razorpay** with server-side webhook verification + idempotency, or **Beta WhatsApp** fallback) or redeems a **Package Credit**.
5. Skillezo confirms the booking and pushes the **slot + consented candidate summary** to Codzskill via signed webhook.
6. Codzskill assigns/confirms the mentor, generates the **Google Meet link**, and sends it back to Skillezo via webhook → Skillezo notifies the candidate (in-app + email) and displays **Join Google Meet** inside `/dashboard/career-launchpad`.

### Workflow 3: Post-Session Roadmap, Monthly Progress & Verified Reviews
1. After the Google Meet session on Codzskill, the mentor marks the session `COMPLETED` and pushes **Session Notes + Structured Career Roadmap** (milestones, tasks, due dates, optional Codzskill course links) back to Skillezo via webhook.
2. Candidate tracks tasks, uploads evidence/project links, and sees updated **Employability Index** progress directly inside Skillezo.
3. Only candidates with a `COMPLETED` booking can submit a **verified rating & review** (moderated by Skillezo Admin).

---

## 3. Native SKILLEZO Technical Implementation

### A. Backend Module (`server/src/modules/career-launchpad/`)
* **MongoDB Models (`server/src/database/models/`):**
  * `LaunchpadConfig`: Codzskill API base URL, HMAC webhook secret, Employability recommendation threshold (`65%`), slot-hold duration, cancellation cutoff hours, and active feature switches.
  * `LaunchpadProgram`: Synced/curated Codzskill courses & mentorship programs (`title`, `type`: `COURSE | MENTORSHIP`, `skills[]`, `targetRoles[]`, `price`, `codzskillUrl`, `isActive`).
  * `LaunchpadIntake`: Candidate assessment/intake answers, career goal, language, and explicit data-sharing consent timestamp.
  * `LaunchpadBooking`: `userId`, `codzskillMentorId`, `mentorName`, `serviceType`, `slotStartUtc`, `slotEndUtc`, `holdExpiresAt`, `status` (`HELD | PENDING_SYNC | SCHEDULED | COMPLETED | CANCELLED | REFUNDED`), `paymentRef`, `couponCode`, `googleMeetLink`, `cancellationReason`. *(Unique compound index on `(codzskillMentorId, slotStartUtc)` for active/held bookings prevents double-booking.)*
  * `LaunchpadPackageCredit`: Optional multi-session bundle credit ledger (`creditsTotal`, `creditsUsed`, `expiresAt`).
  * `LaunchpadRoadmap`: Structured post-session action plan synced from Codzskill (`milestones[]`, `tasks[]`, `dueDate`, `evidenceUrl`, `status`, `mentorComments`).
  * `LaunchpadReview`: Verified post-session rating & review (`bookingId` unique, `rating`, `comment`, `moderationStatus`).
* **Skillezo ↔ Codzskill Integration Endpoints:**
  * **Outbound (Skillezo → Codzskill, HMAC-SHA256 signed):**
    * Fetch live mentor directory & available slots.
    * Push confirmed booking + consented candidate context (`Resume`, `Employability Index`, `Skill Gaps`).
    * Push candidate-initiated cancellation / reschedule events.
    * Pull/sync active Codzskill Courses & Mentorship Programs.
  * **Inbound Webhook (`POST /api/career-launchpad/webhooks/codzskill`, HMAC verified + idempotent):**
    * Receive `googleMeetLink`, `mentorName`, `confirmedAt` → trigger `NotificationService` + email.
    * Receive `COMPLETED` status + `sessionNotes` + structured `roadmap` → save to `LaunchpadRoadmap` & notify candidate.
    * Receive mentor-side reschedule/cancellation → update booking & notify candidate/Admin.

### B. Candidate UI (`client/app/dashboard/career-launchpad/`)
* **Career Launchpad Hub:**
  * Quick **Career Intake & Goal Selector** (pre-filled from Profile/Resume).
  * **1-on-1 Live Session Booking** (live slots, timezone display, coupon field, consent & policy summary, checkout, **Join Google Meet** button).
  * **Mentorship Programs & Codzskill Courses** (filtered by role/skill gaps → direct redirect to specific Codzskill pages).
  * **My Roadmaps, Tasks & Progress** (milestone checklist, evidence links, Employability Index comparison) + **Verified Reviews**.
* **Cross-Module Integration:**
  * Contextual **Career Launchpad Recommendation Cards** inside `/dashboard/employability-index`, `/dashboard/skill-gap-analysis`, `/dashboard/career-gps`, and `AI Career Coach`.

### C. Admin Command Center (`client/app/admin/dashboard/page.tsx`)
* Add a **Career Launchpad** tab in the existing Admin Dashboard:
  * **Integration & Threshold Config:** Codzskill API URL, Webhook Secret, Sync Catalog button, Employability threshold (`< 65%`), cancellation/refund window.
  * **Catalog & Offers:** Manage/toggle displayed Codzskill programs, session pricing (`₹499` / `₹999` / packages), and promo coupons.
  * **Bookings, Refunds & Moderation:** Monitor Skillezo ↔ Codzskill sync health, inspect bookings/Meet links, trigger refunds, and moderate reviews/complaints.

---

## 4. Realistic Work & Effort Estimation (AI-Assisted Development)

With **AI-assisted coding** and by reusing SKILLEZO's existing Better Auth, `NotificationService`, `RazorpayService`, `DashboardLayout`, and `AdminDashboard`, the **Core Launchpad** can be built **under 1 week (~35–45 focused hours)**:

| Workstream                                           |       Core Launchpad       |      Full Add-ons       | Total Effort |
| :--------------------------------------------------- | :------------------------: | :---------------------: | :----------: |
| **1. MongoDB Models, Config & Consent**              |           3 hrs            |         1.5 hrs         | **4.5 hrs**  |
| **2. Live Slot Fetch, Slot-Hold & Booking Engine**   |           5 hrs            |         2.5 hrs         | **7.5 hrs**  |
| **3. Razorpay Checkout, Coupons, Credits & Refunds** |           3 hrs            |          4 hrs          |  **7 hrs**   |
| **4. Skillezo ↔ Codzskill Signed API & Webhooks**    |           5 hrs            |          2 hrs          |  **7 hrs**   |
| **5. Candidate Launchpad UI, Intake & Redirects**    |           8 hrs            |          3 hrs          |  **11 hrs**  |
| **6. Structured Roadmaps, Task Progress & Reviews**  |           5 hrs            |         2.5 hrs         | **7.5 hrs**  |
| **7. Low Employability / Skill Gap Recommendations** |          2.5 hrs           |          1 hr           | **3.5 hrs**  |
| **8. Admin Launchpad Config, Bookings & Moderation** |          4.5 hrs           |          2 hrs          | **6.5 hrs**  |
| **9. E2E Webhook, Concurrency & QA Testing**         |           4 hrs            |         1.5 hrs         | **5.5 hrs**  |
| **Total Estimated Effort**                           | **~40 hrs (Under 1 Week)** | **~20 hrs (+2–3 Days)** | **~60 hrs**  |

* **Core Launchpad (~40 hrs / under 1 week):** Covers Career Intake + Consent, Live Slot Fetch & Hold, `₹499`/`₹999` Checkout, Skillezo ↔ Codzskill webhooks (booking push, Meet link, roadmap sync), Course/Mentorship redirects, Low Employability recommendations, Task Progress, Verified Reviews, and Admin Config.
* **Full Ecosystem Add-ons (+~20 hrs / +2–3 days):** Adds multi-session Package Credit Ledgers (`₹2,499–₹9,999`), monthly subscriptions, Promo Coupons, automated Refund workflows, and advanced Admin KPIs.
* **External Dependency Note:** SKILLEZO-side build fits comfortably under 1 week; live E2E cutover depends only on **Codzskill's API/webhook endpoints** being ready for joint testing.

---

## 5. Key Integration Decisions to Finalize with Codzskill

1. **Codzskill API Contract:** Confirm Codzskill's endpoints for (a) available mentor slots, (b) receiving booked slots, (c) pushing Google Meet links + roadmaps back to Skillezo, and (d) catalog sync.
2. **Payment & Settlement Ownership:** Confirm whether candidates pay on **Skillezo** (Razorpay / Beta WhatsApp) for 1-on-1 sessions and Skillezo settles with Codzskill periodically, while full course/program enrollments are paid on **Codzskill** after redirect.
3. **Account Handoff on Redirect:** Decide whether redirecting to a Codzskill course uses simple URL tracking (`?source=skillezo&ref=...`) or a signed prefill token for smoother onboarding.
4. **Commercial Policies:** Lock exact slot-hold minutes (e.g., `10 min`), reschedule/cancellation cutoff (e.g., `12 hrs` prior), and Employability Index recommendation threshold (e.g., `< 65%`).
