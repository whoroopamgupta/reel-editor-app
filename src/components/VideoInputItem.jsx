import React, { useState, useRef } from 'react';
import { formatDuration } from '../utils/media-utils';
import KonvaPreview from './KonvaPreview';

export default function VideoInputItem({ 
  item, 
  onTextChange, 
  onLogoChange,
  onRemove, 
  onProcess,
  onDownload,
  isProcessing 
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const logoInputRef = useRef(null);
  
  const getStatusIcon = () => {
    switch (item.status) {
      case 'pending': return '⏳';
      case 'processing': return '⚙️';
      case 'done': return '✅';
      case 'error': return '❌';
      default: return '📹';
    }
  };
  
  const getStatusText = () => {
    switch (item.status) {
      case 'pending': return 'Ready';
      case 'processing': return `Processing ${item.progress}%`;
      case 'done': return 'Complete';
      case 'error': return 'Failed';
      default: return 'Ready';
    }
  };
  
  const handleOverlayTransform = (newOverlays) => {
    // Don't update during bulk processing to prevent lag
    if (isProcessing) return;
    
    // Update text position
    if (newOverlays.text) {
      onTextChange(item.id, newOverlays.text.value, {
        position: newOverlays.text.position
      });
    }
    
    // Update logo
    if (newOverlays.logo) {
      onLogoChange(item.id, null, {
        position: newOverlays.logo.position,
        scale: newOverlays.logo.scale,
        rotation: newOverlays.logo.rotation
      });
    }
  };
  
  return (
    <div className="video-input-item">
      <div className="video-input-layout">
        {/* Left Side: Form */}
        <div className="video-input-form">
          <div className="video-input-header">
            <div className="video-input-thumbnail-small">
              {item.thumbnail ? (
                <img src={item.thumbnail} alt={item.filename} />
              ) : (
                <div className="thumbnail-placeholder">
                  <span>🎬</span>
                </div>
              )}
              {item.duration && (
                <div className="duration-badge">
                  {formatDuration(item.duration)}
                </div>
              )}
            </div>
            
            <div className="video-input-info">
              <p className="text-sm font-weight-500">{item.filename}</p>
              <div className="status-indicator">
                <span className="status-icon">{getStatusIcon()}</span>
                <span className="text-xs">{getStatusText()}</span>
              </div>
            </div>
          </div>
          
          {/* Caption Input */}
          <div className="video-input-caption">
            <label>Caption</label>
            <textarea
              value={item.overlays?.text?.value || ''}
              onChange={(e) => onTextChange(item.id, e.target.value)}
              placeholder="Enter caption (use Enter for line breaks)"
              rows={4}
              disabled={item.status === 'processing'}
            />
          </div>
          
          {/* Actions */}
          <div className="video-input-actions-row">
            {item.status === 'done' && item.outputBlobUrl && (
              <button 
                className="small"
                onClick={() => onDownload(item)}
              >
                ⬇️ Download
              </button>
            )}
            
            {item.status === 'error' && (
              <button 
                className="small danger"
                onClick={() => onProcess(item.id)}
              >
                🔄 Retry
              </button>
            )}
            
            <button 
              className="small secondary"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? '▲' : '▼'} Options
            </button>
            
            <button 
              className="small danger"
              onClick={() => onRemove(item.id)}
              disabled={item.status === 'processing'}
            >
              🗑️ Remove
            </button>
          </div>
      
          {/* Progress Bar */}
          {item.status === 'processing' && (
            <div className="video-input-progress">
              <div className="progress-bar-track">
                <div 
                  className="progress-bar-fill" 
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </div>
          )}
          
          {/* Expanded Options */}
          {isExpanded && (
            <div className="video-input-options">
              <div className="options-grid">
                <div className="option-group">
                  <label>Font Size: {item.overlays?.text?.fontSize || 64}px</label>
                  <input
                    type="range"
                    min="32"
                    max="120"
                    value={item.overlays?.text?.fontSize || 64}
                    onChange={(e) => onTextChange(item.id, item.overlays?.text?.value, {
                      fontSize: parseInt(e.target.value)
                    })}
                  />
                  <p className="text-xs text-muted">Text wraps at 70% width, positioned at 25% from top</p>
                </div>
                
                <div className="option-group">
                  <label>Logo</label>
                  <button 
                    className="small secondary"
                    onClick={() => logoInputRef.current?.click()}
                  >
                    {item.overlays?.logo ? '📷 Change' : '📷 Add Logo'}
                  </button>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) onLogoChange(item.id, file);
                    }}
                  />
                  {item.overlays?.logo && (
                    <p className="text-xs text-muted mt-1">{item.overlays.logo.filename}</p>
                  )}
                </div>
                
                {item.overlays?.logo && (
                  <div className="option-group">
                    <label>Logo Size: {(item.overlays.logo.scale * 100).toFixed(0)}%</label>
                    <input
                      type="range"
                      min="0.3"
                      max="1.5"
                      step="0.1"
                      value={item.overlays.logo.scale || 0.8}
                      onChange={(e) => onLogoChange(item.id, null, {
                        scale: parseFloat(e.target.value)
                      })}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
          
          {item.errorMessage && (
            <div className="error-message">
              ⚠️ {item.errorMessage}
            </div>
          )}
        </div>
        
        {/* Right Side: Preview (Desktop Only) */}
        <div className="video-input-preview">
          <div className="preview-header">
            <h4>Preview</h4>
            <p className="text-xs text-muted">Drag to reposition</p>
          </div>
          <div className="preview-content">
            <KonvaPreview
              videoFile={item.file}
              overlays={item.overlays}
              width={1080}
              height={1920}
              scale={0.25}
              onTransform={handleOverlayTransform}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

