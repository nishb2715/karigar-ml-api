// Simple in-memory rate limiter
// Limits each IP to 30 requests per minute
// In production: use redis-based rate limiter

const requests = new Map();
const WINDOW_MS  = 60 * 1000; // 1 minute
const MAX_REQ    = 30;

export const rateLimiter = (req, res, next) => {
  const ip  = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const log = requests.get(ip) || [];

  // Drop entries older than the window
  const recent = log.filter((t) => now - t < WINDOW_MS);

  if (recent.length >= MAX_REQ) {
    return res.status(429).json({
      error: "Too many requests — slow down",
      retryAfter: `${Math.ceil(WINDOW_MS / 1000)}s`,
    });
  }

  recent.push(now);
  requests.set(ip, recent);
  next();
};
