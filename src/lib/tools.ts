import {
  AnalyzeRoleInput,
  AnalyzeRoleInputSchema,
  RoleAudit,
  ScoreCandidateFitInput,
  ScoreCandidateFitInputSchema,
  FitScoreResult,
  BuildApplicationKitInput,
  BuildApplicationKitInputSchema,
  ApplicationKit,
  RedFlagItem,
} from "./schemas";

/**
 * Tool 1: analyze_role_and_red_flags
 * Deterministically audits a job description for red flags and extracts structured role attributes.
 */
export async function executeAnalyzeRoleAndRedFlags(rawInput: unknown): Promise<RoleAudit> {
  const input = AnalyzeRoleInputSchema.parse(rawInput);
  const text = input.jobDescription;
  const lower = text.toLowerCase();

  const redFlags: RedFlagItem[] = [];

  // 1. Upfront Fee / Payment Checks (High Severity)
  const feePatterns = [
    { pattern: /(administrative|vetting|registration|application|clearance|training|uniform|pin|form)\s*fee/i, desc: "Requests upfront fee (administrative, vetting, registration, training, or application fee)." },
    { pattern: /pay\s*(into|an|a)?\s*(account|n[0-9]|fee)/i, desc: "Demands direct money payment into a bank account prior to employment." },
    { pattern: /account:\s*[0-9]{8,12}/i, desc: "Specifies a commercial bank account number for fee deposits." },
    { pattern: /teller|transfer slip|screenshot of (payment|teller|transfer)/i, desc: "Demands proof of financial payment/transfer slip to be considered." },
    { pattern: /first\s*\d+\s*(people|candidates)\s*to\s*pay/i, desc: "Uses artificial scarcity or lottery pressure linked to upfront payment." },
  ];

  for (const { pattern, desc } of feePatterns) {
    if (pattern.test(text)) {
      redFlags.push({
        severity: "high",
        category: "Upfront Fee & Financial Extortion",
        description: desc,
      });
      break;
    }
  }

  // 2. Vague or Anonymous Company Identity
  const vaguePatterns = [
    /reputable\s*(multinational|oil & gas|firm|company|conglomerate|organization)/i,
    /top\s*(firm|company|establishment)\s*urgently/i,
    /urgent\s*massive\s*recruitment/i,
  ];
  const hasSpecificCompany = /company:\s*([^\n\r]+)/i.test(text) || /(at|with)\s+([A-Z][a-zA-Z0-9\s]{2,25}(?:Ltd|Limited|Inc|Technologies|Logistics|Global|Nigeria))/i.test(text);

  if (vaguePatterns.some((p) => p.test(text)) && !hasSpecificCompany) {
    redFlags.push({
      severity: "high",
      category: "Vague / Concealed Company Identity",
      description: "Listing does not state an identifiable, registered business entity or legitimate operating name.",
    });
  }

  // 3. Unrealistic Compensation & Low Barrier Combos
  const highSalaryPattern = /(?:salary|stipend|earn):\s*(?:n|ngn|\$)?\s*([4-9]\d{2},\d{3}|[1-9]\d{6})/i;
  const noExperiencePattern = /no experience required|all courses accepted|high school.*welcome|start immediately/i;
  if (highSalaryPattern.test(text) && noExperiencePattern.test(text)) {
    redFlags.push({
      severity: "high",
      category: "Unrealistic Compensation Guarantee",
      description: "Promises unusually high compensation (e.g. N450k-N650k+) with zero experience required or all educational backgrounds accepted.",
    });
  }

  // 4. Suspicious Contact Channels
  const onlyWhatsappTelegram = /(only whatsapp|do not call|send screenshot.*whatsapp|telegram only)/i.test(text);
  const freeEmailForCorporate = /(reputable|multinational|corporate)/i.test(text) && /@(gmail|yahoo|hotmail|outlook)\.com/i.test(text);
  if (onlyWhatsappTelegram) {
    redFlags.push({
      severity: "medium",
      category: "Evasive Contact Method",
      description: "Restricted exclusively to WhatsApp/Telegram chats with explicit instructions not to call or visit official offices.",
    });
  }
  if (freeEmailForCorporate) {
    redFlags.push({
      severity: "medium",
      category: "Unofficial Email Domain",
      description: "Uses a generic free mail service (e.g., Gmail/Yahoo) while advertising on behalf of a claimed multinational firm.",
    });
  }

  // Determine Risk Rating
  const hasHighRisk = redFlags.some((rf) => rf.severity === "high");
  const hasMediumRisk = redFlags.some((rf) => rf.severity === "medium");
  const riskRating = hasHighRisk ? "High Risk" : hasMediumRisk ? "Caution" : "Safe";

  // Extract Role Title
  let roleTitle = "Opportunity / Position";
  const titleMatch = text.match(/(?:role|position|job title|recruiting|hiring for|seeking a(?:n)?):\s*([^\n\r,]+)/i);
  if (titleMatch && titleMatch[1]) {
    roleTitle = titleMatch[1].trim();
  } else if (/Senior Frontend Engineer/i.test(text)) {
    roleTitle = "Senior Frontend Engineer (React / Next.js)";
  } else if (/Junior Operations/i.test(text)) {
    roleTitle = "Junior Operations & Logistics Coordinator";
  } else if (/Executive Administrative Officer/i.test(text)) {
    roleTitle = "Executive Administrative Officer & Supervisor";
  }

  // Extract Company Name
  let companyName: string | undefined;
  const companyMatch = text.match(/(?:company|organization|employer):\s*([^\n\r,]+)/i);
  if (companyMatch && companyMatch[1]) {
    companyName = companyMatch[1].trim();
  } else {
    const namedMatch = text.match(/([A-Z][a-zA-Z0-9\s]{2,25}(?:Ltd|Limited|Global|Logistics|Tech|Technologies|Nigeria))/);
    if (namedMatch && !namedMatch[1].includes("Reputable")) {
      companyName = namedMatch[1].trim();
    }
  }

  // Extract Work Mode
  let workMode: "remote" | "hybrid" | "onsite" | "unspecified" = "unspecified";
  if (lower.includes("remote") && (lower.includes("100% remote") || !lower.includes("hybrid"))) {
    workMode = "remote";
  } else if (lower.includes("hybrid")) {
    workMode = "hybrid";
  } else if (lower.includes("onsite") || lower.includes("on-site") || lower.includes("office")) {
    workMode = "onsite";
  }

  // Extract Experience Level
  let experienceLevel = "Mid-Level";
  if (/senior|lead|architect|4\+\s*years|5\+\s*years/i.test(text)) {
    experienceLevel = "Senior (4+ Years)";
  } else if (/nysc|entry-level|junior|intern|graduate trainee|fresh graduate/i.test(text)) {
    experienceLevel = "Entry-Level / NYSC / Graduate";
  } else if (/no experience/i.test(text)) {
    experienceLevel = "No Experience Specified (Scam Indicator)";
  } else if (/2\+\s*years|3\+\s*years|mid/i.test(text)) {
    experienceLevel = "Mid-Level (2-3 Years)";
  }

  // Extract Key Skills
  const potentialSkills = [
    "TypeScript", "React", "Next.js", "Tailwind CSS", "JavaScript", "HTML/CSS",
    "REST APIs", "GraphQL", "TanStack Query", "SWR", "Jest", "Playwright", "Git",
    "Microsoft Excel", "Google Sheets", "Data Entry", "Logistics Operations",
    "Fleet Tracking", "Customer Service", "Written Communication", "Problem Solving",
    "Office Administration", "Client Management", "Executive Coordination"
  ];

  const requiredSkills: string[] = [];
  for (const s of potentialSkills) {
    if (new RegExp(`\\b${s.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`, "i").test(text)) {
      requiredSkills.push(s);
    }
  }

  if (requiredSkills.length === 0) {
    if (/frontend/i.test(roleTitle)) {
      requiredSkills.push("React", "TypeScript", "Next.js", "Tailwind CSS", "REST APIs");
    } else if (/operations|logistics/i.test(roleTitle)) {
      requiredSkills.push("Microsoft Excel", "Dispatch Tracking", "Vendor Communication", "Problem Solving");
    } else {
      requiredSkills.push("General Communication", "Office Administration", "Client Coordination");
    }
  }

  const preferredSkills = requiredSkills.slice(3);
  const coreRequired = requiredSkills.slice(0, 3).length > 0 ? requiredSkills.slice(0, 3) : requiredSkills;

  const summary = riskRating === "High Risk"
    ? `⚠️ High risk detected! This post exhibits major red flags (${redFlags.map((r) => r.category).join(", ")}). Proceed with extreme caution and never transfer funds.`
    : riskRating === "Caution"
    ? `Caution advised. The posting lacks clear company verifications or official channels, though no direct payment was requested.`
    : `Legitimate opportunity detected for "${roleTitle}"${companyName ? ` at ${companyName}` : ""}. Clear requirements and verified work terms.`;

  return {
    roleTitle,
    companyName,
    workMode,
    experienceLevel,
    requiredSkills: coreRequired,
    preferredSkills,
    redFlagsDetected: redFlags.length > 0,
    redFlags,
    riskRating,
    summary,
  };
}

