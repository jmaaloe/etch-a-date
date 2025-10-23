# EtchCanvas Quick Reference

## Installation

```typescript
// Import in your project
import { useEtchCanvas } from '@/lib';              // React
import { createEtchCanvas } from '@/lib';           // Vanilla JS
import type { Point, EtchCanvasConfig } from '@/lib'; // Types
```

## React Hook - Basic Setup

```tsx
import { useRef } from 'react';
import { useEtchCanvas } from '@/lib';

function MyComponent() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { drawTo, clear, position } = useEtchCanvas(canvasRef);

  return <canvas ref={canvasRef} />;
}
```

## Configuration Options

```typescript
{
  width: 500,                           // Default: 500
  height: 300,                          // Default: 300
  backgroundColor: '#a8a8a8',           // Default: '#a8a8a8'
  inkColor: '#000000',                  // Default: '#000000'
  lineWidth: 2,                         // Default: 2
  initialPosition: { x: 60
, y: 60 },   // Default: { x: 60, y: 60 }
  onDraw: (pos) => {},                  // Optional callback
  onClear: () => {},                    // Optional callback
}
```

## Common Methods

```typescript
// Drawing
drawTo(x, y)                  // Draw line to point
drawToConstrained(x, y)       // Draw with boundary check
moveTo(x, y)                  // Move cursor without drawing

// State
position                      // Current position: { x, y }
isReady                       // Boolean: canvas initialized?

// Control
clear()                       // Reset canvas

// Export
toDataURL('image/png')        // Get as data URL
await toBlob('image/png')     // Get as Blob

// Config
updateConfig({ inkColor: '#ff0000' })  // Change settings
```

## Quick Patterns

### Arrow Key Drawing
```tsx
useEffect(() => {
  const handleKey = (e: KeyboardEvent) => {
    if (!position) return;
    const step = 5;
    switch (e.key) {
      case 'ArrowUp': drawTo(position.x, position.y - step); break;
      case 'ArrowDown': drawTo(position.x, position.y + step); break;
      case 'ArrowLeft': drawTo(position.x - step, position.y); break;
      case 'ArrowRight': drawTo(position.x + step, position.y); break;
    }
  };
  window.addEventListener('keydown', handleKey);
  return () => window.removeEventListener('keydown', handleKey);
}, [position, drawTo]);
```

### Mouse Drawing
```tsx
const [drawing, setDrawing] = useState(false);

<canvas
  ref={canvasRef}
  onMouseDown={(e) => { setDrawing(true); moveTo(e.offsetX, e.offsetY); }}
  onMouseMove={(e) => drawing && drawTo(e.offsetX, e.offsetY)}
  onMouseUp={() => setDrawing(false)}
/>
```

### Download Image
```tsx
const download = () => {
  const url = toDataURL('image/png');
  const link = document.createElement('a');
  link.download = 'drawing.png';
  link.href = url;
  link.click();
};
```

### Upload to Server
```tsx
const upload = async () => {
  const blob = await toBlob('image/png');
  const formData = new FormData();
  formData.append('image', blob, 'drawing.png');
  await fetch('/api/upload', { method: 'POST', body: formData });
};
```

### Dynamic Colors
```tsx
const [color, setColor] = useState('#000000');

const changeColor = (newColor: string) => {
  setColor(newColor);
  updateConfig({ inkColor: newColor });
};

<input type="color" value={color} onChange={(e) => changeColor(e.target.value)} />
```

## Vanilla JavaScript

```typescript
import { createEtchCanvas } from '@/lib';

const canvas = document.getElementById('myCanvas');
const etch = createEtchCanvas(canvas, { width: 600, height: 400 });

// Draw
etch.drawTo(100, 100);
etch.drawTo(200, 200);

// Get position
const pos = etch.getPosition();

// Clear
etch.clear();

// Export
const dataURL = etch.toDataURL('image/png');
```

## TypeScript Types

```typescript
interface Point {
  x: number;
  y: number;
}

interface EtchCanvasConfig {
  width?: number;
  height?: number;
  backgroundColor?: string;
  inkColor?: string;
  lineWidth?: number;
  initialPosition?: Point;
}
```

## Common Use Cases

| Use Case | Key Methods |
|----------|-------------|
| Keyboard drawing | `drawTo()` + arrow key events |
| Mouse/touch drawing | `moveTo()` + `drawTo()` + mouse events |
| Knob controls | `drawToConstrained()` with angle deltas |
| Signature pad | Mouse drawing + `toBlob()` for upload |
| Export as image | `toDataURL()` or `toBlob()` |
| Change colors live | `updateConfig({ inkColor })` |

## Tips

✅ Use `drawToConstrained()` to prevent drawing outside canvas
✅ Check `isReady` before drawing
✅ Use `moveTo()` to start new lines without connecting
✅ Call `clear()` instead of recreating instance
✅ Store canvas state as data URLs for undo/redo

## Examples

- **Full Demo**: See `lib/example.tsx`
- **Simple Test**: See `lib/test.tsx`
- **Full Docs**: See `lib/README.md`
- **Integration Guide**: See `lib/USAGE_GUIDE.md`

## One-Liner Examples

```tsx
// Basic setup
const { drawTo, clear } = useEtchCanvas(canvasRef);

// With config
const { drawTo } = useEtchCanvas(canvasRef, { width: 800, inkColor: '#ff0000' });

// With callbacks
const { drawTo } = useEtchCanvas(canvasRef, { 
  onDraw: (pos) => console.log(pos) 
});

// Full destructure
const { 
  drawTo, drawToConstrained, moveTo, clear, 
  position, toDataURL, updateConfig, isReady 
} = useEtchCanvas(canvasRef, config);
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Canvas not rendering | Check `isReady` state |
| Lines not showing | Verify `inkColor` != `backgroundColor` |
| Drawing outside bounds | Use `drawToConstrained()` instead of `drawTo()` |
| Export not working | Ensure canvas has content and is ready |
| Position not updating | Make sure to use returned `position` from hook |

---

**Need more details?** Check `lib/README.md` for full documentation.