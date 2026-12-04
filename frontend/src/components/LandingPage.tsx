import React from 'react';
import { 
  Zap, 
  ShieldAlert, 
  Calculator, 
  ArrowRight, 
  AlertTriangle,
  Cpu,
  ShieldCheck,
  FileSearch
} from 'lucide-react';
import { HeroEnergyCanvas } from './canvas3d/HeroEnergyCanvas';
import { ElectricHeroBackground } from './animations/ElectricHeroBackground';
import { InteractiveAIWorkflow } from './workflow/InteractiveAIWorkflow';
import type { SampleBillMeta } from '../types';

interface LandingPageProps {
  onStartUpload: () => void;
  onSelectSample: (sampleId: string) => void;
  samples: SampleBillMeta[];
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartUpload,
  onSelectSample,
  samples,
}) => {
  return (
    <div className="space-y-16 pb-16 text-slate-800">
      {/* Hero Section with Light 3D Meter & Electric Flow Background */}
      <section className="relative pt-10 sm:pt-14 pb-14 overflow-hidden bg-gradient-to-b from-sky-50/70 via-white to-slate-50 border-b border-slate-200/80">
        <ElectricHeroBackground />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold tracking-wide border border-sky-200/80 shadow-xs">
              <Cpu className="w-3.5 h-3.5 text-sky-600" />
              <span>DevFest Pakistan 2026 Buildathon &bull; Agents of Change</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              Stop Overpaying for Electricity in Pakistan.{' '}
              <span className="bg-gradient-to-r from-sky-600 via-sky-700 to-indigo-600 bg-clip-text text-transparent">
                Audit Your Bill with AI Agents.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              BijliCheck orchestrates 5 specialized AI agents to scan your K-Electric, LESCO, or IESCO bill, 
              verify meter arithmetic, audit NEPRA tariff slabs, detect overcharges, and generate dispute actions.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <button
                onClick={onStartUpload}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white font-semibold text-sm sm:text-base shadow-lg shadow-sky-600/25 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 group cursor-pointer"
              >
                <Zap className="w-5 h-5 fill-current text-amber-300 animate-pulse" />
                <span>Investigate Your Bill Now</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform ml-1" />
              </button>

              <a
                href="#sample-section"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <FileSearch className="w-4 h-4 text-sky-600" />
                <span>Try Demo Bills</span>
              </a>
            </div>

            {/* Utility Provider Pills */}
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-1.5 text-xs font-medium text-slate-500">
              <span className="text-slate-400">Supported Utilities:</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-sky-800 font-semibold shadow-2xs">K-Electric (Karachi)</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 font-medium shadow-2xs">LESCO (Lahore)</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 font-medium shadow-2xs">IESCO (Islamabad)</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 font-medium shadow-2xs">MEPCO</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 font-medium shadow-2xs">FESCO</span>
            </div>
          </div>

          {/* Right Column: 3D Smart Meter & Holographic Bill */}
          <div className="lg:col-span-6 relative">
            <HeroEnergyCanvas />
          </div>
        </div>
      </section>

      {/* The Problem Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-2">The Challenge</h2>
          <h3 className="text-3xl font-bold text-slate-900">
            Why Electricity Bills in Pakistan Are a Consumer Nightmare
          </h3>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            Millions of consumers face exorbitant bills every month without knowing if the charges are accurate.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-2">
              Opaque Tariff Structures
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              NEPRA's protected vs. unprotected classifications, 200-unit threshold cliffs, progressive slabs, and monthly Fuel Price Adjustments (FPA) are nearly impossible to audit by hand.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mb-4">
              <Calculator className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-2">
              Billing Inaccuracies & Arithmetic Drift
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Meter reading human errors, incorrect multiplier calculations, unadjusted previous arrears, and wrong fixed charges silently inflate bills by thousands of rupees.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-2">
              Lack of Transparent Redressal
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Filing complaints with distribution customer service centers requires verified calculation proof and precise tariff clause citations that ordinary consumers cannot easily produce.
            </p>
          </div>
        </div>
      </section>

      {/* The 4-Status Audit Verdict System */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold uppercase tracking-wider border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Rigorous Scientific Hierarchy
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900">
            Reliable Audit Verdict System
          </h2>
          <p className="text-sm text-slate-600">
            Unlike generic chatbots, BijliCheck never declares false overcharges based on high amounts. Every finding requires demonstrable mathematical proof.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-emerald-200 shadow-xs space-y-2">
            <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200 inline-block">
              Verified – No Error
            </span>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              Bill calculations match applicable NEPRA SRO rules and DISCO integer rounding tolerances. Overcharge set to PKR 0.00.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-amber-200 shadow-xs space-y-2">
            <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-md bg-amber-100 text-amber-800 border border-amber-200 inline-block">
              Possible Discrepancy
            </span>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              A potential difference is detected (e.g. crossing 200 units tariff cliff), but available billing data is insufficient to conclusively prove overcharge.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-rose-200 shadow-xs space-y-2">
            <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-md bg-rose-100 text-rose-800 border border-rose-200 inline-block">
              Confirmed Calculation Error
            </span>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              A specific arithmetic or line-item addition error is mathematically demonstrated with formula and bill evidence.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-indigo-200 shadow-xs space-y-2">
            <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-md bg-indigo-100 text-indigo-800 border border-indigo-200 inline-block">
              Needs Tariff Verification
            </span>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              Calculations depend on a pending NEPRA SRO or consumer category rule that requires utility confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive AI Workflow Section */}
      <section className="relative">
        <InteractiveAIWorkflow />
      </section>


      {/* Interactive Demo Bills Section */}
      <section id="sample-section" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider border border-amber-200">
            One-Click Test Fixtures
          </span>
          <h3 className="text-3xl font-bold text-slate-900 mt-2">
            Test the AI Investigation in 1 Click
          </h3>
          <p className="text-slate-600 text-sm mt-2">
            Don't have a bill right now? Select one of our real-world test cases to witness the multi-agent investigation live.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {samples.map((sample) => (
            <div
              key={sample.id}
              onClick={() => onSelectSample(sample.id)}
              className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-sky-500 hover:shadow-lg transition-all group cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                    {sample.provider}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                      sample.id === 'sample-calc-error'
                        ? 'bg-rose-100 text-rose-700'
                        : sample.id === 'sample-slab-jump'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {sample.expected_verdict}
                  </span>
                </div>

                <h4 className="text-lg font-bold text-slate-900 group-hover:text-sky-600 transition-colors">
                  {sample.title}
                </h4>

                <div className="flex items-baseline gap-2 my-3 text-slate-700">
                  <span className="text-2xl font-black text-slate-900">{sample.units}</span>
                  <span className="text-xs text-slate-500">kWh</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-base font-bold text-slate-900">PKR {sample.amount_pkr.toLocaleString()}</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-6">
                  {sample.description}
                </p>
              </div>

              <button
                type="button"
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 group-hover:bg-sky-600 text-slate-800 group-hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Run Investigation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