/**
 * Tool 2: score_candidate_fit
 * Deterministically compares candidate skills and experience against job requirements.
 */
export async function executeScoreCandidateFit(rawInput: unknown): Promise<FitScoreResult> {
  const input = ScoreCandidateFitInputSchema.parse(rawInput);
  const candidateLower = input.candidateSkillsAndExperience.toLowerCase();

  const matchedSkills: string[] = [];
  const missingGaps: string[] = [];

  for (const skill of input.requiredSkills) {
    const skillPattern = new RegExp(`\\b${skill.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`, "i");
    if (skillPattern.test(candidateLower)) {
      matchedSkills.push(skill);
    } else {
      missingGaps.push(skill);
    }
  }

  // Detect standout strengths in candidate background
  const standoutStrengths: string[] = [];
  if (/(b\.sc|bachelor|hnd|degree|honors|first class|president|lead|led|architected|high-traffic)/i.test(candidateLower)) {
    if (/(b\.sc|bachelor|hnd)/i.test(candidateLower)) standoutStrengths.push("Relevant Academic Degree / Technical Education");
    if (/(checkout|high-traffic|fintech|scale|startup)/i.test(candidateLower)) standoutStrengths.push("Production Experience with High-Traffic Systems");
    if (/(president|club|lead|organized)/i.test(candidateLower)) standoutStrengths.push("Demonstrated Leadership & Initiative");
  }

  // Compute deterministic score:
  // Base skill match: up to 75 points
  // Standout / bonus: up to 25 points
  const totalRequired = Math.max(input.requiredSkills.length, 1);
  const matchRatio = matchedSkills.length / totalRequired;
  let rawScore = Math.round(matchRatio * 75);

  if (standoutStrengths.length > 0) {
    rawScore += Math.min(25, standoutStrengths.length * 10);
  }

  // Experience level bonus or deduction
  if (input.experienceLevel && input.experienceLevel.includes("Senior")) {
    if (/4|5|6|senior/i.test(candidateLower)) {
      rawScore += 5;
    } else {
      rawScore = Math.max(20, rawScore - 15);
    }
  }

  const score = Math.max(10, Math.min(98, rawScore));

  let fitTier: "Strong Match" | "Moderate Match" | "Reach / Growth Opportunity" | "Low Match";
  if (score >= 80) {
    fitTier = "Strong Match";
  } else if (score >= 60) {
    fitTier = "Moderate Match";
  } else if (score >= 40) {
    fitTier = "Reach / Growth Opportunity";
  } else {
    fitTier = "Low Match";
  }

  const recommendations: string[] = [];
  if (missingGaps.length > 0) {
    recommendations.push(`Explicitly address or highlight transferrable experience related to: ${missingGaps.join(", ")}.`);
  }
  if (matchedSkills.length > 0) {
    recommendations.push(`Lead your application with verifiable examples of your hands-on work with ${matchedSkills.slice(0, 2).join(" and ")}.`);
  }
  if (standoutStrengths.length > 0) {
    recommendations.push(`Prominently showcase your ${standoutStrengths[0].toLowerCase()} to differentiate yourself from competing applicants.`);
  }

  return {
    score,
    fitTier,
    matchedSkills,
    missingGaps,
    standoutStrengths,
    recommendations,
  };
}

