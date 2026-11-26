# NaijaApply — Job & Opportunity Application Coach

**NaijaApply** is a stateless, agentic web application built with Next.js (App Router) and TypeScript, designed for zero-friction deployment on Vercel. It turns raw job descriptions (or forwarded WhatsApp/LinkedIn job broadcasts) and candidate backgrounds into vetted, tailored application kits—complete with scam red-flag checks, skill-gap scoring, a tailored CV summary, a concise cover email, and a ready-to-send recruiter DM.

---

## 🌟 Key Features

1. **Autonomous Tool Selection & Chaining**
   - Explicit multi-step agent reasoning loop executed server-side at `/api/agent`.
   - The agent inspects intermediate outputs from each tool before proceeding to the next step.
   - Enforces a strict `maxSteps = 6` safety guardrail to prevent runaway loops or budget exhaustion.

2. **Three Deterministic Domain Tools**
   - **`analyze_role_and_red_flags`**: Extracts role title, company name, work mode (remote/hybrid/onsite), required skills, and experience level. Audits the post against scam indicators (upfront fees, hidden company identity, unrealistic compensation guarantees, and evasive WhatsApp/Telegram-only contact methods).
   - **`score_candidate_fit`**: Compares candidate experience against extracted requirements to calculate a deterministic fit score (`0–100`), fit tier (`Strong Match`, `Moderate Match`, `Reach / Growth Opportunity`, `Low Match`), matched strengths, and missing skill gaps.
   - **`build_application_kit`**: Generates a grounded 3–4 line professional CV summary, a concise cover email, and a recruiter DM (< 60 words for WhatsApp / LinkedIn). When red flags are detected, it includes an explicit safety alert warning advising caution.

3. **Live Agent Execution Trace**
   - Real-time step-by-step trace viewer in the UI displaying tool names, input summaries, execution times (ms), and structured outputs.

4. **1-Click Interactive Demo Presets**
   - **Legitimate Remote Frontend Engineer**: Validates high-match tech role with clean corporate requirements.
   - **Entry-Level Operations / NYSC Associate**: Evaluates entry-level / NYSC logistics role with skill-gap recommendations.
   - **Suspicious WhatsApp Job Broadcast (Red Flag Test)**: Demonstrates fraud detection (N6,500 vetting fee, hidden company name, unrealistic compensation).

5. **100% Stateless & Vercel Serverless Ready**
   - Zero filesystem reads/writes at runtime (`fs` is never used during request handling).
   - Serverless function timeout configured with `export const maxDuration = 30`.

---

## 🏗️ Architecture & Project Structure

```text
job-coach-agent/
├── PRD.md                       # Product Requirements Document
├── AGENTS.md                    # Architecture & coding conventions
├── package.json                 # Dependencies (Next.js 15, React 19, @google/genai, Zod, Tailwind)
├── next.config.ts               # Next.js configuration
├── tsconfig.json                # Strict TypeScript configuration
├── tailwind.config.ts           # Tailwind CSS styling configuration
├── .env.example                 # Environment variables template
├── README.md                    # Project documentation
└── src/
    ├── app/
    │   ├── layout.tsx           # Root layout with metadata and styles
    │   ├── page.tsx             # Interactive UI (presets, form, trace viewer, copyable kit)
    │   ├── globals.css          # Tailwind CSS styles
    │   └── api/
    │       └── agent/
    │           └── route.ts     # POST /api/agent serverless endpoint (maxDuration = 30)
    ├── components/
    │   ├── AgentTrace.tsx       # Live trace log visualizer (tool actions, step times, inputs/outputs)
    │   └── ApplicationKitView.tsx # Role audit, risk rating, fit score badge, copyable cards
    └── lib/
        ├── schemas.ts           # Zod validation schemas and TypeScript types
        ├── tools.ts             # Tool declarations & deterministic execution handlers
        ├── agent.ts             # Bounded multi-step agent loop (maxSteps = 6, @google/genai)
        └── presets.ts           # 3 built-in demo presets for quick evaluation
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js `v20+` or `v24+`
- npm `v10+`
- A Google Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

### 1. Installation
```bash
git clone <repo-url>
cd job-coach-agent
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Open `.env` and configure your API key:
```env
GEMINI_API_KEY="your-gemini-api-key-here"
```

*(Optional: specify model override, defaults to `gemini-3.5-flash-lite`)*
```env
GEMINI_MODEL="gemini-3.5-flash-lite"
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
npm run build
npm run start
```

---

## 🧪 Testing the Agent Endpoint via Terminal

You can test `/api/agent` directly from the command line using `curl`:

```bash
curl -X POST http://localhost:3000/api/agent \
  -H "Content-Type: application/json" \
  -d '{
    "jobDescription": "Company: PaySphere. Role: Senior Frontend Engineer (Next.js, TypeScript). 100% Remote. Requirements: 4+ years React, Tailwind, REST APIs.",
    "candidateProfile": "Tunde Bakare. 4 years experience with React, Next.js, TypeScript, Tailwind CSS. Built fintech payment dashboards.",
    "tone": "Professional"
  }'
```

---

## ☁️ Vercel Deployment Instructions

1. **Push your repository** to GitHub, GitLab, or Bitbucket.
2. **Import project into Vercel**:
   - Go to [Vercel Dashboard](https://vercel.com/new).
   - Select your `job-coach-agent` repository.
   - Framework Preset will automatically detect **Next.js**.
3. **Configure Environment Variables in Vercel**:
   - Add `GEMINI_API_KEY` under **Settings > Environment Variables**.
   - *(Optional)* Add `GEMINI_MODEL` (e.g. `gemini-3.5-flash-lite`).
4. **Deploy**:
   - Click **Deploy**.
   - Vercel will run `npm run build` and provision serverless functions with `maxDuration = 30`.
   - The app will be live with zero runtime filesystem dependencies.
