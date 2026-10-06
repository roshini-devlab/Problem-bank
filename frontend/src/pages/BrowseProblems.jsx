import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Sparkles, ArrowLeft, Clock, ShieldCheck, CheckCircle } from 'lucide-react';

export const BrowseProblems = () => {
  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-xl w-full text-center relative">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-slate-800 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center mx-auto mb-6 text-blue-400">
            <Compass className="w-8 h-8" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-blue-400 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Coming in Phase 2</span>
          </div>

          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-3">
            Problem Bank Marketplace
          </h1>

          <p className="text-slate-300 text-sm leading-relaxed mb-8">
            The curated Problem Bank repository where organizations post real-world challenges and student innovators form teams to build impact solutions will launch in Phase 2.
          </p>

          <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-5 text-left text-xs space-y-2.5 mb-8">
            <p className="font-semibold text-slate-300 uppercase tracking-wider text-[11px] mb-2">
              Phase 2 Roadmap Preview:
            </p>
            <div className="flex items-center gap-2 text-slate-400">
              <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Full Problem statement directory with sector & SDG tagging</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Organization submission portal and verification workflow</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Student application & multidisciplinary team formation</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-sm font-medium border border-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return Home</span>
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
            >
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrowseProblems;
