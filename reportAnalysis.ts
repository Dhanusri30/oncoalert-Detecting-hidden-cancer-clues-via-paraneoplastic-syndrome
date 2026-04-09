// Dataset types for report analysis
export const DATASET_OPTIONS = [
  { value: 'blood_test', label: 'Blood Test Dataset' },
  { value: 'hormonal', label: 'Hormonal Profile Dataset' },
  { value: 'neurological', label: 'Neurological Assessment Dataset' },
  { value: 'renal', label: 'Renal Function Dataset' },
  { value: 'metabolic', label: 'Metabolic / Biochemical Dataset' },
] as const;

export type DatasetType = typeof DATASET_OPTIONS[number]['value'];

// PNS tooltip descriptions
export const PNS_TOOLTIPS: Record<string, string> = {
  'Hypercalcemia': 'Detected via blood test – elevated serum calcium levels, often associated with squamous cell carcinomas',
  'Cushing syndrome': 'Diagnosed by clinician – abnormal cortisol production, linked to small cell lung cancer',
  'SIADH (Syndrome of inappropriate ADH)': 'Detected via electrolyte panel – sodium/water imbalance, common in lung cancers',
  'Lambert-Eaton myasthenic syndrome': 'Diagnosed by clinician – neuromuscular junction disorder, associated with small cell lung cancer',
  'Dermatomyositis': 'Diagnosed by clinician – inflammatory myopathy with skin involvement, linked to ovarian, lung, and GI cancers',
  'Acanthosis nigricans': 'Visual clinical diagnosis – dark skin patches, associated with gastric adenocarcinoma',
  'Trousseau syndrome': 'Detected via coagulation panel – migratory thrombophlebitis, linked to pancreatic and lung cancers',
  'Cerebellar degeneration': 'Diagnosed by neurological assessment – progressive ataxia, associated with ovarian and breast cancers',
  'Sensory neuropathy': 'Diagnosed by neurological assessment – peripheral nerve damage, linked to lung cancer',
  'Nephrotic syndrome': 'Detected via renal function tests – protein in urine, associated with lymphomas',
  'Polymyositis': 'Diagnosed by clinician – muscle inflammation, linked to lung, bladder, and GI cancers',
  'Hypertrophic osteoarthropathy': 'Detected via imaging/clinical exam – joint swelling, associated with lung cancer',
};

// Medical value extraction rules per dataset
interface ExtractionRule {
  keyword: string[];
  labKey: string;
  threshold: { high?: number; low?: number };
  suggestedPNS: string[];
  description: string;
}

const EXTRACTION_RULES: Record<DatasetType, ExtractionRule[]> = {
  blood_test: [
    {
      keyword: ['calcium', 'ca2+', 'serum calcium'],
      labKey: 'calcium',
      threshold: { high: 10.5 },
      suggestedPNS: ['Hypercalcemia'],
      description: 'High calcium level detected',
    },
    {
      keyword: ['wbc', 'white blood cell', 'leukocyte'],
      labKey: 'wbc',
      threshold: { high: 11, low: 4 },
      suggestedPNS: [],
      description: 'Abnormal WBC count',
    },
    {
      keyword: ['hemoglobin', 'hgb', 'hb'],
      labKey: 'hemoglobin',
      threshold: { low: 12 },
      suggestedPNS: [],
      description: 'Low hemoglobin – possible anemia',
    },
    {
      keyword: ['platelet', 'plt'],
      labKey: 'platelets',
      threshold: { high: 400, low: 150 },
      suggestedPNS: ['Trousseau syndrome'],
      description: 'Abnormal platelet count',
    },
    {
      keyword: ['crp', 'c-reactive protein'],
      labKey: 'crp',
      threshold: { high: 10 },
      suggestedPNS: [],
      description: 'Elevated CRP – inflammation marker',
    },
    {
      keyword: ['esr', 'sedimentation rate'],
      labKey: 'esr',
      threshold: { high: 20 },
      suggestedPNS: [],
      description: 'Elevated ESR',
    },
    {
      keyword: ['cea', 'carcinoembryonic'],
      labKey: 'cea',
      threshold: { high: 5 },
      suggestedPNS: [],
      description: 'Elevated CEA – tumor marker',
    },
    {
      keyword: ['afp', 'alpha-fetoprotein'],
      labKey: 'afp',
      threshold: { high: 10 },
      suggestedPNS: [],
      description: 'Elevated AFP – tumor marker',
    },
    {
      keyword: ['ca-125', 'ca125'],
      labKey: 'ca125',
      threshold: { high: 35 },
      suggestedPNS: [],
      description: 'Elevated CA-125 – tumor marker',
    },
    {
      keyword: ['psa', 'prostate specific'],
      labKey: 'psa',
      threshold: { high: 4 },
      suggestedPNS: [],
      description: 'Elevated PSA – prostate marker',
    },
  ],
  hormonal: [
    {
      keyword: ['cortisol'],
      labKey: 'cortisol',
      threshold: { high: 25 },
      suggestedPNS: ['Cushing syndrome'],
      description: 'Abnormal cortisol levels',
    },
    {
      keyword: ['acth', 'adrenocorticotropic'],
      labKey: 'acth',
      threshold: { high: 46 },
      suggestedPNS: ['Cushing syndrome'],
      description: 'Elevated ACTH',
    },
    {
      keyword: ['adh', 'antidiuretic', 'vasopressin'],
      labKey: 'adh',
      threshold: { high: 6 },
      suggestedPNS: ['SIADH (Syndrome of inappropriate ADH)'],
      description: 'Elevated ADH levels',
    },
  ],
  neurological: [
    {
      keyword: ['nerve conduction', 'ncv', 'emg'],
      labKey: 'ncv',
      threshold: { low: 40 },
      suggestedPNS: ['Sensory neuropathy', 'Lambert-Eaton myasthenic syndrome'],
      description: 'Abnormal nerve conduction',
    },
    {
      keyword: ['cerebellar', 'ataxia'],
      labKey: 'cerebellar',
      threshold: {},
      suggestedPNS: ['Cerebellar degeneration'],
      description: 'Cerebellar abnormality detected',
    },
  ],
  renal: [
    {
      keyword: ['creatinine'],
      labKey: 'creatinine',
      threshold: { high: 1.2 },
      suggestedPNS: ['Nephrotic syndrome'],
      description: 'Elevated creatinine',
    },
    {
      keyword: ['protein', 'albumin', 'proteinuria'],
      labKey: 'urine_protein',
      threshold: { high: 150 },
      suggestedPNS: ['Nephrotic syndrome'],
      description: 'Proteinuria detected',
    },
    {
      keyword: ['sodium', 'na+'],
      labKey: 'sodium',
      threshold: { low: 135 },
      suggestedPNS: ['SIADH (Syndrome of inappropriate ADH)'],
      description: 'Low sodium – possible SIADH',
    },
  ],
  metabolic: [
    {
      keyword: ['calcium', 'ca2+'],
      labKey: 'calcium',
      threshold: { high: 10.5 },
      suggestedPNS: ['Hypercalcemia'],
      description: 'Elevated calcium – metabolic panel',
    },
    {
      keyword: ['glucose', 'blood sugar'],
      labKey: 'glucose',
      threshold: { high: 126 },
      suggestedPNS: [],
      description: 'Elevated glucose',
    },
    {
      keyword: ['sodium', 'na+', 'electrolyte'],
      labKey: 'sodium',
      threshold: { low: 135 },
      suggestedPNS: ['SIADH (Syndrome of inappropriate ADH)'],
      description: 'Electrolyte imbalance detected',
    },
    {
      keyword: ['potassium', 'k+'],
      labKey: 'potassium',
      threshold: { high: 5.0, low: 3.5 },
      suggestedPNS: [],
      description: 'Abnormal potassium level',
    },
  ],
};

