const http = require("node:http");
const path = require("node:path");
const express = require("express");

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

/**
 * Create the Express application.
 * @returns {express.Express}
 */
function createApp() {
  const app = express();
  app.use(express.json());
  app.use(express.static(PUBLIC_DIR, { index: false }));

  const notes = [];
  let nextNoteId = 1;

  app.get("/", (req, res) => {
    if (req.headers.accept && req.headers.accept.includes("text/html")) {
      return res.sendFile(path.join(PUBLIC_DIR, "index.html"));
    }

    res.json({
      message: "Hello from Node.js + Express!",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/info", (req, res) => {
    const memMb = Math.round((process.memoryUsage().rss / 1024 / 1024) * 10) / 10;
    res.json({
      message: "Hello from Node.js + Express!",
      status: "ok",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      nodeVersion: process.version,
      platform: process.platform,
      memoryMb: memMb,
    });
  });

  app.post("/api/echo", (req, res) => {
    const payload = req.body ?? {};
    res.json({
      echoed: payload,
      serverTime: new Date().toISOString(),
    });
  });

  app.get("/api/notes", (req, res) => {
    res.json({ notes });
  });

  app.post("/api/notes", (req, res) => {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (!text) {
      return res.status(400).json({ error: "Note text is required" });
    }
    const note = {
      id: nextNoteId++,
      text: text.slice(0, 200),
      createdAt: new Date().toISOString(),
    };
    notes.unshift(note);
    res.status(201).json(note);
  });

  app.delete("/api/notes/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = notes.findIndex((n) => n.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Note not found" });
    }
    notes.splice(index, 1);
    res.json({ deleted: id });
  });

  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.use((req, res) => {
    res.status(404).json({ error: "Not Found" });
  });

  return app;
}

/**
 * Create the HTTP server wrapping the Express app.
 * @returns {http.Server}
 */
function createServer() {
  return http.createServer(createApp());
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = { createApp, createServer };
