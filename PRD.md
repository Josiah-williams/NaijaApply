# Product Requirements Document (PRD): NaijaApply — Job & Opportunity Application Coach

## 1. Overview
**NaijaApply** is a stateless, agentic web application built with Next.js (App Router) and TypeScript, designed for zero-friction deployment on Vercel. It helps job seekers, NYSC graduates, interns, and remote workers turn raw job descriptions (or forwarded WhatsApp/LinkedIn job broadcasts) and a brief summary of their background into a vetted, tailored application kit—complete with red-flag checks, skill-gap scoring, a tailored CV summary, a concise cover email, and a ready-to-send recruiter DM.

## 2. Problem Statement
Applicants regularly encounter vague or sketchy job broadcasts alongside intense competition for legitimate local and remote roles. Manually screening listings for red flags, matching skills against requirements, and rewriting cover emails and WhatsApp/LinkedIn pitches for every application is slow and error-prone. A single generic LLM reply often hallucinates qualifications or skips structured checks.

## 3. Core Agentic Capabilities
Unlike a single-turn prompt wrapper, NaijaApply executes an explicit multi-step reasoning and tool-calling loop on the server (`/api/agent`) with visible step-by-step trace logs returned to the UI:
1. **Autonomous Tool Selection & Chaining:** Given a job post and candidate profile, the agent decides which tools to invoke, in what order, and inspects each tool's structured output before proceeding.
2. **Three Deterministic/Structured Domain Tools:**
   - `analyze_role_and_red_flags`: Extracts role title, work mode (remote/hybrid/onsite), required skills, experience level, and flags warning signs (e.g., requests for upfront fees, missing company details, vague responsibilities, unrealistic compensation claims).
   - `score_candidate_fit`: Compares the candidate's stated skills/experience against extracted requirements to compute a deterministic fit score (`0–100`), matched strengths, and missing gaps.
   - `build_application_kit`: Assembles a tailored professional summary, a concise application email, and a short WhatsApp/LinkedIn outreach message grounded strictly in the candidate's actual background (never fabricating experience).
3. **Safety Guardrail (`maxSteps`):** The server-side agent loop enforces a strict `maxSteps` cap (default `6`) and gracefully handles malformed tool arguments or upstream API timeouts.

## 4. User Experience & Interface
- **Stateless & Vercel-Native:** No local file writes (`fs`) or external database required for core functionality; all state lives in the browser session and stateless POST requests to `/api/agent`.
- **Interactive Input Panel:**
  - Textarea for **Job Description / Broadcast** (with 2–3 one-click **Sample Presets**: e.g., *Legitimate Remote Frontend Role*, *Entry-Level Operations / NYSC Role*, and *Suspicious WhatsApp Job Broadcast* to demonstrate red-flag detection).
  - Textarea for **Your Skills & Experience** (plus optional target tone: *Professional*, *Concise & Direct*, or *Warm & Enthusiastic*).
- **Live Agent Execution Trace:** Displays each `[Agent Action]` step (tool name, inputs summary, and status) so users and evaluators can inspect the multi-step reasoning chain.
- **Tabbed / Card Output with One-Click Copy:**
  - **Role Audit & Fit Score:** Fit percentage badge, matched skills, gaps to address, and any red-flag warnings.
  - **CV Summary:** Ready-to-paste 3–4 line profile summary.
  - **Cover Email:** Subject line + concise body.
  - **Recruiter DM:** Short WhatsApp/LinkedIn message under 60 words.

## 5. Non-Goals (Out of Scope for v1)
- User authentication, accounts, or persistent cloud database storage.
- PDF/DOCX file parsing or scraping external job boards by URL.
- Automated email/WhatsApp sending.

## 6. Success Criteria
1. Deploying the GitHub repo to Vercel with `GEMINI_API_KEY` set in Environment Variables works out of the box with zero build or runtime filesystem errors.
2. Submitting a job post triggers at least 2–3 sequential tool calls within `maxSteps`, visible in the UI trace.
3. Red-flag test preset accurately warns the user instead of blindly generating a cover letter.
4. Every generated snippet has a working **Copy** button and responsive mobile/desktop layout.