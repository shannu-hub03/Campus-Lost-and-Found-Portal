# 🎓 Sai University - Campus Lost and Found Portal

[![Course](https://img.shields.io/badge/Course-Web_Technology_&_Internet_Programming-8b1e2c)](https://saiuniversity.edu.in)
[![Institution](https://img.shields.io/badge/Institution-Sai_University-blue)](https://saiuniversity.edu.in)
[![Stack](https://img.shields.io/badge/Stack-Node.js_|_Express_|_MongoDB_|_Vanilla_JS-brightgreen)](#-technology-stack)
[![Tests](https://img.shields.io/badge/API_Tests-15_Passed_|_0_Failed-success)](#-api-testing--postman-evidence)
[![License](https://img.shields.io/badge/Academic_Year-2026--2027-orange)](#)

> **Individual Project Submission** for **Web Technology and Internet Programming** (B.Tech Computer Science, School of Computing and Data Science, Sai University).  
> **Final Submission Deadline:** 30 November 2026

---

## 📌 Table of Contents
- [Problem Statement & Overview](#-problem-statement--overview)
- [Key Features](#-key-features)
- [Special & Custom Features](#-special--custom-features-exceeding-requirements)
- [Technology Stack](#-technology-stack)
- [Directory Architecture](#-directory-architecture)
- [Quick Start Guide](#-quick-start-guide)
- [Evaluation & Demo Credentials](#-evaluation--demo-credentials)
- [API Testing & Postman Evidence](#-api-testing--postman-evidence)
- [Cloud Deployment Guide](#-cloud-deployment-guide)
- [Project Documentation](#-project-documentation)
- [Academic Integrity & AI Disclosure](#-academic-integrity--ai-disclosure)

---

## 🏛️ Problem Statement & Overview

Students and faculty across Sai University frequently misplace personal belongings—such as laptops, scientific calculators, student RFID identity cards, keys, water bottles, and textbooks. Conversely, well-intentioned campus members who discover lost items lack an institutional, secure channel to find the rightful owner.

The **Sai University Campus Lost and Found Portal** is a responsive, database-driven full-stack web application that centralizes campus-wide item reporting, provides location tagging across all Sai University buildings, facilitates ownership verification, and tracks recovery requests from report to resolution.

---

## ✨ Key Features

1. **Responsive Home Page:** Clean interface styled with Sai University branding (`#8b1e2c` crimson palette), live campus recovery KPI tiles, and recent item cards.
2. **User Authentication & Authorization:** Stateless JSON Web Token (JWT) authentication, salted bcrypt password hashing, and Role-Based Access Control (RBAC) distinguishing Students, Faculty, and Campus Administrators.
3. **Item Reporting with Media:** Multi-part forms allowing users to submit item name, category, campus building, date, contact details, and optional photograph attachments via Multer.
4. **Live Search & Multi-Criteria Filters:** 
   - Debounced keyword search across title, description, and tags.
   - Segmented listing toggle: **All Items**, **Lost Only**, **Found Only**.
   - Campus Building filter dropdown (all 9 university zones).
   - Category filter pills (Electronics, ID Cards, Keys, Books, etc.).
   - Status filters (Open, Claimed, Resolved) and sorting options (Newest, Oldest, Date).
5. **Ownership Claim Verification Workflow:** Claimants must submit confidential proof of ownership (serial numbers, stickers, interior pocket contents). Item reporters and administrators can review, approve, or reject claims.
6. **User Dashboard:** Dedicated tabs to manage personal listings, review incoming claims from peers, toggle resolution status, or track submitted claims.
7. **Admin Dashboard & Management:** Systemic oversight tools allowing campus security to monitor recovery statistics, audit all listings, moderate claims, and manage user roles.

---

## 🚀 Special & Custom Features (Exceeding Requirements)

In accordance with Section 5 of the evaluation guidelines, four distinct enhancements have been engineered:

1. **📊 Interactive Analytics Dashboard & Charts:** Dynamic client-side SVG bar charts displaying category breakdown, campus building distribution, and the university **Recovery Rate (%)**.
2. **💡 Intelligent Smart Match Heuristic Detector:** When a lost or found item is reported, an algorithm automatically cross-references opposite-type listings based on keyword overlap, category, and building proximity, alerting both parties immediately.
3. **🏢 Sai University Campus Building & Zone Filter:** Encodes specific university landmarks (*Aryabhata Central Library, Ramanujan Science Block, Sarojini Dining Hall, Tagore Auditorium, Newton Engineering Labs, Kalam Student Residence, Sports Complex & Gym, Admin & Academic Block, Campus Grounds*).
4. **🔔 Real-Time In-App Notification Center:** Unobtrusive navigation bell counter displaying real-time alerts when someone claims your item, when your claim is approved/rejected, or when a smart match is identified.

---

## 💻 Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Semantic HTML5, CSS3 (Responsive Grid/Flexbox), JavaScript ES6+ (Fetch API, Promises, Async/Await) |
| **Backend** | Node.js (v20+), Express.js (v5.x), REST API Architecture |
| **Database** | MongoDB & Mongoose ODM (with automatic resilient local JSON fallback for zero-crash demo readiness) |
| **Security** | JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`), CORS, Role-Based Access Control |
| **File Uploads** | `multer` multipart/form-data handler with 5MB cap & MIME validation |
| **Testing** | Postman v2.1 Collection & Environment, Node.js automated test runner (`npm test`) |
| **Version Control** | Git & GitHub |

---

## 📂 Directory Architecture

```
WEB TECH PROJECT/
├── config/
│   └── db.js                 # Database connection & connection state exporter
├── controllers/
│   ├── authController.js     # User registration, login, profile management
│   ├── itemController.js     # CRUD, debounced search, filtering, smart matching
│   ├── claimController.js    # Claim submission, ownership review & approval
│   ├── adminController.js    # Metric aggregations, user directory, role updating
│   └── notificationController.js # Alerts, mark-as-read handlers
├── middleware/
│   ├── auth.js               # JWT verification & RBAC authorize('admin')
│   ├── upload.js             # Multer image upload handler & sanitization
│   └── errorHandler.js       # Centralized JSON error middleware
├── models/
│   ├── User.js               # Mongoose User schema & password hashing
│   ├── Item.js               # Mongoose Item schema with campus building enum
│   ├── Claim.js              # Mongoose Claim schema
│   └── Notification.js       # Mongoose Notification schema
├── routes/
│   ├── authRoutes.js         # /api/auth
│   ├── itemRoutes.js         # /api/items
│   ├── claimRoutes.js        # /api/claims
│   ├── adminRoutes.js        # /api/admin
│   └── notificationRoutes.js # /api/notifications
├── services/
│   └── dbService.js          # Resilient dual-mode datastore adapter (Mongo + Local)
├── public/                   # Client-side presentation tier
│   ├── index.html            # Main Single-Page Application interface
│   ├── css/
│   │   └── style.css         # Modern, responsive CSS design system
│   ├── js/
│   │   ├── api.js            # Asynchronous Fetch API client with JWT interceptor
│   │   ├── auth.js           # Authentication state & modal controls
│   │   ├── app.js            # Main UI orchestration, debounced search, filters
│   │   ├── claims.js         # Claim dialogues & proof submission
│   │   ├── dashboard.js      # User & Admin dashboards, SVG charts
│   │   └── notifications.js  # Live notification polling
│   └── uploads/              # Uploaded item photographs
│       └── .gitkeep
├── data/
│   ├── seedData.js           # 14 realistic sample items across campus
│   ├── localStore.js         # File-based persistence engine
│   └── local_db.json         # Persistent JSON datastore
├── test/
│   └── runTests.js           # 15-case automated integration test suite
├── postman/
│   ├── Campus_Lost_and_Found_API.postman_collection.json
│   └── Campus_Lost_and_Found.postman_environment.json
├── docs/
│   ├── PROJECT_REPORT_SAI_UNIVERSITY.md # Comprehensive official project report
│   ├── POSTMAN_TESTING_EVIDENCE.md      # Detailed 15-case test execution evidence
│   └── VIVA_PREPARATION_GUIDE.md        # Viva preparation & code modification drills
├── .env.example              # Sample environment configuration
├── .gitignore                # Git ignore rules
├── server.js                 # Express server entry point
├── seed.js                   # Database seeder script
├── package.json              # Project dependencies & scripts
└── README.md                 # Project documentation
```

---

## ⚡ Quick Start Guide

### 1. Prerequisites
Ensure you have **Node.js (v18 or higher)** installed on your machine.
```bash
node -v
npm -v
```

### 2. Installation
Clone the repository and install all required dependencies:
```bash
git clone https://github.com/shannu-hub03/Campus-Lost-and-Found-Portal.git
cd Campus-Lost-and-Found-Portal
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory (or use default `.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/campus_lost_and_found
JWT_SECRET=sai_university_super_secret_jwt_key_2026
JWT_EXPIRES_IN=7d
```
*(Note: If you have MongoDB installed or a MongoDB Atlas URI, specify it in `MONGODB_URI`. If not, our resilient data service automatically enables the local persistent datastore so the app runs immediately without crashes!)*

### 4. Seed Database with 14 Realistic Records
Populate the database with sample Sai University users, items, claims, and alerts:
```bash
npm run seed
```

### 5. Launch the Application
Start the server in development or production mode:
```bash
# Production mode
npm start

# Or Development mode (with auto-reload)
npm run dev
```

Open your browser and navigate to:
```
http://localhost:5000
```

---

## 🔑 Evaluation & Demo Credentials

For quick evaluation during the demonstration and viva, one-click autofill buttons are built directly into the login modal:

| Role | Email Address | Password | Name |
|---|---|---|---|
| **Campus Admin** | `admin@saiuniversity.edu.in` | `Password@123` | Sai University Security Office |
| **Student** | `aarav.sharma@saiuniversity.edu.in` | `Password@123` | Aarav Sharma (2024CS019) |
| **Student** | `priya.patel@saiuniversity.edu.in` | `Password@123` | Priya Patel (2024CS045) |
| **Student** | `rohit.kumar@saiuniversity.edu.in` | `Password@123` | Rohit Kumar (2024CS082) |

---

## 🧪 API Testing & Postman Evidence

The project includes **15 automated test cases** (exceeding the 8 required cases) covering:
- System Health (`GET /api/health`)
- User Registration & Validation (`POST /api/auth/register`)
- Successful & Failed Logins (`POST /api/auth/login`)
- Missing Field Validation (HTTP 400)
- Multi-Filter Item Retrieval (`GET /api/items`)
- Protected Item Reporting with Auth Tokens (`POST /api/items`)
- Single Item Retrieval by ID (`GET /api/items/:id`)
- Ownership Claim Submission (`POST /api/claims`)
- Claim Approval & Automatic Cascade to `resolved` (`PUT /api/claims/:id/status`)
- Admin Analytics Statistics (`GET /api/admin/stats`)
- Role-Based Access Control Block (HTTP 403 Forbidden for Students)
- Smart Match Heuristic Recommender (`GET /api/items/:id/matches`)

### Run Automated Tests in Terminal:
```bash
npm test
```
All 15 tests execute and display green checkmarks!

### Import into Postman:
1. Open Postman.
2. Click **Import** and select:
   - `postman/Campus_Lost_and_Found_API.postman_collection.json`
   - `postman/Campus_Lost_and_Found.postman_environment.json`
3. Select the **Campus Lost and Found - Local Environment** and click **Run Collection**.

Full test payloads, responses, and evidence tables are documented in [docs/POSTMAN_TESTING_EVIDENCE.md](file:///c:/Users/kotha/OneDrive/Desktop/WEB TECH PROJECT/docs/POSTMAN_TESTING_EVIDENCE.md).

---

## ☁️ Cloud Deployment Guide

The application is cloud-ready for one-click deployment on platforms such as **Render**, **Railway**, or **Vercel**:

1. Push your repository to GitHub:
   ```bash
   git add .
   git commit -m "feat: complete campus lost and found portal"
   git push origin main
   ```
2. Link your GitHub repository in the **Render** or **Railway** dashboard.
3. Configure the build parameters:
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add environment variables (`NODE_ENV=production`, `PORT=5000`, `JWT_SECRET=...`, `MONGODB_URI=...`).
5. Deploy and access your live public URL!

---

## 📚 Project Documentation

Comprehensive documentation has been prepared strictly adhering to the Sai University prescribed format:
- **Project Report:** [`docs/PROJECT_REPORT_SAI_UNIVERSITY.md`](file:///c:/Users/kotha/OneDrive/Desktop/WEB TECH PROJECT/docs/PROJECT_REPORT_SAI_UNIVERSITY.md) (Complete academic report with problem statement, system architecture, UML diagrams, DFDs, ER model, implementation analysis, and conclusion).
- **Postman Testing Evidence:** [`docs/POSTMAN_TESTING_EVIDENCE.md`](file:///c:/Users/kotha/OneDrive/Desktop/WEB TECH PROJECT/docs/POSTMAN_TESTING_EVIDENCE.md) (15-case test matrix with JSON payloads, status codes, and assertion scripts).
- **Viva Preparation Guide:** [`docs/VIVA_PREPARATION_GUIDE.md`](file:///c:/Users/kotha/OneDrive/Desktop/WEB TECH PROJECT/docs/VIVA_PREPARATION_GUIDE.md) (Elevator pitch, live demo script, 20 anticipated examiner questions with answers, and live code modification drills).

---

## 🛡️ Academic Integrity & AI Disclosure

This project was engineered individually as an alternate assessment for Test 2 in Web Technology and Internet Programming (Academic Year 2026–2027) at Sai University.

In accordance with Section 6 and Section 7 of the official assessment guidelines, AI assistance was utilized as a consultative tool for drafting test assertion templates and formatting report outlines. All system architecture, controller logic, route design, database schema, user interface interactions, and verification tests were designed, verified, and understood by the student.

---

*Sai University • School of Computing and Data Science • November 2026*
