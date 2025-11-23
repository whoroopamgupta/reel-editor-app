import { getBestVideoMimeType, supportsMP4Recording, loadFont, mergeStreams } from './media-utils';
import { getFFmpegWrapper } from './ffmpeg-wrapper';
import { generateOutputFilename } from './zip-stream';

/**
 * Process a video with overlays
 */
export async function processVideo(item, onProgress) {
  const { file, overlays, filename } = item;
  const width = 1080;
  const height = 1920;
  
  try {
    // Step 1: Load fonts
    if (overlays.text?.fontFamily) {
      await loadFont(overlays.text.fontFamily);
      onProgress(5);
    }
    
    // Step 2: Create video element
    const video = document.createElement('video');
    video.src = URL.createObjectURL(file);
    video.muted = true;
    video.playsInline = true;
    
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = reject;
    });
    
    onProgress(10);
    
    // Step 3: Create canvas for rendering
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    // Step 4: Load logo if present
    let logoImage = null;
    if (overlays.logo?.file) {
      logoImage = await loadLogoImage(overlays.logo.file);
      onProgress(15);
    }
    
    // Step 5: Set up MediaRecorder
    const mimeType = getBestVideoMimeType();
    if (!mimeType) {
      throw new Error('MediaRecorder not supported in this browser');
    }
    
    const useMP4 = supportsMP4Recording();
    
    // Get canvas stream
    const canvasStream = canvas.captureStream(30);
    
    // Get audio from video
    const audioStream = video.captureStream ? video.captureStream() : null;
    const audioTrack = audioStream?.getAudioTracks()[0];
    
    // Merge streams
    const finalStream = audioTrack 
      ? mergeStreams(canvasStream, audioTrack)
      : canvasStream;
    
    const mediaRecorder = new MediaRecorder(finalStream, {
      mimeType,
      videoBitsPerSecond: 5000000 // 5 Mbps
    });
    
    const chunks = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunks.push(e.data);
      }
    };
    
    onProgress(20);
    
    // Step 6: Record video
    const recordedBlob = await new Promise((resolve, reject) => {
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        resolve(blob);
      };
      
      mediaRecorder.onerror = reject;
      
      mediaRecorder.start(100); // Collect data every 100ms
      video.currentTime = 0;
      video.play();
      
      // Render loop
      const renderFrame = () => {
        if (video.paused || video.ended) {
          mediaRecorder.stop();
          return;
        }
        
        // Draw video frame
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, height);
        
        // Calculate video scaling to fit canvas (cover)
        const videoAspect = video.videoWidth / video.videoHeight;
        const canvasAspect = width / height;
        
        let drawWidth, drawHeight, drawX, drawY;
        
        if (videoAspect > canvasAspect) {
          drawHeight = height;
          drawWidth = height * videoAspect;
          drawX = (width - drawWidth) / 2;
          drawY = 0;
        } else {
          drawWidth = width;
          drawHeight = width / videoAspect;
          drawX = 0;
          drawY = (height - drawHeight) / 2;
        }
        
        ctx.drawImage(video, drawX, drawY, drawWidth, drawHeight);
        
        // Draw overlays
        drawOverlays(ctx, overlays, logoImage, width, height);
        
        // Update progress
        const progress = 20 + (video.currentTime / video.duration) * 50;
        onProgress(Math.round(progress));
        
        requestAnimationFrame(renderFrame);
      };
      
      renderFrame();
    });
    
    onProgress(70);
    
    // Clean up video
    video.pause();
    URL.revokeObjectURL(video.src);
    
    // Step 7: Generate output filename
    const outputFilename = generateOutputFilename(filename, 'default', width, height);
    
    // Step 8: Transcode if needed
    let finalBlob = recordedBlob;
    let finalFilename = outputFilename;
    
    if (!useMP4) {
      // Need to transcode to MP4
      try {
        const ffmpeg = getFFmpegWrapper();
        finalBlob = await ffmpeg.transcode(recordedBlob, (progress) => {
          onProgress(70 + Math.round(progress * 0.3));
        });
      } catch (error) {
        console.warn('FFmpeg transcoding failed, using WebM:', error);
        // Fallback to WebM if FFmpeg fails
        finalFilename = outputFilename.replace('.mp4', '.webm');
        // Keep the recordedBlob as-is
      }
    }
    
    onProgress(100);
    
    // Step 9: Create output
    const outputUrl = URL.createObjectURL(finalBlob);
    
    return {
      blob: finalBlob,
      url: outputUrl,
      filename: finalFilename
    };
    
  } catch (error) {
    console.error('Video processing error:', error);
    throw error;
  }
}

