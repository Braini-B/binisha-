import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Building2, Plus, Users, Calendar, QrCode, Check, X, ShieldCheck, Award, AlertCircle, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function OrganizationDashboard({ onCreateEvent }) {
  const { user } = useAuth();
  const [myEvents, setMyEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [applications, setApplications] = useState([]);
  const [checkInInput, setCheckInInput] = useState('');
  const [checkInMsg, setCheckInMsg] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrgEvents = () => {
    setLoading(true);
    const headers = { Authorization: user?.token ? `Bearer ${user.token}` : '' };
    fetch('/api/events/organization/my-events', { headers })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setMyEvents(data);
          if (data.length > 0) {
            setSelectedEvent(data[0]);
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrgEvents();
  }, [user]);

  useEffect(() => {
    if (!selectedEvent) return;
    const headers = { Authorization: user?.token ? `Bearer ${user.token}` : '' };
    fetch(`/api/applications/event/${selectedEvent._id}`, { headers })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setApplications(data);
      })
      .catch(() => {});
  }, [selectedEvent]);

  const handleUpdateStatus = (appId, newStatus) => {
    const headers = {
      'Content-Type': 'application/json',
      Authorization: user?.token ? `Bearer ${user.token}` : '',
    };
    fetch(`/api/applications/${appId}/status`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ status: newStatus }),
    })
      .then((res) => res.json())
      .then(() => {
        setApplications(applications.map((a) => (a._id === appId ? { ...a, status: newStatus } : a)));
      });
  };

  const handleCheckInSubmit = (e) => {
    e.preventDefault();
    setCheckInMsg(null);

    const headers = {
      'Content-Type': 'application/json',
      Authorization: user?.token ? `Bearer ${user.token}` : '',
    };

    fetch('/api/attendance/check-in', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        checkInCode: checkInInput.trim(),
        eventId: selectedEvent?._id,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Check-in failed');
        return data;
      })
      .then((data) => {
        setCheckInMsg({ type: 'success', text: data.message });
        setCheckInInput('');
        confetti({ particleCount: 50, spread: 60 });
      })
      .catch((err) => {
        setCheckInMsg({ type: 'error', text: err.message });
      });
  };

  const handleIssueCertificate = (volId) => {
    if (!selectedEvent) return;
    const headers = {
      'Content-Type': 'application/json',
      Authorization: user?.token ? `Bearer ${user.token}` : '',
    };
    fetch('/api/certificates/issue', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        eventId: selectedEvent._id,
        volunteerId: volId,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message || 'Certificate issued!');
      });
  };

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Organization Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-emerald-500/20 relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                {user?.organizationName || user?.name || 'Green Earth Foundation'}
              </h1>
              <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Verified Partner
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Organization Command Center • Event Hosting & Verified Attendance Manager
            </p>
          </div>
        </div>

        <button
          onClick={onCreateEvent}
          className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-2 transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          Host New Event
        </button>
      </div>

      {/* Main Grid: Events Selector + Application Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Organization Events List */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-white flex items-center justify-between">
            Hosted Events ({myEvents.length})
          </h2>

          <div className="space-y-3">
            {myEvents.map((evt) => (
              <div
                key={evt._id}
                onClick={() => setSelectedEvent(evt)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  selectedEvent?._id === evt._id
                    ? 'bg-slate-900 border-indigo-500 shadow-md shadow-indigo-500/10'
                    : 'glass-card border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-semibold">
                    {evt.category}
                  </span>
                  <span className="text-amber-400 font-bold">+{evt.hours || 4} hrs</span>
                </div>
                <h3 className="text-sm font-bold text-white line-clamp-1">{evt.title}</h3>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  {new Date(evt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Manage Selected Event Applications & QR Check-in */}
        <div className="lg:col-span-2 space-y-6">
          
          {selectedEvent && (
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <span className="text-[11px] font-bold text-indigo-400 uppercase">Managing Event</span>
                  <h2 className="text-lg font-bold text-white">{selectedEvent.title}</h2>
                </div>

                {/* Event Check-In Code Pill */}
                <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 text-xs flex items-center gap-3">
                  <div>
                    <p className="text-[10px] text-slate-400">Event Check-In Code:</p>
                    <p className="font-mono font-bold text-indigo-300 text-sm">
                      {selectedEvent.checkInCode || 'ECO-2026-TREE'}
                    </p>
                  </div>
                  <QrCode className="w-6 h-6 text-indigo-400" />
                </div>
              </div>

              {/* Quick Check-In Scanner Tool */}
              <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800">
                <h3 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-emerald-400" />
                  Instant QR / Code Check-In Validation
                </h3>
                <form onSubmit={handleCheckInSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={checkInInput}
                    onChange={(e) => setCheckInInput(e.target.value)}
                    placeholder="Enter Check-In Code (e.g. ECO-2026-TREE)..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
                  >
                    Verify & Award Hours
                  </button>
                </form>

                {checkInMsg && (
                  <p
                    className={`text-xs mt-2 font-medium ${
                      checkInMsg.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {checkInMsg.text}
                  </p>
                )}
              </div>

              {/* Applications Matrix */}
              <div>
                <h3 className="text-sm font-bold text-white mb-4">
                  Volunteer Applicants ({applications.length})
                </h3>

                {applications.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No applications received yet for this event.</p>
                ) : (
                  <div className="space-y-3">
                    {applications.map((app) => {
                      const vol = app.volunteer || {};
                      return (
                        <div
                          key={app._id}
                          className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={vol.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'}
                              alt={vol.name}
                              className="w-10 h-10 rounded-xl object-cover"
                            />
                            <div>
                              <p className="text-xs font-bold text-white">{vol.name || 'Volunteer Applicant'}</p>
                              <p className="text-[11px] text-slate-400">{vol.email}</p>
                              {app.motivation && (
                                <p className="text-[11px] text-slate-300 italic mt-1 bg-slate-950 p-2 rounded-lg border border-slate-800">
                                  "{app.motivation}"
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {app.status === 'pending' ? (
                              <>
                                <button
                                  onClick={() => handleUpdateStatus(app._id, 'approved')}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1"
                                >
                                  <Check className="w-3.5 h-3.5" /> Approve
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(app._id, 'rejected')}
                                  className="px-3 py-1.5 bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white text-xs font-semibold rounded-xl"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded bg-indigo-950 text-indigo-300 border border-indigo-500/40">
                                  {app.status}
                                </span>
                                <button
                                  onClick={() => handleIssueCertificate(vol._id)}
                                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1 shadow-sm"
                                >
                                  <Award className="w-3.5 h-3.5" /> Issue Certificate
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
