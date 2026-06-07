/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface BuildProgressBarProps {
  percentage: number;
  stepLabel: string;
  error?: string | null;
}

export default function BuildProgressBar({ 
  percentage, 
  stepLabel, 
  error = null 
}: BuildProgressBarProps) {
  // Ensure percentage ranges between 0 and 100
  const pct = Math.max(0, Math.min(100, percentage));
  const isComplete = pct >= 100;

  return (
    <div className="bg-[#121214] border border-[#2D2D30] rounded-xl p-5 shadow-lg w-full" id="reusable_build_progress_bar">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          {error ? (
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          ) : isComplete ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 animate-bounce" />
          ) : (
            <Loader2 className="w-5 h-5 text-indigo-400 animate-spin shrink-0" />
          )}
          <span className="text-xs font-semibold text-white uppercase tracking-wider font-mono">
            {error ? "Gradle Compile Error" : isComplete ? "Gradle Compilation Succeeded" : "Gradle Build Subsystem Active"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-indigo-400 font-mono font-bold text-sm">
            {pct}%
          </span>
        </div>
      </div>

      {/* Track bar with smooth animation & glowing effect */}
      <div className="h-2 w-full bg-[#1E1E22] rounded-full overflow-hidden relative border border-[#2D2D30]">
        <div 
          className={`h-full bg-gradient-to-r ${
            error 
              ? 'from-rose-500 to-red-650' 
              : isComplete 
                ? 'from-emerald-500 to-teal-400' 
                : 'from-indigo-500 via-purple-500 to-indigo-400'
          } transition-all duration-300 rounded-full`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Progress step message */}
      <div className="mt-3 bg-[#0A0A0B] border border-[#222225] p-3.5 rounded-lg flex flex-col gap-1">
        <div className="text-[9px] text-stone-500 font-mono uppercase tracking-widest font-bold">
          Active Output Task
        </div>
        <div className="text-xs text-white font-mono font-semibold flex items-center gap-2">
          {!isComplete && !error && (
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping shrink-0" />
          )}
          {isComplete && !error && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
          )}
          {error && (
            <span className="w-1.5 h-1.5 rounded-full bg-rose-550 shrink-0" />
          )}
          <span className="truncate">{stepLabel || "Initializing gradle compilers..."}</span>
        </div>
        {error && (
          <div className="mt-2 text-rose-400 text-[11px] bg-rose-950/20 border border-rose-900/30 px-3 py-2 rounded font-mono">
            <strong>Process Error:</strong> {error}
          </div>
        )}
      </div>

      {/* Gradle stage markers */}
      <div className="mt-4 text-stone-550 text-[9px] font-mono flex justify-between px-1">
        <span className={pct >= 12 ? 'text-indigo-455 font-bold' : 'text-stone-600'}>1. Syncing</span>
        <span className={pct >= 75 ? 'text-indigo-455 font-bold' : 'text-stone-600'}>2. Debug Build</span>
        <span className={pct >= 82 ? 'text-indigo-455 font-bold' : 'text-stone-600'}>3. Release Build</span>
        <span className={pct >= 92 ? 'text-indigo-455 font-bold' : 'text-stone-600'}>4. Play Bundle</span>
      </div>
    </div>
  );
}
