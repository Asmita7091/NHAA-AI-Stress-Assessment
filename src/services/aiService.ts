import { NLPAnalysisResult, SpeechAnalysisResult, SVIResult, StressIndicators, RiskCategory, SpeechMetrics } from '../types/ai';

/**
 * AI Service Module for NHAA 14566 Portal
 * Modular abstraction designed to easily connect to Python FastAPI ML backends.
 */

// Key distress indicator lexicons for offline mock NLP engine
const THREAT_KEYWORDS = ['kill', 'harm', 'stalk', 'threaten', 'weapon', 'gun', 'knife', 'follow', 'hurt', 'destroy', 'coming back'];
const FEAR_KEYWORDS = ['scared', 'afraid', 'terrified', 'panic', 'hiding', 'unsafe', 'fear', 'dark', 'trapped', 'shaking'];
const TRAUMA_KEYWORDS = ['nightmare', 'cannot sleep', 'crying', 'flashback', 'broken', 'assault', 'attack', 'beaten', 'pain'];
const ISOLATION_KEYWORDS = ['alone', 'no one', 'nobody', 'locked', 'family left', 'no support', 'helpless'];

export const analyzeText = (text: string): NLPAnalysisResult => {
  const lowerText = text.toLowerCase();
  
  let threatCount = 0;
  let fearCount = 0;
  let traumaCount = 0;
  let isolationCount = 0;

  const detectedKeywords: string[] = [];

  THREAT_KEYWORDS.forEach(kw => {
    if (lowerText.includes(kw)) {
      threatCount++;
      if (!detectedKeywords.includes(kw)) detectedKeywords.push(kw);
    }
  });

  FEAR_KEYWORDS.forEach(kw => {
    if (lowerText.includes(kw)) {
      fearCount++;
      if (!detectedKeywords.includes(kw)) detectedKeywords.push(kw);
    }
  });

  TRAUMA_KEYWORDS.forEach(kw => {
    if (lowerText.includes(kw)) {
      traumaCount++;
      if (!detectedKeywords.includes(kw)) detectedKeywords.push(kw);
    }
  });

  ISOLATION_KEYWORDS.forEach(kw => {
    if (lowerText.includes(kw)) {
      isolationCount++;
      if (!detectedKeywords.includes(kw)) detectedKeywords.push(kw);
    }
  });

  const getLevel = (count: number): StressIndicators['fear'] => {
    if (count >= 3) return 'CRITICAL';
    if (count === 2) return 'HIGH';
    if (count === 1) return 'MODERATE';
    return 'LOW';
  };

  const textIndicators: StressIndicators = {
    threat: getLevel(threatCount),
    fear: getLevel(fearCount),
    trauma: getLevel(traumaCount),
    isolation: getLevel(isolationCount),
    anxiety: getLevel(fearCount + traumaCount),
    safetyConcern: getLevel(threatCount + fearCount),
  };

  const sentimentScore = Math.max(-1.0, -0.2 - (threatCount * 0.25 + fearCount * 0.2 + traumaCount * 0.2));
  
  let primaryEmotion = 'Distress';
  if (threatCount >= 2) primaryEmotion = 'Extreme Fear & Threat';
  else if (traumaCount >= 2) primaryEmotion = 'Traumatic Stress';
  else if (fearCount >= 2) primaryEmotion = 'High Anxiety & Panic';

  return {
    detectedKeywords,
    sentimentScore: parseFloat(sentimentScore.toFixed(2)),
    primaryEmotion,
    confidenceScore: 89.4,
    textIndicators,
    summary: `Narrative analysis identified ${detectedKeywords.length} stress markers indicating ${primaryEmotion.toLowerCase()}.`
  };
};

export const analyzeVoice = (audioDurationSeconds: number): SpeechAnalysisResult => {
  // Mock acoustic parameters based on voice recording duration
  const speakingRate = Math.round(95 + Math.random() * 20); // typical hesitant/stressed rate is slower
  const voiceStability = Math.round(52 + Math.random() * 25);
  const speechHesitation = Math.round(65 + Math.random() * 25);

  const mockMetrics: SpeechMetrics = {
    speakingRate,
    pausePattern: 'Frequent extended pauses (2.8s avg)',
    pitchVariation: 'High micro-tremors detected in vocal tract',
    voiceStability,
    speechHesitation,
    durationSeconds: audioDurationSeconds || 18,
  };

  const voiceIndicators: StressIndicators = {
    fear: 'HIGH',
    anxiety: 'CRITICAL',
    trauma: 'HIGH',
    threat: 'MODERATE',
    isolation: 'MODERATE',
    safetyConcern: 'HIGH',
  };

  return {
    transcription: "I am feeling very unsafe... I don't know who to turn to. Please help me get to a safe shelter.",
    speechMetrics: mockMetrics,
    voiceIndicators,
    confidenceScore: 92.1,
  };
};

