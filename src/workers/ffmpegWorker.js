import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';

let ffmpeg = null;
let isLoaded = false;

/**
 * Initialize FFmpeg with multiple CDN fallbacks
 */
async function init() {
  if (isLoaded) return;
  
  try {
    ffmpeg = new FFmpeg();
    
    // Log progress
    ffmpeg.on('log', ({ message }) => {
      self.postMessage({ type: 'log', message });
    });
    
    // Report progress
    ffmpeg.on('progress', ({ progress, time }) => {
      self.postMessage({ 
        type: 'progress', 
        progress: Math.round(progress * 100),
        time 
      });
    });
    
    // Try multiple CDN sources
    const cdnSources = [
      'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd',
      'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd',
    ];
    
    let lastError = null;
    
    for (const baseURL of cdnSources) {
      try {
        self.postMessage({ type: 'log', message: `Trying to load from ${baseURL}...` });
        
        const coreURL = await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript');
        const wasmURL = await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm');
        
        await ffmpeg.load({
          coreURL,
          wasmURL,
        });
        
        isLoaded = true;
        self.postMessage({ type: 'ready' });
        return;
      } catch (error) {
        lastError = error;
        self.postMessage({ type: 'log', message: `Failed to load from ${baseURL}: ${error.message}` });
        continue;
      }
    }
    
    // If all sources failed
    throw new Error(`Failed to load FFmpeg from all sources. Last error: ${lastError?.message || 'Unknown'}`);
    
  } catch (error) {
    self.postMessage({ 
      type: 'error', 
      error: `Failed to load FFmpeg: ${error.message}` 
    });
    throw error;
  }
}

/**
 * Transcode video to MP4 (H.264 + AAC)
 */
async function transcode(inputData, inputName, outputName, options = {}) {
  if (!isLoaded) {
    throw new Error('FFmpeg not loaded');
  }
  
  try {
    // Write input file to FFmpeg virtual filesystem
    await ffmpeg.writeFile(inputName, inputData);
    
    // Build FFmpeg command
    const args = [
      '-i', inputName,
      '-c:v', 'libx264',
      '-preset', options.preset || 'veryfast',
      '-crf', String(options.crf || 23),
      '-profile:v', 'high',
      '-level', '4.0',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-movflags', '+faststart',
      outputName
    ];
    
    // Execute FFmpeg command
    await ffmpeg.exec(args);
    
    // Read output file
    const data = await ffmpeg.readFile(outputName);
    
    // Clean up virtual filesystem
    try {
      await ffmpeg.deleteFile(inputName);
      await ffmpeg.deleteFile(outputName);
    } catch (e) {
      console.warn('Failed to clean up FFmpeg files:', e);
    }
    
    return data;
  } catch (error) {
    self.postMessage({ 
      type: 'error', 
      error: `Transcode failed: ${error.message}` 
    });
    throw error;
  }
}

/**
 * Handle messages from main thread
 */
self.onmessage = async (event) => {
  const { type, payload } = event.data;
  
  try {
    switch (type) {
      case 'init':
        await init();
        break;
        
      case 'transcode':
        const { inputData, inputName, outputName, options } = payload;
        const outputData = await transcode(inputData, inputName, outputName, options);
        self.postMessage({ 
          type: 'complete', 
          data: outputData 
        }, [outputData.buffer]);
        break;
        
      case 'terminate':
        if (ffmpeg) {
          ffmpeg.terminate();
          ffmpeg = null;
          isLoaded = false;
        }
        self.postMessage({ type: 'terminated' });
        break;
        
      default:
        throw new Error(`Unknown message type: ${type}`);
    }
  } catch (error) {
    self.postMessage({ 
      type: 'error', 
      error: error.message 
    });
  }
};

