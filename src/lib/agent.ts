import {
  AgentRequest,
  AgentResponse,
  ApplicationKit,
  FitScoreResult,
  RoleAudit,
  TraceStep,
} from "./schemas";
import {
  AGENT_TOOL_DECLARATIONS,
  executeAnalyzeRoleAndRedFlags,
  executeBuildApplicationKit,
  executeScoreCandidateFit,
} from "./tools";

const MAX_STEPS = 6;

/**
 * Runs the bounded agentic tool-calling loop.
 * Operates purely in-memory and stateless (compatible with Vercel serverless).
 */
export async function runAgentLoop(request: AgentRequest): Promise<AgentResponse> {
  const traceLogs: TraceStep[] = [];
  let roleAudit: RoleAudit | undefined;
  let fitScore: FitScoreResult | undefined;
  let applicationKit: ApplicationKit | undefined;
  let agentSummary: string | undefined;

  const apiKey = process.env.GEMINI_API_KEY?.trim();

  // If GEMINI_API_KEY is configured, run autonomous tool loop with @google/genai
  if (apiKey) {
    try {
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey });
      const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

      const systemInstruction = `You are NaijaApply, an expert job application coach and employment security auditor.
Your goal is to inspect a given job post or broadcast, screen for red flags and scams, assess the candidate's fit, and build a tailored application kit.
You must use your provided domain tools in sequence:
1. First, call 'analyze_role_and_red_flags' with the raw job description.
2. Second, call 'score_candidate_fit' using the extracted required skills and candidate profile.
3. Third, call 'build_application_kit' with the role title, company name, matched skills, candidate profile, and tone.
4. Finally, conclude with a concise summary of your findings and counsel for the applicant.`;

      // We maintain conversation contents
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const contents: any[] = [
        {
          role: "user",
          parts: [
            {
              text: `Job Description / Broadcast:\n${request.jobDescription}\n\nCandidate Background:\n${request.candidateProfile}\n\nDesired Tone:\n${request.tone || "Professional"}`,
            },
          ],
        },
      ];

      let step = 0;
      while (step < MAX_STEPS) {
        step++;
        const startTime = Date.now();

        // Call the model with tool declarations
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const response: any = await ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction,
            temperature: 0.2,
            tools: [{ functionDeclarations: AGENT_TOOL_DECLARATIONS as never }],
          },
        });

        const candidate = response.candidates?.[0];
        const contentParts = candidate?.content?.parts || [];

        // Check for function calls
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const functionCalls = contentParts.filter((p: any) => p.functionCall);

        if (functionCalls.length === 0) {
          // No more function calls, capture final text
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const textParts = contentParts.filter((p: any) => p.text).map((p: any) => p.text);
          if (textParts.length > 0) {
            agentSummary = textParts.join("\n");
          }
          break;
        }

        // Add assistant response to contents history
        contents.push(candidate.content);

        // Execute each function call returned by the model
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const functionResponseParts: any[] = [];

        for (const callPart of functionCalls) {
          const fn = callPart.functionCall;
          const fnName = fn.name;
          const fnArgs = fn.args || {};

          let toolResult: unknown;
          let outputSummary = "";

          try {
            if (fnName === "analyze_role_and_red_flags") {
              const audit = await executeAnalyzeRoleAndRedFlags({
                jobDescription: fnArgs.jobDescription || request.jobDescription,
              });
              roleAudit = audit;
              toolResult = audit;
              outputSummary = `Role: "${audit.roleTitle}" | Risk: ${audit.riskRating} | ${audit.requiredSkills.length} skills extracted | ${audit.redFlags.length} red flags found`;
            } else if (fnName === "score_candidate_fit") {
              const fit = await executeScoreCandidateFit({
                requiredSkills: fnArgs.requiredSkills || roleAudit?.requiredSkills || ["Communication"],
                candidateSkillsAndExperience: fnArgs.candidateSkillsAndExperience || request.candidateProfile,
                experienceLevel: fnArgs.experienceLevel || roleAudit?.experienceLevel,
              });
              fitScore = fit;
              toolResult = fit;
              outputSummary = `Fit Score: ${fit.score}% (${fit.fitTier}) | Matched: ${fit.matchedSkills.length} | Gaps: ${fit.missingGaps.length}`;
            } else if (fnName === "build_application_kit") {
              const kit = await executeBuildApplicationKit({
                roleTitle: fnArgs.roleTitle || roleAudit?.roleTitle || "Target Role",
                companyName: fnArgs.companyName || roleAudit?.companyName,
                matchedSkills: fnArgs.matchedSkills || fitScore?.matchedSkills || [],
                candidateProfile: fnArgs.candidateProfile || request.candidateProfile,
                tone: fnArgs.tone || request.tone,
                redFlagsDetected: fnArgs.redFlagsDetected ?? roleAudit?.redFlagsDetected ?? false,
              });
              applicationKit = kit;
              toolResult = kit;
              outputSummary = `Application Kit generated (CV Summary, Cover Email: "${kit.coverEmail.subject}", Recruiter DM)`;
            } else {
              toolResult = { error: `Unknown tool: ${fnName}` };
              outputSummary = `Error: Unknown tool invoked`;
            }

            traceLogs.push({
              stepNumber: traceLogs.length + 1,
              toolName: fnName,
              inputSummary: summarizeToolInput(fnName, fnArgs),
              status: "completed",
              outputSummary,
              timestamp: new Date().toISOString(),
              executionTimeMs: Date.now() - startTime,
            });
          } catch (err) {
            const errorMsg = err instanceof Error ? err.message : String(err);
            toolResult = { error: errorMsg };
            traceLogs.push({
              stepNumber: traceLogs.length + 1,
              toolName: fnName,
              inputSummary: summarizeToolInput(fnName, fnArgs),
              status: "error",
              outputSummary: `Execution error: ${errorMsg}`,
              timestamp: new Date().toISOString(),
              executionTimeMs: Date.now() - startTime,
            });
          }

          functionResponseParts.push({
            functionResponse: {
              name: fnName,
              response: { result: toolResult },
            },
          });
        }

        // Add function execution results to contents history
        contents.push({
          role: "user",
          parts: functionResponseParts,
        });
      }
    } catch (llmError) {
      console.warn("LLM tool execution experienced an error, falling back to deterministic orchestration:", llmError);
      // Fallback seamlessly to deterministic pipeline if network/LLM error occurred
    }
  }

  // If any tool was not completed (e.g. no GEMINI_API_KEY, fallback, or incomplete loop),
  // deterministically run missing tools to guarantee complete application kit and full trace
  if (!roleAudit) {
    const tStart = Date.now();
    roleAudit = await executeAnalyzeRoleAndRedFlags({
      jobDescription: request.jobDescription,
    });
    traceLogs.push({
      stepNumber: traceLogs.length + 1,
      toolName: "analyze_role_and_red_flags",
      inputSummary: `jobDescription: "${request.jobDescription.slice(0, 80).replace(/\n/g, " ")}..."`,
      status: "completed",
      outputSummary: `Role: "${roleAudit.roleTitle}" | Risk: ${roleAudit.riskRating} | ${roleAudit.requiredSkills.length} skills extracted | ${roleAudit.redFlags.length} red flags found`,
      timestamp: new Date().toISOString(),
      executionTimeMs: Date.now() - tStart,
    });
  }

  if (!fitScore) {
    const tStart = Date.now();
    fitScore = await executeScoreCandidateFit({
      requiredSkills: roleAudit.requiredSkills,
      candidateSkillsAndExperience: request.candidateProfile,
      experienceLevel: roleAudit.experienceLevel,
    });
    traceLogs.push({
      stepNumber: traceLogs.length + 1,
      toolName: "score_candidate_fit",
      inputSummary: `skills: [${roleAudit.requiredSkills.join(", ")}] | candidate profile: "${request.candidateProfile.slice(0, 60).replace(/\n/g, " ")}..."`,
      status: "completed",
      outputSummary: `Fit Score: ${fitScore.score}% (${fitScore.fitTier}) | Matched: ${fitScore.matchedSkills.join(", ") || "None"} | Gaps: ${fitScore.missingGaps.join(", ") || "None"}`,
      timestamp: new Date().toISOString(),
      executionTimeMs: Date.now() - tStart,
    });
  }

  if (!applicationKit) {
    const tStart = Date.now();
    applicationKit = await executeBuildApplicationKit({
      roleTitle: roleAudit.roleTitle,
      companyName: roleAudit.companyName,
      matchedSkills: fitScore.matchedSkills,
      candidateProfile: request.candidateProfile,
      tone: request.tone || "Professional",
      redFlagsDetected: roleAudit.redFlagsDetected,
    });
    traceLogs.push({
      stepNumber: traceLogs.length + 1,
      toolName: "build_application_kit",
      inputSummary: `roleTitle: "${roleAudit.roleTitle}" | matchedSkills: [${fitScore.matchedSkills.join(", ")}] | tone: "${request.tone || "Professional"}"`,
      status: "completed",
      outputSummary: `Application Kit generated (CV Summary, Cover Email: "${applicationKit.coverEmail.subject}", Recruiter DM)`,
      timestamp: new Date().toISOString(),
      executionTimeMs: Date.now() - tStart,
    });
  }

  if (!agentSummary) {
    agentSummary = roleAudit.redFlagsDetected
      ? `Analysis complete. Warning: ${roleAudit.redFlags.length} security red flag(s) were identified in this posting. Do NOT send money or unverified credentials. If proceeding, review the safety alert notes.`
      : `Application audit complete for "${roleAudit.roleTitle}". Candidate fit evaluated at ${fitScore.score}% (${fitScore.fitTier}). Tailored application kit generated successfully.`;
  }

  return {
    success: true,
    roleAudit,
    fitScore,
    applicationKit,
    traceLogs,
    totalSteps: traceLogs.length,
    agentSummary,
  };
}

function summarizeToolInput(toolName: string, args: Record<string, unknown>): string {
  if (toolName === "analyze_role_and_red_flags") {
    const jd = String(args.jobDescription || "");
    return `jobDescription: "${jd.slice(0, 75).replace(/\n/g, " ")}..."`;
  }
  if (toolName === "score_candidate_fit") {
    const skills = Array.isArray(args.requiredSkills) ? args.requiredSkills.join(", ") : "skills";
    return `requiredSkills: [${skills}]`;
  }
  if (toolName === "build_application_kit") {
    return `roleTitle: "${args.roleTitle || "Target"}", tone: "${args.tone || "Professional"}"`;
  }
  return JSON.stringify(args).slice(0, 80);
}
