/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bot, Sparkles, Send, ShieldAlert, Cpu, BrainCircuit, RefreshCw } from 'lucide-react';

interface AiCoachProps {
  langStrings: any;
}

interface ChatMessage {
  sender: 'ai' | 'user';
  text: string;
}

export default function AiCoachSidebar({ langStrings }: AiCoachProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      sender: 'ai', 
      text: "Hello! I am your AI Android Compiler Coach. I can guide you through Gradle configuration adjustments, custom Kotlin Activity bindings, Adaptive Icon layouts, or resolving dependency conflicts. How can I assist you today?" 
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setInput("");
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai-troubleshoot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: userText })
      });

      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, { sender: 'ai', text: data.answer || "No response received." }]);
      } else {
        setMessages(prev => [...prev, { 
          sender: 'ai', 
          text: `⚠️ Coach Offline: ${data.error || "The server could not communicate with the Gemini API. Please make sure you have added a GEMINI_API_KEY inside the Secrets config panel."}` 
        }]);
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { 
        sender: 'ai', 
        text: `⚠️ Error initiating communications: ${err.message || "Network Error."}` 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#18181A] border border-[#2D2D30] rounded-xl max-w-4xl mx-auto flex flex-col h-[600px] overflow-hidden shadow-2xl" id="ai_coach_container">
      {/* Bot Header */}
      <div className="bg-[#1C1C1F] p-4 border-b border-[#2D2D30] flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-950/20 text-indigo-400 rounded border border-indigo-900/30">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-white font-bold text-xs flex items-center gap-1.5 uppercase font-mono tracking-wider">
              AI Android Compiler Coach
              <span className="bg-emerald-950/20 text-emerald-400 font-mono text-[9px] px-1.5 py-0.5 rounded border border-emerald-900/30 font-bold tracking-wider">
                ACTIVE
              </span>
            </h2>
            <p className="text-[#808080] text-[10px] font-mono">Powered by Gemini 3.5 Flash</p>
          </div>
        </div>
        <Sparkles className="w-5 h-5 text-indigo-400" />
      </div>

      {/* Message Output Thread */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 font-sans text-xs bg-[#18181A]">
        {messages.map((m, idx) => (
          <div 
            key={idx}
            className={`flex gap-3 max-w-[85%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              m.sender === 'user' ? 'bg-indigo-600 text-white' : 'bg-[#0F0F10] text-[#A5B4FC] border border-[#2D2D30]'
            }`}>
              {m.sender === 'user' ? "U" : <Bot className="w-4 h-4" />}
            </div>
            <div className={`p-4 rounded leading-relaxed whitespace-pre-wrap ${
              m.sender === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-[#0F0F10] text-slate-300 border border-[#2D2D30] rounded-tl-none font-sans'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 max-w-[80%] mr-auto items-center">
            <div className="w-8 h-8 rounded-full bg-[#0F0F10] text-[#A5B4FC] border border-[#2D2D30] flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-[#0F0F10] border border-[#2D2D30] text-slate-400 p-4 rounded flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span>Thinking under Gemini smart bounds...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Formulation Console */}
      <form onSubmit={handleSend} className="bg-[#1C1C1F] p-3 border-t border-[#2D2D30] flex gap-2">
        <input 
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about gradlew properties, signing configs, Capacitor paths, or custom splash screens..."
          className="flex-1 bg-[#0F0F10] border border-[#2D2D30] rounded px-4 py-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-600 placeholder-slate-600 transition-all font-mono"
        />
        <button 
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-[#18181A] disabled:text-[#666] border border-indigo-500/30 text-white px-5 rounded flex items-center justify-center cursor-pointer transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
