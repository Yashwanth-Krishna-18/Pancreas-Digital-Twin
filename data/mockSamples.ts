
import { AnalysisResult } from '../types.ts';

export const mockSamples: AnalysisResult[] = [
  {
    id: 1,
    name: 'Sample Case 1 (Normal)',
    description: 'A healthy pancreas scan with no detected abnormalities.',
    prediction: 'Normal',
    predictionReason: "The AI model analyzed the CT scan and found no significant structural anomalies, irregular textures, or mass-like features within the pancreas region. The morphology appears consistent with healthy tissue.",
    ctScanUrl: "https://storage.googleapis.com/aistudio-hosting/pancreas-digital-twin/normal-ct.png",
    gradCamUrl: "", // No heatmap for normal cases
    metrics: {
      diceCoefficient: 0.96,
      iou: 0.92,
      precision: 0.98,
      recall: 0.95,
    },
    shapFeatures: [
      { name: 'Texture-GLCM-Homogeneity', value: 0.25 },
      { name: 'Shape-Sphericity', value: 0.18 },
      { name: 'Intensity-Histogram-Mean', value: 0.15 },
      { name: 'Gradient-Magnitude', value: 0.11 },
      { name: 'Laplacian-of-Gaussian', value: 0.09 },
      { name: 'Voxel-Density-StdDev', value: 0.07 },
    ],
  },
  {
    id: 2,
    name: 'Sample Case 2 (Abnormal)',
    description: 'CT scan showing features consistent with a pancreatic tumor.',
    prediction: 'Abnormal',
    predictionReason: "The model detected a region with high textural contrast and irregular shape, consistent with features of a pancreatic lesion. The Grad-CAM heatmap highlights this area of interest.",
    ctScanUrl: "https://storage.googleapis.com/aistudio-hosting/pancreas-digital-twin/abnormal-ct.png",
    gradCamUrl: "https://storage.googleapis.com/aistudio-hosting/pancreas-digital-twin/abnormal-gradcam.png",
    metrics: {
      diceCoefficient: 0.91,
      iou: 0.83,
      precision: 0.92,
      recall: 0.89,
    },
    shapFeatures: [
      { name: 'Texture-GLCM-Contrast', value: 0.28 },
      { name: 'Shape-Sphericity', value: 0.21 },
      { name: 'Intensity-Histogram-Mean', value: 0.13 },
      { name: 'Gradient-Magnitude', value: 0.16 },
      { name: 'Laplacian-of-Gaussian', value: 0.08 },
      { name: 'Voxel-Density-StdDev', value: 0.14 },
    ],
    abnormalityCoordinates: {
      x: 65, // percentage
      y: 40, // percentage
      radius: 15, // percentage
    },
  },
];