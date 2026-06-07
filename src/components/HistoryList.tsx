/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  History, 
  Trash2, 
  Download, 
  Eye, 
  Calendar, 
  FolderLock, 
  Sparkles,
  ChevronRight,
  Code
} from 'lucide-react';
import { ConversionJob } from '../types.js';

interface HistoryListProps {
  jobs: ConversionJob[];
  onDeleteJob: (id: string) => void;
  langStrings: any;
  onSelectJobForExplorer: (job: ConversionJob) => void;
}

export default function HistoryList({ jobs, onDeleteJob, langStrings, onSelectJobForExplorer }: HistoryListProps) {
  if (jobs.length === 0) {
    return (
      <div className="bg-[#18181A] border border-[#2D2D30] rounded-xl p-12 text-center max-w-xl mx-auto" id="no-history-banner">
        <div className="w-16 h-16 bg-[#0F0F10] text-[#808080] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#2D2D30]">
          <History className="w-8 h-8" />
        </div>
        <h3 className="text-white font-bold text-base">Local Build Database Empty</h3>
        <p className="text-[#808080] text-xs mt-2 leading-relaxed">
          {langStrings.noHistory}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" id="history_list_page">
      <div className="flex items-center gap-3 border-b border-[#2D2D30] pb-3 mb-5">
        <History className="w-5 h-5 text-indigo-400" />
        <h2 className="text-[10px] font-bold text-[#808080] uppercase tracking-widest font-mono">
          {langStrings.history} ({jobs.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {jobs.map((job) => (
          <div 
            key={job.id} 
            className="bg-[#18181A] border border-[#2D2D30] rounded-xl p-5 hover:border-slate-705 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="font-bold text-white text-sm">{job.projectName}</h3>
                  <code className="text-[10px] text-indigo-300 font-mono block mt-0.5">{job.packageName}</code>
                </div>
                <span className="bg-indigo-950/20 text-[#A5B4FC] border border-indigo-900/30 font-mono text-[10px] px-2 py-0.5 rounded font-bold uppercase shrink-0">
                  {job.framework}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4 text-xs font-mono text-[#808080] border-t border-b border-[#2D2D30] py-3">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>{new Date(job.timestamp).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1.5 justify-end">
                  <FolderLock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Size: {job.apkSize || "5.14 MB"}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center mt-5">
              <button 
                onClick={() => onDeleteJob(job.id)}
                className="p-2 text-slate-500 hover:text-red-400 border border-[#2D2D30] hover:border-red-900 rounded bg-[#0F0F10] hover:bg-red-550/5 cursor-pointer transition-colors"
                title="Delete History Record"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="flex gap-2">
                <button 
                  onClick={() => onSelectJobForExplorer(job)}
                  className="bg-[#0F0F10] border border-[#2D2D30] hover:border-[#3D3D40] text-slate-300 hover:text-white px-3.5 py-2 rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Code className="w-3.5 h-3.5" />
                  Explore Code
                </button>
                {job.zipUrl && (
                  <a 
                    href={job.zipUrl}
                    className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white px-4 py-2 rounded text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download ZIP
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
