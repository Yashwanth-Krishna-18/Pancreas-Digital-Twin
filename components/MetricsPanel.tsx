
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { AnalysisResult } from '../types.ts';

interface MetricsPanelProps {
  result: AnalysisResult;
}

const MetricCard: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div className="bg-gray-700 p-4 rounded-lg text-center shadow-md">
    <p className="text-sm text-gray-400">{label}</p>
    <p className={`text-2xl font-bold ${color}`}>{value}</p>
  </div>
);

export const MetricsPanel: React.FC<MetricsPanelProps> = ({ result }) => {
  const { metrics, shapFeatures } = result;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold mb-4 text-cyan-300">Evaluation Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard label="Dice Coefficient" value={metrics.diceCoefficient.toFixed(3)} color="text-green-400" />
          <MetricCard label="IoU" value={metrics.iou.toFixed(3)} color="text-green-400" />
          <MetricCard label="Precision" value={metrics.precision.toFixed(3)} color="text-blue-400" />
          <MetricCard label="Recall" value={metrics.recall.toFixed(3)} color="text-purple-400" />
        </div>
      </div>

      <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold text-cyan-300">SHAP Feature Importance</h3>
        <p className="text-xs text-gray-400 mt-1 mb-4">Explains the output of the 3D U-Net model.</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shapFeatures} layout="vertical" margin={{ top: 5, right: 20, left: 100, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
              <XAxis type="number" stroke="#9CA3AF" />
              <YAxis dataKey="name" type="category" width={150} stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <Tooltip
                cursor={{ fill: 'rgba(100, 116, 139, 0.2)' }}
                contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
              />
              <Legend />
              <Bar dataKey="value" name="Importance" fill="#2563EB" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};