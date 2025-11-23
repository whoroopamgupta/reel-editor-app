import React, { useRef, useState } from 'react';

export default function UploadDropzone({ onVideoAdd, onMultipleVideosAdd }) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    const videoFiles = files.filter(file => file.type.startsWith('video/'));
    
    if (videoFiles.length > 0) {
      if (onMultipleVideosAdd) {
        onMultipleVideosAdd(videoFiles);
      } else {
        videoFiles.forEach(file => onVideoAdd(file));
      }
    }
    
    // Reset input so same file can be selected again
    e.target.value = '';
  };
  
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };
  
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const videoFiles = files.filter(file => file.type.startsWith('video/'));
    
    if (videoFiles.length > 0) {
      if (onMultipleVideosAdd) {
        onMultipleVideosAdd(videoFiles);
      } else {
        videoFiles.forEach(file => onVideoAdd(file));
      }
    }
  };
  
  return (
    <div className="upload-section">
      <div
        className={`add-video-dropzone ${isDragging ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="upload-icon">📹</div>
        <h3>Add Videos</h3>
        <p className="text-sm text-muted">Click or drag & drop multiple videos</p>
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="video/*"
        onChange={handleFileSelect}
      />
      
      <p className="text-xs text-muted mt-2 text-center">
        Recommended: 1080×1920 vertical videos (9:16)
      </p>
      
      <div className="info-banner mt-3">
        <p className="text-sm">
          🔒 <strong>All processing runs locally</strong> — your files are never uploaded.
        </p>
      </div>
    </div>
  );
}

