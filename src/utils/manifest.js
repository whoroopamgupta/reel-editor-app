import Papa from 'papaparse';

/**
 * Parse manifest file (JSON or CSV)
 */
export async function parseManifest(file) {
  const text = await file.text();
  
  // Try JSON first
  if (file.name.endsWith('.json')) {
    try {
      const data = JSON.parse(text);
      return Array.isArray(data) ? data : [data];
    } catch (error) {
      throw new Error('Invalid JSON manifest: ' + error.message);
    }
  }
  
  // Try CSV
  if (file.name.endsWith('.csv')) {
    return new Promise((resolve, reject) => {
      Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(new Error('CSV parsing errors: ' + results.errors[0].message));
          } else {
            resolve(results.data);
          }
        },
        error: (error) => {
          reject(new Error('CSV parsing failed: ' + error.message));
        }
      });
    });
  }
  
  throw new Error('Unsupported manifest format. Use .json or .csv');
}

/**
 * Map manifest entries to uploaded files
 */
export function mapManifestToFiles(manifestData, videoFiles, imageFiles) {
  const videoMap = new Map(videoFiles.map(f => [f.name, f]));
  const imageMap = new Map(imageFiles.map(f => [f.name, f]));
  
  return manifestData.map((entry, index) => {
    const videoFile = videoMap.get(entry.video_filename);
    if (!videoFile) {
      console.warn(`Video file not found: ${entry.video_filename}`);
      return null;
    }
    
    const logoFile = entry.logo_filename ? imageMap.get(entry.logo_filename) : null;
    
    return {
      videoFile,
      logoFile,
      overlays: manifestEntryToOverlays(entry)
    };
  }).filter(Boolean);
}

/**
 * Convert manifest entry to overlay configuration
 * Supports both simple format (just caption) and full format (all settings)
 */
function manifestEntryToOverlays(entry) {
  const overlays = {};
  
  // Text overlay - support both 'caption' and 'text_block' for backwards compatibility
  const textValue = entry.caption || entry.text_block || '';
  
  if (textValue) {
    overlays.text = {
      value: textValue,
      fontFamily: entry.font_family || 'Inter',
      fontSize: parseInt(entry.font_size) || 70,
      lineHeight: parseFloat(entry.line_height) || 1.12,
      letterSpacing: parseFloat(entry.letter_spacing) || 0,
      color: entry.text_color || '#FFFFFF',
      shadow: {
        x: parseInt(entry.shadow_x) || 2,
        y: parseInt(entry.shadow_y) || 2
      },
      stroke: entry.stroke === 'true' || entry.stroke === true,
      position: {
        x: parseInt(entry.text_x) || 540,
        y: parseInt(entry.text_y) || 480  // 25% of 1920
      },
      rotation: parseFloat(entry.text_rotation) || 0
    };
  }
  
  // Logo overlay
  if (entry.logo_filename) {
    overlays.logo = {
      filename: entry.logo_filename,
      position: {
        x: parseInt(entry.logo_x) || 900,
        y: parseInt(entry.logo_y) || 1440  // 75% of 1920
      },
      scale: parseFloat(entry.logo_scale) || 0.6,
      opacity: parseFloat(entry.logo_opacity) || 1.0,
      rotation: parseFloat(entry.logo_rotation) || 0
    };
  }
  
  return overlays;
}

/**
 * Create default overlays for a video
 */
export function createDefaultOverlays(width = 1080, height = 1920) {
  return {
    text: {
      value: '',
      fontFamily: 'Inter',
      fontSize: 70,
      lineHeight: 1.2,
      letterSpacing: 0,
      position: {
        x: width / 2,
        y: height * 0.25  // 25% from top (individual caption)
      },
      rotation: 0
    },
    globalText: {
      value: '',
      fontFamily: 'Inter',
      fontSize: 55,
      lineHeight: 1.2,
      letterSpacing: 0,
      position: {
        x: width / 2,
        y: height * 0.68  // 68% from top (above logo which is at 75%)
      },
      rotation: 0
    },
    logo: null
  };
}

/**
 * Generate output manifest for ZIP
 */
export function generateOutputManifest(items) {
  return items.map(item => ({
    input_filename: item.filename,
    output_filename: item.outputFilename || `${item.filename}_processed.mp4`,
    duration: item.duration,
    overlays: {
      text: item.overlays.text ? {
        value: item.overlays.text.value,
        fontFamily: item.overlays.text.fontFamily,
        fontSize: item.overlays.text.fontSize,
        position: item.overlays.text.position
      } : null,
      logo: item.overlays.logo ? {
        filename: item.overlays.logo.filename,
        position: item.overlays.logo.position,
        scale: item.overlays.logo.scale
      } : null
    },
    status: item.status,
    processedAt: new Date().toISOString()
  }));
}

/**
 * Validate manifest entry
 */
export function validateManifestEntry(entry) {
  const errors = [];
  
  if (!entry.video_filename) {
    errors.push('Missing video_filename');
  }
  
  if (entry.font_size && (isNaN(entry.font_size) || entry.font_size <= 0)) {
    errors.push('Invalid font_size');
  }
  
  if (entry.logo_scale && (isNaN(entry.logo_scale) || entry.logo_scale <= 0)) {
    errors.push('Invalid logo_scale');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

