import { usePatients } from '@/contexts/PatientContext';
import { useNavigate } from 'react-router-dom';
import {
  Heart, ShieldCheck, ShieldAlert, ShieldX, Activity,
  CalendarCheck, Info, ArrowRight, HelpCircle
} from 'lucide-react';
import RiskBadge from './RiskBadge';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const medicalTerms: Record<string, string> = {
  'Hypercalcemia': 'Higher than normal calcium levels in the blood.',
  'CEA': 'Carcinoembryonic Antigen – a protein measured in blood tests.',
  'CRP': 'C-Reactive Protein – indicates inflammation in the body.',
  'ESR': 'Erythrocyte Sedimentation Rate – measures inflammation.',
  'WBC': 'White Blood Cell count – helps fight infections.',
  'Hemoglobin': 'A protein in red blood cells that carries oxygen.',
  'PNS': 'Paraneoplastic Syndrome – conditions triggered by the immune system.',
  'Risk Score': 'A number calculated from your symptoms and tests. Higher means more attention may be needed.',
};

export default function PatientDashboard() {
  const { patients, stats } = usePatients();
  const navigate = useNavigate();

  const myRecords = patients;
  const latestRecord = myRecords.length > 0 ? myRecords[0] : null;

  const riskExplanation = {
    low: {
      icon: ShieldCheck,
      title: 'You\'re Doing Well',
      description: 'Based on the information you shared, everything looks reassuring. Keep up your healthy habits and regular check-ups — you\'re on the right track.',
      color: 'text-risk-low',
      bg: 'bg-risk-low-bg',
      border: 'border-risk-low/20',
      emoji: '💚',
    },
    moderate: {
      icon: ShieldAlert,
      title: 'A Few Things to Watch',
      description: 'Some areas may benefit from a closer look. This doesn\'t mean anything is wrong — your doctor may suggest a few follow-up steps to be thorough.',
      color: 'text-risk-moderate',
      bg: 'bg-risk-moderate-bg',
      border: 'border-risk-moderate/20',
      emoji: '💛',
    },
    high: {
      icon: ShieldX,
      title: 'Your Doctor Should Review This',
      description: 'Some factors were flagged for your doctor\'s attention. This is a precaution — early conversations with your doctor help ensure the best care.',
      color: 'text-risk-high',
      bg: 'bg-risk-high-bg',
      border: 'border-risk-high/20',
      emoji: '🧡',
    },
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Welcome & Status Banner */}
        {latestRecord && (() => {
          const info = riskExplanation[latestRecord.riskLevel];
          return (
            <div className={`rounded-2xl p-6 border ${info.bg} ${info.border} animate-fade-in`}>
              <div className="flex items-start gap-4">
                <span className="text-2xl mt-0.5">{info.emoji}</span>
                <div className="flex-1">
                  <h2 className={`text-lg font-semibold ${info.color}`}>
                    {info.title}
                  </h2>
                  <p className="text-sm text-foreground/70 mt-1.5 leading-relaxed max-w-xl">
                    {info.description}
                  </p>
                  <div className="flex items-center gap-3 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-xs rounded-lg"
                      onClick={() => navigate(`/patient/${latestRecord.id}`)}
                    >
                      <Activity size={12} />
                      View Your Report
                      <ArrowRight size={12} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-accent rounded-lg p-2.5">
                <CalendarCheck className="text-primary" size={18} />
              </div>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Submissions</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{myRecords.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Total symptom reports filed</p>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-accent rounded-lg p-2.5">
                <Heart className="text-primary" size={18} />
              </div>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Symptoms Tracked</span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {myRecords.reduce((sum, r) => sum + r.symptoms.length, 0)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Total symptoms reported</p>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-accent rounded-lg p-2.5">
                <Activity className="text-primary" size={18} />
              </div>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Latest Status</span>
            </div>
            {latestRecord ? (
              <RiskBadge level={latestRecord.riskLevel} size="md" />
            ) : (
              <p className="text-sm text-muted-foreground">No assessment yet</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">Current risk assessment</p>
          </div>
        </div>

        {/* Your Symptoms Overview */}
        {latestRecord && (
          <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-in">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Info size={14} className="text-primary" />
              Your Reported Symptoms
              <MedicalTerm term="PNS">
                <HelpCircle size={12} className="text-muted-foreground cursor-help ml-1" />
              </MedicalTerm>
            </h3>
            <div className="flex flex-wrap gap-2">
              {latestRecord.symptoms.map(s => (
                <span key={s} className="px-3 py-1.5 bg-accent text-accent-foreground rounded-full text-sm font-medium">
                  {s}
                </span>
              ))}
            </div>
            {latestRecord.symptoms.length === 0 && (
              <p className="text-sm text-muted-foreground">No symptoms were reported.</p>
            )}
          </div>
        )}

        {/* Medical Terms Guide */}
        <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-fade-in">
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <HelpCircle size={14} className="text-primary" />
            Understanding Medical Terms
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {Object.entries(medicalTerms).map(([term, explanation]) => (
              <div key={term} className="flex items-start gap-2 p-2 rounded-lg bg-muted/50">
                <span className="text-xs font-bold text-primary min-w-[80px]">{term}</span>
                <span className="text-xs text-muted-foreground">{explanation}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reassuring Disclaimer */}
        <div className="rounded-xl bg-accent/50 border border-border p-4 flex items-start gap-3">
          <span className="text-base mt-0.5">🤝</span>
          <p className="text-xs text-muted-foreground leading-relaxed">
            <strong className="text-foreground font-medium">You're in good hands.</strong> These results are designed to support your doctor in giving you the best care.
            They are for awareness only and are always reviewed by a medical professional before any decisions are made.
          </p>
        </div>
      </div>
    </TooltipProvider>
  );
}

function MedicalTerm({ term, children }: { term: string; children: React.ReactNode }) {
  const terms: Record<string, string> = {
    'Risk Score': 'A number calculated from your symptoms and tests. Higher means more attention may be needed.',
    'PNS': 'Paraneoplastic Syndrome – conditions sometimes triggered by the immune system response to tumors.',
    'CEA': 'A blood protein that can be elevated in certain conditions.',
    'CRP': 'C-Reactive Protein – a marker of inflammation.',
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent className="max-w-[240px] text-xs">
        <p><strong>{term}:</strong> {terms[term] || 'Medical term used in clinical assessments.'}</p>
      </TooltipContent>
    </Tooltip>
  );
}
