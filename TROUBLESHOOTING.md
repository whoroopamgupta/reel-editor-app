# 🔧 Troubleshooting Guide

## "Failed to load video encoder"

This error occurs when FFmpeg.wasm cannot be downloaded or initialized.

### Quick Fixes

1. **Check Internet Connection**
   - FFmpeg needs to download ~32MB on first use
   - Make sure you have a stable internet connection
   - Try refreshing the page

2. **Try a Different Browser**
   - **Recommended**: Chrome or Edge (best support)
   - Firefox works but may be slower
   - Safari has limited support

3. **Disable Browser Extensions**
   - Ad blockers may block CDN downloads
   - Privacy extensions may interfere
   - Try in Incognito/Private mode

4. **Check Browser Console**
   - Press F12 to open Developer Tools
   - Look at Console tab for detailed errors
   - Share error messages if asking for help

### Why This Happens

FFmpeg.wasm is a large library (~32MB) that needs to be downloaded from a CDN:
- `unpkg.com` (primary)
- `jsdelivr.net` (fallback)

If both CDNs are blocked or unreachable, the app cannot transcode videos.

### Do I Need FFmpeg?

**Maybe not!** The app now checks if your browser supports MP4 recording natively:

- **Chrome/Edge Desktop**: ✅ Native MP4 support (no FFmpeg needed)
- **Firefox**: ❌ Needs FFmpeg for MP4
- **Safari**: ❌ Needs FFmpeg for MP4

If you're on Chrome/Edge, you can click "OK" when prompted to continue without FFmpeg.

### Alternative Solutions

1. **Use Chrome/Edge**
   - These browsers support MP4 recording natively
   - No FFmpeg download needed
   - Faster processing

2. **Accept WebM Output**
   - If FFmpeg fails, the app can output WebM files
   - WebM plays in most browsers
   - Can be converted to MP4 later using online tools

3. **Run Locally with Pre-downloaded FFmpeg**
   - Download the project
   - Include FFmpeg files locally
   - No CDN needed

## Other Common Issues

### "Out of Memory"

**Symptoms**: Browser crashes, tab freezes, or "Out of memory" error

**Solutions**:
1. Reduce concurrency to 1 (in Advanced Settings)
2. Use 720p resolution instead of 1080p
3. Process fewer videos at once
4. Close other browser tabs
5. Use a device with more RAM

### "Video Won't Process" (Stuck at 0%)

**Symptoms**: Processing starts but never progresses

**Solutions**:
1. Check browser console for errors
2. Try with a smaller/shorter video
3. Ensure video is not corrupted
4. Try a different video format (MP4 recommended)
5. Refresh page and try again

### "Text Not Showing in Output"

**Symptoms**: Processed video has no text overlay

**Solutions**:
1. Make sure caption field is not empty
2. Check text position is within bounds (0-1080 x, 0-1920 y)
3. Increase font size (try 72px)
4. Check text color contrasts with video background
5. Try a different font

### "Logo Not Appearing"

**Symptoms**: Logo doesn't show in processed video

**Solutions**:
1. Use PNG format with transparency
2. Check logo position is within bounds
3. Verify opacity is not set to 0
4. Try a larger logo scale (0.8-1.0)
5. Make sure logo file uploaded successfully

### "Audio Missing in Output"

**Symptoms**: Processed video has no sound

**Solutions**:
1. Ensure source video has audio track
2. Check browser console for audio capture errors
3. Try a different source video
4. Some browsers may not support audio capture on all formats
5. Use MP4 source videos (best compatibility)

### "Download Button Not Working"

**Symptoms**: Clicking download does nothing

**Solutions**:
1. Check browser's download settings
2. Allow pop-ups for this site
3. Try right-click → "Save link as"
4. Check if browser blocked the download
5. Try a different browser

### "ZIP Download Fails"

**Symptoms**: "Download All as ZIP" doesn't work

**Solutions**:
1. Make sure at least one video is processed
2. Check available disk space
3. Try downloading individual videos first
4. Reduce number of videos in ZIP
5. Check browser console for errors

## Browser-Specific Issues

### Chrome/Edge
- ✅ Best support, fewest issues
- If issues occur, try clearing cache

### Firefox
- May be slower than Chrome
- Needs FFmpeg for MP4 output
- If FFmpeg fails, outputs WebM

### Safari (Desktop)
- Limited MediaRecorder support
- Always needs FFmpeg
- May be significantly slower
- Consider using Chrome instead

### Safari (iOS)
- Very limited support
- May not work with large files
- Test with small videos first
- Consider using desktop instead

### Mobile Browsers
- Use 720p resolution
- Set concurrency to 1
- Process one video at a time
- Close other apps to free memory

## Performance Issues

### "Processing is Very Slow"

**Solutions**:
1. Use 720p instead of 1080p (2-3x faster)
2. Reduce concurrency to 1
3. Enable "Low-power mode" in settings
4. Close other applications
5. Use a more powerful device
6. Process shorter videos

### "Browser Freezing"

**Solutions**:
1. Reduce concurrency to 1
2. Process fewer videos at once
3. Use 720p resolution
4. Close other tabs
5. Restart browser
6. Use a device with more RAM

## Network Issues

### "CDN Blocked"

If your network blocks CDN domains:

**Workaround**:
1. Use Chrome/Edge (native MP4 support)
2. Click "OK" to continue without FFmpeg
3. Output will be WebM instead of MP4
4. Convert WebM to MP4 later if needed

**Permanent Solution**:
1. Whitelist these domains:
   - `unpkg.com`
   - `jsdelivr.net`
2. Or run the app locally with bundled FFmpeg

## Getting Help

If none of these solutions work:

1. **Check Browser Console**
   - Press F12
   - Go to Console tab
   - Copy any error messages

2. **Try the Basics**
   - Refresh the page
   - Clear browser cache
   - Try incognito mode
   - Try a different browser

3. **Provide Details**
   - Browser name and version
   - Operating system
   - Error messages from console
   - Steps to reproduce the issue

## Still Having Issues?

### Quick Diagnostic

Run this checklist:

- [ ] Internet connection working?
- [ ] Using Chrome or Edge?
- [ ] Browser is up to date?
- [ ] Tried refreshing the page?
- [ ] Checked browser console for errors?
- [ ] Tried with a small test video?
- [ ] Disabled browser extensions?
- [ ] Enough disk space available?
- [ ] Enough RAM available?

If all checked and still not working, the issue may be:
- Corporate firewall blocking CDNs
- Antivirus interfering
- Browser security settings too strict
- Hardware limitations

### Workarounds

1. **Use Native MP4 Browser** (Chrome/Edge)
2. **Accept WebM Output** (convert later)
3. **Use Desktop Instead of Mobile**
4. **Process One Video at a Time**
5. **Use Lower Resolution** (720p)

---

## Success Tips

✅ **Use Chrome or Edge** - Best compatibility
✅ **Start with One Video** - Test before bulk processing
✅ **Use 720p for Speed** - Still good quality
✅ **Close Other Tabs** - Free up memory
✅ **Stable Internet** - For first-time FFmpeg download
✅ **Short Videos** - Under 60 seconds ideal

---

**Most issues can be resolved by using Chrome/Edge and ensuring a stable internet connection for the initial FFmpeg download.** 🎬✨

