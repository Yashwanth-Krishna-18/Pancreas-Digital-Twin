
import React, { useRef, useState } from 'react';

interface UserInputProps {
  onImageUpload: (file: File) => void;
  isAnalyzing: boolean;
  uploadedFileName: string | null;
}

export const UserInput: React.FC<UserInputProps> = ({ onImageUpload, isAnalyzing, uploadedFileName }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null); // Clear previous errors
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
      if (allowedTypes.includes(file.type)) {
        onImageUpload(file);
      } else {
        setError('Invalid file type. Please upload a PNG, JPG, or WEBP image.');
        // Clear the input value so the user can re-select the same file
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  };

  const handleButtonClick = () => {
    setError(null); // Clear error when trying to select a new file
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4 shadow-lg h-full">
      <h2 className="text-lg font-semibold mb-3 text-cyan-300 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
        </svg>
        Or Upload Your Own CT Slice
      </h2>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
        disabled={isAnalyzing}
      />
      <button
        onClick={handleButtonClick}
        disabled={isAnalyzing}
        className="w-full h-24 p-3 bg-gray-700 hover:bg-gray-600 rounded-md text-white transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center border-2 border-dashed border-gray-600 hover:border-cyan-500"
      >
        <span className="text-lg font-semibold pointer-events-none">
          {uploadedFileName ? 'Change Image' : 'Select Image'}
        </span>
        {uploadedFileName && <span className="text-xs text-gray-400 mt-1 px-2 truncate max-w-full pointer-events-none">{uploadedFileName}</span>}
        {!uploadedFileName && <span className="text-xs text-gray-400 mt-1 pointer-events-none">PNG, JPG, or WEBP accepted</span>}
      </button>
      {error && (
        <p className="mt-2 text-sm text-red-400 text-center animate-fade-in">{error}</p>
      )}
    </div>
  );
};
