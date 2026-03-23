import React from 'react';
import { Check } from 'lucide-react';

const STAGES = [
  { key: 'discovery', label: 'Discovery' },
  { key: 'engagement', label: 'Engagement' },
  { key: 'workstreams', label: 'Workstreams' },
  { key: 'review', label: 'Review' },
  { key: 'interview_prep', label: 'Interview Prep' },
  { key: 'approved', label: 'Approved' },
];

interface ProgressStepsProps {
  currentStatus: string;
}

export function ProgressSteps({ currentStatus }: ProgressStepsProps) {
  const currentIdx = STAGES.findIndex((s) => s.key === currentStatus);
  const pct = currentIdx >= 0 ? Math.round(((currentIdx + 1) / STAGES.length) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        {STAGES.map((stage, i) => {
          const isComplete = i < currentIdx;
          const isCurrent = i === currentIdx;
          return (
            <React.Fragment key={stage.key}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                    isComplete
                      ? 'bg-teal-500 text-white'
                      : isCurrent
                      ? 'bg-teal-500 text-white ring-4 ring-teal-100'
                      : 'bg-stone-200 text-stone-400'
                  }`}
                >
                  {isComplete ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span
                  className={`text-[10px] mt-1.5 font-medium text-center leading-tight ${
                    isCurrent ? 'text-teal-600' : isComplete ? 'text-stone-600' : 'text-stone-400'
                  }`}
                >
                  {stage.label}
                </span>
              </div>
              {i < STAGES.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-1 mt-[-18px] ${
                    i < currentIdx ? 'bg-teal-500' : 'bg-stone-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
      <p className="text-xs text-stone-400 text-center mt-2">{pct}% complete</p>
    </div>
  );
}
