# Reels Editor — Frontend-only Offline App

A single-page React application for bulk editing vertical videos with text overlays and logos. All processing happens locally in your browser using `canvas.captureStream()`, `MediaRecorder`, and `ffmpeg.wasm`.

## 🚀 Quick Start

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

## ✨ Features

- ✅ Bulk upload and process multiple vertical videos
- ✅ Interactive text and logo overlay editor with drag-and-drop
- ✅ Multiline text support with customizable fonts, sizes, and shadows
- ✅ Logo overlay with scale, opacity, and rotation controls
- ✅ Manifest support (JSON/CSV) for batch configuration
- ✅ Queue-based processing with configurable concurrency
- ✅ Export to MP4 (H.264 + AAC) with audio preservation
- ✅ Individual and bulk ZIP downloads
- ✅ 100% client-side processing - no uploads, completely offline-capable
- ✅ Responsive design for desktop and mobile

## 📖 Usage Guide

See [USAGE.md](./USAGE.md) for detailed instructions, test scenarios, and troubleshooting.

## 🎯 Quick Test

1. Upload a vertical video (1080×1920 recommended)
2. Click "Edit" to add text and logo overlays
3. Drag overlays to position them
4. Click "Start Processing" in the Queue Manager
5. Download your processed video

## 📁 Sample Files

Check the `samples/` folder for:
- `sample_manifest.json` - Example JSON manifest
- `sample_manifest.csv` - Example CSV manifest
- Instructions for creating test videos and logos

## 🛠️ Tech Stack

- **React 18** + **Vite** - Fast, modern frontend
- **react-konva** - Interactive canvas preview with draggable overlays
- **FFmpeg.wasm** - WebAssembly video transcoding in a WebWorker
- **fflate** - Streaming ZIP creation
- **papaparse** - CSV parsing

## 🌐 Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome Desktop | ✅ Excellent | Native MP4 recording (fast path) |
| Edge Desktop | ✅ Excellent | Native MP4 recording (fast path) |
| Firefox Desktop | ✅ Good | WebM + FFmpeg transcoding |
| Safari Desktop | ⚠️ Limited | Relies on FFmpeg, slower |
| Chrome Android | ✅ Good | Use 720p for best performance |
| Safari iOS | ⚠️ Limited | Test with small videos first |

## 📊 Performance Tips

- Use **720p resolution** for faster processing (1080p is ~2-3x slower)
- Adjust **concurrency** based on your device (Desktop: 2-3, Mobile: 1)
- Keep videos **under 60 seconds** for best performance
- Enable **Low-power mode** on older devices

## 🔒 Privacy

All processing happens **locally in your browser**. No files are uploaded to any server. Works completely offline after the initial FFmpeg.wasm download.

## 📝 Manifest Format

### JSON Example

