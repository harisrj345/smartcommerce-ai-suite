import React, { useEffect, useState } from 'react';
import { apiService } from '../utils/api';
import { showToast } from './Toast';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  BarChart, Bar,
} from 'recharts';
import { Calendar, RefreshCw, Activity, Award, ShoppingBag, Landmark } from 'lucide-react';

export default function Analytics() {
  const [range, setRange] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async (days) => {
    setLoading(true);
    try {
      const res = await apiService.getStats(days);
      setData(res);
    } catch (err) {
      console.error(err);
      showToast.error('Failed to load analytics data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats(range);
  }, [range]);

  const PIE_COLORS = ['#10b981', '#ef4444']; // Emerald (Approved), Rose (Denied)

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Analytics Workspace</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Real-time tracking of agent calls, policy outcomes, and product launches.
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2">
          <Calendar className="h-4 w-4 text-slate-400" />
          <select
            value={range}
            onChange={(e) => setRange(parseInt(e.target.value))}
            className="bg-transparent text-sm font-semibold focus:outline-none cursor-pointer pr-4"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="h-96 flex items-center justify-center gap-2">
          <RefreshCw className="h-6 w-6 animate-spin text-indigo-500" />
          <span className="font-semibold text-slate-500">Loading metrics...</span>
        </div>
      ) : data ? (
        <div className="space-y-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                label: 'Total API Requests',
                value: data.summary.total_api_calls,
                icon: Activity,
                color: 'text-blue-500',
              },
              {
                label: 'Total Product Launches',
                value: data.summary.total_launches,
                icon: ShoppingBag,
                color: 'text-indigo-500',
              },
              {
                label: 'Refund Decisions Logged',
                value: data.summary.total_refunds_processed,
                icon: Landmark,
                color: 'text-rose-500',
              },
              {
                label: 'Service Success Rate',
                value: `${data.summary.success_rate}%`,
                icon: Award,
                color: 'text-emerald-500',
              },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <div key={i} className="glass-panel rounded-2xl p-6">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-semibold text-slate-500">{card.label}</span>
                    <Icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                  <h3 className="text-3xl font-extrabold tracking-tight mt-4">{card.value}</h3>
                </div>
              );
            })}
          </div>

          {/* Charts Grid */}
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Line Chart: API Calls per Day */}
            <div className="lg:col-span-2 glass-panel rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold">API Performance Over Time</h3>
                <p className="text-xs text-slate-400 mt-1">Aggregated daily traffic volume across endpoints.</p>
              </div>
              
              <div className="h-72 w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.charts.daily_calls} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: '#0f172a',
                        borderRadius: '12px',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Area type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCalls)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pie Chart: Refund Approved vs Denied */}
            <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold">Refund Determinations</h3>
                <p className="text-xs text-slate-400 mt-1">Distribution of approved vs denied refund tickets.</p>
              </div>
              
              <div className="h-60 w-full mt-6 flex justify-center items-center">
                {data.summary.total_refunds_processed === 0 ? (
                  <div className="text-sm text-slate-400 text-center font-medium">No support tickets found in this period.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.charts.refunds}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {data.charts.refunds.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: '#0f172a',
                          borderRadius: '12px',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Legend
                        verticalAlign="bottom"
                        height={36}
                        iconType="circle"
                        formatter={(value) => <span className="text-xs font-semibold text-slate-650 dark:text-slate-350">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Bar Chart: Most Popular Products */}
            <div className="lg:col-span-3 glass-panel rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold">Most Popular Launched Products</h3>
                <p className="text-xs text-slate-400 mt-1">Top product campaigns run through our Agentic swarm.</p>
              </div>
              
              <div className="h-72 w-full mt-6">
                {data.charts.popular_products.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-sm text-slate-400 font-medium">No products generated yet.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.charts.popular_products} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: '#0f172a',
                          borderRadius: '12px',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="launches" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={45}>
                        {data.charts.popular_products.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#4f46e5' : '#8b5cf6'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

          </div>
        </div>
      ) : (
        <div className="text-center text-red-500 font-semibold py-12">Failed to load analytics payload.</div>
      )}
    </div>
  );
}
