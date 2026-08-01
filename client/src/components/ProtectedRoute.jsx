import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles, onRequireAuth }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-xs">
        Loading authentication session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="glass-panel p-8 rounded-3xl max-w-md border border-slate-800 space-y-4">
          <h2 className="text-xl font-bold text-white">Authentication Required</h2>
          <p className="text-xs text-slate-400">
            Please log in or register to access your personal Volunteer360 dashboard.
          </p>
          <button
            onClick={onRequireAuth}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
          >
            Sign In / Register
          </button>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="glass-panel p-8 rounded-3xl max-w-md border border-slate-800 space-y-3">
          <h2 className="text-lg font-bold text-rose-400">Access Restricted</h2>
          <p className="text-xs text-slate-400">
            Your account role (<span className="capitalize font-semibold">{user.role}</span>) does not have access to this section.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
