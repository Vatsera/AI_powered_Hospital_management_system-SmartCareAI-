# SmartCare AI — Hospital Management System

A web app for managing a hospital's day-to-day work: patients can register, book
appointments, and get AI-powered health guidance; admins can manage doctors and
review appointments. Built with the MERN stack (MongoDB, Express, React,
Node.js) plus Groq-hosted AI models for the smart features.

## What this project is made of

The project has **three separate apps** that all talk to one shared backend:

| Folder | What it is | Who uses it |
|---|---|---|
| `Backend/` | The API server — handles logins, appointments, doctors, and AI requests | Both apps below talk to this |
| `frontend/` | The patient-facing website | Patients |
| `dashboard/` | The admin panel | Hospital admins |

## What patients can do

- Register and log in
- Book an appointment — pick a department, a doctor, a date, and a time slot
- Track the status of their appointments (Pending / Accepted / Rejected) from a personal dashboard
- **AI Care Guide** — describe symptoms in plain language and get a suggested department + doctor recommendation
- **AI Report Summarizer** — upload a lab report or prescription (PDF or photo) and get a plain-language summary, with any abnormal values flagged, plus a history of past reports

## What admins can do

- Log in to a separate admin dashboard
- Add new doctors (with department, experience, and a profile photo)
- View and manage all patient appointments — accept, reject, or mark as visited
- See read messages sent through the "Contact Us" form

## Tech stack

- **Frontend & Dashboard**: React + Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB (via Mongoose)
- **AI features**: Groq API (`openai/gpt-oss-120b` for text and PDF reports, `qwen/qwen3.8-27b` for report images)
- **Photo storage**: Cloudinary (for doctor profile photos)

## Before you start

You'll need:
- [Node.js](https://nodejs.org/) installed
- A MongoDB database (local install, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- A free [Cloudinary](https://cloudinary.com/) account (for storing doctor photos)
- A free [Groq API key](https://console.groq.com/keys) (for the AI features)

## Setting up

1. **Clone or download this project**, then open a terminal in its folder.

2. **Fill in your settings.** Open `Backend/config/config.env` and fill in your own values:

   ```
   MONGO_URI=your-mongodb-connection-string
   JWT_SECRET_KEY=any-random-secret-string
   JWT_EXPIRES=7d
   COOKIE_EXPIRE=7
   PORT=4000
   FRONTEND_URL=http://localhost:5173
   DASHBOARD_URL=http://localhost:5174
   CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
   CLOUDINARY_API_KEY=your-cloudinary-api-key
   CLOUDINARY_API_SECRET=your-cloudinary-api-secret
   GROQ_API_KEY=your-groq-api-key
   # Optional: override the default models if Groq retires them
   # GROQ_MODEL=openai/gpt-oss-120b
   # GROQ_VISION_MODEL=qwen/qwen3.8-27b
   ```

3. **Install dependencies** in all three folders:

   ```bash
   cd Backend && npm install
   cd ../frontend && npm install
   cd ../dashboard && npm install
   ```

4. **Start all three apps**, each in its own terminal:

   ```bash
   # Terminal 1 — the API server
   cd Backend
   npm run dev

   # Terminal 2 — the patient website
   cd frontend
   npm run dev

   # Terminal 3 — the admin dashboard
   cd dashboard
   npm run dev
   ```

5. **Open them in your browser:**
   - Patient site: http://localhost:5173
   - Admin dashboard: http://localhost:5174
   - API server: http://localhost:4000 (not meant to be opened directly)

## A note on the admin account

There's no public "sign up as admin" page — admin accounts are only created by
another already-logged-in admin. To get your very first admin account, insert
one directly into your MongoDB database (role: `"Admin"`), or ask whoever set
up the database for you to create one.

## A note on the AI features

The AI Care Guide and Report Summarizer both need a working `GROQ_API_KEY`
in `Backend/config/config.env`. Groq's free tier is generous enough for
normal use — you won't need to pay anything to try these out.

PDF reports are read by extracting their text, so scanned (image-only) PDFs
aren't supported — upload a photo or screenshot of those instead. Report
images must be under 3MB and at least 32×32 pixels.
