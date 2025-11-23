import React, { useState, useEffect } from 'react';
import ProgressBar from './ProgressBar';
import { processVideo } from '../utils/video-processor';
import { getFFmpegWrapper } from '../utils/ffmpeg-wrapper';

export default function QueueManager({ 
  items, 
  concurrency, 
  onItemUpdate,
  onComplete 
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [queue, setQueue] = useState([]);
  const [activeJobs, setActiveJobs] = useState(new Map());
  const [ffmpegReady, setFfmpegReady] = useState(false);
  const [showFFmpegModal, setShowFFmpegModal] = useState(false);
  
  useEffect(() => {
    // Build queue from pending items
    const pendingItems = items.filter(item => item.status === 'pending');
    setQueue(pendingItems.map(item => item.id));
  }, [items]);
  
  const initFFmpeg = async () => {
    setShowFFmpegModal(true);
    try {
      const ffmpeg = getFFmpegWrapper();
      await ffmpeg.init();
      setFfmpegReady(true);
      setShowFFmpegModal(false);
      return true;
    } catch (error) {
      console.error('Failed to initialize FFmpeg:', error);
      alert('Failed to load video encoder. Please refresh and try again.');
      setShowFFmpegModal(false);
      return false;
    }
  };
  
  const processNextInQueue = async () => {
    if (queue.length === 0 || activeJobs.size >= concurrency) {
      return;
    }
    
    const itemId = queue[0];
    const item = items.find(i => i.id === itemId);
    
    if (!item) {
      setQueue(prev => prev.slice(1));
      return;
    }
    
    // Remove from queue and add to active jobs
    setQueue(prev => prev.slice(1));
    setActiveJobs(prev => new Map(prev).set(itemId, { progress: 0 }));
    
    // Update item status
    onItemUpdate(itemId, { status: 'processing', progress: 0 });
    
    try {
      // Process the video
      const result = await processVideo(item, (progress) => {
        setActiveJobs(prev => new Map(prev).set(itemId, { progress }));
        onItemUpdate(itemId, { progress });
      });
      
      // Update with result
      onItemUpdate(itemId, {
        status: 'done',
        progress: 100,
        outputBlob: result.blob,
        outputBlobUrl: result.url,
        outputFilename: result.filename
      });
      
    } catch (error) {
      console.error('Processing failed:', error);
      onItemUpdate(itemId, {
        status: 'error',
        progress: 0,
        errorMessage: error.message
      });
    } finally {
      // Remove from active jobs
      setActiveJobs(prev => {
        const next = new Map(prev);
        next.delete(itemId);
        return next;
      });
    }
  };
  
  useEffect(() => {
    if (isProcessing && queue.length > 0 && activeJobs.size < concurrency) {
      processNextInQueue();
    }
    
    if (isProcessing && queue.length === 0 && activeJobs.size === 0) {
      setIsProcessing(false);
      if (onComplete) onComplete();
    }
  }, [isProcessing, queue, activeJobs, concurrency]);
  
  const handleStart = async () => {
    if (!ffmpegReady) {
      const success = await initFFmpeg();
      if (!success) return;
    }
    
    setIsProcessing(true);
  };
  
  const handlePause = () => {
    setIsProcessing(false);
  };
  
  const handleCancel = (itemId) => {
    setQueue(prev => prev.filter(id => id !== itemId));
    onItemUpdate(itemId, { status: 'pending', progress: 0 });
  };
  
  const pendingCount = items.filter(i => i.status === 'pending').length;
  const processingCount = items.filter(i => i.status === 'processing').length;
  const doneCount = items.filter(i => i.status === 'done').length;
  const errorCount = items.filter(i => i.status === 'error').length;
  const totalCount = items.length;
  
  const overallProgress = totalCount > 0 
    ? Math.round((doneCount / totalCount) * 100)
    : 0;
  
  return (
    <div className="queue-manager panel">
      <h3 className="mb-3">Processing Queue</h3>
      
      <div className="queue-stats mb-3">
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label text-muted">Pending</span>
            <span className="stat-value">{pendingCount}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label text-muted">Processing</span>
            <span className="stat-value text-accent">{processingCount}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label text-muted">Done</span>
            <span className="stat-value" style={{ color: '#4ade80' }}>{doneCount}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label text-muted">Errors</span>
            <span className="stat-value text-danger">{errorCount}</span>
          </div>
        </div>
      </div>
      
      <ProgressBar 
        progress={overallProgress} 
        label="Overall Progress"
      />
      
      <div className="queue-controls flex gap-2 mt-3">
        {!isProcessing ? (
          <button 
            onClick={handleStart}
            disabled={pendingCount === 0}
          >
            ▶️ Start Processing
          </button>
        ) : (
          <button 
            className="secondary"
            onClick={handlePause}
          >
            ⏸️ Pause
          </button>
        )}
      </div>
      
      {activeJobs.size > 0 && (
        <div className="active-jobs mt-3">
          <h4 className="text-sm mb-2">Active Jobs</h4>
          {Array.from(activeJobs.entries()).map(([itemId, job]) => {
            const item = items.find(i => i.id === itemId);
            return (
              <div key={itemId} className="active-job-item mb-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm">{item?.filename}</span>
                  <button 
                    className="small danger"
                    onClick={() => handleCancel(itemId)}
                  >
                    Cancel
                  </button>
                </div>
                <ProgressBar progress={job.progress} showPercentage={true} />
              </div>
            );
          })}
        </div>
      )}
      
      {showFFmpegModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px', padding: 'var(--space-3)' }}>
            <h3 className="mb-3">Loading Video Encoder</h3>
            <p className="text-sm text-muted mb-3">
              Downloading FFmpeg.wasm (~32 MB). This happens once per session and enables 
              high-quality MP4 exports.
            </p>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
          </div>
        </div>
      )}
    </div>
  );
}

