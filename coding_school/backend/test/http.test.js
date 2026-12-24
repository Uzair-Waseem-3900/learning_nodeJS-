const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/coding_school_test';
process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters';
process.env.FRONTEND_URL = 'http://localhost:5173';

const app = require('../src/app');
let server;
let baseUrl;

before(async () => {
  server = await new Promise((resolve) => {
    const listeningServer = app.listen(0, '127.0.0.1', () => resolve(listeningServer));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (!server) return;
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

test('health endpoint responds without a database request', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('allows the configured frontend origin', async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'http://localhost:5173' },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
});

test('notes are inaccessible without an authenticated session', async () => {
  const response = await fetch(`${baseUrl}/api/notes`);
  assert.equal(response.status, 401);
  assert.match((await response.json()).message, /sign in/i);
});

test('rejects browser requests from an untrusted origin', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: {
      Origin: 'https://untrusted.example',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: 'person@example.com', password: 'not-a-real-password' }),
  });
  assert.equal(response.status, 403);
});

