import { Hono } from "hono";
import { cors } from "hono/cors";
import { routes } from "./routes/routes";

const app = new Hono();

// Performance logging middleware
app.use("*", async (c, next) => {
  const start = Date.now();
  await next();
  const durationMs = Date.now() - start;

  const method = c.req.method;
  const path = c.req.path;

  // Format duration
  let durationFormatted = "";
  if (durationMs < 1000) {
    durationFormatted = `${durationMs}ms`;
  } else if (durationMs < 60000) {
    durationFormatted = `${(durationMs / 1000).toFixed(2)}s`;
  } else {
    durationFormatted = `${(durationMs / 60000).toFixed(2)}min`;
  }

  // Color codes
  const colorReset = "\x1b[0m";
  const colorGreen = "\x1b[32m";
  const colorYellow = "\x1b[33m";
  const colorRed = "\x1b[31m";
  const colorCyan = "\x1b[36m";

  let color = colorGreen;
  if (durationMs > 1000 && durationMs <= 3000) color = colorYellow;
  if (durationMs > 3000) color = colorRed;

  console.log(
    `${color}[${method}] ${path} - ${durationFormatted}${colorReset}`
  );
});

// CORS middleware dengan konfigurasi yang tepat untuk cookies
app.use(
  "*",
  cors({
    origin: (origin, c) => {
      const allowedOrigins = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
      ];

      if (process.env.NODE_ENV === "production") {
        allowedOrigins.push(
          "https://yourdomain.com",
          "https://www.yourdomain.com"
        );
      }

      // Allow requests without origin (same-origin requests)
      if (!origin) return "*";

      return allowedOrigins.includes(origin) ? origin : null;
    },
    credentials: true,
    allowHeaders: [
      "Origin",
      "Content-Type",
      "Accept",
      "Authorization",
      "X-Requested-With",
      "X-Request-ID",
    ],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    exposeHeaders: [
      "X-Request-ID",
      "X-RateLimit-Limit",
      "X-RateLimit-Remaining",
      "X-RateLimit-Reset",
      "API-Version",
    ],
  })
);

app.use("*", async (c, next) => {
  const requestId = crypto.randomUUID();
  c.header("X-Request-ID", requestId);

  await next();
});

app.use("*", async (c, next) => {
  await next();

  c.header("X-RateLimit-Limit", "1000");
  c.header("X-RateLimit-Remaining", "999");
  c.header(
    "X-RateLimit-Reset",
    Math.floor(Date.now() / 1000 + 3600).toString()
  );
});

// API versioning header
app.use("/api/*", async (c, next) => {
  await next();
  c.header("API-Version", "v1");
});

// Mount routes
app.route("/api", routes);

// Health check dengan custom headers
app.get("/health", (c) => {
  c.header("Cache-Control", "no-cache");
  c.header("X-Health-Check", "ok");

  return c.json({
    statusCode: 200,
    message: "Service is healthy",
    data: {
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      status: "ok",
    },
  });
});

export default app;