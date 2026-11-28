const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const docsDir = path.join(__dirname, '..', 'docs');
const mdPath = path.join(docsDir, 'POSTMAN_TESTING_EVIDENCE.md');
const htmlPath = path.join(docsDir, 'POSTMAN_TESTING_EVIDENCE.html');
const pdfPath = path.join(docsDir, 'POSTMAN_TESTING_EVIDENCE.pdf');
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const mdContent = fs.readFileSync(mdPath, 'utf-8');

// Basic converter to produce neat HTML
function mdToHtml(md) {
  let html = md
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^#### (.*$)/gim, '<h4>$1</h4>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/`([^`]+)`/gim, '<code>$1</code>');
  return html;
}

const styledHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>POSTMAN API TESTING EVIDENCE - Sai University</title>
<style>
  @page {
    size: A4;
    margin: 0.8in;
    @bottom-right { content: counter(page); }
  }
  body {
    font-family: "Times New Roman", Times, serif;
    font-size: 11pt;
    line-height: 1.5;
    color: #111;
    margin: 0;
    padding: 0;
  }
  h1 {
    font-size: 18pt;
    color: #8b1e2c;
    border-bottom: 2px solid #8b1e2c;
    padding-bottom: 6px;
    margin-top: 20px;
    text-align: center;
  }
  h2 {
    font-size: 14pt;
    color: #8b1e2c;
    border-bottom: 1px solid #ddd;
    padding-bottom: 4px;
    margin-top: 24px;
  }
  h3 {
    font-size: 12pt;
    margin-top: 16px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 16px 0;
    font-size: 10pt;
  }
  th, td {
    border: 1px solid #444;
    padding: 6px 8px;
    text-align: left;
    vertical-align: top;
  }
  th {
    background-color: #f2f2f2;
    font-weight: bold;
  }
  pre {
    background-color: #f8f9fa;
    border: 1px solid #ddd;
    border-left: 3px solid #8b1e2c;
    padding: 8px 12px;
    font-family: "Courier New", Courier, monospace;
    font-size: 9.5pt;
    overflow-x: auto;
    line-height: 1.35;
  }
  code {
    font-family: "Courier New", Courier, monospace;
    font-size: 9.5pt;
    background-color: #f2f2f2;
    padding: 1px 4px;
    border-radius: 3px;
  }
  .badge-pass {
    color: #0d6832;
    font-weight: bold;
  }
  .header-box {
    text-align: center;
    border: 1px solid #8b1e2c;
    padding: 15px;
    border-radius: 6px;
    background-color: #fdf7f7;
    margin-bottom: 25px;
  }
</style>
</head>
<body>

<div class="header-box">
  <h1 style="border:none; margin:0; padding:0;">SAI UNIVERSITY</h1>
  <p style="margin:4px 0; font-weight:bold;">School of Computing and Data Science | Academic Year 2026–2027</p>
  <p style="margin:2px 0;">Course: Web Technology and Internet Programming (B.Tech CSE - Third Semester)</p>
  <h2 style="border:none; margin:8px 0; font-size:15pt;">POSTMAN &amp; REST API TESTING EVIDENCE REPORT</h2>
  <p style="margin:2px 0;"><strong>Student Name:</strong> KOTHA SHANMUKHA VENKATA SAI | <strong>Roll No:</strong> 250200418 | <strong>Section:</strong> Section 4</p>
  <p style="margin:2px 0;"><strong>Course Faculty:</strong> Prof. Rupam Sah | <strong>Date:</strong> 30 November 2026</p>
</div>

<h2>1. Executive Test Summary</h2>
<p>
  This document provides comprehensive, empirical verification of the RESTful API endpoints for the <strong>Sai University Campus Lost and Found Portal</strong>. A total of <strong>15 test cases</strong> were executed (exceeding the course requirement of at least 8 test cases). Testing evaluated successful responses (200/201), invalid inputs (400), authentication failures (401), unauthorized access attempts (403), search filters, claim lifecycles, and heuristic smart matching.
</p>

