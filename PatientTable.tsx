import { usePatients } from '@/contexts/PatientContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import RiskBadge from './RiskBadge';
import { ChevronRight, Search, Download, Eye, ClipboardList } from 'lucide-react';
import { useState } from 'react';
import { downloadCSV } from '@/lib/csvUtils';
import type { RiskLevel } from '@/types/patient';
import { Button } from '@/components/ui/button';

export default function PatientTable() {
  const { patients } = usePatients();
  const { role } = useAuth();
  const navigate = useNavigate();
  const isDoctor = role === 'doctor';
  const [search, setSearch] = useState('');
  const [filterRisk, setFilterRisk] = useState<RiskLevel | 'all'>('all');

  const filtered = patients.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = filterRisk === 'all' || p.riskLevel === filterRisk;
    return matchesSearch && matchesRisk;
  });

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm animate-fade-in">
      <div className="p-4 border-b border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">{isDoctor ? 'Patient Records' : 'My Reports'}</h2>
          <p className="text-sm text-muted-foreground">{filtered.length} patient{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
            <input
              type="text"
              placeholder="Search patients..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-lg bg-background border border-input text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <select
            value={filterRisk}
            onChange={e => setFilterRisk(e.target.value as RiskLevel | 'all')}
            className="px-3 py-2 rounded-lg bg-background border border-input text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Risks</option>
            <option value="low">Low</option>
            <option value="moderate">Moderate</option>
            <option value="high">High</option>
          </select>
          <button
            onClick={() => downloadCSV(patients)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            title="Export all patients as CSV"
          >
            <Download size={14} />
            <span className="hidden sm:inline">CSV</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Patient</th>
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Age/Gender</th>
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3 hidden md:table-cell">Symptoms</th>
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3">Risk</th>
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Score</th>
              <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 py-3 hidden md:table-cell">Date</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map(patient => (
              <tr
                key={patient.id}
                className="hover:bg-accent/50 cursor-pointer transition-colors"
                onClick={() => navigate(`/patient/${patient.id}`)}
              >
                <td className="px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{patient.name}</p>
                    <p className="text-xs text-muted-foreground">{patient.id}</p>
                  </div>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <p className="text-sm text-foreground">{patient.age} / <span className="capitalize">{patient.gender}</span></p>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <p className="text-sm text-muted-foreground max-w-[200px] truncate">
                    {patient.symptoms.length > 0 ? patient.symptoms.slice(0, 2).join(', ') : 'None'}
                    {patient.symptoms.length > 2 && ` +${patient.symptoms.length - 2}`}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <RiskBadge level={patient.riskLevel} size="sm" />
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <span className="text-sm font-mono text-foreground">{patient.riskScore}</span>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <p className="text-sm text-muted-foreground">
                    {new Date(patient.submittedAt).toLocaleDateString()}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title={isDoctor ? 'Review Patient' : 'View Report'}>
                      {isDoctor ? <ClipboardList size={14} className="text-primary" /> : <Eye size={14} className="text-primary" />}
                    </Button>
                    <ChevronRight className="text-muted-foreground" size={14} />
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground text-sm">
                  No patients found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