```json
[
  {
    "video_filename": "video1.mp4",
    "text_block": "Line 1\nLine 2",
    "font_family": "Inter",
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

See `samples/sample_manifest.json` for a complete example.

## 🐛 Troubleshooting

**FFmpeg fails to load:**
- Check internet connection (needed for first-time download)
- Refresh the page and try again

**Out of memory:**
- Reduce concurrency to 1
- Use 720p resolution
- Process fewer videos at once

**Text/logo not showing:**
- Verify positions are within canvas bounds (0-1080 x, 0-1920 y)
- Check opacity settings

See [USAGE.md](./USAGE.md) for more troubleshooting tips.

## 📄 License

This project is provided as-is for educational and personal use.

---

# Original Specification Document

**Purpose:**
A concise, step-by-step instruction file for Cursor AI (or a developer) to build a frontend-only web app that lets users bulk upload vertical videos, add multiline text overlays and a logo, position and style them, and export MP4 (H.264 + AAC) files locally — all work happens in the browser and the app can be run on `localhost` or as a static site (offline-capable).

---

## Quick summary (one-line)

Build a single-page React app (or plain JS) that: uploads multiple videos/images + manifest, allows per-item drag/resize/format of multiline text and logo (preview), processes items in a local queue using `canvas.captureStream()` + `MediaRecorder` and `ffmpeg.wasm` (in WebWorker) to produce MP4 H.264 files, and offers per-file or ZIP downloads — all client-side.

---

## Table of contents

1. Goals & constraints
2. Tech stack & libraries
3. App theme & design tokens
4. Project structure
5. UI screens & components (with props & behavior)
6. Data model & manifest format
7. Core algorithms & processing pipeline (detailed steps)
8. Worker & ffmpeg.wasm integration (detailed)
9. Media capture: canvas + MediaRecorder handling
10. Queue, concurrency & memory management
11. Export packaging (ZIP streaming) & filenames
12. Fonts, accessibility, and cross-browser considerations
13. Feature detection & fallbacks
14. Dev & test checklist
15. UX copy & messages
16. Optional extras & PWA/Electron notes

---

## 1) Goals & constraints

* **Offline-first**: All uploads, processing, and downloads stay in-browser; no server calls. Works on `localhost`.
* **Bulk**: Support uploading many videos and applying templates/manifest mappings to process in batches.
* **MP4 output**: Produce Instagram-ready MP4 (H.264 + AAC). Use `ffmpeg.wasm` for consistent results where native MP4 is not available.
* **Multiline text**: Support multiline text with manual line breaks, dynamic font-size, line-height, letter-spacing, and drag/scale/rotate.
* **Logo overlay**: Support PNG with transparency; drag/scale/rotate/opacity.
* **Performance-safe**: Use WebWorkers and a controlled queue to avoid UI freezes and memory issues.

---

## 2) Tech stack & libraries

* **Framework**: React + Vite (recommended), but plain JS or Vue works.
* **Canvas interaction**: `react-konva` (or Konva / fabric.js if not using React). Use for draggable and transformable overlays.
* **Recording**: `canvas.captureStream()` + `MediaRecorder` to create a WebM recording (fast). Use `MediaRecorder.isTypeSupported()` for MP4 detection.
* **Transcoding to MP4**: `ffmpeg.wasm` inside a WebWorker for converting WebM → MP4 (H.264). Lazy-load the WASM bundle on demand.
* **ZIP streaming**: use a streaming-capable zip library (e.g., `fflate` with streaming APIs or `zip.js`) to build ZIPs without storing all outputs in memory.
* **Helper libs**: `file-saver` for downloads, `papaparse` if supporting CSV manifest parsing, `uuid` for IDs.

---

## 3) App theme & design tokens (simple)

Keep the app minimal and functional. Use CSS variables for easy theme control.

**Color palette**

* `--bg`: `#0f1724` (deep charcoal)
* `--panel`: `#0b1220` (slightly darker)
* `--muted`: `#7b8794`
* `--accent`: `#56b6f6` (soft blue)
* `--accent-2`: `#ffd166` (warm yellow for highlights)
* `--text`: `#ffffff`
* `--danger`: `#ff6b6b`

**Typography & sizes**

* Primary font: `Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial`.
* Base font-size: `16px`.
* Headline: `24px` / `font-weight: 600`.
* Controls/labels: `14px` / `font-weight: 500`.

**Spacing**

* `--space-1`: 8px
* `--space-2`: 12px
* `--space-3`: 16px
* `--radius`: 8px

**UI vibe**

* Dark minimal UI with bright accent for active controls. Keep preview area high-contrast and centered. Show grid/safe-area guides over the preview.

---

## 4) Project structure (recommended)

```
src/
  assets/
    icons/
  components/
    UploadDropzone.jsx
    BatchGrid.jsx
    VideoCard.jsx
    EditorModal.jsx
    KonvaPreview.jsx
    QueueManager.jsx
    ProgressBar.jsx
    SettingsPanel.jsx
  workers/
    ffmpegWorker.js
  utils/
    ffmpeg-wrapper.js
    manifest.js
    zip-stream.js
    media-utils.js
  App.jsx
  index.css
  main.jsx
public/
  index.html
package.json
README.md
```

Notes: If not using React, map components to modules or view templates accordingly.

---

## 5) UI screens & components (with behavior)

Each component description lists props, behavior, and interactions so Cursor AI can create them.

### a) UploadDropzone

* Props: `onFilesAdded(files)`.
* Behavior: accepts multiple videos and images, also accepts a `manifest.json` or CSV file. Validate file types. Parse CSV/JSON manifest and pass to the app.
* UI: big drag area with counts summary, show accepted types and recommended resolution (1080×1920 vertical). Show “Start Processing” disabled until at least one video is mapped.

### b) BatchGrid

