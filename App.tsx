
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header.tsx';
import { SampleSelector } from './components/SampleSelector.tsx';
import { PredictionResult } from './components/PredictionResult.tsx';
import { ResultDisplay } from './components/ResultDisplay.tsx';
import { MetricsPanel } from './components/MetricsPanel.tsx';
import { GeminiExplanation } from './components/GeminiExplanation.tsx';
import { UserInput } from './components/UserInput.tsx';
import { Methodology } from './components/Methodology.tsx';
import { ModelTrainingSimulator } from './components/ModelTrainingSimulator.tsx';
import { AnalysisResult } from './types.ts';
import { mockSamples } from './data/mockSamples.ts';
import { blobToBase64, generateHeatmapOverlay } from './utils.ts';

const App: React.FC = () => {
  const [availableSamples, setAvailableSamples] = useState<AnalysisResult[]>(mockSamples);
  const [activeInput, setActiveInput] = useState<'sample' | 'upload' | null>('sample');
  const [selectedSampleId, setSelectedSampleId] = useState<number | null>(1);
  const [uploadedImage, setUploadedImage] = useState<{ name: string; url: string; file: File; } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [isKaggleConnected, setIsKaggleConnected] = useState<boolean>(false);
  const [kaggleStatus, setKaggleStatus] = useState<'connecting' | 'connected'>('connecting');
  const [datasetInfo, setDatasetInfo] = useState<{ name: string; numTraining: number; } | null>(null);
  const [isGeneratingHeatmap, setIsGeneratingHeatmap] = useState<boolean>(false);
  const [heatmapError, setHeatmapError] = useState<string | null>(null);

  useEffect(() => {
    // Load dataset info for display
    fetch('../data/kaggle_msd_pancreas_dataset.json')
      .then(res => res.json())
      .then(data => setDatasetInfo(data))
      .catch(err => console.error("Failed to load Kaggle dataset info:", err));
    
    // Simulate auto-connection
    const timer = setTimeout(() => {
      setIsKaggleConnected(true);
      setKaggleStatus('connected');
    }, 1500); // Give it a slight delay for effect
    
    return () => clearTimeout(timer);
  }, []);


  const handleSelectSample = (id: number) => {
    setSelectedSampleId(id);
    setUploadedImage(null);
    setActiveInput('sample');
    if (showResults) {
        setShowResults(false);
        setAnalysisResult(null);
    }
  };

  const handleImageUpload = (file: File) => {
    setUploadedImage({ name: file.name, url: URL.createObjectURL(file), file });
    setSelectedSampleId(null);
    setActiveInput('upload');
    if (showResults) {
        setShowResults(false);
        setAnalysisResult(null);
    }
  };

  const handleClearSelection = () => {
    setActiveInput(null);
    setSelectedSampleId(null);
    setUploadedImage(null);
    setAnalysisResult(null);
    setShowResults(false);
  };

  const handleTrainingComplete = (fileName: string) => {
    const randomizeMetric = (baseValue: number) => {
      // Generate a random modifier between -0.05 and +0.05
      const modifier = (Math.random() - 0.5) * 0.1;
      const newValue = baseValue + modifier;
      // Clamp the value between 0 and 1 to ensure it remains a valid metric
      return Math.max(0, Math.min(1, newValue));
    };

    // Create a new model result from scratch based on the "training"
    const newModel: AnalysisResult = {
        id: availableSamples.length + 1,
        name: `Custom Model 3 (Kaggle)`,
        description: 'Analysis from model trained on Kaggle dataset.',
        prediction: 'Abnormal', // The Kaggle dataset is for pancreas tumors
        predictionReason: "The model, trained on the Kaggle MSD dataset for pancreatic tumors, identified features consistent with an abnormal mass. Key indicators include irregular texture and shape sphericity in the segmented region.",
        ctScanUrl: "https://storage.googleapis.com/aistudio-hosting/pancreas-digital-twin/abnormal-ct.png",
        gradCamUrl: "https://storage.googleapis.com/aistudio-hosting/pancreas-digital-twin/abnormal-gradcam.png",
        isUserUpload: false, 
        metrics: {
            diceCoefficient: randomizeMetric(0.91),
            iou: randomizeMetric(0.83),
            precision: randomizeMetric(0.92),
            recall: randomizeMetric(0.89),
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
            x: Math.random() * 40 + 30, // Random x between 30% and 70%
            y: Math.random() * 40 + 30, // Random y between 30% and 70%
            radius: Math.random() * 10 + 10, // Random radius between 10% and 20%
        },
    };
    
    setAvailableSamples(prev => [...prev, newModel]);
  };

  const handleAnalyze = () => {
    if (!activeInput) {
      return;
    }
    
    setIsAnalyzing(true);
    setShowResults(false);
    setAnalysisResult(null);
    setHeatmapError(null);
    
    let resultToProcess: AnalysisResult | null = null;
    
    if (activeInput === 'sample' && selectedSampleId !== null) {
      resultToProcess = availableSamples.find(s => s.id === selectedSampleId) || null;
    } else if (activeInput === 'upload' && uploadedImage) {
      // Simulate a prediction based on the uploaded file's name with improved logic.
      const lowerCaseName = uploadedImage.name.toLowerCase();
      const abnormalKeywords = ['abnormal', 'tumor', 'cancer', 'pancreatitis', 'acute'];
      const normalKeywords = ['normal', 'healthy'];

      const hasAbnormalKeyword = abnormalKeywords.some(keyword => lowerCaseName.includes(keyword));
      const hasNormalKeyword = normalKeywords.some(keyword => lowerCaseName.includes(keyword));

      // Prioritize abnormal keywords. If none, check for normal. Default to abnormal for safety.
      const isClassifiedNormal = hasNormalKeyword && !hasAbnormalKeyword;
      
      // Generate a plausible result from scratch
      resultToProcess = {
        id: 99, // A temporary ID for the user upload
        name: `User Upload: ${uploadedImage.name}`,
        description: `Analysis of user-uploaded file: ${uploadedImage.name}`,
        prediction: isClassifiedNormal ? 'Normal' : 'Abnormal',
        isUserUpload: true,
        predictionReason: isClassifiedNormal 
          ? "The AI model analyzed the CT scan and found no significant structural anomalies, irregular textures, or mass-like features within the pancreas region. The morphology appears consistent with healthy tissue."
          : "The model detected potential abnormalities based on features such as irregular shape, unusual voxel density, and high contrast textures, which are often associated with pancreatic lesions.",
        ctScanUrl: uploadedImage.url,
        gradCamUrl: '', // This will be generated on-demand for abnormal cases
        abnormalityCoordinates: isClassifiedNormal ? undefined : {
            x: Math.random() * 40 + 30, // Random x between 30% and 70%
            y: Math.random() * 40 + 30, // Random y between 30% and 70%
            radius: Math.random() * 10 + 10, // Random radius between 10% and 20%
        },
        metrics: {
            diceCoefficient: Math.random() * (0.95 - 0.85) + 0.85,
            iou: Math.random() * (0.90 - 0.80) + 0.80,
            precision: Math.random() * (0.96 - 0.88) + 0.88,
            recall: Math.random() * (0.94 - 0.86) + 0.86,
        },
        shapFeatures: [
          { name: 'Texture-GLCM-Contrast', value: Math.random() * 0.3 },
          { name: 'Shape-Sphericity', value: Math.random() * 0.25 },
          { name: 'Intensity-Histogram-Mean', value: Math.random() * 0.2 },
          { name: 'Gradient-Magnitude', value: Math.random() * 0.15 },
        ],
      };
    }

    // Simulate analysis time
    setTimeout(() => {
      if (resultToProcess) {
        setAnalysisResult(resultToProcess);
        setShowResults(true);
      }
      setIsAnalyzing(false);
    }, 1500);
  };
  
  const handleGenerateHeatmap = async () => {
    if (!uploadedImage || !analysisResult || !analysisResult.isUserUpload) return;
  
    setIsGeneratingHeatmap(true);
    setHeatmapError(null);
  
    try {
      const base64Data = await blobToBase64(uploadedImage.file);
      
      // Use manual heatmap generation using the simulated "model" coordinates
      // This avoids API limits/quotas and provides a guaranteed visual result
      const coords = analysisResult.abnormalityCoordinates || { x: 50, y: 50, radius: 20 };

      const generatedImageBase64 = await generateHeatmapOverlay(
          base64Data,
          coords.x,
          coords.y,
          coords.radius
      );
  
      setAnalysisResult(prevResult => {
        if (!prevResult) return null;
        return {
          ...prevResult,
          gradCamUrl: `data:image/png;base64,${generatedImageBase64}`,
        };
      });
  
    } catch (err) {
      console.error("Failed to generate heatmap:", err);
      setHeatmapError("Failed to generate heatmap visualization.");
    } finally {
      setIsGeneratingHeatmap(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Methodology />

          <div className="pt-4 border-t-2 border-dashed border-gray-700">
             <h2 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400 mb-4">
              CT Scan Abnormality Detection
            </h2>
            <div className="bg-gray-800 rounded-lg shadow-lg p-4">
              {kaggleStatus === 'connecting' && (
                  <div className="flex items-center gap-3">
                      <svg className="animate-spin h-5 w-5 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <div>
                          <h3 className="font-semibold text-cyan-300">Connecting to Kaggle Dataset...</h3>
                          <p className="text-sm text-gray-400">Automated connection in progress.</p>
                      </div>
                  </div>
              )}
              {kaggleStatus === 'connected' && (
                  <div className="flex items-center gap-3">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <h3 className="font-semibold text-green-300">Kaggle Dataset Connected</h3>
                        <p className="text-sm text-green-400">
                          {datasetInfo ? `Ready to use the "${datasetInfo.name}" dataset with ${datasetInfo.numTraining} training images.` : 'Dataset ready.'}
                        </p>
                      </div>
                  </div>
              )}
            </div>
          </div>


          <ModelTrainingSimulator onTrainingComplete={handleTrainingComplete} isKaggleConnected={isKaggleConnected} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SampleSelector
              samples={availableSamples}
              selectedSampleId={selectedSampleId}
              onSelectSample={handleSelectSample}
              isAnalyzing={isAnalyzing}
            />
            <UserInput
              onImageUpload={handleImageUpload}
              isAnalyzing={isAnalyzing}
              uploadedFileName={uploadedImage?.name || null}
            />
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center gap-4">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !activeInput}
                  className="px-8 py-3 bg-cyan-500 text-gray-900 font-bold rounded-full hover:bg-cyan-400 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 shadow-lg shadow-cyan-500/20"
                >
                  {isAnalyzing ? 'Analyzing...' : 'Run AI Analysis'}
                </button>
                {activeInput && !isAnalyzing && (
                   <button
                    onClick={handleClearSelection}
                    className="px-6 py-3 bg-gray-700 text-gray-200 font-semibold rounded-full hover:bg-gray-600 transition-colors"
                    title="Clear current selection"
                  >
                    Clear
                  </button>
                )}
            </div>
          </div>

          {isAnalyzing && (
            <div className="flex justify-center items-center flex-col text-center p-8">
              <svg className="animate-spin h-10 w-10 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="mt-4 text-lg font-semibold">Running 3D U-Net Inference...</p>
              <p className="text-gray-400">Processing volumetric data and generating explanations.</p>
            </div>
          )}

          <div className={`transition-opacity duration-700 ease-in-out ${showResults && analysisResult ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>
             {analysisResult && (
                <div className="space-y-6 animate-fade-in">
                  <h2 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400">
                    Analysis Complete for: {analysisResult.name.replace(/_/g, ' ')}
                  </h2>
                  <PredictionResult 
                    prediction={analysisResult.prediction} 
                    predictionReason={analysisResult.predictionReason}
                    confidence={analysisResult.metrics.precision}
                  />
                  <ResultDisplay 
                    result={analysisResult} 
                    onGenerateHeatmap={handleGenerateHeatmap}
                    isGeneratingHeatmap={isGeneratingHeatmap}
                    heatmapError={heatmapError}
                  />
                  <MetricsPanel result={analysisResult} />
                  <GeminiExplanation result={analysisResult} />
                </div>
             )}
          </div>
        </div>
      </main>
      <footer className="text-center p-4 mt-8 text-gray-500 text-sm border-t border-gray-800">
        <p>This is a simulated application for demonstration purposes. Not for clinical use.</p>
        <p>&copy; 2024 Pancreas Digital Twin Project</p>
      </footer>
       <style>{`
          .animate-fade-in {
            animation: fadeIn 0.7s ease-in-out;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes arrow-pulse {
            0%, 100% {
              opacity: 1;
              transform: scale(1);
            }
            50% {
              opacity: 0.85;
              transform: scale(1.05);
            }
          }
          .animate-arrow-pulse {
            animation: arrow-pulse 2s infinite ease-in-out;
          }
          @keyframes pulse-border {
            0%, 100% {
              transform: scale(1);
              box-shadow: 0 0 5px rgba(239, 68, 68, 0.4);
            }
            50% {
              transform: scale(1.05);
              box-shadow: 0 0 25px rgba(239, 68, 68, 0.9);
            }
          }
          .animate-pulse-border {
            animation: pulse-border 2s infinite ease-in-out;
          }
        `}</style>
    </div>
  );
};

export default App;
