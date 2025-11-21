import React, { useState, useRef } from 'react';
import { editImageWithPrompt } from '../services/geminiImageService.ts';
import { blobToBase64 } from '../utils.ts';

export const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<{ url: string; base64: string; mimeType: string; } | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('Add a retro filter');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setEditedImage(null);
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
      if (allowedTypes.includes(file.type)) {
        try {
          const base64 = await blobToBase64(file);
          setOriginalImage({
            url: URL.createObjectURL(file),
            base64,
            mimeType: file.type
          });
        } catch (err) {
            setError('Could not process the image file.');
            console.error(err);
        }
      } else {
        setError('Invalid file type. Please upload a PNG, JPG, or WEBP image.');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  };
  
  const handleGenerate = async () => {
    if (!originalImage || !prompt) {
        setError("Please upload an image and provide a prompt.");
        return;
    }
    
    setIsLoading(true);
    setError(null);
    setEditedImage(null);

    try {
        const newImageBase64 = await editImageWithPrompt(originalImage.base64, originalImage.mimeType, prompt);
        setEditedImage(`data:image/png;base64,${newImageBase64}`);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred during image generation.';
        setError(errorMessage);
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-4 space-y-4">
      <h2 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400">
        Generative Image Editor (Gemini 2.5 Flash Image)
      </h2>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        {/* Input Column */}
        <div className="space-y-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/png, image/jpeg, image/webp"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-md text-white transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center border-2 border-dashed border-gray-600 hover:border-cyan-500"
          >
           {!originalImage ? (
                <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mb-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="font-semibold">Click to upload an image</span>
                <span className="text-xs text-gray-400 mt-1">PNG, JPG, or WEBP</span>
              </>
            ) : (
                <span className="font-semibold">Click to change image</span>
            )}
          </button>
          
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., 'Add a retro filter'"
            disabled={isLoading}
            className="w-full bg-gray-700 border border-gray-600 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:outline-none disabled:opacity-50"
          />
          
          <button
            onClick={handleGenerate}
            disabled={isLoading || !originalImage || !prompt}
            className="w-full px-6 py-3 bg-cyan-500 text-gray-900 font-bold rounded-md hover:bg-cyan-400 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
              </>
            ) : 'Generate Edit'}
          </button>
        </div>

        {/* Results Column */}
        <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col items-center">
                <h3 className="font-semibold text-gray-400 mb-2">Original</h3>
                <div className="aspect-square w-full bg-gray-900/50 rounded-md overflow-hidden flex items-center justify-center">
                 {originalImage ? (
                    <img src={originalImage.url} alt="Original" className="w-full h-full object-contain" />
                  ) : (
                    <p className="text-gray-500 text-sm">No image selected</p>
                  )}
                </div>
            </div>
             <div className="flex flex-col items-center">
                <h3 className="font-semibold text-gray-400 mb-2">Edited</h3>
                <div className="aspect-square w-full bg-gray-900/50 rounded-md overflow-hidden flex items-center justify-center">
                  {isLoading ? (
                     <svg className="animate-spin h-8 w-8 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : editedImage ? (
                    <img src={editedImage} alt="Edited" className="w-full h-full object-contain animate-fade-in" />
                  ) : (
                     <p className="text-gray-500 text-sm">Output will appear here</p>
                  )}
                </div>
            </div>
        </div>
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-400 text-center animate-fade-in">{error}</p>
      )}
    </div>
  );
};