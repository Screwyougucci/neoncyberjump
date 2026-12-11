import { createServer } from "node:http";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

const PORT = Number(process.env.PORT || 8080);
const HOST = "0.0.0.0";
const MAX_CONNECTIONS = Number(process.env.MAX_WISP_CONNECTIONS || 250);
const ALLOWED_ORIGINS = new Set([
  "https://retro-web-proxy.vercel.app",
  "https://retro-web-proxy-nah-53e3.vercel.app",
  "https://gc-arcade.vercel.app"
]);

// Keep the relay from reaching the host's own network or sensitive services.
wisp.options.allow_private_ips = false;
wisp.options.allow_loopback_ips = false;
wisp.options.allow_direct_ip = false;
wisp.options.port_whitelist = [80, 443];
wisp.options.hostname_blacklist = [
  /^localhost$/i,
  /\.localhost$/i,
  /^metadata(?:\.google\.internal)?$/i,
  /^169\.254\.169\.254$/
];
wisp.options.stream_limit_total = 128;

let activeConnections = 0;
const server = createServer((req, res) => {
  const path = new URL(req.url || "/", "http://localhost").pathname;
  if (path === "/health" || path === "/") {
    res.writeHead(200, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*"
    });
    res.end(JSON.stringify({
      service: "GC Wisp Relay",
      status: "online",
      websocketPath: "/wisp/",
      activeConnections,
      maxConnections: MAX_CONNECTIONS
    }));
    return;
  }
  res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.on("upgrade", (req, socket, head) => {
  let path;
  try {
    path = new URL(req.url || "/", "http://localhost").pathname;
  } catch {
    socket.end("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
    return;
  }

  if (path !== "/wisp/") {
    socket.end("HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n");
    return;
  }

  const origin = req.headers.origin;
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
    return;
  }

  if (activeConnections >= MAX_CONNECTIONS) {
    socket.end("HTTP/1.1 503 Service Unavailable\r\nRetry-After: 10\r\nConnection: close\r\n\r\n");
    return;
  }

  activeConnections += 1;
  let counted = true;
  const release = () => {
    if (!counted) return;
    counted = false;
    activeConnections = Math.max(0, activeConnections - 1);
  };
  socket.once("close", release);
  socket.once("error", release);

  // wisp-js inspects req.url directly; pass the normalized path with its
  // required trailing slash, even when a query string was supplied.
  req.url = "/wisp/";
  try {
    wisp.routeRequest(req, socket, head);
  } catch (error) {
    release();
    socket.destroy();
    console.error("Wisp upgrade failed:", error?.message || error);
  }
});

server.headersTimeout = 65_000;
server.keepAliveTimeout = 60_000;
server.listen(PORT, HOST, () => {
  console.log(`GC Wisp Relay listening on ${HOST}:${PORT}`);
});

function shutdown() {
  console.log("Shutting down GC Wisp Relay…");
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
