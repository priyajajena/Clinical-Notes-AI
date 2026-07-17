import React, { useState } from "react";
import { FileText, Sparkles, HelpCircle, ArrowRight, ShieldAlert } from "lucide-react";
import { SpecialtyType, generateLocalSimulatedResult } from "../data/medicalData";

interface SOAPFormatGuideProps {
  transcript: string;
  selectedSpecialty: SpecialtyType | null;
}

export default function SOAPFormatGuide({ transcript, selectedSpecialty }: SOAPFormatGuideProps) {
  const [activeTab, setActiveTab] = useState<"blueprint" | "offline-guide">("blueprint");
  const [selectedLetter, setSelectedLetter] = useState<"S" | "O" | "A" | "P">("S");

  const hasContent = transcript.trim().length > 0;
  const simulated = generateLocalSimulatedResult(transcript, selectedSpecialty);

  const soapInfo = {
    S: {
      title: "Subjective",
      subtitle: "Patient's Narrative & History",
      description: "Captures everything reported directly by the patient, family, or caregiver. Focuses on the history of present illness (HPI), chief complaints, symptoms, duration, severity, and prior medical history.",
      example: simulated.soap.subjective,
      bulletPoints: [
        "Chief Complaint (CC): Reason for the visit in patient's words",
        "HPI: Location, quality, severity, timing, and relieving/aggravating factors",
        "PMH: Relevant past medical, family, and social histories",
        "ROS: Review of physiological systems reported by patient"
      ],
      color: "border-blue-500 text-blue-700 bg-blue-50/50"
    },
    O: {
      title: "Objective",
      subtitle: "Measurable Clinical Observations",
      description: "Documents the quantifiable, clinical, and physical findings observed during the encounter. Includes active vital signs (blood pressure, pulse, temperature), general physical examination observations, and lab/imaging results.",
      example: simulated.soap.objective,
      bulletPoints: [
        "Vital Signs: BP, Heart Rate, Respiratory Rate, Temp, SpO2, and Weight",
        "Physical Examination: Systematic clinical evaluations (e.g. cardiac, pulmonary, musculoskeletal)",
        "Diagnostic Data: EKG strips, laboratory results, or radiological image notes",
        "Clinical Presentation: Observable mental state and physical distress markers"
      ],
      color: "border-emerald-500 text-emerald-700 bg-emerald-50/50"
    },
    A: {
      title: "Assessment",
      subtitle: "Clinical Diagnosis & Synthesis",
      description: "Aggregates the clinical reasoning, synthesis, and medical conclusions drawn from subjective and objective inputs. Contains the medical diagnosis (ICD-10 codes) and differential diagnostic reasoning.",
      example: simulated.soap.assessment,
      bulletPoints: [
        "Primary Diagnoses: Clear clinical statements of identified pathology",
        "Differential Diagnoses (DDx): Potential alternate pathologies considered",
        "Clinical Progress: Assessing whether conditions are improving, stable, or worsening",
        "Billing Justification: Connects clinical complexity to medical billing tiers"
      ],
      color: "border-purple-500 text-purple-700 bg-purple-50/50"
    },
    P: {
      title: "Plan",
      subtitle: "Therapeutic & Diagnostic Actions",
      description: "Outlines the precise, actionable medical plan to treat and manage the diagnoses. Includes active prescriptions, recommended therapies, ordered laboratory tests or specialist referrals, and follow-up directives.",
      example: simulated.soap.plan,
      bulletPoints: [
        "Pharmacotherapy: Medication additions, dosing adjustments, or renewals",
        "Diagnostics Ordered: Immediate or future labs, scans, or physiological panels",
        "Referrals: Consultations with medical specialists or physical therapy",
        "Patient Education: Safety-netting instructions, red-flags to monitor, and follow-up timeline"
      ],
      color: "border-amber-500 text-amber-700 bg-amber-50/50"
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden" id="soap-format-guide-workspace">
      {/* Header Tabs */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-bold text-slate-800 tracking-tight">
            SOAP Structure & Standards
          </h3>
        </div>
        <div className="flex bg-slate-200/50 p-1 rounded-xl text-[10px] font-bold border border-slate-200">
          <button
            onClick={() => setActiveTab("blueprint")}
            className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
              activeTab === "blueprint" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Guidelines & Draft
          </button>
          <button
            onClick={() => setActiveTab("offline-guide")}
            className={`px-3 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer ${
              activeTab === "offline-guide" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <ShieldAlert className="h-3 w-3 text-amber-500" />
            Simulator Protocols
          </button>
        </div>
      </div>

      {activeTab === "blueprint" ? (
        <div className="p-5">
          <div className="mb-4">
            <p className="text-xs text-slate-500">
              Examine the standard SOAP formatting guidelines. Select each section letter to explore active documentation constraints.
            </p>
          </div>

          {/* Letter Select Buttons */}
          <div className="grid grid-cols-4 gap-2 mb-5">
            {(["S", "O", "A", "P"] as const).map((letter) => {
              const isSelected = selectedLetter === letter;
              const info = soapInfo[letter];
              let activeBorderColor = "";
              let activeBg = "";
              if (letter === "S") { activeBorderColor = "border-blue-500 bg-blue-50/20"; activeBg = "text-blue-600"; }
              if (letter === "O") { activeBorderColor = "border-emerald-500 bg-emerald-50/20"; activeBg = "text-emerald-600"; }
              if (letter === "A") { activeBorderColor = "border-purple-500 bg-purple-50/20"; activeBg = "text-purple-600"; }
              if (letter === "P") { activeBorderColor = "border-amber-500 bg-amber-50/20"; activeBg = "text-amber-600"; }

              return (
                <button
                  key={letter}
                  onClick={() => setSelectedLetter(letter)}
                  className={`border rounded-xl p-3 text-left transition-all cursor-pointer ${
                    isSelected ? `${activeBorderColor} shadow-2xs` : "border-slate-100 bg-slate-50 hover:bg-slate-100 hover:border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xl font-bold ${isSelected ? activeBg : "text-slate-400"}`}>
                      {letter}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase hidden sm:inline">
                      {info.title}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-bold leading-none mt-1.5 truncate">
                    {info.title}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detailed Content Pane */}
          <div className="grid gap-5 md:grid-cols-12 border border-slate-100 bg-slate-50/30 rounded-xl p-4.5">
            {/* Guidelines & Definitions (Left Side) */}
            <div className="md:col-span-5 space-y-4">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className={`font-mono text-xs font-bold px-1.5 py-0.5 rounded ${
                    selectedLetter === "S" ? "bg-blue-100 text-blue-700" :
                    selectedLetter === "O" ? "bg-emerald-100 text-emerald-700" :
                    selectedLetter === "A" ? "bg-purple-100 text-purple-700" :
                    "bg-amber-100 text-amber-700"
                  }`}>
                    {selectedLetter}
                  </span>
                  <h4 className="text-xs font-bold text-slate-800">
                    {soapInfo[selectedLetter].title}: {soapInfo[selectedLetter].subtitle}
                  </h4>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                  {soapInfo[selectedLetter].description}
                </p>
              </div>

              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-2">
                  Clinical Metrics Checklist
                </span>
                <ul className="space-y-1.5">
                  {soapInfo[selectedLetter].bulletPoints.map((bp, i) => (
                    <li key={i} className="text-[10px] text-slate-600 flex items-start gap-1.5">
                      <span className="text-slate-400 mt-0.5">▪</span>
                      <span>{bp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Live Draft Map (Right Side) */}
            <div className="md:col-span-7 flex flex-col justify-between bg-white border border-slate-100 rounded-xl p-4 shadow-2xs">
              <div>
                <div className="flex justify-between items-center pb-2 border-b border-dashed border-slate-100">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                    {hasContent ? "Clinical Draft Preview" : "Template Preview"}
                  </span>
                  <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded ${
                    hasContent ? "bg-blue-50 text-blue-600 animate-pulse" : "bg-slate-50 text-slate-400"
                  }`}>
                    {hasContent ? "Active Draft" : "Waiting for transcript"}
                  </span>
                </div>

                <div className="mt-3">
                  <p className="text-[11px] font-mono text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {hasContent ? soapInfo[selectedLetter].example : `[Load a demo dialogue or enter custom notes to view live structured drafts here...]`}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                <span className="flex items-center gap-1 font-semibold text-slate-500">
                  <Sparkles className="h-3 w-3 text-blue-500 animate-pulse" />
                  Structured notes auto-map corresponding diagnostic codes.
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Question Explanation Screen: How the UI functions without an API */
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3 bg-slate-50 border-l-4 border-blue-500 p-4 rounded-r-xl">
            <HelpCircle className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-slate-800">
                How the Local Fallback Works (Without Gemini Secret)
              </h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                If the Gemini API key is not yet configured, the system automatically falls back to local clinical templates. This allows you to explore the full interactive transcription workspace and billing selectors instantly.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex flex-col justify-between">
              <div>
                <span className="text-[9px] font-mono font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded uppercase">
                  1. Auto-Classification
                </span>
                <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                  Scans input transcripts for cardiovascular or systemic keywords to predict clinical specialties and relevant vitals.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex flex-col justify-between">
              <div>
                <span className="text-[9px] font-mono font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded uppercase">
                  2. Note Structuring
                </span>
                <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                  Drafts high-fidelity Subjective, Objective, Assessment, and Plan note quadrants using clinically vetted reference text.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex flex-col justify-between">
              <div>
                <span className="text-[9px] font-mono font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded uppercase">
                  3. ICD-10 Dictionary
                </span>
                <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                  Queries pre-filtered local diagnostics to return matching billing suggestions, ready for review and sign-off.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50/50 p-3 rounded-xl flex items-center justify-between text-[11px] text-blue-700 font-semibold border border-blue-100">
            <span>
              The local simulator ensures you can test 100% of the workflow instantly.
            </span>
            <button
              onClick={() => setActiveTab("blueprint")}
              className="text-[10px] uppercase font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Back to Guidelines <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
