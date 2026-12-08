# Simple Node.js App

A minimal Node.js HTTP server built with Express.

## Run

```bash
npm.cmd start
# or
node index.js
```

Server listens on `http://localhost:3000` (or `PORT` environment variable).

## Endpoints

- `GET /` — Returns a JSON greeting
- `GET /health` — Returns `{ "status": "ok" }`

## Test

```bash
npm.cmd test
# or
node --test
```
