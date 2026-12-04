import React, { useState } from 'react';
import { History, Search, ArrowRight } from 'lucide-react';
import type { BillHistoryItem, FindingCategory } from '../types';

interface BillHistoryProps {
  history: BillHistoryItem[];
  onSelectReport: (reportId: string) => void;
  onNewAudit: () => void;
}

export const BillHistory: React.FC<BillHistoryProps> = ({
  history,
  onSelectReport,
  onNewAudit,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const filtered = history.filter((item) => {
    const matchesSearch =
      item.consumer_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.billing_month.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      selectedFilter === 'all' || item.overall_category === selectedFilter;

    return matchesSearch && matchesFilter;
  });

  const getVerdictBadge = (category: FindingCategory | string) => {
    switch (category) {
      case 'Confirmed Calculation Error':
      case 'Verified Calculation Error':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-700">Confirmed Error</span>;
      case 'Possible Discrepancy':
      case 'Potential Anomaly':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">Possible Discrepancy</span>;
      case 'Needs Tariff Verification':
      case 'Insufficient Information':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">Needs Tariff Check</span>;
      case 'Verified – No Calculation Error':
      case 'No Significant Issue Detected':
      default:
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Verified</span>;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Audit History</h2>
          <p className="text-xs text-slate-500">View and retrieve past electricity bill investigation reports.</p>
        </div>

        <button
          onClick={onNewAudit}
          className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs transition-colors self-start sm:self-auto"
        >
          + Investigate New Bill
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by consumer account, provider, or month..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:border-sky-500"
          />
        </div>

        <select
          value={selectedFilter}
          onChange={(e) => setSelectedFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-700 focus:outline-none focus:border-sky-500 bg-white"
        >
          <option value="all">All Verdicts</option>
          <option value="Verified – No Calculation Error">Verified – No Calculation Error</option>
          <option value="Possible Discrepancy">Possible Discrepancy</option>
          <option value="Confirmed Calculation Error">Confirmed Calculation Error</option>
          <option value="Needs Tariff Verification">Needs Tariff Verification</option>
        </select>
      </div>

      {/* History List */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <History className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold">No audit records found.</p>
            <p className="text-xs">Upload a bill to generate your first investigation report.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => (
              <div
                key={item.report_id}
                onClick={() => onSelectReport(item.report_id)}
                className="p-4 sm:p-5 hover:bg-slate-50 transition-colors flex items-center justify-between cursor-pointer group"
              >
                <div className="space-y-1 min-w-0 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">{item.consumer_number}</span>
                    <span className="text-xs text-slate-400">&bull;</span>
                    <span className="text-xs text-slate-600 font-semibold">{item.provider}</span>
                    <span className="text-xs text-slate-400">&bull;</span>
                    <span className="text-xs text-slate-500">{item.billing_month}</span>
                    {getVerdictBadge(item.overall_category)}
                  </div>
                  <p className="text-xs text-slate-600 truncate max-w-xl">{item.executive_summary}</p>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  {item.total_potential_overcharge_pkr > 0 && (
                    <span className="text-xs font-bold text-rose-600 hidden sm:inline">
                      PKR {item.total_potential_overcharge_pkr.toLocaleString()}
                    </span>
                  )}
                  <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-sky-100 group-hover:text-sky-600 flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
