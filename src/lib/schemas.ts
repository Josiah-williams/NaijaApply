import { z } from "zod";

export const ToneSchema = z.enum(["Professional", "Concise & Direct", "Warm & Enthusiastic"]).default("Professional");
export type Tone = z.infer<typeof ToneSchema>;

// Agent Request schema
export const AgentRequestSchema = z.object({
  jobDescription: z.string().min(10, "Job description must be at least 10 characters long"),
  candidateProfile: z.string().min(10, "Candidate profile must be at least 10 characters long"),
  tone: ToneSchema.optional().default("Professional"),
});
export type AgentRequest = z.infer<typeof AgentRequestSchema>;

// Tool 1: analyze_role_and_red_flags
export const AnalyzeRoleInputSchema = z.object({
  jobDescription: z.string().describe("The raw job description or forwarded broadcast text"),
});
export type AnalyzeRoleInput = z.infer<typeof AnalyzeRoleInputSchema>;

export const RedFlagItemSchema = z.object({
  severity: z.enum(["high", "medium", "low"]),
  category: z.string().describe("e.g., Upfront Fee, Vague Identity, Unrealistic Compensation, Suspicious Contact"),
  description: z.string(),
});
export type RedFlagItem = z.infer<typeof RedFlagItemSchema>;

export const RoleAuditSchema = z.object({
  roleTitle: z.string(),
  companyName: z.string().optional(),
  workMode: z.enum(["remote", "hybrid", "onsite", "unspecified"]),
  experienceLevel: z.string(),
  requiredSkills: z.array(z.string()),
  preferredSkills: z.array(z.string()).default([]),
  redFlagsDetected: z.boolean(),
  redFlags: z.array(RedFlagItemSchema).default([]),
  riskRating: z.enum(["Safe", "Caution", "High Risk"]),
  summary: z.string(),
});
export type RoleAudit = z.infer<typeof RoleAuditSchema>;

// Tool 2: score_candidate_fit
export const ScoreCandidateFitInputSchema = z.object({
  requiredSkills: z.array(z.string()).describe("List of extracted required or core skills for the role"),
  candidateSkillsAndExperience: z.string().describe("The candidate's stated background, skills, and past roles"),
  experienceLevel: z.string().optional().describe("Expected experience level (e.g., Junior, Mid, Senior, Entry/NYSC)"),
});
export type ScoreCandidateFitInput = z.infer<typeof ScoreCandidateFitInputSchema>;

export const FitScoreResultSchema = z.object({
  score: z.number().min(0).max(100),
  fitTier: z.enum(["Strong Match", "Moderate Match", "Reach / Growth Opportunity", "Low Match"]),
  matchedSkills: z.array(z.string()),
  missingGaps: z.array(z.string()),
  standoutStrengths: z.array(z.string()),
  recommendations: z.array(z.string()),
});
export type FitScoreResult = z.infer<typeof FitScoreResultSchema>;

// Tool 3: build_application_kit
export const BuildApplicationKitInputSchema = z.object({
  roleTitle: z.string(),
  companyName: z.string().optional(),
  matchedSkills: z.array(z.string()),
  candidateProfile: z.string(),
  tone: ToneSchema.optional().default("Professional"),
  redFlagsDetected: z.boolean().optional().default(false),
  safetyWarningNote: z.string().optional(),
});
export type BuildApplicationKitInput = z.infer<typeof BuildApplicationKitInputSchema>;

export const ApplicationKitSchema = z.object({
  cvSummary: z.string().describe("Ready-to-paste 3-4 line professional profile summary tailored to the role"),
  coverEmail: z.object({
    subject: z.string(),
    body: z.string(),
  }),
  recruiterDm: z.string().describe("Short WhatsApp/LinkedIn outreach message under 60 words"),
  safetyWarningNote: z.string().optional().describe("Warning note if red flags were detected"),
});
export type ApplicationKit = z.infer<typeof ApplicationKitSchema>;

// Trace log schema
export const TraceStepSchema = z.object({
  stepNumber: z.number(),
  toolName: z.string(),
  inputSummary: z.string(),
  status: z.enum(["running", "completed", "error"]),
  outputSummary: z.string().optional(),
  timestamp: z.string(),
  executionTimeMs: z.number().optional(),
});
export type TraceStep = z.infer<typeof TraceStepSchema>;

// Final response schema
export const AgentResponseSchema = z.object({
  success: z.boolean(),
  roleAudit: RoleAuditSchema.optional(),
  fitScore: FitScoreResultSchema.optional(),
  applicationKit: ApplicationKitSchema.optional(),
  traceLogs: z.array(TraceStepSchema),
  totalSteps: z.number(),
  agentSummary: z.string().optional(),
  error: z.string().optional(),
});
export type AgentResponse = z.infer<typeof AgentResponseSchema>;
