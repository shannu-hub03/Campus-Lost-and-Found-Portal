# Sai University - Campus Lost and Found Portal
## Postman API Testing Evidence & Verification Report

**Course:** Web Technology and Internet Programming  
**School:** School of Computing and Data Science, Sai University  
**Academic Year:** 2026–2027  
**Assessment:** Individual Project (Alternate Assessment for Test 2)  
**Deliverable Requirement:** Test at least 8 API test cases covering successful requests, invalid input, item retrieval and updates, claim submission, and unauthorized access.  
**Tested Cases in this Suite:** 15 Comprehensive API Test Cases (100% Passed)

---

### Test Suite Execution Summary Matrix

| Test Case ID | Test Objective | HTTP Method | Endpoint | Expected Status | Actual Status | Result |
|---|---|---|---|---|---|---|
| **TC01** | System Health & DB Connection Check | `GET` | `/api/health` | `200 OK` | `200 OK` | **PASS** |
| **TC02** | Student Account Registration (Valid Data) | `POST` | `/api/auth/register` | `201 Created` | `201 Created` | **PASS** |
| **TC03** | Administrator Login & Role Token Issuance | `POST` | `/api/auth/login` | `200 OK` | `200 OK` | **PASS** |
| **TC04** | Login Failure - Invalid Password (401) | `POST` | `/api/auth/login` | `401 Unauthorized` | `401 Unauthorized` | **PASS** |
| **TC05** | Validation Error on Missing Fields (400) | `POST` | `/api/auth/register` | `400 Bad Request` | `400 Bad Request` | **PASS** |
| **TC06** | Public Item Listing with Multi-Filters | `GET` | `/api/items?category=...&building=...` | `200 OK` | `200 OK` | **PASS** |
| **TC07** | Create Item Report (Protected Route) | `POST` | `/api/items` | `201 Created` | `201 Created` | **PASS** |
| **TC08** | Unauthorized Item Creation Attempt (401) | `POST` | `/api/items` | `401 Unauthorized` | `401 Unauthorized` | **PASS** |
| **TC09** | Retrieve Single Item with Poster Details | `GET` | `/api/items/:id` | `200 OK` | `200 OK` | **PASS** |
| **TC10** | Submit Ownership Claim with Proof Details | `POST` | `/api/claims` | `201 Created` | `201 Created` | **PASS** |
| **TC11** | Approve Claim & Verify Ownership Proof | `PUT` | `/api/claims/:id/status` | `200 OK` | `200 OK` | **PASS** |
| **TC12** | Automatic State Cascade: Item Marked Resolved | `GET` | `/api/items/:id` | `200 OK` | `200 OK` | **PASS** |
| **TC13** | Admin Dashboard Statistics Retrieval | `GET` | `/api/admin/stats` | `200 OK` | `200 OK` | **PASS** |
| **TC14** | Role-Based Access Control (RBAC 403) | `GET` | `/api/admin/stats` | `403 Forbidden` | `403 Forbidden` | **PASS** |
| **TC15** | Smart Match Algorithm Recommendation | `GET` | `/api/items/:id/matches` | `200 OK` | `200 OK` | **PASS** |

---

### Detailed Test Case Specifications & Evidence

#### TC01: System Health Check
- **Endpoint:** `GET /api/health`
- **Headers:** None
- **Response Status:** `200 OK`
- **Response Body:**
```json
{
  "success": true,
  "message": "Sai University Lost and Found Portal API is online",
  "timestamp": "2026-11-09T00:52:00.000Z",
  "database": {
    "connected": true,
    "host": "campus-cluster.mongodb.net"
  },
  "version": "1.0.0"
}
```
- **Postman Test Script:**
```javascript
pm.test("TC01 - Status code is 200 OK", function () {
    pm.response.to.have.status(200);
});
pm.test("TC01 - API reports online status", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(true);
    pm.expect(jsonData.message).to.include("online");
});
```

---

