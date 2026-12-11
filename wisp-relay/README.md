# GC Wisp Relay

Persistent WSS relay for the GC Ultraviolet + BareMux browser.

- Health check: `/health`
- Wisp WebSocket: `/wisp/` (trailing slash required)
- Designed for Railway's persistent Node service, not Vercel serverless functions.
- Allows standard web ports 80/443 only; refuses private and loopback destinations and direct-IP targets.
- Allows browser WebSocket upgrades from the GC production and preview origins.

Set the Railway service root directory to `/wisp-relay`, start command to `npm start`, and expose port 8080 (or the platform-provided PORT).
