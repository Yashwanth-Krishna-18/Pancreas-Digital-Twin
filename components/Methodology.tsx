
import React, { useState } from 'react';

export const Methodology: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-4 transition-all duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left text-lg font-semibold text-cyan-300"
      >
        <span>How This AI Works (Methodology)</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-6 w-6 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <div className="mt-4 prose prose-invert prose-sm max-w-none text-gray-300 animate-fade-in">
          <p>
            This application is a <strong>demonstrator</strong> to simulate a real-world medical AI pipeline. The predictions are based on mock data. A real system would use the following methodology:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="bg-gray-900/50 p-3 rounded-md border border-gray-700">
              <h4 className="font-bold text-cyan-400">1. Training Dataset</h4>
              <p>
                The AI is trained on thousands of annotated 3D CT scans from public repositories like  <strong>MSD Task07 Pancreas (Medical Segmentation Decathlon)</strong>. In these datasets, radiologists have meticulously labeled the pancreas and any abnormalities, providing the "ground truth" for the model to learn from. Using diverse, high-quality data is crucial for the model to <strong>generalize</strong> well, enabling it to make accurate predictions on new, unseen CT scans from different hospitals and machines.
              </p>
            </div>
            <div className="bg-gray-900/50 p-3 rounded-md border border-gray-700">
              <h4 className="font-bold text-cyan-400">2. AI Model: 3D U-Net</h4>
              <p>
                A specialized deep learning architecture called a <strong>3D U-Net</strong> is used. It's a type of Convolutional Neural Network (CNN) highly effective at biomedical image segmentation. It processes the volumetric data of the CT scan to learn complex spatial features.
              </p>
            </div>
            <div className="bg-gray-900/50 p-3 rounded-md border border-gray-700">
              <h4 className="font-bold text-cyan-400">3. Prediction & Classification</h4>
              <p>
                During inference, the trained model predicts two things: a <strong>segmentation mask</strong> (isolating the pancreas) and a <strong>classification</strong> ('Normal' or 'Abnormal'). Explainability techniques like SHAP are then used to understand which features drove the model's decision.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};