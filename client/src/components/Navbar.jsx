import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Heart, User, LogOut, Menu, X, Sparkles, LayoutDashboard, Shield, Award } from 'lucide-react';

export default function Navbar({ activePage, setActivePage, onOpenLogin, onOpenRegister }) {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-slate-800/60 shadow-2xl backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <div
            onClick={() => setActivePage('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 p-0.5 shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Heart className="w-5 h-5 text-indigo-400 fill-indigo-400/20 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-white group-hover:text-indigo-300 transition-colors">
                  Volunteer<span className="text-indigo-400">360</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md uppercase tracking-wider">
                  SaaS
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">Impact & Engagement Engine</p>
            </div>
          </div>

          {/* Navigation Links (Home, Features, About) */}
          <div className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1.5 rounded-full border border-slate-800/80">
            <button
              onClick={() => setActivePage('home')}
              className={`px-5 py-2 text-xs font-semibold rounded-full transition-all duration-200 ${
                activePage === 'home'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30 scale-[1.02]'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Home
            </button>

            <button
              onClick={() => {
                setActivePage('home');
                setTimeout(() => {
                  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="px-5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-full transition-all duration-200"
            >
              Features
            </button>

            <button
              onClick={() => {
                setActivePage('home');
                setTimeout(() => {
                  document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="px-5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-full transition-all duration-200"
            >
              About
            </button>

            {user && (
              <button
                onClick={() => setActivePage('dashboard')}
                className={`px-5 py-2 text-xs font-semibold rounded-full transition-all duration-200 flex items-center gap-1.5 ${
                  activePage === 'dashboard'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-indigo-400 hover:text-indigo-300 hover:bg-indigo-950/40'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Dashboard ({user.role === 'organization' ? 'Org' : 'Volunteer'})
              </button>
            )}
          </div>

          {/* Action Buttons: Login / Register OR User Profile */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-3 p-1.5 pl-3 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 transition-all hover:scale-105 shadow-md"
                >
                  <div className="text-right">
                    <p className="text-xs font-bold text-white leading-none">{user.name}</p>
                    <p className="text-[10px] font-medium text-indigo-400 capitalize mt-0.5">
                      {user.role} Account
                    </p>
                  </div>
                  <img
                    src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'}
                    alt={user.name}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-500/50"
                  />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-60 glass-panel rounded-2xl shadow-2xl py-2 border border-slate-800 divide-y divide-slate-800/80 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-3">
                      <p className="text-xs font-bold text-white">{user.name}</p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{user.email}</p>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setActivePage('dashboard');
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-slate-300 hover:bg-indigo-600/20 hover:text-white flex items-center gap-2 font-medium"
                      >
                        <LayoutDashboard className="w-4 h-4 text-indigo-400" />
                        My Dashboard
                      </button>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          logout();
                          setProfileDropdownOpen(false);
                          setActivePage('home');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 font-medium"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenLogin}
                  className="px-5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl transition-all duration-200 hover:-translate-y-0.5"
                >
                  Login
                </button>

                <button
                  onClick={onOpenRegister}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-indigo-600/50"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl text-slate-300 hover:text-white bg-slate-900 border border-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800/80 bg-slate-950 px-4 pt-4 pb-6 space-y-3">
          <div className="flex flex-col gap-1">
            <button
              onClick={() => {
                setActivePage('home');
                setMobileMenuOpen(false);
              }}
              className="px-4 py-2.5 text-sm text-left rounded-xl text-slate-200 hover:bg-slate-900 font-medium"
            >
              Home
            </button>
            <button
              onClick={() => {
                setActivePage('home');
                setMobileMenuOpen(false);
                setTimeout(() => document.getElementById('features')?.scrollIntoView(), 100);
              }}
              className="px-4 py-2.5 text-sm text-left rounded-xl text-slate-200 hover:bg-slate-900 font-medium"
            >
              Features
            </button>
            <button
              onClick={() => {
                setActivePage('home');
                setMobileMenuOpen(false);
                setTimeout(() => document.getElementById('about')?.scrollIntoView(), 100);
              }}
              className="px-4 py-2.5 text-sm text-left rounded-xl text-slate-200 hover:bg-slate-900 font-medium"
            >
              About
            </button>
          </div>

          <div className="pt-3 border-t border-slate-900 flex flex-col gap-2">
            {user ? (
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 text-center text-xs font-semibold text-rose-400 bg-rose-950/30 rounded-xl border border-rose-900/50"
              >
                Sign Out ({user.name})
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    onOpenLogin();
                    setMobileMenuOpen(false);
                  }}
                  className="py-2.5 text-center text-xs font-semibold text-slate-200 bg-slate-900 rounded-xl border border-slate-800"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    onOpenRegister();
                    setMobileMenuOpen(false);
                  }}
                  className="py-2.5 text-center text-xs font-semibold text-white bg-indigo-600 rounded-xl shadow-md"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
