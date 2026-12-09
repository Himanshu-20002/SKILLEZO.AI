# SKILLEZO.AI — Phase 2 (Post-Beta) Growth & Expansion Roadmap

**Date:** December 2, 2026  
**Baseline:** V1 / Beta Launch Delivered (Candidate Platform, Recruiter Portal, Admin Command Center, AI Coach, Mock Interviews, Resume Studio & Learning Hub)  
**Purpose:** Client-friendly roadmap for post-beta monetization, public portfolios, recruiter plans, and university/enterprise scale.

---

## 1. Executive Summary

With **SKILLEZO.AI V1** delivered and open for **Beta Test Users**, **Phase 2** focuses on turning early beta traction into automated recurring revenue, deeper recruiter monetization, and institutional/university scale—without reworking the core platform already built.

| Stage | Focus Area | Key Outcome |
| :--- | :--- | :--- |
| **Phase 2A** | **Live Payments & Public Portfolios** | Automated Razorpay Live checkout, invoices/receipts, and shareable public candidate portfolios (`skillezo.me/yourname`) |
| **Phase 2B** | **Recruiter Monetization & Resume Templates** | Paid Recruiter/Agency plans, bulk resume screening, interview calendar sync, and 10+ designer resume templates |
| **Phase 2C** | **University / Placement Cells & Enterprise ATS** | Institutional cohort portal, Placement Officer analytics, Enterprise ATS sync (Greenhouse/Lever/Workday), and Mobile/PWA expansion |

---

## 2. Phase 2A — Live Payments, Retention & Public Portfolios

* **Razorpay Live Mode Cutover:** Activate live Razorpay merchant keys and production webhooks, and switch `RAZORPAY_CHECKOUT_ENABLED` to `true` in [`billing-config.ts`](file:///x:/projects/next.js/office-Project/SKILLEZO.AI/client/lib/billing-config.ts) for instant automated upgrades (`₹199` Sprint Pass, `₹499/mo`, `₹3,999/yr`).
* **Automated Billing Receipts & Renewal Reminders:** GST-ready payment receipts, low-token alerts, and Sprint Pass / Pro expiry reminder emails.
* **Hosted Public Developer Portfolio (`skillezo.me/yourname`):** Shareable public profile page showcasing verified skill credentials, projects, and employability badges (unlocking the Pro tier promise).
* **Referral & Beta Ambassador Rewards:** Referral invite links granting bonus AI tokens when invited peers sign up or upgrade.

---

## 3. Phase 2B — Recruiter Monetization & Studio Expansion

* **Paid Recruiter & Agency Subscriptions:** Dedicated recruiter billing tiers for featured job listings, direct candidate outreach limits, and bulk ATS candidate shortlisting.
* **Multi-Template Resume Marketplace:** 10+ modern, ATS-safe resume templates with custom color accents and layout controls inside Resume Studio.
* **Interview Scheduling & Calendar Sync:** Built-in slot booking (Google Calendar / Calendly sync) directly inside the Recruiter Applicant Pipeline.
* **Public Credential Verification Page (`/verify/:certId`):** External employer-facing verification link for QR codes and SHA-256 skill certificates.

---

## 4. Phase 2C — University, Enterprise & Mobile Expansion

* **University & Placement Cell Portal:** Bulk student cohort onboarding, Placement Officer readiness dashboard, custom mock interview rubrics, and institutional LMS integration (fulfilling the Enterprise tier).
* **Enterprise ATS Two-Way Integrations:** Sync job openings and shortlisted applicants with external ATS platforms (Greenhouse, Lever, Workday).
* **Guided AI Auto-Apply Assistant:** Candidate-approved, queue-based application assistant matching high-suitability jobs with tailored resumes.
* **Mobile App / Enhanced PWA Experience:** Dedicated mobile companion experience with push notifications for interview invites, application updates, and daily practice streaks.

---

## 5. Recommended Next Milestone

1. **Collect Beta Feedback (2–4 Weeks):** Monitor user feedback tickets, Resume Studio usage, and WhatsApp (`+91 6386197981`) upgrade conversions via the Admin Panel.
2. **Kick Off Phase 2A:** Complete Razorpay Live KYC/webhook verification and launch **Public Candidate Portfolios** + **Automated Billing Receipts**.
