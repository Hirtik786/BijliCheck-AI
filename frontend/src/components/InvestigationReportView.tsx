import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  HelpCircle, 
  Calculator, 
  FileText, 
  TrendingUp, 
  ArrowLeft, 
  Download, 
  ShieldCheck, 
  ExternalLink
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';
import type { InvestigationReport, FindingCategory } from '../types';

interface InvestigationReportViewProps {
  report: InvestigationReport;
  onBack: () => void;
}

export const InvestigationReportView: React.FC<InvestigationReportViewProps> = ({
  report,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'findings' | 'calculations' | 'tariff' | 'consumption' | 'actions'>('findings');

  const getVerdictStyle = (category: FindingCategory) => {
    switch (category) {
      case 'Verified Calculation Error':
        return {
          bg: 'bg-rose-50',
          border: 'border-rose-300',
          badge: 'bg-rose-600 text-white',
          text: 'text-rose-900',
          icon: <XCircle className="w-8 h-8 text-rose-600 flex-shrink-0" />,
        };
      case 'Potential Anomaly':
        return {
          bg: 'bg-amber-50',
          border: 'border-amber-300',
          badge: 'bg-amber-600 text-white',
          text: 'text-amber-900',
          icon: <AlertTriangle className="w-8 h-8 text-amber-600 flex-shrink-0" />,
        };
      case 'Insufficient Information':
        return {
          bg: 'bg-sky-50',
          border: 'border-sky-300',
          badge: 'bg-sky-600 text-white',
          text: 'text-sky-900',
          icon: <HelpCircle className="w-8 h-8 text-sky-600 flex-shrink-0" />,
        };
      case 'No Significant Issue Detected':
      default:
        return {
          bg: 'bg-emerald-50',
          border: 'border-emerald-300',
          badge: 'bg-emerald-600 text-white',
          text: 'text-emerald-900',
          icon: <CheckCircle2 className="w-8 h-8 text-emerald-600 flex-shrink-0" />,
        };
    }
  };

  const verdictStyle = getVerdictStyle(report.overall_category);

  // Prepare chart data for consumption profile
  const chartData = [
    ...(report.consumption_analysis.historical_average_units
      ? [{ month: '6-Mo Avg', units: Math.round(report.consumption_analysis.historical_average_units) }]
      : []),
    ...(report.consumption_analysis.previous_month_units
      ? [{ month: 'Previous', units: report.consumption_analysis.previous_month_units }]
      : []),
    ...(report.consumption_analysis.current_units
      ? [{ month: 'Current', units: report.consumption_analysis.current_units }]
      : []),
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Navigation & Print */}
      <div className="flex items-center justify-between no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Investigate Another Bill</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 hidden sm:inline">
            Report ID: <span className="font-mono font-bold text-slate-700">{report.report_id}</span>
          </span>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-700 transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Download / Print Audit</span>
          </button>
        </div>
      </div>

      {/* Main Verdict Banner */}
      <div className={`p-6 sm:p-8 rounded-3xl border-2 ${verdictStyle.bg} ${verdictStyle.border} shadow-sm space-y-4`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {verdictStyle.icon}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${verdictStyle.badge}`}>
                  {report.overall_category}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  Confidence: {Math.round(report.overall_confidence * 100)}%
                </span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Investigation Findings for {report.provider} Bill
              </h2>
            </div>
          </div>

          {report.total_potential_overcharge_pkr > 0 && (
            <div className="bg-white/90 backdrop-blur-sm p-4 rounded-2xl border border-rose-200 text-right">
              <span className="text-xs font-bold uppercase text-rose-600">Potential Overcharge Detected</span>
              <div className="text-2xl font-black text-rose-700">
                PKR {report.total_potential_overcharge_pkr.toLocaleString()}
              </div>
            </div>
          )}
        </div>

        <p className="text-sm text-slate-700 leading-relaxed pt-2 border-t border-slate-200/60 font-medium">
          {report.executive_summary}
        </p>

        {/* Consumer Header Meta */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200/60 text-xs">
          <div>
            <span className="text-slate-500 block">Consumer Account:</span>
            <span className="font-mono font-bold text-slate-900">{report.consumer_number}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Billing Period:</span>
            <span className="font-bold text-slate-900">{report.billing_month}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Tariff Classification:</span>
            <span className="font-bold text-slate-900">{report.tariff_assessment.tariff_category}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Units Billed:</span>
            <span className="font-bold text-slate-900">{report.calculation_audit.billed_units} kWh</span>
          </div>
        </div>
      </div>

      {/* Tab Controls */}
      <div className="flex border-b border-slate-200 space-x-2 sm:space-x-4 overflow-x-auto no-print">
        <button
          onClick={() => setActiveTab('findings')}
          className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'findings'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>All Findings ({report.findings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('calculations')}
          className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'calculations'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Calculation Audit</span>
        </button>

        <button
          onClick={() => setActiveTab('tariff')}
          className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'tariff'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Tariff & Slabs</span>
        </button>

        <button
          onClick={() => setActiveTab('consumption')}
          className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'consumption'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Consumption Analysis</span>
        </button>

        <button
          onClick={() => setActiveTab('actions')}
          className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'actions'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Recommended Next Steps</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* Tab 1: Findings */}
        {activeTab === 'findings' && (
          <div className="space-y-4">
            {report.findings.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-slate-700 font-semibold">No discrepancies or anomalies detected.</p>
              </div>
            ) : (
              report.findings.map((f) => (
                <div
                  key={f.id}
                  className={`p-5 rounded-2xl bg-white border transition-all ${
                    f.category === 'Verified Calculation Error'
                      ? 'border-rose-300 shadow-sm shadow-rose-100'
                      : f.category === 'Potential Anomaly'
                      ? 'border-amber-300 shadow-sm shadow-amber-100'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-md ${
                          f.category === 'Verified Calculation Error'
                            ? 'bg-rose-100 text-rose-800'
                            : f.category === 'Potential Anomaly'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {f.category}
                      </span>
                      <span className="text-xs text-slate-400 font-mono font-medium">{f.id}</span>
                      <span className="text-xs font-semibold text-slate-600">&bull; {f.agent_source}</span>
                    </div>

                    {f.discrepancy_amount && (
                      <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200 self-start sm:self-auto">
                        Amount: PKR {f.discrepancy_amount.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mb-1">{f.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">{f.description}</p>

                  {f.supporting_evidence.length > 0 && (
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                        Supporting Evidence:
                      </span>
                      {f.supporting_evidence.map((ev, i) => (
                        <div key={i} className="text-xs font-mono text-slate-700 flex items-start gap-1.5">
                          <span className="text-sky-600">&bull;</span>
                          <span>{ev}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Calculations Audit */}
        {activeTab === 'calculations' && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">Billed Units</span>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {report.calculation_audit.billed_units} <span className="text-xs font-normal text-slate-500">kWh</span>
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Calculated from readings: <span className="font-mono font-bold">{report.calculation_audit.calculated_units}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">Variable Energy Charges</span>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  PKR {report.calculation_audit.billed_variable_charges.toLocaleString()}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Expected slab total: <span className="font-mono font-bold">PKR {report.calculation_audit.expected_variable_charges.toLocaleString()}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">Net Payable Within Due Date</span>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  PKR {report.calculation_audit.billed_total_payable.toLocaleString()}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Expected component sum: <span className="font-mono font-bold">PKR {report.calculation_audit.expected_total_payable.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Slab Breakdown Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                <h3 className="text-sm font-bold text-slate-800">
                  Itemized Progressive Slab Calculation (NEPRA Tariff Schedule)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-600 uppercase font-semibold">
                    <tr>
                      <th className="px-6 py-3">Slab Range</th>
                      <th className="px-6 py-3">Units in Slab</th>
                      <th className="px-6 py-3">Approved Rate (PKR/kWh)</th>
                      <th className="px-6 py-3 text-right">Slab Subtotal (PKR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {report.calculation_audit.slab_breakdown.map((s, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="px-6 py-3 font-semibold text-slate-800">{s.slab_range}</td>
                        <td className="px-6 py-3 text-slate-600">{s.units} kWh</td>
                        <td className="px-6 py-3 font-mono text-slate-600">PKR {s.rate_per_unit.toFixed(2)}</td>
                        <td className="px-6 py-3 text-right font-mono font-bold text-slate-900">
                          PKR {s.cost.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
                    <tr>
                      <td colSpan={3} className="px-6 py-3 text-right">Calculated Base Energy Total:</td>
                      <td className="px-6 py-3 text-right font-mono">
                        PKR {report.calculation_audit.expected_variable_charges.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Tariff & Slabs */}
        {activeTab === 'tariff' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Protected Consumer Status Audit</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Under NEPRA Uniform Tariff SROs, residential consumers who maintain continuous monthly consumption 
                of &le; 200 units for 6 consecutive months are entitled to subsidized "Protected" rates.
              </p>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Current Status on Bill:</span>
                  <span className="font-bold text-slate-900">
                    {report.tariff_assessment.current_status_protected ? 'Protected' : 'Unprotected'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">NEPRA 6-Month History Eligibility:</span>
                  <span className="font-bold text-slate-900">
                    {report.tariff_assessment.is_protected_eligible ? 'Eligible for Protected Subsidies' : 'Ineligible (Unprotected)'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-950 space-y-1">
                <span className="font-bold block">Tariff Schedule Reference:</span>
                <p>{report.tariff_assessment.reference_schedule}</p>
                <p className="font-mono pt-1 text-slate-700">{report.tariff_assessment.applicable_base_rate_summary}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Consumption */}
        {activeTab === 'consumption' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Historical Consumption Profile</h3>
              <p className="text-xs text-slate-600">{report.consumption_analysis.explanation}</p>

              <div className="grid sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs text-slate-500">Current Month</span>
                  <div className="text-xl font-bold text-slate-900">
                    {report.consumption_analysis.current_units} kWh
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs text-slate-500">Previous Month</span>
                  <div className="text-xl font-bold text-slate-900">
                    {report.consumption_analysis.previous_month_units || 'N/A'} kWh
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs text-slate-500">Month-over-Month Change</span>
                  <div className={`text-xl font-bold ${
                    (report.consumption_analysis.mom_percentage_change || 0) > 30 ? 'text-rose-600' : 'text-slate-900'
                  }`}>
                    {report.consumption_analysis.mom_percentage_change !== null && report.consumption_analysis.mom_percentage_change !== undefined
                      ? `${report.consumption_analysis.mom_percentage_change > 0 ? '+' : ''}${report.consumption_analysis.mom_percentage_change}%`
                      : 'N/A'}
                  </div>
                </div>
              </div>

              {chartData.length > 0 && (
                <div className="pt-4 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} unit=" kWh" />
                      <Tooltip formatter={(value: any) => [`${value} kWh`, 'Units Consumed']} />
                      <Bar dataKey="units" fill="#0284c7" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 5: Actions */}
        {activeTab === 'actions' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-sky-600" />
                <h3 className="text-base font-bold text-slate-900">Recommended Consumer Action Plan</h3>
              </div>

              <div className="space-y-3">
                {report.recommended_next_steps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="w-6 h-6 rounded-full bg-sky-100 text-sky-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>

              {/* NEPRA Complaint Box */}
              <div className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                    <span>NEPRA Dispute & Consumer Service Manual (CSM) Procedure</span>
                  </h4>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-200/60 px-2 py-0.5 rounded">
                    Official Regulatory Channel
                  </span>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  Under Regulation 13 of the NEPRA Consumer Service Manual, if your DISCO ({report.provider}) does not 
                  resolve a billing arithmetic error within 5 working days, consumers have the legal right to escalate to the 
                  NEPRA Consumer Affairs Division.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                  <a
                    href="https://nepra.org.pk/complaints.php"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors"
                  >
                    <span>Lodge NEPRA Online Complaint</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <span className="text-emerald-800 font-medium">Toll-free: 051-2013200</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Regulatory Disclaimer */}
      <div className="p-4 rounded-xl bg-slate-100 text-slate-500 text-xs leading-relaxed border border-slate-200">
        <span className="font-bold text-slate-700">Disclaimer: </span>
        {report.limitations_and_disclaimer}
      </div>
    </div>
  );
};
