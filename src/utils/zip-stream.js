import { zipSync, strToU8 } from 'fflate';

/**
 * Create a ZIP file from multiple video blobs and download it
 */
export async function createAndDownloadZip(items, outputManifest) {
  try {
    const files = {};
    
    // Add video files
    for (const item of items) {
      if (item.outputBlob && item.status === 'done') {
        const filename = item.outputFilename || `${item.filename}_processed.mp4`;
        const arrayBuffer = await item.outputBlob.arrayBuffer();
        files[filename] = new Uint8Array(arrayBuffer);
      }
    }
    
    // Add outputs.json manifest
    if (outputManifest) {
      const manifestJson = JSON.stringify(outputManifest, null, 2);
      files['outputs.json'] = strToU8(manifestJson);
    }
    
    // Create ZIP
    const zipped = zipSync(files, {
      level: 0 // No compression for video files (already compressed)
    });
    
    // Download
    const blob = new Blob([zipped], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reels_export_${Date.now()}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // Cleanup
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    
    return true;
  } catch (error) {
    console.error('Failed to create ZIP:', error);
    throw error;
  }
}

/**
 * Download a single file
 */
export function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  // Cleanup after a short delay
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generate output filename
 */
export function generateOutputFilename(originalName, template = 'default', width = 1080, height = 1920) {
  const timestamp = Date.now();
  const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
  return `${nameWithoutExt}__reel__${template}__${width}x${height}__${timestamp}.mp4`;
}

