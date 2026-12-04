import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Cpu, 
  BookOpen, 
  Calculator, 
  ShieldAlert, 
  CheckCircle,
  Play,
  RotateCcw,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface WorkflowStep {
  id: number;
  title: string;
  agent: string;
  icon: React.ElementType;
  color: string;
  borderColor: string;
  bgGlow: string;
  description: string;
  inputData: string;
  outputData: string;
  processingTime: string;
  accuracy: string;
}

export const InteractiveAIWorkflow: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const steps: WorkflowStep[] = [
    {
      id: 1,
      title: "Bill Ingestion & Security",
      agent: "Agent 0: Ingestion Gatekeeper",
      icon: FileText,
      color: "text-sky-400",
      borderColor: "border-sky-500",
      bgGlow: "bg-sky-500/10",
      description: "Direct byte-stream validation, MIME sanitization, and cryptographic payload verification for official K-Electric/LESCO bills.",
      inputData: "400000457537_Sep-26.pdf (1.42 MB, 300 DPI)",
      outputData: "Verified Document Stream (12,410 PDF text tokens)",
      processingTime: "85 ms",
      accuracy: "100% Format Valid"
    },
    {
      id: 2,
      title: "Gemini Vision OCR Parsing",
      agent: "Agent 1: Bill Extraction Agent",
      icon: Cpu,
      color: "text-cyan-400",
      borderColor: "border-cyan-500",
      bgGlow: "bg-cyan-500/10",
      description: "Multimodal structured parameter extraction extracting account #, readings, 13-month history, and line-item charges.",
      inputData: "Document OCR Stream & Tabular Grids",
      outputData: "Account: 0400000457537 | Units: 218 kWh | Month: Sep-2026",
      processingTime: "340 ms",
      accuracy: "99.4% Field Confidence"
    },
    {
      id: 3,
      title: "NEPRA Tariff Law Matching",
      agent: "Agent 3: Tariff Investigation Agent",
      icon: BookOpen,
      color: "text-purple-400",
      borderColor: "border-purple-500",
      bgGlow: "bg-purple-500/10",
      description: "Queries authoritative SRO schedule: Identifies A1-R Unprotected Domestic, flat PKR 33.10/kWh rate & PKR 350/kW fixed charges.",
      inputData: "A-1 Residential, 218 kWh (>200 limit), 2.0 kW Load",
      outputData: "SRO Rate: PKR 33.10/kWh | Fixed: PKR 700.00",
      processingTime: "120 ms",
      accuracy: "NEPRA SRO Verified"
    },
    {
      id: 4,
      title: "Deterministic Arithmetic Audit",
      agent: "Agent 2: Calculation Verification Agent",
      icon: Calculator,
      color: "text-emerald-400",
      borderColor: "border-emerald-500",
      bgGlow: "bg-emerald-500/10",
      description: "Independent mathematical recalculation of variable energy, fixed duty, sales tax, QTA, and integer rupee rounding.",
      inputData: "218 kWh × 33.10 + 700.00 + Taxes (1,794.44)",
      outputData: "Calculated: PKR 10,732.00 | Billed: PKR 10,732 | Diff: PKR 0.00",
      processingTime: "18 ms",
      accuracy: "0.00% Zero Drift"
    },
    {
      id: 5,
      title: "Multi-Tier LPS Audit",
      agent: "Agent 4: Surcharge Analysis Agent",
      icon: ShieldAlert,
      color: "text-amber-400",
      borderColor: "border-amber-500",
      bgGlow: "bg-amber-500/10",
      description: "Audits 3-tier payment timeline: Net due date, 5% grace period surcharge, and 10% late surcharge tiers.",
      inputData: "Due: 23-Sep-26 | Grace: 24-28 Sep | Post-Grace: >28-Sep",
      outputData: "Tier 1: Rs. 10,732 | Tier 2 (5%): Rs. 11,179 | Tier 3 (10%): Rs. 11,625",
      processingTime: "25 ms",
      accuracy: "Statutory Surcharge Verified"
    },
    {
      id: 6,
      title: "Executive Audit Verdict",
      agent: "Agent 5: Investigation Coordinator",
      icon: CheckCircle,
      color: "text-teal-400",
      borderColor: "border-teal-500",
      bgGlow: "bg-teal-500/10",
      description: "Synthesizes mathematical proof, assigns official status ('Verified – No Calculation Error'), and signs audit report.",
      inputData: "All 5 Agent Verification Payloads",
      outputData: "Verdict: Verified – No Calculation Error | Overcharge: PKR 0.00",
      processingTime: "60 ms",
      accuracy: "100% Proven Math"
    }
  ];

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 3800);
    return () => clearInterval(interval);
  }, [isPlaying, steps.length]);

  const current = steps[activeStep];
  const Icon = current.icon;

  return (
    <div className="w-full py-10 px-4 sm:px-6 max-w-6xl mx-auto space-y-6">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 border border-sky-200 text-sky-800 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            Autonomous Multi-Agent Architecture
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How BijliCheck Investigates Every Rupee
          </h2>
          <p className="text-slate-600 text-sm mt-1 max-w-2xl">
            Watch our coordinated agent swarm ingest real electricity bills, verify meter dials, and compare line-items against NEPRA statutory rules.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              isPlaying 
                ? 'bg-sky-100 border-sky-300 text-sky-800 hover:bg-sky-200/70'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isPlaying ? (
              <>
                <span className="w-2 h-2 rounded-full bg-sky-600 animate-ping" />
                Live Demo Running
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-slate-600" />
                Resume Autoplay
              </>
            )}
          </button>

          <button
            onClick={() => setActiveStep(0)}
            className="p-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 cursor-pointer shadow-2xs"
            title="Reset to Step 1"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stepper Node Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
        {steps.map((s, idx) => {
          const StepIcon = s.icon;
          const isActive = idx === activeStep;
          const isPassed = idx < activeStep;

          return (
            <button
              key={s.id}
              onClick={() => {
                setActiveStep(idx);
                setIsPlaying(false);
              }}
              className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden group cursor-pointer ${
                isActive
                  ? `bg-sky-50/80 border-sky-500 shadow-sm scale-[1.02] ring-2 ring-sky-200`
                  : isPassed
                  ? 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  : 'bg-slate-50/70 border-slate-200 text-slate-500 hover:border-slate-300'
              }`}
            >
              {/* Active Pulse Indicator */}
              {isActive && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 to-indigo-600" />
              )}

              <div className="flex items-center justify-between mb-2">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${s.bgGlow} ${s.color}`}>
                  <StepIcon className="w-4 h-4" />
                </div>
                <span className={`text-[10px] font-mono font-bold ${isActive ? 'text-sky-700' : 'text-slate-400'}`}>
                  0{s.id}
                </span>
              </div>

              <div className={`text-xs font-bold truncate ${isActive ? 'text-slate-900 font-extrabold' : 'text-slate-600 group-hover:text-slate-900'}`}>
                {s.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Deep-Dive Stage Detail Card */}
      <div className="relative rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm overflow-hidden">
        <div className="relative z-10 grid md:grid-cols-12 gap-6 items-center">
          {/* Left: Agent & Overview */}
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${current.bgGlow} ${current.color} border border-sky-200 shadow-2xs`}>
                <Icon className="w-6 h-6 text-sky-600" />
              </div>
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-sky-700">
                  {current.agent}
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  {current.title}
                </h3>
              </div>
            </div>

            <p className="text-slate-600 text-sm leading-relaxed">
              {current.description}
            </p>

            {/* Performance KPIs */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-mono text-slate-500 block">Agent Execution Time</span>
                <span className="text-sm font-mono font-bold text-sky-700">{current.processingTime}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-mono text-slate-500 block">Precision Metric</span>
                <span className="text-sm font-mono font-bold text-emerald-700">{current.accuracy}</span>
              </div>
            </div>
          </div>

          {/* Right: Real Agent Telemetry / Payload Box */}
          <div className="md:col-span-5 space-y-3">
            <div className="p-4 rounded-2xl bg-slate-950 text-white border border-slate-800 font-mono text-xs space-y-3 shadow-md">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                  Live Agent Telemetry
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Active
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Input Vector:</span>
                <p className="text-cyan-200 text-xs mt-0.5 truncate">{current.inputData}</p>
              </div>

              <div className="pt-1">
                <span className="text-[10px] text-slate-500 block uppercase">Verified Output:</span>
                <p className="text-emerald-400 text-xs mt-0.5 font-bold leading-relaxed">{current.outputData}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>Step {activeStep + 1} of {steps.length}</span>
              <button
                onClick={() => {
                  setActiveStep((activeStep + 1) % steps.length);
                  setIsPlaying(false);
                }}
                className="text-sky-600 hover:text-sky-700 font-semibold flex items-center gap-1 cursor-pointer"
              >
                Next Agent <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
