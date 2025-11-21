import React, { useState, useEffect } from 'react';

interface KaggleConnectProps {
  isConnected: boolean;
  onConnect: () => void;
}

export const KaggleConnect: React.FC<KaggleConnectProps> = ({ isConnected, onConnect }) => {
  const [showModal, setShowModal] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [datasetInfo, setDatasetInfo] = useState<{ name: string; numTraining: number; } | null>(null);

  useEffect(() => {
    fetch('../data/kaggle_msd_pancreas_dataset.json')
      .then(res => res.json())
      .then(data => setDatasetInfo(data))
      .catch(err => console.error("Failed to load Kaggle dataset info:", err));
  }, []);

  const handleConnect = () => {
    setIsConnecting(true);
    // Simulate API validation
    setTimeout(() => {
      setIsConnecting(false);
      setShowModal(false);
      onConnect();
    }, 1000);
  };

  if (isConnected) {
    return (
      <div className="bg-gray-800 rounded-lg shadow-lg p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-green-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <div>
              <h3 className="font-semibold text-green-300">Kaggle Dataset Connected</h3>
              <p className="text-sm text-green-400">
                {datasetInfo ? `Ready to use the "${datasetInfo.name}" dataset with ${datasetInfo.numTraining} training images.` : 'Dataset ready.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-gray-800 rounded-lg shadow-lg p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex-grow">
            <h2 className="text-lg font-semibold text-cyan-300">Connect to Kaggle Dataset</h2>
            <p className="text-sm text-gray-400 mt-1">To train a custom model, first connect to the Kaggle dataset. This simulation requires a mock API key to proceed.</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="w-full sm:w-auto px-4 py-2 bg-cyan-500 text-gray-900 font-bold rounded-md hover:bg-cyan-400 transition-colors shrink-0"
          >
            Connect Kaggle
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-gray-800 rounded-lg shadow-2xl p-6 w-full max-w-md m-4 border border-gray-700">
            <h3 className="text-xl font-bold text-cyan-300 mb-2">Enter Kaggle API Token</h3>
            <p className="text-sm text-gray-400 mb-4">
              This is a simulation. You can enter any text below. No data will be sent or stored.
            </p>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste your mock token here"
              className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            />
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleConnect}
                disabled={!apiKey || isConnecting}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-wait transition-colors flex items-center justify-center"
              >
                {isConnecting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Connecting...
                  </>
                ) : 'Connect'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};