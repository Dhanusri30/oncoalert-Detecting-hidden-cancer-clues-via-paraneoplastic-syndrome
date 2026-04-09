import { usePatients } from '@/contexts/PatientContext';
import { useNavigate } from 'react-router-dom';
import {
  Users, ShieldCheck, ShieldAlert, ShieldX, TrendingUp, TrendingDown,
  ClipboardList, CalendarClock, Stethoscope, ArrowRight, AlertTriangle
} from 'lucide-react';
import RiskBadge from './RiskBadge';
import { Button } from '@/components/ui/button';

export default function DoctorDashboard() {
  const { patients, stats, alerts } = usePatients();
  const navigate = useNavigate();

  const highRisk = patients.filter(p => p.riskLevel === 'high');
  const recentPatients = [...patients].sort((a, b) =>
    new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  ).slice(0, 5);

  const riskDistribution = [
    { label: 'High', count: stats.high, total: stats.total, color: 'bg-risk-high' },
    { label: 'Moderate', count: stats.moderate, total: stats.total, color: 'bg-risk-moderate' },
    { label: 'Low', count: stats.low, total: stats.total, color: 'bg-risk-low' },
  ];

  // At-a-glance severity summary
  const criticalCount = highRisk.length;
  const needsReview = patients.filter(p => p.riskLevel === 'moderate').length;

  return (
    <div className="space-y-5">
      {/* Instant Triage Bar — 3-second glance */}
      <div className="flex items-center gap-3 bg-card rounded-xl border border-border p-4 shadow-sm animate-fade-in">
        <div className="flex items-center gap-6 flex-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-risk-high animate-pulse-alert" />
            <span className="text-sm font-bold text-foreground">{criticalCount} Critical</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-risk-moderate" />
            <span className="text-sm font-medium text-foreground">{needsReview} Review</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-risk-low" />
            <span className="text-sm text-muted-foreground">{stats.low} Stable</span>
          </div>
        </div>
        <span className="text-xs text-muted-foreground font-mono">{stats.total} total</span>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Patients" value={stats.total} accent="primary" />
        <StatCard icon={ShieldX} label="High Risk" value={stats.high} accent="high" urgent={stats.high > 0} />
        <StatCard icon={ShieldAlert} label="Moderate Risk" value={stats.moderate} accent="moderate" />
        <StatCard icon={ShieldCheck} label="Low Risk" value={stats.low} accent="low" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Critical Alerts Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Urgent Patients */}
          {highRisk.length > 0 && (
            <div className="rounded-xl border-2 border-risk-high/20 bg-risk-high-bg/30 p-5 animate-fade-in">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="text-risk-high" size={20} />
                <h2 className="text-lg font-bold text-foreground">
                  Requires Immediate Attention
                </h2>
                <span className="ml-auto text-xs font-bold bg-risk-high text-risk-high-foreground px-2.5 py-1 rounded-full">
                  {highRisk.length} patient{highRisk.length > 1 ? 's' : ''}
                </span>
              </div>
              <div className="space-y-3">
                {highRisk.map(patient => (
                  <div
                    key={patient.id}
                    className="bg-card rounded-lg border border-border p-4 cursor-pointer hover:shadow-md transition-all group"
                    onClick={() => navigate(`/patient/${patient.id}`)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-foreground">{patient.name}</p>
                          <RiskBadge level="high" size="sm" />
                          <span className="text-xs font-mono font-bold text-risk-high ml-1">{patient.riskScore}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {patient.symptoms.length} symptoms · {patient.pnsIndicators.length} PNS · {patient.riskFactors.length} factors
                        </p>
                        {/* Top contributing factor — instant insight */}
                        <p className="text-xs text-foreground/70 mt-1 truncate italic">
                          ↳ {patient.riskFactors[0]}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1.5 flex-shrink-0">
                        <Button size="sm" variant="destructive" className="text-xs h-7 gap-1" onClick={(e) => { e.stopPropagation(); navigate(`/patient/${patient.id}`); }}>
                          <ClipboardList size={12} />
                          Review
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs h-7 gap-1" onClick={(e) => e.stopPropagation()}>
                          <CalendarClock size={12} />
                          Follow-up
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Risk Distribution Bar */}
          <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-in">
            <h3 className="text-sm font-semibold text-foreground mb-4">Risk Distribution</h3>
            <div className="w-full h-4 rounded-full bg-muted overflow-hidden flex">
              {riskDistribution.map(r => (
                r.count > 0 && (
                  <div
                    key={r.label}
                    className={`${r.color} h-full transition-all`}
                    style={{ width: `${(r.count / Math.max(r.total, 1)) * 100}%` }}
                  />
                )
              ))}
            </div>
            <div className="flex items-center gap-4 mt-3">
              {riskDistribution.map(r => (
                <div key={r.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className={`w-2.5 h-2.5 rounded-full ${r.color}`} />
                  {r.label}: {r.count} ({r.total > 0 ? Math.round((r.count / r.total) * 100) : 0}%)
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-in">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Stethoscope size={14} className="text-primary" />
              Quick Actions
            </h3>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2 text-sm" onClick={() => navigate('/new-patient')}>
                <ClipboardList size={14} />
                New Assessment
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 text-sm" onClick={() => {
                const el = document.getElementById('patient-records-table');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}>
                <Users size={14} />
                View All Patients
              </Button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-in">
            <h3 className="text-sm font-semibold text-foreground mb-3">Recent Submissions</h3>
            <div className="space-y-3">
              {recentPatients.map(p => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 cursor-pointer group"
                  onClick={() => navigate(`/patient/${p.id}`)}
                >
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    p.riskLevel === 'high' ? 'bg-risk-high' : p.riskLevel === 'moderate' ? 'bg-risk-moderate' : 'bg-risk-low'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(p.submittedAt).toLocaleDateString()} · Score {p.riskScore}
                    </p>
                  </div>
                  <ArrowRight size={12} className="text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent, urgent }: {
  icon: typeof Users;
  label: string;
  value: number;
  accent: 'primary' | 'high' | 'moderate' | 'low';
  urgent?: boolean;
}) {
  const styles = {
    primary: { bg: 'bg-accent', text: 'text-primary' },
    high: { bg: 'bg-risk-high-bg', text: 'text-risk-high' },
    moderate: { bg: 'bg-risk-moderate-bg', text: 'text-risk-moderate' },
    low: { bg: 'bg-risk-low-bg', text: 'text-risk-low' },
  };
  const s = styles[accent];

  return (
    <div className={`rounded-xl bg-card border border-border p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow animate-fade-in ${urgent ? 'ring-2 ring-risk-high/30' : ''}`}>
      <div className={`rounded-lg p-3 ${s.bg}`}>
        <Icon className={s.text} size={22} />
      </div>
      <div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
      </div>
    </div>
  );
}
