export interface AnalysisResult {
  summary: string;
  possibleConditions: Array<{
    name: string;
    probability: number;
    icdCode?: string;
  }>;
  suggestedOrders: Array<{
    type: string;
    code: string;
    description: string;
    reason: string;
    urgency: string;
  }>;
  recommendations: Array<{
    category: string;
    title: string;
    content: string;
    priority: number;
  }>;
  redFlags: string[];
  followUpNeeded: boolean;
}

export interface ClassificationResult {
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  score: number;
  specialty?: string;
  action: string;
  reasoning: string[];
}

export interface AnalysisInput {
  symptoms: string[];
  responses: any[];
  voiceTranscript?: string;
  patientAge: number;
  patientGender?: string;
  allergies?: string;
  familyHistory: any[];
  recentLabs: any[];
  model: string;
}

export interface ClassificationInput {
  aiAnalysis: any;
  symptoms: string[];
  vitalScan?: any;
}

export interface TriageAnalysisResponse {
  session: any;
  analysis: AnalysisResult;
  risk: ClassificationResult;
}
