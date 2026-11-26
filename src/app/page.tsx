"use client";

import React, { useState } from "react";
import { PRESETS, Preset } from "@/lib/presets";
import { AgentResponse, Tone } from "@/lib/schemas";
import { AgentTrace } from "@/components/AgentTrace";
import { ApplicationKitView } from "@/components/ApplicationKitView";
import {
  Sparkles,
  ShieldCheck,
  Send,
  RotateCcw,
  AlertCircle,
  FileSearch,
} from "lucide-react";

export default function HomePage() {
  const [jobDescription, setJobDescription] = useState(PRESETS[0].jobDescription);
  const [candidateProfile, setCandidateProfile] = useState(PRESETS[0].candidateProfile);
  const [tone, setTone] = useState<Tone>(PRESETS[0].defaultTone);
  const [activePresetId, setActivePresetId] = useState<string>(PRESETS[0].id);

  const [loading, setLoading] = useState(false);
  const [agentResponse, setAgentResponse] = useState<AgentResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSelectPreset = (preset: Preset) => {
    setActivePresetId(preset.id);
    setJobDescription(preset.jobDescription);
    setCandidateProfile(preset.candidateProfile);
    setTone(preset.defaultTone);
    setAgentResponse(null);
    setErrorMessage(null);
  };

  const handleReset = () => {
    setJobDescription("");
    setCandidateProfile("");
    setActivePresetId("");
    setAgentResponse(null);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDescription.trim() || !candidateProfile.trim()) {
      setErrorMessage("Please provide both a job description and your skills/experience.");
      return;
    }

    setLoading(true);
    setAgentResponse(null);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobDescription,
          candidateProfile,
          tone,
        }),
      });

      const data: AgentResponse = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to execute agent loop");
      }

      setAgentResponse(data);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Banner & Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold shadow-md shadow-emerald-200">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">NaijaApply</h1>
              </div>
              <p className="text-xs text-slate-500">
                Job & Opportunity Application Coach with Red-Flag Auditing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-8">
        {/* Presets Bar */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1-Click Demo Presets
            </span>
            <span className="text-xs text-slate-400">Select a preset to populate inputs</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              const badgeColors = {
                green: "bg-emerald-100 text-emerald-800 border-emerald-200",
                blue: "bg-blue-100 text-blue-800 border-blue-200",
                red: "bg-red-100 text-red-800 border-red-200",
              }[preset.tagColor];

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`text-left p-3.5 rounded-xl border transition-all ${isSelected
                    ? "bg-white border-emerald-500 ring-2 ring-emerald-500/20 shadow-md"
                    : "bg-white border-slate-200 hover:border-slate-300 shadow-sm"
                    }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-slate-900">{preset.name}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badgeColors}`}>
                      {preset.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{preset.description}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive Input Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Job Description Textarea */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="jobDescription"
                  className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5"
                >
                  <FileSearch className="w-4 h-4 text-emerald-600" />
                  Job Description / Forwarded Broadcast
                </label>
                <span className="text-xs text-slate-400">{jobDescription.length} chars</span>
              </div>
              <textarea
                id="jobDescription"
                rows={9}
                value={jobDescription}
                onChange={(e) => {
                  setJobDescription(e.target.value);
                  setActivePresetId("");
                }}
                placeholder="Paste the job requirements, LinkedIn job description, or forwarded WhatsApp broadcast message here..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 shadow-sm transition font-mono leading-relaxed"
                required
              />
            </div>

            {/* Candidate Background & Tone */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="candidateProfile"
                    className="text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Your Skills, Experience & Education
                  </label>
                  <span className="text-xs text-slate-400">{candidateProfile.length} chars</span>
                </div>
                <textarea
                  id="candidateProfile"
                  rows={6}
                  value={candidateProfile}
                  onChange={(e) => {
                    setCandidateProfile(e.target.value);
                    setActivePresetId("");
                  }}
                  placeholder="Summarize your background: years of experience, core tools, frameworks, degrees, and notable project achievements..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 shadow-sm transition font-mono leading-relaxed"
                  required
                />
              </div>

              {/* Tone Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Target Tone
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Professional", "Concise & Direct", "Warm & Enthusiastic"] as Tone[]).map(
                    (t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTone(t)}
                        className={`text-xs py-2 px-2.5 rounded-lg border font-medium transition text-center ${tone === t
                          ? "bg-emerald-50 border-emerald-400 text-emerald-800 font-semibold shadow-xs"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                      >
                        {t}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons & Error Message */}
          {errorMessage && (
            <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-200 bg-slate-100 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear Inputs
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Building your application kit...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Analyze &amp; Build Application Kit</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Step-by-Step Agent Trace — inspect each tool call below */}
        {(loading || (agentResponse && agentResponse.traceLogs.length > 0)) && (
          <section className="space-y-2">
            <AgentTrace
              traceLogs={agentResponse?.traceLogs || []}
              totalSteps={agentResponse?.totalSteps || 0}
              isRunning={loading}
            />
          </section>
        )}

        {/* Application Kit Output View */}
        {agentResponse && agentResponse.roleAudit && agentResponse.fitScore && agentResponse.applicationKit && (
          <section className="space-y-4 pt-4 border-t border-slate-200">
            <ApplicationKitView
              roleAudit={agentResponse.roleAudit}
              fitScore={agentResponse.fitScore}
              applicationKit={agentResponse.applicationKit}
            />
          </section>
        )}
      </main>
    </div>
  );
}
