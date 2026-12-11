# Event Management & Registration Platform

A full-stack web application where organizations sign up, create events, build custom public landing pages, collect free participant registrations with QR tickets, and manage attendees from a dashboard—plus a platform admin panel for moderation.

- **Live App:** `https://event-management-1x8xputuu-rinkesh-bhati-s-projects.vercel.app/`
- **API Health:** `https://event-management-e0dm.onrender.com/api/health`
- **Demo Video:** ``

---

## 1. Tech Stack & Why

| Layer | Choice | Why We Chose It |
|---|---|---|
| **Frontend** | React (Vite), React Router, Tailwind CSS | Fast dev/build pipeline, component-based architecture ideal for multi-step wizards and live page builders, and responsive utility styling across mobile, tablet, and desktop. |
| **Backend** | Node.js, Express 5, Zod | Lightweight REST API with clean middleware pipelines (`auth` → `validate` → `upload` → `controller`). Zod enforces strict schema validation and strips unknown fields to prevent mass-assignment. |
| **Database** | MongoDB Atlas + Mongoose | An event's landing page, form fields, and ticket categories are always read and edited together, making embedded subdocuments fast and natural. Registrations live in their own collection because they grow without limit. |
| **Authentication** | Firebase Auth + Admin SDK | Passwords are stored and hashed by Firebase, never touching our backend. Every protected API call verifies the Firebase ID token server-side. |
| **Media Storage** | Cloudinary (`resource_type: auto`) | Persists uploaded organization logos and event image/video banners across server restarts and free-tier redeploys. |
| **Email & Tickets** | Nodemailer (SMTP) + `qrcode` | Sends confirmation emails with the participant's unique registration ID and an embedded QR ticket PNG, with `replyTo` set to the host organization's email. |

---

## 2. Local Setup Steps

### Prerequisites
- **Node.js 20+** and **npm**
- **MongoDB Atlas** cluster (whitelist your IP or `0.0.0.0/0` in Network Access)
- **Firebase** project with **Email/Password** authentication enabled + a Service Account JSON
- **Cloudinary** account (for logo and image/video banner uploads)
- **SMTP** credentials (e.g., Gmail App Password) for confirmation emails

### Step 1: Configure & Run the Backend
```bash
cd server
npm install
cp .env.example .env
```
Fill in `server/.env`:
- `PORT=5000`
- `CLIENT_URL=http://localhost:5173`
- `MONGO_URI` (MongoDB Atlas connection string)
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` *(optional; skips email if omitted)*
- `ADMIN_EMAILS` *(comma-separated admin emails, e.g. `23001001099rinkesh@dcrustm.org`)*

Start the backend:
```bash
npm run dev       # http://localhost:5000
npm test          # runs server auth & tenant-isolation tests
```

### Step 2: Configure & Run the Frontend
```bash
cd client
npm install
cp .env.example .env
```
Fill in `client/.env` (see [`client/.env.example`](client/.env.example)):
- `VITE_API_URL=http://localhost:5000/api`
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`

Start the frontend:
```bash
npm run dev       # http://localhost:5173
```

---

## 3. Database Schema & ER Diagram

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ EVENTS : "creates"
    ORGANIZATIONS ||--o{ REGISTRATIONS : "owns"
    EVENTS ||--o{ REGISTRATIONS : "receives"

    ORGANIZATIONS {
        ObjectId _id PK
        string firebaseUid UK
        string name
        string email UK
        string phone
        string description
        string logoUrl
        boolean isActive
        date createdAt
    }

    EVENTS {
        ObjectId _id PK
        ObjectId organization FK
        string title
        string slug UK
        string category
        date startsAt
        date endsAt
        string mode "online | offline"
        object venue "name, address, meetingUrl"
        object organizer "name, email, phone"
        object contact "email, phone"
        string bannerUrl
        string bannerType "image | video"
        string logoUrl
        number maxRegistrations
        date registrationOpensAt
        date registrationClosesAt
        number registrationCount
        string status "draft | published | unpublished | closed | cancelled | taken_down"
        string moderationNote
        object landingPage "template, theme, headline, subheadline, highlights, sections[]"
        array formFields "key, label, type, required, options[], validation, order"
        array tickets "_id, name, description, quantity, sold, remaining"
    }

    REGISTRATIONS {
        ObjectId _id PK
        string registrationId UK
        ObjectId event FK
        ObjectId organization FK
        ObjectId ticketId
        string ticketName
        string name
        string email
        string phone
        map answers "dynamic form key -> value"
        date createdAt
    }
```

