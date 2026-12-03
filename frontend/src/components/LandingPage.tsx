import React from 'react';
import { 
  Zap, 
  ShieldAlert, 
  Calculator, 
  FileSearch, 
  TrendingUp, 
  ArrowRight, 
  AlertTriangle,
  FileCheck2,
  Cpu
} from 'lucide-react';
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
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 pb-16 overflow-hidden bg-gradient-to-b from-sky-50/60 via-white to-white border-b border-slate-200/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5 text-sky-600" />
            <span>DevFest Pakistan 2026 Buildathon — Agents of Change</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            Stop Overpaying for Electricity in Pakistan.{' '}
            <span className="bg-gradient-to-r from-sky-600 to-indigo-600 bg-clip-text text-transparent">
              Audit Your Bill with AI Agents.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            BijliCheck orchestrates 5 specialized AI agents to scan your K-Electric, LESCO, or IESCO bill, 
            verify meter arithmetic, audit NEPRA tariff slabs, detect overcharges, and generate dispute actions.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={onStartUpload}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white font-semibold text-base shadow-lg shadow-sky-600/25 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              <Zap className="w-5 h-5 fill-current text-amber-300" />
              <span>Investigate Your Bill Now</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <a
              href="#sample-section"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold text-base transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Try Demo Bills</span>
            </a>
          </div>

          {/* Supported Providers Pills */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-500">
            <span className="text-slate-400">Supported Pakistani Utilities:</span>
            <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold">K-Electric (Karachi)</span>
            <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold">LESCO (Lahore)</span>
            <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold">IESCO (Islamabad)</span>
            <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold">GEPCO</span>
            <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold">MEPCO</span>
            <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold">FESCO</span>
          </div>
        </div>
      </section>

      {/* The Problem Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-2">The Challenge</h2>
          <h3 className="text-3xl font-bold text-slate-900">
            Why Electricity Bills in Pakistan Are a Consumer Nightmare
          </h3>
          <p className="mt-3 text-slate-600">
            Millions of consumers face exorbitant bills every month without knowing if the charges are accurate.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-2">The 201-Unit "Tariff Cliff"</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Consuming just 1 unit above 200 units strips away your subsidized "Protected" status for 6 months, 
              doubles your base rate, and triggers an 18% General Sales Tax penalty across the entire bill.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <Calculator className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-2">Meter Dial Arithmetic Errors</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Manual meter reading often leads to reading-entry mismatches where billed units exceed current minus previous readings, 
              costing consumers thousands of rupees in unverified charges.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-2">Hidden Taxes & FPA Surges</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Fuel Price Adjustments (FPA), FC Surcharges (Rs. 3.23/u), QTA, Electricity Duty (1.5%), and arbitrary arrears 
              obscure the true cost, making verification impossible without an automated audit.
            </p>
          </div>
        </div>
      </section>

      {/* The Solution: 5 AI Agents */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 bg-slate-900 rounded-3xl p-8 sm:p-12 text-white">
        <div className="max-w-3xl mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold mb-3">
            <Cpu className="w-3.5 h-3.5" />
            <span>Autonomous Multi-Agent Architecture</span>
          </div>
          <h3 className="text-3xl font-bold tracking-tight">
            Meet the 5 Specialized Agents Investigating Your Bill
          </h3>
          <p className="mt-3 text-slate-300 text-sm sm:text-base">
            BijliCheck runs genuine deterministic tools combined with Gemini multimodal intelligence.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <div className="text-sky-400 font-mono text-xs font-bold mb-1">AGENT 01</div>
            <h4 className="font-bold text-base text-white mb-1.5 flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-sky-400" />
              Bill Extraction Agent
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Gemini Vision extracts account numbers, dial readings, units, slab charges, taxes, and 13-month history into validated JSON.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <div className="text-amber-400 font-mono text-xs font-bold mb-1">AGENT 02</div>
            <h4 className="font-bold text-base text-white mb-1.5 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-amber-400" />
              Calculation Verification Agent
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Runs deterministic Python arithmetic on meter readings, verifies slab breakdowns, taxes, and sum of payable amounts.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <div className="text-emerald-400 font-mono text-xs font-bold mb-1">AGENT 03</div>
            <h4 className="font-bold text-base text-white mb-1.5 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-400" />
              Tariff Investigation Agent
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Checks 6-month historical consumption against NEPRA Protected status criteria and cites authentic SRO tariff schedules.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <div className="text-purple-400 font-mono text-xs font-bold mb-1">AGENT 04</div>
            <h4 className="font-bold text-base text-white mb-1.5 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              Consumption Analysis Agent
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Calculates Month-over-Month and Year-over-Year variance, flags unusual consumption surges (+40%), and models baselines.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-800/80 border border-slate-700/60 sm:col-span-2 lg:col-span-2">
            <div className="text-rose-400 font-mono text-xs font-bold mb-1">AGENT 05</div>
            <h4 className="font-bold text-base text-white mb-1.5 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-rose-400" />
              Investigation Coordinator
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Orchestrates all agents, detects anomalous FPA and arrears, classifies the bill into 1 of the 4 official evaluation categories, 
              and formats official NEPRA dispute complaint procedures.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Demo Bills Section */}
      <section id="sample-section" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider">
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
              className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:border-sky-500 hover:shadow-lg transition-all group"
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
                  <span className="text-2xl font-black">{sample.units}</span>
                  <span className="text-xs text-slate-500">kWh</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-base font-bold text-slate-900">PKR {sample.amount_pkr.toLocaleString()}</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-6">
                  {sample.description}
                </p>
              </div>

              <button
                onClick={() => onSelectSample(sample.id)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-sky-600 text-slate-800 hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2"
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
