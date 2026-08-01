import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import { Award, Clock, Calendar, CheckCircle2, QrCode, Download, ShieldCheck, Sparkles, MapPin, ExternalLink, X } from 'lucide-react';

export default function VolunteerDashboard({ onViewCert }) {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('apps'); // 'apps' or 'certificates'
  const [qrModalEvent, setQrModalEvent] = useState(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);

    const headers = { Authorization: user.token ? `Bearer ${user.token}` : '' };

    Promise.all([
      fetch('/api/applications/my-applications', { headers }).then((res) => res.json()),
      fetch('/api/certificates/my-certificates', { headers }).then((res) => res.json()),
    ])
      .then(([appsData, certsData]) => {
        if (Array.isArray(appsData)) setApplications(appsData);
        if (Array.isArray(certsData)) setCertificates(certsData);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading dashboard data:', err);
        setLoading(false);
      });
  }, [user]);

  const totalHours = user?.totalHours || 24;
  const nextMilestone = totalHours < 10 ? 10 : totalHours < 25 ? 25 : totalHours < 50 ? 50 : 100;
  const milestoneProgress = Math.min(100, Math.round((totalHours / nextMilestone) * 100));

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Volunteer Profile Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-indigo-500/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          
          {/* User Info */}
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'}
              alt={user?.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-4 ring-indigo-500/30 shadow-xl"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white">{user?.name}</h1>
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md">
                  Verified Volunteer
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-md line-clamp-2">
                {user?.bio || 'Dedicated community contributor pursuing positive social impact.'}
              </p>
              <div className="flex items-center gap-3 mt-2 text-xs text-slate-300">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400" /> {user?.location || 'San Francisco, CA'}
                </span>
              </div>
            </div>
          </div>

          {/* Impact Stats Card */}
          <div className="w-full sm:w-auto p-4 rounded-2xl bg-slate-900/90 border border-slate-800 min-w-[240px]">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400 font-medium">Total Earned Hours:</span>
              <span className="font-extrabold text-indigo-400 text-sm">{totalHours} hrs</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden my-2">
              <div
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-500"
                style={{ width: `${milestoneProgress}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 text-right">
              {nextMilestone - totalHours} hours away from {nextMilestone}h Milestone Badge
            </p>
          </div>

        </div>

        {/* Badges Ribbon */}
        <div className="mt-6 pt-6 border-t border-slate-800/80 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-slate-400 mr-2 flex items-center gap-1">
            <Award className="w-4 h-4 text-amber-400" /> Earned Badges:
          </span>
          {user?.badges && user.badges.length > 0 ? (
            user.badges.map((b, i) => (
              <div
                key={i}
                className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700/60 shadow-sm"
              >
                <span>{b.icon || '🏅'}</span>
                <span>{b.name}</span>
              </div>
            ))
          ) : (
            <span className="text-xs text-slate-500 italic">Complete your first event to unlock milestone badges!</span>
          )}
        </div>

      </div>

      {/* Tabs & Content */}
      <div>
        <div className="flex items-center gap-4 border-b border-slate-800 pb-3 mb-6">
          <button
            onClick={() => setActiveTab('apps')}
            className={`text-sm font-bold pb-2 transition-all border-b-2 ${
              activeTab === 'apps'
                ? 'text-indigo-400 border-indigo-500'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            My Applications & Events ({applications.length})
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className={`text-sm font-bold pb-2 transition-all border-b-2 ${
              activeTab === 'certificates'
                ? 'text-indigo-400 border-indigo-500'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            Verified Certificates ({certificates.length})
          </button>
        </div>

        {/* Applications List */}
        {activeTab === 'apps' && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <div className="glass-panel p-8 rounded-2xl text-center text-slate-400 text-xs">
                You have not applied to any events yet. Explore events to start earning volunteer hours!
              </div>
            ) : (
              applications.map((app) => {
                const event = app.event || {};
                const checkInCode = event.checkInCode || 'ECO-2026-TREE';

                return (
                  <div
                    key={app._id}
                    className="glass-card p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wide">
                          {event.category || 'Community'}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-md uppercase ${
                            app.status === 'approved'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : app.status === 'completed'
                              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white">{event.title || 'Volunteer Event'}</h3>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          {new Date(event.date || Date.now()).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span className="flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-amber-400" />
                          +{event.hours || 4} Hours Credit
                        </span>
                      </p>
                    </div>

                    {/* QR Check-in Action */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setQrModalEvent({ ...event, checkInCode })}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
                      >
                        <QrCode className="w-4 h-4" />
                        Digital QR Pass
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Certificates List */}
        {activeTab === 'certificates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certificates.length === 0 ? (
              <div className="glass-panel p-8 rounded-2xl text-center text-slate-400 text-xs col-span-2">
                No issued certificates yet. Complete event attendance to receive verified PDF certificates!
              </div>
            ) : (
              certificates.map((cert) => (
                <div
                  key={cert._id}
                  className="glass-card p-6 rounded-2xl border border-indigo-500/30 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-500/40 rounded">
                        {cert.certificateId}
                      </span>
                      <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white mb-1">{cert.eventTitle}</h4>
                    <p className="text-xs text-slate-400">
                      Issued by <span className="text-slate-200 font-medium">{cert.organizationName}</span>
                    </p>
                    <p className="text-xs text-amber-400 font-semibold mt-2">
                      {cert.hoursEarned || 4} Verified Volunteer Hours
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800 flex items-center gap-2">
                    <a
                      href={`/api/certificates/download/${cert._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl text-center flex items-center justify-center gap-1.5 transition-colors shadow-md"
                    >
                      <Download className="w-3.5 h-3.5" /> Download PDF
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* QR Code Pass Modal */}
      {qrModalEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-sm glass-panel p-6 rounded-3xl border border-indigo-500/40 text-center space-y-4 shadow-2xl">
            <button
              onClick={() => setQrModalEvent(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white">Event Check-In Pass</h3>
            <p className="text-xs text-slate-400">{qrModalEvent.title}</p>

            <div className="p-4 bg-white rounded-2xl inline-block shadow-xl my-2">
              <QRCodeSVG
                value={qrModalEvent.checkInCode || 'ECO-2026-TREE'}
                size={180}
                level="H"
                includeMargin={true}
              />
            </div>

            <div className="p-3 bg-slate-900 rounded-xl text-xs font-mono text-indigo-300 border border-slate-800">
              Code: <span className="font-bold text-white">{qrModalEvent.checkInCode}</span>
            </div>

            <p className="text-[11px] text-slate-400">
              Show this QR code to the event coordinator during check-in to instantly log your volunteer hours.
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
