# SmartCare AI — Project Workflow

A quick visual guide to how the system actually works, end to end.

## 0. Complete Workflow (All-in-One)

Everything in the project, in a single diagram — start here for the big
picture, then see the sections below for each part in detail.

```mermaid
flowchart TD
    Start([User Visits SmartCare AI]) --> RoleCheck{Patient or Admin?}

    %% Patient side
    RoleCheck -->|Patient| PAuth{Logged In?}
    PAuth -- No --> PLogin[Register / Login]
    PLogin --> PHome[Patient Home Page]
    PAuth -- Yes --> PHome

    PHome --> Book[Book Appointment]
    Book --> BookDetails[Pick Department, Doctor, Date & Time Slot]
    BookDetails --> Pending["Appointment Saved (Pending)"]

    PHome --> CareGuide[AI Care Guide]
    CareGuide --> Symptoms[Describe Symptoms]
    Symptoms --> GeminiRec[Gemini Suggests Department + Doctor]
    GeminiRec -.-> Book

    PHome --> ReportSum[AI Report Summarizer]
    ReportSum --> Upload[Upload Report File]
    Upload --> GeminiSum[Gemini Summarizes + Flags Values]
    GeminiSum --> ReportHistory[Saved to Report History]

    PHome --> PDash[Patient Dashboard]
    PDash --> Pending
    PDash --> ReportHistory

    %% Admin side
    RoleCheck -->|Admin| ALogin[Admin Login]
    ALogin --> ADash[Admin Dashboard]
    ADash --> AddDoc[Add New Doctor]
    ADash --> ReviewAppt[Review Appointments]
    ReviewAppt --> Accepted[Mark Accepted]
    ReviewAppt --> Rejected[Mark Rejected]
    ReviewAppt --> Visited[Mark Visited]
    ADash --> Messages[View Contact Messages]

    %% Shared backend
    Pending --> Backend[(Backend + MongoDB)]
    Accepted --> Backend
    Rejected --> Backend
    Visited --> Backend
    AddDoc --> Backend
    ReportHistory --> Backend
    GeminiRec --> Backend
    GeminiSum --> Backend
```

## 1. System Architecture

Three separate apps share one backend and one database.

```mermaid
flowchart LR
    Patient([Patient]) -->|browser| FE["Patient App\nfrontend :5173"]
    Admin([Admin]) -->|browser| DASH["Admin App\ndashboard :5174"]

    FE -->|REST API calls| BE["Backend API\nExpress :4000"]
    DASH -->|REST API calls| BE

    BE --> DB[(MongoDB)]
    BE --> AI["Google Gemini\n(AI Care Guide + Report Summarizer)"]
    BE --> CLOUD["Cloudinary\n(doctor photos)"]
```

## 2. Patient Journey

```mermaid
flowchart TD
    A[Visit Website] --> B{Logged In?}
    B -- No --> C[Register / Login]
    C --> D[Home Page]
    B -- Yes --> D

    D --> E[Book Appointment]
    E --> F[Pick Department, Doctor, Date & Time Slot]
    F --> G["Appointment Saved\n(Status: Pending)"]

    D --> H[AI Care Guide]
    H --> I[Describe Symptoms in Own Words]
    I --> J[Gemini Suggests Department + Doctor]
    J -.->|Book from suggestion| E

    D --> K[AI Report Summarizer]
    K --> L[Upload Lab Report / Prescription]
    L --> M[Gemini Summarizes + Flags Abnormal Values]
    M --> N[Saved to Report History]

    D --> O[Patient Dashboard]
    O --> G
    O --> N
```

**In plain words:**
1. A patient registers or logs in.
2. They can book an appointment directly, or first ask the **AI Care Guide** what department/doctor fits their symptoms.
3. Every appointment starts as **Pending** until an admin reviews it.
4. They can upload any medical report to the **AI Report Summarizer** to get it explained in plain language, and it's saved for later.
5. The **Dashboard** is where they track both appointment status and past report summaries.

## 3. Admin Journey

```mermaid
flowchart TD
    A[Admin Login] --> B[Admin Dashboard]

    B --> C[Add New Doctor]
    C --> D[Doctor Added: Department, Experience, Photo]

    B --> E[View All Appointments]
    E --> F{Review Appointment}
    F -->|Accept| G[Status: Accepted]
    F -->|Reject| H[Status: Rejected]
    E --> I[Mark Patient as Visited]

    B --> J[View Contact Messages]
```

**In plain words:**
1. Admins log in through a separate, protected dashboard.
2. They register new doctors — each gets a department, years of experience, and a photo.
3. Every booked appointment shows up here for the admin to **Accept**, **Reject**, or mark as **Visited**.
4. Messages sent through the public "Contact Us" form land here too.

## 4. How the AI Features Actually Work

```mermaid
flowchart LR
    U([Patient]) --> Q[Submits symptoms or uploads a report]
    Q --> BE[Backend]
    BE --> DOC[(Real doctor list\nfrom MongoDB)]
    BE --> GEM[Gemini AI]
    DOC --> GEM
    GEM -->|Structured JSON response| BE
    BE -->|Recommendation or Summary| U
    BE -->|Saves result| DB[(MongoDB)]
```

Both AI features follow the same pattern: the backend hands Gemini the
patient's input **plus real data already in the database** (the actual doctor
list), so the AI can only recommend doctors and departments that genuinely
exist — it never makes anything up.