* Props: `items[]`, `onEdit(itemId)`, `onApplyTemplate(template, selection)`.
* Behavior: show thumbnails, filename, duration, status badge (Pending/Processing/Done/Error), quick actions (edit, remove, duplicate). Support multi-select.
* UI: paginated if many items.

### c) VideoCard

* Props: `item` (includes mapped text/logo), `onSelect`, `onRemove`.
* Behavior: click to open EditorModal; show small preview (animated GIF or looping video), text snippet overlay.

### d) EditorModal (per-item editor)

* Props: `item`, `onSave(item)`, `onApplyToSelected(selection)`.
* Behavior: Full preview using Konva; allow text entry (multiline textarea), font selection, font size slider, line-height, letter-spacing, color (white), shadow offset (default x:2 y:2), stroke toggle. Logo upload/select, scale slider, opacity slider. Drag/scale/rotate via Konva transforms. Numeric X/Y input and preset positions.
* Accessibility: text size labels; preview keyboard-accessible controls.

### e) KonvaPreview

* Props: `videoFile`, `overlays` (text nodes + image nodes), `width`, `height`, `onTransform(change)`.
* Behavior: show the actual video element under Konva layers to match layout. Use Konva text nodes for accurate drawing and ability to export the exact positions. Provide safe-area guides overlay.

### f) QueueManager

* Props: `queueItems`, `concurrency`, `onStart`, `onCancel`.
* Behavior: manages processing queue; shows per-item step progress and global progress. Start/stop/pause controls. Uses a controller to spawn/transmit jobs to ffmpeg Worker.

### g) ProgressBar

* Reusable progress bar used across queue and single item.

### h) SettingsPanel

* Props: `settings` (resolution, fps, concurrency, default font, low-power mode). Allows toggling default export resolution (1080/720), fps (match source or 30), concurrency (1–3), and low-power mode (forces 720 and concurrency 1).

---

## 6) Data model & manifest format

Internal item shape (JS object example):

```js
{
  id: "uuid",
  file: File, // video File object
  filename: "event_001.mp4",
  duration: 30.0,
  thumbnail: "blob:url...",
  overlays: {
    text: {
      value: "Line 1\nLine 2",
      fontFamily: "Inter",
      fontSize: 64,
      lineHeight: 1.12,
      letterSpacing: 0,
      color: "#FFFFFF",
      shadow: {x: 2, y: 2},
      stroke: false,
      position: {x: 540, y: 1700},
      rotation: 0,
    },
    logo: {
      file: File, // image File object
      filename: "brand_logo.png",
      position: {x: 900, y: 1840},
      scale: 0.8,
      opacity: 1.0,
      rotation: 0
    }
  },
  status: 'pending' | 'processing' | 'done' | 'error',
  outputBlobUrl: null // set after processed
}
```

**Manifest JSON** (what users can upload): array of objects with keys: `video_filename`, `text_block`, `font_family`, `font_size`, `line_height`, `text_color`, `shadow_x`, `shadow_y`, `text_x`, `text_y`, `logo_filename`, `logo_x`, `logo_y`, `logo_scale`, `preset`.

Include parser utility to match filenames to uploaded `File` objects.

---

## 7) Core algorithms & processing pipeline (step-by-step)

This is the exact sequence each queued item should follow:

1. **Validate**: ensure manifest mapping present and files available.
2. **Prepare preview render state**: read the item overlays and convert units/positions to canvas pixels at target resolution.
3. **Create offscreen canvas** sized to chosen export resolution (e.g., 1080×1920). Use `OffscreenCanvas` if available or an in-DOM canvas hidden from view.
4. **Load resources**: ensure fonts loaded (`FontFace` API) and logo image decoded (use `createImageBitmap` if available).
5. **Build combined MediaStream for recording**:

   * Draw the video frame and overlays into the canvas.
   * Use `canvas.captureStream()` for video. For audio, use `video.captureStream()` audio track and merge streams into a single `MediaStream` so the recorded file has audio.
6. **Record with MediaRecorder**:

   * Use `MediaRecorder` on the merged stream. Check `MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')` — if supported, try to record MP4 directly (fast path).
   * Otherwise prefer `video/webm;codecs=vp8,opus` or `video/webm;codecs=vp9` to record WebM.
   * Play the video element (hidden) and start the MediaRecorder; stop recorder when video ends. Collect chunks into a Blob.
