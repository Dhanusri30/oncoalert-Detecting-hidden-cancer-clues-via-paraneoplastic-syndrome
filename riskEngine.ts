import { type PatientFormInput, type RiskLevel, type PatientData } from '@/types/patient';
import { detectAnomalies } from '@/lib/reportAnalysis';

interface RiskResult {
  riskLevel: RiskLevel;
  riskScore: number;
  riskFactors: string[];
  recommendations: string[];
  anomalyScore?: number;
  anomalies?: string[];
}

export function evaluateRisk(input: PatientFormInput): RiskResult {
  let score = 0;
  const factors: string[] = [];
  const recommendations: string[] = [];

  // Age factor
  if (input.age >= 70) {
    score += 3;
    factors.push(`Age ${input.age}: Significantly elevated age-related risk`);
  } else if (input.age >= 60) {
    score += 2;
    factors.push(`Age ${input.age}: Elevated age-related risk`);
  } else if (input.age >= 50) {
    score += 1;
    factors.push(`Age ${input.age}: Moderate age-related risk`);
  }

  // Symptoms scoring
  const highRiskSymptoms = ['Unexplained weight loss', 'Unexplained bleeding', 'Lumps or masses'];
  const moderateRiskSymptoms = ['Persistent fatigue', 'Chronic pain', 'Persistent cough', 'Night sweats'];

  input.symptoms.forEach(symptom => {
    if (highRiskSymptoms.includes(symptom)) {
      score += 2;
      factors.push(`High-risk symptom: ${symptom}`);
    } else if (moderateRiskSymptoms.includes(symptom)) {
      score += 1;
      factors.push(`Notable symptom: ${symptom}`);
    } else {
      score += 0.5;
      factors.push(`Symptom reported: ${symptom}`);
    }
  });

  // Multiple symptoms compound risk
  if (input.symptoms.length >= 4) {
    score += 2;
    factors.push(`Multiple concurrent symptoms (${input.symptoms.length}) increase risk`);
  } else if (input.symptoms.length >= 2) {
    score += 1;
    factors.push(`Multiple symptoms reported (${input.symptoms.length})`);
  }

  // PNS indicators are strong signals
  input.pnsIndicators.forEach(pns => {
    score += 3;
    factors.push(`Paraneoplastic indicator: ${pns}`);
  });

  if (input.pnsIndicators.length >= 2) {
    score += 2;
    factors.push(`Multiple PNS indicators significantly elevate risk`);
  }

  // Lab values evaluation
  const lab = input.labValues;
  if (lab.wbc !== undefined) {
    if (lab.wbc > 11 || lab.wbc < 4) {
      score += 1;
      factors.push(`Abnormal WBC: ${lab.wbc} (normal: 4-11 x10³/µL)`);
    }
  }
  if (lab.hemoglobin !== undefined) {
    if (lab.hemoglobin < 12) {
      score += 1;
      factors.push(`Low hemoglobin: ${lab.hemoglobin} g/dL (may indicate anemia)`);
    }
  }
  if (lab.platelets !== undefined) {
    if (lab.platelets > 400 || lab.platelets < 150) {
      score += 1;
      factors.push(`Abnormal platelet count: ${lab.platelets} x10³/µL`);
    }
  }
  if (lab.crp !== undefined && lab.crp > 10) {
    score += 1;
    factors.push(`Elevated CRP: ${lab.crp} mg/L (indicates inflammation)`);
  }
  if (lab.esr !== undefined && lab.esr > 20) {
    score += 1;
    factors.push(`Elevated ESR: ${lab.esr} mm/hr`);
  }
  if (lab.cea !== undefined && lab.cea > 5) {
    score += 2;
    factors.push(`Elevated CEA: ${lab.cea} ng/mL (tumor marker)`);
  }
  if (lab.afp !== undefined && lab.afp > 10) {
    score += 2;
    factors.push(`Elevated AFP: ${lab.afp} ng/mL (tumor marker)`);
  }
  if (lab.ca125 !== undefined && lab.ca125 > 35) {
    score += 2;
    factors.push(`Elevated CA-125: ${lab.ca125} U/mL (tumor marker)`);
  }
  if (lab.psa !== undefined && lab.psa > 4) {
    score += 2;
    factors.push(`Elevated PSA: ${lab.psa} ng/mL (prostate marker)`);
  }

  // Anomaly detection (Isolation Forest-inspired z-score analysis)
  const { anomalyScore, anomalies } = detectAnomalies(input.labValues as Record<string, number | undefined>);
  if (anomalyScore > 2) {
    score += 3;
    factors.push(`Statistical anomaly detection: High anomaly score (${anomalyScore.toFixed(1)})`);
  } else if (anomalyScore > 1.5) {
    score += 1;
    factors.push(`Statistical anomaly detection: Moderate anomaly score (${anomalyScore.toFixed(1)})`);
  }

  // Determine risk level (Decision Tree classification)
  let riskLevel: RiskLevel;
  if (score >= 8) {
    riskLevel = 'high';
  } else if (score >= 4) {
    riskLevel = 'moderate';
  } else {
    riskLevel = 'low';
  }

  // Generate recommendations
  if (riskLevel === 'high') {
    recommendations.push('Urgent oncology referral recommended');
    recommendations.push('Comprehensive imaging studies (CT/PET scan) advised');
    recommendations.push('Complete tumor marker panel should be ordered');
    recommendations.push('Biopsy may be required based on imaging results');
    recommendations.push('Schedule follow-up within 1 week');
  } else if (riskLevel === 'moderate') {
    recommendations.push('Schedule oncology consultation within 2 weeks');
    recommendations.push('Additional diagnostic tests recommended');
    recommendations.push('Monitor symptoms and report any changes');
    recommendations.push('Consider imaging studies based on symptom profile');
    recommendations.push('Schedule follow-up within 2-4 weeks');
  } else {
    recommendations.push('Continue routine health screening');
    recommendations.push('Maintain regular check-up schedule');
    recommendations.push('Report any new or worsening symptoms promptly');
    recommendations.push('Follow age-appropriate cancer screening guidelines');
  }

  return {
    riskLevel,
    riskScore: Math.round(score * 10) / 10,
    riskFactors: factors,
    recommendations,
    anomalyScore,
    anomalies,
  };
}

export function generatePatientId(): string {
  const prefix = 'OA';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function createPatientRecord(input: PatientFormInput): Promise<PatientData> {
  const risk = evaluateRisk(input);
  let medicalReport: { name: string; type: string; dataUrl: string; size: number } | undefined;

  if (input.medicalReport) {
    const dataUrl = await fileToDataUrl(input.medicalReport);
    medicalReport = {
      name: input.medicalReport.name,
      type: input.medicalReport.type,
      dataUrl,
      size: input.medicalReport.size,
    };
  }

  return {
    id: generatePatientId(),
    name: input.name,
    age: input.age,
    gender: input.gender,
    symptoms: input.symptoms,
    pnsIndicators: input.pnsIndicators,
    labValues: input.labValues,
    medicalReportName: input.medicalReport?.name,
    medicalReport,
    submittedAt: new Date().toISOString(),
    ...risk,
  };
}
