import React, { useState, useEffect } from 'react';

const CodeBlock: React.FC<{ code: string }> = ({ code }) => {
  // Basic HTML escaping
  let processedCode = code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  // Apply syntax highlighting using spans
  processedCode = processedCode
      .replace(/(#.*$)/gm, '<span class="text-gray-500">$1</span>') // Comments
      .replace(/(\bimport\b|\bfrom\b|\bdef\b|\bclass\b|\breturn\b|\bif\b|\b__name__\b|==|in)/g, '<span class="text-purple-400">$1</span>') // Keywords
      .replace(/(\bTrue\b|\bFalse\b|\bNone\b|\bself\b)/g, '<span class="text-cyan-400">$1</span>') // Constants
      .replace(/("""[\s\S]*?"""|'''[\s\S]*?'''|".*?"|'.*?')/g, '<span class="text-green-400">$1</span>') // Strings
      .replace(/(\b\d+\.?\d*\b)/g, '<span class="text-amber-400">$1</span>') // Numbers
      .replace(/def\s+([\w_]+)/g, 'def <span class="text-yellow-300">$1</span>') // Function definition names
      .replace(/\b([A-Z]\w*)\b/g, '<span class="text-sky-300">$1</span>'); // Class names

  return (
    <pre className="bg-gray-900 rounded-b-md p-4 h-96 overflow-y-auto font-mono text-sm text-gray-300 border border-gray-700 w-full mt-[-1px]">
      <code dangerouslySetInnerHTML={{ __html: processedCode }} />
    </pre>
  );
};


export const CodeViewer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'unet' | 'gradcam'>('unet');
  const [unetCode, setUnetCode] = useState<string>('');
  const [gradCamCode, setGradCamCode] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Only fetch if the component is open and code hasn't been fetched yet
    if (isOpen && !unetCode && !gradCamCode) {
      setIsLoading(true);
      setError(null);
      const fetchCode = async () => {
        try {
          const [unetRes, gradCamRes] = await Promise.all([
            fetch('./models/unet.py'),
            fetch('./models/gradcam.py')
          ]);
          if (!unetRes.ok) throw new Error(`U-Net code fetch failed: ${unetRes.statusText}`);
          if (!gradCamRes.ok) throw new Error(`Grad-CAM code fetch failed: ${gradCamRes.statusText}`);
          
          const unetText = await unetRes.text();
          const gradCamText = await gradCamRes.text();
          
          setUnetCode(unetText);
          setGradCamCode(gradCamText);
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
          console.error("Error fetching code:", errorMessage);
          setError('Failed to load model code. Please check the network tab or console for details.');
        } finally {
          setIsLoading(false);
        }
      };
      fetchCode();
    }
  }, [isOpen, unetCode, gradCamCode]);

  const TabButton: React.FC<{ tabName: 'unet' | 'gradcam', children: React.ReactNode }> = ({ tabName, children }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-2 text-sm font-medium rounded-t-md transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${
        activeTab === tabName
          ? 'bg-gray-900 text-cyan-300'
          : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-4 transition-all duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left text-lg font-semibold text-cyan-300"
      >
        <span>View Model Implementation (Illustrative Code)</span>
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
        <div className="mt-4 animate-fade-in">
          <div className="flex border-b border-gray-700">
            <TabButton tabName="unet">3D U-Net Architecture</TabButton>
            <TabButton tabName="gradcam">Grad-CAM Explainability</TabButton>
          </div>
          <div>
            {isLoading ? (
              <div className="flex items-center justify-center h-96 bg-gray-900 rounded-b-md text-gray-400 border border-gray-700 mt-[-1px]">
                <svg className="animate-spin h-6 w-6 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Loading Code...
              </div>
            ) : error ? (
                 <div className="flex items-center justify-center h-96 bg-gray-900 rounded-b-md text-red-400 border border-gray-700 mt-[-1px] text-center p-4">
                    <p>{error}</p>
                 </div>
            ) : (
                activeTab === 'unet' ? <CodeBlock code={unetCode} /> : <CodeBlock code={gradCamCode} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
