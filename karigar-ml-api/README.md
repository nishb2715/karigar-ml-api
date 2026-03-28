# KarigarConnect — ML API 🤖
### Groq-powered AI features for the artisan discovery platform

---

## Folder Structure

```
karigar-ml-api/
│
├── server.js                  ← Entry point (Express)
├── package.json
├── .env.example               ← Copy to .env, add your key
├── .gitignore
├── render.yaml                ← Render deployment config
│
├── data/
│   └── vendors.js             ← Vendor catalog (the "database" AI reasons over)
│
├── routes/
│   └── ai.js                  ← All 4 API route definitions
│
├── controllers/
│   └── aiController.js        ← All AI logic (Groq calls, prompt engineering)
│
└── middleware/
    └── rateLimiter.js         ← Simple IP-based rate limiter
```

---

## API Endpoints

| Method | Endpoint | Feature | Body |
|--------|----------|---------|------|
| POST | `/api/recommend` | 🎁 Gift recommender | `{ "query": "gift under ₹500 for my mom" }` |
| POST | `/api/autotag` | 🏷️ Auto-tag product | `{ "productName": "...", "description": "..." }` |
| POST | `/api/search` | 🔍 Semantic search | `{ "query": "eco friendly under 1000" }` |
| POST | `/api/summarize` | 📝 Vendor summary | `{ "vendorId": "v1" }` |
| GET | `/` | ✅ Health check | — |

---

## Step 1 — Get your FREE Groq API key

1. Go to → **https://console.groq.com**
2. Sign up (free, no card needed)
3. Click **API Keys** → **Create API Key**
4. Copy the key (starts with `gsk_...`)

> Groq is free and extremely fast (runs Llama3 at 500+ tokens/sec)

---

## Step 2 — Run locally

```bash
# 1. Clone / navigate to folder
cd karigar-ml-api

# 2. Install dependencies
npm install

# 3. Create your .env file
cp .env.example .env

# 4. Open .env and paste your key
#    GROQ_API_KEY=gsk_your_key_here

# 5. Start the server
npm run dev
```

You'll see:
```
🚀  KarigarConnect ML API → http://localhost:5000
```

---

## Step 3 — Test each endpoint

### Gift Recommender
```bash
curl -X POST http://localhost:5000/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"query": "gift under 500 rupees for my mom who likes handmade things"}'
```

Expected response:
```json
{
  "query": "gift under 500 rupees for my mom who likes handmade things",
  "totalMatches": 3,
  "results": [
    {
      "id": "v1",
      "name": "Kamla Devi",
      "craft": "Terracotta Pottery",
      "matchScore": 95,
      "aiReason": "Terracotta diyas and planters are popular handmade gifts well within ₹500",
      ...
    }
  ]
}
```

---

### Auto-Tagger
```bash
curl -X POST http://localhost:5000/api/autotag \
  -H "Content-Type: application/json" \
  -d '{"productName": "Terracotta diya set", "description": "Handmade clay diyas painted with natural colours, perfect for Diwali gifting, set of 6"}'
```

Expected response:
```json
{
  "tags": ["handmade", "diwali", "gifting", "terracotta", "home decor", "eco-friendly", "under 500", "clay"]
}
```

---

### Semantic Search
```bash
curl -X POST http://localhost:5000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "eco friendly cotton products from Rajasthan"}'
```

---

### Vendor Summary
```bash
curl -X POST http://localhost:5000/api/summarize \
  -H "Content-Type: application/json" \
  -d '{"vendorId": "v1"}'
```

---

## Step 4 — Deploy to Render (free, 5 minutes)

### 4a. Push code to GitHub
```bash
# In karigar-ml-api folder
git init
git add .
git commit -m "Initial ML API"

# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/karigar-ml-api.git
git push -u origin main
```

### 4b. Deploy on Render
1. Go to → **https://render.com** → Sign up free
2. Click **New** → **Web Service**
3. Connect your GitHub repo
4. Render auto-detects `render.yaml` — settings fill in automatically
5. Scroll to **Environment Variables**
6. Add: `GROQ_API_KEY` = `gsk_your_key_here`
7. Click **Create Web Service**
8. Wait ~2 minutes → you get a live URL like:
   ```
   https://karigar-ml-api.onrender.com
   ```

### 4c. Test your live deployment
```bash
curl https://karigar-ml-api.onrender.com/

curl -X POST https://karigar-ml-api.onrender.com/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"query": "wedding gift under 2000"}'
```

> ⚠️ Free Render instances sleep after 15 min of inactivity.
> First request after sleep takes ~30 seconds. Fine for a hackathon demo.

---

## Changing the AI model

In `controllers/aiController.js`, change the `model` field:

| Model | Speed | Quality | Best for |
|-------|-------|---------|----------|
| `llama3-8b-8192` | ⚡ Fastest | Good | Default — use this |
| `mixtral-8x7b-32768` | Fast | Better | If results feel off |
| `llama3-70b-8192` | Slower | Best | If you want top quality |

All are free on Groq.

---

## Adding more vendors

Open `data/vendors.js` and add to the `vendors` array:

```js
{
  id: "v7",
  name: "Your Vendor Name",
  craft: "Their Craft",
  location: "City, State",
  bio: "Short bio about them.",
  priceRange: { min: 200, max: 1000 },
  tags: ["tag1", "tag2", "gifting", "handmade"],
  products: [
    { name: "Product name", price: 300 },
  ],
},
```

The AI instantly picks them up — no retraining, no code change.

---

## How the AI works (for your presentation)

```
User query: "gift under ₹500 for my mom"
      ↓
We build a prompt with:
  - The full vendor catalog (as text)
  - The user's query
  - Strict JSON output rules
      ↓
Groq runs Llama3 (in ~0.5 seconds)
      ↓
Returns: [{ vendorId, matchScore, reason }]
      ↓
We enrich with full vendor data
      ↓
Frontend receives ranked artisan cards
```

**Zero model training. Zero datasets. Pure prompt engineering.**
The "intelligence" is in how we structure the catalog and the output format.
