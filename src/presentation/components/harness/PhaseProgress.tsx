import { CheckCircle2, Circle, Clock3, Loader2, XCircle } from 'lucide-react';
import { PhaseStatus } from '../../../domain/value-objects/PhaseStatus';
import { PhaseType } from '../../../domain/value-objects/PhaseType';

export interface PhaseProgressItem {
  index: number;
  name: string;
  status: PhaseStatus;
  phaseType: PhaseType;
  description: string;
}

interface PhaseProgressProps {
  phases: PhaseProgressItem[];
}

const statusStyles: Record<PhaseStatus, string> = {
  pending: 'border-[#263244] bg-[#101722] text-[#8B98AA]',
  running: 'border-[#C9A84C]/45 bg-[#C9A84C]/14 text-[#E0C46A]',
  waiting_for_input: 'border-[#7CA7FF]/35 bg-[#7CA7FF]/12 text-[#7CA7FF]',
  completed: 'border-[#62D99C]/35 bg-[#62D99C]/12 text-[#62D99C]',
  failed: 'border-[#F87171]/35 bg-[#F87171]/12 text-[#F87171]',
  skipped: 'border-[#46556B] bg-[#151D2A] text-[#657386]',
};

function StatusIcon({ status }: { status: PhaseStatus }) {
  if (status === 'completed') return <CheckCircle2 className="h-4 w-4" />;
  if (status === 'running') return <Loader2 className="h-4 w-4 animate-spin" />;
  if (status === 'waiting_for_input') return <Clock3 className="h-4 w-4" />;
  if (status === 'failed') return <XCircle className="h-4 w-4" />;
  return <Circle className="h-4 w-4" />;
}

export default function PhaseProgress({ phases }: PhaseProgressProps) {
  return (
    <section className="card">
      <div className="relative z-10 mb-5">
        <p className="page-eyebrow">Harness runtime</p>
        <h2 className="mt-2 text-lg font-extrabold text-[#F7F1E6]">Phase Progress</h2>
      </div>

      <div className="relative z-10 space-y-3">
        {phases.map((phase) => (
          <div key={phase.index} className={`rounded-lg border p-4 ${statusStyles[phase.status]}`}>
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                <StatusIcon status={phase.status} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold">P{phase.index + 1}</span>
                  <h3 className="font-extrabold text-[#F7F1E6]">{phase.name}</h3>
                  <span className="chip">{phase.phaseType}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[#B8C2D1]">{phase.description}</p>
              </div>
              <span className="badge capitalize">{phase.status.split('_').join(' ')}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
