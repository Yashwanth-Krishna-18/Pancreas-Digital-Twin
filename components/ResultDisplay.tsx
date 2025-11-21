import React, { useState } from 'react';
import { AnalysisResult } from '../types.ts';

interface ResultDisplayProps {
  result: AnalysisResult;
  onGenerateHeatmap: () => void;
  isGeneratingHeatmap: boolean;
  heatmapError: string | null;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, onGenerateHeatmap, isGeneratingHeatmap, heatmapError }) => {
  const isAbnormal = result.prediction === 'Abnormal';
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.7);
  const [blendMode, setBlendMode] = useState<'overlay' | 'multiply' | 'screen'>('overlay');

  return (
    <div className="mt-6">
      <div className="bg-gray-800 p-3 rounded-lg shadow-inner flex flex-col max-w-2xl mx-auto">
        <h3 className="text-md font-bold text-center mb-2 text-cyan-300">
          {isAbnormal && result.gradCamUrl
            ? "CT Scan with Abnormality Highlight (Grad-CAM)"
            : "Input CT Scan"}
        </h3>

        <div className="aspect-square bg-black rounded-md overflow-hidden relative">
          {result.ctScanUrl ? (
            <>
              {/* Base CT Scan Image */}
              <img
                src={result.ctScanUrl}
                alt="Input CT Scan"
                className="w-full h-full object-contain absolute top-0 left-0 z-0"
              />

              {/* Grad-CAM Heatmap Overlay */}
              {isAbnormal && result.gradCamUrl && (
                <img
                  src={result.gradCamUrl}
                  alt="Grad-CAM Heatmap Overlay"
                  className="w-full h-full object-contain absolute top-0 left-0 animate-fade-in z-10"
                  style={{
                    opacity: heatmapOpacity,
                    mixBlendMode: blendMode,
                    filter: 'contrast(2) saturate(2)',
                  }}
                />
              )}

              {/* Abnormality Highlight Circle */}
              {isAbnormal && result.abnormalityCoordinates && (
                <div
                  className="absolute rounded-full border-2 border-red-500 pointer-events-none animate-pulse-border z-20"
                  title="Area of Interest"
                  aria-hidden="true"
                  style={{
                    left: `${result.abnormalityCoordinates.x - result.abnormalityCoordinates.radius}%`,
                    top: `${result.abnormalityCoordinates.y - result.abnormalityCoordinates.radius}%`,
                    width: `${result.abnormalityCoordinates.radius * 2}%`,
                    height: `${result.abnormalityCoordinates.radius * 2}%`,
                  }}
                />
              )}
            </>
          ) : (
            <div className="text-center text-gray-500 h-full flex items-center justify-center">
              <div>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="mx-auto h-12 w-12"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="mt-2">Image not available</p>
              </div>
            </div>
          )}
        </div>

        {/* Controls Section */}
        <div className="mt-4 space-y-3">
          {isAbnormal && result.gradCamUrl ? (
            <>
              {/* Opacity Control */}
              <div>
                <label
                  htmlFor="opacity-slider"
                  className="block text-sm font-medium text-gray-300 mb-1"
                >
                  Heatmap Opacity:{" "}
                  <span className="font-bold text-cyan-400">
                    {Math.round(heatmapOpacity * 100)}%
                  </span>
                </label>
                <input
                  id="opacity-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={heatmapOpacity}
                  onChange={(e) => setHeatmapOpacity(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  aria-label="Heatmap opacity slider"
                />
              </div>

              {/* Blend Mode Control */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Blend Mode:
                </label>
                <select
                  value={blendMode}
                  onChange={(e) => setBlendMode(e.target.value as any)}
                  className="bg-gray-700 text-white rounded-md p-2 text-sm focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="overlay">Overlay (balanced)</option>
                  <option value="multiply">Multiply (intense)</option>
                  <option value="screen">Screen (light regions)</option>
                </select>
              </div>
            </>
          ) : isAbnormal ? (
            result.isUserUpload ? (
              <div className="text-center p-2 space-y-2 bg-gray-900/50 rounded-md">
                <p className="text-sm text-gray-300">Generate an AI-powered explainability map to highlight areas of interest.</p>
                <button
                  onClick={onGenerateHeatmap}
                  disabled={isGeneratingHeatmap}
                  className="px-4 py-2 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 disabled:bg-gray-500 disabled:cursor-wait transition-colors flex items-center justify-center w-full sm:w-auto mx-auto"
                >
                  {isGeneratingHeatmap ? (
                     <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Generating...
                    </>
                  ) : 'Generate AI Heatmap (Grad-CAM)'}
                </button>
                {heatmapError && <p className="mt-2 text-sm text-red-400 animate-fade-in">{heatmapError}</p>}
              </div>
            ) : (
              <div className="mt-3 text-center text-sm text-yellow-400 bg-yellow-900/50 p-2 rounded-md">
                Grad-CAM analysis was inconclusive for this abnormal case.
              </div>
            )
          ) : (
            <div className="mt-3 text-center text-sm text-gray-400 bg-gray-900/50 p-2 rounded-md">
              Prediction is 'Normal'. No heatmap overlay is necessary.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
