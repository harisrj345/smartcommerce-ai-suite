import React, { useState } from 'react';
import { apiService } from '../utils/api';
import { showToast } from './Toast';
import { Sparkles, Copy, RefreshCw, Send, CheckCircle2, ListChecks, Hash, Search } from 'lucide-react';

export default function ProductLaunch() {
  const [productName, setProductName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleLaunch = async (e) => {
    e.preventDefault();
    if (!productName.trim()) {
      showToast.error('Please enter a product name');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const data = await apiService.launchProduct(productName);
      setResult(data);
      showToast.success(`Successfully launched campaign for "${productName}"!`);
    } catch (err) {
      console.error(err);
      showToast.error(err.response?.data?.detail || 'Failed to launch product. Check your Gemini API Key.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    showToast.success(`${type} copied to clipboard!`);
  };

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">AI Product Launch System</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Deploy an autonomous agent swarm to generate market research, SEO copy, and social campaigns.
          </p>
        </div>
      </div>

      {/* Input Panel */}
      <div className="glass-panel rounded-2xl p-6">
        <form onSubmit={handleLaunch} className="flex flex-col sm:flex-row gap-4 items-end sm:items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="e.g. Smart Wireless Coffee Mug, Ergonomic Bamboo Standing Desk..."
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              disabled={loading}
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 text-base transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3.5 font-semibold shadow-lg shadow-indigo-600/10 disabled:opacity-50 transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw className="h-5 w-5 animate-spin" />
                <span>Generating Campaign...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                <span>Launch Product</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid md:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-panel rounded-2xl p-6 space-y-6 animate-pulse">
              <div className="h-6 w-1/3 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
              <div className="space-y-3">
                <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-md"></div>
                <div className="h-4 w-5/6 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
                <div className="h-4 w-4/5 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
              </div>
              <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="h-8 w-full bg-slate-200 dark:bg-slate-800 rounded-md"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Results Display */}
      {result && (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Card 1: Market Research */}
          <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <ListChecks className="h-5 w-5 text-blue-500" />
                  <span>Market Research</span>
                </h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
                  Agent Researcher
                </span>
              </div>

              {/* Benefits */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Key Benefits</h4>
                <ul className="space-y-2">
                  {result.market_research.benefits.map((item, idx) => (
                    <li key={idx} className="text-sm flex items-start gap-2 text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pain Points */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-rose-500 uppercase tracking-wider">Pain Points Solved</h4>
                <ul className="space-y-2">
                  {result.market_research.pain_points.map((item, idx) => (
                    <li key={idx} className="text-sm flex items-start gap-2 text-slate-600 dark:text-slate-300">
                      <span className="text-rose-500 shrink-0 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Target Audience */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-emerald-500 uppercase tracking-wider">Target Audience</h4>
                <div className="flex flex-wrap gap-2">
                  {result.market_research.target_audience.map((item, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-md"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 mt-6">
              <button
                onClick={() => copyToClipboard(JSON.stringify(result.market_research, null, 2), 'Market research data')}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 px-4 py-2.5 text-sm font-medium transition-all"
              >
                <Copy className="h-4 w-4" />
                Copy Research JSON
              </button>
            </div>
          </div>

          {/* Card 2: SEO Content */}
          <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-indigo-500" />
                  <span>SEO Optimization</span>
                </h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50">
                  Agent SEO Writer
                </span>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-400">Meta Title</span>
                  <button
                    onClick={() => copyToClipboard(result.seo_content.title, 'Meta Title')}
                    className="text-xs text-indigo-500 hover:text-indigo-600 flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-sm font-medium">
                  {result.seo_content.title}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-400">Meta Description</span>
                  <button
                    onClick={() => copyToClipboard(result.seo_content.description, 'Meta Description')}
                    className="text-xs text-indigo-500 hover:text-indigo-600 flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-sm leading-relaxed">
                  {result.seo_content.description}
                </div>
              </div>

              {/* Keywords */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-400">Target Keywords</span>
                  <button
                    onClick={() => copyToClipboard(result.seo_content.keywords.join(', '), 'SEO Keywords')}
                    className="text-xs text-indigo-500 hover:text-indigo-600 flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" /> Copy All
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.seo_content.keywords.map((keyword, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-lg border border-indigo-100/30"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 mt-6">
              <button
                onClick={() => copyToClipboard(`Title: ${result.seo_content.title}\nDescription: ${result.seo_content.description}\nKeywords: ${result.seo_content.keywords.join(', ')}`, 'SEO Package')}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/35 hover:bg-indigo-100/50 dark:hover:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 px-4 py-2.5 text-sm font-semibold transition-all"
              >
                Copy Full SEO Package
              </button>
            </div>
          </div>

          {/* Card 3: Social Media */}
          <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Hash className="h-5 w-5 text-purple-500" />
                  <span>Social Campaign</span>
                </h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/50">
                  Agent Social Writer
                </span>
              </div>

              {/* Instagram */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-400">Instagram Feed</span>
                  <span className="text-xs text-slate-400">{result.social_media.instagram_post.length} chars</span>
                </div>
                <div className="relative bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-sm max-h-40 overflow-y-auto">
                  <p className="whitespace-pre-line">{result.social_media.instagram_post}</p>
                  <button
                    onClick={() => copyToClipboard(result.social_media.instagram_post, 'Instagram post')}
                    className="absolute top-2 right-2 p-1.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg hover:text-indigo-500 transition-colors"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Facebook */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-400">Facebook Campaign</span>
                  <span className="text-xs text-slate-400">{result.social_media.facebook_post.length} chars</span>
                </div>
                <div className="relative bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-sm max-h-40 overflow-y-auto">
                  <p className="whitespace-pre-line">{result.social_media.facebook_post}</p>
                  <button
                    onClick={() => copyToClipboard(result.social_media.facebook_post, 'Facebook post')}
                    className="absolute top-2 right-2 p-1.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg hover:text-indigo-500 transition-colors"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Hashtags */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-400">Hashtags</span>
                  <button
                    onClick={() => copyToClipboard(result.social_media.hashtags.map(h => `#${h}`).join(' '), 'Social hashtags')}
                    className="text-xs text-indigo-500 hover:text-indigo-600 flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" /> Copy Hashtags
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.social_media.hashtags.map((tag, idx) => (
                    <span key={idx} className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 mt-6">
              <button
                onClick={() => {
                  const hashtags = result.social_media.hashtags.map(h => `#${h}`).join(' ');
                  copyToClipboard(`INSTAGRAM:\n${result.social_media.instagram_post}\n\nFACEBOOK:\n${result.social_media.facebook_post}\n\nHASHTAGS:\n${hashtags}`, 'Full Campaign');
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 px-4 py-2.5 text-sm font-medium transition-all"
              >
                Copy Full Campaign Bundle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