7. **If MediaRecorder produced MP4 and satisfied requirements**: save the blob and link for download. Else proceed to ffmpeg.wasm step.
8. **Transcode via ffmpeg.wasm (in Worker)**:

   * Send the WebM blob (or the captured chunks) to the ffmpeg worker. Use a recommended ffmpeg command to transcode to MP4 H.264 + AAC (detailed commands in next section).
   * Worker returns an MP4 file blob/Uint8Array. Create object URL and attach to item as `outputBlobUrl`.
9. **Cleanup**: revoke intermediate object URLs, clear ffmpeg VFS entries, release imageBitmaps, and call `gc` hints if applicable.
10. **Finalize**: mark item `done`, show download link, optionally stream into ZIP queue.

---

## 8) Worker & ffmpeg.wasm integration (detailed)

**Worker design**:

* Single worker file `ffmpegWorker.js` that loads `@ffmpeg/ffmpeg` or an ffmpeg wasm build. Export a simple RPC-like interface:

  * `init()` — loads bundle and returns when ready.
  * `transcode(webmBytes, outputName, options)` — accepts input bytes, writes into ffmpeg FS, runs the transcode command, streams stderr/progress back, and returns output bytes.
  * `terminate()` — frees memory and allows re-init later.

**ffmpeg command (recommended for Instagram-ready MP4)**
Use a `veryfast` preset for speed and `-crf` for quality balance. Example conceptual command (worker will run similar):

```
ffmpeg -i input.webm -c:v libx264 -preset veryfast -crf 23 -profile:v high -level 4.0 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart output.mp4
```

Notes:

* `-crf 23` is a reasonable quality/size tradeoff. Lower CRF => better quality, larger size.
* `-preset veryfast` reduces encoding time; adjust to `faster`/`medium` if CPU permits.
* `-movflags +faststart` allows progressive playback.

**Progress reporting**

* ffmpeg prints time and frame info on stderr; parse this to estimate progress. Worker should emit structured progress events to main thread.

**Memory management**

* ffmpeg.wasm uses virtual FS; remove input/output files from FS after copying results back to main thread (use `FS.unlink` or equivalent) to reduce memory usage. Consider reinitializing the ffmpeg instance between heavy jobs if memory spikes.

**Lazy-load policy**

* Do not load ffmpeg.wasm until the first export/when required. Show a modal informing the user that the encoder is downloading (~X MB).

---

## 9) Media capture: canvas + MediaRecorder handling

* Use a hidden `<video>` element to read the original file.
* Use `drawImage(video, 0, 0, canvas.width, canvas.height)` each frame, then draw logo and text overlays on top.
* Use `canvas.captureStream(fps)` to get a video stream. To include audio, take `video.captureStream()` and merge the audio track into the canvas stream: create new `MediaStream([canvasStream.getVideoTracks()[0], audioTrack])`.
* `MediaRecorder` config: choose mime type using `MediaRecorder.isTypeSupported()`.
* For accurate frame timing: either play the video at normal speed while recording (simpler) or step through frames by setting `video.currentTime` in a loop (more deterministic but complex).
* Collect `dataavailable` chunks into an array and build a Blob at end: `new Blob(chunks, { type: mimeType })`.

---

## 10) Queue, concurrency & memory management

**Queue manager responsibilities**:

* Maintain FIFO queue of items to process.
* Respect `concurrency` (configurable; defaults: desktop 2, mobile 1).
* For each running job: spawn work by calling `startCapture(item)` then `sendToWorker(blob)` (if required).
* Support pause/resume, cancel, and retry (auto-retry up to 2 times).

**Concurrency heuristics**:

* Desktop default concurrency = 2.
* Mobile default concurrency = 1 (auto-detect using UA or device memory heuristics).

**Memory cleanup**:

* After each item completes, revoke created object URLs and `delete` blobs and `ffmpeg` FS entries.
* If available, call `URL.revokeObjectURL()` and `bitmap.close()` on `ImageBitmap`.

---

## 11) Export packaging (ZIP streaming) & filenames

**Packaging options**:

* Individual file download: use `FileSaver` or `anchor download` with object URL.
* Bulk download: stream items into a ZIP archive using `fflate` or `zip.js` streaming API. Add files as they are produced instead of storing everything in memory.

