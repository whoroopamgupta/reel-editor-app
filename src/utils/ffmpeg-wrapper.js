/**
 * FFmpeg wrapper for managing the worker
 */

class FFmpegWrapper {
  constructor() {
    this.worker = null;
    this.isReady = false;
    this.initPromise = null;
    this.callbacks = new Map();
    this.messageId = 0;
  }
  
  /**
   * Initialize the FFmpeg worker
   */
  async init(onProgress) {
    if (this.isReady) return;
    if (this.initPromise) return this.initPromise;
    
    this.initPromise = new Promise((resolve, reject) => {
      this.worker = new Worker(
        new URL('../workers/ffmpegWorker.js', import.meta.url),
        { type: 'module' }
      );
      
      this.worker.onmessage = (event) => {
        const { type, data, error, progress, message } = event.data;
        
        switch (type) {
          case 'ready':
            this.isReady = true;
            resolve();
            break;
            
          case 'progress':
            if (onProgress) {
              onProgress(progress);
            }
            break;
            
          case 'log':
            console.log('[FFmpeg]', message);
            break;
            
          case 'complete':
            // Handle in transcode method
            break;
            
          case 'error':
            console.error('[FFmpeg Error]', error);
            reject(new Error(error));
            break;
        }
      };
      
      this.worker.onerror = (error) => {
        console.error('[FFmpeg Worker Error]', error);
        reject(error);
      };
      
      // Send init message
      this.worker.postMessage({ type: 'init' });
    });
    
    return this.initPromise;
  }
  
  /**
   * Transcode a video blob to MP4
   */
  async transcode(inputBlob, onProgress) {
    if (!this.isReady) {
      throw new Error('FFmpeg not initialized');
    }
    
    return new Promise(async (resolve, reject) => {
      try {
        const inputData = new Uint8Array(await inputBlob.arrayBuffer());
        const inputName = 'input.webm';
        const outputName = 'output.mp4';
        
        // Set up message handler for this transcode operation
        const messageHandler = (event) => {
          const { type, data, error, progress } = event.data;
          
          switch (type) {
            case 'progress':
              if (onProgress) {
                onProgress(progress);
              }
              break;
              
            case 'complete':
              this.worker.removeEventListener('message', messageHandler);
              const blob = new Blob([data], { type: 'video/mp4' });
              resolve(blob);
              break;
              
            case 'error':
              this.worker.removeEventListener('message', messageHandler);
              reject(new Error(error));
              break;
          }
        };
        
        this.worker.addEventListener('message', messageHandler);
        
        // Send transcode request
        this.worker.postMessage({
          type: 'transcode',
          payload: {
            inputData,
            inputName,
            outputName,
            options: {
              preset: 'veryfast',
              crf: 23
            }
          }
        }, [inputData.buffer]);
        
      } catch (error) {
        reject(error);
      }
    });
  }
  
  /**
   * Terminate the worker
   */
  terminate() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.isReady = false;
      this.initPromise = null;
    }
  }
}

// Singleton instance
let instance = null;

export function getFFmpegWrapper() {
  if (!instance) {
    instance = new FFmpegWrapper();
  }
  return instance;
}

export function resetFFmpegWrapper() {
  if (instance) {
    instance.terminate();
    instance = null;
  }
}

