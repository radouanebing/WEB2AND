/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
  Layers, 
  Terminal,
  FileCode,
  Sliders,
  Play,
  Download,
  Smartphone,
  CheckCircle2,
  FileArchive,
  Loader2,
  PackageCheck,
  Cloud,
  CloudOff
} from 'lucide-react';
import { SystemDiagnostics } from '../types.js';

interface DashboardProps {
  diagnostics: SystemDiagnostics;
  onRefresh: () => void;
  langStrings: any;
  setTab: (tab: string) => void;
  systemMode?: { mode: string; remoteEnabled: boolean };
}

interface CompileFile {
  name: string;
  category: string;
  size: string;
  updatedAt: string;
  path: string;
}

export default function DashboardView({ 
  diagnostics, 
  onRefresh, 
  langStrings, 
  setTab,
  systemMode = { mode: "LOCAL", remoteEnabled: false }
}: DashboardProps) {
  const [compiledFiles, setCompiledFiles] = useState<CompileFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [buildLogs, setBuildLogs] = useState<string[]>([]);
  const [logsOpen, setLogsOpen] = useState(false);
  const [buildProgress, setBuildProgress] = useState<{ status: string; percentage: number; error: string | null } | null>(null);
  const [remoteBuildError, setRemoteBuildError] = useState<string | null>("Failed to connect to Remote Compile Instance: Connection timeout");

  // Export Pipeline States (Web2Android V3 Export Integration)
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportReport, setExportReport] = useState<{
    size: string;
    fileCount: number;
    packageName: string;
    capacitorVersion: string;
  } | null>(null);
  const [exportValidation, setExportValidation] = useState<{
    hasPackageJson: boolean;
    hasBuildOutput: boolean;
    hasCapacitorConfig: boolean;
    hasAndroidResources: boolean;
    hasLauncherIcons: boolean;
    isValid: boolean;
  } | null>(null);
  const [showReport, setShowReport] = useState(false);

  const handleExportAndroidStudio = async () => {
    setExporting(true);
    setExportError(null);
    try {
      const res = await fetch("/api/export/android-studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setExportReport(data.report);
        setExportValidation(data.validationReport);
        setShowReport(true);
        
        // Auto-download file
        const link = document.createElement("a");
        link.href = data.downloadUrl;
        link.download = "android-studio-project.zip";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        setExportError(data.error || "Failed to generate Android Studio export archive.");
        if (data.validationReport) {
          setExportValidation(data.validationReport);
        }
      }
    } catch (err: any) {
      setExportError(`Export pipeline connection error: ${err.message}`);
    } finally {
      setExporting(false);
    }
  };

  const fetchCompiledFiles = async () => {
    setLoadingFiles(true);
    try {
      const res = await fetch('/api/local-compiler/files');
      if (res.ok) {
        const data = await res.json();
        setCompiledFiles(data.files || []);
      }
    } catch (e) {
      console.error("Failed to fetch compilation outputs:", e);
    } finally {
      setLoadingFiles(false);
    }
  };

  const handleRunCompilation = async () => {
    setIsCompiling(true);
    setLogsOpen(true);
    setBuildLogs(["[INFO] Initiating Web2Android compiler trigger...", "[CMD] npx tsx build-android.ts"]);
    setBuildProgress({ status: "Preparing local compiler environment...", percentage: 1, error: null });

    // Poll the server dynamically for active compilation progress metrics
    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch('/api/local-compiler/status');
        if (res.ok) {
          const data = await res.json();
          setBuildProgress(data);
        }
      } catch (e) {
        console.error("Failed to poll build status:", e);
      }
    }, 700);

    try {
      const res = await fetch('/api/local-compiler/build', { method: 'POST' });
      const data = await res.json();
      if (data.logs && data.logs.length > 0) {
        setBuildLogs(data.logs);
      } else if (data.error) {
        setBuildLogs(prev => [...prev, `[ERROR] Build rejected: ${data.error}`]);
      }

      // Execute final state sync
      try {
        const resFinal = await fetch('/api/local-compiler/status');
        if (resFinal.ok) {
          const dataFinal = await resFinal.json();
          setBuildProgress(dataFinal);
        }
      } catch (e) {}

      await fetchCompiledFiles();
    } catch (err: any) {
      setBuildLogs(prev => [...prev, `[ERROR] Connection failure: ${err.message}`]);
    } finally {
      clearInterval(pollInterval);
      setIsCompiling(false);
    }
  };

  // Check current/initial runner progress states on page mounting
  const checkInitialStatus = async () => {
    try {
      const res = await fetch('/api/local-compiler/status');
      if (res.ok) {
        const data = await res.json();
        if (data && data.status !== "Idle" && data.percentage > 0) {
          setBuildProgress(data);
        }
      }
    } catch (e) {}
  };

  useEffect(() => {
    fetchCompiledFiles();
    checkInitialStatus();
  }, []);

  const getDownloadType = (filename: string) => {
    if (filename === 'app-debug.apk') return 'debug-apk';
    if (filename === 'app-release.apk') return 'release-apk';
    if (filename === 'app-release.aab') return 'release-aab';
    return 'debug-apk';
  };

  const cards = [
    { name: "NodeJS", version: diagnostics.nodeVersion, status: diagnostics.nodeStatus, desc: "JavaScript Runtime Engine" },
    { name: "NPM (PackageManager)", version: diagnostics.npmVersion, status: diagnostics.npmStatus, desc: "Package Dependency Installer" },
    { name: "Java JDK", version: diagnostics.javaVersion, status: diagnostics.javaStatus, desc: "Compiler for Android Bytecode" },
    { name: "Gradle build Tool", version: diagnostics.gradleVersion, status: diagnostics.gradleStatus, desc: "Automated Build Compiler Pipeline" },
    { name: "Android SDK", version: diagnostics.androidSdkVersion, status: diagnostics.androidSdkStatus, desc: "Android API Tools and Emulator libraries" },
    { name: "Capacitor Mobile CLI", version: diagnostics.capacitorVersion, status: diagnostics.capacitorStatus, desc: "Native Bridge and Web Synchronization Applet" },
  ];

  return (
    <div className="space-y-6 animate-fade-in text-[#E0E0E0]" id="dashboard_view_container">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#18181A] via-[#1c1c1f] to-[#252528] text-white rounded-xl p-6 border border-[#2D2D30] shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center pr-8 pointer-events-none">
          <Cpu className="w-48 h-48 text-indigo-400 rotate-12" />
        </div>
        <div className="max-w-2xl">
          <span className="bg-indigo-500/10 text-indigo-300 font-mono text-[10px] px-2.5 py-1 rounded border border-indigo-500/30 uppercase tracking-widest font-bold">
            v2.6 Enterprise Engine
          </span>
          <h1 className="text-2xl font-bold tracking-tight mt-3 text-white font-sans">
            {langStrings.title}
          </h1>
          <p className="text-[#909090] text-xs mt-2 leading-relaxed">
            {langStrings.converterDesc}
          </p>
          <div className="mt-5 flex gap-3">
            <button 
              onClick={() => setTab('wizard')}
              className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded transition-all shadow-lg shadow-indigo-900/20 flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
              {langStrings.convert}
            </button>
            <button 
              onClick={() => setTab('coach')}
              className="bg-[#2D2D30] hover:bg-[#3d3d40] border border-[#2D2D30] text-slate-100 text-xs font-semibold px-4 py-2 rounded transition-all cursor-pointer"
            >
              {langStrings.aiCoach}
            </button>
          </div>
        </div>
      </div>

      {/* Local Compiler outputs and direct actions panel */}
      <div className="bg-[#18181A] border border-[#2D2D30] rounded-xl p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#2D2D30] pb-5">
          <div>
            <span className="bg-emerald-500/10 text-emerald-400 font-mono text-[9px] px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-widest font-bold">
              Standalone Production Outputs
            </span>
            <h2 className="text-lg font-bold text-white mt-1.5 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-indigo-400" />
              Android Studio Compilation Center: APK & AAB
            </h2>
            <p className="text-xs text-[#808080] mt-1">
              Directly build, monitor, and download pre-signed installation APK packages and release-ready bundle archives.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchCompiledFiles}
              disabled={loadingFiles || isCompiling}
              className="p-2 border border-[#2D2D30] bg-[#1F1F22] hover:bg-[#2A2A2D] text-[#A0A0A0] hover:text-white rounded-lg transition disabled:opacity-50"
              title="Scan Build Folders"
              type="button"
            >
              <RefreshCw className={`w-4 h-4 ${loadingFiles ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleRunCompilation}
              disabled={isCompiling}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4  py-2 rounded-lg flex items-center gap-1.5 disabled:opacity-50 transition shadow-md shadow-emerald-950/20 cursor-pointer"
              type="button"
            >
              {isCompiling ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Compiling App...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Build APKs & AAB</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Interactive Progress Indicator component for active compilation */}
        {(isCompiling || (buildProgress && buildProgress.percentage > 0)) && (
          <div className="mt-5 bg-[#121214] border border-[#2D2D30] rounded-xl p-5 shadow-inner">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <Loader2 className={`w-4 h-4 text-indigo-400 ${isCompiling ? 'animate-spin' : ''}`} />
                <span className="text-xs font-semibold text-white uppercase tracking-wider font-mono">
                  {isCompiling ? "Active Android Studio Gradle Build Subsystem" : "Last Compilation Report Metrics"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-indigo-400 font-mono font-bold text-sm">
                  {buildProgress ? buildProgress.percentage : 0}%
                </span>
                {buildProgress && !isCompiling && (
                  <button 
                    onClick={() => setBuildProgress(null)} 
                    className="text-[10px] text-stone-500 hover:text-[#FF5555] font-mono border border-stone-800 hover:border-stone-650 px-2 py-0.5 rounded cursor-pointer transition"
                    title="Dismiss Progress Metric UI"
                  >
                    Clear Summary
                  </button>
                )}
              </div>
            </div>

            {/* Elegant full-width tracked Progress Bar with glowing animation */}
            <div className="h-2 w-full bg-[#1E1E22] rounded-full overflow-hidden relative border border-[#2D2D30]">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 transition-all duration-300 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                style={{ width: `${buildProgress ? buildProgress.percentage : 0}%` }}
              />
            </div>

            {/* Stage indicators and specific sub-label */}
            <div className="mt-2 text-stone-500 text-[10px] font-mono flex justify-between px-1">
              <span className={(buildProgress?.percentage ?? 0) >= 12 ? 'text-indigo-400 font-bold' : ''}>1. Syncing & Assets</span>
              <span className={(buildProgress?.percentage ?? 0) >= 75 ? 'text-indigo-400 font-bold' : ''}>2. Assemble Debug</span>
              <span className={(buildProgress?.percentage ?? 0) >= 82 ? 'text-indigo-400 font-bold' : ''}>3. Assemble Release</span>
              <span className={(buildProgress?.percentage ?? 0) >= 92 ? 'text-indigo-400 font-bold' : ''}>4. Bundle Play AAB</span>
            </div>

            {/* Active Status Log text */}
            <div className="mt-4 bg-[#0A0A0B] border border-[#222225] p-3.5 rounded-lg flex flex-col gap-1">
              <div className="text-[10px] text-stone-500 font-mono uppercase tracking-widest font-bold">Current Activity Task</div>
              <div className="text-xs text-white font-mono font-semibold flex items-center gap-2">
                {isCompiling ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping shrink-0" />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${buildProgress?.error ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                )}
                <span>{buildProgress?.status || "Analyzing environment..."}</span>
              </div>
              {buildProgress?.error && (
                <div className="mt-2 text-rose-400 text-[11px] bg-rose-950/20 border border-rose-900/30 px-3 py-2 rounded-md font-mono">
                  <strong>Process Error:</strong> {buildProgress.error}
                </div>
              )}
            </div>

            {/* Checklist milestone tracking nodes */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              {/* Milestone 1: Syncing assets */}
              <div className={`p-2.5 rounded-lg border text-center flex flex-col items-center justify-center transition-all ${
                (buildProgress?.percentage ?? 0) >= 75 
                  ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-400 font-bold' 
                  : (buildProgress?.percentage ?? 0) >= 12 && isCompiling
                    ? 'bg-indigo-950/15 border-indigo-500/30 text-indigo-300 animate-pulse'
                    : 'bg-[#18181A]/40 border-[#2D2D30]/50 text-stone-600'
              }`}>
                <CheckCircle2 className="w-4 h-4 mb-1" />
                <span className="text-[10px] font-semibold font-mono tracking-wider uppercase">1. Syncing</span>
                <span className="text-[8px] opacity-75 mt-0.5">Asset Bridging</span>
              </div>

              {/* Milestone 2: Assemble Debug */}
              <div className={`p-2.5 rounded-lg border text-center flex flex-col items-center justify-center transition-all ${
                (buildProgress?.percentage ?? 0) >= 82
                  ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-400 font-bold'
                  : (buildProgress?.percentage ?? 0) >= 75 && isCompiling
                    ? 'bg-indigo-950/15 border-indigo-500/30 text-indigo-300 animate-pulse'
                    : 'bg-[#18181A]/40 border-[#2D2D30]/50 text-stone-600'
              }`}>
                <CheckCircle2 className="w-4 h-4 mb-1" />
                <span className="text-[10px] font-semibold font-mono tracking-wider uppercase">2. Debug APK</span>
                <span className="text-[8px] opacity-75 mt-0.5">Assemble Task</span>
              </div>

              {/* Milestone 3: Assemble Release */}
              <div className={`p-2.5 rounded-lg border text-center flex flex-col items-center justify-center transition-all ${
                (buildProgress?.percentage ?? 0) >= 92
                  ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-400 font-bold'
                  : (buildProgress?.percentage ?? 0) >= 82 && isCompiling
                    ? 'bg-indigo-950/15 border-indigo-500/30 text-indigo-300 animate-pulse'
                    : 'bg-[#18181A]/40 border-[#2D2D30]/50 text-stone-600'
              }`}>
                <CheckCircle2 className="w-4 h-4 mb-1" />
                <span className="text-[10px] font-semibold font-mono tracking-wider uppercase">3. Release APK</span>
                <span className="text-[8px] opacity-75 mt-0.5">Assemble Task</span>
              </div>

              {/* Milestone 4: Bundle Release */}
              <div className={`p-2.5 rounded-lg border text-center flex flex-col items-center justify-center transition-all ${
                (buildProgress?.percentage ?? 0) >= 100
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold'
                  : (buildProgress?.percentage ?? 0) >= 92 && isCompiling
                    ? 'bg-indigo-950/15 border-indigo-500/30 text-indigo-300 animate-pulse'
                    : 'bg-[#18181A]/40 border-[#2D2D30]/50 text-stone-600'
              }`}>
                <CheckCircle2 className="w-4 h-4 mb-1" />
                <span className="text-[10px] font-semibold font-mono tracking-wider uppercase">4. Play AAB</span>
                <span className="text-[8px] opacity-75 mt-0.5">Bundle Task</span>
              </div>
            </div>
          </div>
        )}

        {/* Live Logs Viewport */}
        {logsOpen && (
          <div className="mt-5 bg-[#0A0A0B] border border-[#2D2D30] rounded-lg p-4 font-mono text-xs">
            <div className="flex justify-between items-center border-b border-[#2D2D30] pb-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-pulse" />
                <span className="text-[10px] text-stone-400 uppercase tracking-wider font-bold">Automation Pipeline Ticker</span>
              </div>
              <button 
                onClick={() => setLogsOpen(false)} 
                className="text-[10px] text-stone-500 hover:text-stone-300"
                type="button"
              >
                Hide Console
              </button>
            </div>
            <div className="max-h-44 overflow-y-auto space-y-1 scrollbar-thin text-[#A0A0A0] leading-relaxed">
              {buildLogs.map((log, index) => {
                let colorClass = "text-stone-300";
                if (log.includes("[SUCCESS]")) colorClass = "text-emerald-400 font-semibold";
                if (log.includes("[ERROR]")) colorClass = "text-rose-400 font-semibold";
                if (log.includes("[WARNING]")) colorClass = "text-amber-400";
                if (log.includes("[CMD]")) colorClass = "text-indigo-400 font-semibold";

                return (
                  <div key={index} className={colorClass}>
                    {log}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Current artifacts listing */}
        <div className="mt-5">
          <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider font-mono mb-3">
            Available Distribution Packages
          </h3>
          {compiledFiles.length === 0 ? (
            <div className="bg-[#0F0F10] border border-[#2D2D30]/60 p-5 rounded-lg text-center">
              <PackageCheck className="w-8 h-8 text-stone-600 mx-auto mb-2" />
              <p className="text-xs text-[#808080]">No precompiled distribution packages found inside <code>/outputs/</code></p>
              <p className="text-[10px] text-stone-600 mt-1">Click "Build APKs & AAB" or perform a Conversion in the wizard to write distribution artifacts.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {compiledFiles.map((file, idx) => {
                const isAab = file.name.endsWith('.aab');
                const isRelease = file.name.includes('release');
                return (
                  <div 
                    key={idx}
                    className="bg-[#0F0F10] border border-[#2D2D30] hover:border-indigo-500/20 p-4 rounded-xl flex flex-col justify-between group transition"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <div className="p-2 bg-indigo-950/20 border border-indigo-900/20 rounded-lg text-indigo-400">
                          <FileArchive className="w-5 h-5" />
                        </div>
                        <span className={`text-[9px] font-mono font-bold uppercase tracking-wide px-2 py-0.5 rounded border ${
                          isAab 
                            ? 'bg-purple-950/35 text-purple-300 border-purple-900/40' 
                            : isRelease 
                              ? 'bg-emerald-950/35 text-emerald-300 border-emerald-900/40'
                              : 'bg-indigo-950/35 text-indigo-300 border-indigo-900/40'
                        }`}>
                          {isAab ? 'Google Play AAB' : isRelease ? 'Release APK' : 'Debug APK'}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-white mt-3 truncate" title={file.name}>
                        {file.name}
                      </h4>
                      <p className="text-[10px] text-stone-500 mt-1 font-mono">Location: {file.path}</p>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-[#2D2D30] flex items-center justify-between text-xs">
                      <div>
                        <span className="text-stone-400 font-mono font-medium">{file.size}</span>
                        <span className="text-[#606060] text-[9px] block">Compiled asset size</span>
                      </div>
                      <a
                        href={`/api/local-compiler/download?type=${getDownloadType(file.name)}`}
                        className="bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/30 hover:border-indigo-500 text-indigo-300 hover:text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition text-[11px] font-medium"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Android Studio Export Pipeline (Web2Android V3 Phase) */}
      <div className="bg-[#18181A] border border-[#2D2D30] rounded-xl p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#2D2D30] pb-5">
          <div>
            <span className="bg-indigo-500/10 text-indigo-400 font-mono text-[9px] px-2.5 py-1 rounded border border-indigo-500/20 uppercase tracking-widest font-bold">
              Standalone Project Exporter
            </span>
            <h2 className="text-lg font-bold text-white mt-1.5 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              Android Studio Export Pipeline
            </h2>
            <p className="text-xs text-[#808080] mt-1">
              Package your synced assets, Gradle wrappers, and native layout configurations into a ready-to-import Studio project.
            </p>
          </div>
          <div>
            <button
              onClick={handleExportAndroidStudio}
              disabled={exporting}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4.5 py-2.5 rounded-lg flex items-center gap-2 transition shadow-md shadow-indigo-950/20 cursor-pointer disabled:opacity-50"
              type="button"
            >
              {exporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Packaging Project...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Export Android Studio Project</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Validation Panel to display checkpoints */}
        <div className="mt-5 bg-[#0F0F10] border border-[#2D2D30]/50 rounded-xl p-4">
          <h3 className="text-[10px] font-bold text-[#808080] uppercase tracking-widest font-mono mb-3">
            Active Pre-Flight Validation Checkpoints
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {/* 1. package.json */}
            <div className={`p-3 rounded-lg border flex flex-col items-center text-center ${
              exportValidation 
                ? exportValidation.hasPackageJson 
                  ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-rose-950/15 border-rose-500/30 text-rose-300'
                : 'bg-[#18181A]/40 border-[#2D2D30]/50 text-[#808080]'
            }`}>
              <CheckCircle2 className={`w-4 h-4 mb-1.5 ${exportValidation?.hasPackageJson ? 'text-emerald-400' : 'text-stone-600'}`} />
              <span className="text-[10px] font-bold font-mono uppercase">package.json</span>
              <span className="text-[8px] opacity-75 mt-0.5">{exportValidation ? (exportValidation.hasPackageJson ? 'Verified' : 'Missing') : 'Unverified'}</span>
            </div>

            {/* 2. build output directory */}
            <div className={`p-3 rounded-lg border flex flex-col items-center text-center ${
              exportValidation 
                ? exportValidation.hasBuildOutput 
                  ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-rose-950/15 border-rose-500/30 text-rose-300'
                : 'bg-[#18181A]/40 border-[#2D2D30]/50 text-[#808080]'
            }`}>
              <CheckCircle2 className={`w-4 h-4 mb-1.5 ${exportValidation?.hasBuildOutput ? 'text-emerald-400' : 'text-stone-600'}`} />
              <span className="text-[10px] font-bold font-mono uppercase">Build Output</span>
              <span className="text-[8px] opacity-75 mt-0.5">{exportValidation ? (exportValidation.hasBuildOutput ? 'Verified' : 'Missing Index') : 'Unverified'}</span>
            </div>

            {/* 3. capacitor configuration */}
            <div className={`p-3 rounded-lg border flex flex-col items-center text-center ${
              exportValidation 
                ? exportValidation.hasCapacitorConfig 
                  ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-rose-950/15 border-rose-500/30 text-rose-300'
                : 'bg-[#18181A]/40 border-[#2D2D30]/50 text-[#808080]'
            }`}>
              <CheckCircle2 className={`w-4 h-4 mb-1.5 ${exportValidation?.hasCapacitorConfig ? 'text-emerald-400' : 'text-stone-600'}`} />
              <span className="text-[10px] font-bold font-mono uppercase">Capacitor Config</span>
              <span className="text-[8px] opacity-75 mt-0.5">{exportValidation ? (exportValidation.hasCapacitorConfig ? 'Verified' : 'Missing') : 'Unverified'}</span>
            </div>

            {/* 4. Android resources */}
            <div className={`p-3 rounded-lg border flex flex-col items-center text-center ${
              exportValidation 
                ? exportValidation.hasAndroidResources 
                  ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-rose-950/15 border-rose-500/30 text-rose-300'
                : 'bg-[#18181A]/40 border-[#2D2D30]/50 text-[#808080]'
            }`}>
              <CheckCircle2 className={`w-4 h-4 mb-1.5 ${exportValidation?.hasAndroidResources ? 'text-emerald-400' : 'text-stone-600'}`} />
              <span className="text-[10px] font-bold font-mono uppercase">Android Res</span>
              <span className="text-[8px] opacity-75 mt-0.5">{exportValidation ? (exportValidation.hasAndroidResources ? 'Verified' : 'Missing') : 'Unverified'}</span>
            </div>

            {/* 5. launcher icons */}
            <div className={`p-3 rounded-lg border flex flex-col items-center text-center ${
              exportValidation 
                ? exportValidation.hasLauncherIcons 
                  ? 'bg-emerald-950/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-rose-950/15 border-rose-500/30 text-rose-300'
                : 'bg-[#18181A]/40 border-[#2D2D30]/50 text-[#808080]'
            }`}>
              <CheckCircle2 className={`w-4 h-4 mb-1.5 ${exportValidation?.hasLauncherIcons ? 'text-emerald-400' : 'text-stone-600'}`} />
              <span className="text-[10px] font-bold font-mono uppercase">Launcher Icons</span>
              <span className="text-[8px] opacity-75 mt-0.5">{exportValidation ? (exportValidation.hasLauncherIcons ? 'Verified' : 'Missing') : 'Unverified'}</span>
            </div>
          </div>
        </div>

        {/* Display Error Message if any */}
        {exportError && (
          <div className="mt-4 bg-rose-950/20 border border-rose-900/30 p-4 rounded-xl text-xs leading-relaxed text-rose-300">
            <strong>Export Verification Failed:</strong> {exportError}
            <p className="text-[10px] text-rose-400/80 mt-1">Please ensure your web app is fully built (using the compiler above) and all assets are fully verified.</p>
          </div>
        )}

        {/* Completion Report (Show: Export size, File count, Android package name, Capacitor version) */}
        {showReport && exportReport && (
          <div className="mt-5 bg-gradient-to-br from-indigo-950/15 to-[#121214] border border-indigo-500/20 p-5 rounded-xl animate-fade-in relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-5 flex items-end pointer-events-none">
              <CheckCircle className="w-32 h-32 text-emerald-400" />
            </div>
            
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5 uppercase font-mono tracking-wide">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Android Studio Project Packaged
            </h3>
            
            <p className="text-[11px] text-stone-400 mt-1 border-b border-[#2D2D30] pb-3">
              The project is fully packaged and ready to compile on your machine.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="bg-[#0A0A0B]/55 border border-[#1E1E22] p-3 rounded-lg text-center font-mono">
                <span className="text-[#808080] text-[9px] block uppercase tracking-wider">Export Size</span>
                <span className="text-white text-sm font-bold mt-1 inline-block">{exportReport.size}</span>
              </div>
              <div className="bg-[#0A0A0B]/55 border border-[#1E1E22] p-3 rounded-lg text-center font-mono">
                <span className="text-[#808080] text-[9px] block uppercase tracking-wider">File Count</span>
                <span className="text-white text-sm font-bold mt-1 inline-block">{exportReport.fileCount}</span>
              </div>
              <div className="bg-[#0A0A0B]/55 border border-[#1E1E22] p-3 rounded-lg text-center font-mono">
                <span className="text-[#808080] text-[9px] block uppercase tracking-wider">Package Name</span>
                <span className="text-white text-xs font-bold mt-1 inline-block truncate max-w-full" title={exportReport.packageName}>{exportReport.packageName}</span>
              </div>
              <div className="bg-[#0A0A0B]/55 border border-[#1E1E22] p-3 rounded-lg text-center font-mono">
                <span className="text-[#808080] text-[9px] block uppercase tracking-wider">Capacitor Engine</span>
                <span className="text-white text-xs font-bold mt-1 inline-block">{exportReport.capacitorVersion}</span>
              </div>
            </div>

            <div className="mt-4 p-3.5 bg-[#0F0F10] border border-[#232326] rounded-lg text-stone-400 text-[11px] leading-relaxed">
              <h4 className="text-white font-bold mb-1.5 text-xs">🚀 Standalone Local Compilation Steps:</h4>
              <ul className="list-disc pl-4 space-y-1">
                <li>Extract the downloaded <code>android-studio-project.zip</code> package.</li>
                <li>Ensure you have the <strong className="text-indigo-300">Android SDK</strong> and <strong className="text-indigo-300">Java JDK 17</strong> configured.</li>
                <li>Open the extracted root directory directly in <strong className="text-indigo-300">Android Studio</strong>.</li>
                <li>To build the app package from command line, run: <code className="bg-[#1A1A1E] text-indigo-400 font-bold px-1.5 py-0.5 rounded border border-[#2D2D30]">gradlew.bat assembleDebug</code></li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Cloud Compilation Pipeline (Web2Android V3 Critical Fix) */}
      <div className="bg-[#18181A] border border-[#2D2D30] rounded-xl p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#2D2D30] pb-5">
          <div>
            <span className={`font-mono text-[9px] px-2.5 py-1 rounded inline-block uppercase tracking-widest font-bold ${
              systemMode.mode === "REMOTE" 
                ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' 
                : 'bg-zinc-500/10 text-[#808080] border border-zinc-500/25'
            }`}>
              {systemMode.mode === "REMOTE" ? "Active Remote Build System" : "Remote Compilation Service (Local Mode)"}
            </span>
            <h2 className="text-lg font-bold text-white mt-1.5 flex items-center gap-2">
              <Cloud className="w-5 h-5 text-indigo-400" />
              Cloud Compilation Pipeline
            </h2>
            <p className="text-xs text-[#808080] mt-1">
              Delegate compilation workloads to high-speed remote build instances directly over API.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              disabled={systemMode.mode === "LOCAL"}
              className="bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 disabled:opacity-30 disabled:hover:bg-purple-600 disabled:cursor-not-allowed transition cursor-pointer"
              type="button"
            >
              <Cpu className="w-4 h-4" />
              <span>Trigger Remote Build</span>
            </button>
          </div>
        </div>

        {/* If in REMOTE mode & has errors, show remote build errors. If LOCAL, hide them completely! */}
        {systemMode.mode === "REMOTE" && remoteBuildError && (
          <div className="mt-4 bg-rose-950/20 border border-rose-900/30 p-3.5 rounded-lg text-xs leading-relaxed text-rose-300">
            <strong>Remote Build Pipeline Failure:</strong> {remoteBuildError}
          </div>
        )}

        {/* Informative description if in LOCAL mode to build confidence */}
        {systemMode.mode === "LOCAL" && (
          <p className="text-[#808080] text-[11px] mt-4 italic">
            * Remote Cloud Compilation is deactivated because <code>REMOTE_BUILD_SERVER_URL</code> and <code>REMOTE_BUILD_SERVER_API_KEY</code> are not configured in system credentials. Standing by in high-efficiency Local compilation mode.
          </p>
        )}
      </div>

      {/* Diagnostics Grid */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-[10px] font-bold text-[#808080] uppercase tracking-widest flex items-center gap-2 font-mono">
            <Sliders className="w-4 h-4 text-indigo-400" />
            {langStrings.diagnostics}
          </h2>
          <button 
            onClick={onRefresh}
            className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 focus:outline-none transition-colors border border-[#2D2D30] bg-[#18181A] px-3 py-1.5 rounded cursor-pointer hover:bg-[#222225]"
          >
            <RefreshCw className="w-3 h-3" />
            Verify Ports & SDKs
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card, i) => (
            <div 
              key={i}
              className="bg-[#18181A] border border-[#2D2D30] rounded-xl p-5 hover:border-indigo-500/45 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-semibold text-white text-sm">{card.name}</h3>
                    <p className="text-[#808080] text-[11px] mt-0.5">{card.desc}</p>
                  </div>
                  <span className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider shrink-0 ${
                    card.status === 'green' 
                      ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-900/30' 
                      : 'bg-red-950/20 text-red-400 border border-red-900/30 font-bold animate-pulse'
                  }`}>
                    <span className={`w-1 h-1 rounded-full ${card.status === 'green' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    {card.status === 'green' ? langStrings.installed : langStrings.missing}
                  </span>
                </div>
                <div className="mt-4 bg-[#0F0F10] p-3 rounded border border-[#2D2D30]">
                  <span className="text-[#808080] text-[11px] font-mono">{langStrings.version}: </span>
                  <span className="text-indigo-300 text-[11px] font-mono font-semibold">{card.version}</span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#2D2D30] flex items-center text-[10px] text-[#666]">
                <Terminal className="w-3.5 h-3.5 mr-2 text-slate-600" />
                <span>Configured workspace node</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Info Notice card explaining self-healing */}
      <div className="bg-[#18181A] border border-[#2D2D30] rounded-xl p-5 flex gap-4 items-start">
        <div className="p-3 bg-indigo-950/20 text-indigo-400 rounded-lg border border-indigo-900/20">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm">Automated Self-Healing Dependency Pipeline</h3>
          <p className="text-[#808080] text-xs mt-1 leading-relaxed">
            The design engine automatically verifies the required Android components during step 6 of compilation. 
            If Capacitor nodes, npm repositories, or Gradle configurations are reported as <span className="text-red-400 font-bold">MISSING</span>, 
            the Studio initiates intelligent local repairs, installs appropriate versions, and retries compilation automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
