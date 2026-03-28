import Groq from "groq-sdk";
import { vendors, buildCatalogString, getVendorById } from "../data/vendors.js";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Helper: call Groq and always return parsed JSON
const askGroq = async (systemPrompt, userMessage, maxTokens = 600) => {
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",  // free, fast — swap to mixtral-8x7b-32768 for better quality
    max_tokens: maxTokens,
    temperature: 0.3,           // low = more consistent JSON output
    messages: [
      { role: "system",  content: systemPrompt },
      { role: "user",    content: userMessage  },
    ],
  });

  const raw = completion.choices[0].message.content.trim();
  // Strip markdown fences if model adds them
  const clean = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
};

// ─────────────────────────────────────────────────────────────
// FEATURE 1 — GIFT RECOMMENDER
// POST /api/recommend
// Body:  { "query": "gift under ₹500 for my mom" }
// Returns: ranked list of matched vendors with AI reasoning
// ─────────────────────────────────────────────────────────────
export const recommendGift = async (req, res) => {
  const { query } = req.body;

  if (!query || query.trim().length < 3) {
    return res.status(400).json({ error: "query is required (min 3 chars)" });
  }

  const systemPrompt = `You are a gift recommendation engine for KarigarConnect — an Indian platform connecting buyers with local artisans.

VENDOR CATALOG:
${buildCatalogString()}

RULES:
- Return ONLY a JSON array, no explanation, no markdown
- Pick 2–4 vendors that best match the user's request
- Consider: budget, recipient, occasion, craft preference, location if mentioned
- Sort by relevance (best match first)

RESPONSE FORMAT (strict JSON array, nothing else):
[
  { "vendorId": "v1", "matchScore": 95, "reason": "One sentence why this matches" },
  { "vendorId": "v3", "matchScore": 80, "reason": "One sentence why this matches" }
]`;

  try {
    const matches = await askGroq(systemPrompt, query);

    // Enrich with full vendor data
    const results = matches
      .map((m) => {
        const vendor = getVendorById(m.vendorId);
        if (!vendor) return null;
        return { ...vendor, matchScore: m.matchScore, aiReason: m.reason };
      })
      .filter(Boolean);

    res.json({ query, totalMatches: results.length, results });
  } catch (err) {
    console.error("recommendGift error:", err.message);
    res.status(500).json({ error: "AI call failed", detail: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// FEATURE 2 — AUTO-TAGGER
// POST /api/autotag
// Body:  { "productName": "Terracotta diya", "description": "..." }
// Returns: { tags: ["handmade", "gifting", "diwali", ...] }
// ─────────────────────────────────────────────────────────────
export const autoTag = async (req, res) => {
  const { productName, description } = req.body;

  if (!productName || !description) {
    return res.status(400).json({ error: "productName and description are required" });
  }

  const systemPrompt = `You are a product tagger for an Indian artisan marketplace.
Given a product name and description, generate relevant search tags.

RULES:
- Return ONLY a JSON object, no explanation, no markdown
- Generate 6–10 tags (lowercase, English, single words or short phrases)
- Cover: craft type, use case, recipient, occasion, material, price hint if clear

RESPONSE FORMAT:
{ "tags": ["handmade", "gifting", "diwali", "home decor", "terracotta", "under 500"] }`;

  try {
    const result = await askGroq(
      systemPrompt,
      `Product: ${productName}\nDescription: ${description}`,
      200
    );
    res.json(result);
  } catch (err) {
    console.error("autoTag error:", err.message);
    res.status(500).json({ error: "Tagging failed", detail: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// FEATURE 3 — VENDOR SEARCH (semantic filter)
// POST /api/search
// Body:  { "query": "eco friendly gifts under 1000" }
// Returns: filtered + scored vendor list
// ─────────────────────────────────────────────────────────────
export const searchVendors = async (req, res) => {
  const { query } = req.body;

  if (!query || query.trim().length < 2) {
    return res.status(400).json({ error: "query is required" });
  }

  const systemPrompt = `You are a search engine for an Indian artisan marketplace.

VENDOR CATALOG:
${buildCatalogString()}

RULES:
- Return ONLY a JSON array of vendor IDs that match the search query
- Include any vendor where the query matches craft, tags, location, or price range
- Return empty array [] if nothing matches
- No explanation, no markdown

RESPONSE FORMAT:
["v1", "v3", "v5"]`;

  try {
    const matchedIds = await askGroq(systemPrompt, query, 100);

    const results = matchedIds
      .map((id) => getVendorById(id))
      .filter(Boolean);

    res.json({ query, totalResults: results.length, results });
  } catch (err) {
    console.error("searchVendors error:", err.message);
    res.status(500).json({ error: "Search failed", detail: err.message });
  }
};

// ─────────────────────────────────────────────────────────────
// BONUS — VENDOR SUMMARY GENERATOR
// POST /api/summarize
// Body:  { "vendorId": "v1" }
// Returns: { summary: "..." } — a 2-line human-readable pitch
// ─────────────────────────────────────────────────────────────
export const summarizeVendor = async (req, res) => {
  const vendor = getVendorById(req.body.vendorId);
  if (!vendor) return res.status(404).json({ error: "Vendor not found" });

  const systemPrompt = `You write short, warm, emotionally resonant vendor descriptions for an artisan marketplace.
Write exactly 2 sentences. No markdown. Focus on the human story and what makes this vendor special.`;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama3-8b-8192",
      max_tokens: 120,
      temperature: 0.7,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Vendor: ${vendor.name}, ${vendor.craft}, ${vendor.location}. Bio: ${vendor.bio}`,
        },
      ],
    });
    const summary = completion.choices[0].message.content.trim();
    res.json({ vendorId: vendor.id, vendorName: vendor.name, summary });
  } catch (err) {
    console.error("summarizeVendor error:", err.message);
    res.status(500).json({ error: "Summary failed", detail: err.message });
  }
};
