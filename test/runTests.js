const http = require('http');
const app = require('../server');

let server;
const PORT = 5055;
const BASE_URL = `http://localhost:${PORT}/api`;

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${BASE_URL}${path}`);
    const postData = body ? JSON.stringify(body) : null;

    const headers = {};
    if (postData) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(postData);
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method: method,
        headers: headers
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = data;
          }
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        });
      }
    );

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function runTestSuite() {
  console.log('\n===============================================================');
  console.log('🧪 SAI UNIVERSITY - POSTMAN & INTEGRATION API TEST SUITE');
  console.log('===============================================================\n');

  let passed = 0;
  let failed = 0;

  function assertTest(name, condition, details = '') {
    if (condition) {
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${name} - ${details}`);
      failed++;
    }
  }

  try {
    // TC1: Health Check
    const tc1 = await request('GET', '/health');
    assertTest('TC1: Health Check Endpoint Returns 200 OK', tc1.status === 200 && tc1.body.success === true);

    // TC2: User Registration (Valid Input)
    const uniqueEmail = `test.student.${Date.now()}@saiuniversity.edu.in`;
    const tc2 = await request('POST', '/auth/register', {
      name: 'Aditi Rao',
      email: uniqueEmail,
      password: 'Password@123',
      studentId: '2024CS999',
      phone: '+91 99887 76655',
      department: 'School of Computing and Data Science'
    });
    assertTest('TC2: User Registration Returns 201 Created & Token', tc2.status === 201 && tc2.body.token);
    const studentToken = tc2.body.token;
    const studentUser = tc2.body.user;

    // TC3: Login (Valid Credentials)
    const tc3 = await request('POST', '/auth/login', {
      email: 'admin@saiuniversity.edu.in',
      password: 'Password@123'
    });
    assertTest('TC3: Admin Login Returns 200 OK & Admin Role', tc3.status === 200 && tc3.body.user.role === 'admin');
    const adminToken = tc3.body.token;

    // TC4: Login Failure (Invalid Credentials - 401 Unauthorized)
    const tc4 = await request('POST', '/auth/login', {
      email: 'admin@saiuniversity.edu.in',
      password: 'WrongPassword999'
    });
    assertTest('TC4: Login with Wrong Password Returns 401 Unauthorized', tc4.status === 401 && tc4.body.success === false);

    // TC5: Missing Field Validation (400 Bad Request)
    const tc5 = await request('POST', '/auth/register', {
      name: 'Incomplete User'
      // missing email and password
    });
    assertTest('TC5: Registration Missing Required Fields Returns 400 Bad Request', tc5.status === 400 && tc5.body.success === false);

    // TC6: Public Item Retrieval with Filters
    const tc6 = await request('GET', '/items?category=Electronics&building=Aryabhata%20Central%20Library');
    assertTest('TC6: Get Items with Filters Returns 200 OK & List Array', tc6.status === 200 && Array.isArray(tc6.body.items));

    // TC7: Create New Item (Authenticated)
    const tc7 = await request('POST', '/items', {
      title: 'Logitech MX Master 3S Wireless Mouse',
      type: 'found',
      category: 'Electronics',
      description: 'Found grey ergonomic mouse near printer in Newton Engineering Labs.',
      building: 'Newton Engineering Labs',
      specificArea: 'Room 201 Printer Table',
      date: new Date().toISOString(),
      contactPhone: '+91 99887 76655'
    }, studentToken);
    assertTest('TC7: Create Item Report (Protected Route) Returns 201 Created', tc7.status === 201 && tc7.body.item._id);
    const createdItemId = tc7.body.item._id;

    // TC8: Create Item Without Authentication (401 Unauthorized)
    const tc8 = await request('POST', '/items', {
      title: 'Unauthenticated Item',
      type: 'lost',
      category: 'Keys',
      description: 'Attempt without token',
      building: 'Kalam Student Residence'
    });
    assertTest('TC8: Create Item Without Token Returns 401 Unauthorized', tc8.status === 401);

    // TC9: Get Single Item Details
    const tc9 = await request('GET', `/items/${createdItemId}`);
    assertTest('TC9: Retrieve Item by ID Returns 200 OK & Correct Title', tc9.status === 200 && tc9.body.item.title.includes('Logitech'));

    // TC10: Submit Ownership Claim (by Another User / Admin)
    const tc10 = await request('POST', '/claims', {
      itemId: createdItemId,
      proofDetails: 'The underside has a tiny circular sticker with initials AR and S/N ending in 4492.',
      contactPhone: '+91 98765 00001'
    }, adminToken);
    assertTest('TC10: Submit Ownership Claim Returns 201 Created', tc10.status === 201 && tc10.body.claim._id);
    const createdClaimId = tc10.body.claim._id;

    // TC11: Approve Claim and Update Status (Owner or Admin)
    const tc11 = await request('PUT', `/claims/${createdClaimId}/status`, {
      status: 'approved',
      reviewNote: 'Serial number verified against box receipt.'
    }, studentToken);
    assertTest('TC11: Approve Claim Updates Status to Approved & Returns 200 OK', tc11.status === 200 && tc11.body.claim.status === 'approved');

    // TC12: Verify Associated Item Status Auto-Updated to Resolved
    const tc12 = await request('GET', `/items/${createdItemId}`);
    assertTest('TC12: Approved Claim Automatically Sets Item Status to Resolved', tc12.status === 200 && tc12.body.item.status === 'resolved');

    // TC13: Admin Dashboard Statistics (Admin Token)
    const tc13 = await request('GET', '/admin/stats', null, adminToken);
    assertTest('TC13: Admin Stats Endpoint Accessible by Admin Role (Returns 200)', tc13.status === 200 && tc13.body.stats.totalItems > 0);

    // TC14: Admin Dashboard RBAC Protection (Student Token - 403 Forbidden)
    const tc14 = await request('GET', '/admin/stats', null, studentToken);
    assertTest('TC14: Non-Admin Access to Admin Route Returns 403 Forbidden', tc14.status === 403);

    // TC15: Smart Match Detection Endpoint
    const tc15 = await request('GET', `/items/${createdItemId}/matches`);
    assertTest('TC15: Smart Match Feature Returns 200 OK & Matches Array', tc15.status === 200 && Array.isArray(tc15.body.matches));

    console.log('\n===============================================================');
    console.log(`📊 TEST EXECUTION SUMMARY: ${passed} PASSED | ${failed} FAILED`);
    console.log('===============================================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

server = app.listen(PORT, async () => {
  await runTestSuite();
});
