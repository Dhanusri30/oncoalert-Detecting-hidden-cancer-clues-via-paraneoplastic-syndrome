import { usePatients } from '@/contexts/PatientContext';
import { AlertTriangle, X } from 'lucide-react';
import RiskBadge from './RiskBadge';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AlertPanel() {
  const { alerts } = usePatients();
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const navigate = useNavigate();

  const activeAlerts = alerts.filter(a => !dismissed.has(a.id));
  const highAlerts = activeAlerts.filter(a => a.riskLevel === 'high');
  const moderateAlerts = activeAlerts.filter(a => a.riskLevel === 'moderate');

  if (activeAlerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {highAlerts.length > 0 && (
        <div className="rounded-lg bg-risk-high-bg border border-risk-high/20 p-4 animate-slide-in">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="text-risk-high" size={18} />
            <h3 className="font-semibold text-risk-high text-sm">
              {highAlerts.length} High Risk Alert{highAlerts.length > 1 ? 's' : ''}
            </h3>
          </div>
          <div className="space-y-2">
            {highAlerts.map(patient => (
              <div
                key={patient.id}
                className="flex items-center justify-between bg-card rounded-md px-3 py-2 cursor-pointer hover:shadow-sm transition-shadow"
                onClick={() => navigate(`/patient/${patient.id}`)}
              >
                <div className="flex items-center gap-3">
                  <RiskBadge level="high" size="sm" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{patient.name}</p>
                    <p className="text-xs text-muted-foreground">Score: {patient.riskScore} · {patient.pnsIndicators.length} PNS indicators</p>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setDismissed(prev => new Set(prev).add(patient.id)); }}
                  className="text-muted-foreground hover:text-foreground p-1"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {moderateAlerts.length > 0 && (
        <div className="rounded-lg bg-risk-moderate-bg border border-risk-moderate/20 p-4 animate-slide-in">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="text-risk-moderate" size={18} />
            <h3 className="font-semibold text-risk-moderate text-sm">
              {moderateAlerts.length} Moderate Risk Alert{moderateAlerts.length > 1 ? 's' : ''}
            </h3>
          </div>
          <div className="space-y-2">
            {moderateAlerts.map(patient => (
              <div
                key={patient.id}
                className="flex items-center justify-between bg-card rounded-md px-3 py-2 cursor-pointer hover:shadow-sm transition-shadow"
                onClick={() => navigate(`/patient/${patient.id}`)}
              >
                <div className="flex items-center gap-3">
                  <RiskBadge level="moderate" size="sm" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{patient.name}</p>
                    <p className="text-xs text-muted-foreground">Score: {patient.riskScore}</p>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setDismissed(prev => new Set(prev).add(patient.id)); }}
                  className="text-muted-foreground hover:text-foreground p-1"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
