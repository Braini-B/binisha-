import React from 'react';
import { Heart, ShieldCheck, Mail, ArrowUpRight } from 'lucide-react';

export default function Footer({ onOpenLogin, onOpenRegister }) {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/90 py-12 mt-20 relative overflow-hidden">
      {/* Glow Effect */}
      <div className="absolute bottom-0 right-1/4 w-96 h-48 bg-indigo-600/10 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-0.5 shadow-lg shadow-indigo-600/30">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Heart className="w-4 h-4 text-indigo-400 fill-indigo-400/20" />
                </div>
              </div>
              <span className="font-extrabold text-xl text-white">
                Volunteer<span className="text-indigo-400">360</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed font-normal">
              Volunteer360 is an all-in-one SaaS platform empowering non-profits, education groups, and community volunteers through verified impact logs, role-based dashboards, and seamless engagement.
            </p>
            <div className="flex items-center gap-2 text-xs text-indigo-400 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Enterprise Role-Based Auth Engine
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <a href="#hero" className="hover:text-white transition-colors">Home</a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">Features</a>
              </li>
              <li>
                <a href="#about" className="hover:text-white transition-colors">About Volunteer360</a>
              </li>
              <li>
                <button onClick={onOpenRegister} className="hover:text-indigo-400 transition-colors text-left">
                  Volunteer Sign Up
                </button>
              </li>
              <li>
                <button onClick={onOpenRegister} className="hover:text-emerald-400 transition-colors text-left">
                  Organization Registration
                </button>
              </li>
            </ul>
          </div>

          {/* Platform Access */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Account Access</h4>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Already have an account? Sign in to manage your volunteer hours or organization details.
            </p>
            <button
              onClick={onOpenLogin}
              className="px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-semibold rounded-xl border border-indigo-500/30 transition-all flex items-center gap-1.5"
            >
              Access Portal <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

        {/* Bottom Rights */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 Volunteer360 Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer transition-colors">Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
