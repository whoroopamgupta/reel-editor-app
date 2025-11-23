# Reels Editor - Usage Guide

## Quick Start

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

---

## How to Use

### 1. Upload Videos

1. **Drag and drop** vertical videos (recommended: 1080×1920, 9:16 aspect ratio) into the upload area
2. Optionally upload **logo images** (PNG with transparency works best)
3. Optionally upload a **manifest file** (JSON or CSV) to apply batch settings

### 2. Edit Individual Videos

1. Click the **Edit** button on any video card
2. In the editor modal:
   - Enter multiline text in the text area (press Enter for line breaks)
   - Adjust font size, line height, and shadow settings
   - Click and drag text/logo overlays in the preview to reposition
   - Use preset positions for quick placement
   - Upload or change logo image
   - Adjust logo scale and opacity

3. Click **Save Changes** when done

### 3. Apply Template to Multiple Videos

1. Select multiple videos by clicking on them (they'll show a blue border)
2. Click **Apply Template to Selected**
3. The first selected video's settings will be applied to all selected videos

### 4. Configure Export Settings

In the Settings Panel (left side):
- **Resolution**: Choose 1080×1920 (Full HD) or 720×1280 (HD, faster)
- **Concurrency**: Number of videos to process simultaneously (1-3)
- **Low-power mode**: Forces 720p and single concurrency for slower devices
- **Default Font**: Choose default font family

### 5. Process Videos

1. Click **▶️ Start Processing** in the Queue Manager (right side)
2. The app will:
   - Load the video encoder (FFmpeg.wasm, ~32MB, one-time download per session)
   - Process videos according to concurrency settings
   - Show progress for each video and overall progress

3. You can **Pause** processing at any time

### 6. Download Results

**Individual Downloads:**
- Click the **⬇️ Download** button on any completed video card

**Bulk Download:**
- Click **📦 Download All as ZIP** to get all completed videos in a single ZIP file
- The ZIP includes an `outputs.json` manifest with metadata

---

## Test Scenarios

### Test 1: Single Video with Overlays

1. Upload one vertical MP4 video
2. Upload a PNG logo
3. Click Edit on the video
4. Add multiline text: "Line 1\nLine 2"
5. Position text and logo by dragging or using presets
6. Save and start processing
7. Download the result
8. Verify: MP4 plays correctly with audio, text and logo are visible

**Expected:** Clean MP4 output with text overlay and logo, audio preserved

### Test 2: Batch Processing with Template

1. Upload 3 short vertical videos (≤30 seconds each)
2. Edit the first video with text and logo
3. Select all 3 videos
4. Click "Apply Template to Selected"
5. Set concurrency to 2 in settings
6. Start processing
7. Verify all 3 videos process with the same overlays

**Expected:** All videos complete successfully with identical overlays

### Test 3: Manifest Upload

1. Use the sample files in `samples/` folder
2. Upload `sample_video_1.mp4` and `sample_video_2.mp4`
3. Upload `sample_logo.png`
4. Upload `sample_manifest.json`
5. Videos should automatically have text and logo applied
6. Start processing

**Expected:** Videos are pre-configured from manifest

### Test 4: Bulk ZIP Download

1. Process multiple videos (at least 3)
2. Wait for all to complete
3. Click "Download All as ZIP"
4. Extract the ZIP file
5. Verify all MP4 files are present
6. Check `outputs.json` for metadata

**Expected:** ZIP contains all videos and manifest

### Test 5: Fallback to FFmpeg Transcoding

1. Open browser DevTools Console
2. Upload and process a video
3. Watch for log messages about MediaRecorder format
4. If browser doesn't support MP4 recording, FFmpeg will transcode WebM→MP4

**Expected:** Final output is always MP4, regardless of browser support

---

## Browser Compatibility

### Desktop

✅ **Chrome/Edge** (Recommended)
- Full MP4 MediaRecorder support (fast path)
- Best performance

✅ **Firefox**
- WebM recording + FFmpeg transcoding
- Good performance

⚠️ **Safari**
- Limited MediaRecorder support
- Relies on FFmpeg transcoding
- Slower performance

### Mobile

✅ **Chrome Android**
- Works well with reduced concurrency
- Recommended: Use 720p resolution

⚠️ **Safari iOS**
- Limited support
- May have issues with large files
- Test with small videos first

---

## Performance Tips

1. **Use 720p for faster exports**
   - 1080p: Higher quality, slower processing (~2-3x longer)
   - 720p: Good quality, faster processing

2. **Adjust concurrency based on your device**
   - Desktop with 8GB+ RAM: Use concurrency 2-3
   - Desktop with 4GB RAM: Use concurrency 1-2
   - Mobile: Use concurrency 1

3. **Keep videos under 60 seconds**
   - Longer videos take more memory and time
   - For very long videos, consider splitting them first

4. **Enable Low-power mode on older devices**
   - Automatically uses optimal settings

5. **Close other browser tabs**
   - Video processing is CPU and memory intensive

---

## Troubleshooting

### "Failed to load FFmpeg"
- **Solution**: Refresh the page and try again
- Check your internet connection (needed for first-time FFmpeg download)

### "Out of memory" errors
- **Solution**: 
  - Reduce concurrency to 1
  - Use 720p resolution
  - Process fewer videos at once
  - Close other browser tabs

### Video processing stuck at 0%
- **Solution**:
  - Check browser console for errors
  - Try with a different video file
  - Ensure video is not corrupted

### Text not showing in output
- **Solution**:
  - Ensure text is not positioned outside canvas (0-1080 x, 0-1920 y)
  - Check that text color contrasts with video background
  - Verify font loaded (check console)

### Logo not appearing
- **Solution**:
  - Use PNG format with transparency
  - Check logo position is within canvas bounds
  - Verify opacity is not set to 0

### Audio missing in output
- **Solution**:
  - Ensure source video has audio track
  - Check browser console for audio capture errors
  - Some browsers may not support audio capture on all video formats

---

## File Formats

### Supported Input Formats

**Video:**
- MP4 (H.264)
- WebM
- MOV (depends on browser)

**Images (Logo):**
- PNG (recommended for transparency)
- JPG/JPEG
- WebP

**Manifest:**
- JSON (`.json`)
- CSV (`.csv`)

### Output Format

- **MP4** (H.264 video + AAC audio)
- Compatible with Instagram, TikTok, YouTube Shorts
- Progressive playback enabled (`faststart` flag)

---

## Manifest Format

### JSON Example

```json
[
  {
    "video_filename": "my_video.mp4",
    "text_block": "Line 1\nLine 2",
    "font_family": "Inter",
    "font_size": 64,
    "line_height": 1.12,
    "text_color": "#FFFFFF",
    "shadow_x": 2,
    "shadow_y": 2,
    "text_x": 540,
    "text_y": 1700,
    "logo_filename": "logo.png",
    "logo_x": 900,
    "logo_y": 1840,
    "logo_scale": 0.8,
    "preset": "default"
  }
]
```

### CSV Example

```csv
video_filename,text_block,font_family,font_size,text_x,text_y,logo_filename,logo_x,logo_y,logo_scale
my_video.mp4,"Line 1
Line 2",Inter,64,540,1700,logo.png,900,1840,0.8
```

**Note:** For multiline text in CSV, use actual line breaks within quoted fields.

---

## Privacy & Security

🔒 **All processing happens locally in your browser**

- No files are uploaded to any server
- No tracking or analytics
- No data leaves your device
- Works completely offline (after initial FFmpeg download)

---

## Technical Details

### Architecture

- **Frontend**: React 18 + Vite
- **Canvas Rendering**: Konva.js for interactive preview
- **Video Capture**: `canvas.captureStream()` + `MediaRecorder`
- **Transcoding**: FFmpeg.wasm in WebWorker
- **ZIP Creation**: fflate (streaming)

### Processing Pipeline

1. Load video and resources (fonts, logo)
2. Create offscreen canvas (1080×1920 or 720×1280)
3. Render video frames + overlays to canvas
4. Capture canvas stream with `MediaRecorder`
5. If MP4 not supported, transcode WebM→MP4 with FFmpeg
6. Generate downloadable MP4 file

### Memory Management

- Object URLs are revoked after use
- FFmpeg virtual filesystem is cleaned after each job
- Thumbnails use compressed JPEG format
- Videos are processed in queue to limit memory usage

---

## Known Limitations

1. **Large files (>500MB)** may cause memory issues on some devices
2. **iOS Safari** has limited MediaRecorder support
3. **Very long videos (>5 min)** may take significant time to process
4. **Custom fonts** must be web-safe or loaded via CSS
5. **4K videos** are not recommended (use 1080p max)

---

## Credits

Built with:
- React + Vite
- react-konva
- FFmpeg.wasm
- fflate
- papaparse

---

## License

This project is provided as-is for educational and personal use.

