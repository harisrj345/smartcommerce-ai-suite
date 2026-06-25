import React, { useState, useRef, useEffect } from 'react';
import { apiService } from '../utils/api';
import { showToast } from './Toast';
import { Send, Clock, User, ShieldCheck, ShieldAlert, Sparkles, Calendar } from 'lucide-react';

export default function SupportBot() {
  const [message, setMessage] = useState('');
  const [days, setDays] = useState(7);
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'bot',
      message: 'Hello! Welcome to SmartCommerce support. Please describe your issue. If you are inquiring about a refund, please set the "Days Since Purchase" slider below to match your purchase date.',
      timestamp: new Date(),
      type: 'greeting',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMsg = message.trim();
    setMessage('');
    
    // Add user message to chat
    setChatHistory((prev) => [
      ...prev,
      {
        sender: 'user',
        message: userMsg,
        days: days,
        timestamp: new Date(),
      },
    ]);

    setLoading(true);
    const startTime = performance.now();

    try {
      const data = await apiService.submitSupportTicket(userMsg, days);
      const endTime = performance.now();
      const responseTimeMs = Math.round(endTime - startTime);

      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'bot',
          message: data.response,
          intent: data.intent,
          approved: data.approved,
          responseTime: responseTimeMs,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      console.error(err);
      showToast.error(err.response?.data?.detail || 'Failed to submit support ticket');
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'bot',
          message: 'Sorry, I encountered an error. Please verify the backend server is running and try again.',
          type: 'error',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Helper to determine bubble styling based on response intent/approved status
  const getBannerStyles = (msg) => {
    if (msg.intent === 'refund') {
      if (msg.approved) {
        return {
          banner: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300',
          badge: 'bg-emerald-500 text-white',
          label: 'Refund Approved',
          icon: ShieldCheck,
        };
      } else {
        return {
          banner: 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-300',
          badge: 'bg-rose-500 text-white',
          label: 'Refund Denied',
          icon: ShieldAlert,
        };
      }
    }
    if (msg.intent === 'general') {
      return {
        banner: 'bg-blue-500/10 border-blue-500/30 text-blue-800 dark:text-blue-300',
        badge: 'bg-blue-500 text-white',
        label: 'AI Response',
        icon: Sparkles,
      };
    }
    return null;
  };

  const samplePrompts = [
    { text: 'I want a refund for my order', days: 5 },
    { text: 'I am requesting a refund', days: 22 },
    { text: 'How do I change my password?', days: 1 },
  ];

  const applySample = (prompt) => {
    setMessage(prompt.text);
    setDays(prompt.days);
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto h-[calc(100vh-6rem)] flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Smart Support Workspace</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Automated customer service using LangGraph. Tests our 14-day refund policy.
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-6 flex-1 min-h-0">
        {/* Left Control Panel */}
        <div className="md:col-span-1 glass-panel rounded-2xl p-5 flex flex-col gap-6 justify-between">
          <div className="space-y-6">
            <h3 className="font-bold text-lg border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-500" />
              <span>Simulation Controls</span>
            </h3>

            {/* Days Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-500">Days since purchase</label>
                <span className="text-sm font-bold bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-md text-indigo-600 dark:text-indigo-400">
                  {days} days
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="60"
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold uppercase">
                <span>1 day ago (Valid)</span>
                <span>14d</span>
                <span>60 days ago (Expired)</span>
              </div>
            </div>

            {/* Quick Prompts */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quick Prompts</span>
              <div className="flex flex-col gap-2">
                {samplePrompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => applySample(prompt)}
                    className="text-left text-xs bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800/80 p-2.5 rounded-lg border border-slate-150 dark:border-slate-800/60 transition-all text-slate-650 dark:text-slate-350 hover:border-indigo-400/50"
                  >
                    "{prompt.text}"
                    <div className="text-[10px] text-indigo-500 font-semibold mt-1">
                      Simulate {prompt.days} days
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4 leading-relaxed">
            Policy Rule: Any refund requests within 14 days since purchase are auto-approved. Beyond 14 days, they are auto-denied. General tickets are answered by Gemini.
          </div>
        </div>

        {/* Chat Area */}
        <div className="md:col-span-3 glass-panel rounded-2xl flex flex-col justify-between overflow-hidden relative">
          
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {chatHistory.map((chat, idx) => {
              const isBot = chat.sender === 'bot';
              const banner = isBot ? getBannerStyles(chat) : null;
              const BannerIcon = banner?.icon;
              
              return (
                <div key={idx} className={`flex ${isBot ? 'justify-start' : 'justify-end'} gap-3 max-w-[85%] ${isBot ? 'mr-auto' : 'ml-auto'}`}>
                  {isBot && (
                    <div className="h-8 w-8 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                      <Sparkles className="h-4.5 w-4.5 animate-pulse" />
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    {/* Main bubble */}
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                      isBot 
                        ? 'bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200' 
                        : 'bg-indigo-600 text-white shadow-md'
                    }`}>
                      <p className="whitespace-pre-line">{chat.message}</p>
                      
                      {/* Meta information */}
                      <div className="flex items-center gap-3 mt-2 text-[10px] opacity-60">
                        <span>{chat.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {!isBot && <span>• Purchase: {chat.days}d ago</span>}
                        {isBot && chat.responseTime && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {chat.responseTime}ms
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Refund decision banner if applicable */}
                    {isBot && banner && (
                      <div className={`flex items-center gap-2 px-3 py-2 border rounded-xl text-xs font-semibold ${banner.banner}`}>
                        <BannerIcon className="h-4.5 w-4.5 shrink-0" />
                        <span>{banner.label}</span>
                      </div>
                    )}
                  </div>

                  {!isBot && (
                    <div className="h-8 w-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <User className="h-4.5 w-4.5" />
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="flex justify-start gap-3">
                <div className="h-8 w-8 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                  <Sparkles className="h-4.5 w-4.5 animate-spin" />
                </div>
                <div className="bg-slate-100 dark:bg-slate-900 p-4 rounded-2xl text-sm text-slate-400 flex items-center gap-2">
                  <span>AI Agent processing ticket</span>
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form Input */}
          <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm flex gap-3">
            <input
              type="text"
              placeholder="Ask for refund or ask a general query..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
              className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 text-sm transition-all"
            />
            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white p-3 font-semibold disabled:opacity-40 transition-all flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
