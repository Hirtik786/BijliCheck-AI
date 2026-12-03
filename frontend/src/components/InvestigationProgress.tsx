import React, { useEffect, useState } from 'react';
import { 
  CheckCircle2, 
  Loader2, 
  FileSearch, 
  Calculator, 
  FileCheck2, 
  TrendingUp, 
  FileText,
  Cpu
} from 'lucide-react';

interface InvestigationProgressProps {
  currentStage: number; // 0 to 5
}

interface StageMeta {
  title: string;
  agent: string;
  description: string;
  icon: React.ReactNode;
}

const STAGES: StageMeta[] = [
  {
    title: 'Reading bill',
    agent: 'Bill Extraction Agent',
    description: 'Scanning document layout, high-contrast text regions, and meter dial boxes.',
    icon: <FileSearch className="w-5 h-5" />,
  },
  {
    title: 'Extracting information',
    agent: 'Bill Extraction Agent',
    description: 'Parsing account IDs, units billed, itemized charges, and 13-month history into schema.',
    icon: <Cpu className="w-5 h-5" />,
  },
  {
    title: 'Verifying calculations',
    agent: 'Calculation Verification Agent',
    description: 'Recalculating meter dial difference (Current - Previous) and verifying base charge subtotals.',
    icon: <Calculator className="w-5 h-5" />,
  },
  {
    title: 'Checking tariff information',
    agent: 'Tariff Investigation Agent',
    description: 'Auditing 6-month historical units against NEPRA Protected status and testing slab thresholds.',
    icon: <FileCheck2 className="w-5 h-5" />,
  },
  {
    title: 'Analyzing consumption',
    agent: 'Consumption Analysis Agent',
    description: 'Comparing month-over-month consumption variance and flagging statistical surges.',
    icon: <TrendingUp className="w-5 h-5" />,
  },
  {
    title: 'Preparing report',
    agent: 'Investigation Coordinator',
    description: 'Synthesizing all agent findings, resolving conflicts, and generating NEPRA dispute procedures.',
    icon: <FileText className="w-5 h-5" />,
  },
];

export const InvestigationProgress: React.FC<InvestigationProgressProps> = ({ currentStage }) => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const progressPercent = Math.min(100, Math.round(((currentStage + 1) / STAGES.length) * 100));

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600" />
          <span>Multi-Agent Investigation in Progress ({seconds}s)</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Agents Are Analyzing Your Electricity Bill
        </h3>
        <p className="text-slate-600 text-sm max-w-lg mx-auto">
          Each agent is executing dedicated verification tools to ensure your bill complies with NEPRA guidelines.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-semibold text-slate-600">
          <span>Overall Audit Progress</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-indigo-600 transition-all duration-500 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Stages List */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        {STAGES.map((stage, idx) => {
          const isDone = idx < currentStage;
          const isCurrent = idx === currentStage;

          return (
            <div
              key={stage.title}
              className={`flex items-start gap-4 p-3.5 rounded-2xl transition-all ${
                isCurrent
                  ? 'bg-sky-50/70 border border-sky-200 shadow-sm scale-[1.01]'
                  : isDone
                  ? 'opacity-90'
                  : 'opacity-40'
              }`}
            >
              {/* Icon / Status */}
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                  isDone
                    ? 'bg-emerald-100 text-emerald-600'
                    : isCurrent
                    ? 'bg-sky-600 text-white animate-pulse'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-6 h-6" />
                ) : isCurrent ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  stage.icon
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h4
                      className={`text-sm font-bold ${
                        isCurrent ? 'text-sky-950 font-extrabold' : 'text-slate-800'
                      }`}
                    >
                      {stage.title}
                    </h4>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      {stage.agent}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-400">
                    {isDone ? 'Completed' : isCurrent ? 'Active' : 'Queued'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {stage.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
