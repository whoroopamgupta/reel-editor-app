/**
 * Media utilities for video processing
 */

/**
 * Generate a thumbnail from a video file
 */
export async function generateThumbnail(videoFile) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    
    video.onloadedmetadata = () => {
      video.currentTime = Math.min(1, video.duration / 2);
    };
    
    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 270; // 9:16 aspect ratio thumbnail
      canvas.height = 480;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(video.src);
        resolve(URL.createObjectURL(blob));
      }, 'image/jpeg', 0.7);
    };
    
    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error('Failed to load video'));
    };
    
    video.src = URL.createObjectURL(videoFile);
  });
}

/**
 * Get video metadata (duration, dimensions)
 */
export async function getVideoMetadata(videoFile) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    
    video.onloadedmetadata = () => {
      const metadata = {
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
        aspectRatio: video.videoWidth / video.videoHeight
      };
      URL.revokeObjectURL(video.src);
      resolve(metadata);
    };
    
    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error('Failed to load video metadata'));
    };
    
    video.src = URL.createObjectURL(videoFile);
  });
}

/**
 * Load an image and get dimensions
 */
export async function loadImage(imageFile) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      resolve({
        image: img,
        width: img.width,
        height: img.height
      });
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error('Failed to load image'));
    };
    
    img.src = URL.createObjectURL(imageFile);
  });
}

/**
 * Create an ImageBitmap from a file (if supported)
 */
export async function createImageBitmapFromFile(imageFile) {
  if (typeof createImageBitmap !== 'undefined') {
    return await createImageBitmap(imageFile);
  }
  // Fallback to regular image loading
  const { image } = await loadImage(imageFile);
  return image;
}

/**
 * Check if MediaRecorder supports MP4
 */
export function supportsMP4Recording() {
  if (!window.MediaRecorder) return false;
  
  const types = [
    'video/mp4',
    'video/mp4;codecs=avc1',
    'video/mp4;codecs=h264',
    'video/mp4;codecs=avc1.42E01E'
  ];
  
  return types.some(type => MediaRecorder.isTypeSupported(type));
}

/**
 * Get the best supported video MIME type for MediaRecorder
 */
export function getBestVideoMimeType() {
  if (!window.MediaRecorder) return null;
  
  const types = [
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8,opus',
    'video/webm'
  ];
  
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  
  return null;
}

/**
 * Detect device capabilities
 */
export function getDeviceCapabilities() {
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const deviceMemory = navigator.deviceMemory || 4; // Default to 4GB if not available
  
  // Always use concurrency of 1 to prevent lag during bulk processing
  // Processing videos is memory-intensive and running multiple at once causes lag
  const defaultConcurrency = 1;
  
  return {
    isMobile,
    deviceMemory,
    defaultConcurrency,
    supportsOffscreenCanvas: typeof OffscreenCanvas !== 'undefined',
    supportsImageBitmap: typeof createImageBitmap !== 'undefined',
    supportsMP4: supportsMP4Recording()
  };
}

/**
 * Load a font and ensure it's ready for canvas rendering
 */
export async function loadFont(fontFamily, fontWeight = 'normal') {
  if (!document.fonts) {
    // Fallback: wait a bit for fonts to load
    await new Promise(resolve => setTimeout(resolve, 500));
    return;
  }
  
  try {
    await document.fonts.load(`${fontWeight} 16px ${fontFamily}`);
    await document.fonts.ready;
  } catch (error) {
    console.warn(`Failed to load font ${fontFamily}:`, error);
  }
}

/**
 * Format duration in seconds to MM:SS
 */
export function formatDuration(seconds) {
  if (!seconds || !isFinite(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format file size in bytes to human-readable string
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Merge video and audio streams
 */
export function mergeStreams(videoStream, audioTrack) {
  const videoTrack = videoStream.getVideoTracks()[0];
  if (!videoTrack) {
    throw new Error('No video track found');
  }
  
  const tracks = [videoTrack];
  if (audioTrack) {
    tracks.push(audioTrack);
  }
  
  return new MediaStream(tracks);
}

