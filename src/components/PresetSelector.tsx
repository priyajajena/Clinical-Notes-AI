import { PRESET_SAMPLES, SpecialtyType, SPECIALTIES } from "../data/medicalData";
import { FileText, FolderHeart } from "lucide-react";

interface PresetSelectorProps {
  onSelectPreset: (transcript: string, specialty: SpecialtyType) => void;
  selectedSpecialty: SpecialtyType | null;
}

export default function PresetSelector({ onSelectPreset, selectedSpecialty }: PresetSelectorProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs" id="preset-selector-panel">
      <div className="mb-4">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-1 flex items-center gap-1.5">
          <FolderHeart className="h-4 w-4 text-blue-500" />
          Clinical Patient Cases
        </h3>
        <p className="text-xs text-slate-500">
          Select a sample clinical encounter dialogue to load the patient transcript.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {SPECIALTIES.map((spec) => {
          const sample = PRESET_SAMPLES[spec];
          const isSelected = selectedSpecialty === spec;

          const urgencyColors = {
            low: "bg-blue-50 text-blue-700 border-blue-100",
            medium: "bg-amber-50 text-amber-700 border-amber-100",
            high: "bg-rose-50 text-rose-700 border-rose-100",
          };

          return (
            <button
              key={spec}
              onClick={() => onSelectPreset(sample.transcript, spec)}
              className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "border-blue-500 bg-blue-50/30 ring-1 ring-blue-500/20"
                  : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
              }`}
              id={`preset-card-${spec.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    isSelected ? "text-blue-600" : "text-slate-400 group-hover:text-blue-600"
                  }`}>
                    {spec}
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wider ${
                      urgencyColors[sample.urgency]
                    }`}
                  >
                    {sample.urgency}
                  </span>
                </div>
                <h4 className="mt-2 text-xs font-bold text-slate-700 line-clamp-2 leading-snug">
                  {sample.chiefComplaint}
                </h4>
              </div>

              <div className="mt-4 pt-2.5 border-t border-dashed border-slate-100 flex items-center space-x-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                <FileText className={`h-3.5 w-3.5 transition-colors ${
                  isSelected ? "text-blue-500" : "text-slate-400 group-hover:text-blue-500"
                }`} />
                <span className={isSelected ? "text-blue-600" : "group-hover:text-slate-500"}>
                  {isSelected ? "ACTIVE CHART" : "LOAD CHART"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