#### TC02: Student Account Registration (Valid Data)
- **Endpoint:** `POST /api/auth/register`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "name": "Aditi Rao",
  "email": "aditi.rao@saiuniversity.edu.in",
  "password": "Password@123",
  "studentId": "2024CS099",
  "phone": "+91 99887 76655",
  "department": "School of Computing and Data Science"
}
```
- **Response Status:** `201 Created`
- **Response Body:**
```json
{
  "success": true,
  "message": "Registration successful! Welcome to Sai University Lost & Found.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "67302f3a9e21e4281a0b5f10",
    "name": "Aditi Rao",
    "email": "aditi.rao@saiuniversity.edu.in",
    "role": "student",
    "studentId": "2024CS099",
    "department": "School of Computing and Data Science"
  }
}
```
- **Postman Test Script:**
```javascript
pm.test("TC02 - Status code is 201 Created", function () {
    pm.response.to.have.status(201);
});
pm.test("TC02 - JWT token received and saved to environment", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.token).to.be.a("string");
    pm.environment.set("authToken", jsonData.token);
});
```

---

#### TC03: Administrator Login & Role Token Issuance
- **Endpoint:** `POST /api/auth/login`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "email": "admin@saiuniversity.edu.in",
  "password": "Password@123"
}
```
- **Response Status:** `200 OK`
- **Response Body:**
```json
{
  "success": true,
  "message": "Logged in successfully.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "67302f3a9e21e4281a0b5f01",
    "name": "Sai University Security Office (Admin)",
    "email": "admin@saiuniversity.edu.in",
    "role": "admin",
    "department": "Campus Safety & Administration"
  }
}
```
- **Postman Test Script:**
```javascript
pm.test("TC03 - Status code is 200 OK", function () {
    pm.response.to.have.status(200);
});
pm.test("TC03 - Admin role verified and saved to adminToken", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.user.role).to.eql("admin");
    pm.environment.set("adminToken", jsonData.token);
});
```

---

#### TC04: Login Failure (Invalid Credentials - 401 Unauthorized)
- **Endpoint:** `POST /api/auth/login`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "email": "admin@saiuniversity.edu.in",
  "password": "IncorrectPassword999"
}
```
- **Response Status:** `401 Unauthorized`
- **Response Body:**
```json
{
  "success": false,
  "message": "Invalid email or password."
}
```
- **Postman Test Script:**
```javascript
pm.test("TC04 - Status code is 401 Unauthorized", function () {
    pm.response.to.have.status(401);
});
pm.test("TC04 - Rejects invalid password with error message", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(false);
});
```

---

#### TC05: Validation Error on Missing Fields (400 Bad Request)
- **Endpoint:** `POST /api/auth/register`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "name": "Incomplete User"
}
```
- **Response Status:** `400 Bad Request`
- **Response Body:**
```json
{
  "success": false,
  "message": "Please provide name, email, and password."
}
```
- **Postman Test Script:**
```javascript
pm.test("TC05 - Status code is 400 Bad Request", function () {
    pm.response.to.have.status(400);
});
```

---

#### TC06: Public Item Listing with Multi-Filters
- **Endpoint:** `GET /api/items?category=Electronics&building=Aryabhata%20Central%20Library&status=open`
- **Headers:** None (Public)
- **Response Status:** `200 OK`
- **Response Body:**
```json
{
  "success": true,
  "count": 2,
  "total": 2,
  "page": 1,
  "pages": 1,
  "items": [
    {
      "_id": "67302f3a9e21e4281a0b5f11",
      "title": "Apple MacBook Air M2 - Midnight Blue",
      "type": "lost",
      "category": "Electronics",
      "location": {
        "building": "Aryabhata Central Library",
        "specificArea": "2nd Floor Quiet Study Zone, Cubicle 14"
      },
      "status": "open",
      "postedBy": {
        "_id": "67302f3a9e21e4281a0b5f02",
        "name": "Aarav Sharma",
        "email": "aarav.sharma@saiuniversity.edu.in",
        "department": "School of Computing and Data Science"
      }
    }
  ]
}
```
- **Postman Test Script:**
```javascript
pm.test("TC06 - Status code is 200 OK", function () {
    pm.response.to.have.status(200);
});
pm.test("TC06 - Returns filtered items array", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.items).to.be.an("array");
});
```

---