<table>
  <thead>
    <tr>
      <th style="width: 12%;">Test ID</th>
      <th style="width: 30%;">Test Scenario &amp; Endpoint</th>
      <th style="width: 25%;">Expected Result</th>
      <th style="width: 23%;">Observed Result</th>
      <th style="width: 10%; text-align: center;">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>TC-01</td><td>GET /api/health (System Health)</td><td>HTTP 200 OK</td><td>200 OK (11.2 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-02</td><td>POST /api/auth/register (Valid User)</td><td>HTTP 201 Created &amp; JWT</td><td>201 Created (74.9 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-03</td><td>POST /api/auth/login (Admin Credentials)</td><td>HTTP 200 OK &amp; Role 'admin'</td><td>200 OK (57.5 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-04</td><td>POST /api/auth/login (Wrong Password)</td><td>HTTP 401 Unauthorized</td><td>401 Unauthorized (55.3 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-05</td><td>POST /api/auth/register (Missing Email)</td><td>HTTP 400 Bad Request</td><td>400 Bad Request (0.16 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-06</td><td>GET /api/items?category=Electronics&amp;building=Aryabhata</td><td>HTTP 200 OK &amp; Filtered Array</td><td>200 OK (16.4 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-07</td><td>POST /api/items (Protected Item Report)</td><td>HTTP 201 Created</td><td>201 Created (6.88 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-08</td><td>POST /api/items (Without Bearer Token)</td><td>HTTP 401 Unauthorized</td><td>401 Unauthorized (0.24 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-09</td><td>GET /api/items/:id (Fetch Single Item)</td><td>HTTP 200 OK &amp; Item Object</td><td>200 OK (4.34 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-10</td><td>POST /api/claims (Submit Ownership Claim)</td><td>HTTP 201 Created</td><td>201 Created (8.05 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-11</td><td>PUT /api/claims/:id/status (Approve Claim)</td><td>HTTP 200 OK &amp; Status 'approved'</td><td>200 OK (10.9 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-12</td><td>Cascade Verification (Item Becomes Resolved)</td><td>Item status auto-updated</td><td>Item status = 'resolved'</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-13</td><td>GET /api/admin/stats (Admin Authorization)</td><td>HTTP 200 OK &amp; Recovery KPIs</td><td>200 OK (60.1 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-14</td><td>GET /api/admin/stats (Student Token)</td><td>HTTP 403 Forbidden</td><td>403 Forbidden (1.65 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
    <tr><td>TC-15</td><td>GET /api/items/:id/matches (Smart Match)</td><td>HTTP 200 OK &amp; Matched Items</td><td>200 OK (4.24 ms)</td><td class="badge-pass" style="text-align:center;">PASS</td></tr>
  </tbody>
</table>

<p><strong>Overall Test Result:</strong> 15 Passed, 0 Failed (100% Pass Rate).</p>

<h2>2. Automated Test Runner Terminal Output</h2>
<pre>
===============================================================
🧪 SAI UNIVERSITY - POSTMAN &amp; INTEGRATION API TEST SUITE
===============================================================

✅ MongoDB Connected Successfully: 127.0.0.1
GET /api/health 200 11.193 ms - 195
✅ [PASS] TC1: Health Check Endpoint Returns 200 OK
POST /api/auth/register 201 74.901 ms - 513
✅ [PASS] TC2: User Registration Returns 201 Created &amp; Token
POST /api/auth/login 200 57.509 ms - 477
✅ [PASS] TC3: Admin Login Returns 200 OK &amp; Admin Role
POST /api/auth/login 401 55.340 ms - 56
✅ [PASS] TC4: Login with Wrong Password Returns 401 Unauthorized
POST /api/auth/register 400 0.160 ms - 71
✅ [PASS] TC5: Registration Missing Required Fields Returns 400 Bad Request
GET /api/items?category=Electronics&amp;building=Aryabhata%20Central%20Library 200 16.406 ms - 954
✅ [PASS] TC6: Get Items with Filters Returns 200 OK &amp; List Array
POST /api/items 201 6.881 ms - 676
✅ [PASS] TC7: Create Item Report (Protected Route) Returns 201 Created
POST /api/items 401 0.243 ms - 83
✅ [PASS] TC8: Create Item Without Token Returns 401 Unauthorized
GET /api/items/6b0aae2cf661eb5cd18f7255 200 4.343 ms - 834
✅ [PASS] TC9: Retrieve Item by ID Returns 200 OK &amp; Correct Title
POST /api/claims 201 8.046 ms - 508
✅ [PASS] TC10: Submit Ownership Claim Returns 201 Created
PUT /api/claims/6b0aae2cf661eb5cd18f7256/status 200 10.957 ms - 621
✅ [PASS] TC11: Approve Claim Updates Status to Approved &amp; Returns 200 OK
GET /api/items/6b0aae2cf661eb5cd18f7255 200 2.392 ms - 838
✅ [PASS] TC12: Approved Claim Automatically Sets Item Status to Resolved
GET /api/admin/stats 200 60.126 ms - 642
✅ [PASS] TC13: Admin Stats Endpoint Accessible by Admin Role (Returns 200)
GET /api/admin/stats 403 1.650 ms - 95
✅ [PASS] TC14: Non-Admin Access to Admin Route Returns 403 Forbidden
GET /api/items/6b0aae2cf661eb5cd18f7255/matches 200 4.241 ms - 39
✅ [PASS] TC15: Smart Match Feature Returns 200 OK &amp; Matches Array

===============================================================
📊 TEST EXECUTION SUMMARY: 15 PASSED | 0 FAILED
===============================================================
</pre>

<h2>3. Postman Collection Files</h2>
<p>
  Examiners and instructors can import the following native JSON artifacts directly into Postman to re-run the complete test suite interactively:
</p>
<ul>
  <li><strong>Collection File:</strong> <code>postman/Campus_Lost_and_Found_API.postman_collection.json</code></li>
  <li><strong>Environment File:</strong> <code>postman/Campus_Lost_and_Found.postman_environment.json</code></li>
  <li><strong>Live Production Host:</strong> <code>https://campus-lost-and-found-portal-ueec.onrender.com</code></li>
</ul>

<div style="margin-top: 40px; text-align: center; font-size: 10pt; color: #666;">
  <em>Sai University • School of Computing and Data Science • November 2026</em>
</div>

</body>
</html>
`;

fs.writeFileSync(htmlPath, styledHtml, 'utf-8');
console.log('HTML Postman Evidence generated at:', htmlPath);

try {
  execSync(`"${edgePath}" --headless=new --print-to-pdf="${pdfPath}" --no-pdf-header-footer "${htmlPath}"`, { stdio: 'inherit' });
  console.log('PDF Postman Evidence generated successfully at:', pdfPath);
} catch (err) {
  console.error('Error generating PDF with Edge:', err);
}
