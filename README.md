# PROBLEM BANK

> **Real-World Problems × Student Innovators**  
> An intelligent, full-stack collaboration platform connecting organizations with student innovators to solve high-impact challenges.

---

## Project Overview

### Problem Statement
Traditional university projects and hackathons often tackle artificial or isolated exercises, while mission-driven organizations, municipalities, and tech enterprises struggle to source fresh, multidisciplinary talent for real-world research and development. Furthermore, students lack visibility into the exact technical proficiencies demanded by industry problems.

### Solution
**Problem Bank** is a modern SaaS platform where:
1. **Organizations** publish authentic business, societal, and technological challenges with precise skill requirements, team capacity constraints, and expected outcomes.
2. **Student Innovators** maintain verified skill profiles, discover relevant challenges, and receive transparent AI matching scores explaining skill alignment and learning gaps.
3. **Teams** form collaboratively with member roles, task management, and sprint kanban workspaces.
4. **Administrators** monitor platform telemetry, user credentials, and moderate posted challenges.

---

## Architectural Workflow

### 1. Full-Stack Layer Architecture
```mermaid
graph TD
    Client["Browser / React 19 + Vite"] -->|HTTP / Axios with JWT| Gateway["FastAPI Web Server"]
    Gateway --> Auth["Authentication & Role RBAC Dependencies"]
    Auth --> Routers["API Routers (Problems, Applications, Teams, Analytics, Admin)"]
    Routers --> Services["Domain Services (MatchingEngine, NotificationService)"]
    Services --> ORM["SQLAlchemy 2.0 ORM"]
    ORM --> DB[("PostgreSQL / SQLite Database")]
```

### 2. AI Matching & Skill-Gap Recommendation Pipeline
```mermaid
graph LR
    P["Problem Requirements<br/>(Skills, Difficulty, Domain)"] --> Engine["AI Matching Engine<br/>(Deterministic RuleBasedMatcher + AI Provider)"]
    S["Student Profile<br/>(Skills, Proficiency, Experience, Domain)"] --> Engine
    Engine --> Score["Match Score (0-100%)"]
    Engine --> Overlap["Matched Skills & Rationale"]
    Engine --> Gap["Skill-Gap Recommendations & Unlocked Problems"]
```

---

## Core Features Implemented

### Phase 1: Foundation & Authentication
- Secure authentication system using salted `bcrypt` password hashing and signed JWT bearer tokens.
- Role-Based Access Control (`student`, `organization`, `mentor`, `admin`).
- Database models with Alembic versioning (`0001_initial_users`).
- Protected frontend routes and JWT state persistence via Axios interceptors.

### Phase 2: Problem Bank, Teams & AI Matching
- **Problem Bank**: Full CRUD for organizations; search, multi-faceted filtering (`category`, `domain`, `difficulty`, `skill`), and sorting.
- **Student Profile**: Academic details, portfolio links, and proficiency-tiered skill inventory (`Beginner`, `Intermediate`, `Advanced`, `Expert`) with years of experience.
- **Bookmarks**: 1-click problem saving with duplicate prevention.
- **Application System**: Student application submissions, duplicate prevention, student withdrawal, and organization applicant review (accept/reject).
- **Team Formation & Workspace**: Collaborative team formation, capacity enforcement, and Kanban task board (`TODO`, `IN_PROGRESS`, `COMPLETED`) with priority tags.
- **AI Matching Engine**: Zero-dependency deterministic `RuleBasedMatcher` with optional Gemini API integration, calculating multi-factor 0–100% scores and explanations.

### Phase 3: Dashboards, Analytics & Notifications (Final Polish)
- **Role-Aware Dashboards (`/dashboard`)**:
  - **Student Workspace**: Profile completeness gauge, skill metrics, application progress, active teams, AI recommendation feed, and quick actions.
  - **Organization Workspace**: Problem statement performance, application review counters, average candidate match metrics, and applicant trend insights.
- **Analytics Portals**:
  - **Student Analytics (`/student/analytics`)**: Proficiency curves, application success rate, top matched domains, and actionable skill gaps with unlocked challenge counters.
  - **Organization Analytics (`/organization/analytics`)**: Application conversion funnel, candidate match distribution, and challenge breakdown.
- **Admin Moderation (`/admin`)**:
  - Platform-wide statistics (total users, students, orgs, mentors, problems, applications, teams).
  - User management with search, role filters, and one-click account activation/deactivation.
  - Problem statement moderation and review.
