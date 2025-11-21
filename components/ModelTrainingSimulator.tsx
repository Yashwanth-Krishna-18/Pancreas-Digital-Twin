import React, { useState, useEffect } from 'react';

interface ModelTrainingSimulatorProps {
  onTrainingComplete: (fileName: string) => void;
  isKaggleConnected: boolean;
}

const TRAINING_DURATION = 8000; // 8 seconds, a bit longer for "real" data
const LOG_INTERVAL = 200; // ms
const BATCH_SIZE = 16;

export const ModelTrainingSimulator: React.FC<ModelTrainingSimulatorProps> = ({ onTrainingComplete, isKaggleConnected }) => {
  const [isTraining, setIsTraining] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [trainingData, setTrainingData] = useState<{name: string, description: string, numTraining: number} | null>(null);

  useEffect(() => {
    fetch('../data/kaggle_msd_pancreas_dataset.json')
      .then(res => res.json())
      .then(data => setTrainingData(data))
      .catch(err => console.error("Failed to load Kaggle dataset info:", err));
  }, []);

  const handleStartTraining = () => {
    setIsTraining(true);
    setIsComplete(false);
    setLogs([]);
    setProgress(0);
  };
  
  // Effect to auto-start training once Kaggle is connected
  useEffect(() => {
    if (isKaggleConnected && trainingData && !isTraining && !isComplete) {
      handleStartTraining();
    }
  }, [isKaggleConnected, trainingData, isTraining, isComplete]);
  
  useEffect(() => {
    let progressInterval: ReturnType<typeof setInterval>;
    let logInterval: ReturnType<typeof setInterval>;

    if (isTraining && trainingData) {
      const totalSteps = Math.ceil(trainingData.numTraining / BATCH_SIZE);
      const epochs = 5; // Simulate 5 epochs
      const totalLogUpdates = epochs * totalSteps;
      const effectiveLogInterval = TRAINING_DURATION / totalLogUpdates;
      
      let currentStep = 0;
      let currentEpoch = 1;

      // Simulate progress
      progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + (100 / (TRAINING_DURATION / 100)), 100));
      }, 100);

      // Simulate logs
      setLogs([`Found ${trainingData.numTraining} training images. Starting training...`, `Batch Size: ${BATCH_SIZE}, Steps per Epoch: ${totalSteps}`]);
      logInterval = setInterval(() => {
        if (currentEpoch > epochs) return;
        
        currentStep++;
        const loss = (0.5 - ((currentEpoch-1 + currentStep/totalSteps) / (epochs + 2)) * 0.4).toFixed(4);
        const accuracy = (0.88 + ((currentEpoch-1 + currentStep/totalSteps) / (epochs + 2)) * 0.10).toFixed(4);
        
        setLogs(prev => [...prev, `Epoch ${currentEpoch}/${epochs} [${currentStep}/${totalSteps}] - loss: ${loss}, accuracy: ${accuracy}`]);
        
        if (currentStep === totalSteps) {
            currentStep = 0;
            currentEpoch++;
        }

      }, Math.max(effectiveLogInterval, 50)); // min 50ms interval

      // End training
      const trainingTimeout = setTimeout(() => {
        clearInterval(progressInterval);
        clearInterval(logInterval);
        setProgress(100);
        setLogs(prev => [...prev, "---", "Training finished. Finalizing and saving model weights...", "Model saved successfully."]);
        setIsTraining(false);
        setIsComplete(true);
        onTrainingComplete(trainingData.name);
      }, TRAINING_DURATION);

      return () => {
        clearTimeout(trainingTimeout);
        clearInterval(progressInterval);
        clearInterval(logInterval);
      };
    }
  }, [isTraining, onTrainingComplete, trainingData]);
  
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-cyan-300">Model Training Simulation</h2>
      </div>
      
      {!trainingData && (
          <div className="flex items-center justify-center h-24 text-gray-400">
              <p>Loading dataset details...</p>
          </div>
      )}

      {(isTraining || isComplete) && (
        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-sm font-medium text-gray-300">{isTraining ? 'Training Progress...' : 'Training Complete'}</span>
              <span className="text-sm font-medium text-gray-300">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2.5">
              <div className={`h-2.5 rounded-full transition-all duration-100 ease-linear ${isComplete ? 'bg-green-500' : 'bg-cyan-500'}`} style={{ width: `${progress}%` }}></div>
            </div>
          </div>
          <div className="bg-gray-900 rounded-md p-2 h-40 overflow-y-auto font-mono text-xs text-gray-400 border border-gray-700">
            {logs.map((log, index) => (
              <p key={index} className="animate-fade-in">{log}</p>
            ))}
          </div>
        </div>
      )}

      {isComplete && !isTraining && (
         <div className="p-4 bg-green-900/50 border border-green-600 rounded-md flex items-center gap-3 animate-fade-in">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-green-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <div>
                <h3 className="font-semibold text-green-300">Training Complete!</h3>
                <p className="text-sm text-green-400">Your new custom model is now available in the sample selector below.</p>
            </div>
         </div>
      )}
    </div>
  );
};