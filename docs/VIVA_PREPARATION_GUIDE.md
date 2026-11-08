# Sai University - Campus Lost & Found Portal
## Individual Project Viva & Demonstration Preparation Guide

**Course:** Web Technology and Internet Programming  
**Evaluation:** Individual Project Demonstration & Viva Voce (20 Marks)  
**Instructor Expectation:** *"Each student must develop their own application and be prepared for an individual demonstration and viva. An individual demonstration and viva may include explaining code or making a small modification."*

---

## 1. The 60-Second Elevator Pitch
> *"Good morning / afternoon Professor. My project is the **Campus Lost and Found Portal**, developed specifically for the Sai University community. 
> 
> The core problem it solves is that student belongings lost across campus—in the Aryabhata Library, Ramanujan Science Block, or Dining Hall—are often lost permanently due to fragmented communication and lack of ownership verification.
> 
> I built a responsive full-stack application using semantic HTML5, modern CSS3, and modular ES6+ JavaScript on the frontend, with a Node.js and Express RESTful backend and MongoDB for persistence.
> 
> Key features include:
> 1. Role-based JWT authentication for Students and Campus Administrators.
> 2. Live multi-criteria filtering by Sai University campus buildings and item categories.
> 3. A formal ownership verification workflow where claimants submit non-public proof before items are approved and resolved.
> 4. An intelligent smart match heuristic algorithm that automatically alerts students when opposite-type items match in category, location, and keywords.
> 5. An interactive administrative analytics dashboard with real-time distribution charts.
> 
> All 15 API test cases in my Postman collection pass with 100% success rate."*

---

## 2. Step-by-Step Live Demonstration Script

Follow this sequence during your demonstration to showcase every feature smoothly:

### Step 1: Open the Application & Explain the Architecture (1 min)
1. Open `http://localhost:5000` in the browser.
2. Point out:
   - Sai University brand banner & color scheme (`#8b1e2c` crimson).
   - Live KPI Stat Tiles in the hero section (Total Listings: 14+, Active Lost, Active Found, Recovery Rate).
   - The Clean, framework-free vanilla JavaScript architecture (open DevTools Console & Network tab to prove zero bloat).

### Step 2: Demonstrate Search, Multi-Filters & Campus Buildings (1.5 min)
1. Type `"MacBook"` in the search bar &rarr; show instant debounced search.
2. Click the **"Found Only"** pill &rarr; observe immediate reactive filtering.
3. Select **"Campus Building: Aryabhata Central Library"** &rarr; show localized results.
4. Click category pills (e.g. **"Electronics"**, **"Keys"**) &rarr; demonstrate multi-dimensional filtering.
5. Click **"Reset"** to restore all listings.

### Step 3: Demonstrate Detail View & Smart Match Feature (1.5 min)
1. Click **"View Details"** on any item card (e.g. *Apple MacBook Air M2*).
2. Show the pop-up modal with full description, reporting student, and location coordinates.
3. Click the **"✨ Check Smart Matches"** button:
   - Explain how the heuristic calculates a match score based on keyword overlap and campus building proximity.

### Step 4: Demonstrate Authentication & Role Switcher (1 min)
1. Click **"Sign In"** in the top navigation.
2. Click the quick-fill button **"Student (Aarav)"** &rarr; Click **"Sign In"**.
   - Show toast notification: *"Welcome back, Aarav Sharma!"*
   - Show top right menu pill now displaying the student's name and role badge (`student`).

### Step 5: Report a New Item with File Upload (1.5 min)
1. Click **"📢 Report Lost Item"**.
2. Fill in:
   - Type: Lost
   - Title: *Boat Wireless Earbuds (Black)*
   - Category: *Electronics*
   - Building: *Tagore Auditorium*
   - Date: Select today's date
   - Description: *Left on stage chair in a black silicone case with initials AS.*
3. (Optional) Attach a photo &rarr; show live image preview.
4. Click **"Submit Report"** &rarr; show the new item immediately appearing on the grid and hero stats incrementing.

### Step 6: Submit & Verify an Ownership Claim (2 min)
1. Log out, then click **"Sign In"** &rarr; Click **"Admin (Security)"** &rarr; Click **"Sign In"**.
2. Open another student's item (e.g. *Sony WH-1000XM5 Headphones*).
3. Click **"✋ Claim This Item"**.
4. Enter proof: *"Serial number ending in 9042 and blue zipper tab on the carry case."*
5. Click **"Submit Ownership Claim"**.
6. Open **"My Dashboard"** &rarr; **"My Reported Items"** &rarr; click **"Claims (1)"**.
7. Review the proof submitted and click **"Approve & Mark Handed Over"**.
8. Notice:
   - Claim status becomes `APPROVED`.
   - The item status automatically updates to `RESOLVED`.
   - An in-app celebration notification is generated for the claimant!

