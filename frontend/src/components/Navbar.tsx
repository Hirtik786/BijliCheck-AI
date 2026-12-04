import React from 'react';
import { Zap, History, BookOpen, Sparkles, Workflow } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: 'landing' | 'upload' | 'history' | 'workflow') => void;
  onOpenTariffs: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onOpenTariffs }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div 
          className="flex items-center gap-3 cursor-pointer select-none group"
          onClick={() => onNavigate('landing')}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-white shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform">
            <Zap className="w-6 h-6 fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 bg-clip-text text-transparent">
                BijliCheck
              </span>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                AI Agent
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              Electricity Bill Investigation for Pakistan
            </p>
          </div>
        </div>

        {/* Navigation Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => onNavigate('upload')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all flex items-center gap-1.5 ${
              currentView === 'upload'
                ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-4 h-4 text-sky-600" />
            <span>Investigate Bill</span>
          </button>

          <button
            onClick={() => onNavigate('workflow')}
            className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all hidden md:flex items-center gap-1.5 ${
              currentView === 'workflow'
                ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Workflow className="w-4 h-4 text-sky-600" />
            <span>AI Workflow</span>
          </button>

          <button
            onClick={() => onNavigate('history')}
            className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all flex items-center gap-1.5 ${
              currentView === 'history'
                ? 'bg-sky-50 text-sky-700 border border-sky-200 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <History className="w-4 h-4 text-slate-500" />
            <span>Audit History</span>
          </button>

          <button
            onClick={onOpenTariffs}
            className="px-2.5 py-2 text-xs sm:text-sm font-medium rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all flex items-center gap-1"
            title="NEPRA Tariffs"
          >
            <BookOpen className="w-4 h-4 text-slate-500" />
            <span className="hidden xl:inline">NEPRA Rates</span>
          </button>

          <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

          {/* DevFest Badge */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200/80">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>DevFest Pakistan 2026</span>
          </div>
        </div>
      </div>
    </header>
  );
};
