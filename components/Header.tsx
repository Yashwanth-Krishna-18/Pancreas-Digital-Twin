
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="w-full p-4 md:p-6 bg-gray-900/80 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
      <div className="container mx-auto text-center">
        <h1 className="text-2xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
          Pancreas Digital Twin
        </h1>
        <p className="mt-2 text-sm md:text-base text-gray-400">
          AI-Powered Early Detection of Pancreatic Disorders
        </p>
      </div>
    </header>
  );
};
