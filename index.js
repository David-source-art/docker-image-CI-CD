const http = require("node:http");
const express = require("express");

const PORT = Number(process.env.PORT) || 3000;

/**
 * Create the Express application.
 * @returns {express.Express}
 */
function createApp() {
  const app = express();
  app.use(express.json());

  app.get("/", (req, res) => {
    res.json({
      message: "Hello from Node.js + Express!",
      timestamp: new Date().toISOString(),
    });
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
