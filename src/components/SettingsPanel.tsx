/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  SlidersHorizontal, 
  CheckCircle, 
  Globe, 
  Settings,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { SystemDiagnostics } from '../types.js';

interface SettingsPanelProps {
  diagnostics: SystemDiagnostics;
  onToggleStatus: (tool: string, status: 'green' | 'red') => void;
  lang: 'en' | 'ar' | 'fr';
  onSetLang: (l: 'en' | 'ar' | 'fr') => void;
  langStrings: any;
}

export default function SettingsPanel({ 
  diagnostics, 
  onToggleStatus, 
  lang, 
  onSetLang, 
  langStrings 
}: SettingsPanelProps) {
  const tools = [
    { id: "node", label: "NodeJS Runtime Environment" },
    { id: "npm", label: "NPM Package Manager" },
    { id: "java", label: "Java JDK Compiler version 17" },
    { id: "gradle", label: "Gradle Automatic Build Command" },
    { id: "androidSdk", label: "Android SDK platform-tools" },
    { id: "capacitor", label: "Capacitor Mobile Native Sync CLI" },
  ];

  return (
    <div className="space-y-6" id="settings_panel_page">
      <div className="bg-[#18181A] border border-[#2D2D30] rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-4 font-mono uppercase tracking-wider">
          <Globe className="w-5 h-5 text-indigo-400" />
          General Localization & Layout Language
        </h2>
        <p className="text-[#808080] text-xs mb-4">
          Configure the active locale for terms, alerts, wizards, design modules, and final compiler logs:
        </p>
        <div className="flex gap-3">
          {[
            { id: "en", label: "English / LTR" },
            { id: "ar", label: "العربية / RTL" },
            { id: "fr", label: "Français / LTR" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => onSetLang(item.id as 'en' | 'ar' | 'fr')}
              className={`px-4 py-2 rounded border text-xs font-semibold cursor-pointer transition-all ${
                lang === item.id 
                  ? "bg-indigo-600 text-white border-indigo-500 shadow-md" 
                  : "bg-[#0F0F10] text-[#808080] border-[#2D2D30] hover:border-[#3D3D40]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#18181A] border border-[#2D2D30] rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-2 font-mono uppercase tracking-wider">
          <SlidersHorizontal className="w-5 h-5 text-indigo-400" />
          Simulate Android Compiler Diagnostics (QA Workroom)
        </h2>
        <p className="text-[#808080] text-[#808080]/90 text-xs mb-6">
          Intentionally mark system binaries as <span className="text-red-400 font-bold">MISSING</span> to test Web2Android's elite <strong>Self-Healing Dependency Automations</strong> in Step 6 of the converter!
        </p>

        <div className="space-y-4">
          <div className="flex justify-end gap-2 mb-2 pb-2 border-b border-[#2D2D30]">
            <button 
              onClick={() => onToggleStatus('all', 'green')}
              className="text-xs bg-emerald-950/20 hover:bg-emerald-900/30 text-emerald-400 border border-emerald-900/45 px-3 py-1.5 rounded transition-colors cursor-pointer"
            >
              Simulate All Installed (GREEN)
            </button>
            <button 
              onClick={() => onToggleStatus('all', 'red')}
              className="text-xs bg-red-950/20 hover:bg-red-950/35 text-red-400 border border-red-900/40 px-3 py-1.5 rounded transition-colors cursor-pointer"
            >
              Simulate All Missing (RED)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tools.map((t) => {
              const statusKey = `${t.id}Status` as keyof SystemDiagnostics;
              const currentStatus = diagnostics[statusKey];

              return (
                <div key={t.id} className="bg-[#0F0F10] p-4 rounded border border-[#2D2D30] flex justify-between items-center">
                  <div>
                    <span className="text-stone-300 text-xs font-semibold font-sans">{t.label}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`w-2 h-2 rounded-full ${currentStatus === 'green' ? 'bg-emerald-400' : 'bg-red-400 animate-pulse'}`} />
                      <span className="text-slate-500 text-[10px] font-mono uppercase">
                        Current Diagnosis: {currentStatus === 'green' ? 'Capable' : 'Missing'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 bg-[#18181A] p-1 rounded border border-[#2D2D30]">
                    <button
                      onClick={() => onToggleStatus(t.id, 'green')}
                      className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                        currentStatus === 'green'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      Active
                    </button>
                    <button
                      onClick={() => onToggleStatus(t.id, 'red')}
                      className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                        currentStatus === 'red'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      Fail
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-[#18181A] border border-[#2D2D30] p-5 rounded-xl flex gap-4 items-center">
        <div className="p-3 bg-indigo-950/25 text-indigo-400 rounded-lg border border-indigo-900/25">
          <Zap className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-indigo-300 font-semibold text-sm">Self-Healing Execution Log Notice</h3>
          <p className="text-[#808080] text-xs mt-1.5 leading-relaxed">
            When you launch a build with one or more tools marked as <strong>Fail (RED)</strong>, the compilation console logs will alert the developer to the missing environment, automatically load an fallback node environment patch, verify dependency trees, resolve Gradle version mismatches, and heal itself back to Green compiled status!
          </p>
        </div>
      </div>
    </div>
  );
}