export const calculateSVI = (
  textResult?: NLPAnalysisResult, 
  voiceResult?: SpeechAnalysisResult, 
  safetyAnswers?: Record<string, string>
): SVIResult => {
  let score = 50; // base score

  // Calculate from text indicators
  if (textResult) {
    if (textResult.textIndicators.threat === 'CRITICAL') score += 25;
    else if (textResult.textIndicators.threat === 'HIGH') score += 18;
    
    if (textResult.textIndicators.fear === 'CRITICAL') score += 15;
    else if (textResult.textIndicators.fear === 'HIGH') score += 10;

    if (textResult.textIndicators.trauma === 'CRITICAL' || textResult.textIndicators.trauma === 'HIGH') score += 12;
  }

  // Calculate from voice indicators
  if (voiceResult) {
    if (voiceResult.voiceIndicators.anxiety === 'CRITICAL') score += 12;
    if (voiceResult.voiceIndicators.fear === 'HIGH' || voiceResult.voiceIndicators.fear === 'CRITICAL') score += 10;
  }

  // Safety questionnaire answers
  if (safetyAnswers) {
    if (safetyAnswers['feelUnsafe'] === 'YES') score += 15;
    if (safetyAnswers['afraidHarm'] === 'YES') score += 15;
    if (safetyAnswers['threatsIntimidation'] === 'YES') score += 15;
    if (safetyAnswers['trustedSupport'] === 'NO') score += 8;
  }

  // Cap SVI score between 15 and 98
  const finalScore = Math.min(98, Math.max(18, score));

  let riskCategory: RiskCategory = 'LOW';
  if (finalScore >= 80) riskCategory = 'CRITICAL';
  else if (finalScore >= 65) riskCategory = 'HIGH';
  else if (finalScore >= 45) riskCategory = 'MODERATE';

  const indicators: StressIndicators = {
    fear: finalScore > 75 ? 'CRITICAL' : finalScore > 50 ? 'HIGH' : 'MODERATE',
    anxiety: finalScore > 70 ? 'HIGH' : 'MODERATE',
    trauma: finalScore > 80 ? 'CRITICAL' : finalScore > 60 ? 'HIGH' : 'LOW',
    threat: (safetyAnswers?.['threatsIntimidation'] === 'YES' || (textResult && textResult.textIndicators.threat !== 'LOW')) ? 'CRITICAL' : 'MODERATE',
    isolation: safetyAnswers?.['trustedSupport'] === 'NO' ? 'HIGH' : 'LOW',
    safetyConcern: finalScore > 65 ? 'CRITICAL' : 'HIGH'
  };

  const recommendedServices: SVIResult['recommendedServices'] = [
    {
      type: 'COUNSELLING',
      title: 'Psychological Crisis Counselling',
      description: 'Immediate trauma-informed tele-counselling with a certified NHAA Specialist.',
      urgency: finalScore >= 70 ? 'IMMEDIATE' : 'PRIORITY',
    },
    {
      type: 'PROTECTION',
      title: 'Safety & Protection Assessment',
      description: 'Evaluation for local protection shelter placement and safe transport.',
      urgency: finalScore >= 80 ? 'IMMEDIATE' : 'PRIORITY',
    },
    {
      type: 'LEGAL',
      title: 'Legal Aid & Protection Order Assistance',
      description: 'Free legal representation for restraining orders and complaint filing.',
      urgency: 'ROUTINE',
    },
  ];

  if (finalScore >= 80) {
    recommendedServices.unshift({
      type: 'EMERGENCY',
      title: 'Emergency SOS Intervention',
      description: 'Direct dispatch alert to nearest 14566 Command Center & local law enforcement.',
      urgency: 'IMMEDIATE',
    });
  }

  return {
    sviScore: finalScore,
    riskCategory,
    indicators,
    confidenceScore: 91.8,
    recommendedServices,
    aiExplanation: `Multi-modal evaluation combining speech prosody, acoustic hesitation, and threat keyword density indicates SVI score of ${finalScore}/100. Category assigned: ${riskCategory}.`,
    timestamp: new Date().toISOString(),
  };
};