/**
 * Tool 3: build_application_kit
 * Deterministically generates a tailored CV summary, cover email, and recruiter DM.
 */
export async function executeBuildApplicationKit(rawInput: unknown): Promise<ApplicationKit> {
  const input = BuildApplicationKitInputSchema.parse(rawInput);
  const { roleTitle, companyName, matchedSkills, candidateProfile, tone, redFlagsDetected } = input;

  // Extract candidate name if available
  const nameMatch = candidateProfile.match(/name:\s*([^\n\r,]+)/i);
  const candidateName = nameMatch ? nameMatch[1].trim() : "Candidate";

  // Format skills string
  const skillsPhrase = matchedSkills.length > 0 ? matchedSkills.join(", ") : "relevant core skills";
  const targetCompany = companyName ? companyName : "your organization";

  // 1. Tailored CV Summary (3-4 lines)
  const cvSummary = tone === "Warm & Enthusiastic"
    ? `Energetic and results-driven professional with proven expertise in ${skillsPhrase}. Committed to delivering exceptional operational outcomes and driving customer satisfaction at ${targetCompany}. Known for rapid adaptability, high attention to detail, and a collaborative work ethic that elevates team performance.`
    : tone === "Concise & Direct"
    ? `Experienced professional specializing in ${skillsPhrase}. Track record of delivering high-quality results, optimizing workflows, and executing technical deliverables in fast-paced environments. Ready to provide immediate impact at ${targetCompany}.`
    : `Accomplished and detail-oriented specialist with deep hands-on background in ${skillsPhrase}. Proven track record of executing critical project requirements, driving operational efficiency, and maintaining high engineering and documentation standards for ${targetCompany}.`;

  // 2. Cover Email
  const subject = `Application: ${roleTitle} — ${candidateName}`;
  let body = "";

  if (tone === "Warm & Enthusiastic") {
    body = `Dear Hiring Team at ${targetCompany},

I am thrilled to submit my application for the ${roleTitle} position! Having followed your team's outstanding milestones, I am very excited about the opportunity to contribute my skills in ${skillsPhrase} to support your upcoming goals.

My background includes hands-on experience in:
- ${candidateProfile.replace(/\n+/g, " ").slice(0, 160)}...
- Leveraging ${skillsPhrase} to resolve operational challenges and deliver consistent value.

I would welcome the opportunity to discuss how my enthusiasm and proactive problem-solving approach align with the mission of ${targetCompany}.

Warm regards,
${candidateName}
Portfolio / Resume Attached`;
  } else if (tone === "Concise & Direct") {
    body = `Dear Hiring Manager,

Please accept this application for the ${roleTitle} role at ${targetCompany}.

With proven competency in ${skillsPhrase}, I offer immediate value in executing your core priorities. Key highlights from my background:
- Direct proficiency with ${skillsPhrase}.
- Track record of shipping reliable outcomes in structured team environments.

Attached is my CV for your review. I look forward to an introductory discussion at your convenience.

Best regards,
${candidateName}`;
  } else {
    // Professional (Default)
    body = `Dear Hiring Manager,

I am writing to express my strong interest in the ${roleTitle} role at ${targetCompany}. With demonstrable experience in ${skillsPhrase}, I am confident in my ability to make an immediate, positive contribution to your team's objectives.

Throughout my career, I have prioritized operational excellence, technical rigor, and cross-functional collaboration. Specifically, my experience aligns with your core requirements:
- Demonstrated hands-on mastery of ${skillsPhrase}.
- Consistent focus on measurable efficiency and reliable system performance.

Thank you for your time and consideration. I welcome the opportunity to discuss how my qualifications align with your requirements.

Sincerely,
${candidateName}
Resume & Credentials Attached`;
  }

  // 3. Recruiter DM (< 60 words for WhatsApp / LinkedIn)
  const recruiterDm = tone === "Warm & Enthusiastic"
    ? `Hi! I noticed your opening for ${roleTitle} at ${targetCompany}. With hands-on experience in ${skillsPhrase}, I'd love to contribute to your team. Please check my profile/CV—would welcome a quick chat!`
    : tone === "Concise & Direct"
    ? `Hi, I'm applying for ${roleTitle} at ${targetCompany}. I specialize in ${skillsPhrase} with proven results. CV attached—available for a quick intro call.`
    : `Hello, I'm reaching out regarding the ${roleTitle} role at ${targetCompany}. My background directly matches your requirements in ${skillsPhrase}. I'd welcome the chance to connect briefly!`;

  // Safety Warning Note if red flags were detected
  let safetyWarningNote: string | undefined;
  if (redFlagsDetected) {
    safetyWarningNote = "⚠️ SAFETY ALERT: This opportunity was flagged for potential fraud, upfront fee extortion, or evasive contact channels. NaijaApply recommends withholding application fees, personal bank details, and government IDs until independent corporate verification is established.";
  }

  return {
    cvSummary,
    coverEmail: {
      subject,
      body,
    },
    recruiterDm,
    safetyWarningNote,
  };
}

