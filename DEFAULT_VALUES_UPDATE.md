# Default Values Update

## Summary
Updated all default values for font sizes, positions, and logo scale to match user preferences.

## Changes Made

### 1. Global State Defaults (`src/App.jsx`)

**Font Sizes:**
```javascript
// OLD
const [globalFontSize, setGlobalFontSize] = useState(64);
const [captionFontSize, setCaptionFontSize] = useState(64);

// NEW
const [globalFontSize, setGlobalFontSize] = useState(55);
const [captionFontSize, setCaptionFontSize] = useState(70);
```

**Positions:**
```javascript
// OLD
const [captionPositionY, setCaptionPositionY] = useState(25);      // 25%
const [globalTextPositionY, setGlobalTextPositionY] = useState(55); // 55%
const [logoPositionY, setLogoPositionY] = useState(70);            // 70%

// NEW
const [captionPositionY, setCaptionPositionY] = useState(25);      // 25% (unchanged)
const [globalTextPositionY, setGlobalTextPositionY] = useState(68); // 68%
const [logoPositionY, setLogoPositionY] = useState(75);            // 75%
```

**Logo Scale:**
```javascript
// OLD
const [globalLogoScale, setGlobalLogoScale] = useState(0.8);  // 80%

// NEW
const [globalLogoScale, setGlobalLogoScale] = useState(0.6);  // 60%
```

### 2. Default Overlays Creation (`src/utils/manifest.js`)

**Text Overlays:**
```javascript
// OLD
text: {
  fontSize: 64,
  position: { y: height * 0.25 }  // 25%
}

globalText: {
  fontSize: 64,
  position: { y: height * 0.55 }  // 55%
}

// NEW
text: {
  fontSize: 70,
  position: { y: height * 0.25 }  // 25% (unchanged)
}

globalText: {
  fontSize: 55,
  position: { y: height * 0.68 }  // 68%
}
```

**Logo Defaults:**
```javascript
// OLD (in manifest parser)
logo: {
  position: { y: 1840 },  // ~96% of 1920
  scale: 0.8              // 80%
}

// NEW
logo: {
  position: { y: 1440 },  // 75% of 1920
  scale: 0.6              // 60%
}
```

### 3. Individual Logo Creation (`src/App.jsx`)

```javascript
// OLD
logo: {
  scale: 0.8,
  position: { y: 1840 }
}

// NEW
logo: {
  scale: 0.6,
  position: { y: 1440 }  // 75% of 1920
}
```

## New Default Values Summary

| Setting | Old Value | New Value |
|---------|-----------|-----------|
| **Caption Font Size** | 64px | **70px** |
| **Global Text Font Size** | 64px | **55px** |
| **Caption Position** | 25% | **25%** (unchanged) |
| **Global Text Position** | 55% | **68%** |
| **Logo Size** | 80% (0.8) | **60%** (0.6) |
| **Logo Position** | 70% | **75%** |

## Visual Layout (at 1920px height)

```
Top (0%)
│
├─ 25% (480px)  ← Caption Text (70px, white with black shadow)
│
│
│
│
├─ 68% (1305px) ← Global Text (55px, red with black shadow)
│
│
├─ 75% (1440px) ← Logo (60% scale)
│
│
Bottom (100%)
```

## Effect on New Videos

These new defaults will apply to:
- ✅ All newly uploaded videos
- ✅ Videos created after this update
- ✅ Global settings sliders start at these values

**Note**: Existing videos in the app will keep their current settings unless you:
1. Use global settings sliders to update them
2. Reset and re-process them

## Effect on Manifest Files

If you use manifest files (JSON/CSV) for importing:
- ✅ Caption font size defaults to **70px**
- ✅ Logo scale defaults to **0.6** (60%)
- ✅ Logo position defaults to **y: 1440** (75%)

You can still override these in your manifest files.

## Files Modified

1. **`src/App.jsx`**
   - Updated state initialization for all 6 settings
   - Updated logo creation in `handleLogoChange`

2. **`src/utils/manifest.js`**
   - Updated `createDefaultOverlays` function
   - Updated `manifestEntryToOverlays` defaults

## Testing

To verify the changes:

1. **Test New Video Upload:**
   - Upload a new video
   - Check preview - caption should be 70px at 25%
   - Add global text - should be 55px at 68%
   - Add logo - should be 60% scale at 75%

2. **Test Global Settings:**
   - Open Global Settings
   - Sliders should start at new default values
   - Caption Font Size: 70px
   - Global Text Font Size: 55px
   - Logo Size: 60%
   - Positions: 25%, 68%, 75%

3. **Test Processing:**
   - Process a video with new defaults
   - Download and verify text/logo sizes and positions match

## Backward Compatibility

✅ **Fully backward compatible:**
- Existing videos maintain their settings
- Old manifest files still work
- Users can still adjust all values via UI
- No breaking changes

## User-Facing Changes

Users will notice:
1. **Larger caption text** (64px → 70px) - more readable
2. **Smaller global text** (64px → 55px) - less prominent
3. **Global text lower** (55% → 68%) - closer to logo
4. **Smaller logo** (80% → 60%) - less dominant
5. **Logo lower** (70% → 75%) - near bottom

All changes aim to create better visual hierarchy and balance! 🎨

