import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  AlertCircle, 
  CheckCircle2, 
  FileUp, 
  Sparkles, 
  X
} from 'lucide-react';
import type { SampleBillMeta } from '../types';

interface BillUploadProps {
  onFileSubmit: (currentFile: File, previousFile?: File) => void;
  onSampleSelect: (sampleId: string) => void;
  samples: SampleBillMeta[];
  isLoading: boolean;
}

export const BillUpload: React.FC<BillUploadProps> = ({
  onFileSubmit,
  onSampleSelect,
  samples,
  isLoading,
}) => {
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [previousFile, setPreviousFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevFileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = (file: File, isPrevious: boolean = false) => {
    setError(null);
    const validExtensions = ['pdf', 'png', 'jpg', 'jpeg'];
    const ext = file.name.split('.').pop()?.toLowerCase();

    if (!ext || !validExtensions.includes(ext)) {
      setError(`Unsupported file format (.${ext}). Please upload a PDF, PNG, or JPG document.`);
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError('File size exceeds 15 MB limit.');
      return;
    }

    if (isPrevious) {
      setPreviousFile(file);
    } else {
      setCurrentFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0], false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentFile) {
      setError('Please upload your electricity bill to start the investigation.');
      return;
    }
    onFileSubmit(currentFile, previousFile || undefined);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Investigate Electricity Bill
        </h2>
        <p className="text-slate-600 text-sm max-w-xl mx-auto">
          Upload your K-Electric, LESCO, or IESCO bill (PDF or photo). Our AI agents will examine 
          meter readings, verify slab calculations, and identify anomalies.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
          <div className="flex-1">{error}</div>
          <button onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Upload Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Primary Bill Drop Zone */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-sky-500 bg-sky-50/50 scale-[1.01]'
              : currentFile
              ? 'border-emerald-400 bg-emerald-50/30'
              : 'border-slate-300 hover:border-sky-400 bg-white hover:bg-slate-50/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                validateAndSetFile(e.target.files[0], false);
              }
            }}
          />

          <div className="max-w-md mx-auto space-y-4">
            <div
              className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center transition-colors ${
                currentFile
                  ? 'bg-emerald-100 text-emerald-600'
                  : 'bg-sky-100 text-sky-600'
              }`}
            >
              {currentFile ? (
                <CheckCircle2 className="w-8 h-8" />
              ) : (
                <UploadCloud className="w-8 h-8" />
              )}
            </div>

            <div>
              {currentFile ? (
                <div className="space-y-1">
                  <p className="text-base font-bold text-slate-900">{currentFile.name}</p>
                  <p className="text-xs text-slate-500">
                    {(currentFile.size / (1024 * 1024)).toFixed(2)} MB &bull; Ready for AI extraction
                  </p>
                  <span className="inline-block mt-2 text-xs font-semibold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                    Bill Attached
                  </span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <p className="text-base font-bold text-slate-800">
                    Drag and drop your electricity bill here, or{' '}
                    <span className="text-sky-600 hover:underline">browse</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    Supports high-resolution PDF, PNG, JPG, or JPEG (Max 15 MB)
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Optional Previous Month Bill Option */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 flex-shrink-0">
              <FileUp className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-800">Attach Previous Month Bill</span>
                <span className="text-[10px] font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                  Optional
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Enables the Consumption Analysis Agent to run pairwise month-over-month comparisons.
              </p>
            </div>
          </div>

          <div>
            <input
              ref={prevFileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  validateAndSetFile(e.target.files[0], true);
                }
              }}
            />
            {previousFile ? (
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700">
                <span className="truncate max-w-[150px] font-medium">{previousFile.name}</span>
                <button
                  type="button"
                  onClick={() => setPreviousFile(null)}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => prevFileInputRef.current?.click()}
                className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-700 transition-colors"
              >
                + Add Previous Bill
              </button>
            )}
          </div>
        </div>

        {/* Animated Energy Lines connecting dropzone to investigation action */}
        {currentFile && (
          <div className="relative py-1 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-sky-300" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-sky-50 px-3 py-1 rounded-full text-[11px] font-mono font-bold text-sky-700 border border-sky-300 flex items-center gap-1.5 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                ⚡ High-Voltage Document Buffer Ready &bull; Energy Line Active
              </span>
            </div>
          </div>
        )}

        {/* Start Investigation Button */}
        <button
          type="submit"
          disabled={!currentFile || isLoading}
          className={`w-full py-4 rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer relative overflow-hidden group ${
            !currentFile || isLoading
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-sky-600 via-sky-700 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white shadow-sky-600/25 transform hover:-translate-y-0.5'
          }`}
        >
          {currentFile && !isLoading && (
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
          )}
          <Sparkles className={`w-5 h-5 ${currentFile ? 'text-amber-300 animate-spin' : 'text-slate-400'}`} style={{ animationDuration: '4s' }} />
          <span>{isLoading ? 'Extracting and Orchestrating Agents...' : 'Run Full AI Investigation'}</span>
        </button>
      </form>

      {/* Quick Test Demo Options */}
      <div className="pt-6 border-t border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Don't have a bill right now?</h4>
            <p className="text-xs text-slate-500">Click any realistic pre-loaded case to test the complete agent pipeline:</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          {samples.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSampleSelect(s.id)}
              className="p-3.5 rounded-xl text-left bg-white border border-slate-200 hover:border-sky-500 hover:bg-sky-50/30 transition-all group"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-slate-500">{s.provider}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    s.id === 'sample-calc-error'
                      ? 'bg-rose-100 text-rose-700'
                      : s.id === 'sample-slab-jump'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {s.expected_verdict}
                </span>
              </div>
              <div className="text-xs font-bold text-slate-800 group-hover:text-sky-600 mb-1">
                {s.title}
              </div>
              <div className="text-[11px] text-slate-500">
                {s.units} kWh &bull; PKR {s.amount_pkr.toLocaleString()}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
