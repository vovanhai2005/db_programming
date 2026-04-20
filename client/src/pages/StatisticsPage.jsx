import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line, Area, AreaChart,
} from 'recharts';
import { BarChart3, TrendingUp, Users, Loader2, AlertCircle } from 'lucide-react';
import { getRevenue } from '../services/api';

// ── Custom Tooltip ─────────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-4 py-3 text-xs shadow-xl" style={{ border: '1px solid rgba(59,130,246,0.2)' }}>
      <p className="font-semibold text-surface-200 mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color }}>
          {entry.name}: ${Number(entry.value).toLocaleString()}
        </p>
      ))}
    </div>
  );
};

// ── Chart Color Palette ────────────────────────────────────────────────────────
const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#ef4444', '#22c55e', '#ec4899'];

export default function StatisticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await getRevenue();
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="text-primary-400 animate-spin" />
          <p className="text-sm text-surface-400">Loading statistics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card p-6 border-danger-500/30 flex items-center gap-3 text-danger-500 animate-fade-in">
        <AlertCircle size={20} />
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  const { byProductLine, byTime, byCustomer } = data;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Revenue Statistics</h1>
        <p className="text-surface-400 text-sm mt-1">Revenue analysis by product line, time period, and customer</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-up">
        <SummaryCard
          icon={BarChart3}
          label="Total Revenue"
          value={`$${byProductLine.reduce((s, r) => s + r.revenue, 0).toLocaleString()}`}
          color="#3b82f6"
        />
        <SummaryCard
          icon={TrendingUp}
          label="Product Lines"
          value={byProductLine.length}
          color="#8b5cf6"
        />
        <SummaryCard
          icon={Users}
          label="Top Customers"
          value={byCustomer.length}
          color="#06b6d4"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart: Revenue by Product Line */}
        <div className="glass-card p-6 animate-slide-up">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 size={16} className="text-primary-400" />
            <h2 className="text-sm font-semibold text-surface-200 uppercase tracking-wider">Revenue by Product Line</h2>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={byProductLine} margin={{ top: 5, right: 10, left: 10, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
              <XAxis
                dataKey="productLine"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                angle={-35}
                textAnchor="end"
                height={70}
                axisLine={{ stroke: 'rgba(148,163,184,0.1)' }}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                axisLine={{ stroke: 'rgba(148,163,184,0.1)' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="Revenue" radius={[6, 6, 0, 0]}>
                {byProductLine.map((_, i) => (
                  <rect key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Area Chart: Revenue over Time */}
        <div className="glass-card p-6 animate-slide-up">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp size={16} className="text-accent-400" />
            <h2 className="text-sm font-semibold text-surface-200 uppercase tracking-wider">Revenue Over Time</h2>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={byTime} margin={{ top: 5, right: 10, left: 10, bottom: 60 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
              <XAxis
                dataKey="label"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={70}
                axisLine={{ stroke: 'rgba(148,163,184,0.1)' }}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                axisLine={{ stroke: 'rgba(148,163,184,0.1)' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#revenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pivot Table: Revenue by Customer */}
      <div className="glass-card overflow-hidden animate-slide-up">
        <div className="px-6 py-4 border-b border-surface-700/30 flex items-center gap-2">
          <Users size={16} className="text-primary-400" />
          <h2 className="text-sm font-semibold text-surface-200 uppercase tracking-wider">
            Customer Revenue Pivot Table
          </h2>
          <span className="text-xs text-surface-500 ml-auto">Top {byCustomer.length} customers</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-700/30">
                <th className="px-6 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">#</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Country</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-surface-400 uppercase tracking-wider">Orders</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-surface-400 uppercase tracking-wider">Qty Sold</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-surface-400 uppercase tracking-wider">Revenue</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider" style={{ minWidth: 200 }}>Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-800/50">
              {byCustomer.map((c, i) => {
                const maxRevenue = byCustomer[0]?.revenue || 1;
                const pct = ((c.revenue / maxRevenue) * 100).toFixed(1);
                return (
                  <tr key={c.customerNumber} className="hover:bg-surface-800/30 transition-colors">
                    <td className="px-6 py-3 text-surface-500 font-mono text-xs">{i + 1}</td>
                    <td className="px-6 py-3 font-medium text-surface-200">{c.customerName}</td>
                    <td className="px-6 py-3 text-surface-400">{c.country}</td>
                    <td className="px-6 py-3 text-right text-surface-300">{c.orderCount}</td>
                    <td className="px-6 py-3 text-right text-surface-300">{c.totalQuantity.toLocaleString()}</td>
                    <td className="px-6 py-3 text-right font-semibold text-surface-100">${c.revenue.toLocaleString()}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-surface-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${pct}%`,
                              background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i + 1) % COLORS.length]})`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-surface-500 w-12 text-right">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Summary Card Component ────────────────────────────────────────────────────
function SummaryCard({ icon: Icon, label, value, color }) {
  return (
    <div className="glass-card glass-card-hover p-5 flex items-center gap-4 transition-all duration-200">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}15`, border: `1px solid ${color}30` }}
      >
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <p className="text-xs font-medium text-surface-400 uppercase tracking-wider">{label}</p>
        <p className="text-xl font-bold text-white mt-0.5">{value}</p>
      </div>
    </div>
  );
}