- **In-App Notification System**:
  - Real-time notification dropdown in Navbar with unread counter badge.
  - Automatic event dispatching when students apply, organizations accept/reject, or members join teams.
  - Mark single or all notifications as read.
- **Search & Filter UX**:
  - Active filter chips with individual removal pills and "Clear All" action.
  - Smooth skeleton loaders and responsive empty states.

---

## Technology Stack

| Layer | Technology | Details |
|---|---|---|
| **Frontend Framework** | React 19 + Vite | Fast HMR, optimized production builds |
| **Styling** | Tailwind CSS v4 | Dark mode, glassmorphism, responsive utilities |
| **Routing** | React Router v7 | Protected routes, role-based redirects |
| **Icons** | Lucide React | Modern, lightweight SVG iconography |
| **Backend API** | FastAPI | High-performance Python async REST API |
| **Database ORM** | SQLAlchemy 2.0 | Explicit relational queries and relationship cascades |
| **Migrations** | Alembic | Version-controlled DDL migrations |
| **Database** | PostgreSQL / SQLite | SQLite zero-config dev/test; PostgreSQL production ready |
| **Security** | Bcrypt & PyJWT | Robust password salting and HS256 JWT tokens |
| **Testing** | Pytest & HTTPX | 27 automated unit and integration tests |

---

## Repository Structure

```
c:/Users/Muthuvel/MOP/
├── backend/
│   ├── alembic/
│   │   └── versions/
│   │       ├── 0001_initial_users.py
│   │       ├── 0002_phase2_core_features.py
│   │       └── 0003_phase3_notifications.py
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── deps.py
│   │   │   └── security.py
│   │   ├── db/
│   │   │   ├── base.py
│   │   │   ├── seed.py
│   │   │   └── session.py
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── student_profile.py
│   │   │   ├── skill.py
│   │   │   ├── student_skill.py
│   │   │   ├── problem.py
│   │   │   ├── problem_skill.py
│   │   │   ├── bookmark.py
│   │   │   ├── application.py
│   │   │   ├── team.py
│   │   │   ├── team_member.py
│   │   │   ├── team_task.py
│   │   │   └── notification.py
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   ├── health.py
│   │   │   ├── students.py
│   │   │   ├── problems.py
│   │   │   ├── applications.py
│   │   │   ├── teams.py
│   │   │   ├── recommendations.py
│   │   │   ├── notifications.py
│   │   │   ├── analytics.py
│   │   │   └── admin.py
│   │   ├── schemas/
│   │   └── services/
│   │       ├── matching_service.py
│   │       └── notification_service.py
│   ├── tests/
│   │   ├── conftest.py
│   │   ├── test_auth.py
│   │   ├── test_phase2.py
│   │   └── test_phase3.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── NotificationDropdown.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Problems.jsx
│   │   │   ├── ProblemDetail.jsx
│   │   │   ├── ProblemCreate.jsx
│   │   │   ├── ProblemEdit.jsx
│   │   │   ├── MyApplications.jsx
│   │   │   ├── Bookmarks.jsx
│   │   │   ├── Teams.jsx
│   │   │   ├── TeamWorkspace.jsx
│   │   │   ├── Recommendations.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── StudentAnalytics.jsx
│   │   │   ├── OrganizationAnalytics.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
├── README.md
└── .gitignore
```

---

## Demo Accounts (Password for all: `DemoPassword123`)

| Role | Email | Highlights & Recommended Flow |
|---|---|---|
| **Student** | `alex.student@demo.edu` | Skills: Python, SQL, React, FastAPI. View 92% AI match on Healthcare challenge, test bookmarks, task board, and notifications. |
| **Student** | `sarah.student@demo.edu` | Skills: Cybersecurity, Cloud, Python. View Cyber Threat Detection matches and team tasks. |
| **Organization** | `healthtech@demo.org` | HealthTech Labs owner. Review applicants, accept candidates, view candidate matching, and inspect analytics. |
| **Organization** | `cybersafe@demo.org` | CyberSafe Systems owner. Review cybersecurity applications. |
| **Administrator** | `admin@demo.gov` | Platform Admin. Access `/admin` to inspect all platform telemetry and activate/deactivate accounts. |

---

## Quickstart Setup & Run

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ & npm 9+

### 2. Backend Setup
```powershell
cd backend

# Create and activate virtual environment
python -m venv .venv
.\.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run database migrations to latest head
.\.venv\Scripts\alembic.exe upgrade head

# Seed demo dataset (Organizations, Problems, Skills, Students, Applications, Teams, Notifications)
.\.venv\Scripts\python.exe app\db\seed.py

# Launch development server
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```
- API Base: `http://127.0.0.1:8000`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup
```powershell
cd frontend

# Install dependencies
npm install

# Run Vite development server
npm run dev
```
- Web Application: `http://localhost:5173`

