"use client";
import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, AlertCircle, CheckCircle, Search, Activity } from 'lucide-react';

export default function Dashboard() {
  const [ticker, setTicker] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = async () => {
    if (!ticker) return;
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/predict/${ticker}`);
      const result = await res.json();
      setData(result);
    } catch (err) {
      console.error("Connection to Backend failed. Ensure FastAPI is running.", err);
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      {/* TOP NAVIGATION / INPUT */}
      <nav className="bg-white border-b border-slate-200 py-4 px-8 mb-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Activity className="text-blue-600" />
            <h1 className="text-xl font-bold tracking-tight text-slate-800">CapitalOptix</h1>
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Enter Ticker (e.g. AAPL)" 
                className="pl-10 pr-4 py-2 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 bg-slate-50 w-64 transition-all outline-none"
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
              />
            </div>
            <button 
              onClick={handlePredict}
              className="bg-slate-900 text-white px-5 py-2 rounded-md font-medium hover:bg-slate-800 transition active:scale-95 shadow-sm"
            >
              {loading ? "Processing..." : "Analyze"}
            </button>
          </div>
        </div>
      </nav>

      {data && data.status === "success" && (
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-12 gap-6">
          
          {/* COLUMN 1: GRAPH (8 UNITS) */}
          <section className="col-span-8 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-6 flex items-center gap-2">
              <TrendingUp size={16} className="text-blue-600" /> Market Movement (30D)
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.chart_data.map((val: number, i: number) => ({ time: i, price: val }))}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="time" hide />
                  <YAxis domain={['auto', 'auto']} orientation="right" tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    itemStyle={{ color: '#2563eb', fontWeight: 'bold' }}
                  />
                  <Line type="monotone" dataKey="price" stroke="#2563eb" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* COLUMN 2: STATS & PRESCRIPTION (4 UNITS) */}
          <section className="col-span-4 flex flex-col gap-6">
            {/* KPI Card */}
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
              <span className="text-[10px] font-bold text-blue-600 uppercase bg-blue-50 px-2 py-1 rounded">Forecast</span>
              <div className="mt-4">
                <p className="text-slate-500 text-sm font-medium">Predicted 7-Day ROI</p>
                <p className={`text-4xl font-black mt-1 ${parseFloat(data.predicted_roi) >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {data.predicted_roi}
                </p>
              </div>
            </div>

            {/* Prescription Card */}
            <div className={`p-6 rounded-lg border shadow-sm transition-colors ${
              data.prescription === 'Strong Buy' ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold text-slate-500 uppercase">AI Strategy</h3>
                {data.prescription === 'Strong Buy' ? <CheckCircle size={18} className="text-emerald-600" /> : <AlertCircle size={18} className="text-slate-400" />}
              </div>
              <p className="text-2xl font-bold text-slate-900">{data.prescription}</p>
              <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">
                Analysis generated via XGBoost regressor using 50-day SMA and RSI indicators.
              </p>
            </div>

            {/* Details Table Card */}
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex-grow">
               <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Live Statistics</h4>
               <div className="space-y-3">
                  <div className="flex justify-between border-b border-slate-50 pb-2">
                    <span className="text-sm text-slate-600">Current Price</span>
                    <span className="text-sm font-semibold">${data.current_price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">Asset Ticker</span>
                    <span className="text-sm font-semibold">{data.ticker}</span>
                  </div>
               </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}