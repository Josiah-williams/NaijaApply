"use client";

import React, { useState } from "react";
import { ApplicationKit, FitScoreResult, RoleAudit } from "@/lib/schemas";
import {
  ShieldAlert,
  ShieldCheck,
  Check,
  Copy,
  Mail,
  MessageSquare,
  FileText,
  AlertCircle,
  Briefcase,
  MapPin,
  Clock,
  Sparkles,
} from "lucide-react";

interface ApplicationKitViewProps {
  roleAudit: RoleAudit;
  fitScore: FitScoreResult;
  applicationKit: ApplicationKit;
}

export function ApplicationKitView({
  roleAudit,
  fitScore,
  applicationKit,
}: ApplicationKitViewProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (score >= 60) return "text-blue-600 bg-blue-50 border-blue-200";
    if (score >= 40) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const fullEmailContent = `Subject: ${applicationKit.coverEmail.subject}\n\n${applicationKit.coverEmail.body}`;

  return (
    <div className="space-y-6">
      {/* Red Flags / Risk Alert Banner */}
      {roleAudit.redFlagsDetected && (
        <div className="rounded-xl border border-red-200 bg-red-50/90 p-5 shadow-sm text-red-950">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-bold text-base text-red-900">
                  Security Warning: Red Flags Detected ({roleAudit.riskRating})
                </h4>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-200 text-red-800">
                  Proceed with High Caution
                </span>
              </div>
              <p className="text-xs text-red-800/90 leading-relaxed">
                {applicationKit.safetyWarningNote || roleAudit.summary}
              </p>

              <div className="mt-3 space-y-1.5 pt-2 border-t border-red-200">
                {roleAudit.redFlags.map((flag, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-red-900">
                    <span className="font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700 uppercase tracking-wider text-[10px]">
                      {flag.severity}
                    </span>
                    <span className="font-semibold">{flag.category}:</span>
                    <span className="text-red-800">{flag.description}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Role Audit & Fit Score Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Role Audit Card */}
        <div className="md:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Audited Position
              </span>
              <h3 className="text-lg font-bold text-slate-900">{roleAudit.roleTitle}</h3>
              {roleAudit.companyName && (
                <p className="text-sm font-medium text-slate-600">{roleAudit.companyName}</p>
              )}
            </div>

            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                roleAudit.riskRating === "Safe"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : roleAudit.riskRating === "Caution"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              {roleAudit.riskRating === "Safe" ? "✓ Verified / Safe" : roleAudit.riskRating}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-slate-600 pt-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 font-medium">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              Mode: {roleAudit.workMode}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 font-medium">
              <Briefcase className="w-3.5 h-3.5 text-slate-500" />
              Level: {roleAudit.experienceLevel}
            </span>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-500">Extracted Core Requirements:</span>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {roleAudit.requiredSkills.map((skill, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Candidate Fit Score Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Candidate Fit
            </span>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded border ${getScoreColor(
                fitScore.score
              )}`}
            >
              {fitScore.fitTier}
            </span>
          </div>

          <div className="text-center py-2">
            <div className="text-4xl font-extrabold text-slate-900 tracking-tight">
              {fitScore.score}%
            </div>
            <p className="text-xs text-slate-500 mt-1">Grounded Skill Match Score</p>
          </div>

          <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-slate-600">
              <span>Matched Skills:</span>
              <span className="font-semibold text-emerald-600">
                {fitScore.matchedSkills.length} of {roleAudit.requiredSkills.length}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Identified Gaps:</span>
              <span className="font-semibold text-amber-600">{fitScore.missingGaps.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Skills Match & Gaps Breakdown */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          Skill Match & Strategic Advice
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2 p-3 rounded-lg bg-emerald-50/50 border border-emerald-100">
            <span className="font-semibold text-emerald-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Directly Matched Strengths ({fitScore.matchedSkills.length})
            </span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {fitScore.matchedSkills.length > 0 ? (
                fitScore.matchedSkills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium"
                  >
                    ✓ {skill}
                  </span>
                ))
              ) : (
                <span className="text-slate-500 italic">No direct keyword overlap found.</span>
              )}
            </div>
          </div>

          <div className="space-y-2 p-3 rounded-lg bg-amber-50/50 border border-amber-100">
            <span className="font-semibold text-amber-900 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              Gaps to Address or Reframe ({fitScore.missingGaps.length})
            </span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {fitScore.missingGaps.length > 0 ? (
                fitScore.missingGaps.map((gap, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-medium"
                  >
                    • {gap}
                  </span>
                ))
              ) : (
                <span className="text-emerald-700 font-medium">Zero core skill gaps detected!</span>
              )}
            </div>
          </div>
        </div>

        {fitScore.recommendations.length > 0 && (
          <div className="text-xs text-slate-600 space-y-1 pt-1">
            <span className="font-semibold text-slate-700">Coach Recommendations:</span>
            <ul className="list-disc list-inside space-y-1 pl-1">
              {fitScore.recommendations.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Copyable Application Materials */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600" />
            Generated Application Kit
          </h3>
          <span className="text-xs text-slate-500">
            Grounded strictly in your stated background
          </span>
        </div>

        {/* 1. Tailored CV Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h4 className="font-semibold text-sm text-slate-900">
                1. Tailored Professional CV Summary
              </h4>
            </div>
            <button
              onClick={() => handleCopy(applicationKit.cvSummary, "cvSummary")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              {copiedKey === "cvSummary" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-lg border border-slate-150">
            {applicationKit.cvSummary}
          </p>
        </div>

        {/* 2. Concise Cover Email */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-600" />
              <h4 className="font-semibold text-sm text-slate-900">
                2. Application Cover Email
              </h4>
            </div>
            <button
              onClick={() => handleCopy(fullEmailContent, "email")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              {copiedKey === "email" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied Email!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Full Email</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-2 bg-slate-50 p-4 rounded-lg border border-slate-150 text-xs">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
              <span className="font-bold text-slate-600 select-none">Subject:</span>
              <span className="font-medium text-slate-800">{applicationKit.coverEmail.subject}</span>
            </div>
            <div className="whitespace-pre-line text-slate-700 leading-relaxed pt-1">
              {applicationKit.coverEmail.body}
            </div>
          </div>
        </div>

        {/* 3. Recruiter Outreach DM */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <h4 className="font-semibold text-sm text-slate-900">
                3. Recruiter Outreach DM (WhatsApp / LinkedIn &lt; 60 words)
              </h4>
            </div>
            <button
              onClick={() => handleCopy(applicationKit.recruiterDm, "dm")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              {copiedKey === "dm" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied DM!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy DM</span>
                </>
              )}
            </button>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-150 text-xs text-slate-800 leading-relaxed font-mono">
            {applicationKit.recruiterDm}
          </div>
        </div>
      </div>
    </div>
  );
}