**Key indexes & concurrency guarantees:**
- `organizations.firebaseUid` and `organizations.email` are unique.
- `events.slug` is unique for readable public URLs (`/event/:slug`).
- `registrations` has a compound unique index on `{ event: 1, email: 1 }` so the same email cannot register twice for the same event, even under concurrent requests.
- Seat reservation uses a single atomic `Event.findOneAndUpdate` checking `$lt: ['$registrationCount', '$maxRegistrations']` and `tickets.$elemMatch.remaining > 0`.

---

## 4. Test Credentials

| Role | Login URL | Email | Password |
|---|---|---|---|
| **Organization** | `/login` | `[your-test-org@example.com]` *(or sign up via `/signup`)* | `[your-test-password]` |
| **Platform Admin** | `/admin/login` | `23001001099rinkesh@dcrustm.org` | `123456` |


---

## 5. Features Completed & Skipped

### Completed
- **1. Organization Auth & Profile:** Sign-up (name, email, phone, password, logo, description), login, logout, profile editing (`/profile`), deactivated-account handling, and strict server-side ownership checks (`{ _id, organization: req.org._id }`).
- **2. Organization Dashboard:** Total events, active events, total registrations, upcoming/past event lists, recent registrations, and quick create action.
- **3. Event Creation & Editing:** 4-step validated wizard (`CreateEvent`), full edit page (`EditEvent`), Cloudinary uploads for logos and **any image or video format** for banners.
- **4. Landing Page Builder:** Classic & Modern layouts, custom headline/subheadline/highlights, primary/background colors, Google Fonts, 7 toggleable & reorderable sections (`About`, `Schedule`, `Speakers`, `Sponsors`, `Venue`, `FAQs`, `Contact`), and live preview.
- **5. Dynamic Registration Form Builder:** 9 field types (`short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`), required flags, custom options, preset one-click fields, and min/max length & number validation on both client and server.
- **6. Ticket Categories & Capacity:** Multiple categories per event, per-ticket & event-wide limits, sold-ticket deletion protection, and automatic stop when sold out or past closing date.
- **7. Publishing, Public Directory & Public Links:** Public all-events directory (`/`), unique event pages (`/event/:slug`) with copy/share links, and publish/unpublish/close/cancel/delete actions.
- **8. Participant Registration & QR Tickets (Bonus):** Saves all dynamic answers, generates a unique `REG-XXXXXXXX` ID, displays & downloads a PNG QR ticket on confirmation, and sends an HTML confirmation email with inline QR code (`replyTo` set to the organization's email).
- **9. Event Management & Analytics:** Per-event stats, per-ticket progress bars, SVG registrations-over-time chart (Bonus), paginated participant list with search, ticket/date filters, detail view.
- **10. Platform Admin Panel (Bonus):** Dedicated `/admin/login` and `/admin` dashboard to view platform totals, list/search/filter all organizations and events, activate/deactivate organizations, and take down or restore events.
- **11. UI/UX & Tests:** Responsive mobile/tablet/desktop layouts (mobile hamburger nav, card views for tables), client & server validation, loading/empty/error states, and automated backend auth/isolation tests (`npm test` — 9 passing tests).



## 6. Known Issues
- **Confirmation page refresh:** `/event/:slug/confirmed` reads ticket/QR data from router state, so refreshing the page shows a fallback message directing the user to their confirmation email.
- **Editing saved option lists:** Removing an option from a previously saved dropdown, radio, or checkbox field does not rewrite historical registration answers.
- **URL validation scope:** Sponsor, venue map, and contact website links are checked for `http(s)://` on the frontend before rendering; the backend stores section `content` as flexible JSON.
- **Search scaling:** Participant search uses case-insensitive regex queries, which works well for small/medium events but should use a MongoDB text index at large scale.
- **Free-tier cold starts:** On Render's free tier, the API sleeps after ~15 minutes of inactivity and may take ~30 seconds on the first wake-up request.

---

## 7. Assumptions Made

- **Unique participant email per event:** Email is used to prevent duplicate registrations within a single event; the same email can register for different events.
- **Timezones:** Event and registration timestamps are entered in the organizer's local timezone and stored as UTC ISO dates on the server.
- **Locked field keys/types:** Once a registration form field is saved, its `key` and `type` are locked in the UI to keep existing answers and CSV export columns consistent.
- **Email verification:** Organizations sign in immediately after Firebase registration without blocking on email-verification links.
- **Video banner size limit:** Banner uploads (image or video) are capped at **50 MB**; logos are capped at **5 MB** (`JPG`, `PNG`, or `WEBP`).
