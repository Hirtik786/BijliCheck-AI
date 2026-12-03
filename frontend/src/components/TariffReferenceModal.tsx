import React from 'react';
import { X, BookOpen, ShieldCheck } from 'lucide-react';

interface TariffReferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TariffReferenceModal: React.FC<TariffReferenceModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                NEPRA & K-Electric Tariff Schedule Reference
              </h3>
              <p className="text-xs text-slate-500">
                Official statutory residential tariffs and surcharges
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Protected Rule Callout */}
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>NEPRA Protected Consumer Rule:</span>
          </div>
          <p>
            A domestic consumer is classified as <strong>"Protected"</strong> only if monthly consumption has remained 
            <strong> &le; 200 units</strong> for all <strong>6 preceding consecutive billing months</strong>. 
            Exceeding 200 units in any single month revokes protected status and shifts the consumer to Unprotected rates.
          </p>
        </div>

        {/* Protected Slabs Table */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            1. Protected Residential Slabs (Subsidized)
          </h4>
          <div className="rounded-xl border border-slate-200 overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-100 text-slate-700 font-semibold">
                <tr>
                  <th className="px-4 py-2.5">Slab</th>
                  <th className="px-4 py-2.5">Range (kWh)</th>
                  <th className="px-4 py-2.5 text-right">Base Tariff (PKR/kWh)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="px-4 py-2 font-medium">Protected 1 - 50</td>
                  <td className="px-4 py-2">1 to 50 units</td>
                  <td className="px-4 py-2 text-right font-mono font-bold text-emerald-700">PKR 3.95</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">Protected 51 - 100</td>
                  <td className="px-4 py-2">51 to 100 units</td>
                  <td className="px-4 py-2 text-right font-mono font-bold text-emerald-700">PKR 7.74</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">Protected 101 - 200</td>
                  <td className="px-4 py-2">101 to 200 units</td>
                  <td className="px-4 py-2 text-right font-mono font-bold text-emerald-700">PKR 10.06</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Unprotected Slabs Table */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            2. Unprotected Residential Slabs
          </h4>
          <div className="rounded-xl border border-slate-200 overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-100 text-slate-700 font-semibold">
                <tr>
                  <th className="px-4 py-2.5">Slab</th>
                  <th className="px-4 py-2.5">Range (kWh)</th>
                  <th className="px-4 py-2.5 text-right">Base Tariff (PKR/kWh)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="px-4 py-2 font-medium">Unprotected 1 - 100</td>
                  <td className="px-4 py-2">1 to 100 units</td>
                  <td className="px-4 py-2 text-right font-mono font-bold">PKR 16.48</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">Unprotected 101 - 200</td>
                  <td className="px-4 py-2">101 to 200 units</td>
                  <td className="px-4 py-2 text-right font-mono font-bold">PKR 22.95</td>
                </tr>
                <tr className="bg-amber-50/50">
                  <td className="px-4 py-2 font-medium">Unprotected 201 - 300</td>
                  <td className="px-4 py-2">201 to 300 units (Tariff Cliff)</td>
                  <td className="px-4 py-2 text-right font-mono font-bold text-amber-800">PKR 27.14</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">Unprotected 301 - 400</td>
                  <td className="px-4 py-2">301 to 400 units</td>
                  <td className="px-4 py-2 text-right font-mono font-bold">PKR 32.03</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">Unprotected 401 - 500</td>
                  <td className="px-4 py-2">401 to 500 units</td>
                  <td className="px-4 py-2 text-right font-mono font-bold">PKR 35.24</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">Unprotected 501 - 600</td>
                  <td className="px-4 py-2">501 to 600 units</td>
                  <td className="px-4 py-2 text-right font-mono font-bold">PKR 36.66</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">Unprotected 601 - 700</td>
                  <td className="px-4 py-2">601 to 700 units</td>
                  <td className="px-4 py-2 text-right font-mono font-bold">PKR 37.80</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-medium">Unprotected 701+</td>
                  <td className="px-4 py-2">Above 700 units</td>
                  <td className="px-4 py-2 text-right font-mono font-bold text-rose-700">PKR 42.72</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Surcharges & Taxes */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            3. Mandatory Surcharges & Taxes
          </h4>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold block text-slate-800">Financing Cost (FC) Surcharge</span>
              <span className="text-slate-600 font-mono">PKR 3.23 / kWh (uniform nationwide)</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold block text-slate-800">Electricity Duty (ED)</span>
              <span className="text-slate-600 font-mono">1.5% of base energy charges</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold block text-slate-800">PTV License Fee</span>
              <span className="text-slate-600 font-mono">PKR 35.00 flat per month</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold block text-slate-800">General Sales Tax (GST)</span>
              <span className="text-slate-600 font-mono">18% (Exempt for protected domestic)</span>
            </div>
          </div>
        </div>

        <div className="pt-2 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            Close Reference
          </button>
        </div>
      </div>
    </div>
  );
};
