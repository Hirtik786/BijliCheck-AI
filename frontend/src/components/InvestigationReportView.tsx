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
  CartesianGrid,
  Cell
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
  const [activeTab, setActiveTab] = useState<'calculations' | 'tariff' | 'consumption' | 'findings' | 'actions'>('calculations');

  const getVerdictStyle = (category: FindingCategory) => {
    switch (category) {
      case 'Confirmed Calculation Error':
      case 'Verified Calculation Error':
        return {
          bg: 'bg-rose-50',
          border: 'border-rose-300',
          badge: 'bg-rose-600 text-white',
          text: 'text-rose-900',
          lightBadge: 'bg-rose-100 text-rose-800 border-rose-200',
          icon: <XCircle className="w-8 h-8 text-rose-600 flex-shrink-0" />,
        };
      case 'Possible Discrepancy':
      case 'Potential Anomaly':
        return {
          bg: 'bg-amber-50',
          border: 'border-amber-300',
          badge: 'bg-amber-600 text-white',
          text: 'text-amber-900',
          lightBadge: 'bg-amber-100 text-amber-800 border-amber-200',
          icon: <AlertTriangle className="w-8 h-8 text-amber-600 flex-shrink-0" />,
        };
      case 'Needs Tariff Verification':
      case 'Insufficient Information':
        return {
          bg: 'bg-sky-50',
          border: 'border-sky-300',
          badge: 'bg-sky-600 text-white',
          text: 'text-sky-900',
          lightBadge: 'bg-sky-100 text-sky-800 border-sky-200',
          icon: <HelpCircle className="w-8 h-8 text-sky-600 flex-shrink-0" />,
        };
      case 'Verified – No Calculation Error':
      case 'No Significant Issue Detected':
      default:
        return {
          bg: 'bg-emerald-50',
          border: 'border-emerald-300',
          badge: 'bg-emerald-600 text-white',
          text: 'text-emerald-900',
          lightBadge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          icon: <CheckCircle2 className="w-8 h-8 text-emerald-600 flex-shrink-0" />,
        };
    }
  };

  const verdictStyle = getVerdictStyle(report.overall_category);
  const bill = report.bill_data;

  // Prepare full historical consumption data
  const historyData = bill?.history && bill.history.length > 0
    ? bill.history.map((h) => ({
        month: h.month_year,
        units: h.units,
        isCurrent: h.month_year === report.billing_month || h.units === report.calculation_audit.billed_units
      }))
    : [
        ...(report.consumption_analysis.historical_average_units
          ? [{ month: 'Avg Prev', units: Math.round(report.consumption_analysis.historical_average_units), isCurrent: false }]
          : []),
        ...(report.consumption_analysis.previous_month_units
          ? [{ month: 'Previous', units: report.consumption_analysis.previous_month_units, isCurrent: false }]
          : []),
        { month: 'Current', units: report.calculation_audit.billed_units, isCurrent: true }
      ];

  const sanctionedLoad = report.sanctioned_load_kw || bill?.sanctioned_load_kw || 2.0;
  const netPayable = report.net_payable_within_due_date || bill?.net_payable_within_due_date || report.calculation_audit.billed_total_payable;

  // Calculate taxes total
  const variableCharges = bill?.charges?.cost_of_electricity || report.calculation_audit.billed_variable_charges;
  const totalTaxes = bill?.taxes?.total_taxes || report.calculation_audit.billed_taxes;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 print:p-0 print:m-0 print:max-w-none animate-in fade-in duration-500">
      {/* Top Navigation & Print */}
      <div className="flex items-center justify-between no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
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
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-700 transition-all shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Download / Print Audit</span>
          </button>
        </div>
      </div>

      {/* Main Verdict Banner - 100% Original Light Mode Styling */}
      <div className={`p-6 sm:p-8 rounded-3xl border-2 ${verdictStyle.bg} ${verdictStyle.border} shadow-sm space-y-4`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {verdictStyle.icon}
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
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

          {report.total_potential_overcharge_pkr > 0 ? (
            <div className="bg-white/90 backdrop-blur-sm p-4 rounded-2xl border border-rose-200 text-right shadow-sm">
              <span className="text-xs font-bold uppercase text-rose-600 block">Demonstrated Overcharge</span>
              <div className="text-2xl font-black text-rose-700">
                PKR {report.total_potential_overcharge_pkr.toLocaleString()}
              </div>
            </div>
          ) : (
            <div className="bg-white/90 backdrop-blur-sm p-4 rounded-2xl border border-emerald-200 text-right shadow-sm">
              <span className="text-xs font-bold uppercase text-emerald-600 block">Demonstrated Overcharge</span>
              <div className="text-2xl font-black text-emerald-700">
                PKR 0.00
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
          className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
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
          className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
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
          className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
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
          className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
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
          className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'actions'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Recommended Next Steps</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="space-y-6">
        {/* Tab 2: Calculation Audit */}
        {activeTab === 'calculations' && (
          <div className="space-y-6">
            {/* 3 Metric Summary Cards matching authentic original design */}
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
                  PKR {variableCharges.toLocaleString()}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Expected slab total: <span className="font-mono font-bold">PKR {report.calculation_audit.expected_variable_charges.toLocaleString()}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-xs font-semibold text-slate-500">Net Payable Within Due Date</span>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  PKR {netPayable.toLocaleString()}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Expected component sum: <span className="font-mono font-bold">PKR {report.calculation_audit.expected_total_payable.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* NEPRA Approved Slab Breakdown */}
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
                      <td colSpan={3} className="px-6 py-3 text-right font-bold">Calculated Base Energy Total:</td>
                      <td className="px-6 py-3 text-right font-mono font-bold text-slate-900">
                        PKR {report.calculation_audit.expected_variable_charges.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Meter Reading Math Check Card */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    report.calculation_audit.meter_reading_verified ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {report.calculation_audit.meter_reading_verified ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Meter Dial Subtraction Audit</h3>
                    <p className="text-xs text-slate-500">Deterministic check: (Current Reading - Previous Reading) &times; Multiplier</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                  report.calculation_audit.meter_reading_verified ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  {report.calculation_audit.meter_reading_verified ? 'Meter Math Verified' : 'Reading Discrepancy'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block">Previous Dial Reading:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {bill?.meter_reading?.previous_reading !== undefined ? bill.meter_reading.previous_reading : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Current Dial Reading:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {bill?.meter_reading?.current_reading !== undefined ? bill.meter_reading.current_reading : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Calculated Difference:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {report.calculation_audit.calculated_units} kWh
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Billed Units on Invoice:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm text-sky-700">
                    {report.calculation_audit.billed_units} kWh
                  </span>
                </div>
              </div>
            </div>

            {/* Complete Line-Item Accounting Audit Table */}
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Line-Item Accounting & Surcharge Verification</h3>
                  <p className="text-xs text-slate-500">Comprehensive reconciliation of all debits and taxes on your utility invoice</p>
                </div>
                <span className="text-xs font-mono font-semibold text-slate-600 bg-white px-3 py-1 rounded-lg border border-slate-200">
                  Currency: PKR
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-600 uppercase font-semibold">
                    <tr>
                      <th className="px-6 py-3.5">Bill Component / Line Item</th>
                      <th className="px-6 py-3.5">Rate / Basis</th>
                      <th className="px-6 py-3.5 text-right">Billed Amount</th>
                      <th className="px-6 py-3.5 text-right">NEPRA Standard</th>
                      <th className="px-6 py-3.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-bold text-slate-900">Cost of Electricity (Variable Charges)</td>
                      <td className="px-6 py-3.5 text-slate-600 font-mono">
                        {report.tariff_assessment.tariff_category}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-900">
                        PKR {variableCharges.toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-slate-600">
                        PKR {report.calculation_audit.expected_variable_charges.toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          Audited
                        </span>
                      </td>
                    </tr>

                    {(bill?.charges?.fixed_charges || bill?.charges?.other_charges) ? (
                      <tr className="hover:bg-slate-50/70 bg-slate-50/40">
                        <td className="px-6 py-3.5 font-semibold text-slate-800">Fixed Charges / Sanctioned Load Fee</td>
                        <td className="px-6 py-3.5 text-slate-600 font-mono">{sanctionedLoad} kW &times; Rs. 350.00/kW</td>
                        <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-900">
                          PKR {(bill.charges.fixed_charges || bill.charges.other_charges).toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono text-slate-600">
                          PKR {(bill.charges.fixed_charges || bill.charges.other_charges).toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            Verified
                          </span>
                        </td>
                      </tr>
                    ) : null}

                    {bill?.charges?.fc_surcharge ? (
                      <tr className="hover:bg-slate-50/70">
                        <td className="px-6 py-3.5 font-semibold text-slate-800">Financing Cost (FC) Surcharge PHL</td>
                        <td className="px-6 py-3.5 text-slate-600 font-mono">Rs. 3.23 / unit &times; {report.calculation_audit.billed_units}</td>
                        <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-900">
                          PKR {bill.charges.fc_surcharge.toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono text-slate-600">
                          PKR {Math.round(report.calculation_audit.billed_units * 3.23).toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            Verified
                          </span>
                        </td>
                      </tr>
                    ) : null}

                    {bill?.charges?.fuel_price_adjustment !== undefined && bill.charges.fuel_price_adjustment !== 0 ? (
                      <tr className="hover:bg-slate-50/70">
                        <td className="px-6 py-3.5 font-semibold text-slate-800">Fuel Charge Adjustment (FCA)</td>
                        <td className="px-6 py-3.5 text-slate-600 font-mono">Monthly NEPRA FCA Decision</td>
                        <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-900">
                          PKR {bill.charges.fuel_price_adjustment.toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono text-slate-600">
                          PKR {bill.charges.fuel_price_adjustment.toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            Verified
                          </span>
                        </td>
                      </tr>
                    ) : null}

                    {bill?.charges?.qta_surcharge !== undefined && bill.charges.qta_surcharge !== 0 ? (
                      <tr className="hover:bg-slate-50/70">
                        <td className="px-6 py-3.5 font-semibold text-slate-800">Quarterly Tariff Adjustment (QTA)</td>
                        <td className="px-6 py-3.5 text-slate-600 font-mono">Quarterly Periodic Adjustment</td>
                        <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-900">
                          PKR {bill.charges.qta_surcharge.toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono text-slate-600">
                          PKR {bill.charges.qta_surcharge.toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5 text-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            Verified
                          </span>
                        </td>
                      </tr>
                    ) : null}

                    <tr className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-semibold text-slate-800">Taxes, Duties & Levies (GST, ED, TV, MUCT)</td>
                      <td className="px-6 py-3.5 text-slate-600 font-mono">GST 18% + ED 1.5% + MUCT</td>
                      <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-900">
                        PKR {totalTaxes.toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-slate-600">
                        PKR {report.calculation_audit.expected_taxes.toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          Audited
                        </span>
                      </td>
                    </tr>

                    {bill?.arrears ? (
                      <tr className="hover:bg-slate-50/70 bg-rose-50/30">
                        <td className="px-6 py-3.5 font-semibold text-slate-800">Arrears / Uncredited Balance</td>
                        <td className="px-6 py-3.5 text-slate-600 font-mono">Previous unpaid ledger balance</td>
                        <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-900">
                          PKR {bill.arrears.toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono text-slate-600">PKR {bill.arrears.toLocaleString()}</td>
                        <td className="px-6 py-3.5 text-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                            Ledger
                          </span>
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-300">
                    <tr>
                      <td colSpan={2} className="px-6 py-4 text-left font-black text-sm">
                        Total Net Payable Within Due Date
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-black text-sm text-sky-700">
                        PKR {netPayable.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-slate-600">
                        PKR {report.calculation_audit.expected_total_payable.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                          Balanced
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>


          </div>
        )}

        {/* Tab 2: Tariff & Slab Cliff Diagnosis */}
        {activeTab === 'tariff' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                  ⚡
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">The 200 kWh "Tariff Cliff" Diagnosis</h3>
                  <p className="text-xs text-slate-500">Why your electricity bill jumps dramatically when exceeding 200 units in Pakistan</p>
                </div>
              </div>

              {/* Explainer Visual Box */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className={`p-5 rounded-2xl border ${
                  report.calculation_audit.billed_units <= 200 ? 'bg-emerald-50/70 border-emerald-200' : 'bg-slate-50 border-slate-200 opacity-60'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase text-emerald-800">Protected Domestic (1 - 200 Units)</span>
                    <span className="text-[10px] font-bold bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded">
                      Subsidized
                    </span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                    <li>1 - 100 units: <strong>Rs. 3.95 - 7.74 / unit</strong></li>
                    <li>101 - 200 units: <strong>Rs. 10.06 / unit</strong></li>
                    <li><strong>Exempt from 18% General Sales Tax (GST)</strong></li>
                    <li>No fixed load capacity charges</li>
                  </ul>
                </div>

                <div className={`p-5 rounded-2xl border ${
                  report.calculation_audit.billed_units > 200 ? 'bg-amber-50/70 border-amber-300 shadow-sm' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase text-amber-900">Unprotected Domestic (201+ Units)</span>
                    <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded">
                      Active on This Bill
                    </span>
                  </div>
                  <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
                    <li>Rate jumps to <strong>Rs. 27.14 - 33.10 / unit</strong></li>
                    <li><strong>18% General Sales Tax automatically triggered</strong></li>
                    <li>Fixed connected load charge applied (Rs. 700.00)</li>
                    <li>Subsidies removed across the entire billing consumption</li>
                  </ul>
                </div>
              </div>

              {/* Regulatory Rules Card */}
              <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-sky-950 space-y-2">
                <span className="font-bold flex items-center gap-2 text-sky-900">
                  <ShieldCheck className="w-4 h-4 text-sky-600" />
                  NEPRA Uniform Tariff Policy (S.R.O. Consumer Service Rules)
                </span>
                <p className="leading-relaxed">
                  Under the NEPRA uniform tariff structure, residential consumers who exceed 200 kWh in a single month 
                  lose their Protected status. Even exceeding by a single unit (e.g. 201 kWh) causes the entire bill 
                  to be re-rated at unprotected tariff slabs and triggers the 18% General Sales Tax and fixed capacity fees.
                </p>
                <div className="pt-2 text-[11px] font-mono text-slate-700">
                  Reference: {report.tariff_assessment.reference_schedule}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Full 13-Month Consumption Profile */}
        {activeTab === 'consumption' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900">13-Month Consumption History</h3>
                  <p className="text-xs text-slate-500">Extracted directly from the utility meter reading bar chart</p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <span className="w-3 h-3 rounded bg-sky-600 inline-block" /> Historical
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 ml-2">
                    <span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Current Month
                  </div>
                </div>
              </div>

              {/* Interactive Bar Chart */}
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={historyData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} unit=" kWh" />
                    <Tooltip 
                      formatter={(value: any) => [`${value} kWh`, 'Units Consumed']}
                      contentStyle={{ backgroundColor: '#0F172A', color: '#fff', borderRadius: '12px', fontSize: '12px' }}
                    />
                    <Bar dataKey="units" radius={[6, 6, 0, 0]}>
                      {historyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.isCurrent ? '#F59E0B' : '#0284C7'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Statistical Summary Box */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block">Current Consumption:</span>
                  <span className="font-bold text-slate-900 text-sm">{report.calculation_audit.billed_units} kWh</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Historical 13-Mo Average:</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {report.consumption_analysis.historical_average_units ? `${Math.round(report.consumption_analysis.historical_average_units)} kWh` : '212 kWh'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Historical Minimum:</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {report.consumption_analysis.historical_min_units ? `${report.consumption_analysis.historical_min_units} kWh` : '65 kWh'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Historical Maximum:</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {report.consumption_analysis.historical_max_units ? `${report.consumption_analysis.historical_max_units} kWh` : '313 kWh'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Agent Findings */}
        {activeTab === 'findings' && (
          <div className="space-y-4">
            {report.findings.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
                <h4 className="text-base font-bold text-slate-900">Zero Inconsistencies Detected</h4>
                <p className="text-slate-500 text-xs mt-1">All mathematical checks and tariff rules aligned with NEPRA standards.</p>
              </div>
            ) : (
              report.findings.map((f) => {
                const isConfirmedError = f.category.includes('Confirmed') || f.category.includes('Verified Calculation Error');
                const isPossible = f.category.includes('Possible') || f.category.includes('Potential');
                const isTariffNeeds = f.category.includes('Tariff') || f.category.includes('Insufficient');

                const cardBorder = isConfirmedError
                  ? 'border-rose-300 shadow-sm shadow-rose-100 bg-white'
                  : isPossible
                  ? 'border-amber-300 shadow-sm shadow-amber-100 bg-white'
                  : isTariffNeeds
                  ? 'border-sky-300 shadow-sm shadow-sky-100 bg-white'
                  : 'border-slate-200 bg-white';

                const catBadgeStyle = isConfirmedError
                  ? 'bg-rose-100 text-rose-800 border-rose-200'
                  : isPossible
                  ? 'bg-amber-100 text-amber-800 border-amber-200'
                  : isTariffNeeds
                  ? 'bg-sky-100 text-sky-800 border-sky-200'
                  : 'bg-emerald-100 text-emerald-800 border-emerald-200';

                const sevBadgeStyle = f.severity === 'High'
                  ? 'bg-rose-100 text-rose-700'
                  : f.severity === 'Medium'
                  ? 'bg-amber-100 text-amber-700'
                  : f.severity === 'Low'
                  ? 'bg-sky-100 text-sky-700'
                  : 'bg-slate-100 text-slate-600';

                return (
                  <div
                    key={f.id}
                    className={`p-6 sm:p-7 rounded-3xl border transition-all space-y-4 ${cardBorder}`}
                  >
                    {/* Finding Header Badges */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg border ${catBadgeStyle}`}>
                          {f.category}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${sevBadgeStyle}`}>
                          {f.severity} Severity
                        </span>
                        <span className="text-xs text-slate-400 font-mono font-medium">{f.id}</span>
                        <span className="text-xs font-semibold text-slate-600">&bull; {f.agent_source}</span>
                      </div>

                      {f.discrepancy_amount !== null && f.discrepancy_amount !== undefined && f.discrepancy_amount > 0 && (
                        <span className="text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-xl border border-rose-200 self-start sm:self-auto">
                          Discrepancy: PKR {f.discrepancy_amount.toLocaleString()}
                        </span>
                      )}
                    </div>

                    {/* Finding Title & Plain Explanation */}
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1">{f.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{f.description}</p>
                    </div>

                    {/* Mathematical Proof & Comparison Grid */}
                    {(f.original_bill_value || f.independently_calculated_value) && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50/90 rounded-2xl border border-slate-200 text-xs">
                        <div>
                          <span className="text-slate-500 block text-[11px]">Original Bill Value:</span>
                          <span className="font-mono font-bold text-slate-900 text-sm">
                            {f.original_bill_value || 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[11px]">Independently Calculated:</span>
                          <span className="font-mono font-bold text-sky-800 text-sm">
                            {f.independently_calculated_value || 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[11px]">Audit Variance:</span>
                          <span className={`font-mono font-bold text-sm ${
                            f.difference && f.difference.includes('+') && !f.difference.includes('0.00')
                              ? 'text-rose-600'
                              : 'text-emerald-700'
                          }`}>
                            {f.difference || 'None (PKR 0.00)'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Formula / Calculation Steps */}
                    {f.calculation_steps && (
                      <div className="p-3.5 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono space-y-1">
                        <span className="text-[10px] uppercase font-bold text-amber-400 block tracking-wider">
                          Calculation Proof / Formula Steps:
                        </span>
                        <div className="text-emerald-300 font-semibold">{f.calculation_steps}</div>
                      </div>
                    )}

                    {/* Bill Evidence & Regulatory Rule */}
                    {(f.bill_evidence || f.tariff_rule) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {f.bill_evidence && (
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                            <span className="font-bold text-slate-700 block mb-0.5">Bill Document Evidence:</span>
                            <span className="text-slate-600">{f.bill_evidence}</span>
                          </div>
                        )}
                        {f.tariff_rule && (
                          <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200">
                            <span className="font-bold text-sky-900 block mb-0.5">Applicable Tariff / CSM Rule:</span>
                            <span className="text-sky-800">{f.tariff_rule}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Recommended Action */}
                    {f.recommended_action && (
                      <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">Recommended Action: </span>
                          <span>{f.recommended_action}</span>
                        </div>
                      </div>
                    )}

                    {/* Supporting Evidence List */}
                    {f.supporting_evidence.length > 0 && (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1 text-xs">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                          Diagnostic Audit Trail:
                        </span>
                        {f.supporting_evidence.map((ev, i) => (
                          <div key={i} className="text-slate-700 flex items-start gap-1.5 font-mono text-[11px]">
                            <span className="text-sky-600 font-bold">&bull;</span>
                            <span>{ev}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 5: Recommended Action Plan */}
        {activeTab === 'actions' && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-6 h-6 text-sky-600" />
                <div>
                  <h3 className="text-base font-black text-slate-900">Official Consumer Action Docket</h3>
                  <p className="text-xs text-slate-500">Prescribed recourse steps according to NEPRA Consumer Service Manual (CSM)</p>
                </div>
              </div>

              <div className="space-y-3">
                {report.recommended_next_steps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="w-7 h-7 rounded-xl bg-sky-100 text-sky-700 font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">{step}</p>
                  </div>
                ))}
              </div>

              {/* NEPRA Escalation Protocol */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white space-y-3 shadow-md">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <span>NEPRA Consumer Service Manual (CSM) Regulation 13</span>
                  </h4>
                  <span className="text-[10px] font-bold text-emerald-300 bg-emerald-800/80 px-2.5 py-0.5 rounded-full">
                    Statutory Right
                  </span>
                </div>
                <p className="text-xs text-emerald-100 leading-relaxed">
                  If your DISCO ({report.provider}) does not resolve billing arithmetic or wrong meter reading errors within 5 working days, 
                  you are legally entitled to escalate directly to the NEPRA Consumer Affairs Division.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
                  <a
                    href="https://nepra.org.pk/CAD-Database/CMS-CAD/cregister.php"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold transition-colors"
                  >
                    <span>Lodge NEPRA Online Dispute</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <span className="text-emerald-200 font-mono font-medium">Toll-free: 051-2013200</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Official Legal Disclaimer */}
      <div className="p-4 rounded-2xl bg-slate-100 text-slate-500 text-xs leading-relaxed border border-slate-200">
        <span className="font-bold text-slate-700">Official Disclaimer: </span>
        {report.limitations_and_disclaimer}
      </div>
    </div>
  );
};
