import React from 'react';
import { formatDuration } from '../utils/media-utils';

export default function VideoCard({ item, onEdit, onRemove, onSelect, isSelected }) {
  const getStatusBadge = () => {
    const statusMap = {
      pending: 'Pending',
      processing: 'Processing',
      done: 'Done',
      error: 'Error'
    };
    return statusMap[item.status] || 'Unknown';
  };
  
  const handleCardClick = (e) => {
    if (e.target.closest('.card-actions')) return;
    if (onSelect) onSelect(item.id);
  };
  
  return (
    <div 
      className={`video-card ${isSelected ? 'selected' : ''}`}
      onClick={handleCardClick}
    >
      <div className="video-card-thumbnail">
        {item.thumbnail ? (
          <img src={item.thumbnail} alt={item.filename} />
        ) : (
          <div className="thumbnail-placeholder">
            <span>🎬</span>
          </div>
        )}
        <div className={`badge ${item.status}`}>
          {getStatusBadge()}
        </div>
        {item.duration && (
          <div className="duration-badge">
            {formatDuration(item.duration)}
          </div>
        )}
      </div>
      
      <div className="video-card-content">
        <h4 className="video-card-title" title={item.filename}>
          {item.filename}
        </h4>
        
        {item.overlays?.text?.value && (
          <p className="video-card-text text-sm text-muted">
            {item.overlays.text.value.split('\n')[0]}
            {item.overlays.text.value.includes('\n') && '...'}
          </p>
        )}
        
        <div className="card-actions flex gap-2 mt-2">
          <button 
            className="small secondary" 
            onClick={(e) => {
              e.stopPropagation();
              onEdit(item.id);
            }}
          >
            ✏️ Edit
          </button>
          
          {item.status === 'done' && item.outputBlobUrl && (
            <a 
              href={item.outputBlobUrl} 
              download={item.outputFilename}
              className="btn-download small"
              onClick={(e) => e.stopPropagation()}
            >
              ⬇️ Download
            </a>
          )}
          
          {item.status === 'error' && (
            <button 
              className="small danger"
              onClick={(e) => {
                e.stopPropagation();
                if (item.errorMessage) {
                  alert(`Error: ${item.errorMessage}`);
                }
              }}
            >
              ⚠️ Details
            </button>
          )}
          
          <button 
            className="small danger" 
            onClick={(e) => {
              e.stopPropagation();
              if (confirm(`Remove ${item.filename}?`)) {
                onRemove(item.id);
              }
            }}
          >
            🗑️
          </button>
        </div>
        
        {item.progress > 0 && item.progress < 100 && item.status === 'processing' && (
          <div className="video-card-progress mt-2">
            <div className="progress-bar-track">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${item.progress}%` }}
              />
            </div>
            <span className="text-xs text-muted">{item.progress}%</span>
          </div>
        )}
      </div>
    </div>
  );
}

