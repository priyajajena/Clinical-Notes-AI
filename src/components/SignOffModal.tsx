import { CheckCircle, Copy, Download, RefreshCw, Printer, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { SOAPNote } from "../data/medicalData";
import { SuggestedCode } from "./ICD10Suggestions";

interface SignOffModalProps {
  soap: SOAPNote;
  codes: SuggestedCode[];
  specialty: string;
  urgency: string;
  chiefComplaint: string;
  onReset: () => void;
  onClose: () => void;
}

export default function SignOffModal({
  soap,
  codes,
  specialty,
  urgency,
  chiefComplaint,
  onReset,
  onClose,
}: SignOffModalProps) {
  const [copied, setCopied] = useState(false);
  const physicianName = "Arthur Vance, MD";
  const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC";

  const approvedCodes = codes.filter((c) => c.approved !== false);

  const getMarkdownText = () => {
    return `=========================================
CLINICAL ENCOUNTER RECORD
ClinicalNotes AI - Diagnostic Copilot
=========================================
Date/Time: ${timestamp}
Provider: ${physicianName}
Specialty: ${specialty}
Urgency Level: ${urgency.toUpperCase()}
Chief Complaint: ${chiefComplaint}

-----------------------------------------
S - SUBJECTIVE
-----------------------------------------
${soap.subjective}

-----------------------------------------
O - OBJECTIVE
-----------------------------------------
${soap.objective}

-----------------------------------------
A - ASSESSMENT
-----------------------------------------
${soap.assessment}

-----------------------------------------
P - PLAN
-----------------------------------------
${soap.plan}

-----------------------------------------
DIAGNOSTIC BILLING CODES (ICD-10)
-----------------------------------------
${
  approvedCodes.length === 0
    ? "No codes filed."
    : approvedCodes
        .map((c) => `- [${c.code}] ${c.description} (Confidence: ${(c.confidence * 100).toFixed(0)}%)`)
        .join("\n")
}

=========================================
ELECTRONICALLY SIGNED AND APPROVED BY:
${physicianName}
Timestamp: ${timestamp}
=========================================`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getMarkdownText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownload = () => {
    const text = getMarkdownText();
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ClinicalNote_${specialty}_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs" id="signoff-modal-backdrop">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-xl overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]" id="signoff-modal-card">
        {/* Modal Header */}
        <div className="bg-emerald-600 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CheckCircle className="h-6 w-6 text-emerald-100" />
            <div>
              <h3 className="font-sans text-base font-bold">
                Encounter Note Approved & Signed Off
              </h3>
              <p className="font-sans text-xs text-emerald-100 mt-0.5">
                Successfully locked and prepared for EHR filing.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 hover:bg-emerald-700 transition-colors text-white"
            title="Go Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 font-mono text-[11px] text-slate-500 space-y-1">
            <p><span className="font-bold text-slate-700">Digital ID:</span> CN-AI-LOCK-{Math.floor(100000 + Math.random() * 900000)}</p>
            <p><span className="font-bold text-slate-700">Electronic Signee:</span> {physicianName}</p>
            <p><span className="font-bold text-slate-700">Signing Authority:</span> ClinicalNotes AI Copilot Sandbox</p>
            <p><span className="font-bold text-slate-700">Timestamp:</span> {timestamp}</p>
          </div>

          <div>
            <span className="font-sans text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Note Summary Preview (Clinical Standard C-CDA)
            </span>
            <pre className="w-full bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-xs overflow-x-auto whitespace-pre leading-relaxed select-all h-[300px]">
              {getMarkdownText()}
            </pre>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={onReset}
            className="flex items-center justify-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-sans text-xs font-semibold text-slate-600 shadow-sm transition-all hover:bg-slate-50 cursor-pointer"
            id="modal-new-encounter-btn"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>New Encounter</span>
          </button>

          <div className="flex gap-2 justify-end">
            <button
              onClick={handleCopy}
              className="flex items-center justify-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-sans text-xs font-semibold text-slate-600 shadow-sm transition-all hover:bg-slate-50 cursor-pointer"
              id="modal-copy-note-btn"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copied ? "Copied!" : "Copy Note"}</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center space-x-1.5 rounded-xl bg-teal-600 px-5 py-2.5 font-sans text-xs font-semibold text-white shadow-sm transition-all hover:bg-teal-700 cursor-pointer"
              id="modal-download-note-btn"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Text</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
