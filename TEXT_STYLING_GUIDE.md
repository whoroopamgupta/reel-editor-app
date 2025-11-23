# Text Styling Guide

## Overview
The Reels Editor supports **TWO separate text overlays** with different styling:
1. **Individual Caption Text** - White text with black shadow (per video)
2. **Global Text** - Bold 3D text with black & red effect (applied to all videos)

## Text Types

### 1. Individual Caption Text (Per Video)
Each video can have its own unique caption text.

**Styling:**
- **Font Family**: Inter
- **Color**: White (#FFFFFF)
- **Shadow**: Black shadow for contrast
- **Effect**: Clean, readable text that works on any background
- **Auto-Capitalization**: First letter is automatically capitalized

**Position:**
- **Vertical**: 25% from the top
- **Horizontal**: Centered
- **Width**: 70% of video width (with automatic word wrapping)

### 2. Global Text (Shared Across Videos)
A single text that appears on all videos by default.

**Styling:**
- **Font Family**: Inter (same as caption)
- **Style**: Bold
- **Color**: Red (#FF0000)
- **Shadow**: Black shadow for contrast
- **Effect**: Clean, readable text with inverted colors from caption

**Position:**
- **Vertical**: 55% from the top (positioned above the logo)
- **Horizontal**: Centered
- **Width**: 70% of video width (with automatic word wrapping)

## Layout Hierarchy (Top to Bottom)

1. **Individual Caption** (25% from top) - White text with black shadow
2. **Global Text** (55% from top) - Red text with black shadow
3. **Logo** (70% from top / 30% from bottom) - Centered

Both text styles use the same clean, readable design. The global text uses red color to stand out while maintaining readability with the black shadow.

## Customization

### Individual Video Caption
Each video has its own caption field. This text is independent of the global text and appears at the top (25% from top).

### Global Text
Set once in the "Global Settings" section and applies to all videos. This appears in the middle area (55% from top) with the dramatic 3D effect.

### Draggable Overlays
All overlays (individual caption, global text, and logo) can be repositioned by dragging them in the preview panel.

## Technical Details

### Canvas Rendering
Both text types use the same rendering approach:
- **Individual Caption**: White text (#FFFFFF) with black shadow (#000000)
- **Global Text**: Red text (#FF0000) with black shadow (#000000)
- Shadow offset: 4% of font size
- Shadow blur: 8% of font size
- Text is drawn multiple times (3x) for stronger shadow effect

### Konva Preview
Both text types use a single `Text` layer with shadow properties applied via Konva's built-in shadow support.

## Font Loading
Both text types use the Inter font, which is a standard web-safe font. No special font loading is required.

## Best Practices

1. **Keep text concise**: The 3D effect works best with short, punchy captions
2. **Use the global text feature**: Set a default caption for all videos to save time
3. **Preview before processing**: Always check the preview to ensure the text is positioned correctly
4. **Adjust positioning**: Drag the text in the preview if needed before processing

## Examples

### Good Individual Caption Examples (White Text)
- Product names or descriptions
- Specific details for each video
- Call-to-action text
- Pricing information

### Good Global Text Examples (Red with Black Shadow)
- "SALE NOW ON"
- "NEW ARRIVAL"
- "LIMITED TIME"
- "SHOP NOW"
- Brand slogans or taglines

### Text to Avoid
- Very long paragraphs (will wrap but may look cluttered)
- Text with special characters that may not render well

## Troubleshooting

### Text Not Visible
- **Individual Caption**: Ensure you've entered text in the caption field for that specific video
- **Global Text**: Ensure you've entered text in the "Global Text" field in the Global Settings section
- Check that fonts have loaded (check browser console)
- Try refreshing the page

### Text Position Issues
- Use the drag feature in the preview to reposition any text
- Default positions:
  - Individual caption: 25% from top
  - Global text: 55% from top
  - Logo: 70% from top
- For videos with busy backgrounds, try different positions

### Font Not Loading
- Both text types use the Inter font, which is a standard web font
- If Inter is not available, the browser will fall back to system sans-serif fonts

### Both Texts Overlapping
- The default positions are designed to avoid overlap
- If overlap occurs, drag one of the texts to a different position
- Consider shortening text if it's too long and wrapping excessively

