# Canvas Drawing Logic Extraction

## Overview

The smooth, high-quality canvas drawing logic from the Etch-A-Date project has been successfully extracted into a standalone, reusable library. This allows you to use the same beautiful line rendering in any Etch A Sketch-style project without duplicating code.

## What Was Extracted

The core canvas drawing functionality that provides:
- Smooth line rendering with rounded caps and joins
- Configurable colors, dimensions, and line widths
- Boundary constraint support
- Export capabilities (PNG, JPEG, etc.)
- Clean state management

## Library Structure

```
lib/
├── etch-canvas.ts          # Core EtchCanvas class (framework-agnostic)
├── use-etch-canvas.ts      # React hook wrapper
├── index.ts                # Main exports
├── README.md               # Full API documentation
├── USAGE_GUIDE.md          # Integration guide
├── example.tsx             # Complete example component
└── test.tsx                # Simple test component
```

## Key Features

### 🎨 Beautiful Rendering
- Anti-aliased lines with `lineCap: "round"` and `lineJoin: "round"`
- Configurable line width and colors
- Smooth, continuous drawing

### 🔧 Highly Configurable
```typescript
{
  width: 500,                    // Canvas dimensions
  height: 300,
  backgroundColor: '#a8a8a8',    // Classic Etch A Sketch gray
  inkColor: '#000000',           // Line color
  lineWidth: 2,                  // Line thickness
  initialPosition: { x: 60, y: 60 }  // Starting point
}
```

### ⚛️ React-Ready
Custom hook provides seamless integration:
```tsx
const { drawTo, clear, position, toDataURL } = useEtchCanvas(canvasRef, config);
```

### 🎯 Boundary Constraints
Built-in method to keep drawings within canvas bounds:
```typescript
drawToConstrained(x, y); // Automatically clamps to canvas edges
```

### 💾 Export Support
Export drawings as images:
```typescript
const dataURL = toDataURL('image/png');
const blob = await toBlob('image/jpeg');
```

## Quick Start

### React Usage

```tsx
import { useRef } from 'react';
import { useEtchCanvas } from '@/lib';

function MyComponent() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { drawTo, clear, position } = useEtchCanvas(canvasRef, {
    width: 500,
    height: 300,
    inkColor: '#000000',
  });

  return (
    <div>
      <canvas ref={canvasRef} />
      <button onClick={() => drawTo(100, 100)}>Draw</button>
      <button onClick={clear}>Clear</button>
    </div>
  );
}
```

### Vanilla JavaScript

```typescript
import { createEtchCanvas } from '@/lib';

const canvas = document.getElementById('myCanvas');
const etch = createEtchCanvas(canvas, {
  width: 600,
  height: 400,
});

etch.drawTo(100, 100);
etch.drawTo(200, 200);
```

## Use Cases

### ✅ Perfect For:
- **Etch A Sketch interfaces** - Original use case
- **Signature pads** - Capture signatures
- **Drawing applications** - Simple sketching tools
- **Date input widgets** - Like Etch-A-Date
- **Handwriting recognition** - Input for AI/ML
- **Educational tools** - Teaching drawing
- **Whiteboard features** - Collaborative drawing
- **Game controls** - Gesture-based input

## Why This Extraction is Valuable

### 1. **Reusability**
Use the same high-quality drawing logic across multiple projects without copy-pasting.

### 2. **Separation of Concerns**
Drawing logic is separate from UI, controls, and business logic.

### 3. **Framework Agnostic**
Core class works with vanilla JS, React, Vue, Angular, or any framework.

### 4. **Type Safety**
Full TypeScript support with comprehensive type definitions.

### 5. **Tested & Production-Ready**
Extracted from working production code in Etch-A-Date.

### 6. **Zero Dependencies**
Core library has no dependencies (React only needed for the hook).

## Core API

### Class: EtchCanvas

```typescript
// Create instance
const etch = new EtchCanvas(canvas, config);

// Drawing
etch.drawTo(x, y);              // Draw line to point
etch.drawToConstrained(x, y);   // Draw with bounds check

etch.moveTo(x, y);              // Move without drawing

// State
etch.getPosition();             // Get current position
etch.clear();                   // Reset canvas

// Export
etch.toDataURL('image/png');    // Export as data URL
await etch.toBlob('image/png'); // Export as Blob

// Configuration
etch.updateConfig({ inkColor: '#ff0000' });
etch.getConfig();               // Get current config

// Utilities
etch.constrainPoint(x, y);      // Clamp point to bounds
etch.getCanvas();               // Get canvas element
etch.getContext();              // Get 2D context
```

### Hook: useEtchCanvas

