import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import UploadDropzone from './components/UploadDropzone';
import VideoInputItem from './components/VideoInputItem';
import { generateThumbnail, getVideoMetadata, getDeviceCapabilities } from './utils/media-utils';
import { createDefaultOverlays, generateOutputManifest } from './utils/manifest';
import { createAndDownloadZip, downloadFile } from './utils/zip-stream';
import { processVideo } from './utils/video-processor';
import { getFFmpegWrapper } from './utils/ffmpeg-wrapper';

function App() {
  const [items, setItems] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [settings, setSettings] = useState({
    resolution: { width: 1080, height: 1920 },
    concurrency: 1, // Process one video at a time to prevent lag
    lowPowerMode: false,
    defaultFont: 'Inter'
  });
  const [deviceCapabilities, setDeviceCapabilities] = useState(null);
  const [showFFmpegModal, setShowFFmpegModal] = useState(false);
  const [globalLogo, setGlobalLogo] = useState(null);
  const [globalText, setGlobalText] = useState('');
  const [globalFontSize, setGlobalFontSize] = useState(55);
  const [captionFontSize, setCaptionFontSize] = useState(70);
  const [globalLogoScale, setGlobalLogoScale] = useState(0.6);
  const [captionPositionY, setCaptionPositionY] = useState(25); // Percentage from top
  const [globalTextPositionY, setGlobalTextPositionY] = useState(68); // Percentage from top
  const [logoPositionY, setLogoPositionY] = useState(75); // Percentage from top
  const [showGlobalSettings, setShowGlobalSettings] = useState(false); // Collapsed by default
  
  useEffect(() => {
    // Detect device capabilities
    const caps = getDeviceCapabilities();
    setDeviceCapabilities(caps);
    
    // Set default concurrency based on device
    setSettings(prev => ({
      ...prev,
      concurrency: caps.defaultConcurrency
    }));
  }, []);
  
  const handleVideoAdd = async (videoFile) => {
    try {
      const metadata = await getVideoMetadata(videoFile);
      const thumbnail = await generateThumbnail(videoFile);
      
      const defaultOverlays = createDefaultOverlays(
        settings.resolution.width,
        settings.resolution.height
      );
      
      // Apply global text if set (to the separate globalText field)
      if (globalText) {
        defaultOverlays.globalText.value = globalText;
      }
      
      // Apply font sizes
      defaultOverlays.text.fontSize = captionFontSize;
      defaultOverlays.globalText.fontSize = globalFontSize;
      
      // Apply global positions
      defaultOverlays.text.position.y = settings.resolution.height * (captionPositionY / 100);
      defaultOverlays.globalText.position.y = settings.resolution.height * (globalTextPositionY / 100);
      
      // Apply global logo if set
      if (globalLogo) {
        defaultOverlays.logo = {
          file: globalLogo.file,
          filename: globalLogo.filename,
          position: { 
            x: settings.resolution.width / 2, // Center horizontally
            y: settings.resolution.height * (logoPositionY / 100)
          },
          scale: globalLogoScale,
          opacity: 1.0,
          rotation: 0
        };
      }
      
      const item = {
        id: uuidv4(),
        file: videoFile,
        filename: videoFile.name,
        duration: metadata.duration,
        thumbnail,
        overlays: defaultOverlays,
        status: 'pending',
        progress: 0,
        outputBlob: null,
        outputBlobUrl: null,
        outputFilename: null,
        errorMessage: null
      };
      
      setItems(prev => [...prev, item]);
    } catch (error) {
      console.error('Failed to add video:', error);
      alert(`Failed to add ${videoFile.name}: ${error.message}`);
    }
  };
  
  const handleMultipleVideosAdd = async (videoFiles) => {
    // Show loading indicator
    const loadingMessage = `Loading ${videoFiles.length} videos...`;
    console.log(loadingMessage);
    
    // Process all videos in parallel
    const promises = videoFiles.map(async (videoFile) => {
      try {
        const metadata = await getVideoMetadata(videoFile);
        const thumbnail = await generateThumbnail(videoFile);
        
        const defaultOverlays = createDefaultOverlays(
          settings.resolution.width,
          settings.resolution.height
        );
        
        // Apply global text if set (to the separate globalText field)
        if (globalText) {
          defaultOverlays.globalText.value = globalText;
        }
        
        // Apply font sizes
        defaultOverlays.text.fontSize = captionFontSize;
        defaultOverlays.globalText.fontSize = globalFontSize;
        
        // Apply global positions
        defaultOverlays.text.position.y = settings.resolution.height * (captionPositionY / 100);
        defaultOverlays.globalText.position.y = settings.resolution.height * (globalTextPositionY / 100);
        
        // Apply global logo if set
        if (globalLogo) {
          defaultOverlays.logo = {
            file: globalLogo.file,
            filename: globalLogo.filename,
            position: { 
              x: settings.resolution.width / 2,
              y: settings.resolution.height * (logoPositionY / 100)
            },
            scale: globalLogoScale,
            opacity: 1.0,
            rotation: 0
          };
        }
        
        return {
          id: uuidv4(),
          file: videoFile,
          filename: videoFile.name,
          duration: metadata.duration,
          thumbnail,
          overlays: defaultOverlays,
          status: 'pending',
          progress: 0,
          outputBlob: null,
          outputBlobUrl: null,
          outputFilename: null,
          errorMessage: null
        };
      } catch (error) {
        console.error(`Failed to add ${videoFile.name}:`, error);
        return null;
      }
    });
    
    const newItems = (await Promise.all(promises)).filter(Boolean);
    
    if (newItems.length > 0) {
      setItems(prev => [...prev, ...newItems]);
      alert(`Successfully added ${newItems.length} video(s)!`);
    }
    
    if (newItems.length < videoFiles.length) {
      const failedCount = videoFiles.length - newItems.length;
      alert(`Warning: ${failedCount} video(s) failed to load.`);
    }
  };
  
  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const handleTextChange = (itemId, text, options = {}) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        // Capitalize first letter of the caption text
        const capitalizedText = text !== undefined ? capitalizeFirstLetter(text) : item.overlays.text.value;
        
        return {
          ...item,
          overlays: {
            ...item.overlays,
            text: {
              ...item.overlays.text,
              value: capitalizedText,
              ...options
            }
          }
        };
      }
      return item;
    }));
  };
  
  const handleLogoChange = (itemId, logoFile, options = {}) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        if (logoFile) {
          // New logo file
          return {
            ...item,
            overlays: {
              ...item.overlays,
              logo: {
                file: logoFile,
                filename: logoFile.name,
                position: { x: 900, y: 1840 },
                scale: 0.6,
                opacity: 1.0,
                rotation: 0
              }
            }
          };
        } else if (options && item.overlays.logo) {
          // Update existing logo options
          return {
            ...item,
            overlays: {
              ...item.overlays,
              logo: {
                ...item.overlays.logo,
                ...options
              }
            }
          };
        }
      }
      return item;
    }));
  };
  
  const handleRemove = (itemId) => {
    setItems(prev => {
      const item = prev.find(i => i.id === itemId);
      if (item?.thumbnail) {
        URL.revokeObjectURL(item.thumbnail);
      }
      if (item?.outputBlobUrl) {
        URL.revokeObjectURL(item.outputBlobUrl);
      }
      return prev.filter(i => i.id !== itemId);
    });
  };
  
  // Apply global font size to all videos (only global text, not individual captions)
  const applyGlobalFontSizeToAll = () => {
    setItems(prev => prev.map(item => ({
      ...item,
      overlays: {
        ...item.overlays,
        globalText: {
          ...item.overlays.globalText,
          fontSize: globalFontSize
        }
      }
    })));
  };
  
  // Auto-apply global font size to all videos when it changes
  useEffect(() => {
    if (items.length > 0) {
      applyGlobalFontSizeToAll();
    }
  }, [globalFontSize]);
  
  // Apply global logo scale to all videos
  const applyGlobalLogoScaleToAll = () => {
    setItems(prev => prev.map(item => ({
      ...item,
      overlays: {
        ...item.overlays,
        logo: item.overlays.logo ? {
          ...item.overlays.logo,
          scale: globalLogoScale
        } : null
      }
    })));
  };
  
  // Auto-apply global logo scale to all videos when it changes
  useEffect(() => {
    if (items.length > 0) {
      applyGlobalLogoScaleToAll();
    }
  }, [globalLogoScale]);
  
  // Apply global text content to all videos
  const applyGlobalTextToAll = () => {
    setItems(prev => prev.map(item => ({
      ...item,
      overlays: {
        ...item.overlays,
        globalText: {
          ...item.overlays.globalText,
          value: globalText
        }
      }
    })));
  };
  
  // Auto-apply global text when it changes
  useEffect(() => {
    if (items.length > 0) {
      applyGlobalTextToAll();
    }
  }, [globalText]);
  
  // Apply global logo to all videos
  const applyGlobalLogoToAll = () => {
    if (globalLogo) {
      setItems(prev => prev.map(item => ({
        ...item,
        overlays: {
          ...item.overlays,
          logo: {
            file: globalLogo.file,
            filename: globalLogo.filename,
            position: { 
              x: settings.resolution.width / 2,
              y: settings.resolution.height * (logoPositionY / 100)
            },
            scale: globalLogoScale,
            opacity: 1.0,
            rotation: 0
          }
        }
      })));
    } else {
      // If global logo is removed, remove it from all videos that don't have individual logos
      setItems(prev => prev.map(item => ({
        ...item,
        overlays: {
          ...item.overlays,
          logo: null
        }
      })));
    }
  };
  
  // Auto-apply global logo when it changes
  useEffect(() => {
    if (items.length > 0) {
      applyGlobalLogoToAll();
    }
  }, [globalLogo]);
  
  // Apply caption font size to all videos
  const applyCaptionFontSizeToAll = () => {
    setItems(prev => prev.map(item => ({
      ...item,
      overlays: {
        ...item.overlays,
        text: {
          ...item.overlays.text,
          fontSize: captionFontSize
        }
      }
    })));
  };
  
  // Auto-apply caption font size when it changes
  useEffect(() => {
    if (items.length > 0) {
      applyCaptionFontSizeToAll();
    }
  }, [captionFontSize]);
  
  // Apply caption position to all videos
  const applyCaptionPositionToAll = () => {
    setItems(prev => prev.map(item => ({
      ...item,
      overlays: {
        ...item.overlays,
        text: {
          ...item.overlays.text,
          position: {
            ...item.overlays.text.position,
            y: settings.resolution.height * (captionPositionY / 100)
          }
        }
      }
    })));
  };
  
  // Auto-apply caption position when it changes
  useEffect(() => {
    if (items.length > 0) {
      applyCaptionPositionToAll();
    }
  }, [captionPositionY]);
  
  // Apply global text position to all videos
  const applyGlobalTextPositionToAll = () => {
    setItems(prev => prev.map(item => ({
      ...item,
      overlays: {
        ...item.overlays,
        globalText: {
          ...item.overlays.globalText,
          position: {
            ...item.overlays.globalText.position,
            y: settings.resolution.height * (globalTextPositionY / 100)
          }
        }
      }
    })));
  };
  
  // Auto-apply global text position when it changes
  useEffect(() => {
    if (items.length > 0) {
      applyGlobalTextPositionToAll();
    }
  }, [globalTextPositionY]);
  
  // Apply logo position to all videos
  const applyLogoPositionToAll = () => {
    setItems(prev => prev.map(item => ({
      ...item,
      overlays: {
        ...item.overlays,
        logo: item.overlays.logo ? {
          ...item.overlays.logo,
          position: {
            ...item.overlays.logo.position,
            y: settings.resolution.height * (logoPositionY / 100)
          }
        } : null
      }
    })));
  };
  
  // Auto-apply logo position when it changes
  useEffect(() => {
    if (items.length > 0) {
      applyLogoPositionToAll();
    }
  }, [logoPositionY]);
  
  const handleDownload = (item) => {
    if (item.outputBlob && item.outputFilename) {
      downloadFile(item.outputBlob, item.outputFilename);
    }
  };
  
  const initFFmpeg = async () => {
    setShowFFmpegModal(true);
    try {
      const ffmpeg = getFFmpegWrapper();
      await ffmpeg.init();
      setShowFFmpegModal(false);
      return true;
    } catch (error) {
      console.error('Failed to initialize FFmpeg:', error);
      setShowFFmpegModal(false);
      
      // Show detailed error message
      const errorMsg = 
        'Failed to load video encoder.\n\n' +
        'Possible causes:\n' +
        '• No internet connection (needed for first-time download)\n' +
        '• Browser blocking the download\n' +
        '• CORS or security restrictions\n\n' +
        'Solutions:\n' +
        '• Check your internet connection\n' +
        '• Try refreshing the page\n' +
        '• Try a different browser (Chrome recommended)\n' +
        '• Disable browser extensions temporarily\n\n' +
        'Error: ' + error.message;
      
      alert(errorMsg);
      return false;
    }
  };
  
  const processSingleItem = async (item) => {
    setItems(prev => prev.map(i => 
      i.id === item.id ? { ...i, status: 'processing', progress: 0 } : i
    ));
    
    try {
      const result = await processVideo(item, (progress) => {
        setItems(prev => prev.map(i =>
          i.id === item.id ? { ...i, progress } : i
        ));
      });
      
      setItems(prev => prev.map(i =>
        i.id === item.id ? {
          ...i,
          status: 'done',
          progress: 100,
          outputBlob: result.blob,
          outputBlobUrl: result.url,
          outputFilename: result.filename
        } : i
      ));
    } catch (error) {
      console.error('Processing failed:', error);
      setItems(prev => prev.map(i =>
        i.id === item.id ? {
          ...i,
          status: 'error',
          progress: 0,
          errorMessage: error.message
        } : i
      ));
    }
  };
  
  const handleProcessAll = async () => {
    const pendingItems = items.filter(i => i.status === 'pending' || i.status === 'error');
    
    if (pendingItems.length === 0) {
      alert('No videos to process');
      return;
    }
    
    // Check if browser supports MP4 recording natively
    const supportsMP4 = deviceCapabilities?.supportsMP4;
    
    // Only initialize FFmpeg if browser doesn't support MP4 natively
    if (!supportsMP4) {
      const ffmpegReady = await initFFmpeg();
      if (!ffmpegReady) {
        // Ask user if they want to continue without FFmpeg
        const continueAnyway = confirm(
          'Failed to load video encoder. Your browser may still be able to process videos.\n\n' +
          'Click OK to try processing anyway (may produce WebM files instead of MP4).\n' +
          'Click Cancel to stop.'
        );
        if (!continueAnyway) return;
      }
    }
    
    setIsProcessing(true);
    
    // CRITICAL FIX: Process videos ONE AT A TIME in strict sequence
    // This prevents concurrent canvas rendering which causes lag
    for (let i = 0; i < pendingItems.length; i++) {
      const item = pendingItems[i];
      console.log(`Processing video ${i + 1} of ${pendingItems.length}: ${item.filename}`);
      
      try {
        await processSingleItem(item);
        
        // Give browser 500ms to fully cleanup and garbage collect
        // This is CRITICAL to prevent lag between videos
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error(`Failed to process ${item.filename}:`, error);
        // Continue with next video even if one fails
      }
    }
    
    setIsProcessing(false);
    alert(`All videos processed! ${pendingItems.length} video(s) completed.`);
  };
  
  const handleBulkDownload = async () => {
    const doneItems = items.filter(i => i.status === 'done');
    
    if (doneItems.length === 0) {
      alert('No completed videos to download');
      return;
    }
    
    try {
      const manifest = generateOutputManifest(doneItems);
      await createAndDownloadZip(doneItems, manifest);
    } catch (error) {
      console.error('Bulk download failed:', error);
      alert(`Failed to create ZIP: ${error.message}`);
    }
  };
  
  const handleResetAll = () => {
    const confirm = window.confirm(
      'This will reset all processed videos to "pending" status so you can re-process them with updated settings.\n\n' +
      'Your uploaded videos and settings will remain. Only the processed outputs will be cleared.\n\n' +
      'Continue?'
    );
    
    if (!confirm) return;
    
    setItems(prev => prev.map(item => {
      // Clean up old output URLs
      if (item.outputBlobUrl) {
        URL.revokeObjectURL(item.outputBlobUrl);
      }
      
      return {
        ...item,
        status: 'pending',
        progress: 0,
        outputBlob: null,
        outputBlobUrl: null,
        outputFilename: null,
        errorMessage: null
      };
    }));
    
    alert('All videos reset! You can now make changes and re-process them.');
  };
  
  const pendingCount = items.filter(i => i.status === 'pending').length;
  const doneCount = items.filter(i => i.status === 'done').length;
  
  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <h1>🎬 Reels Editor</h1>
          <p className="text-muted">Add videos, enter captions, and process — all locally in your browser</p>
        </div>
      </header>
      
      <main className="app-main">
        <div className="container app-container">
          {/* Global Settings */}
          <div className="global-settings-section panel">
            <div 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setShowGlobalSettings(!showGlobalSettings)}
              style={{ marginBottom: showGlobalSettings ? '1rem' : '0' }}
            >
              <div>
                <h3 className="mb-1">⚙️ Global Settings</h3>
                <p className="text-sm text-muted">
                  {showGlobalSettings ? 'Click to collapse' : 'Click to expand and configure text, logo, and positions'}
                </p>
              </div>
              <button className="secondary small">
                {showGlobalSettings ? '▲ Collapse' : '▼ Expand'}
              </button>
            </div>
            
            {showGlobalSettings && (
              <div className="global-settings-content" style={{ marginTop: '1rem' }}>
                {/* Bulk Text Upload */}
                <div className="global-setting-item mb-3">
                  <label className="mb-2">📝 Bulk Captions (One per Video)</label>
                  <p className="text-xs text-muted mb-2">
                    Enter multiple captions separated by blank lines. They will be applied to videos from top to bottom.
                  </p>
                  <textarea
                    placeholder="Caption for video 1&#10;&#10;Caption for video 2&#10;&#10;Caption for video 3&#10;&#10;(Separate each caption with a blank line)"
                    rows={6}
                    className="w-full"
                    onChange={(e) => {
                      const text = e.target.value;
                      // Split by double newlines (blank lines)
                      const captions = text.split(/\n\s*\n/).map(c => c.trim()).filter(c => c);
                      
                      if (captions.length > 0 && items.length > 0) {
                        // Apply captions to videos from top to bottom
                        setItems(prev => prev.map((item, index) => {
                          if (index < captions.length && captions[index]) {
                            // Capitalize first letter
                            const capitalizedCaption = capitalizeFirstLetter(captions[index]);
                            return {
                              ...item,
                              overlays: {
                                ...item.overlays,
                                text: {
                                  ...item.overlays.text,
                                  value: capitalizedCaption
                                }
                              }
                            };
                          }
                          return item;
                        }));
                      }
                    }}
                  />
                  {items.length === 0 && (
                    <p className="text-xs text-warning mt-1">
                      ⚠️ Please upload videos first before adding bulk captions
                    </p>
                  )}
                  {items.length > 0 && (
                    <p className="text-xs text-muted mt-1">
                      💡 {items.length} video(s) ready. Paste captions above to apply them.
                    </p>
                  )}
                </div>
                
                {/* Global Text */}
            <div className="global-setting-item mb-3">
              <label className="mb-2">Global Text</label>
              <textarea
                value={globalText}
                onChange={(e) => setGlobalText(e.target.value)}
                placeholder="Enter text to apply to all videos (use Enter for line breaks)"
                rows={3}
                className="w-full"
              />
              {globalText && (
                <div className="flex gap-2 mt-2">
                  <p className="text-xs text-muted flex-1">
                    ✓ This text will be applied to all new videos
                  </p>
                  <button
                    className="small danger"
                    onClick={() => setGlobalText('')}
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
            
            {/* Caption Font Size */}
            <div className="global-setting-item mb-3">
              <label className="mb-2">Caption Font Size (Individual Text)</label>
              <div className="flex gap-3 items-center">
                <input
                  type="range"
                  min="32"
                  max="120"
                  value={captionFontSize}
                  onChange={(e) => setCaptionFontSize(Number(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm" style={{ minWidth: '60px' }}>{captionFontSize}px</span>
              </div>
              <p className="text-xs text-muted mt-1">
                Automatically applied to individual captions on all videos (existing and new)
              </p>
            </div>
            
            {/* Global Font Size */}
            <div className="global-setting-item mb-3">
              <label className="mb-2">Global Text Font Size</label>
              <div className="flex gap-3 items-center">
                <input
                  type="range"
                  min="32"
                  max="120"
                  value={globalFontSize}
                  onChange={(e) => setGlobalFontSize(Number(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm" style={{ minWidth: '60px' }}>{globalFontSize}px</span>
              </div>
              <p className="text-xs text-muted mt-1">
                Automatically applied to global text on all videos (existing and new)
              </p>
            </div>
            
            {/* Caption Position */}
            <div className="global-setting-item mb-3">
              <label className="mb-2">Caption Position (Individual Text)</label>
              <div className="flex gap-3 items-center">
                <input
                  type="range"
                  min="5"
                  max="95"
                  value={captionPositionY}
                  onChange={(e) => setCaptionPositionY(Number(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm" style={{ minWidth: '60px' }}>{captionPositionY}%</span>
              </div>
              <p className="text-xs text-muted mt-1">
                Vertical position from top (automatically applied to all videos)
              </p>
            </div>
            
            {/* Global Text Position */}
            <div className="global-setting-item mb-3">
              <label className="mb-2">Global Text Position</label>
              <div className="flex gap-3 items-center">
                <input
                  type="range"
                  min="5"
                  max="95"
                  value={globalTextPositionY}
                  onChange={(e) => setGlobalTextPositionY(Number(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm" style={{ minWidth: '60px' }}>{globalTextPositionY}%</span>
              </div>
              <p className="text-xs text-muted mt-1">
                Vertical position from top (automatically applied to all videos)
              </p>
            </div>
            
            {/* Global Logo */}
            <div className="global-setting-item mb-3">
              <label className="mb-2">Global Logo</label>
              <div className="flex gap-2 items-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setGlobalLogo({
                        file,
                        filename: file.name
                      });
                    }
                  }}
                  id="global-logo-input"
                  style={{ display: 'none' }}
                />
                <button
                  className="secondary"
                  onClick={() => document.getElementById('global-logo-input').click()}
                >
                  {globalLogo ? '📷 Change Logo' : '📷 Upload Logo'}
                </button>
                {globalLogo && (
                  <>
                    <span className="text-sm">{globalLogo.filename}</span>
                    <button
                      className="small danger"
                      onClick={() => setGlobalLogo(null)}
                    >
                      Remove
                    </button>
                  </>
                )}
              </div>
              {globalLogo && (
                <p className="text-xs text-muted mt-2">
                  ✓ This logo will be applied to all new videos
                </p>
              )}
            </div>
            
            {/* Global Logo Size */}
            <div className="global-setting-item mb-3">
              <label className="mb-2">Logo Size</label>
              <div className="flex gap-3 items-center">
                <input
                  type="range"
                  min="0.2"
                  max="2"
                  step="0.1"
                  value={globalLogoScale}
                  onChange={(e) => setGlobalLogoScale(Number(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm" style={{ minWidth: '60px' }}>{(globalLogoScale * 100).toFixed(0)}%</span>
              </div>
              <p className="text-xs text-muted mt-1">
                Automatically applied to logos on all videos (existing and new)
              </p>
            </div>
            
            {/* Logo Position */}
            <div className="global-setting-item mb-3">
              <label className="mb-2">Logo Position</label>
              <div className="flex gap-3 items-center">
                <input
                  type="range"
                  min="5"
                  max="95"
                  value={logoPositionY}
                  onChange={(e) => setLogoPositionY(Number(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm" style={{ minWidth: '60px' }}>{logoPositionY}%</span>
              </div>
              <p className="text-xs text-muted mt-1">
                Vertical position from top (automatically applied to all videos)
              </p>
            </div>
            
                {(globalText || globalLogo) && (
                  <div className="info-banner mt-3">
                    <p className="text-xs">
                      💡 <strong>Note:</strong> All global settings automatically apply to existing and new videos in real-time.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Video List */}
          {items.length > 0 && (
            <div className="video-list">
              {items.map(item => (
                <VideoInputItem
                  key={item.id}
                  item={item}
                  onTextChange={handleTextChange}
                  onLogoChange={handleLogoChange}
                  onRemove={handleRemove}
                  onProcess={processSingleItem}
                  onDownload={handleDownload}
                  isProcessing={isProcessing}
                />
              ))}
            </div>
          )}
          
          {/* Add Video Button - Always at bottom */}
          <div className="add-video-section">
            <UploadDropzone 
              onVideoAdd={handleVideoAdd}
              onMultipleVideosAdd={handleMultipleVideosAdd}
            />
          </div>
          
          {/* Action Buttons */}
          {items.length > 0 && (
            <div className="action-buttons">
              <button
                onClick={handleProcessAll}
                disabled={isProcessing || pendingCount === 0}
                className="process-all-btn"
              >
                {isProcessing ? '⚙️ Processing...' : `🎬 Process All (${pendingCount})`}
              </button>
              
              {doneCount > 0 && (
                <>
                  <button
                    onClick={handleBulkDownload}
                    className="secondary"
                    disabled={isProcessing}
                  >
                    📦 Download All as ZIP ({doneCount} files)
                  </button>
                  
                  <button
                    onClick={handleResetAll}
                    className="secondary"
                    disabled={isProcessing}
                    title="Reset all videos to re-process with updated settings"
                  >
                    🔄 Reset All Videos
                  </button>
                </>
              )}
            </div>
          )}
          
          {/* Settings */}
          {items.length > 0 && (
            <div className="settings-section mt-3">
              <details>
                <summary className="text-sm text-muted" style={{ cursor: 'pointer' }}>
                  ⚙️ Advanced Settings
                </summary>
                <div className="mt-2">
                  <div className="settings-compact">
                    <label className="text-sm">
                      Resolution:
                      <select
                        value={settings.resolution.width}
                        onChange={(e) => {
                          const width = parseInt(e.target.value);
                          let height;
                          if (width === 1080) height = 1920;
                          else if (width === 720) height = 1280;
                          else height = 960; // 540×960
                          setSettings(prev => ({
                            ...prev,
                            resolution: { width, height }
                          }));
                        }}
                        className="ml-2"
                      >
                        <option value="1080">1080×1920 (Full HD)</option>
                        <option value="720">720×1280 (HD)</option>
                        <option value="540">540×960 (Fast, less lag)</option>
                      </select>
                    </label>
                    
                    <label className="text-sm ml-3">
                      Concurrency:
                      <select
                        value={settings.concurrency}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          concurrency: parseInt(e.target.value)
                        }))}
                        className="ml-2"
                      >
                        <option value="1">1 (Recommended - No lag)</option>
                        <option value="2">2 (May cause lag)</option>
                      </select>
                    </label>
                  </div>
                </div>
              </details>
            </div>
          )}
        </div>
      </main>
      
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
      
      <footer className="app-footer">
        <div className="container text-center text-sm text-muted">
          <p>Reels Editor v2.0 — All processing happens in your browser. No uploads, no tracking.</p>
          {deviceCapabilities && (
            <p className="text-xs mt-1">
              Device: {deviceCapabilities.isMobile ? 'Mobile' : 'Desktop'} | 
              Memory: {deviceCapabilities.deviceMemory}GB | 
              MP4 Support: {deviceCapabilities.supportsMP4 ? '✓' : '✗'}
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}

export default App;

