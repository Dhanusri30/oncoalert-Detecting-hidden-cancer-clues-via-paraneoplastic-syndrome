import React, { createContext, useContext, useState, useCallback } from 'react';
import { type PatientData, type PatientFormInput } from '@/types/patient';
import { createPatientRecord } from '@/lib/riskEngine';

interface PatientContextType {
  patients: PatientData[];
  addPatient: (input: PatientFormInput) => Promise<PatientData>;
  getPatient: (id: string) => PatientData | undefined;
  deletePatient: (id: string) => void;
  stats: {
    total: number;
    low: number;
    moderate: number;
    high: number;
  };
  alerts: PatientData[];
}

const PatientContext = createContext<PatientContextType | undefined>(undefined);

// Sample data for demo purposes
const SAMPLE_PATIENTS: PatientData[] = [
  {
    id: 'OA-DEMO001',
    name: 'James Mitchell',
    age: 67,
    gender: 'male',
    symptoms: ['Unexplained weight loss', 'Persistent fatigue', 'Chronic pain'],
    pnsIndicators: ['Hypercalcemia'],
    labValues: { wbc: 13.2, hemoglobin: 10.5, cea: 8.4, crp: 18 },
    submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    riskLevel: 'high',
    riskScore: 14.5,
    riskFactors: [
      'Age 67: Elevated age-related risk',
      'High-risk symptom: Unexplained weight loss',
      'Notable symptom: Persistent fatigue',
      'Notable symptom: Chronic pain',
      'Multiple concurrent symptoms (3) increase risk',
      'Paraneoplastic indicator: Hypercalcemia',
      'Abnormal WBC: 13.2',
      'Low hemoglobin: 10.5 g/dL',
      'Elevated CEA: 8.4 ng/mL (tumor marker)',
      'Elevated CRP: 18 mg/L',
    ],
    recommendations: [
      'Urgent oncology referral recommended',
      'Comprehensive imaging studies (CT/PET scan) advised',
      'Complete tumor marker panel should be ordered',
      'Biopsy may be required based on imaging results',
      'Schedule follow-up within 1 week',
    ],
  },
  {
    id: 'OA-DEMO002',
    name: 'Sarah Chen',
    age: 54,
    gender: 'female',
    symptoms: ['Persistent fatigue', 'Night sweats'],
    pnsIndicators: [],
    labValues: { hemoglobin: 11.8, esr: 25 },
    submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    riskLevel: 'moderate',
    riskScore: 5,
    riskFactors: [
      'Age 54: Moderate age-related risk',
      'Notable symptom: Persistent fatigue',
      'Notable symptom: Night sweats',
      'Multiple symptoms reported (2)',
      'Low hemoglobin: 11.8 g/dL',
      'Elevated ESR: 25 mm/hr',
    ],
    recommendations: [
      'Schedule oncology consultation within 2 weeks',
      'Additional diagnostic tests recommended',
      'Monitor symptoms and report any changes',
      'Consider imaging studies based on symptom profile',
      'Schedule follow-up within 2-4 weeks',
    ],
  },
  {
    id: 'OA-DEMO003',
    name: 'Robert Garcia',
    age: 42,
    gender: 'male',
    symptoms: ['Loss of appetite'],
    pnsIndicators: [],
    labValues: { wbc: 7.2, hemoglobin: 14.1 },
    submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    riskLevel: 'low',
    riskScore: 1.5,
    riskFactors: [
      'Symptom reported: Loss of appetite',
    ],
    recommendations: [
      'Continue routine health screening',
      'Maintain regular check-up schedule',
      'Report any new or worsening symptoms promptly',
      'Follow age-appropriate cancer screening guidelines',
    ],
  },
  {
    id: 'OA-DEMO004',
    name: 'Maria Rodriguez',
    age: 71,
    gender: 'female',
    symptoms: ['Unexplained weight loss', 'Difficulty swallowing', 'Persistent cough', 'Persistent fatigue'],
    pnsIndicators: ['Lambert-Eaton myasthenic syndrome', 'Dermatomyositis'],
    labValues: { wbc: 15.1, hemoglobin: 9.8, cea: 12.3, ca125: 48, crp: 32 },
    submittedAt: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000).toISOString(),
    riskLevel: 'high',
    riskScore: 19,
    riskFactors: [
      'Age 71: Significantly elevated age-related risk',
      'High-risk symptom: Unexplained weight loss',
      'Symptom reported: Difficulty swallowing',
      'Notable symptom: Persistent cough',
      'Notable symptom: Persistent fatigue',
      'Multiple concurrent symptoms (4) increase risk',
      'Paraneoplastic indicator: Lambert-Eaton myasthenic syndrome',
      'Paraneoplastic indicator: Dermatomyositis',
      'Multiple PNS indicators significantly elevate risk',
      'Abnormal WBC: 15.1',
      'Low hemoglobin: 9.8 g/dL',
      'Elevated CEA: 12.3 ng/mL (tumor marker)',
      'Elevated CA-125: 48 U/mL',
      'Elevated CRP: 32 mg/L',
    ],
    recommendations: [
      'Urgent oncology referral recommended',
      'Comprehensive imaging studies (CT/PET scan) advised',
      'Complete tumor marker panel should be ordered',
      'Biopsy may be required based on imaging results',
      'Schedule follow-up within 1 week',
    ],
  },
];

export function PatientProvider({ children }: { children: React.ReactNode }) {
  const [patients, setPatients] = useState<PatientData[]>(SAMPLE_PATIENTS);

  const addPatient = useCallback(async (input: PatientFormInput): Promise<PatientData> => {
    const record = await createPatientRecord(input);
    setPatients(prev => [record, ...prev]);
    return record;
  }, []);

  const getPatient = useCallback(
    (id: string) => patients.find(p => p.id === id),
    [patients]
  );

  const deletePatient = useCallback((id: string) => {
    setPatients(prev => prev.filter(p => p.id !== id));
  }, []);

  const stats = {
    total: patients.length,
    low: patients.filter(p => p.riskLevel === 'low').length,
    moderate: patients.filter(p => p.riskLevel === 'moderate').length,
    high: patients.filter(p => p.riskLevel === 'high').length,
  };

  const alerts = patients.filter(p => p.riskLevel === 'moderate' || p.riskLevel === 'high');

  return (
    <PatientContext.Provider value={{ patients, addPatient, getPatient, deletePatient, stats, alerts }}>
      {children}
    </PatientContext.Provider>
  );
}

export function usePatients() {
  const ctx = useContext(PatientContext);
  if (!ctx) throw new Error('usePatients must be used within PatientProvider');
  return ctx;
}
