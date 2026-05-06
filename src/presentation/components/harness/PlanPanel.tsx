import { CheckCircle2, CircleDot, Clock3 } from 'lucide-react';

export interface PlanItem {
  title: string;
  detail: string;
  status: 'completed' | 'in_progress' | 'pending';
}

interface PlanPanelProps {
  items: PlanItem[];
}

function PlanIcon({ status }: { status: PlanItem['status'] }) {
  if (status === 'completed') return <CheckCircle2 className="h-4 w-4 text-[#62D99C]" />;
  if (status === 'in_progress') return <CircleDot className="h-4 w-4 text-[#E0C46A]" />;
  return <Clock3 className="h-4 w-4 text-[#657386]" />;
}

export default function PlanPanel({ items }: PlanPanelProps) {
  return (
    <section className="card">
      <div className="relative z-10 mb-5">
        <p className="page-eyebrow">Execution plan</p>
        <h2 className="mt-2 text-lg font-extrabold text-[#F7F1E6]">Plan</h2>
      </div>

      <div className="relative z-10 space-y-3">
        {items.map((item) => (
          <div key={item.title} className="flex gap-3 rounded-lg border border-[#263244] bg-[#0D141E] p-3">
            <div className="mt-0.5">
              <PlanIcon status={item.status} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#F7F1E6]">{item.title}</h3>
              <p className="mt-1 text-xs leading-5 text-[#8B98AA]">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