**Filename convention**:
`{originalName}__reel__{templateName || default}__{width}x{height}__{timestamp}.mp4`

**Outputs manifest**:
Add `outputs.json` in ZIP mapping input file → output filename and overlay settings used.

---

## 12) Fonts, accessibility, and cross-browser considerations

**Fonts**:

* Load web fonts via `FontFace` API and `document.fonts.ready` before encoding. Ensure fonts are available to canvas drawing.

**Accessibility**:

* Use semantic HTML for controls and provide aria labels. Keyboard navigation for editor controls.

**Cross-browser**:

* Test on Chrome (desktop & Android), Firefox, and Safari (desktop & iOS). Safari may have limited `MediaRecorder`/WebM support; `ffmpeg.wasm` fallback is critical for MP4 output on these browsers.

---

## 13) Feature detection & fallbacks

**At runtime**:

* Check `MediaRecorder.isTypeSupported('video/mp4;')` — if `true`, record directly to MP4 as fast path.
* Else, record to WebM then transcode via ffmpeg.wasm.
* Check `OffscreenCanvas` and `createImageBitmap` presence; use them if available for performance.
* Check `navigator.deviceMemory` (if available) to tune concurrency.

---

## 14) Dev & test checklist (step-by-step)

1. Setup project scaffolding (React + Vite) and install dependencies. Create basic layout and theme.
2. Implement UploadDropzone and file parsing (including parsing CSV/JSON manifest). Validate mapping logic.
3. Implement BatchGrid and EditorModal with Konva preview. Ensure drag/scale/rotate works.
4. Implement a prototype pipeline that does `canvas.drawImage(video...)` and `canvas.captureStream()` and `MediaRecorder` to produce a WebM file and download it. Test with a single video.
5. Implement ffmpeg.wasm WebWorker and transcode WebM → MP4. Test with small clips.
6. Implement QueueManager with concurrency control and per-item progress.
7. Integrate ZIP streaming for bulk downloads.
8. Add UI polish, error handling, and font loading logic.
9. Test on desktop Chrome, Android Chrome, and iOS Safari. Adjust concurrency & defaults.
10. Run load tests with several short videos (5–10) to verify memory and CPU behavior.

---

## 15) UX copy & messages (short snippets)

* "Encoder download (~X MB) — this happens once per session." (Show size estimate)
* "Processing item 3 of 8 — Transcoding to MP4 (35%)."
* "Low-power mode active: using 720p export and single concurrency."
* "All processing runs locally — your files are never uploaded."
* Error: "Transcode failed for item X. Retry?" with a small ‘Download logs’ action.

---

## 16) Optional extras & PWA / Electron notes

* **PWA**: You can add service worker caching for static assets. Be careful caching ffmpeg.wasm (large) — maybe opt out or prompt user to download it on demand.
* **Electron**: For a distribution-ready offline desktop app, package the app with Electron. This avoids large WASM downloads at runtime and gives better OS-level file APIs for larger batches.
* **Native ffmpeg**: If moving to server-side later, server ffmpeg will be far faster and more reliable for large batches.

---

## Final delivery expectations for Cursor AI

Cursor AI should produce the app with: UI screens listed above, working per-item Konva preview, a local-only processing pipeline that records via canvas+MediaRecorder and reliably produces MP4 via `ffmpeg.wasm` fallback, a controlled queue with progress and retry, and bulk ZIP download support. The UI should follow the simple theme provided, be keyboard accessible, and include clear UX messaging for heavy operations.

---

### Attachments (example manifest and CSV header)

**JSON manifest sample**:

```json
[
  {
    "video_filename": "event_001.mp4",
    "text_block": "Line one\nLine two — caption",
    "font_family": "Inter",
    "font_size": 64,
    "line_height": 1.12,
    "text_color": "#FFFFFF",
    "shadow_x": 2,
    "shadow_y": 2,
    "text_x": 540,
    "text_y": 1700,
    "logo_filename": "brand_logo.png",
    "logo_x": 900,
    "logo_y": 1840,
    "logo_scale": 0.8,
    "preset": "reel-default"
  }
]
```

**CSV header sample**:

```
video_filename,text_block,font_family,font_size,line_height,text_color,shadow_x,shadow_y,text_x,text_y,logo_filename,logo_x,logo_y,logo_scale,preset
```