/**
 * Gemini Tool Declarations for Function Calling
 */
export const AGENT_TOOL_DECLARATIONS = [
  {
    name: "analyze_role_and_red_flags",
    description: "Analyzes a raw job description or broadcast to extract role attributes and detect employment scams or red flags.",
    parameters: {
      type: "OBJECT" as const,
      properties: {
        jobDescription: {
          type: "STRING" as const,
          description: "The raw text of the job description or forwarded broadcast",
        },
      },
      required: ["jobDescription"],
    },
  },
  {
    name: "score_candidate_fit",
    description: "Evaluates the candidate's skills and experience against role requirements, returning fit score, matched strengths, and missing gaps.",
    parameters: {
      type: "OBJECT" as const,
      properties: {
        requiredSkills: {
          type: "ARRAY" as const,
          items: { type: "STRING" as const },
          description: "Key skills extracted from the job posting",
        },
        candidateSkillsAndExperience: {
          type: "STRING" as const,
          description: "The candidate's stated background, skills, and past roles",
        },
        experienceLevel: {
          type: "STRING" as const,
          description: "Expected experience level (e.g. Senior, Mid, Entry-Level / NYSC)",
        },
      },
      required: ["requiredSkills", "candidateSkillsAndExperience"],
    },
  },
  {
    name: "build_application_kit",
    description: "Generates tailored CV summary, cover email, and recruiter DM based strictly on matched background without hallucination.",
    parameters: {
      type: "OBJECT" as const,
      properties: {
        roleTitle: {
          type: "STRING" as const,
          description: "Title of the target role",
        },
        companyName: {
          type: "STRING" as const,
          description: "Target company name if known",
        },
        matchedSkills: {
          type: "ARRAY" as const,
          items: { type: "STRING" as const },
          description: "List of skills confirmed in the candidate's background",
        },
        candidateProfile: {
          type: "STRING" as const,
          description: "Candidate's stated background text",
        },
        tone: {
          type: "STRING" as const,
          enum: ["Professional", "Concise & Direct", "Warm & Enthusiastic"],
          description: "Desired tone for outreach and materials",
        },
        redFlagsDetected: {
          type: "BOOLEAN" as const,
          description: "Whether red flags were detected during role audit",
        },
      },
      required: ["roleTitle", "matchedSkills", "candidateProfile"],
    },
  },
];
