
import React, { useState, useCallback } from 'react';
import { generateExplanation } from '../services/geminiService.ts';
import { AnalysisResult } from '../types.ts';

interface GeminiExplanationProps {
  result: AnalysisResult;
}

export const GeminiExplanation: React.FC<GeminiExplanationProps> = ({ result }) => {
  const [explanation, setExplanation] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGetExplanation = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const generatedText = await generateExplanation(result);
      setExplanation(generatedText);
    } catch (err) {
      setError('Failed to generate explanation.');
      console.error(err);
    }
    setIsLoading(false);
  }, [result]);

  return (
    <div className="mt-6 bg-gray-800 p-4 rounded-lg shadow-lg">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <h3 className="text-lg font-semibold text-cyan-300 mb-2 sm:mb-0">AI-Powered Interpretation </h3>
          <button
            onClick={handleGetExplanation}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-wait transition-colors flex items-center justify-center w-full sm:w-auto"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
              </>
            ) : 'Generate Interpretation'}
          </button>
      </div>

      {error && <p className="mt-4 text-red-400">{error}</p>}
      
      {explanation && (
        <div className="mt-4 p-4 bg-gray-900 rounded-md prose prose-invert prose-sm max-w-none">
          <p className="whitespace-pre-wrap">{explanation}</p>
        </div>
      )}
    </div>
  );
};