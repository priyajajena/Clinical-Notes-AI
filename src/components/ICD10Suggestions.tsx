import { AlertCircle, Check, ShieldAlert, ChevronDown, ChevronUp, Eye, FileSpreadsheet } from "lucide-react";
import { useState } from "react";

export interface SuggestedCode {
  code: string;
  description: string;
  confidence: number;
  justification: string;
  requiresReview: boolean;
  approved?: boolean;
}

interface ICD10SuggestionsProps {
  codes: SuggestedCode[];
  onToggleApproveCode: (index: number) => void;
}

export default function ICD10Suggestions({ codes, onToggleApproveCode }: ICD10SuggestionsProps) {
  const [expandedJustification, setExpandedJustification] = useState<Record<number, boolean>>({});
  const hasLowConfidence = codes.some((c) => c.confidence < 0.70);

  const toggleExpand = (idx: number) => {
    setExpandedJustification((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs" id="icd10-panel">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-1.5">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm uppercase tracking-wide">
              Step 5
            </span>
            <h3 className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
              Clinical Coding Audit
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100 font-bold shrink-0">
            <FileSpreadsheet className="h-3 w-3 text-emerald-600" />
            <span>Tabular Ledger Mode</span>
          </div>
        </div>
        <h4 className="text-sm font-bold text-slate-800">
          ICD-10 Diagnostic Billing Mappings
        </h4>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          AI recommended clinical billing codes mapped from active assessment findings in real time.
        </p>
      </div>

      {/* Warning banner if there's any low confidence code */}
      {hasLowConfidence && (
        <div
          className="mb-4 flex items-start space-x-2.5 rounded-xl border border-rose-100 bg-rose-50/70 p-3.5 text-rose-800"
          id="icd10-warning-banner"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <span className="font-bold">Physician Audit Flagged:</span> Low-confidence billing codes require clinical oversight. Toggle the exclusion switch to remove any incorrect diagnostic rows.
          </div>
        </div>
      )}

      {/* Tabular Code Listing */}
      {codes.length === 0 ? (
        <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl text-slate-400 font-sans text-xs">
          No diagnostic codes suggested yet. Process a transcript to generate recommendations.
        </div>
      ) : (
        <div className="overflow-x-auto -mx-5 px-5">
          {/* Desktop Table View */}
          <table className="w-full text-left border-collapse min-w-[500px] hidden md:table">
            <thead>
              <tr className="bg-slate-50/80 border-y border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
                <th className="py-3 px-3.5 font-bold">Code</th>
                <th className="py-3 px-3">Diagnosis Description</th>
                <th className="py-3 px-3 text-center font-bold">Confidence</th>
                <th className="py-3 px-3">AI Clinical Justification</th>
                <th className="py-3 px-3.5 text-right font-bold">Audited Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {codes.map((item, idx) => {
                const isLowConf = item.confidence < 0.70;
                const isApproved = item.approved !== false;
                const isExpanded = !!expandedJustification[idx];

                return (
                  <tr
                    key={`${item.code}-${idx}`}
                    className={`group transition-colors ${
                      !isApproved
                        ? "bg-slate-50/30 opacity-50"
                        : isLowConf
                        ? "bg-rose-50/20 hover:bg-rose-50/35"
                        : "hover:bg-slate-50/50"
                    }`}
                  >
                    {/* Column 1: Monospace Code */}
                    <td className="py-3 px-2 font-mono font-bold whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs leading-none ${
                        isLowConf && isApproved 
                          ? "text-red-700 bg-red-50 border border-red-100" 
                          : isApproved
                          ? "text-blue-800 bg-blue-50 border border-blue-100"
                          : "text-slate-500 bg-slate-100 border border-slate-200"
                      }`}>
                        {item.code}
                      </span>
                    </td>

                    {/* Column 2: Diagnosis description */}
                    <td className="py-3 px-2 max-w-[150px]">
                      <div className={`font-medium leading-normal ${
                        !isApproved ? "text-slate-400 line-through" : "text-slate-800"
                      }`}>
                        {item.description}
                      </div>
                    </td>

                    {/* Column 3: Confidence Progress Bar */}
                    <td className="py-3 px-2 text-center">
                      <div className="flex flex-col items-center justify-center space-y-1">
                        <span className={`font-mono text-[10px] font-bold ${
                          isLowConf ? "text-rose-600" : "text-emerald-600"
                        }`}>
                          {(item.confidence * 100).toFixed(0)}%
                        </span>
                        <div className="w-12 bg-slate-100 h-1 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${isLowConf ? "bg-rose-400" : "bg-emerald-500"}`}
                            style={{ width: `${item.confidence * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Column 4: Justification Description (Collapsible / Trimmed) */}
                    <td className="py-3 px-2 max-w-[200px]">
                      <div className="flex flex-col">
                        <p className={`text-[11px] leading-relaxed text-slate-500 ${isExpanded ? "" : "line-clamp-2"}`}>
                          {item.justification}
                        </p>
                        <button
                          onClick={() => toggleExpand(idx)}
                          className="text-[10px] text-blue-600 font-semibold hover:text-blue-700 mt-1 cursor-pointer flex items-center gap-0.5 focus:outline-none self-start"
                        >
                          {isExpanded ? (
                            <>
                              <span>Show Less</span>
                              <ChevronUp className="h-3 w-3" />
                            </>
                          ) : (
                            <>
                              <span>Read Justification</span>
                              <ChevronDown className="h-3 w-3" />
                            </>
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Column 5: Approval Action */}
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => onToggleApproveCode(idx)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold shadow-2xs transition-all cursor-pointer ${
                          isApproved
                            ? isLowConf
                              ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                              : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                            : "border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600"
                        }`}
                      >
                        <Check className="h-3 w-3 shrink-0" />
                        <span>{isApproved ? "Approved" : "Excluded"}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Mobile Fallback Compact Layout */}
          <div className="md:hidden space-y-3.5 mt-2">
            {codes.map((item, idx) => {
              const isLowConf = item.confidence < 0.70;
              const isApproved = item.approved !== false;
              const isExpanded = !!expandedJustification[idx];

              return (
                <div
                  key={`mob-${item.code}-${idx}`}
                  className={`rounded-xl border p-4 transition-all ${
                    !isApproved
                      ? "border-slate-100 bg-slate-50/40 opacity-50"
                      : isLowConf
                      ? "border-red-100 bg-red-50/60"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-800">
                        {item.code}
                      </span>
                      <span className={`text-[10px] font-bold ${isLowConf ? "text-red-600" : "text-emerald-600"}`}>
                        {(item.confidence * 100).toFixed(0)}% Conf
                      </span>
                    </div>

                    <button
                      onClick={() => onToggleApproveCode(idx)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold cursor-pointer ${
                        isApproved
                          ? isLowConf
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-white text-slate-400"
                      }`}
                    >
                      <Check className="h-3 w-3" />
                      <span>{isApproved ? "Active" : "Excluded"}</span>
                    </button>
                  </div>

                  <p className="text-xs font-semibold text-slate-800 leading-normal mb-1.5">
                    {item.description}
                  </p>

                  <div className="border-t border-slate-100/75 pt-2 mt-2">
                    <p className={`text-[11px] text-slate-500 leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
                      <span className="font-semibold text-slate-600">Justification: </span>
                      {item.justification}
                    </p>
                    <button
                      onClick={() => toggleExpand(idx)}
                      className="text-[10px] text-blue-600 font-bold mt-1 flex items-center gap-0.5 cursor-pointer"
                    >
                      {isExpanded ? "Show Less" : "Read Full Justification"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
