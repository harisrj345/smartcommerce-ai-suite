import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../utils/api';
import { Sparkles, ShieldAlert, BarChart3, ArrowRight, Activity, ShoppingBag, Landmark, Award } from 'lucide-react';

export default function Home() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await apiService.getStats(7);
        setStats(data.summary);
      } catch (err) {
        console.error('Error fetching home stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const features = [
    {
      title: 'AI Product Launch',
      description: 'Generate complete product launch assets (Market Research, SEO copywriting, and multi-platform social media campaigns) in seconds.',
      icon: Sparkles,
      color: 'from-blue-500 to-indigo-500',
      link: '/launch',
    },
    {
      title: 'Support Bot Workflow',
      description: 'Automated 14-day refund policy enforcement and Gemini-powered general support ticketing in an integrated LangGraph pipeline.',
      icon: ShieldAlert,
      color: 'from-indigo-500 to-purple-500',
      link: '/support',
    },
    {
      title: 'Advanced Analytics',
      description: 'Track API performance, refund approval distributions, and most popular generated products in a graphical dashboard.',
      icon: BarChart3,
      color: 'from-purple-500 to-pink-500',
      link: '/analytics',
    },
  ];

  return (
    <div className="space-y-16 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="text-center space-y-6 relative overflow-hidden py-12">
        <div className="absolute top-0 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/5"></div>
        
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50">
          <Award className="h-3.5 w-3.5" />
          <span>Complete E-Commerce AI Automation Suite</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Launch and Support Your Products <br className="hidden sm:inline" />
          With <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-indigo-300 dark:to-violet-400">Agentic AI Workflows</span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          SmartCommerce AI Suite brings multi-agent systems and LangGraph support pipelines to your e-commerce operations. Speed up product launches and automate ticket resolutions.
        </p>

        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <Link
            to="/launch"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:shadow-indigo-600/30 transition-all duration-200"
          >
            Launch a Product
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/support"
            className="flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-900 px-6 py-3.5 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all duration-200"
          >
            Test Support Bot
          </Link>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          {
            label: 'Total API Requests',
            value: loading ? '...' : stats?.total_api_calls ?? 0,
            icon: Activity,
            text: 'Last 7 Days',
          },
          {
            label: 'Successful Launches',
            value: loading ? '...' : stats?.total_launches ?? 0,
            icon: ShoppingBag,
            text: 'All time records',
          },
          {
            label: 'Support Tickets',
            value: loading ? '...' : stats?.total_refunds_processed ?? 0,
            icon: Landmark,
            text: 'Processed automatically',
          },
          {
            label: 'AI Success Rate',
            value: loading ? '...' : `${stats?.success_rate ?? 100}%`,
            icon: Award,
            text: 'Gemini accuracy',
          },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="glass-panel rounded-2xl p-6 transition-transform hover:-translate-y-1">
              <div className="flex justify-between items-start">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 space-y-1">
                <h3 className="text-3xl font-bold tracking-tight">{stat.value}</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500">{stat.text}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature Cards */}
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Suite Operations</h2>
          <p className="text-slate-500 dark:text-slate-400">Advanced tools powered by Google Gemini and LangGraph models.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div key={i} className="group flex flex-col justify-between glass-panel rounded-2xl p-8 hover:border-indigo-500/30 hover:shadow-2xl transition-all duration-300">
                <div className="space-y-5">
                  <div className={`inline-flex rounded-xl bg-gradient-to-r ${feat.color} p-3 text-white shadow-md`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold">{feat.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.description}</p>
                </div>
                <div className="pt-6">
                  <Link
                    to={feat.link}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
