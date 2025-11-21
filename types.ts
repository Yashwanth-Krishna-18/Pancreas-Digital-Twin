
export interface AnalysisResult {
  id: number;
  name: string;
  description: string;
  prediction: 'Normal' | 'Abnormal';
  predictionReason: string;
  ctScanUrl: string;
  gradCamUrl: string;
  isUserUpload?: boolean;
  metrics: {
    diceCoefficient: number;
    iou: number;
    precision: number;
    recall: number;
  };
  shapFeatures: { name: string; value: number }[];
  abnormalityCoordinates?: {
    x: number; // percentage from left
    y: number; // percentage from top
    radius: number; // percentage of container width
  };
}

export interface DatasetImage {
  id: string;
  name: string;
  ctScanUrl: string;
  groundTruthMaskUrl: string;
  classification: 'Normal' | 'Abnormal';
}