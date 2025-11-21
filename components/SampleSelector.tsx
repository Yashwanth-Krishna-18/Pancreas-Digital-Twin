import React from 'react';
import { AnalysisResult } from '../types.ts';

interface SampleSelectorProps {
  samples: AnalysisResult[];
  selectedSampleId: number | null;
  onSelectSample: (id: number) => void;
  isAnalyzing: boolean;
}

export const SampleSelector: React.FC<SampleSelectorProps> = ({ samples, selectedSampleId, onSelectSample, isAnalyzing }) => {
  return (
    <div className="bg-gray-800 rounded-lg p-4 shadow-lg h-full flex flex-col">
      <h2 className="text-lg font-semibold mb-3 text-cyan-300 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
          <path fillRule="evenodd" d="M4 5a2 2 0 012-2h8a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
        </svg>
        Select a Model
      </h2>
      <div className="flex-grow">
        {samples.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center text-gray-400 bg-gray-900/50 rounded-md">
            <div>
              <p>No model available.</p>
              <p className="text-sm">Please train a custom model to begin.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {samples.map((sample) => (
              <button
                key={sample.id}
                onClick={() => onSelectSample(sample.id)}
                disabled={isAnalyzing}
                className={`p-3 rounded-md text-left transition-all duration-200 h-full ${
                  selectedSampleId === sample.id
                    ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-400'
                    : 'bg-gray-700 hover:bg-gray-600'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <p className="font-semibold pointer-events-none">{sample.name.split('_').join(' ')}</p>
                 {sample.description && <p className={`text-xs mt-2 pointer-events-none ${ selectedSampleId === sample.id ? 'text-blue-200' : 'text-gray-400' }`}>{sample.description}</p>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
