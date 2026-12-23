// A simple self-check for the API. Start the server first (npm start), then run:  npm test
// It registers a new random user each time, so you can run it as often as you like.
// Needs Node 18+ (built-in fetch). No extra packages.
const BASE = process.env.BASE_URL || 'http://localhost:3000';

let passed = 0;
let failed = 0;

function check(name, condition, extra) {
  if (condition) {
    passed++;
    console.log(`  PASS  ${name}`);
  } else {
    failed++;
    console.log(`  FAIL  ${name}`, extra !== undefined ? extra : '');
  }
}

async function call(method, path, { body, token, raw } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: raw !== undefined ? raw : body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* no JSON body */ }
  return { status: res.status, data };
}

(async () => {
  const email = `test${Date.now()}@example.com`;
  const password = 'secret123';

  console.log('\nProducts');
  let r = await call('GET', '/api/products');
  check('GET /api/products -> 200 and an array of 56', r.status === 200 && Array.isArray(r.data) && r.data.length === 56, r.status);
  r = await call('GET', '/api/products?section=men');
  check('GET /api/products?section=men -> only men products', r.status === 200 && r.data.length > 0 && r.data.every((p) => p.section === 'men'));
  r = await call('GET', '/api/products/men-4');
  check('GET /api/products/men-4 -> 200 Zip Bomber Jacket', r.status === 200 && r.data.name === 'Zip Bomber Jacket' && r.data.salePrice === 4000, r.data);
  r = await call('GET', '/api/products/does-not-exist');
  check('GET /api/products/does-not-exist -> 404', r.status === 404);
  r = await call('GET', '/api/nothing-here');
  check('GET unknown /api route -> 404', r.status === 404);

  console.log('\nRegister');
  r = await call('POST', '/api/auth/register', { body: { name: 'Test User', email: 'not-an-email', password: '123' } });
  check('invalid data -> 400 with details', r.status === 400 && r.data.details && r.data.details.email && r.data.details.password);
  r = await call('POST', '/api/auth/register', { raw: '{bad json', body: {} });
  check('broken JSON -> 400', r.status === 400);
  r = await call('POST', '/api/auth/register', { body: { name: 'Test User', email, password } });
  check('valid data -> 201 with token', r.status === 201 && typeof r.data.token === 'string' && r.data.user.email === email, r.data);
  check('password / hash is never returned', r.data && !JSON.stringify(r.data).includes('password'));
  r = await call('POST', '/api/auth/register', { body: { name: 'Test User', email, password } });
  check('same email again -> 409', r.status === 409);

  console.log('\nLogin');
  r = await call('POST', '/api/auth/login', { body: { email } });
  check('missing password -> 400', r.status === 400);
  r = await call('POST', '/api/auth/login', { body: { email, password: 'wrong-password' } });
  check('wrong password -> 401', r.status === 401);
  r = await call('POST', '/api/auth/login', { body: { email: 'nobody@example.com', password } });
  check('unknown email -> 401', r.status === 401);
  r = await call('POST', '/api/auth/login', { body: { email: email.toUpperCase(), password } });
  check('correct login (email is case-insensitive) -> 200 with token', r.status === 200 && typeof r.data.token === 'string', r.data);
  const token = r.data && r.data.token;

  console.log('\nProtected routes');
  r = await call('GET', '/api/auth/me');
  check('GET /api/auth/me without token -> 401', r.status === 401);
  r = await call('GET', '/api/auth/me', { token: 'abc.def.ghi' });
  check('GET /api/auth/me with a fake token -> 401', r.status === 401);
  r = await call('GET', '/api/auth/me', { token });
  check('GET /api/auth/me with token -> 200', r.status === 200 && r.data.user.email === email, r.data);
  r = await call('POST', '/api/orders', { body: { items: [{ id: 'men-4', qty: 1 }] } });
  check('POST /api/orders without token -> 401', r.status === 401);

  console.log('\nOrders');
  r = await call('POST', '/api/orders', { token, body: { items: [] } });
  check('empty cart -> 400', r.status === 400);
  r = await call('POST', '/api/orders', { token, body: { items: [{ id: 'men-4', qty: 0 }] } });
  check('quantity 0 -> 400', r.status === 400);
  r = await call('POST', '/api/orders', { token, body: { items: [{ id: 'nope-1', qty: 1 }] } });
  check('unknown product -> 400', r.status === 400);
  r = await call('POST', '/api/orders', { token, body: { items: [{ id: 'men-4', qty: 1 }], customer: { phone: '123' } } });
  check('bad phone number -> 400', r.status === 400 && r.data.details && r.data.details.phone);
  r = await call('POST', '/api/orders', {
    token,
    body: {
      items: [{ id: 'men-4', qty: 2, price: 1 }, { id: 'sale-1', qty: 1 }], // the fake price 1 must be ignored
      customer: { name: 'Test User', email, phone: '0300-1234567', address: '12 Main Street, Lahore' },
    },
  });
  check('valid order -> 201', r.status === 201 && r.data.id > 0, r.data);
  check('total is calculated by the server (2 x 4000 + 2500 = 10500)', r.data && r.data.total === 10500, r.data && r.data.total);
  r = await call('GET', '/api/orders', { token });
  check('GET /api/orders -> 200 and contains the new order', r.status === 200 && r.data.length === 1 && r.data[0].items.length === 2, r.data);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed === 0 ? 0 : 1);
})().catch((err) => {
  console.error('\nCould not reach the server. Is it running (npm start)?  ', err.message);
  process.exit(1);
});
