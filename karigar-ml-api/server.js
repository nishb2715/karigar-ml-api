import express from "express";
import cors    from "cors";
import dotenv  from "dotenv";
import aiRoutes     from "./routes/ai.js";
import { rateLimiter } from "./middleware/rateLimiter.js";

dotenv.config();

if (!process.env.GROQ_API_KEY) {
  console.error("❌  GROQ_API_KEY missing. Copy .env.example → .env and add your key.");
  process.exit(1);
}

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ───────────────────────────────
app.use(cors());
app.use(express.json());
app.use("/api", rateLimiter);   // rate-limit all AI routes

// ── Routes ───────────────────────────────────
app.use("/api", aiRoutes);

// ── Health / docs ────────────────────────────
app.get("/", (_, res) => {
  res.json({
    service: "KarigarConnect ML API",
    status:  "running ✅",
    model:   "llama3-8b-8192 via Groq",
    endpoints: {
      "POST /api/recommend":  "AI gift recommender  — body: { query }",
      "POST /api/autotag":    "Auto-tag a product   — body: { productName, description }",
      "POST /api/search":     "Semantic search      — body: { query }",
      "POST /api/summarize":  "Vendor summary gen   — body: { vendorId }",
    },
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀  KarigarConnect ML API → http://localhost:${PORT}`);
  console.log(`📋  Docs                  → http://localhost:${PORT}/\n`);
});
