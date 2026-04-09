import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatients } from '@/contexts/PatientContext';
import { useAuth } from '@/contexts/AuthContext';
import { SYMPTOM_OPTIONS, PNS_OPTIONS, type Gender, type PatientFormInput } from '@/types/patient';
import { DATASET_OPTIONS, type DatasetType, extractMedicalValues, PNS_TOOLTIPS, type ExtractedValue } from '@/lib/reportAnalysis';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { CheckCircle2, ChevronRight, ChevronLeft, Info, AlertTriangle, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

type Step = 'basic' | 'symptoms' | 'lab' | 'review';

export default function PatientForm() {
  const navigate = useNavigate();
  const { addPatient } = usePatients();
  const { role, user } = useAuth();
  const isDoctor = role === 'doctor';
  const [step, setStep] = useState<Step>('basic');
  const [submitting, setSubmitting] = useState(false);

  const STEPS: { key: Step; label: string }[] = isDoctor
    ? [
        { key: 'basic', label: 'Basic Info' },
        { key: 'symptoms', label: 'Symptoms & PNS' },
        { key: 'lab', label: 'Lab Values' },
        { key: 'review', label: 'Review' },
      ]
    : [
        { key: 'basic', label: 'Basic Info' },
        { key: 'symptoms', label: 'Symptoms' },
        { key: 'review', label: 'Review' },
      ];

  const [form, setForm] = useState<PatientFormInput>({
    name: '',
    age: 0,
    gender: 'male',
    symptoms: [],
    pnsIndicators: [],
    labValues: {},
    medicalReport: null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedDataset, setSelectedDataset] = useState<DatasetType | ''>('');
  const [extractedValues, setExtractedValues] = useState<ExtractedValue[]>([]);
  const [reportAnalyzed, setReportAnalyzed] = useState(false);

  const stepIndex = STEPS.findIndex(s => s.key === step);

  const toggleArrayItem = (field: 'symptoms' | 'pnsIndicators', item: string) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item],
    }));
  };

  const setLabValue = (key: string, value: string) => {
    setForm(prev => ({
      ...prev,
      labValues: {
        ...prev.labValues,
        [key]: value === '' ? undefined : parseFloat(value),
      },
    }));
  };

  const validateStep = (): boolean => {
    const errs: Record<string, string> = {};
    if (step === 'basic') {
      if (!form.name.trim()) errs.name = 'Patient name is required';
      if (form.name.length > 100) errs.name = 'Name must be under 100 characters';
      if (!form.age || form.age < 1 || form.age > 150) errs.age = 'Valid age (1-150) is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const nextStep = () => {
    if (!validateStep()) return;
    const idx = stepIndex + 1;
    if (idx < STEPS.length) setStep(STEPS[idx].key);
  };

  const prevStep = () => {
    const idx = stepIndex - 1;
    if (idx >= 0) setStep(STEPS[idx].key);
  };

  // Handle report file analysis
  const handleAnalyzeReport = async () => {
    if (!form.medicalReport || !selectedDataset) {
      toast.error('Please select a dataset type and upload a report');
      return;
    }
    try {
      const text = await form.medicalReport.text();
      const values = extractMedicalValues(text, selectedDataset);
      setExtractedValues(values);
      setReportAnalyzed(true);

      // Auto-suggest PNS indicators
      const suggestedPNS = values.flatMap(v => v.suggestedPNS).filter(Boolean);
      if (suggestedPNS.length > 0) {
        setForm(prev => ({
          ...prev,
          pnsIndicators: [...new Set([...prev.pnsIndicators, ...suggestedPNS])],
        }));
        toast.success(`Extracted ${values.length} values, suggested ${suggestedPNS.length} PNS indicators`);
      } else {
        toast.info(`Extracted ${values.length} values from report`);
      }
    } catch {
      toast.error('Failed to parse the report file');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateStep()) return;
    setSubmitting(true);

    try {
      // If patient, clear PNS indicators
      const submitData = isDoctor ? form : { ...form, pnsIndicators: [] };
      const record = await addPatient(submitData);

      // Log PNS audit if doctor modified PNS indicators
      if (isDoctor && form.pnsIndicators.length > 0 && user) {
        await supabase.from('pns_audit_log').insert({
          doctor_user_id: user.id,
          patient_record_id: record.id,
          action: 'pns_selection',
          pns_indicators: form.pnsIndicators,
        });
      }

      toast.success(`Patient ${record.name} added with ${record.riskLevel} risk level`);
      navigate(`/patient/${record.id}`);
    } catch {
      toast.error('Failed to add patient. Please try again.');
      setSubmitting(false);
    }
  };

  const labFields = [
    { key: 'wbc', label: 'WBC (x10³/µL)', normal: '4-11' },
    { key: 'hemoglobin', label: 'Hemoglobin (g/dL)', normal: '12-17' },
    { key: 'platelets', label: 'Platelets (x10³/µL)', normal: '150-400' },
    { key: 'crp', label: 'CRP (mg/L)', normal: '<10' },
    { key: 'esr', label: 'ESR (mm/hr)', normal: '<20' },
    { key: 'cea', label: 'CEA (ng/mL)', normal: '<5' },
    { key: 'afp', label: 'AFP (ng/mL)', normal: '<10' },
    { key: 'ca125', label: 'CA-125 (U/mL)', normal: '<35' },
    { key: 'psa', label: 'PSA (ng/mL)', normal: '<4' },
  ];

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                  i < stepIndex
                    ? 'bg-primary text-primary-foreground'
                    : i === stepIndex
                    ? 'bg-primary text-primary-foreground ring-4 ring-accent'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {i < stepIndex ? <CheckCircle2 size={18} /> : i + 1}
              </div>
              <span className="text-xs mt-1.5 text-muted-foreground font-medium hidden sm:block">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-8 sm:w-16 lg:w-24 h-0.5 mx-2 ${i < stepIndex ? 'bg-primary' : 'bg-border'}`} />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="bg-card rounded-xl border border-border p-6 shadow-sm animate-fade-in">
          {/* Step 1: Basic Info */}
          {step === 'basic' && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-foreground">Patient Information</h2>
              <p className="text-sm text-muted-foreground">Enter the patient's basic demographic information.</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Patient Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Full name"
                    maxLength={100}
                    className="w-full px-4 py-2.5 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Age *</label>
                    <input
                      type="number"
                      value={form.age || ''}
                      onChange={e => setForm(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
                      placeholder="Age"
                      min={1}
                      max={150}
                      className="w-full px-4 py-2.5 rounded-lg bg-background border border-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    {errors.age && <p className="text-xs text-destructive mt-1">{errors.age}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Gender *</label>
                    <select
                      value={form.gender}
                      onChange={e => setForm(prev => ({ ...prev, gender: e.target.value as Gender }))}
                      className="w-full px-4 py-2.5 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Medical Report Upload - Doctor Only with Dataset Selection */}
                {isDoctor && (
                  <div className="space-y-3 p-4 rounded-lg border border-border bg-muted/30">
                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <FileText size={16} className="text-primary" />
                      Medical Report Analysis
                    </h3>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1.5">Dataset Type *</label>
                      <select
                        value={selectedDataset}
                        onChange={e => { setSelectedDataset(e.target.value as DatasetType); setReportAnalyzed(false); }}
                        className="w-full px-4 py-2.5 rounded-lg bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                      >
                        <option value="">Select dataset type...</option>
                        {DATASET_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1.5">Upload Report (PDF/CSV)</label>
                      <input
                        type="file"
                        accept=".pdf,.csv,.txt,.jpg,.jpeg,.png"
                        onChange={e => { setForm(prev => ({ ...prev, medicalReport: e.target.files?.[0] || null })); setReportAnalyzed(false); }}
                        className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-accent file:text-accent-foreground hover:file:bg-accent/80"
                      />
                    </div>

                    {form.medicalReport && selectedDataset && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAnalyzeReport}
                        disabled={reportAnalyzed}
                        className="gap-1.5"
                      >
                        {reportAnalyzed ? <><CheckCircle2 size={14} /> Analyzed</> : 'Analyze Report'}
                      </Button>
                    )}

                    {/* Extracted Values Display */}
                    {reportAnalyzed && extractedValues.length > 0 && (
                      <div className="space-y-2 mt-2">
                        <p className="text-xs font-medium text-foreground">Extracted Values:</p>
                        {extractedValues.map((ev, i) => (
                          <div key={i} className={`flex items-center justify-between px-3 py-2 rounded-md text-xs ${
                            ev.isAbnormal ? 'bg-risk-high-bg text-risk-high' : 'bg-risk-low-bg text-risk-low'
                          }`}>
                            <span>{ev.description}: <strong>{ev.value}</strong></span>
                            {ev.suggestedPNS.length > 0 && (
                              <span className="font-medium">→ {ev.suggestedPNS.join(', ')}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Patient can still upload but without analysis */}
                {!isDoctor && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Medical Report (optional)</label>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={e => setForm(prev => ({ ...prev, medicalReport: e.target.files?.[0] || null }))}
                      className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-accent file:text-accent-foreground hover:file:bg-accent/80"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Symptoms & PNS */}
          {step === 'symptoms' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Symptoms</h2>
                <p className="text-sm text-muted-foreground mt-1">Select all symptoms {isDoctor ? 'the patient is' : 'you are'} experiencing.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                  {SYMPTOM_OPTIONS.map(symptom => (
                    <label
                      key={symptom}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${
                        form.symptoms.includes(symptom)
                          ? 'bg-accent border-primary/30 text-foreground'
                          : 'bg-background border-input text-muted-foreground hover:bg-accent/50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={form.symptoms.includes(symptom)}
                        onChange={() => toggleArrayItem('symptoms', symptom)}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                        form.symptoms.includes(symptom) ? 'bg-primary border-primary' : 'border-input'
                      }`}>
                        {form.symptoms.includes(symptom) && (
                          <CheckCircle2 className="text-primary-foreground" size={12} />
                        )}
                      </div>
                      <span className="text-sm">{symptom}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* PNS Section - Doctor Only */}
              {isDoctor ? (
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Paraneoplastic Syndrome Indicators</h2>
                  <p className="text-sm text-muted-foreground mt-1">Select any PNS indicators identified. These are strong risk signals.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                    {PNS_OPTIONS.map(pns => (
                      <div key={pns} className="flex items-center gap-1">
                        <label
                          className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${
                            form.pnsIndicators.includes(pns)
                              ? 'bg-risk-high-bg border-risk-high/30 text-foreground'
                              : 'bg-background border-input text-muted-foreground hover:bg-accent/50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={form.pnsIndicators.includes(pns)}
                            onChange={() => toggleArrayItem('pnsIndicators', pns)}
                            className="sr-only"
                          />
                          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                            form.pnsIndicators.includes(pns) ? 'bg-risk-high border-risk-high' : 'border-input'
                          }`}>
                            {form.pnsIndicators.includes(pns) && (
                              <CheckCircle2 className="text-risk-high-foreground" size={12} />
                            )}
                          </div>
                          <span className="text-sm flex-1">{pns}</span>
                        </label>
                        {PNS_TOOLTIPS[pns] && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button type="button" className="p-1 text-muted-foreground hover:text-foreground">
                                <Info size={14} />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="right" className="max-w-[250px] text-xs">
                              {PNS_TOOLTIPS[pns]}
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-lg bg-accent/50 border border-border p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={18} className="text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">PNS Indicators</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Paraneoplastic Syndrome (PNS) indicators are assessed by medical professionals only. 
                        Your doctor will evaluate these indicators during your consultation.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Lab Values - Doctor Only */}
          {step === 'lab' && isDoctor && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-foreground">Laboratory Values</h2>
              <p className="text-sm text-muted-foreground">Enter available lab results. All fields are optional.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {labFields.map(field => (
                  <div key={field.key}>
                    <label className="block text-sm font-medium text-foreground mb-1">{field.label}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={(form.labValues as Record<string, number | undefined>)[field.key] ?? ''}
                      onChange={e => setLabValue(field.key, e.target.value)}
                      placeholder={`Normal: ${field.normal}`}
                      className="w-full px-3 py-2 rounded-lg bg-background border border-input text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {step === 'review' && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-foreground">Review & Submit</h2>
              <p className="text-sm text-muted-foreground">Review the {isDoctor ? 'patient' : ''} data before submitting for risk analysis.</p>

              <div className="space-y-4">
                <div className="rounded-lg bg-muted/50 p-4">
                  <h3 className="text-sm font-semibold text-foreground mb-2">Basic Information</h3>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Name:</span>
                      <p className="font-medium text-foreground">{form.name || '—'}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Age:</span>
                      <p className="font-medium text-foreground">{form.age || '—'}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Gender:</span>
                      <p className="font-medium text-foreground capitalize">{form.gender}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-muted/50 p-4">
                  <h3 className="text-sm font-semibold text-foreground mb-2">
                    Symptoms ({form.symptoms.length})
                  </h3>
                  {form.symptoms.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {form.symptoms.map(s => (
                        <span key={s} className="px-2.5 py-1 bg-accent text-accent-foreground rounded-full text-xs font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No symptoms selected</p>
                  )}
                </div>

                {isDoctor && (
                  <div className="rounded-lg bg-muted/50 p-4">
                    <h3 className="text-sm font-semibold text-foreground mb-2">
                      PNS Indicators ({form.pnsIndicators.length})
                    </h3>
                    {form.pnsIndicators.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {form.pnsIndicators.map(p => (
                          <span key={p} className="px-2.5 py-1 bg-risk-high-bg text-risk-high rounded-full text-xs font-medium">
                            {p}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">None identified</p>
                    )}
                  </div>
                )}

                {isDoctor && (
                  <div className="rounded-lg bg-muted/50 p-4">
                    <h3 className="text-sm font-semibold text-foreground mb-2">Lab Values</h3>
                    {Object.entries(form.labValues).filter(([, v]) => v !== undefined).length > 0 ? (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                        {Object.entries(form.labValues)
                          .filter(([, v]) => v !== undefined)
                          .map(([k, v]) => (
                            <div key={k} className="text-sm">
                              <span className="text-muted-foreground uppercase text-xs">{k}:</span>
                              <p className="font-mono font-medium text-foreground">{v}</p>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No lab values entered</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={stepIndex === 0}
            className="gap-1.5"
          >
            <ChevronLeft size={16} />
            Back
          </Button>

          {step === 'review' ? (
            <Button type="submit" disabled={submitting} className="gap-1.5">
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  Submit & Analyze
                  <CheckCircle2 size={16} />
                </>
              )}
            </Button>
          ) : (
            <Button type="button" onClick={nextStep} className="gap-1.5">
              Next
              <ChevronRight size={16} />
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
