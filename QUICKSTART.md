# Quick Start Guide

## Installation & Setup (2 minutes)

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:3000`

## First Test (5 minutes)

### What You Need
- 1 vertical video (MP4, 9:16 aspect ratio, under 30 seconds)
- 1 logo image (PNG with transparency, optional)

### Steps

1. **Upload Video**
   - Drag your video into the upload area
   - Or click to browse and select

2. **Edit Overlays**
   - Click "Edit" on the video card
   - Enter text in the text area (use Enter for line breaks)
   - Drag the text in the preview to position it
   - Upload a logo (optional)
   - Drag the logo to position it
   - Click "Save Changes"

3. **Process**
   - Click "▶️ Start Processing" in the Queue Manager
   - Wait for FFmpeg to download (~32MB, one-time)
   - Watch the progress bar

4. **Download**
   - Click "⬇️ Download" when processing completes
   - Play the MP4 to verify

## Batch Test (10 minutes)

### What You Need
- 3 short vertical videos (under 30 seconds each)
- 1 logo image

### Steps

1. **Upload Multiple Videos**
   - Drag all 3 videos at once
   - Upload your logo

2. **Create Template**
   - Edit the first video
   - Add text and logo
   - Position overlays
   - Save

3. **Apply to All**
   - Click on all 3 video cards to select them
   - Click "Apply Template to Selected"

4. **Process Batch**
   - Set concurrency to 2 in Settings
   - Click "Start Processing"
   - All videos will process with the same overlays

5. **Bulk Download**
   - Click "📦 Download All as ZIP"
   - Extract and verify all videos

## Using Manifest (Advanced)

### Create manifest.json

```json
[
  {
    "video_filename": "video1.mp4",
    "text_block": "Hello\nWorld",
    "font_size": 64,
    "text_x": 540,
    "text_y": 1700,
    "logo_filename": "logo.png",
    "logo_x": 900,
    "logo_y": 1840,
    "logo_scale": 0.8
  }
]
```

### Steps

1. Upload videos and logo
2. Click "📄 Upload Manifest"
3. Select your manifest.json
4. Videos will be pre-configured
5. Start processing

## Tips for Best Results

### Video Quality
- Use 1080×1920 resolution for best quality
- Use 720×1280 for faster processing
- Keep videos under 60 seconds

### Text Overlays
- Use high contrast colors (white text on dark video works best)
- Enable shadow for better readability
- Keep text in the bottom third of the frame

### Logo Placement
- Bottom-right corner is standard (x: 900, y: 1840)
- Use PNG with transparency
- Scale between 0.5-1.0 for best results

### Performance
- Desktop: Use concurrency 2
- Mobile: Use concurrency 1
- Enable low-power mode on older devices

## Troubleshooting

### FFmpeg Won't Load
- Check internet connection
- Refresh the page
- Try a different browser

### Out of Memory
- Reduce concurrency to 1
- Use 720p resolution
- Process fewer videos at once

### Text Not Showing
- Check position is within bounds (0-1080 x, 0-1920 y)
- Increase font size
- Check text color contrast

### Video Processing Stuck
- Check browser console for errors
- Try with a smaller video
- Refresh and try again

## Next Steps

- Read [USAGE.md](./USAGE.md) for detailed documentation
- Check [README.md](./README.md) for technical details
- Explore sample manifests in `samples/` folder

## Support

For issues or questions:
1. Check USAGE.md troubleshooting section
2. Check browser console for error messages
3. Verify browser compatibility in README.md

## Build for Production

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

The `dist/` folder contains the static files ready to deploy.

