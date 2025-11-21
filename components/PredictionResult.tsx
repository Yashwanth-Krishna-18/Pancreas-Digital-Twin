
import React from 'react';

interface PredictionResultProps {
  prediction: 'Normal' | 'Abnormal';
  predictionReason: string;
  confidence: number;
}

const NormalIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
  </svg>
);

const AbnormalIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-3" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 3.001-1.742 3.001H4.42c-1.53 0-2.493-1.667-1.743-3.001l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);


export const PredictionResult: React.FC<PredictionResultProps> = ({ prediction, predictionReason, confidence }) => {
  const isAbnormal = prediction === 'Abnormal';
  const bgColor = isAbnormal ? 'bg-amber-900/50' : 'bg-green-900/50';
  const borderColor = isAbnormal ? 'border-amber-600' : 'border-green-600';
  const textColor = isAbnormal ? 'text-amber-300' : 'text-green-300';

  return (
    <div className={`p-4 rounded-lg shadow-lg border ${bgColor} ${borderColor} flex flex-col sm:flex-row items-start`}>
        <div className="shrink-0 mt-1">
            {isAbnormal ? <AbnormalIcon /> : <NormalIcon />}
        </div>
        <div className="flex-grow">
            <h3 className="text-md font-semibold text-gray-300">AI Prediction</h3>
            <div className="flex items-baseline gap-3">
              <p className={`text-2xl font-bold ${textColor}`}>{prediction} Condition</p>
              <span className={`text-lg font-semibold ${textColor}`}>({(confidence * 100).toFixed(1)}% Confidence)</span>
            </div>
            <div className="mt-2 pt-2 border-t border-white/10">
                <h4 className="text-sm font-semibold text-gray-400 mb-1">Prediction Reason:</h4>
                <p className="text-sm text-gray-300">{predictionReason}</p>
            </div>
        </div>
    </div>
  );
};