---

## Automated Verification & Tests

### Backend Test Suite (Pytest)
Run all 27 automated tests covering Authentication, Problems, Applications, Teams, AI Matching, Analytics, Admin Moderation, and Notifications:
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```
**Test Result: 27 passed (100%)**

### Frontend Production Build
Validate production compilation:
```powershell
cd frontend
npm run build
```
**Build Result: Built cleanly in ~500ms with zero errors.**

---

## End-to-End Demo Walkthrough

### Flow 1: Student Innovator Experience
1. Navigate to `http://localhost:5173/login` and log in with `alex.student@demo.edu` / `DemoPassword123`.
2. Inspect the **Student Dashboard**: review profile completeness (85%), verified skills count, active applications, and AI insights.
3. Click the **Notification Bell** in the top navbar to inspect unread application acceptance and AI match alerts; click "Mark all read".
4. Navigate to **AI Match** (`/recommendations`): view problem matches ordered by match %, inspect matched skills vs missing skills, and read the transparent scoring explanation.
5. Navigate to **Analytics** (`/student/analytics`): explore skill proficiency curves, application success rate, and the **Skill-Gap Analysis** showing which challenges are unlocked by learning missing skills.
6. Open **Teams** (`/teams`) -> "Alpha Health AI": view team members and interact with the **Kanban Task Board** (`TODO`, `IN_PROGRESS`, `COMPLETED`).

### Flow 2: Organization Partner Experience
1. Log in with `healthtech@demo.org` / `DemoPassword123`.
2. Review the **Organization Dashboard**: inspect open problems, applicant counters, and applicant skill intelligence.
3. Click **Post Problem** (`/problems/create`) to create a new real-world challenge with skill tags and required proficiency levels.
4. Click **Review Applicants** (`/my-applications`): review pending submissions and accept or reject candidates.
5. Click **Analytics** (`/organization/analytics`): analyze challenge engagement telemetry and candidate match scores.

### Flow 3: Platform Administrator Experience
1. Log in with `admin@demo.gov` / `DemoPassword123`.
2. Open **Admin Moderation** (`/admin`):
   - Review platform-wide statistics (users, problems, applications, active teams).
   - Filter users by role (`student`, `organization`, `mentor`, `admin`) or search by name.
   - Toggle account activation status (Deactivate / Activate).
   - Switch to the "Problem Statements" tab to moderate published challenges.



# 🚀 Problem Bank
### AI-Powered Student–Problem Matching Platform

An intelligent platform that connects students with real-world problems and innovation challenges using AI-assisted skill matching.

## 🎯 Project Overview

Problem Bank helps students discover opportunities based on their skills, proficiency, and experience.

The platform evaluates student profiles against problem requirements and generates match scores with explainable recommendations.

## ✨ Key Features

- 🔍 Problem discovery and search
- 🤖 AI-assisted student–problem matching
- 📊 Skill-gap analysis
- 📌 Bookmarking and applications
- 👥 Team formation and collaboration
- 📋 Task management
- 🔐 Secure authentication and role-based access
- 📈 Dashboards and analytics

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend |
| Vite | Development tooling |
| Tailwind CSS | Styling |
| Python | Backend programming |
| FastAPI | REST API |
| PostgreSQL | Database |
| SQLAlchemy | ORM |
| JWT | Authentication |
| Alembic | Database migrations |

## 🏗️ Architecture

Frontend → FastAPI Backend → PostgreSQL Database

## 🧪 Testing

Includes 27 automated tests, all passing in the reported project test run.

## 🎯 Objective

To bridge the gap between student capabilities and real-world innovation opportunities through intelligent technology.

## 👩‍💻 Developer

**Roshini S**

B.Tech Information Technology

Aspiring Software Engineer

---

⭐ If you find this project interesting, feel free to explore the repository!



## ✨ Key Features

- AI-assisted student–problem matching
- Student skill analysis
- Problem discovery and search
- Bookmarking and applications
- Team formation and collaboration
- Task management
- Role-based dashboards
- Application tracking

## 🧪 Testing

The project includes 27 automated tests, all passing in the reported test run.

---

## 👩‍💻 Developer

**Roshini S**

B.Tech Information Technology

Aspiring Software Engineer

---

⭐ Thank you for visiting Problem Bank!