/**
 * Load logo image
 */
async function loadLogoImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/**
 * Wrap text to fit within a maximum width
 */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const testLine = currentLine + ' ' + word;
    const metrics = ctx.measureText(testLine);
    
    if (metrics.width > maxWidth) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  lines.push(currentLine);
  return lines;
}

/**
 * Draw overlays on canvas
 */
function drawOverlays(ctx, overlays, logoImage, width, height) {
  // Draw individual text (white with black shadow)
  if (overlays.text?.value) {
    const text = overlays.text;
    
    ctx.save();
    ctx.font = `900 italic ${text.fontSize}px ${text.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Text wrapping - 70% of video width
    const maxWidth = width * 0.7;
    
    // Process each line (handle manual line breaks)
    const manualLines = text.value.split('\n');
    const allLines = [];
    
    manualLines.forEach(line => {
      if (line.trim()) {
        const wrappedLines = wrapText(ctx, line, maxWidth);
        allLines.push(...wrappedLines);
      } else {
        allLines.push(''); // Preserve empty lines
      }
    });
    
    // Position at 25% from top
    const lineHeight = text.fontSize * text.lineHeight;
    const startY = text.position.y;
    
    allLines.forEach((line, index) => {
      if (!line) return;
      
      const y = startY + index * lineHeight;
      const x = width / 2; // Center horizontally
      
      // Draw white text with black shadow for contrast and extra stroke for boldness
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = text.fontSize * 0.02;
      ctx.lineJoin = 'round';
      
      // Black shadow/outline effect - stronger for bolder look
      const shadowOffset = text.fontSize * 0.05;
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = text.fontSize * 0.12;
      ctx.shadowOffsetX = shadowOffset;
      ctx.shadowOffsetY = shadowOffset;
      
      // Draw stroke and fill for extra boldness
      ctx.strokeText(line, x, y);
      ctx.fillText(line, x, y);
    });
    
    ctx.restore();
  }
  
  // Draw global text (red with black shadow - same style as caption)
  if (overlays.globalText?.value) {
    const globalText = overlays.globalText;
    
    ctx.save();
    ctx.font = `900 italic ${globalText.fontSize}px ${globalText.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Text wrapping - 70% of video width
    const maxWidth = width * 0.7;
    
    // Process each line (handle manual line breaks)
    const manualLines = globalText.value.split('\n');
    const allLines = [];
    
    manualLines.forEach(line => {
      if (line.trim()) {
        const wrappedLines = wrapText(ctx, line, maxWidth);
        allLines.push(...wrappedLines);
      } else {
        allLines.push(''); // Preserve empty lines
      }
    });
    
    // Position at 55% from top (above logo which is at 70%)
    const lineHeight = globalText.fontSize * globalText.lineHeight;
    const startY = globalText.position.y;
    
    allLines.forEach((line, index) => {
      if (!line) return;
      
      const y = startY + index * lineHeight;
      const x = width / 2; // Center horizontally
      
      // Draw red text with black shadow for contrast and extra stroke for boldness
      ctx.fillStyle = '#FF0000';
      ctx.strokeStyle = '#FF0000';
      ctx.lineWidth = globalText.fontSize * 0.02;
      ctx.lineJoin = 'round';
      
      // Black shadow/outline effect - stronger for bolder look
      const shadowOffset = globalText.fontSize * 0.05;
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = globalText.fontSize * 0.12;
      ctx.shadowOffsetX = shadowOffset;
      ctx.shadowOffsetY = shadowOffset;
      
      // Draw stroke and fill for extra boldness
      ctx.strokeText(line, x, y);
      ctx.fillText(line, x, y);
    });
    
    ctx.restore();
  }
  
  // Draw logo
  if (overlays.logo && logoImage) {
    const logo = overlays.logo;
    
    ctx.save();
    ctx.globalAlpha = logo.opacity;
    
    const logoWidth = logoImage.width * logo.scale;
    const logoHeight = logoImage.height * logo.scale;
    
    ctx.translate(logo.position.x, logo.position.y);
    ctx.rotate((logo.rotation * Math.PI) / 180);
    
    ctx.drawImage(
      logoImage,
      -logoWidth / 2,
      -logoHeight / 2,
      logoWidth,
      logoHeight
    );
    
    ctx.restore();
  }
}

