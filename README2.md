# AI Symptom Checker — Feature Plan

> Companion document to the main `README.md`. This one tracks the design and
> rollout plan for the AI-powered symptom checker / doctor recommendation
> feature for the patient-facing app.

## 1. Overview

- **What it does**: A patient describes their symptoms in plain language.
  The assistant suggests the most relevant hospital department, recommends
  2-3 real doctors from that department (using the app's actual doctor
  data), and explains likely causes/symptoms in simple terms.
- **What it is not**: Not a diagnosis tool. Every response carries a
  disclaimer directing the patient to confirm with the recommended doctor.

## 2. Motivation

- Patients booking an appointment today must already know which department
  they need (see the department dropdown on the Appointment page). Many
  patients don't know this in advance.
- This feature closes that gap: describe symptoms in your own words, get
  pointed to the right department and doctor.

## 3. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| AI Provider | Groq API (`console.groq.com`) | Free tier, fast responses, sufficient quality for this task |
| Backend | Existing Express/Node backend | New route added to existing app |
| Frontend | Existing React (patient-facing) app | New page/component added to existing app |

## 4. Architecture / Data Flow

1. Patient types a symptom description into a new "Symptom Checker" page.
2. Frontend sends the description to a new backend route:
   `POST /api/v1/symptom-checker/ask` (patient-authenticated).
3. Backend fetches the current doctor list (department, name, years of
   experience) from the database — the same data source the Appointment
   page already uses.
4. Backend sends the patient's description + doctor list to the Groq API
   with instructions to:
   - Identify the most likely department from the app's existing
     department list only.
   - Recommend 2-3 real doctors from that department (never invent
     doctors).
   - Explain likely causes and common symptoms in plain language.
   - Always include a "this is not a diagnosis" disclaimer.
5. Backend returns a structured response (department, recommended doctor
   IDs, explanation text, disclaimer) to the frontend.
6. Frontend renders: a department badge, doctor cards (photo, name,
   experience — reusing existing components), the explanation, and a
   "Book Appointment" button that pre-fills the department/doctor.

## 5. New Backend Pieces

- [x] Route: `Backend/router/symptomCheckerRouter.js`
- [x] Controller: `Backend/controller/symptomCheckerController.js`
- [x] Groq API key stored in `Backend/config/config.env`
      (`GROQ_API_KEY`)
- [x] Fallback behavior if the AI call fails (ask patient to pick a
      department manually)
- Uses Groq's `openai/gpt-oss-120b` (override with `GROQ_MODEL`) with
  `response_format: { type: "json_object" }` (JSON mode) plus the exact JSON
  shape spelled out in the system prompt. The response is still parsed
  defensively, and any department/doctor not in the real data is dropped.
- Shared Groq client lives in `Backend/utils/groqClient.js`.

## 6. New Frontend Pieces

- [x] Page: `frontend/src/Pages/SymptomChecker.jsx`
- [x] Nav link (patient-facing, shown when logged in)
- [x] Result card components (department, doctor cards, experience,
      explanation, disclaimer)
- Route: `/symptom-checker`

## 7. Cost

- Groq free tier is expected to cover all student-project usage
  (development, testing, and demo day) at **₹0**.
- If usage ever exceeds the free tier's rate limits, cost is pay-per-use
  (a few paisa per request) — not a concern at this project's scale.

## 8. Safety / Disclaimer Text (fixed, always shown)

> "This tool provides a general suggestion based on the symptoms you
> described. It is not a medical diagnosis. Please consult the
> recommended doctor to confirm your condition."

## 9. Status

- [x] Feature discussed and scoped
- [x] Groq API key obtained
- [x] Backend route implemented
- [x] Frontend page implemented
- [x] End-to-end tested (real DB doctors + real AI call, verified
      department/doctor matching against actual data)
