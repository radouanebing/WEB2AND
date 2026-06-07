/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Cpu, 
  RefreshCw, 
  Code, 
  Database, 
  BrainCircuit, 
  Sliders, 
  Globe, 
  X, 
  FileCode2,
  ListRestart
} from 'lucide-react';
import { translations, LanguageCode } from './components/Localization.js';
import DashboardView from './components/DashboardView.js';
import ConversionWizard from './components/ConversionWizard.js';
import HistoryList from './components/HistoryList.js';
import SettingsPanel from './components/SettingsPanel.js';
import AiCoachSidebar from './components/AiCoachSidebar.js';
import { SystemDiagnostics, ConversionJob } from './types.js';
import { 
  auth, 
  db, 
  loginWithGoogle, 
  logoutUser, 
  handleFirestoreError,
  OperationType
} from './firebase.js';
import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot 
} from 'firebase/firestore';
import { LogIn, LogOut, Cloud, CloudOff } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'wizard' | 'history' | 'coach' | 'settings'>('dashboard');
  const [lang, setLang] = useState<LanguageCode>('en');
  const [diagnostics, setDiagnostics] = useState<SystemDiagnostics>({
    nodeVersion: "v20.11.0",
    nodeStatus: "green",
    npmVersion: "10.2.4",
    npmStatus: "green",
    javaVersion: "Java 17.0.9 (Temurin)",
    javaStatus: "green",
    gradleVersion: "Gradle 9.1",
    gradleStatus: "green",
    androidSdkVersion: "API 34 (UpsideDownCake)",
    androidSdkStatus: "green",
    capacitorVersion: "@capacitor/cli v6.0.0",
    capacitorStatus: "green"
  });
  
  const [presets, setPresets] = useState<any[]>([]);
  const [historyJobs, setHistoryJobs] = useState<ConversionJob[]>([]);
  const [explorerJob, setExplorerJob] = useState<ConversionJob | null>(null);
  const [systemMode, setSystemMode] = useState<{ mode: string; remoteEnabled: boolean }>({ mode: "LOCAL", remoteEnabled: false });

  // Firebase integration states
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isFirebaseLoaded, setIsFirebaseLoaded] = useState(false);

  // Active file inside code modal explorer
  const [expActiveFile, setExpActiveFile] = useState("");
  const [expActiveContent, setExpActiveContent] = useState("");

  const langStrings = translations[lang];
  const isRtl = lang === 'ar';

  // Load system mode from the server
  const loadSystemMode = async () => {
    try {
      const res = await fetch('/api/system/mode');
      if (res.ok) {
        const data = await res.json();
        setSystemMode(data);
      }
    } catch (e) {
      console.error("Failed to fetch system mode status:", e);
    }
  };

  // Load diagnostics and history from the server
  const loadDiagnostics = async () => {
    try {
      const res = await fetch('/api/diagnostics');
      const data = await res.json();
      setDiagnostics(data);
    } catch (e) {
      console.error("Failed to load backend diagnostics:", e);
    }
  };

  const loadHistoryAndPresets = async () => {
    try {
      const resHist = await fetch('/api/history');
      const histData = await resHist.json();
      
      // Store locally if not logged in to Firebase
      if (!auth.currentUser) {
        setHistoryJobs(histData);
      }

      const resPresets = await fetch('/api/presets');
      const presetsData = await resPresets.json();
      setPresets(presetsData);
    } catch (e) {
      console.error("Failed to load presets or histories:", e);
    }
  };

  // Sync auth action states
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsFirebaseLoaded(true);
    });
    return () => unsubscribe();
  }, []);

  // Synchronize Firestore jobs securely when authenticated
  useEffect(() => {
    if (!currentUser) {
      loadHistoryAndPresets();
      return;
    }

    const q = query(
      collection(db, 'jobs'),
      where('userId', '==', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fbJobs: any[] = [];
      snapshot.forEach((docSnap) => {
        fbJobs.push(docSnap.data());
      });
      // Sort client-side by timestamp descending
      fbJobs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setHistoryJobs(fbJobs);
    }, (error) => {
      console.error("Firestore snapshot error:", error);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleConversionSuccess = async () => {
    // 1. Reload local presets & history from Express
    await loadHistoryAndPresets();

    // 2. If logged in, automatically sync any new jobs definition to Firestore!
    if (auth.currentUser) {
      try {
        const resHist = await fetch('/api/history');
        const histData = await resHist.json();
        const userId = auth.currentUser.uid;

        for (const job of histData) {
          const jobRef = doc(db, 'jobs', job.id);
          await setDoc(jobRef, {
            ...job,
            userId: userId,
            syncedAt: new Date().toISOString()
          }, { merge: true });
        }
        console.log("Successfully synchronized jobs output to Cloud Firestore.");
      } catch (err) {
        console.error("Failed to synchronize jobs to Firestore:", err);
      }
    }
  };

  useEffect(() => {
    loadSystemMode();
    loadDiagnostics();
    loadHistoryAndPresets();
  }, []);

  // Sync RTL configurations layout structure on HTML root
  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang, isRtl]);

  // Handle mock diagnostics failures on setting screen
  const handleToggleStatus = async (tool: string, status: 'green' | 'red') => {
    try {
      const res = await fetch('/api/diagnostics/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool, status })
      });
      if (res.ok) {
        await loadDiagnostics();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteJob = async (id: string) => {
    try {
      const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await loadHistoryAndPresets();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenExplorerJob = (job: ConversionJob) => {
    setExplorerJob(job);
    // automatically load standard MainActivity.kt if existing config
    const paths = ["package.json", "capacitor.config.json", "settings.gradle", "build.gradle"];
    setExpActiveFile(paths[0]);
    setExpActiveContent(`// Mobile app configuration file archive\nApp ID: ${job.packageName}\nApp Title: ${job.projectName}\nFramework Targets: ${job.framework}`);
  };

  return (
    <div className="min-h-screen bg-[#0F0F10] text-[#E0E0E0] flex flex-col font-sans selection:bg-indigo-600 selection:text-white animate-fade-in" id="root_app_view">
      {/* Top Professional Header Navigation */}
      <header className="h-14 bg-[#18181A] border-b border-[#2D2D30] px-6 flex justify-between items-center z-10 sticky top-0 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center font-bold text-white shadow-lg text-sm">
            W2A
          </div>
          <div>
            <h1 className="text-xs font-semibold tracking-wide uppercase text-white leading-none">
              Web2Android Studio <span className="text-indigo-400 font-bold">Pro</span>
            </h1>
            <p className="text-[9px] text-[#808080] font-mono tracking-wider uppercase mt-0.5">Enterprise Automation Desk</p>
          </div>
          <div className="ml-1 flex items-center">
            {systemMode.mode === "REMOTE" ? (
              <span className="bg-purple-500/10 text-purple-400 font-mono text-[9px] px-2.5 py-1 rounded border border-purple-500/20 uppercase tracking-widest font-bold">
                REMOTE BUILD MODE
              </span>
            ) : (
              <span className="bg-blue-500/10 text-blue-400 font-mono text-[9px] px-2.5 py-1 rounded border border-blue-500/20 uppercase tracking-widest font-bold">
                LOCAL MODE
              </span>
            )}
          </div>
        </div>

        {/* Global Indicator Icons and Language Switcher */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex gap-3">
            <div className="flex items-center gap-2 text-[10px] bg-[#222225] px-2.5 py-1 rounded border border-[#333]">
              <span className={`w-1.5 h-1.5 rounded-full ${diagnostics.nodeStatus === 'green' ? 'bg-green-400' : 'bg-red-400 animate-pulse'}`} />
              <span className="text-[#A0A0A0]">NODE</span> <span className="text-white font-mono">{diagnostics.nodeVersion || "v20.11.0"}</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] bg-[#222225] px-2.5 py-1 rounded border border-[#333]">
              <span className={`w-1.5 h-1.5 rounded-full ${diagnostics.javaStatus === 'green' ? 'bg-green-400' : 'bg-red-400 animate-pulse'}`} />
              <span className="text-[#A0A0A0]">JAVA</span> <span className="text-white font-mono">{diagnostics.javaVersion ? diagnostics.javaVersion.split(' ')[1] || diagnostics.javaVersion : "v17.0.9"}</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] bg-[#222225] px-2.5 py-1 rounded border border-[#333]">
              <span className={`w-1.5 h-1.5 rounded-full ${diagnostics.capacitorStatus === 'green' ? 'bg-green-400' : 'bg-red-400'}`} />
              <span className="text-[#A0A0A0]">CAPACITOR</span> <span className="text-white font-mono">{diagnostics.capacitorVersion ? diagnostics.capacitorVersion.split(' ')[1] || diagnostics.capacitorVersion : "v6.0.0"}</span>
            </div>
          </div>

          <div className="w-px h-6 bg-[#2D2D30]"></div>

          <div className="flex items-center gap-1.5 bg-[#222225] border border-[#333] px-2.5 py-1.5 rounded text-xs">
            <Globe className="w-3.5 h-3.5 text-[#909090]" />
            <select 
              value={lang} 
              onChange={(e) => setLang(e.target.value as LanguageCode)}
              className="bg-transparent border-none text-slate-200 focus:outline-none cursor-pointer text-xs"
            >
              <option value="en" className="bg-[#18181A] text-slate-200">en (US)</option>
              <option value="ar" className="bg-[#18181A] text-slate-200">العربية (SA)</option>
              <option value="fr" className="bg-[#18181A] text-slate-200">fr (FR)</option>
            </select>
          </div>

          <div className="w-px h-6 bg-[#2D2D30]"></div>

          {/* Firebase Authentication & Cloud Sync Control */}
          <div className="flex items-center gap-2">
            {currentUser ? (
              <div className="flex items-center gap-2 bg-emerald-950/20 border border-emerald-950 px-2 py-1 rounded-lg">
                <Cloud className="w-3.5 h-3.5 text-emerald-400" />
                <div className="flex flex-col items-start leading-none gap-0.5">
                  <span className="text-[8px] text-emerald-400 uppercase font-mono tracking-wider">Cloud Synced</span>
                  <span className="text-[10px] text-white font-medium max-w-[80px] truncate">{currentUser.displayName || currentUser.email || 'Developer'}</span>
                </div>
                <button
                  onClick={logoutUser}
                  title="Sign Out of Cloud Session"
                  className="p-1 hover:bg-emerald-900/30 rounded text-stone-400 hover:text-stone-100 transition"
                  type="button"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-400" />
                </button>
              </div>
            ) : (
              <button
                onClick={loginWithGoogle}
                className="flex items-center gap-1.5 text-[10px] bg-indigo-950/40 border border-indigo-900/30 hover:border-indigo-600/75 px-3 py-1.5 rounded-lg text-indigo-300 hover:text-white transition shadow-sm font-medium"
                type="button"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Cloud Sync</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Frame container */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Sidebar Nav Panels Link list */}
        <nav className="w-full lg:w-60 bg-[#18181A] border-r border-[#2D2D30] p-4 flex flex-col justify-between shrink-0">
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-widest text-[#555] px-3 py-2 font-bold">Navigation</div>
            {[
              { id: 'dashboard', label: langStrings.navDashboard, icon: Cpu },
              { id: 'wizard', label: langStrings.navWizard, icon: Code },
              { id: 'history', label: langStrings.navHistory, icon: Database },
              { id: 'coach', label: langStrings.aiCoach, icon: BrainCircuit },
              { id: 'settings', label: langStrings.navSettings, icon: Sliders },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setExplorerJob(null);
                  }}
                  className={`w-full px-3 py-2 rounded text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer text-left ${
                    isActive 
                      ? "bg-[#2D2D30] text-white font-bold" 
                      : "text-[#909090] hover:bg-[#222225] hover:text-white"
                  }`}
                >
                  {isActive && <span className="w-1 h-3.5 bg-indigo-500 rounded-full shrink-0"></span>}
                  <TabIcon className="w-4 h-4 shrink-0 text-slate-400" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-auto pt-4 border-t border-[#2D2D30]">
            <div className="bg-[#222225] rounded p-3">
              <div className="text-[10px] text-[#666] uppercase mb-1.5 font-bold tracking-wider">WORKSPACE METRICS</div>
              <div className="h-1.5 bg-[#333] rounded-full overflow-hidden">
                <div className="w-3/4 h-full bg-indigo-600"></div>
              </div>
              <div className="text-[10px] text-[#909090] mt-2 flex justify-between font-mono">
                <span>Total Builds:</span>
                <span className="text-white font-bold">{historyJobs.length}</span>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content Pane viewport */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto w-full bg-[#0F0F10]">
          {activeTab === 'dashboard' && (
            <DashboardView 
              diagnostics={diagnostics} 
              onRefresh={loadDiagnostics} 
              langStrings={langStrings}
              setTab={(t) => setActiveTab(t as any)}
              systemMode={systemMode}
            />
          )}

          {activeTab === 'wizard' && (
            <ConversionWizard 
              diagnostics={diagnostics} 
              onConversionSuccess={handleConversionSuccess} 
              langStrings={langStrings}
              presets={presets}
            />
          )}

          {activeTab === 'history' && (
            <HistoryList 
              jobs={historyJobs} 
              onDeleteJob={handleDeleteJob} 
              langStrings={langStrings}
              onSelectJobForExplorer={handleOpenExplorerJob}
            />
          )}

          {activeTab === 'coach' && (
            <AiCoachSidebar langStrings={langStrings} />
          )}

          {activeTab === 'settings' && (
            <SettingsPanel 
              diagnostics={diagnostics} 
              onToggleStatus={handleToggleStatus} 
              lang={lang} 
              onSetLang={setLang} 
              langStrings={langStrings}
            />
          )}
        </main>
      </div>

      {/* Code Explorer Dialog Modal Overlay */}
      {explorerJob && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm" id="code-explorer-overlay">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-5xl h-[560px] flex flex-col overflow-hidden shadow-2xl animate-fade-in text-slate-100">
            {/* Modal Header */}
            <div className="p-4 bg-slate-950 border-b border-slate-800/80 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <Code className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="font-bold text-slate-200 text-sm">Review Built Code: {explorerJob.projectName}</h3>
                  <code className="text-[10px] text-slate-500 font-mono block">{explorerJob.packageName}</code>
                </div>
              </div>
              <button 
                onClick={() => setExplorerJob(null)}
                className="p-1.5 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-slate-100 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Inner Workspace content */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-4 min-h-0 overflow-hidden">
              {/* Explorer selection lists */}
              <div className="bg-slate-950 p-4 border-r border-slate-800 space-y-2 overflow-y-auto">
                <span className="text-[9px] font-mono text-slate-500 uppercase block tracking-widest pb-1 border-b border-indigo-950 mb-3">
                  Workspace tree
                </span>
                {[
                  { name: "AndroidManifest.xml", desc: "Core Application Android specifications" },
                  { name: "MainActivity.kt", desc: "Native Kotlin Bridge controller Class" },
                  { name: "build.gradle", desc: "App build configurations, target API and plugins" },
                  { name: "settings.gradle", desc: "Root level build path and repository declarations" },
                  { name: "capacitor.config.json", desc: "Capacitor runtime and appId declarations" },
                  { name: "strings.xml", desc: "System localized resource string mappings" }
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => {
                      setExpActiveFile(item.name);
                      
                      // Auto generate correct mock kotlin or build.gradle codes based on standard structures
                      if (item.name === "AndroidManifest.xml") {
                        setExpActiveContent(`<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${explorerJob.packageName}">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_round_launcher"
        android:theme="@style/AppTheme">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|keyboardHidden|screenSize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`);
                      } else if (item.name === "MainActivity.kt") {
                        setExpActiveContent(`package ${explorerJob.packageName}

import android.os.Bundle
import com.getcapacitor.BridgeActivity
import android.util.Log

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Log.i("Web2Android", "Successfully compiled Android layout for target SDK: ${explorerJob.config?.targetSdk || 34}")
    }
}`);
                      } else if (item.name === "build.gradle") {
                        setExpActiveContent(`apply plugin: 'com.android.application'
apply plugin: 'org.jetbrains.kotlin.android'

android {
    namespace "${explorerJob.packageName}"
    compileSdk ${explorerJob.config?.targetSdk || 34}

    defaultConfig {
        applicationId "${explorerJob.packageName}"
        minSdk 22
        targetSdk ${explorerJob.config?.targetSdk || 34}
        versionCode 1
        versionName "${explorerJob.config?.version || "1.0.0"}"
    }
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
    implementation project(':capacitor-android')
}`);
                      } else if (item.name === "settings.gradle") {
                        setExpActiveContent(`pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
rootProject.name = "${explorerJob.projectName}"
include ':app'`);
                      } else if (item.name === "strings.xml") {
                        setExpActiveContent(`<resources>
    <string name="app_name">${explorerJob.projectName}</string>
    <string name="package_name">${explorerJob.packageName}</string>
</resources>`);
                      } else {
                        setExpActiveContent(`{
  "appId": "${explorerJob.packageName}",
  "appName": "${explorerJob.projectName}",
  "webDir": "dist",
  "server": {
    "androidScheme": "https"
  }
}`);
                      }
                    }}
                    className={`w-full p-2.5 rounded-lg border text-left flex flex-col font-mono cursor-pointer transition-all ${
                      expActiveFile === item.name
                        ? "bg-indigo-950/20 text-indigo-300 border-indigo-500"
                        : "bg-slate-900/45 border-slate-900/80 text-slate-400 hover:border-slate-800"
                    }`}
                  >
                    <span className="text-xs font-semibold flex items-center gap-1.5 leading-none">
                      <FileCode2 className="w-3.5 h-3.5" />
                      {item.name}
                    </span>
                    <span className="text-[9px] text-slate-500 mt-1 truncate leading-none font-sans">{item.desc}</span>
                  </button>
                ))}
              </div>

              {/* Code viewer displays corresponding files */}
              <div className="md:col-span-3 bg-[#0F0F10] p-5 overflow-auto flex flex-col select-all">
                <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block border-b border-slate-900 pb-2 mb-4">
                  Active Code Buffer: {expActiveFile}
                </span>
                <pre className="text-indigo-300 font-mono text-xs whitespace-pre leading-relaxed outline-none">
                  <code>{expActiveContent}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enterprise Professional Footer */}
      <footer className="h-8 bg-[#18181A] border-t border-[#2D2D30] shrink-0 flex items-center px-6 justify-between text-[10px] text-[#666] font-mono select-none">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
             <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
             <span>Engine Ready</span>
          </div>
          <div className="w-px h-3 bg-[#2D2D30]"></div>
          <span>Release 2.6.0-pro.stable</span>
        </div>
        <div className="flex items-center gap-4">
          <span>No updates available</span>
          <div className="w-px h-3 bg-[#2D2D30]"></div>
          <div className="flex items-center gap-1 text-[#909090]">
            <span>Secured Admin Console</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
