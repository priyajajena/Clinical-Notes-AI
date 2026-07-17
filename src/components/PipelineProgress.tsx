import { CheckCircle2, Circle, Loader } from "lucide-react";

interface PipelineStep {
  name: string;
  description: string;
  status: "idle" | "running" | "completed" | "failed";
}

interface PipelineProgressProps {
  currentStepIndex: number;
  steps: PipelineStep[];
}

export default function PipelineProgress({ steps }: PipelineProgressProps) {
  return (
    <div className="rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-sm" id="pipeline-progress-panel">
      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">
        Clinical AI Pipeline Execution
      </h3>

      <div className="relative flex flex-col space-y-4 md:flex-row md:space-x-4 md:space-y-0">
        {steps.map((step, idx) => {
          const isCompleted = step.status === "completed";
          const isRunning = step.status === "running";
          const isIdle = step.status === "idle";
          const isFailed = step.status === "failed";

          return (
            <div
              key={step.name}
              className={`flex flex-1 items-start space-x-3 rounded-xl border-2 p-3.5 transition-all duration-300 ${
                isRunning
                  ? "border-blue-500 bg-blue-50/20"
                  : isCompleted
                  ? "border-slate-200 bg-slate-50/30"
                  : isFailed
                  ? "border-rose-200 bg-rose-50/20"
                  : "border-slate-100 bg-white"
              }`}
              id={`pipeline-step-${idx + 1}`}
            >
              <div className="flex h-6 w-6 shrink-0 items-center justify-center">
                {isCompleted && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                )}
                {isRunning && (
                  <Loader className="h-5 w-5 animate-spin text-blue-600" />
                )}
                {isIdle && (
                  <Circle className="h-5 w-5 text-slate-300" />
                )}
                {isFailed && (
                  <CheckCircle2 className="h-5 w-5 text-rose-500" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    {step.name}
                  </span>
                  <span className="font-mono text-[9px] font-bold text-slate-400">
                    0{idx + 1}
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-slate-500 leading-normal">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
