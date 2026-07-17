import { useState } from "react";
import { ClinicalAlert } from "../data/medicalData";
import { Beaker, Lightbulb, Check, Plus, AlertCircle, Sparkles, CheckSquare, Info } from "lucide-react";

interface ClinicalSuggestionsProps {
  alerts: ClinicalAlert[];
  onAppendToPlan?: (text: string) => void;
}

export default function ClinicalSuggestions({ alerts, onAppendToPlan }: ClinicalSuggestionsProps) {
  const [activeTab, setActiveTab] = useState<"all" | "bloodwork" | "proactive">("all");
  const [acknowledgedItems, setAcknowledgedItems] = useState<Record<string, boolean>>({});
  const [orderedLabs, setOrderedLabs] = useState<Record<string, boolean>>({});

  const filteredAlerts = alerts.filter((alert) => {
    if (activeTab === "all") return true;
    return alert.type === activeTab;
  });

  const bloodworkCount = alerts.filter((a) => a.type === "bloodwork").length;
  const proactiveCount = alerts.filter((a) => a.type === "proactive").length;

  const toggleAcknowledge = (item: string) => {
    setAcknowledgedItems((prev) => ({
      ...prev,
      [item]: !prev[item],
    }));
  };

  const toggleOrderLab = (item: string, rationale: string) => {
    const isCurrentlyOrdered = orderedLabs[item];
    setOrderedLabs((prev) => ({
      ...prev,
      [item]: !isCurrentlyOrdered,
    }));

    // If ordering lab and callback is available, append to treatment plan
    if (!isCurrentlyOrdered && onAppendToPlan) {
      onAppendToPlan(`Order Lab: ${item} (Rationale: ${rationale})`);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs" id="clinical-suggestions-panel">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 flex-wrap gap-2">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-indigo-500 text-white shadow-sm shadow-indigo-500/20">
            <Sparkles className="h-4 w-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center rounded-md bg-gradient-to-r from-indigo-600 to-purple-600 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-xs uppercase tracking-wide">
                Step 4
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                Clinical Decision Support
              </h3>
            </div>
            <h4 className="text-sm font-bold text-slate-800 mt-1">
              AI Smart Suggestions & Alerts
            </h4>
          </div>
        </div>
        <div className="text-[10px] bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 font-extrabold px-2.5 py-1 rounded-full border border-emerald-200 shrink-0 shadow-3xs flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
          <span>Proactive Mode Active</span>
        </div>
      </div>

      <p className="text-xs text-slate-500 mb-4 leading-relaxed">
        Our clinical-intelligence engine analyzed the patient encounter transcript to identify recommended diagnostics and proactive considerations to prevent omissions and keep you fully informed.
      </p>

      {/* Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-xl mb-4 text-xs border border-slate-200">
        <button
          onClick={() => setActiveTab("all")}
          className={`flex-1 py-2 px-3 rounded-lg transition-all cursor-pointer text-center font-bold ${
            activeTab === "all"
              ? "bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          All Insights ({alerts.length})
        </button>
        <button
          onClick={() => setActiveTab("bloodwork")}
          className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer font-bold ${
            activeTab === "bloodwork"
              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Beaker className="h-3.5 w-3.5" />
          Labs ({bloodworkCount})
        </button>
        <button
          onClick={() => setActiveTab("proactive")}
          className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer font-bold ${
            activeTab === "proactive"
              ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5" />
          Proactive ({proactiveCount})
        </button>
      </div>

      {/* List */}
      {filteredAlerts.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl">
          <Info className="h-6 w-6 text-slate-300 mx-auto mb-1.5" />
          <p className="text-xs text-slate-400 font-semibold">No recommendations identified for this case.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {filteredAlerts.map((alert, index) => {
            const isBloodwork = alert.type === "bloodwork";
            const isAcknowledge = acknowledgedItems[alert.item];
            const isLabOrdered = orderedLabs[alert.item];

            return (
              <div
                key={index}
                className={`p-3.5 rounded-xl border transition-all ${
                  isAcknowledge 
                    ? "bg-slate-50/50 border-slate-100 opacity-60"
                    : isBloodwork
                    ? isLabOrdered
                      ? "bg-blue-50/40 border-blue-200"
                      : "bg-gradient-to-r from-blue-50/20 to-indigo-50/10 border-blue-100"
                    : "bg-gradient-to-r from-amber-50/20 to-orange-50/10 border-amber-100"
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5">
                    <span className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                      isBloodwork 
                        ? "bg-blue-50 text-blue-600" 
                        : "bg-amber-50 text-amber-600"
                    }`}>
                      {isBloodwork ? <Beaker className="h-3.5 w-3.5" /> : <Lightbulb className="h-3.5 w-3.5" />}
                    </span>
                    <div>
                      <h5 className={`text-xs font-bold ${
                        isAcknowledge ? "text-slate-500 line-through" : "text-slate-800"
                      }`}>
                        {alert.item}
                      </h5>
                      <span className={`inline-block text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md mt-1 ${
                        isBloodwork 
                          ? "bg-blue-100/50 text-blue-700" 
                          : "bg-amber-100/50 text-amber-700"
                      }`}>
                        {isBloodwork ? "Laboratory Diagnostic" : "Proactive Guidance"}
                      </span>
                    </div>
                  </div>

                  {/* Quick toggle/action */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => toggleAcknowledge(alert.item)}
                      title={isAcknowledge ? "Un-acknowledge suggestion" : "Acknowledge suggestion"}
                      className={`p-1 rounded-lg border transition-colors cursor-pointer ${
                        isAcknowledge 
                          ? "bg-slate-200 border-slate-300 text-slate-600" 
                          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600"
                      }`}
                    >
                      <Check className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Rationale description */}
                <p className={`text-xs mt-2.5 leading-relaxed ${
                  isAcknowledge ? "text-slate-400 line-through" : "text-slate-600"
                }`}>
                  <strong className="text-slate-700 font-semibold">AI Clinical Rationale:</strong> {alert.rationale}
                </p>

                {/* Direct Action buttons */}
                {!isAcknowledge && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-end gap-2 text-[11px]">
                    {isBloodwork ? (
                      <button
                        onClick={() => toggleOrderLab(alert.item, alert.rationale)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          isLabOrdered
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs"
                            : "bg-blue-600 hover:bg-blue-700 text-white shadow-2xs"
                        }`}
                      >
                        {isLabOrdered ? (
                          <>
                            <CheckSquare className="h-3 w-3" />
                            <span>Lab Ordered & Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            <span>Order Lab & Append</span>
                          </>
                        )}
                      </button>
                    ) : (
                      onAppendToPlan && (
                        <button
                          onClick={() => onAppendToPlan(`Consideration: ${alert.item} (${alert.rationale})`)}
                          className="flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold px-3 py-1.5 rounded-lg border border-amber-200 transition-colors cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Append to Treatment Plan</span>
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
