import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Calendar, Clock, MapPin, Award, Users, CheckCircle2, Globe, Heart, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function EventDetailModal({ event, onClose, onApplied }) {
  const { user } = useAuth();
  const [motivation, setMotivation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [applied, setApplied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!event) return null;

  const handleApply = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    fetch('/api/applications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: user?.token ? `Bearer ${user.token}` : '',
      },
      body: JSON.stringify({
        eventId: event._id,
        motivation,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to submit application');
        }
        return data;
      })
      .then(() => {
        setApplied(true);
        setSubmitting(false);
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
        if (onApplied) onApplied();
      })
      .catch((err) => {
        setErrorMsg(err.message);
        setSubmitting(false);
      });
  };

  const orgName = event.organization?.organizationName || event.organizationName || event.organization?.name || 'Green Earth Foundation';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl glass-panel rounded-3xl overflow-hidden border border-slate-700/80 shadow-2xl animate-in zoom-in-95 duration-200 my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-950/70 text-slate-300 hover:text-white flex items-center justify-center border border-slate-700 backdrop-blur-md transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Banner Image */}
        <div className="relative h-60 w-full overflow-hidden bg-slate-900">
          <img
            src={event.image || 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800'}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          <div className="absolute bottom-4 left-6 right-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-lg bg-indigo-600/90 text-white text-xs font-semibold">
                {event.category}
              </span>
              {event.isRemote && (
                <span className="px-3 py-1 rounded-lg bg-emerald-600/90 text-white text-xs font-semibold flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" /> Remote
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {event.title}
            </h2>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Organization & Location Meta Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs">
            <div>
              <p className="text-slate-400 font-medium">Organization</p>
              <p className="text-slate-100 font-semibold truncate mt-0.5">{orgName}</p>
            </div>
            <div>
              <p className="text-slate-400 font-medium">Hours Credit</p>
              <p className="text-amber-400 font-bold mt-0.5 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> +{event.hours || 4} hrs
              </p>
            </div>
            <div>
              <p className="text-slate-400 font-medium">Date & Time</p>
              <p className="text-slate-100 font-semibold mt-0.5">
                {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </div>
            <div>
              <p className="text-slate-400 font-medium">Location</p>
              <p className="text-slate-100 font-semibold truncate mt-0.5">{event.location}</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold text-white mb-2">About This Opportunity</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {event.description}
            </p>
          </div>

          {/* Required Skills */}
          {event.requiredSkills && event.requiredSkills.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-white mb-2">Skills & Requirements</h3>
              <div className="flex flex-wrap gap-2">
                {event.requiredSkills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-indigo-950/60 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Application Form Section */}
          <div className="pt-4 border-t border-slate-800">
            {applied ? (
              <div className="p-6 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h4 className="text-lg font-bold text-white">Application Submitted!</h4>
                <p className="text-xs text-emerald-200">
                  Your application has been received by <span className="font-semibold">{orgName}</span>. You will receive updates in your dashboard.
                </p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Motivation Statement (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder="Tell the organizer why you're excited to contribute to this event..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {errorMsg}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 bg-slate-900 text-slate-300 hover:text-white text-xs font-semibold rounded-xl border border-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-2 disabled:opacity-50"
                  >
                    <Heart className="w-4 h-4 fill-white/20" />
                    {submitting ? 'Submitting...' : 'Confirm & Apply Now'}
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
