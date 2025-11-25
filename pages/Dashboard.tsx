import React, { useEffect, useState } from 'react';
import { storageService } from '../services/storageService';
import { AggregatedLinkData } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, MousePointer2, Trophy, CloudFog, Wind, Activity, Server, Mail, Layers, AlertCircle } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [data, setData] = useState<AggregatedLinkData[]>([]);
  const [unpaidCommission, setUnpaidCommission] = useState(0);
  const [stats, setStats] = useState({
    clicks: 0,
    sales: 0,
    revenue: 0,
    commission: 0,
  });

  const [notification, setNotification] = useState<string | null>("Booking Alert: 5 new API confirmations received.");

  useEffect(() => {
    const links = storageService.getAggregatedData();
    setData(links);

    const clicks = links.reduce((acc, curr) => acc + curr.clicks, 0);
    const sales = links.reduce((acc, curr) => acc + curr.salesCount, 0);
    const revenue = links.reduce((acc, curr) => acc + curr.salesVolume, 0);
    const commission = links.reduce((acc, curr) => acc + curr.commissionVolume, 0);

    const salesData = storageService.getAllSales();
    const unpaid = salesData.filter(s => s.status === 'recorded').reduce((sum, s) => sum + s.commission, 0);
    setUnpaidCommission(unpaid);

    setStats({
      clicks,
      sales,
      revenue,
      commission,
    });
  }, []);

  // Mock Chart Data - Revenue Trend
  const chartData = [
    { name: 'Mon', revenue: 1200 },
    { name: 'Tue', revenue: 900 },
    { name: 'Wed', revenue: 2100 },
    { name: 'Thu', revenue: 1500 },
    { name: 'Fri', revenue: 3600 },
    { name: 'Sat', revenue: 5400 },
    { name: 'Sun', revenue: 4200 },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header & Notifications */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">DASHBOARD</h1>
          <p className="text-slate-400 text-sm">Performance Overview & System Status</p>
        </div>
        {notification && (
          <div className="bg-[#152a3d] border-l-4 border-[#FF4500] px-4 py-3 flex items-center justify-between gap-4 rounded-r shadow-lg max-w-lg w-full md:w-auto animate-in slide-in-from-right-4">
            <div className="flex items-center gap-3">
              <Activity size={16} className="text-[#FF4500]" />
              <span className="text-sm font-medium text-slate-200">{notification}</span>
            </div>
            <button onClick={() => setNotification(null)} className="text-slate-500 hover:text-white"><XIcon size={16} /></button>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="TOTAL LEADS" 
          value={stats.clicks.toString()} 
          subtext="+12% WoW"
          icon={<MousePointer2 className="text-[#00AEEF]" />} 
        />
        <StatCard 
          title="CONFIRMED SALES" 
          value={stats.sales.toString()} 
          subtext="Conversion: 4.8%"
          icon={<TrendingUp className="text-[#FF4500]" />} 
        />
        <StatCard 
          title="GROSS REVENUE" 
          value={`CHF ${stats.revenue.toLocaleString()}`} 
          subtext="Recognized Revenue"
          icon={<span className="text-lg font-bold text-white">CHF</span>} 
        />
        <StatCard 
          title="COMMISSION QUEUE" 
          value={`CHF ${unpaidCommission.toLocaleString()}`} 
          subtext="Pending Payouts"
          isAction
          icon={<Trophy className="text-white" />} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-[#152a3d] p-6 rounded-xl border border-[#1e3a5f] shadow-lg flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-wide">
              <TrendingUp size={16} className="text-[#00AEEF]"/> Revenue Trend (7 Days)
            </h3>
            <div className="flex gap-2 text-xs font-medium">
              <span className="px-3 py-1 bg-[#0B1C2E] text-slate-300 rounded cursor-pointer hover:bg-[#1e3a5f] transition-colors">Week</span>
              <span className="px-3 py-1 bg-[#1e3a5f] text-slate-500 rounded cursor-pointer hover:text-white transition-colors">Month</span>
            </div>
          </div>
          <div className="h-72 w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00AEEF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00AEEF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e3a5f" />
                <XAxis dataKey="name" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} axisLine={false} dx={-10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B1C2E', borderRadius: '8px', border: '1px solid #1e3a5f', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value: number) => [`CHF ${value}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#00AEEF" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Widgets */}
        <div className="space-y-6">
          
          {/* Automation Health Widget */}
          <div className="bg-[#152a3d] p-6 rounded-xl border border-[#1e3a5f] text-white">
            <h3 className="text-xs font-bold text-[#FF4500] uppercase mb-4 tracking-wider flex items-center gap-2">
              <Activity size={14} /> Automation Health
            </h3>
            <div className="space-y-4">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Server size={14} className="text-[#00AEEF]" /> API Webhooks
                  </div>
                  <span className="text-[10px] font-bold bg-green-500/20 text-green-500 px-2 py-0.5 rounded border border-green-500/20">ONLINE</span>
               </div>
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Mail size={14} className="text-[#00AEEF]" /> Email Parser
                  </div>
                  <span className="text-[10px] font-bold bg-green-500/20 text-green-500 px-2 py-0.5 rounded border border-green-500/20">ACTIVE</span>
               </div>
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Layers size={14} className="text-[#00AEEF]" /> Ghost Overlay
                  </div>
                  <span className="text-[10px] font-bold bg-green-500/20 text-green-500 px-2 py-0.5 rounded border border-green-500/20">ACTIVE</span>
               </div>
            </div>
            <div className="mt-4 pt-4 border-t border-[#1e3a5f] text-xs text-slate-500 flex justify-between">
               <span>Last Sync:</span>
               <span className="text-white font-mono">Just now</span>
            </div>
          </div>

          {/* Operational Conditions */}
          <div className="bg-[#152a3d] p-6 rounded-xl border border-[#1e3a5f] text-white">
            <h3 className="text-xs font-bold text-[#00AEEF] uppercase mb-4 tracking-wider flex items-center justify-between">
              <span>Operational Conditions</span>
            </h3>
            <div className="flex items-center justify-between mb-4">
               <div>
                  <div className="text-3xl font-bold font-mono">-4°C</div>
                  <div className="text-xs text-slate-400 mt-1">Valley Station</div>
               </div>
               <CloudFog size={32} className="text-slate-400" />
            </div>
            <div className="grid grid-cols-2 gap-4 border-t border-[#1e3a5f] pt-4">
                <div className="flex flex-col">
                   <span className="text-[10px] text-slate-500 uppercase font-bold">Wind</span>
                   <span className="text-sm font-medium flex items-center gap-1"><Wind size={12}/> 15km/h NW</span>
                </div>
                <div className="flex flex-col">
                   <span className="text-[10px] text-slate-500 uppercase font-bold">Forecast</span>
                   <span className="text-sm font-medium text-green-400">High Traffic</span>
                </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string; subtext?: string; icon: React.ReactNode; isAction?: boolean }> = ({ title, value, subtext, icon, isAction }) => (
  <div className={`p-6 rounded-xl border shadow-lg flex flex-col justify-between h-32 relative overflow-hidden group ${isAction ? 'bg-[#FF4500] border-[#FF4500]' : 'bg-[#152a3d] border-[#1e3a5f]'}`}>
    <div className="flex justify-between items-start z-10">
      <div>
        <p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${isAction ? 'text-white/80' : 'text-slate-400'}`}>{title}</p>
        <h3 className="text-2xl font-bold text-white tracking-tight font-mono">{value}</h3>
      </div>
      <div className={`p-2 rounded-lg ${isAction ? 'bg-white/20 text-white' : 'bg-[#0B1C2E] border border-[#1e3a5f]'}`}>
        {icon}
      </div>
    </div>
    {subtext && <p className={`text-xs mt-2 font-medium ${isAction ? 'text-white/80' : 'text-slate-500'}`}>{subtext}</p>}
  </div>
);

// Helper Icons
const XIcon = ({size}:{size:number}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

export default Dashboard;