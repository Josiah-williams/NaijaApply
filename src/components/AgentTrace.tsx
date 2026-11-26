"use client";

import React from "react";
import { TraceStep } from "@/lib/schemas";
import { CheckCircle2, AlertTriangle, XCircle, Clock, Terminal } from "lucide-react";

interface AgentTraceProps {
  traceLogs: TraceStep[];
  totalSteps: number;
  isRunning?: boolean;
}

export function AgentTrace({ traceLogs, totalSteps, isRunning }: AgentTraceProps) {
  if (traceLogs.length === 0 && !isRunning) {
    return null;
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="font-semibold text-base text-white tracking-wide">
              Step-by-Step Agent Trace
            </h3>
            <p className="text-xs text-slate-400">
              Inspect each tool call and its input/output below.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-slate-800 text-slate-300 border border-slate-700">
            {isRunning ? "Agent Running..." : `${totalSteps} Step${totalSteps === 1 ? "" : "s"} Executed`}
          </span>
          <span className="text-xs px-2.5 py-1 rounded-full font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
            maxSteps: 6
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {traceLogs.map((log) => {
          const isError = log.status === "error";

          return (
            <div
              key={`${log.stepNumber}-${log.toolName}`}
              className={`rounded-lg border p-3.5 transition-all text-sm ${
                isError
                  ? "bg-red-950/40 border-red-800/80 text-red-200"
                  : "bg-slate-800/60 border-slate-750 text-slate-200 hover:bg-slate-800"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                    Step {log.stepNumber}
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-400">
                    [Agent Action: {log.toolName}]
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  {log.executionTimeMs !== undefined && (
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      {log.executionTimeMs}ms
                    </span>
                  )}
                  {isError ? (
                    <span className="flex items-center gap-1 text-red-400 font-semibold">
                      <XCircle className="w-4 h-4" /> Error
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-emerald-400 font-medium">
                      <CheckCircle2 className="w-4 h-4" /> Completed
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-2 text-xs font-mono text-slate-400 break-all bg-slate-950/70 p-2 rounded border border-slate-900">
                <span className="text-slate-500 font-bold select-none">&gt; Input: </span>
                {log.inputSummary}
              </div>

              {log.outputSummary && (
                <div className="mt-1.5 text-xs text-slate-300 pl-1 border-l-2 border-emerald-500/60 py-0.5">
                  <span className="font-medium text-emerald-300/90">Output: </span>
                  {log.outputSummary}
                </div>
              )}
            </div>
          );
        })}

        {isRunning && (
          <div className="flex items-center gap-3 p-3.5 rounded-lg bg-slate-800/40 border border-slate-700/60 text-slate-300 animate-pulse text-xs">
            <div className="w-4 h-4 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
            <span>Agent inspecting outputs and planning next reasoning step...</span>
          </div>
        )}
      </div>
    </div>
  );
}
