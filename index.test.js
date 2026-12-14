const assert = require("node:assert/strict");
const { createServer } = require("./index");

describe("Express HTTP Server", () => {
  let server;
  let baseUrl;

  beforeEach(async () => {
    server = createServer();
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterEach(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("GET / returns greeting message", async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.message, "Hello from Node.js + Express!");
    assert.ok(body.timestamp);
  });

  it("GET / with Accept: text/html returns web page", async () => {
    const res = await fetch(`${baseUrl}/`, {
      headers: { Accept: "text/html" },
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /text\/html/);
    const html = await res.text();
    assert.match(html, /Node\.js \+ Express Control Center/);
  });

  it("GET /api/info returns server info", async () => {
    const res = await fetch(`${baseUrl}/api/info`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, "ok");
    assert.equal(body.nodeVersion, process.version);
    assert.equal(typeof body.uptimeSeconds, "number");
    assert.equal(typeof body.memoryMb, "number");
  });

  it("POST /api/echo echoes request payload", async () => {
    const res = await fetch(`${baseUrl}/api/echo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "ping" }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body.echoed, { message: "ping" });
    assert.ok(body.serverTime);
  });

  it("CRUD /api/notes creates, lists, and deletes notes", async () => {
    const createRes = await fetch(`${baseUrl}/api/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "Test note" }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.text, "Test note");

    const listRes = await fetch(`${baseUrl}/api/notes`);
    const listBody = await listRes.json();
    assert.equal(listBody.notes.length, 1);

    const delRes = await fetch(`${baseUrl}/api/notes/${created.id}`, {
      method: "DELETE",
    });
    assert.equal(delRes.status, 200);
  });

  it("GET /health returns ok status", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { status: "ok" });
  });

  it("GET /unknown returns 404", async () => {
    const res = await fetch(`${baseUrl}/unknown`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.deepEqual(body, { error: "Not Found" });
  });
});
