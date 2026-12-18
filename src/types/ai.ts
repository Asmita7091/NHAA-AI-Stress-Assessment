export type IndicatorLevel = 'NONE' | 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export interface StressIndicators {
  fear: IndicatorLevel;
  anxiety: IndicatorLevel;
  trauma: IndicatorLevel;
  threat: IndicatorLevel;
  isolation: IndicatorLevel;
  safetyConcern: IndicatorLevel;
}

export interface SpeechMetrics {
  speakingRate: number; // Words per minute
  pausePattern: string; // e.g. "Frequent extended pauses (2.4s avg)"
  pitchVariation: string; // e.g. "High tremors, volatile pitch shifting"
  voiceStability: number; // 0-100%
  speechHesitation: number; // 0-100%
  durationSeconds: number;
}

export interface NLPAnalysisResult {
  detectedKeywords: string[];
  sentimentScore: number; // -1.0 to +1.0
  primaryEmotion: string;
  confidenceScore: number; // 0-100%
  textIndicators: StressIndicators;
  summary: string;
}

export interface SpeechAnalysisResult {
  transcription: string;
  speechMetrics: SpeechMetrics;
  voiceIndicators: StressIndicators;
  confidenceScore: number;
}

export type RiskCategory = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export interface SVIResult {
  sviScore: number; // 0-100
  riskCategory: RiskCategory;
  indicators: StressIndicators;
  confidenceScore: number;
  recommendedServices: Array<{
    type: 'COUNSELLING' | 'LEGAL' | 'MEDICAL' | 'PROTECTION' | 'EMERGENCY';
    title: string;
    description: string;
    urgency: 'ROUTINE' | 'PRIORITY' | 'IMMEDIATE';
  }>;
  aiExplanation: string;
  timestamp: string;
}
