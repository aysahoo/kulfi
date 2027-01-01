import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { GET, POST } from "@/app/api/auth/[...all]/route";
import { getUserId, unauthorized } from "@/lib/session";

const baseURL = "http://localhost:3000";
process.env.BETTER_AUTH_URL = baseURL;
process.env.BETTER_AUTH_SECRET = randomBytes(32).toString("base64");
process.env.DATABASE_URL = "postgresql://127.0.0.1:1/kulfi_test";

test("auth initializes on localhost without a database connection", async () => {
  const response = await GET(new Request(baseURL + "/api/auth/ok"));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
});

test("anonymous requests have no session or user id", async () => {
  const request = new Request(baseURL + "/api/auth/get-session");
  const response = await GET(request);
  assert.equal(response.status, 200);
  assert.equal(await response.json(), null);
  assert.equal(await getUserId(request), null);
  assert.equal(unauthorized().status, 401);
});

function signInWithoutCredentials(origin: string) {
  return POST(new Request(baseURL + "/api/auth/sign-in/email", {
    method: "POST",
    headers: { "content-type": "application/json", "expo-origin": origin, cookie: "test=1" },
    body: "{}",
  }));
}

test("Kulfi's Expo origin reaches credential validation", async () => {
  const response = await signInWithoutCredentials("kulfi://");
  assert.equal(response.status, 400);
});

test("requests with cookies reject untrusted Expo origins", async () => {
  const response = await signInWithoutCredentials("https://example.invalid");
  assert.equal(response.status, 403);
});