```typescript
const {
  etchCanvas,        // EtchCanvas instance
  position,          // Current cursor position
  drawTo,            // Draw to point
  drawToConstrained, // Draw with bounds
  moveTo,            // Move cursor
  clear,             // Clear canvas
  toDataURL,         // Export as data URL
  toBlob,            // Export as Blob
  updateConfig,      // Update configuration
  isReady,           // Ready state
} = useEtchCanvas(canvasRef, {
  width: 500,
  height: 300,
  onDraw: (pos) => console.log('Drew to:', pos),
  onClear: () => console.log('Cleared'),
});
```

## Integration Patterns

### Pattern 1: Keyboard-
Controlled Drawing

```tsx
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (!position) return;
    const step = 5;
    
    switch (e.key) {
      case 'ArrowUp': drawTo(position.x, position.y - step); break;
      case 'ArrowDown': drawTo(position.x, position.y + step); break;
      case 'ArrowLeft': drawTo(position.x - step, position.y); break;
      case 'ArrowRight': drawTo(position.x + step, position.y); break;
    }
  };
  
  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [position, drawTo]);
```

### Pattern 2: Mouse/Touch Drawing

```tsx
const [isDrawing, setIsDrawing] = useState(false);

const handleMouseDown = (e) => {
  setIsDrawing(true);
  moveTo(e.offsetX, e.offsetY);
};

const handleMouseMove = (e) => {
  if (isDrawing) drawTo(e.offsetX, e.offsetY);
};

const handleMouseUp = () => setIsDrawing(false);
```

### Pattern 3: Knob-Controlled (Etch A Sketch)

```tsx
const handleLeftKnobRotate = (angle) => {
  if (!position) return;
  // Left knob controls vertical
  drawToConstrained(position.x, position.y + angle);
};

const handleRightKnobRotate = (angle) => {
  if (!position) return;
  // Right knob controls horizontal
  drawToConstrained(position.x + angle, position.y);
};
```

## Testing the Library

Run the test component to verify everything works:

```tsx
import EtchCanvasTest from '@/lib/test';

// In your page or component
<EtchCanvasTest />
```

This will draw a test pattern (square, circle, spiral) to confirm the library is working correctly.

## Examples Included

### 1. **test.tsx**
Simple test that draws shapes automatically. Quick verification.

### 2. **example.tsx**
Full-featured example with:
- Keyboard and mouse drawing modes
- Color and line width controls
- Export functionality
- All features demonstrated

## Documentation

### Full API Documentation
See `lib/README.md` for complete API reference with detailed examples.

### Usage Guide
See `lib/USAGE_GUIDE.md` for integration patterns and common use cases.

## Migration from Original Code

If you're updating existing Etch-A-Date code to use the library:

### Before:
```tsx
// Drawing logic mixed with component
useEffect(() => {
  const cvs = cvsRef.current;
  if (!cvs) return;
  const ctx = cvs.getContext("2d")!;
  ctx.strokeStyle = CFG.ink;
  ctx.lineWidth = CFG.lw;
  // ... manual canvas manipulation
}, [pos]);
```

### After:
```tsx
// Clean hook usage
const { drawTo, clear } = useEtchCanvas(canvasRef, {
  inkColor: '#000000',
  lineWidth: 2,
});

// Just call drawTo when position changes
drawTo(pos.x, pos.y);
```

## Benefits Over Manual Canvas Manipulation

| Manual Canvas | EtchCanvas Library |
|---------------|-------------------|
| Repetitive setup | One-line initialization |
| Manual state tracking | Built-in position tracking |
| No type safety | Full TypeScript support |
| Hard to export | Built-in export methods |
| Mixed concerns | Separated drawing logic |
| Copy-paste reuse | Import and use |

## Performance

- **Efficient**: Only draws when needed
- **Smooth**: Uses proper canvas techniques for anti-aliasing
- **Memory-safe**: Proper cleanup and state management
- **Fast**: Direct canvas API usage, no overhead

## Browser Support

Works in all modern browsers that support:
- HTML5 Canvas (all modern browsers)
- ES6+ JavaScript
- TypeScript (for type checking)

## Future Enhancements

Possible additions (feel free to contribute):
- [ ] Undo/redo functionality
- [ ] Path recording and playback
- [ ] Multi-color support within one drawing
- [ ] Brush/pen styles (dotted, dashed, etc.)
- [ ] SVG export in addition to raster
- [ ] Animation recording
- [ ] Pressure sensitivity (for stylus input)

## Credits

Extracted from the **Etch-A-Date** project, which demonstrates how beautiful canvas rendering can make even a date input field delightful to use.

Original implementation: `app/page.tsx` (lines 65-92, canvas drawing logic)

## License

Same as the parent Etch-A-Date project.

## Questions?

- Check `lib/README.md` for full API documentation
- Look at `lib/example.tsx` for working examples
- Review `lib/USAGE_GUIDE.md` for integration patterns
- Run `lib/test.tsx` to verify functionality

---

**Happy Drawing! 🎨**