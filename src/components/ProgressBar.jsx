import React from 'react';

export default function ProgressBar({ progress, label, showPercentage = true }) {
  const percentage = Math.min(100, Math.max(0, progress || 0));
  
  return (
    <div className="progress-bar-container">
      {label && (
        <div className="flex justify-between mb-1">
          <span className="text-sm">{label}</span>
          {showPercentage && (
            <span className="text-sm text-muted">{percentage}%</span>
          )}
        </div>
      )}
      <div className="progress-bar-track">
        <div 
          className="progress-bar-fill" 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

