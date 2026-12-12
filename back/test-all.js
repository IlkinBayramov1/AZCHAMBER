import test from "node:test";
import assert from "node:assert/strict";
import app from "./app.js";

test("HTTP routes enforce 404, auth guards, and input validation", async t => {
  const server = await new Promise(resolve => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  t.after(() => server.close());

  const { port } = server.address();
  const base = `http://127.0.0.1:${port}/api/v1`;

  const notFound = await fetch(`${base}/nonexistent`);
  assert.equal(notFound.status, 404);
  const notFoundJson = await notFound.json();
  assert.equal(notFoundJson.ok, false);

  const adminRes = await fetch(`${base}/admin/overview`);
  assert.equal(adminRes.status, 401);

  const portalRes = await fetch(`${base}/portal/dashboard`);
  assert.equal(portalRes.status, 401);

  const badLogin = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "not-an-email", password: "" }),
  });
  assert.equal(badLogin.status, 400);
});