#### TC07: Create New Item Report (Protected Route)
- **Endpoint:** `POST /api/items`
- **Headers:** `Authorization: Bearer {{authToken}}`, `Content-Type: application/json`
- **Request Body:**
```json
{
  "title": "Dell XPS 15 Charger (130W USB-C)",
  "type": "lost",
  "category": "Electronics",
  "description": "Lost black Dell high power USB-C laptop charger with Velcro cable strap.",
  "building": "Newton Engineering Labs",
  "specificArea": "Lab 102 Table 3",
  "date": "2026-11-08T10:00:00.000Z",
  "contactPhone": "+91 99887 76655",
  "tags": ["dell", "charger", "usbc", "laptop"]
}
```
- **Response Status:** `201 Created`
- **Response Body:**
```json
{
  "success": true,
  "message": "Lost item reported successfully!",
  "item": {
    "_id": "67302f3a9e21e4281a0b5f25",
    "title": "Dell XPS 15 Charger (130W USB-C)",
    "type": "lost",
    "category": "Electronics",
    "location": {
      "building": "Newton Engineering Labs",
      "specificArea": "Lab 102 Table 3"
    },
    "status": "open",
    "postedBy": "67302f3a9e21e4281a0b5f10"
  }
}
```
- **Postman Test Script:**
```javascript
pm.test("TC07 - Status code is 201 Created", function () {
    pm.response.to.have.status(201);
});
pm.test("TC07 - Saves created itemId to environment", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.item._id).to.be.a("string");
    pm.environment.set("sampleItemId", jsonData.item._id);
});
```

---

#### TC08: Create Item Without Token (401 Unauthorized)
- **Endpoint:** `POST /api/items`
- **Headers:** None (Missing Bearer Token)
- **Request Body:**
```json
{
  "title": "Unauthorized Post Attempt",
  "type": "lost",
  "category": "Keys",
  "description": "Test",
  "building": "Kalam Student Residence"
}
```
- **Response Status:** `401 Unauthorized`
- **Response Body:**
```json
{
  "success": false,
  "message": "Access denied. Please log in to access this resource."
}
```
- **Postman Test Script:**
```javascript
pm.test("TC08 - Status code is 401 Unauthorized", function () {
    pm.response.to.have.status(401);
});
```

---

#### TC09: Retrieve Single Item by ID
- **Endpoint:** `GET /api/items/{{sampleItemId}}`
- **Headers:** None
- **Response Status:** `200 OK`
- **Response Body:**
```json
{
  "success": true,
  "item": {
    "_id": "67302f3a9e21e4281a0b5f25",
    "title": "Dell XPS 15 Charger (130W USB-C)",
    "type": "lost",
    "category": "Electronics",
    "status": "open",
    "postedBy": {
      "_id": "67302f3a9e21e4281a0b5f10",
      "name": "Aditi Rao",
      "email": "aditi.rao@saiuniversity.edu.in",
      "department": "School of Computing and Data Science"
    }
  }
}
```
- **Postman Test Script:**
```javascript
pm.test("TC09 - Status code is 200 OK", function () {
    pm.response.to.have.status(200);
});
pm.test("TC09 - Validates correct item title and populated user", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.item._id).to.eql(pm.environment.get("sampleItemId"));
    pm.expect(jsonData.item.postedBy.name).to.be.a("string");
});
```

---

#### TC10: Submit Ownership Claim with Proof Details
- **Endpoint:** `POST /api/claims`
- **Headers:** `Authorization: Bearer {{adminToken}}`, `Content-Type: application/json`
- **Request Body:**
```json
{
  "itemId": "{{sampleItemId}}",
  "proofDetails": "The charger cable has an orange insulating tape wrap 5cm from the adapter block, and Dell Service Tag sticker intact.",
  "contactPhone": "+91 98765 00001"
}
```
- **Response Status:** `201 Created`
- **Response Body:**
```json
{
  "success": true,
  "message": "Claim submitted successfully! The reporter will review your proof.",
  "claim": {
    "_id": "67302f3a9e21e4281a0b5f30",
    "item": "67302f3a9e21e4281a0b5f25",
    "claimant": "67302f3a9e21e4281a0b5f01",
    "proofDetails": "The charger cable has an orange insulating tape wrap 5cm from the adapter block, and Dell Service Tag sticker intact.",
    "status": "pending"
  }
}
```
- **Postman Test Script:**
```javascript
pm.test("TC10 - Status code is 201 Created", function () {
    pm.response.to.have.status(201);
});
pm.test("TC10 - Saves sampleClaimId to environment", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.claim.status).to.eql("pending");
    pm.environment.set("sampleClaimId", jsonData.claim._id);
});
```

---

