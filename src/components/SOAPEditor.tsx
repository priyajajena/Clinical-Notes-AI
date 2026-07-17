import { Copy, Check, Edit2, CheckCircle, FileText, LayoutGrid, Eye, Sparkles, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { SOAPNote } from "../data/medicalData";

interface SOAPEditorProps {
  soap: SOAPNote;
  onChangeSection: (section: keyof SOAPNote, content: string) => void;
  isMalformed?: boolean;
}

export default function SOAPEditor({ soap, onChangeSection, isMalformed }: SOAPEditorProps) {
  const [viewMode, setViewMode] = useState<"tabbed" | "grid">("tabbed");
  const [activeTab, setActiveTab] = useState<keyof SOAPNote>("subjective");
  const [editingSection, setEditingSection] = useState<keyof SOAPNote | null>(null);
  const [copiedSection, setCopiedSection] = useState<keyof SOAPNote | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const sections: {
    key: keyof SOAPNote;
    label: string;
    prefix: string;
    desc: string;
    gradient: string;
    activeBg: string;
    activeText: string;
    activeBorder: string;
    inactiveText: string;
    bubbleActive: string;
    bubbleInactive: string;
  }[] = [
    {
      key: "subjective",
      label: "Subjective Findings",
      prefix: "S",
      desc: "Patient narrative, symptoms, timeline, onset, severity, and medical history.",
      gradient: "from-blue-500 to-indigo-600",
      activeBg: "bg-blue-50/70",
      activeText: "text-blue-700",
      activeBorder: "border-blue-300",
      inactiveText: "text-slate-500 hover:text-blue-700 hover:bg-blue-50/20",
      bubbleActive: "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs shadow-blue-500/20",
      bubbleInactive: "bg-blue-50/60 text-blue-600 border border-blue-100",
    },
    {
      key: "objective",
      label: "Objective Observations",
      prefix: "O",
      desc: "Vital signs, physical exam findings, laboratories, and diagnostic metrics.",
      gradient: "from-indigo-500 to-violet-600",
      activeBg: "bg-indigo-50/70",
      activeText: "text-indigo-700",
      activeBorder: "border-indigo-300",
      inactiveText: "text-slate-500 hover:text-indigo-700 hover:bg-indigo-50/20",
      bubbleActive: "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs shadow-indigo-500/20",
      bubbleInactive: "bg-indigo-50/60 text-indigo-600 border border-indigo-100",
    },
    {
      key: "assessment",
      label: "Clinical Assessment",
      prefix: "A",
      desc: "Clinical impressions, differential diagnoses, and active medical statuses.",
      gradient: "from-emerald-500 to-teal-600",
      activeBg: "bg-emerald-50/70",
      activeText: "text-emerald-700",
      activeBorder: "border-emerald-300",
      inactiveText: "text-slate-500 hover:text-emerald-700 hover:bg-emerald-50/20",
      bubbleActive: "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs shadow-emerald-500/20",
      bubbleInactive: "bg-emerald-50/60 text-emerald-600 border border-emerald-100",
    },
    {
      key: "plan",
      label: "Treatment & Care Plan",
      prefix: "P",
      desc: "Prescriptions (dosage/route), therapy guidance, follow-ups, and referrals.",
      gradient: "from-violet-500 to-fuchsia-600",
      activeBg: "bg-violet-50/70",
      activeText: "text-violet-700",
      activeBorder: "border-violet-300",
      inactiveText: "text-slate-500 hover:text-violet-700 hover:bg-violet-50/20",
      bubbleActive: "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-xs shadow-violet-500/20",
      bubbleInactive: "bg-violet-50/60 text-violet-600 border border-violet-100",
    },
  ];

  const handleCopySection = async (section: keyof SOAPNote, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedSection(section);
      setTimeout(() => setCopiedSection(null), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleCopyFullSOAP = async () => {
    const fullText = `SOAP CLINICAL ENCOUNTER NOTE

[S] SUBJECTIVE:
${soap.subjective}

[O] OBJECTIVE:
${soap.objective}

[A] ASSESSMENT:
${soap.assessment}

[P] PLAN:
${soap.plan}`;

    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch (err) {
      console.error("Failed to copy full text: ", err);
    }
  };

  const activeSecData = sections.find((s) => s.key === activeTab)!;

  return (
    <div className="flex flex-col space-y-4" id="soap-editor-container">
      {/* SOAP Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-3 gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm uppercase tracking-wide">
              Step 3
            </span>
            <h2 className="text-sm font-bold text-slate-800">
              Structured SOAP Findings
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Review and adjust AI-extracted clinical findings. Click to edit any segment directly.
          </p>
        </div>

        {/* Global actions: Mode toggle & Full Note copy */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          {/* Layout switcher */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs border border-slate-200">
            <button
              onClick={() => setViewMode("tabbed")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                viewMode === "tabbed"
                  ? "bg-white text-slate-800 shadow-3xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              title="Focus Tabbed Format"
            >
              <FileText className="h-3 w-3" />
              <span>Tabular View</span>
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white text-slate-800 shadow-3xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              title="Full 2x2 Grid View"
            >
              <LayoutGrid className="h-3 w-3" />
              <span>Grid View</span>
            </button>
          </div>

          <button
            onClick={handleCopyFullSOAP}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:bg-slate-50 hover:border-slate-300 cursor-pointer"
            id="copy-full-soap-btn"
          >
            {copiedAll ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedAll ? "Copied!" : "Copy Note"}</span>
          </button>
        </div>
      </div>

      {isMalformed && (
        <div className="rounded-xl border border-rose-100 bg-rose-50/70 p-4 text-rose-800 text-xs flex items-center gap-2" id="soap-error-banner">
          <Eye className="h-4 w-4 text-rose-500" />
          <span>Note format validation warning. Falling back to structured clinical inputs.</span>
        </div>
      )}

      {/* VIEW 1: TABBED TABULAR LAYOUT */}
      {viewMode === "tabbed" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col transition-all duration-300" id="soap-tabbed-container">
          
          {/* Horizontal Tabs Row */}
          <div className="flex border-b border-slate-100 overflow-x-auto bg-slate-50/40 p-1.5 gap-1.5">
            {sections.map((section) => {
              const isActive = activeTab === section.key;
              const hasContent = (soap[section.key] || "").trim().length > 0;
              const charCount = (soap[section.key] || "").length;

              return (
                <button
                  key={section.key}
                  onClick={() => {
                    setActiveTab(section.key);
                    setEditingSection(null);
                  }}
                  className={`flex-1 min-w-[130px] flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    isActive
                      ? `${section.activeBg} ${section.activeText} ${section.activeBorder} shadow-sm font-extrabold scale-[1.01]`
                      : `${section.inactiveText} border-transparent`
                  }`}
                  id={`soap-tab-trigger-${section.key}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex h-6.5 w-6.5 items-center justify-center rounded-lg font-mono text-[11px] font-extrabold transition-all ${
                      isActive 
                        ? section.bubbleActive 
                        : section.bubbleInactive
                    }`}>
                      {section.prefix}
                    </span>
                    <span>{section.key.charAt(0).toUpperCase() + section.key.slice(1)}</span>
                  </div>

                  <div className="flex items-center gap-1.5 ml-2 shrink-0">
                    {hasContent ? (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" title="Populated" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-300" title="Empty" />
                    )}
                    <span className="text-[9px] text-slate-400 font-normal">
                      {charCount}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Tab Panel */}
          <div className="p-6 flex flex-col space-y-4" id={`soap-tab-panel-${activeTab}`}>
            {/* Tab Description Context Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-2.5">
                  <span className={`h-3 w-3 rounded-full bg-gradient-to-tr ${activeSecData.gradient}`} />
                  {activeSecData.label}
                </h4>
                <p className="text-[11px] text-slate-500 leading-normal mt-1 max-w-2xl">
                  {activeSecData.desc}
                </p>
              </div>

              {/* Action Buttons inside tab content */}
              <div className="flex items-center gap-1.5 self-end sm:self-center">
                <button
                  onClick={() => setEditingSection(editingSection === activeTab ? null : activeTab)}
                  className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold px-3 py-1.5 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                >
                  {editingSection === activeTab ? (
                    <>
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Finish Editing</span>
                    </>
                  ) : (
                    <>
                      <Edit2 className="h-3 w-3 text-slate-500" />
                      <span>Edit Content</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleCopySection(activeTab, soap[activeTab] || "")}
                  className="flex items-center gap-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                  title="Copy Section"
                >
                  {copiedSection === activeTab ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>

            {/* Editing State or Rendered Content */}
            <div className="min-h-[180px] flex flex-col justify-between">
              {editingSection === activeTab ? (
                <textarea
                  value={soap[activeTab] || ""}
                  onChange={(e) => onChangeSection(activeTab, e.target.value)}
                  rows={8}
                  autoFocus
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500/20"
                  placeholder={`Write ${activeTab} clinical records here...`}
                />
              ) : (
                <div
                  onClick={() => setEditingSection(activeTab)}
                  className="text-xs text-slate-600 leading-relaxed cursor-pointer hover:bg-slate-50/30 rounded-xl p-3 border border-transparent hover:border-slate-100 transition-all whitespace-pre-line flex-1"
                >
                  {soap[activeTab] ? (
                    soap[activeTab]
                  ) : (
                    <span className="text-slate-400 italic">No notes populated in this clinical section yet. Click to enter details manually.</span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: ORIGINAL 2x2 GRID LAYOUT */}
      {viewMode === "grid" && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs" id="soap-bento-grid-panel">
          <div className="grid gap-6 sm:grid-cols-2">
            {sections.map(({ key, label, prefix, gradient, activeBg, activeBorder }) => {
              const content = soap[key] || "";
              const isEditing = editingSection === key;
              const isCopied = copiedSection === key;

              return (
                <div
                  key={key}
                  className={`border-l-4 pl-4 flex flex-col justify-between group transition-all rounded-r-xl p-3 ${
                    key === "subjective"
                      ? "border-blue-500 bg-blue-50/10"
                      : key === "objective"
                      ? "border-indigo-500 bg-indigo-50/10"
                      : key === "assessment"
                      ? "border-emerald-500 bg-emerald-50/10"
                      : "border-violet-500 bg-violet-50/10"
                  }`}
                  id={`soap-quadrant-${key}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <span className={`inline-flex h-5.5 w-5.5 items-center justify-center rounded-lg font-mono text-[10px] font-extrabold ${
                          key === "subjective"
                            ? "bg-blue-600 text-white"
                            : key === "objective"
                            ? "bg-indigo-600 text-white"
                            : key === "assessment"
                            ? "bg-emerald-600 text-white"
                            : "bg-violet-600 text-white"
                        }`}>
                          {prefix}
                        </span>
                        {label}
                      </h4>

                      {/* Miniature Controls */}
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setEditingSection(isEditing ? null : key)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                          title={isEditing ? "Save" : "Edit"}
                        >
                          {isEditing ? (
                            <CheckCircle className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <Edit2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleCopySection(key, content)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                          title="Copy"
                        >
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <textarea
                        value={content}
                        onChange={(e) => onChangeSection(key, e.target.value)}
                        onBlur={() => setEditingSection(null)}
                        rows={5}
                        autoFocus
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-700 placeholder-slate-400 outline-none focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500/20"
                      />
                    ) : (
                      <p
                        onClick={() => setEditingSection(key)}
                        className="text-xs text-slate-600 leading-relaxed cursor-pointer hover:bg-slate-50/50 rounded-lg p-1.5 transition-colors whitespace-pre-line"
                      >
                        {content || "Click to add clinical notes..."}
                      </p>
                    )}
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
