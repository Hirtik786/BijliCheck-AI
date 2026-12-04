import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { BillUpload } from './components/BillUpload';
import { InvestigationProgress } from './components/InvestigationProgress';
import { InvestigationReportView } from './components/InvestigationReportView';
import { BillHistory } from './components/BillHistory';
import { TariffReferenceModal } from './components/TariffReferenceModal';
import { InteractiveAIWorkflow } from './components/workflow/InteractiveAIWorkflow';
import { 
  extractBillFile, 
  runInvestigation, 
  getReport, 
  getBillHistory, 
  getSampleBills, 
  loadSampleBill 
} from './services/api';
import type { InvestigationReport, SampleBillMeta, BillHistoryItem, ExtractedBillData } from './types';

export function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'upload' | 'progress' | 'report' | 'history' | 'workflow'>('landing');
  const [isTariffsOpen, setIsTariffsOpen] = useState(false);
  
  const [samples, setSamples] = useState<SampleBillMeta[]>([]);
  const [history, setHistory] = useState<BillHistoryItem[]>([]);
  const [currentReport, setCurrentReport] = useState<InvestigationReport | null>(null);
  
  const [currentStage, setCurrentStage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fetch initial sample bills and history
  useEffect(() => {
    getSampleBills()
      .then(setSamples)
      .catch((err) => console.warn('Could not load sample bills:', err));

    getBillHistory()
      .then(setHistory)
      .catch((err) => console.warn('Could not load bill history:', err));
  }, []);

  // Handle File Upload & Investigation
  const handleFileSubmit = async (currentFile: File, previousFile?: File) => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      setCurrentView('progress');
      setCurrentStage(0);

      // Stage 0: Reading bill
      await new Promise((r) => setTimeout(r, 800));
      setCurrentStage(1);

      // Stage 1: Extracting information
      const extractedCurrent: ExtractedBillData = await extractBillFile(currentFile);
      
      let extractedPrevious: ExtractedBillData | undefined = undefined;
      if (previousFile) {
        extractedPrevious = await extractBillFile(previousFile);
      }

      setCurrentStage(2); // Stage 2: Verifying calculations
      await new Promise((r) => setTimeout(r, 600));

      setCurrentStage(3); // Stage 3: Checking tariff information
      await new Promise((r) => setTimeout(r, 600));

      setCurrentStage(4); // Stage 4: Analyzing consumption
      await new Promise((r) => setTimeout(r, 600));

      setCurrentStage(5); // Stage 5: Preparing report
      const report: InvestigationReport = await runInvestigation(extractedCurrent, extractedPrevious);

      setCurrentReport(report);
      setCurrentView('report');
      // Refresh history list
      getBillHistory().then(setHistory).catch(() => {});
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Investigation failed');
      setCurrentView('upload');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Demo Sample Bill Selection
  const handleSelectSample = async (sampleId: string) => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      setCurrentView('progress');
      setCurrentStage(0);

      // Simulate stages for realistic live feedback
      await new Promise((r) => setTimeout(r, 700));
      setCurrentStage(1);

      const billData: ExtractedBillData = await loadSampleBill(sampleId);

      setCurrentStage(2);
      await new Promise((r) => setTimeout(r, 500));

      setCurrentStage(3);
      await new Promise((r) => setTimeout(r, 500));

      setCurrentStage(4);
      await new Promise((r) => setTimeout(r, 500));

      setCurrentStage(5);
      const report: InvestigationReport = await runInvestigation(billData);

      setCurrentReport(report);
      setCurrentView('report');
      getBillHistory().then(setHistory).catch(() => {});
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Investigation failed');
      setCurrentView('upload');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Selecting a Report from History
  const handleSelectReport = async (reportId: string) => {
    try {
      setIsLoading(true);
      const report = await getReport(reportId);
      setCurrentReport(report);
      setCurrentView('report');
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Could not load selected report.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-sky-200 selection:text-sky-900 font-sans">
      <Navbar
        currentView={currentView}
        onNavigate={(view) => {
          setErrorMessage(null);
          setCurrentView(view);
        }}
        onOpenTariffs={() => setIsTariffsOpen(true)}
      />

      {/* Global Error Banner */}
      {errorMessage && (
        <div className="max-w-4xl mx-auto px-4 mt-4 w-full">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center justify-between shadow-sm">
            <span>{errorMessage}</span>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-rose-600 font-bold ml-4 hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingPage
            onStartUpload={() => setCurrentView('upload')}
            onSelectSample={handleSelectSample}
            samples={samples}
          />
        )}

        {currentView === 'upload' && (
          <div className="py-6">
            <BillUpload
              onFileSubmit={handleFileSubmit}
              onSampleSelect={handleSelectSample}
              samples={samples}
              isLoading={isLoading}
            />
          </div>
        )}

        {currentView === 'progress' && (
          <InvestigationProgress currentStage={currentStage} />
        )}

        {currentView === 'report' && currentReport && (
          <InvestigationReportView
            report={currentReport}
            onBack={() => setCurrentView('upload')}
          />
        )}

        {currentView === 'history' && (
          <BillHistory
            history={history}
            onSelectReport={handleSelectReport}
            onNewAudit={() => setCurrentView('upload')}
          />
        )}

        {currentView === 'workflow' && (
          <div className="py-8">
            <InteractiveAIWorkflow />
          </div>
        )}
      </main>

      {/* Clean Light Professional Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 no-print mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">BijliCheck</span>
            <span>&bull;</span>
            <span>DevFest Pakistan 2026 Buildathon</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Theme: <strong className="font-semibold text-slate-700">Agents of Change</strong></span>
            <span>&bull;</span>
            <span>Powered by Google Cloud & Gemini</span>
          </div>
        </div>
      </footer>

      {/* Tariff Reference Modal */}
      <TariffReferenceModal
        isOpen={isTariffsOpen}
        onClose={() => setIsTariffsOpen(false)}
      />
    </div>
  );
}

export default App;