### Step 7: Demonstrate Admin Analytics & Charts (1 min)
1. In the top navigation, click **"Admin Analytics"** (only visible to admins).
2. Point out:
   - System KPIs: Total items, recovery rate, pending claims.
   - Interactive SVG Bar Charts for Categories and Campus Buildings.
   - Moderation tables to manage all listings and promote users.

### Step 8: Show Postman / Automated Test Suite (1 min)
1. Open terminal and run:
   ```bash
   npm test
   ```
2. Show all 15 automated test cases passing in green in under 1 second!

---

## 3. 20 Anticipated Viva Questions & Model Answers

### Q1: Why did you choose Node.js and Express for the backend?
**Answer:** Node.js uses an asynchronous, single-threaded, event-driven event loop architecture. This makes it non-blocking and ideal for I/O-intensive RESTful APIs where multiple students simultaneously report items and query listings. Express.js provides a minimalist, unopinionated framework with powerful middleware chaining (for CORS, JWT verification, error handling, and file parsing).

### Q2: How does your authentication mechanism work?
**Answer:** We implement stateless authentication using JSON Web Tokens (JWT). When a user logs in with valid credentials, the server generates a token signed with HMAC-SHA256 containing the user ID and expiration period. The client stores this in `localStorage` and includes it in the HTTP `Authorization: Bearer <token>` header for subsequent requests. The server's `protect` middleware verifies the cryptographic signature before executing protected route controllers.

### Q3: Why is storing plain-text passwords dangerous, and how did you prevent it?
**Answer:** Plain-text passwords expose users to catastrophic credential stuffing and data leaks if the database is breached. In our project, we use `bcryptjs` with 10 salt rounds inside a Mongoose pre-save hook. Bcrypt applies a salted, adaptive cryptographic hashing function ($2^{10}$ key-derivation iterations), making brute-force and rainbow table attacks computationally infeasible.

### Q4: Explain the difference between Authentication and Authorization in your portal.
**Answer:** 
- **Authentication (`protect` middleware):** Identifies *who* the user is by verifying their credentials and JWT token.
- **Authorization (`authorize('admin')` middleware):** Determines *what* permissions the authenticated user possesses. For example, any authenticated student can report an item or submit a claim, but only users with the `admin` role can access `/api/admin/stats` or alter user roles.

### Q5: How do you handle file uploads in Express?
**Answer:** Standard Express body-parsers only handle JSON and URL-encoded data. We utilize `multer`, a middleware for handling `multipart/form-data`. We configure disk storage in `public/uploads/`, sanitize original file extensions, attach unique timestamps, and apply strict filters allowing only JPEG, PNG, WEBP, and GIF under 5MB.

### Q6: What HTTP status codes do you return, and what do they signify?
**Answer:**
- `200 OK`: Successful read or update (`GET /api/items`, `PUT /api/claims/:id/status`).
- `201 Created`: Successful resource creation (`POST /api/items`, `POST /api/auth/register`).
- `400 Bad Request`: Client-side validation failure (e.g. missing required title or email).
- `401 Unauthorized`: Missing or invalid authentication token.
- `403 Forbidden`: Authenticated user lacks sufficient permissions (e.g. student accessing admin routes).
- `404 Not Found`: Target resource does not exist.
- `500 Internal Server Error`: Unexpected runtime exception, intercepted by our centralized error middleware.

### Q7: How does your search and filtering avoid blocking the UI?
**Answer:** On the frontend, we attach a **debounce timer** (300ms) to the search input. As the user types, the timer resets, sending a single asynchronous `GET /api/items?keyword=...` request once typing pauses. On the backend, we index MongoDB text fields across `title`, `description`, `specificArea`, and `tags`, enabling high-speed indexed text matching.

### Q8: What happens when an ownership claim is approved?
**Answer:** Approving a claim triggers a state cascade:
1. The chosen claim status transitions to `approved`.
2. The associated item's status automatically transitions from `claimed` to `resolved`.
3. All other competing `pending` claims for that item are automatically updated to `rejected` with an informative note.
4. An in-app notification is dispatched to the winning claimant with instructions to coordinate physical pickup.

### Q9: How does the Smart Match Heuristic Detector work?
**Answer:** When an item is posted, the engine queries the database for active items of the opposite type (`lost` vs `found`) in the same category. It evaluates a scoring formula:
$3 \times (\text{Keyword Overlap}) + 1 \times (\text{Description Overlap}) + 4 \times (\text{Building Match})$. If a score exceeds the threshold, both users receive proactive match notifications.

### Q10: How do you prevent cross-site scripting (XSS) in your vanilla JS frontend?
**Answer:** Whenever dynamic database content (such as item titles, user notes, or descriptions) is injected into the DOM, we pass it through an `escapeHtml()` utility function that converts characters like `<`, `>`, `&`, `"`, and `'` into HTML safe entities, preventing arbitrary script injection.