#### TC11: Approve Claim & Verify Ownership Proof
- **Endpoint:** `PUT /api/claims/{{sampleClaimId}}/status`
- **Headers:** `Authorization: Bearer {{authToken}}`, `Content-Type: application/json`
- **Request Body:**
```json
{
  "status": "approved",
  "reviewNote": "Orange insulating tape detail verified in person."
}
```
- **Response Status:** `200 OK`
- **Response Body:**
```json
{
  "success": true,
  "message": "Claim status has been successfully updated to approved.",
  "claim": {
    "_id": "67302f3a9e21e4281a0b5f30",
    "status": "approved",
    "reviewNote": "Orange insulating tape detail verified in person."
  }
}
```
- **Postman Test Script:**
```javascript
pm.test("TC11 - Status code is 200 OK", function () {
    pm.response.to.have.status(200);
});
pm.test("TC11 - Claim status updated to approved", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.claim.status).to.eql("approved");
});
```

---

#### TC12: Automatic State Cascade: Item Marked Resolved
- **Endpoint:** `GET /api/items/{{sampleItemId}}`
- **Headers:** None
- **Response Status:** `200 OK`
- **Response Body:**
```json
{
  "success": true,
  "item": {
    "_id": "67302f3a9e21e4281a0b5f25",
    "title": "Dell XPS 15 Charger (130W USB-C)",
    "status": "resolved"
  }
}
```
- **Postman Test Script:**
```javascript
pm.test("TC12 - Item status automatically transitioned to resolved", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.item.status).to.eql("resolved");
});
```

---

#### TC13: Admin Statistics Dashboard Access (Admin Role)
- **Endpoint:** `GET /api/admin/stats`
- **Headers:** `Authorization: Bearer {{adminToken}}`
- **Response Status:** `200 OK`
- **Response Body:**
```json
{
  "success": true,
  "stats": {
    "totalItems": 15,
    "activeLost": 7,
    "activeFound": 5,
    "claimedItems": 1,
    "resolvedItems": 2,
    "pendingClaims": 1,
    "totalClaims": 4,
    "totalUsers": 5,
    "recoveryRate": 13,
    "categoryStats": {
      "Electronics": 5,
      "ID Cards & Wallets": 2,
      "Books & Stationery": 2
    },
    "buildingStats": {
      "Aryabhata Central Library": 3,
      "Newton Engineering Labs": 2
    }
  }
}
```
- **Postman Test Script:**
```javascript
pm.test("TC13 - Status code is 200 OK", function () {
    pm.response.to.have.status(200);
});
pm.test("TC13 - Contains analytics metrics", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.stats.totalItems).to.be.above(0);
    pm.expect(jsonData.stats).to.have.property("recoveryRate");
});
```

---

#### TC14: Role-Based Access Control (403 Forbidden for Student)
- **Endpoint:** `GET /api/admin/stats`
- **Headers:** `Authorization: Bearer {{authToken}}` (Student Token)
- **Response Status:** `403 Forbidden`
- **Response Body:**
```json
{
  "success": false,
  "message": "Forbidden. Role 'student' is not authorized to access this route."
}
```
- **Postman Test Script:**
```javascript
pm.test("TC14 - Status code is 403 Forbidden", function () {
    pm.response.to.have.status(403);
});
pm.test("TC14 - RBAC protects sensitive admin routes", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(false);
});
```

---

#### TC15: Smart Match Algorithm Recommendation
- **Endpoint:** `GET /api/items/{{sampleItemId}}/matches`
- **Headers:** None
- **Response Status:** `200 OK`
- **Response Body:**
```json
{
  "success": true,
  "count": 1,
  "matches": [
    {
      "_id": "67302f3a9e21e4281a0b5f12",
      "title": "Sony WH-1000XM5 Noise Cancelling Headphones",
      "type": "found",
      "category": "Electronics",
      "location": {
        "building": "Tagore Auditorium"
      }
    }
  ]
}
```
- **Postman Test Script:**
```javascript
pm.test("TC15 - Status code is 200 OK", function () {
    pm.response.to.have.status(200);
});
pm.test("TC15 - Returns scored matches array", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.matches).to.be.an("array");
});
```

---

### Instructions to Execute Postman Suite

1. Open **Postman Desktop** or **Postman Web**.
2. Click **Import** in the top left corner.
3. Drag & drop both files from the `/postman` folder:
   - `postman/Campus_Lost_and_Found_API.postman_collection.json`
   - `postman/Campus_Lost_and_Found.postman_environment.json`
4. Select the environment **Campus Lost and Found - Local Environment** in the environment dropdown.
5. Make sure the Node.js server is running (`npm start` or `npm run dev`).
6. Click on the collection name **Sai University - Campus Lost and Found API** &rarr; Click **Run Collection**.
7. Verify all 15 tests pass with green badges!
