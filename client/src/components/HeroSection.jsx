import React, { useState, useEffect } from 'react';
import { Sparkles, Clock, Users, Building2, ShieldCheck, ArrowRight, Compass } from 'lucide-react';

export default function HeroSection({ onExplore, onHostEvent }) {
  const [stats, setStats] = useState({
    totalVolunteers: 320,
    totalOrganizations: 45,
    totalEvents: 18,
    totalHoursContributed: 1480,
    impactValueUSD: 47064,
  });

  useEffect(() => {
    fetch('/api/stats')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.totalHoursContributed) {
          setStats(data);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="relative overflow-hidden pt-8 pb-12 lg:pt-14 lg:pb-20 border-b border-slate-800/40">
      {/* Background Decorative Glow Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Highlight Badge */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/30 shadow-inner">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-indigo-200">
              Verified Social Impact & QR Attendance Engine
            </span>
          </div>
        </div>

        {/* Hero Title */}
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
            Empowering Communities, <br className="hidden sm:inline" />
            <span className="gradient-text">One Verified Hour at a Time</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Discover meaningful volunteer projects, check in with QR codes, earn recognized skills & badges, and automatically generate verified PDF impact certificates.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onExplore}
              className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm rounded-2xl shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Compass className="w-4 h-4" />
              Explore Volunteer Events
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
            <button
              onClick={onHostEvent}
              className="w-full sm:w-auto px-7 py-3.5 bg-slate-900/90 hover:bg-slate-800 text-slate-200 font-semibold text-sm rounded-2xl border border-slate-700/80 flex items-center justify-center gap-2 transition-all hover:border-slate-600"
            >
              <Building2 className="w-4 h-4 text-emerald-400" />
              Host as an Organization
            </button>
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          
          <div className="glass-card p-5 rounded-2xl border border-indigo-500/20 text-center relative overflow-hidden group">
            <div className="w-10 h-10 mx-auto rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
              <Clock className="w-5 h-5" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats.totalHoursContributed.toLocaleString()} hrs
            </div>
            <div className="text-xs font-medium text-slate-400 mt-1">Verified Volunteer Hours</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-purple-500/20 text-center relative overflow-hidden group">
            <div className="w-10 h-10 mx-auto rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats.totalVolunteers.toLocaleString()}+
            </div>
            <div className="text-xs font-medium text-slate-400 mt-1">Active Volunteers</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-emerald-500/20 text-center relative overflow-hidden group">
            <div className="w-10 h-10 mx-auto rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-3 group-hover:scale-110 transition-transform">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {stats.totalOrganizations}+
            </div>
            <div className="text-xs font-medium text-slate-400 mt-1">Partner Nonprofits</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-amber-500/20 text-center relative overflow-hidden group">
            <div className="w-10 h-10 mx-auto rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-3 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              ${stats.impactValueUSD.toLocaleString()}
            </div>
            <div className="text-xs font-medium text-slate-400 mt-1">Estimated Community Value</div>
          </div>

        </div>

      </div>
    </div>
  );
}
