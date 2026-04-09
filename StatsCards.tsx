import { usePatients } from '@/contexts/PatientContext';
import { Users, ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

export default function StatsCards() {
  const { stats } = usePatients();

  const cards = [
    {
      label: 'Total Patients',
      value: stats.total,
      icon: Users,
      colorClass: 'text-primary',
      bgClass: 'bg-accent',
    },
    {
      label: 'Low Risk',
      value: stats.low,
      icon: ShieldCheck,
      colorClass: 'text-risk-low',
      bgClass: 'bg-risk-low-bg',
    },
    {
      label: 'Moderate Risk',
      value: stats.moderate,
      icon: ShieldAlert,
      colorClass: 'text-risk-moderate',
      bgClass: 'bg-risk-moderate-bg',
    },
    {
      label: 'High Risk',
      value: stats.high,
      icon: ShieldX,
      colorClass: 'text-risk-high',
      bgClass: 'bg-risk-high-bg',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(card => (
        <div
          key={card.label}
          className="rounded-xl bg-card border border-border p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow animate-fade-in"
        >
          <div className={`rounded-lg p-3 ${card.bgClass}`}>
            <card.icon className={card.colorClass} size={22} />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{card.value}</p>
            <p className="text-xs text-muted-foreground font-medium">{card.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
