# 📄 Manifest Guide - Simple Format

## The Easy Way (Recommended)

Just provide **video filename** and **caption**. All design settings (font, position, colors) will use smart defaults, and you can adjust them in the app if needed!

## JSON Format

```json
[
  {
    "video_filename": "video1.mp4",
    "caption": "Your caption here"
  },
  {
    "video_filename": "video2.mp4",
    "caption": "Line 1\nLine 2\nLine 3"
  }
]
```

## CSV Format

```csv
video_filename,caption
video1.mp4,"Your caption here"
video2.mp4,"Line 1
Line 2
Line 3"
```

## That's It!

### What Happens:
1. Upload your videos
2. Upload your manifest (JSON or CSV)
3. **Captions are automatically added** with good defaults:
   - Font: Inter, 64px
   - Position: Bottom center
   - Color: White with black shadow
   - Line height: 1.12

4. **Want to change the design?**
   - Click "Edit" on any video
   - Adjust font, size, position, colors
   - Drag text to reposition
   - Click "Apply Template to Selected" to copy to other videos

## Examples

### Example 1: Simple Captions
```json
[
  {
    "video_filename": "product_demo.mp4",
    "caption": "New Product Launch"
  },
  {
    "video_filename": "testimonial.mp4",
    "caption": "Customer Review\n⭐⭐⭐⭐⭐"
  }
]
```

### Example 2: Social Media Posts
```json
[
  {
    "video_filename": "reel1.mp4",
    "caption": "Follow for more tips!\n@yourhandle"
  },
  {
    "video_filename": "reel2.mp4",
    "caption": "Link in bio 👆"
  }
]
```

### Example 3: Event Videos
```json
[
  {
    "video_filename": "event_day1.mp4",
    "caption": "Day 1 Highlights\nAmazing turnout!"
  },
  {
    "video_filename": "event_day2.mp4",
    "caption": "Day 2 Highlights\nThank you all!"
  }
]
```

## Tips

✅ **Filenames must match exactly** (case-sensitive)
✅ **Use `\n` for line breaks** in your captions
✅ **Emojis work!** 🎉 ❤️ 🔥
✅ **Keep it short** - 2-3 lines work best
✅ **Test with one video first** before bulk processing

## Advanced (Optional)

If you need full control, you can still specify design settings:

```json
[
  {
    "video_filename": "video1.mp4",
    "caption": "My Caption",
    "font_size": 72,
    "text_x": 540,
    "text_y": 1650
  }
]
```

But honestly? **Just use the simple format** and adjust in the UI. It's faster! 😊

## Sample Files

Check these files in the `samples/` folder:
- `sample_manifest_simple.json` - Simple JSON format ⭐ Recommended
- `sample_manifest_simple.csv` - Simple CSV format
- `sample_manifest.json` - Full format (if you need it)

## Quick Start

1. Create a file called `captions.json`:
```json
[
  {
    "video_filename": "myvideo.mp4",
    "caption": "Hello World!"
  }
]
```

2. Upload your video (`myvideo.mp4`)
3. Click "📄 Upload Manifest"
4. Select `captions.json`
5. Done! Caption is added with perfect defaults ✨

Need to adjust? Click "Edit" and tweak the design in the app!

