import { useEffect, useState } from "react";
import Header from "./components/Header";
import PresetSelector from "./components/PresetSelector";
import TranscriptInput from "./components/TranscriptInput";
import SOAPFormatGuide from "./components/SOAPFormatGuide";
import PipelineProgress from "./components/PipelineProgress";
import SOAPEditor from "./components/SOAPEditor";
import ICD10Suggestions, { SuggestedCode } from "./components/ICD10Suggestions";
import SignOffModal from "./components/SignOffModal";
import { PRESET_SAMPLES, SOAPNote, SpecialtyType, Persona, CLINICAL_PERSONAS, generateLocalSimulatedResult, ClinicalAlert } from "./data/medicalData";
import { Activity, AlertTriangle, ShieldCheck, HeartPulse, UserCheck, RefreshCw, FileText, Settings, BadgeAlert, Sparkles, HelpCircle } from "lucide-react";
import ClinicalSuggestions from "./components/ClinicalSuggestions";

interface PipelineStep {
  name: string;
  description: string;
  status: "idle" | "running" | "completed" | "failed";
}

export default function App() {
  const [activePersona, setActivePersona] = useState<Persona>(CLINICAL_PERSONAS[0]);
  const [transcript, setTranscript] = useState<string>("");
  const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyType | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiKeyWarning, setApiKeyWarning] = useState<boolean>(false);
  const [showSignOff, setShowSignOff] = useState<boolean>(false);
  const [error, setError] = useState<{ title: string; message: string } | null>(null);

  // Initializing pipeline steps for visual tracker
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([
    { name: "Triage & Classify", description: "Identifying clinical specialty, urgency levels, and chief complaints.", status: "idle" },
    { name: "Style Retrieval", description: "Querying tag-based medical sample library for matching stylistic SOAP guides.", status: "idle" },
    { name: "Structure SOAP Note", description: "Generating cohesive Subjective, Objective, Assessment, and Plan fields.", status: "idle" },
    { name: "Clinical Decision Support", description: "Evaluating clinical safety omissions and recommending laboratory blood work.", status: "idle" },
    { name: "ICD-10 Diagnostic Suggestion", description: "Auditing billing code mappings against a specialty-filtered index.", status: "idle" },
  ]);

  // Combined processed result
  const [result, setResult] = useState<{
    specialty: SpecialtyType;
    urgency: "low" | "medium" | "high";
    chiefComplaint: string;
    soap: SOAPNote;
    icd10Codes: SuggestedCode[];
    isOfflineSimulated?: boolean;
    clinicalAlerts?: ClinicalAlert[];
  } | null>(null);

  // Navigation / Layout tab modes to minimize scrolling
  const [workspaceTab, setWorkspaceTab] = useState<"transcript" | "results">("transcript");
  const [mobileResultsTab, setMobileResultsTab] = useState<"soap" | "suggestions">("soap");

  // Mount-time health check for Gemini API key validation
  useEffect(() => {
    const checkApiKey = async () => {
      try {
        const res = await fetch("/api/health");
        if (res.ok) {
          const data = await res.json();
          if (!data.hasApiKey) {
            setApiKeyWarning(true);
          }
        }
      } catch (err) {
        console.warn("Express server health-check unreachable. Standard in local dev setups:", err);
      }
    };
    checkApiKey();
  }, []);

  // Quick select interactive clinical presets
  const handleSelectPreset = (text: string, spec: SpecialtyType) => {
    setTranscript(text);
    setSelectedSpecialty(spec);
    // Auto-clear prior runs when changing presets to keep views pristine
    setResult(null);
    setError(null);
    setWorkspaceTab("transcript");
    setMobileResultsTab("soap");
  };

  const handleClearTranscript = () => {
    setTranscript("");
    setSelectedSpecialty(null);
    setResult(null);
    setError(null);
    setWorkspaceTab("transcript");
    setMobileResultsTab("soap");
  };

  const updateStepStatus = (index: number, status: "idle" | "running" | "completed" | "failed") => {
    setPipelineSteps((prev) =>
      prev.map((step, idx) => (idx === index ? { ...step, status } : step))
    );
  };

  const handleProcessTranscript = async () => {
    if (!transcript.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    // Reset all steps to idle/running
    setPipelineSteps((prev) => prev.map((s, i) => ({ ...s, status: i === 0 ? "running" : "idle" })));

    try {
      // 1. Kick off simulated progress staggers for better user feedback
      const stepIntervals: NodeJS.Timeout[] = [];
      
      stepIntervals.push(setTimeout(() => {
        updateStepStatus(0, "completed");
        updateStepStatus(1, "running");
      }, 800));

      stepIntervals.push(setTimeout(() => {
        updateStepStatus(1, "completed");
        updateStepStatus(2, "running");
      }, 1500));

      let data;
      try {
        // 2. Perform the actual API fetch to our Express server
        const response = await fetch("/api/clinical/process", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ transcript, selectedSpecialty }),
        });

        // Clear staggers so we can transition rapidly once actual data lands
        stepIntervals.forEach((interval) => clearTimeout(interval));

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.message || errData.error || "An error occurred during medical transcription processing.");
        }

        data = await response.json();
        data.isOfflineSimulated = false;
      } catch (apiErr: any) {
        console.warn("API processing failed, initiating intelligent local clinical simulation fallback:", apiErr);
        // Clear standard staggers
        stepIntervals.forEach((interval) => clearTimeout(interval));

        // Let the step states progress organically with micro-delays
        await new Promise((r) => setTimeout(r, 600));
        updateStepStatus(0, "completed");
        updateStepStatus(1, "running");

        await new Promise((r) => setTimeout(r, 600));
        updateStepStatus(1, "completed");
        updateStepStatus(2, "running");

        const simulated = generateLocalSimulatedResult(transcript, selectedSpecialty);
        data = {
          specialty: simulated.specialty,
          urgency: simulated.urgency,
          chiefComplaint: simulated.chiefComplaint,
          soap: simulated.soap,
          icd10Codes: simulated.icd10Codes,
          clinicalAlerts: simulated.clinicalAlerts,
          isOfflineSimulated: true
        };
      }

      // 3. Complete the remaining steps sequentially with comfortable delays
      updateStepStatus(2, "completed");
      updateStepStatus(3, "running");

      await new Promise((r) => setTimeout(r, 450));
      updateStepStatus(3, "completed");
      updateStepStatus(4, "running");

      await new Promise((r) => setTimeout(r, 450));
      updateStepStatus(4, "completed");

      // 4. Save result payload
      setResult({
        specialty: data.specialty,
        urgency: data.urgency,
        chiefComplaint: data.chiefComplaint,
        soap: data.soap,
        icd10Codes: data.icd10Codes,
        clinicalAlerts: data.clinicalAlerts || [],
        isOfflineSimulated: data.isOfflineSimulated,
      });
      setWorkspaceTab("results");

    } catch (err: any) {
      console.error("Pipeline failure:", err);
      // Fail-safe offline response
      const simulated = generateLocalSimulatedResult(transcript, selectedSpecialty);
      setResult({
        specialty: simulated.specialty,
        urgency: simulated.urgency,
        chiefComplaint: simulated.chiefComplaint,
        soap: simulated.soap,
        icd10Codes: simulated.icd10Codes,
        clinicalAlerts: simulated.clinicalAlerts,
        isOfflineSimulated: true,
      });
      setWorkspaceTab("results");
      for (let i = 0; i < 5; i++) {
        updateStepStatus(i, "completed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAppendToPlan = (textToAppend: string) => {
    if (!result) return;
    const currentPlan = result.soap.plan;
    const separator = currentPlan.trim().length > 0 ? "\n" : "";
    
    // Count existing numbered items
    const lines = currentPlan.split("\n").filter(l => l.trim().length > 0);
    const nextNum = lines.length + 1;
    const formattedAppend = `${separator}${nextNum}. ${textToAppend}`;

    setResult({
      ...result,
      soap: {
        ...result.soap,
        plan: currentPlan + formattedAppend
      }
    });
  };

  // Human-in-the-loop updates
  const handleEditSoapSection = (section: keyof SOAPNote, content: string) => {
    if (!result) return;
    setResult({
      ...result,
      soap: {
        ...result.soap,
        [section]: content,
      },
    });
  };

  const handleToggleApproveCode = (index: number) => {
    if (!result) return;
    const updatedCodes = [...result.icd10Codes];
    updatedCodes[index] = {
      ...updatedCodes[index],
      approved: updatedCodes[index].approved === false ? true : false,
    };
    setResult({
      ...result,
      icd10Codes: updatedCodes,
    });
  };

  const handleSelectPersonaFromHeader = (persona: Persona) => {
    setActivePersona(persona);
    setError(null);
    setResult(null);

    // Auto-load recommended specialty preset for this persona so they see exactly where to go and what is loaded!
    if (persona.recommendedSpecialty && persona.recommendedSpecialty !== "All") {
      const preset = PRESET_SAMPLES[persona.recommendedSpecialty];
      if (preset) {
        handleSelectPreset(preset.transcript, persona.recommendedSpecialty);
      }
    } else {
      // General Medicine or Medical Coding default
      const defaultPreset = PRESET_SAMPLES["General Medicine"];
      if (defaultPreset) {
        handleSelectPreset(defaultPreset.transcript, "General Medicine");
      }
    }
  };

  // Find active patient details based on either the user's manual specialty selection OR the active persona recommendation
  const activeSpecialty = selectedSpecialty || (activePersona.recommendedSpecialty === "All" ? "General Medicine" : activePersona.recommendedSpecialty);
  
  const currentPatient = CLINICAL_PERSONAS.find(
    (p) => p.recommendedSpecialty === activeSpecialty
  ) || CLINICAL_PERSONAS[0];

  const getDynamicVitals = (spec: SpecialtyType) => {
    switch (spec) {
      case "Cardiology":
        return { bp: "148/92 mmHg", hr: "88 bpm", spo2: "96%", temp: "98.6 °F", wt: "210 lbs", status: "Borderline High" };
      case "Orthopedics":
        return { bp: "120/75 mmHg", hr: "76 bpm", spo2: "99%", temp: "98.4 °F", wt: "145 lbs", status: "Stable" };
      case "Pediatrics":
        return { bp: "100/62 mmHg", hr: "112 bpm", spo2: "99%", temp: "100.2 °F (Fever)", wt: "36 lbs", status: "Febrile" };
      case "Psychiatry":
        return { bp: "118/72 mmHg", hr: "68 bpm", spo2: "98%", temp: "98.6 °F", wt: "152 lbs", status: "Stable" };
      case "General Medicine":
      default:
        return { bp: "128/76 mmHg", hr: "72 bpm", spo2: "99%", temp: "98.2 °F", wt: "198 lbs", status: "Stable" };
    }
  };

  const vitals = getDynamicVitals(activeSpecialty);

  const handleReset = () => {
    handleClearTranscript();
    setShowSignOff(false);
    setPipelineSteps((prev) => prev.map((s) => ({ ...s, status: "idle" })));
    setWorkspaceTab("transcript");
    setMobileResultsTab("soap");
  };

  const urgencyBadgeStyles = {
    low: "bg-blue-50 text-blue-700 border-blue-100",
    medium: "bg-amber-50 text-amber-700 border-amber-100",
    high: "bg-rose-50 text-rose-700 border-rose-100",
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16 font-sans" id="app-root-container">
      {/* 1. Header component */}
      <Header activePersona={activePersona} onSelectPersona={handleSelectPersonaFromHeader} />

      {/* SIMPLE PATIENT INFORMATION BAR */}
      <section className="bg-white border-b border-slate-200" id="patient-info-banner">
        <div className="mx-auto max-w-7xl px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">
              {currentPatient.patientName.substring(0, 2)}
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Active Patient</span>
              <h2 className="text-sm font-bold text-slate-800 leading-none">{currentPatient.patientName}</h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-slate-600">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">DOB & Age</span>
              <span className="font-semibold">{currentPatient.patientDOB} ({currentPatient.patientAgeSex})</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">MRN</span>
              <span className="font-mono font-semibold">{currentPatient.patientMRN}</span>
            </div>
            <div className="flex items-center gap-4 border-l border-slate-200 pl-4">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">BP</span>
                <span className="font-semibold text-slate-700">{vitals.bp}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Pulse</span>
                <span className="font-semibold text-slate-700">{vitals.hr}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Temp</span>
                <span className="font-semibold text-slate-700">{vitals.temp}</span>
              </div>
            </div>
            <div className="border-l border-slate-200 pl-4">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Allergies</span>
              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md ${
                currentPatient.patientAllergies.includes("NKDA") 
                  ? "bg-slate-100 text-slate-600" 
                  : "bg-red-50 text-red-700 border border-red-100"
              }`}>
                {currentPatient.patientAllergies}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid Content */}
      <main className="mx-auto mt-6 max-w-7xl px-6 space-y-6">

        {/* Main Workspace Navigation Tab Bar (Shown once note is generated to enable no-scroll focus) */}
        {result && (
          <div className="flex border border-slate-200/80 bg-slate-100 p-1 rounded-2xl shadow-sm" id="workspace-tabs-bar">
            <button
              onClick={() => setWorkspaceTab("results")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                workspaceTab === "results"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md scale-[1.01]"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50/50"
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>📋 Structured SOAP & Decision Support</span>
            </button>
            <button
              onClick={() => setWorkspaceTab("transcript")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                workspaceTab === "transcript"
                  ? "bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-md scale-[1.01]"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50/50"
              }`}
            >
              <Activity className="h-4 w-4" />
              <span>🎙️ Raw Transcript & Setup</span>
            </button>
          </div>
        )}

        {/* SETUP VIEW (Displayed if results are not yet processed, or if the raw transcript tab is selected) */}
        {(!result || workspaceTab === "transcript") && (
          <div className="space-y-6 animate-fade-in">
            {/* CLINICAL WORKFLOW GUIDANCE */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="workflow-guidance-hud">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{activePersona.avatar}</span>
                  <h3 className="font-bold text-sm text-slate-800">Workflow Context: {activePersona.role}</h3>
                </div>
                <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
                  {activePersona.description} <strong className="text-blue-600 font-semibold">{activePersona.focusWorkflow}</strong>
                </p>
              </div>
              <button
                onClick={() => {
                  const recSpec = activePersona.recommendedSpecialty === "All" ? "General Medicine" : activePersona.recommendedSpecialty;
                  const preset = PRESET_SAMPLES[recSpec];
                  if (preset) {
                    handleSelectPreset(preset.transcript, recSpec);
                  }
                }}
                className="w-full md:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-xl border border-slate-200 transition-colors cursor-pointer shrink-0"
              >
                ⚡ Load Demo Dialogue
              </button>
            </section>
            
            {/* Simulation / Demo HUD Status Banner */}
            <div className={`rounded-2xl border p-5 shadow-xs transition-all ${
              apiKeyWarning 
                ? "border-indigo-100 bg-gradient-to-r from-indigo-50/60 to-purple-50/40 text-indigo-950" 
                : "border-emerald-100 bg-gradient-to-r from-emerald-50/60 to-teal-50/40 text-emerald-950"
            }`} id="api-key-status-hud">
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-xl shrink-0 shadow-sm ${
                  apiKeyWarning 
                    ? "bg-indigo-500 text-white" 
                    : "bg-emerald-500 text-white"
                }`}>
                  <Sparkles className="h-5 w-5 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-extrabold tracking-tight">
                      {apiKeyWarning ? "Clinical Sandbox Mode Active" : "Dynamic Gemini AI Pipeline Engaged"}
                    </h3>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${
                      apiKeyWarning 
                        ? "bg-indigo-100/80 text-indigo-700" 
                        : "bg-emerald-100/80 text-emerald-700"
                    }`}>
                      {apiKeyWarning ? "Simulated Heuristics" : "Active Model: Gemini 3.5 Flash"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-3xl">
                    {apiKeyWarning ? (
                      <>
                        The workspace is fully operational using our local <strong className="text-indigo-600 font-semibold">clinical heuristics engine</strong>. Try typing custom medical symptoms or loading any preset patient case below to test the end-to-end SOAP generation, decision support, and billing audits. To activate live dynamic LLM generation, provide your <code className="font-mono bg-indigo-50 px-1 py-0.5 rounded font-bold text-indigo-700">GEMINI_API_KEY</code> via Settings &gt; Secrets.
                      </>
                    ) : (
                      <>
                        The workspace is running live on <strong className="text-emerald-700 font-semibold">Gemini 3.5 Flash</strong>. Clinical transcripts are processed in real-time to auto-structure SOAP notes, recommend laboratory diagnostics, and audit billing metrics.
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Presets Selection Row */}
            <PresetSelector
              onSelectPreset={handleSelectPreset}
              selectedSpecialty={selectedSpecialty}
            />

            {/* 3. Input Form Area */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <TranscriptInput
                  value={transcript}
                  onChange={setTranscript}
                  onSubmit={handleProcessTranscript}
                  isLoading={isLoading}
                  onClear={handleClearTranscript}
                  selectedSpecialty={selectedSpecialty}
                />

                {/* Interactive SOAP Blueprint & Offline Operations Guide */}
                <SOAPFormatGuide
                  transcript={transcript}
                  selectedSpecialty={selectedSpecialty}
                />

                {/* Error Display */}
                {error && (
                  <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-5 text-rose-800 shadow-xs" id="app-error-panel">
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
                      <div>
                        <h3 className="text-sm font-bold">{error.title}</h3>
                        <p className="text-xs text-rose-700 mt-1 leading-relaxed">{error.message}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Pipeline progress visualization */}
                {(isLoading || result || error) && (
                  <PipelineProgress
                    steps={pipelineSteps}
                    currentStepIndex={pipelineSteps.findIndex((s) => s.status === "running")}
                  />
                )}
              </div>

              {/* Quick instructions / Help Sidebar */}
              <div className="lg:col-span-1">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between" id="instructions-sidebar">
                  <div>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <HeartPulse className="h-4 w-4 text-blue-600" />
                      Clinical Scribe Instructions
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      ClinicalScribe AI is a smart medical scribe workspace that maps raw patient encounter logs into structured SOAP formats and billing suggestions.
                    </p>

                    <div className="mt-5 space-y-3">
                      <div className="flex items-start space-x-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[10px] font-bold text-blue-700 mt-0.5">1</span>
                        <p className="text-[11px] text-slate-600 leading-normal">
                          Select a sample case preset to pre-load a diagnostic dialogue transcript.
                        </p>
                      </div>
                      <div className="flex items-start space-x-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[10px] font-bold text-blue-700 mt-0.5">2</span>
                        <p className="text-[11px] text-slate-600 leading-normal">
                          Click <span className="font-semibold text-blue-600">Structure with ClinicalScribe AI</span> to initiate live transcription and structuring.
                        </p>
                      </div>
                      <div className="flex items-start space-x-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[10px] font-bold text-blue-700 mt-0.5">3</span>
                        <p className="text-[11px] text-slate-600 leading-normal">
                          Review the parsed SOAP findings, approve billing codes, and sign off the encounter.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 mt-6 pt-4 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1 font-semibold">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                      HIPAA Compliant Sandbox
                    </span>
                    <span>v1.0.0</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. Results Dashboard */}
        {result && workspaceTab === "results" && (
          <div className="space-y-6 animate-fade-in" id="results-dashboard-panel">
            
            {/* Mobile Sub-Tabs for Results (Splits long list to eliminate mobile scroll) */}
            <div className="lg:hidden flex bg-slate-100 p-1 rounded-xl text-xs border border-slate-200" id="mobile-results-tab-bar">
              <button
                onClick={() => setMobileResultsTab("soap")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all cursor-pointer font-bold ${
                  mobileResultsTab === "soap"
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>SOAP Findings</span>
              </button>
              <button
                onClick={() => setMobileResultsTab("suggestions")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all cursor-pointer font-bold ${
                  mobileResultsTab === "suggestions"
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>CDS Alerts & ICD-10 ({result.clinicalAlerts?.length || 0})</span>
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Left side SOAP Editor (2/3 size on desktop, toggle-controlled on mobile) */}
              <div className={`lg:col-span-2 space-y-6 ${mobileResultsTab === "soap" ? "block" : "hidden lg:block"}`}>
                {result.isOfflineSimulated && (
                  <div className="bg-gradient-to-r from-indigo-50/70 to-purple-50/50 border border-indigo-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-indigo-950 shadow-2xs">
                    <div className="flex items-start gap-3">
                      <div className="p-1.5 bg-indigo-500 text-white rounded-lg shadow-sm shadow-indigo-500/10">
                        <Sparkles className="h-4 w-4 animate-pulse" />
                      </div>
                      <div>
                        <p className="font-bold text-indigo-950">Heuristics Simulation Engine Active</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                          Your workspace is active without an API key. ClinicalScribe loaded an expert clinical guidance model matching your specialty choice.
                        </p>
                      </div>
                    </div>
                    <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-[9px] font-extrabold px-3 py-1 rounded-full text-white uppercase font-mono tracking-wider shrink-0 shadow-3xs self-start sm:self-center">
                      Simulated Note
                    </span>
                  </div>
                )}

                {/* Encounter Meta Header */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center space-x-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                      <Activity className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {result.specialty} Note
                        </span>
                        <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold capitalize ${urgencyBadgeStyles[result.urgency]}`}>
                          {result.urgency} Urgency
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800 mt-0.5">
                        Chief Complaint: {result.chiefComplaint}
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setShowSignOff(true)}
                      className="flex items-center space-x-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-all hover:bg-blue-700 cursor-pointer"
                      id="approve-signoff-btn"
                    >
                      <UserCheck className="h-4 w-4" />
                      <span>Approve & Sign Off</span>
                    </button>
                  </div>
                </div>

                {/* SOAP Sections */}
                <SOAPEditor
                  soap={result.soap}
                  onChangeSection={handleEditSoapSection}
                />
              </div>

              {/* Right side ICD-10 suggestions & Clinical Decision Support panel (1/3 size on desktop, toggle-controlled on mobile) */}
              <div className={`lg:col-span-1 space-y-6 ${mobileResultsTab === "suggestions" ? "block" : "hidden lg:block"}`}>
                <ClinicalSuggestions
                  alerts={result.clinicalAlerts || []}
                  onAppendToPlan={handleAppendToPlan}
                />

                <ICD10Suggestions
                  codes={result.icd10Codes}
                  onToggleApproveCode={handleToggleApproveCode}
                />
              </div>
            </div>
          </div>
        )}

        {/* Global Footer */}
        <footer className="mt-12 flex flex-col sm:flex-row justify-between items-center px-2 py-5 border-t border-slate-200 text-slate-400">
          <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">
            ClinicalScribe AI • Secure Clinical Workspace
          </p>
          <div className="flex gap-5 mt-2 sm:mt-0">
            <span className="text-[10px] uppercase font-bold tracking-tight">Status: Active</span>
          </div>
        </footer>
      </main>

      {/* 5. Signed-Off Modal/Overlay */}
      {showSignOff && result && (
        <SignOffModal
          soap={result.soap}
          codes={result.icd10Codes}
          specialty={result.specialty}
          urgency={result.urgency}
          chiefComplaint={result.chiefComplaint}
          onReset={handleReset}
          onClose={() => setShowSignOff(false)}
        />
      )}
    </div>
  );
}
