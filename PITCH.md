# WomenSafe ("Daily Notes") — 5-Minute Hackathon Pitch Script

**Total Runtime:** 5:00 · **Demo Device Viewport:** 360×640 mobile (`DEMO DATA` / `SIMULATED` badges visible)

---

### 0:00 – 0:45 | The Problem & Safety-First Hook
- **Speaker:** "In Ethiopia, over 1 in 3 women experience violence, yet most tell no one—not because they don't want help, but because abusers check their phones, services are concentrated in cities, and digital tools often expose survivors."
- **Show screen:** Launch `http://localhost:3000`. Point out tab title **`Daily Notes`** and working grocery notes + calculator.
- **Speaker:** "If someone grabs her phone, it is a working Daily Notes app. Let's enter discreetly."

### 0:45 – 1:45 | P0 Core Flow: Zero-Knowledge Entry, Triage & Encrypted Report
- **Action:** Tap `Settings > About Daily Notes > Version 2.4.1` **7 times**.
- **Action:** Select language (`አማርኛ` / `English`), step past *"What this app cannot hide"* (honest disclosure), set Secret PIN `2468` & Duress PIN `9999`.
- **Action:** Open **I need help now** (`/triage`) -> show `7711` / `991` banner (`VERIFY BEFORE DEMO`), answer/skip 5 calm questions, ask the **AI Guide** `"I am in immediate danger"` -> instant `7711` escalation.
- **Action:** Tap **Make a Confidential Encrypted Report** (`/report`) -> note EXIF/GPS strip on photos, zero perpetrator fields, and **PBKDF2 (600k) + HKDF + AES-256-GCM** client-side encryption -> receive `Case Code` + `Secret Phrase`.

### 1:45 – 2:45 | Free-First Directory & Two-Layer Partner Inbox
- **Action:** Open **Get Help** (`/get-help`) -> show **FREE public services strictly ranked first**, send a minimal consented packet (`SIMULATED`) showing exact JSON fields before sending.
- **Action:** Switch to **Partner Inbox** (`/partner`) -> sign in as Verified Partner (`DEMO DATA`), show partner sees only the minimal consented packet (never full narrative), mark accepted, show zero-PII Audit Log + **Anonymised Gap Map** (`min group size >= 5`, small cells suppressed).

### 2:45 – 3:45 | Inclusion & Sustainability: USSD `*123#` & Private Support
- **Action:** Open **`*123#` USSD Simulator** (`/ussd`) -> dial `*123#` for basic feature phones with zero internet data (`<= 160` chars, HMAC phone hashing).
- **Action:** Open **Private Support Marketplace** (`/private-support`) -> Free/Pro Bono `"Trusted"` lawyers & counsellors ranked first (`0 ETB` survivor fee), transparent `12%` professional-paid fee & NGO voucher (`NGOCARE2026`), and Revenue & Impact `DEMO DATA` dashboard.

### 3:45 – 4:30 | Check-in SOS, Pathways & Wellbeing
- **Action:** Show `/checkin` (safe-return timer, silent duress check-in, opt-in `sms:` SOS plainly stating she must press Send) and `/my-plan` (Health 72h guide, Legal draft prep with `"PENDING"` lawyer review notice, encrypted Safety Plan, offline Wellbeing, Consent Ledger).

### 4:30 – 5:00 | Quick Exit & Close
- **Action:** Press **Quick Exit** (or `Esc`) -> memory wiped, redirected cleanly to Wikipedia.
- **Speaker:** "Safety is free forever, built with Do-No-Harm security, inclusion from basic-phone USSD to TalkBack, and a sustainable ethical model. Thank you."
