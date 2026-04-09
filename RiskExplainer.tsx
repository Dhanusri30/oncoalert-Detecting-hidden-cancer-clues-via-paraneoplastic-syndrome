import { useAuth } from '@/contexts/AuthContext';
import type { PatientData } from '@/types/patient';
import {
  Brain, Calendar, Stethoscope, FlaskConical, Activity,
  AlertTriangle, ChevronRight, HelpCircle, Shield
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Props {
  patient: PatientData;
}

interface FactorGroup {
  label: string;
  icon: typeof Brain;
  items: string[];
  weight: number; // 0-100 contribution percentage
  color: string;
  bgColor: string;
}

export default function RiskExplainer({ patient }: Props) {
  const { role } = useAuth();
  const isDoctor = role === 'doctor';

  const groups = categorizeFactors(patient);
  const maxWeight = Math.max(...groups.map(g => g.weight), 1);

  return (
    <TooltipProvider>
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <Brain className="text-primary" size={16} />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              Why This Risk Level?
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle size={13} className="text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="max-w-[260px] text-xs">
                  {isDoctor
                    ? 'Breakdown of weighted factors from the risk engine including symptoms, PNS indicators, lab anomalies, and demographics.'
                    : 'This shows the main reasons for your risk assessment in simple terms. Your doctor will review these with you.'}
                </TooltipContent>
              </Tooltip>
            </h2>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold ${
            patient.riskLevel === 'high' ? 'bg-risk-high-bg text-risk-high'
            : patient.riskLevel === 'moderate' ? 'bg-risk-moderate-bg text-risk-moderate'
            : 'bg-risk-low-bg text-risk-low'
          }`}>
            Score: {patient.riskScore}
          </div>
        </div>

        <p className="text-xs text-muted-foreground mb-5 ml-[42px]">
          {isDoctor
            ? 'Weighted factor analysis from the prediction model'
            : 'Here\'s what contributed to your assessment — explained simply'}
        </p>

        {/* Factor Groups */}
        <div className="space-y-4">
          {groups.filter(g => g.items.length > 0).map((group) => (
            <div key={group.label} className="space-y-2">
              <div className="flex items-center gap-2">
                <group.icon size={14} className={group.color} />
                <span className="text-sm font-medium text-foreground">{group.label}</span>
                <span className="text-[10px] text-muted-foreground ml-auto font-mono">
                  {isDoctor ? `${group.weight.toFixed(0)}% weight` : `${group.items.length} factor${group.items.length > 1 ? 's' : ''}`}
                </span>
              </div>

              {/* Contribution bar */}
              <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${group.bgColor}`}
                  style={{ width: `${Math.max((group.weight / maxWeight) * 100, 6)}%` }}
                />
              </div>

              {/* Items */}
              <div className="space-y-1 pl-5">
                {group.items.map((item, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <ChevronRight size={10} className="text-muted-foreground mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground leading-relaxed">
                      {isDoctor ? item : simplifyFactor(item)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Patient reassurance footer */}
        {!isDoctor && (
          <div className="mt-5 pt-4 border-t border-border flex items-start gap-2.5">
            <Shield size={14} className="text-primary mt-0.5 flex-shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              This assessment helps your doctor understand your health profile. It is <strong className="text-foreground font-medium">not a diagnosis</strong> — your doctor will review everything and guide your next steps.
            </p>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}

function categorizeFactors(patient: PatientData): FactorGroup[] {
  const factors = patient.riskFactors;
  const totalFactors = factors.length || 1;

  const age = factors.filter(f => f.toLowerCase().includes('age'));
  const symptoms = factors.filter(f =>
    f.toLowerCase().includes('symptom') && !f.toLowerCase().includes('concurrent')
  );
  const compound = factors.filter(f =>
    f.toLowerCase().includes('concurrent') || f.toLowerCase().includes('multiple symptoms')
  );
  const pns = factors.filter(f => f.toLowerCase().includes('paraneoplastic') || f.toLowerCase().includes('pns'));
  const labs = factors.filter(f =>
    f.toLowerCase().includes('abnormal') || f.toLowerCase().includes('elevated') || f.toLowerCase().includes('low ')
  );
  const anomaly = factors.filter(f => f.toLowerCase().includes('anomaly'));

  const calcWeight = (items: string[]) => (items.length / totalFactors) * 100;

  return [
    {
      label: 'Symptoms',
      icon: Stethoscope,
      items: [...symptoms, ...compound],
      weight: calcWeight([...symptoms, ...compound]),
      color: 'text-risk-moderate',
      bgColor: 'bg-risk-moderate',
    },
    {
      label: 'PNS Indicators',
      icon: AlertTriangle,
      items: pns,
      weight: calcWeight(pns),
      color: 'text-risk-high',
      bgColor: 'bg-risk-high',
    },
    {
      label: 'Lab Values',
      icon: FlaskConical,
      items: labs,
      weight: calcWeight(labs),
      color: 'text-primary',
      bgColor: 'bg-primary',
    },
    {
      label: 'Demographics',
      icon: Calendar,
      items: age,
      weight: calcWeight(age),
      color: 'text-muted-foreground',
      bgColor: 'bg-muted-foreground',
    },
    {
      label: 'Statistical Anomalies',
      icon: Activity,
      items: anomaly,
      weight: calcWeight(anomaly),
      color: 'text-chart-5',
      bgColor: 'bg-chart-5',
    },
  ];
}

function simplifyFactor(factor: string): string {
  // Make medical language patient-friendly
  return factor
    .replace(/Paraneoplastic indicator:/i, 'Immune-related sign:')
    .replace(/High-risk symptom:/i, 'Important symptom:')
    .replace(/Abnormal WBC:.*/i, 'Your white blood cell count is outside the normal range')
    .replace(/Low hemoglobin:.*/i, 'Your hemoglobin level is lower than typical')
    .replace(/Elevated CRP:.*/i, 'A marker of inflammation is higher than usual')
    .replace(/Elevated ESR:.*/i, 'An inflammation marker is above normal')
    .replace(/Elevated CEA:.*/i, 'A protein level that doctors monitor is elevated')
    .replace(/Elevated AFP:.*/i, 'A blood protein level is higher than expected')
    .replace(/Elevated CA-125:.*/i, 'A monitored protein level is elevated')
    .replace(/Elevated PSA:.*/i, 'A prostate-related marker is above normal')
    .replace(/Abnormal platelet count:.*/i, 'Your platelet count is outside the normal range')
    .replace(/Statistical anomaly detection:.*/i, 'Some lab values show unusual patterns')
    .replace(/Significantly elevated age-related risk/i, 'Age is a factor in this assessment')
    .replace(/Elevated age-related risk/i, 'Age is considered in the assessment')
    .replace(/Moderate age-related risk/i, 'Age is noted as a minor factor')
    .replace(/Multiple concurrent symptoms.*/i, 'Having several symptoms together is significant')
    .replace(/Multiple symptoms reported.*/i, 'Multiple symptoms were reported')
    .replace(/Multiple PNS indicators.*/i, 'Multiple immune-related signs were found');
}
