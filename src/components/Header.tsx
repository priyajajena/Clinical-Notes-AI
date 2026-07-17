import { Activity, ChevronDown, Check, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { Persona, CLINICAL_PERSONAS } from "../data/medicalData";

interface HeaderProps {
  activePersona: Persona;
  onSelectPersona: (persona: Persona) => void;
}

export default function Header({ activePersona, onSelectPersona }: HeaderProps) {
  const [time, setTime] = useState<string>("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toISOString().replace("T", " ").substring(0, 19) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-white border-b border-slate-200" id="simple-app-header">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 tracking-tight">Clinical Scribe AI</h1>
            <p className="text-[10px] text-slate-500 leading-none mt-0.5 font-medium">Ambient Medical Scribe & Coding Workspace</p>
          </div>
        </div>

        {/* Right side: Time & Persona Selector */}
        <div className="flex items-center gap-4">
          <span className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 font-mono">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {time}
          </span>

          <div className="h-5 w-[1px] bg-slate-200 hidden md:block"></div>

          {/* User Persona Switcher */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-800 px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer"
              id="persona-dropdown-trigger"
            >
              <span className="text-sm">{activePersona.avatar}</span>
              <div className="text-left hidden sm:block">
                <div className="font-bold leading-tight flex items-center gap-1">
                  {activePersona.name}
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>
              <span className="sm:hidden">
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </span>
            </button>

            {isDropdownOpen && (
              <>
                {/* Overlay Backdrop */}
                <div
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setIsDropdownOpen(false)}
                ></div>

                {/* Minimal clean User Switcher Dropdown */}
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/80 text-[#1A1C1E] z-50 overflow-hidden divide-y divide-slate-100 animate-in fade-in duration-100">
                  <div className="px-4 py-3 bg-slate-50">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                      Select Clinical Role
                    </p>
                  </div>

                  <div className="py-1 max-h-80 overflow-y-auto">
                    {CLINICAL_PERSONAS.map((p) => {
                      const isSelected = p.id === activePersona.id;
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            onSelectPersona(p);
                            setIsDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 flex items-start gap-3 transition-colors ${
                            isSelected ? "bg-blue-50/50" : ""
                          }`}
                        >
                          <span className="text-lg mt-0.5">{p.avatar}</span>
                          <div className="flex-1 text-xs">
                            <div className="font-bold text-slate-800 flex items-center justify-between">
                              {p.name}
                              {isSelected && <Check className="h-3.5 w-3.5 text-blue-600 shrink-0" />}
                            </div>
                            <div className="text-[10px] text-slate-500 font-medium">{p.role}</div>
                            <p className="text-[9px] text-slate-400 leading-relaxed mt-1 italic">
                              {p.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
