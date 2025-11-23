import React from 'react';

const RESOLUTIONS = [
  { label: '1080×1920 (Full HD)', width: 1080, height: 1920 },
  { label: '720×1280 (HD)', width: 720, height: 1280 }
];

export default function SettingsPanel({ settings, onChange }) {
  const handleChange = (field, value) => {
    onChange({ ...settings, [field]: value });
  };
  
  const handleResolutionChange = (e) => {
    const resolution = RESOLUTIONS[parseInt(e.target.value)];
    handleChange('resolution', resolution);
  };
  
  return (
    <div className="settings-panel panel">
      <h3 className="mb-3">Export Settings</h3>
      
      <div className="form-group mb-3">
        <label>Resolution</label>
        <select
          value={RESOLUTIONS.findIndex(r => 
            r.width === settings.resolution.width && 
            r.height === settings.resolution.height
          )}
          onChange={handleResolutionChange}
        >
          {RESOLUTIONS.map((res, idx) => (
            <option key={idx} value={idx}>{res.label}</option>
          ))}
        </select>
        <p className="text-xs text-muted mt-1">
          Lower resolution = faster processing
        </p>
      </div>
      
      <div className="form-group mb-3">
        <label>Concurrency: {settings.concurrency}</label>
        <input
          type="range"
          min="1"
          max="3"
          value={settings.concurrency}
          onChange={(e) => handleChange('concurrency', parseInt(e.target.value))}
        />
        <p className="text-xs text-muted">
          Number of videos to process simultaneously
        </p>
      </div>
      
      <div className="form-group mb-3">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={settings.lowPowerMode}
            onChange={(e) => handleChange('lowPowerMode', e.target.checked)}
          />
          <span>Low-power mode</span>
        </label>
        <p className="text-xs text-muted">
          Forces 720p and single concurrency
        </p>
      </div>
      
      <div className="form-group">
        <label>Default Font</label>
        <select
          value={settings.defaultFont}
          onChange={(e) => handleChange('defaultFont', e.target.value)}
        >
          <option value="Inter">Inter</option>
          <option value="Arial">Arial</option>
          <option value="Helvetica">Helvetica</option>
          <option value="Georgia">Georgia</option>
        </select>
      </div>
      
      <div className="settings-info mt-3 p-2" style={{ 
        background: 'rgba(86, 182, 246, 0.1)', 
        borderRadius: 'var(--radius)',
        fontSize: '12px'
      }}>
        <p className="text-muted">
          💡 Tip: Use 720p for faster exports. Desktop default: 2 concurrent jobs.
        </p>
      </div>
    </div>
  );
}