export interface ExtractedValue {
  labKey: string;
  value: number;
  description: string;
  suggestedPNS: string[];
  isAbnormal: boolean;
}

// Parse CSV content and extract values based on dataset type
export function extractMedicalValues(
  content: string,
  datasetType: DatasetType
): ExtractedValue[] {
  const rules = EXTRACTION_RULES[datasetType];
  const results: ExtractedValue[] = [];
  const lines = content.toLowerCase().split(/[\n\r,;|]+/);

  for (const rule of rules) {
    for (const line of lines) {
      const matchesKeyword = rule.keyword.some(kw => line.includes(kw));
      if (matchesKeyword) {
        // Extract numeric value from the line
        const numbers = line.match(/[\d]+\.?[\d]*/g);
        if (numbers && numbers.length > 0) {
          const value = parseFloat(numbers[numbers.length - 1]);
          if (!isNaN(value)) {
            let isAbnormal = false;
            if (rule.threshold.high !== undefined && value > rule.threshold.high) isAbnormal = true;
            if (rule.threshold.low !== undefined && value < rule.threshold.low) isAbnormal = true;

            results.push({
              labKey: rule.labKey,
              value,
              description: rule.description,
              suggestedPNS: isAbnormal ? rule.suggestedPNS : [],
              isAbnormal,
            });
            break; // Only take first match per rule
          }
        }
      }
    }
  }

  return results;
}

// Anomaly detection using statistical z-score approach (Isolation Forest simplified)
export function detectAnomalies(labValues: Record<string, number | undefined>): {
  anomalyScore: number;
  anomalies: string[];
} {
  // Reference ranges (mean and std dev for healthy population)
  const references: Record<string, { mean: number; std: number; unit: string }> = {
    wbc: { mean: 7.5, std: 2.0, unit: 'x10³/µL' },
    hemoglobin: { mean: 14.0, std: 1.5, unit: 'g/dL' },
    platelets: { mean: 275, std: 75, unit: 'x10³/µL' },
    crp: { mean: 3, std: 5, unit: 'mg/L' },
    esr: { mean: 10, std: 7, unit: 'mm/hr' },
    cea: { mean: 2.5, std: 1.5, unit: 'ng/mL' },
    afp: { mean: 5, std: 3, unit: 'ng/mL' },
    ca125: { mean: 17, std: 10, unit: 'U/mL' },
    psa: { mean: 2, std: 1.2, unit: 'ng/mL' },
  };

  const anomalies: string[] = [];
  let totalZScore = 0;
  let count = 0;

  for (const [key, value] of Object.entries(labValues)) {
    if (value === undefined || !references[key]) continue;
    const ref = references[key];
    const zScore = Math.abs((value - ref.mean) / ref.std);
    totalZScore += zScore;
    count++;

    if (zScore > 2) {
      anomalies.push(`${key.toUpperCase()}: ${value} ${ref.unit} (z-score: ${zScore.toFixed(1)} — highly anomalous)`);
    } else if (zScore > 1.5) {
      anomalies.push(`${key.toUpperCase()}: ${value} ${ref.unit} (z-score: ${zScore.toFixed(1)} — moderately anomalous)`);
    }
  }

  const anomalyScore = count > 0 ? totalZScore / count : 0;

  return { anomalyScore, anomalies };
}
