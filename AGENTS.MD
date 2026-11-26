# AGENTS.md — Architecture & Coding Conventions

## 1. Tech Stack & Runtime Constraints
- **Framework:** Next.js (App Router, TypeScript, React)
- **Styling:** Tailwind CSS (clean, accessible, responsive layout)
- **Validation:** Zod (`zod`) for strict schema validation of API payloads and tool inputs/outputs
- **AI SDK:** `@google/genai` (server-side only in `src/lib/agent.ts` and `src/app/api/agent/route.ts` — NEVER import or expose `GEMINI_API_KEY` in client components)
- **Deployment Target:** Vercel Serverless Functions (`maxDuration = 30` exported from `src/app/api/agent/route.ts`).
- **Filesystem Rule:** **DO NOT** read or write local JSON/text files at runtime (`fs.writeFileSync`, etc.). Everything must remain 100% stateless in memory per request so Vercel serverless execution never fails.

## 2. Directory Structure
```text
job-coach-agent/
├── PRD.md
├── AGENTS.md
├── package.json
├── next.config.ts
├── .env.example
├── .gitignore
├── README.md
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx                 # Main interactive UI (inputs, presets, trace viewer, copyable outputs)
    │   └── api/
    │       └── agent/
    │           └── route.ts         # POST endpoint running the bounded agent loop
    ├── components/
    │   ├── AgentTrace.tsx           # Visualizes [Agent Action] tool calls & step count
    │   └── ApplicationKitView.tsx   # Displays Role Audit, Fit Score, Red Flags, and Copy cards
    └── lib/
        ├── schemas.ts               # Zod schemas & TypeScript types for requests, tools, and trace logs
        ├── tools.ts                 # Tool declarations + deterministic execution handlers
        ├── agent.ts                 # Explicit tool-calling loop with maxSteps=6 safety guard
        └── presets.ts               # Built-in sample job posts & candidate profiles for 1-click demos