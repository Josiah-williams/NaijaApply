import { Tone } from "./schemas";

export interface Preset {
  id: string;
  name: string;
  tag: string;
  tagColor: "blue" | "green" | "red";
  description: string;
  jobDescription: string;
  candidateProfile: string;
  defaultTone: Tone;
}

export const PRESETS: Preset[] = [
  {
    id: "legit-remote-frontend",
    name: "Legitimate Remote Frontend Engineer",
    tag: "Legitimate Remote",
    tagColor: "green",
    description: "Verified remote role at a funded tech company with transparent tech stack and compensation.",
    jobDescription: `Company: PaySphere Global (Lagos & Remote)
Role: Senior Frontend Engineer (React / Next.js)
Work Mode: 100% Remote (GMT-1 to GMT+3 timezones)
Salary: $3,500 – $4,500 / month + Equity & Health insurance

About the Role:
We are looking for a Senior Frontend Engineer to lead our merchant dashboard rebuild. You will architect high-performance UI components, streamline state management, and integrate REST/GraphQL payment APIs.

Requirements:
- 4+ years of professional experience with TypeScript, React, and Next.js (App Router).
- Strong proficiency in Tailwind CSS and responsive design.
- Hands-on experience with API integration, client-side caching (TanStack Query/SWR), and state management.
- Unit and integration testing with Jest/Playwright.
- Excellent communication skills for async remote collaboration.

To apply: Submit your resume, GitHub profile, and a brief note on your recent Next.js projects to careers@paysphereglobal.com.`,
    candidateProfile: `Name: Tunde Bakare
Background: 4.5 years of frontend development experience primarily working with React, TypeScript, Next.js, and Tailwind CSS. Built high-traffic checkout flows and analytics dashboards at a Lagos fintech startup. Proficient with TanStack Query, REST APIs, Git, and automated testing using Jest. Seeking a challenging remote role with international scope.`,
    defaultTone: "Professional",
  },
  {
    id: "entry-level-nysc-ops",
    name: "Entry-Level Operations / NYSC Associate",
    tag: "NYSC & Entry-Level",
    tagColor: "blue",
    description: "Verified entry-level/NYSC friendly vacancy with clear on-the-job training and legitimate office location.",
    jobDescription: `Company: Apex Logistics Nigeria Ltd
Role: Junior Operations & Logistics Coordinator (NYSC / Entry-Level)
Location: Ikeja, Lagos (Hybrid — 3 days onsite, 2 days remote)
Stipend: N120,000 – N150,000 / month + Monthly Internet Allowance & HMO

Job Overview:
Apex Logistics is seeking an organized, enthusiastic Junior Operations Coordinator to support our fleet tracking and customer dispatch operations. This position is open to serving NYSC Corp members and recent university graduates looking to launch an operations career.

Key Responsibilities:
- Track daily vehicle dispatches and update the operations tracking spreadsheet.
- Coordinate with field delivery drivers to resolve route delays and verify parcel drop-offs.
- Respond to vendor shipment inquiries via phone and email.
- Prepare weekly dispatch efficiency reports for the Operations Manager.

Requirements:
- B.Sc / HND in Business Administration, Logistics, Engineering, or related fields (NYSC Call-Up or completed within last 12 months).
- Proficiency in Microsoft Excel / Google Sheets and basic data entry.
- Strong verbal and written communication skills in English.
- Detail-oriented problem solver with quick adaptability.

How to Apply: Send your CV and NYSC state of posting details to hr@apexlogistics.ng with subject "Application: Junior Operations Coordinator - [Your Name]".`,
    candidateProfile: `Name: Chiamaka Okoli
Background: Recent B.Sc graduate in Business Administration, currently deployed in Lagos for NYSC. Organized, analytical, and highly competent in Excel (VLOOKUP, Pivot Tables, conditional formatting) and Google Sheets. Served as President of the University Logistics Club. Strong interpersonal skills, eager to learn corporate operations workflows and dispatch coordination.`,
    defaultTone: "Warm & Enthusiastic",
  },
  {
    id: "suspicious-whatsapp-broadcast",
    name: "Suspicious WhatsApp Job Broadcast (Red Flag Test)",
    tag: "Red Flag Scam Alert",
    tagColor: "red",
    description: "Classic WhatsApp forwarded broadcast promising exorbitant salary, requesting upfront application/registration fees, and lacking corporate email.",
    jobDescription: `🚨🚨 URGENT MASSIVE RECRUITMENT 2026!!! 🚨🚨
A reputable Multinationals Oil & Gas / Telecoms Consulting firm in Victoria Island is urgently recruiting 150 energetic Nigerian youths as Executive Administrative Officers & Project Supervisors!

SALARY: N450,000 – N650,000 per month (No experience required! All courses accepted! High school, OND, HND, BSc, NYSC all welcome!)

BENEFITS:
- Free official car after 3 months
- Free accommodation in Lekki Phase 1
- Monthly overseas traveling allowance

RESPONSIBILITIES:
- Managing high-profile business clients
- General office coordination and supervision

CRITICAL REQUIREMENTS:
- Must be between 18-35 years of age.
- Ready to start immediately next Monday.
- To obtain your official interview accreditation pin and security clearance form, all candidates MUST pay an administrative vetting fee of N6,500 into Account: 0123456789 (Access Bank - Global Careers Ent).
- Once paid, send screenshot of teller/transfer slip directly to HR WhatsApp: +234 803 000 0000. DO NOT CALL. Only WhatsApp messages will be attended to. Limited slots available! First 50 people to pay will be shortlisted automatically!`,
    candidateProfile: `Name: Kelechi Nwosu
Background: Fresh graduate in Economics with keen interest in administrative and operations roles. Proficient with Microsoft Office, communication, and team organization.`,
    defaultTone: "Concise & Direct",
  },
];