### Q11: Explain your centralized error handling middleware.
**Answer:** In `server.js`, we mount `app.use(errorHandler)` as the final middleware. It intercepts all errors forwarded via `next(err)`. It specifically identifies Mongoose `CastError` (invalid ObjectId), `ValidationError` (schema constraint breach), code 11000 (duplicate email), and `MulterError` (file size exceeded), converting them into uniform `{ success: false, message: ... }` JSON responses.

### Q12: Why did you build the frontend using vanilla JavaScript instead of React or Angular?
**Answer:** The course focuses on core *Web Technology and Internet Programming* principles: semantic HTML5, responsive CSS3, and ES6+ DOM manipulation. Vanilla JavaScript demonstrates direct mastery of the DOM, event propagation, closures, and the Fetch API without third-party abstraction layers.

### Q13: What is CORS, and why is it needed in Express?
**Answer:** Cross-Origin Resource Sharing (CORS) is a browser security mechanism that restricts HTTP requests initiated from scripts outside the origin domain. We mount `cors()` middleware in Express so that if client and server run on different ports during development, requests are permitted with appropriate access-control headers.

### Q14: How does your project handle database disconnections or offline environments?
**Answer:** In `config/db.js` and `services/dbService.js`, we designed a resilient data adapter. If MongoDB (local or Atlas) is reachable, standard Mongoose queries execute. If MongoDB is offline, the system seamlessly transitions to a persistent local JSON datastore (`data/local_db.json`). This ensures the app never crashes during an offline evaluation or viva.

### Q15: How do you prevent a student from claiming their own lost item?
**Answer:** In `claimController.js`, before creating a claim, we compare `item.postedBy.toString()` with `req.user._id.toString()`. If they match, the server rejects the request with HTTP 400 Bad Request: *"You cannot submit a claim for an item you reported yourself."*

### Q16: What is the purpose of text indexes in MongoDB?
**Answer:** Standard indexes match exact values. A text index tokenizes strings, stems words, and builds an inverted index across specified fields (`title`, `description`, `tags`). This allows MongoDB to execute fuzzy, case-insensitive `$text: { $search: keyword }` searches across thousands of documents in milliseconds.

### Q17: What are Promises and async/await in JavaScript?
**Answer:** Promises represent the eventual completion or failure of an asynchronous operation, avoiding "callback hell". `async/await` is syntactic sugar over Promises, allowing asynchronous code to be written and read sequentially with standard `try/catch` error handling blocks.

### Q18: What is Role-Based Access Control (RBAC)?
**Answer:** RBAC restricts system access based on user roles. In our system, the User model defines roles: `student`, `faculty`, `staff`, and `admin`. Standard users can report items and submit claims; only users with the `admin` role can access administrative dashboards, delete arbitrary listings, or modify user roles.

### Q19: How did you test the REST APIs?
**Answer:** We designed a 15-case Postman collection covering all CRUD operations, input validations (HTTP 400), authentication failures (HTTP 401), unauthorized RBAC attempts (HTTP 403), and query filtering. We also scripted an automated runner in `test/runTests.js` executable via `npm test`.

### Q20: What are three potential future enhancements for this portal?
**Answer:**
1. AI Optical Character Recognition (OCR) to automatically read roll numbers off photos of found student ID cards.
2. WebSockets for real-time peer-to-peer claimant-finder chat.
3. Integration with Sai University's Google Workspace SAML Single Sign-On (SSO).

---

## 4. Live Code Modification Exercises (Drills)

During a viva, an examiner might ask: *"Can you quickly modify the code to do X?"*  
Here is how to execute the most common modification requests:

### Modification Drill 1: "Add a new Campus Building"
- **Files to edit:**
  1. `models/Item.js`: Add the new building name to the `enum` array inside `location.building`.
  2. `public/index.html`: Add an `<option value="New Building">New Building</option>` inside `#filter-building` and `#report-building`.
- **Time to complete:** 30 seconds.

### Modification Drill 2: "Add a new Category (e.g. 'Musical Instruments')"
- **Files to edit:**
  1. `models/Item.js`: Add `'Musical Instruments'` to the `category` enum.
  2. `public/index.html`: Add `<option value="Musical Instruments">Musical Instruments</option>` in `#report-category` and a `<button class="category-pill">` in `.category-pills`.
  3. `public/js/app.js`: Add a guitar emoji `🎸` to `categoryIcons`.
- **Time to complete:** 45 seconds.

### Modification Drill 3: "Change the maximum upload file size to 10 MB"
- **File to edit:**
  1. `middleware/upload.js`: Change `fileSize: 5 * 1024 * 1024` to `fileSize: 10 * 1024 * 1024`.
- **Time to complete:** 15 seconds.

### Modification Drill 4: "Make the default sort order Oldest First instead of Newest"
- **File to edit:**
  1. `controllers/itemController.js`: Change `let sortCriteria = '-createdAt'` to `let sortCriteria = 'createdAt'`.
- **Time to complete:** 15 seconds.
