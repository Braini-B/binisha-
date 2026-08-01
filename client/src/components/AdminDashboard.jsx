import React, { useState, useEffect } from 'react';
import { Award, Clock, Users, Building2, ShieldCheck, Sparkles, Trophy, CheckCircle2, Search, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [verifyId, setVerifyId] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    fetch('/api/stats')
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(() => {});
  }, []);

  const handleVerify = (e) => {
    e.preventDefault();
    if (!verifyId) return;
    setVerifying(true);
    setVerifyResult(null);

    fetch(`/api/certificates/verify/${verifyId.trim()}`)
      .then((res) => res.json())
      .then((data) => {
        setVerifyResult(data);
        setVerifying(false);
      })
      .catch((err) => {
        setVerifyResult({ valid: false, message: err.message });
        setVerifying(false);
      });
  };

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Analytics Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-purple-500/20 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">Platform Impact & Verification Center</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Transparent community metrics, top volunteer contributions, and digital certificate verification.
            </p>
          </div>

          <div className="px-4 py-2 bg-purple-950/60 border border-purple-500/30 rounded-2xl text-xs font-semibold text-purple-300">
            Independent Sector Benchmark: $31.80 / hr
          </div>
        </div>
      </div>

      {/* Top Volunteer Leaderboard & Public Certificate Verifier */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Leaderboard Column */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Top Volunteer Impact Leaderboard
            </h2>
            <span className="text-xs text-slate-400">Ranked by verified hours</span>
          </div>

          <div className="space-y-3">
            {stats?.topVolunteers && stats.topVolunteers.length > 0 ? (
              stats.topVolunteers.map((vol, index) => (
                <div
                  key={vol._id || index}
                  className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                      index === 0 ? 'bg-amber-400 text-slate-950' : index === 1 ? 'bg-slate-300 text-slate-950' : 'bg-amber-700 text-white'
                    }`}>
                      #{index + 1}
                    </span>
                    <img
                      src={vol.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'}
                      alt={vol.name}
                      className="w-10 h-10 rounded-xl object-cover"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-white">{vol.name}</h4>
                      <p className="text-[11px] text-slate-400">{vol.location || 'San Francisco, CA'}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-extrabold text-indigo-400">{vol.totalHours || 24} hrs</span>
                    <p className="text-[10px] text-slate-400">Verified Impact</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">Leaderboard updating...</p>
            )}
          </div>
        </div>

        {/* Certificate Verifier Tool */}
        <div className="glass-panel p-6 rounded-3xl border border-indigo-500/30 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-white">Certificate Authenticity Tool</h2>
          </div>
          <p className="text-xs text-slate-400">
            Verify any official Volunteer360 digital certificate using its unique Certificate ID.
          </p>

          <form onSubmit={handleVerify} className="space-y-3">
            <input
              type="text"
              value={verifyId}
              onChange={(e) => setVerifyId(e.target.value)}
              placeholder="e.g. V360-CERT-2026-8891..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
            <button
              type="submit"
              disabled={verifying}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2"
            >
              <Search className="w-3.5 h-3.5" />
              {verifying ? 'Verifying...' : 'Verify Certificate'}
            </button>
          </form>

          {verifyResult && (
            <div className={`p-4 rounded-2xl border text-xs space-y-2 ${
              verifyResult.valid ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
            }`}>
              {verifyResult.valid ? (
                <>
                  <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" /> Official Certificate Verified!
                  </div>
                  <p>Volunteer: <span className="font-semibold text-white">{verifyResult.certificate.volunteerName}</span></p>
                  <p>Event: <span className="font-semibold text-white">{verifyResult.certificate.eventTitle}</span></p>
                  <p>Hours: <span className="font-semibold text-white">{verifyResult.certificate.hoursEarned} hrs</span></p>
                </>
              ) : (
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                  {verifyResult.message || 'Invalid certificate ID'}
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
