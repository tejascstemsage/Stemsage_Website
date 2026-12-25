/* The Google Client ID: shown to the website only when it is real, and required for a login. */
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
process.env.JWT_SECRET = 'test-secret';
process.env.RESEND_API_KEY = 're_test';
const app = require('../app');
const { verifyGoogleToken } = require('../src/services/googleAuth.service');
const server = app.listen(0);
after(() => server.close());
const shown = async () => (await (await fetch(`http://127.0.0.1:${server.address().port}/api/auth/google`)).json()).data.clientId;

test('the website gets the ID only when it is set up', async () => {
  delete process.env.GOOGLE_CLIENT_ID;
  assert.equal(await shown(), null);
  await assert.rejects(verifyGoogleToken('x'), /not configured/); // never accept a login made for another website
  process.env.GOOGLE_CLIENT_ID = 'your_google_client_id_here';
  assert.equal(await shown(), null);
  process.env.GOOGLE_CLIENT_ID = ' 123-abc.apps.googleusercontent.com ';
  assert.equal(await shown(), '123-abc.apps.googleusercontent.com');
});
