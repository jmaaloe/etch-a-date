# EtchCanvas Library Usage Guide

## What Was Extracted

The canvas drawing logic from the Etch-A-Date project has been extracted into a reusable library located in the `lib/` directory. This gives you clean, smooth line rendering that can be used in any Etch A Sketch-style project.

### Files Created

```
lib/
├── etch-canvas.ts          # Core canvas drawing class
├── use-etch-canvas.ts      # React hook wrapper
├── index.ts                # Main exports
├── README.md               # Full API documentation
├── example.tsx             # Complete example component
└── USAGE_GUIDE.md         # This file
```

## Quick Integration

### 1. Using in the Current Project

The simplest way to use this in the Etch-A-Date project:

```tsx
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
      <button onClick={clear}>Clear</button>
    </div>
  );
}
```

### 2. Using in Other Projects

#### Option A: Copy the `lib/` folder

1. Copy the entire `lib/` directory to your project
2. Import and use:

```tsx
// In your React component
import { useEtchCanvas } from './lib';
// or
import { useEtchCanvas } from '@/lib';
```

#### Option B: Publish as npm package

1. Create `package.json` in the `lib/` directory:

```json
{
  "name": "etch-canvas",
  "version": "1.0.0",
  "description": "Smooth canvas drawing for Etch A Sketch interfaces",
  "main": "index.ts",
  "types": "index.ts",
  "peerDependencies": {
    "react": "^18.0.0 || ^19.0.0"
  }
}
```

2. Publish to npm or use as local package

#### Option C: Use vanilla JavaScript (no React)

```typescript
import { createEtchCanvas } from './lib/etch-canvas';

const canvas = document.getElementById('myCanvas');
const etch = createEtchCanvas(canvas, {
  width: 600,
  height: 400,
  inkColor: '#000000',
});

// Draw with arrow keys
document.addEventListener('keydown', (e) => {
  const pos = etch.getPosition();
  const step = 5;
  
  switch(e.key) {
    case 'ArrowUp': etch.drawTo(pos.x, pos.y - step); break;
    case 'ArrowDown': etch.drawTo(pos.x, pos.y + step); break;
    case 'ArrowLeft': etch.drawTo(pos.x - step, pos.y); break;
    case 'ArrowRight': etch.drawTo(pos.x + step, pos.y); break;
  }
});
```

## Common Use Cases

### Drawing with Knobs (Like Etch A Sketch)

```tsx
function EtchASketchKnobs() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { drawToConstrained, position, clear } = useEtchCanvas(canvasRef);
  
  const moveVertical = (delta: number) => {
    if (!position) return;
    drawToConstrained(position.x, position.y + delta);
  };
  
  const moveHorizontal = (delta: number) => {
    if (!position) return;
    drawToConstrained(position.x + delta, position.y);
  };

  return (
    <div>
      <canvas ref={canvasRef} />
      <div className="knobs">
        <Knob onRotate={(angle) => moveVertical(angle)} />
        <button onClick={clear}>RESET</button>
        <Knob onRotate={(angle) => moveHorizontal(angle)} />
      </div>
    </div>
  );
}
```

### Signature Pad

```tsx
function SignaturePad({ onSave }: { onSave: (image: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const { drawTo, moveTo, clear, toDataURL } = useEtchCanvas(canvasRef, {
    width: 400,
    height: 200,
    backgroundColor: '#ffffff',
    inkColor: '#000080',
    lineWidth: 3,
  });

  const handleSave = () => {
    const image = toDataURL('image/png');
    if (image) onSave(image);
  };

  // Add mouse/touch handlers...

  return (
    <div>
      <canvas ref={canvasRef} />
      <button onClick={clear}>Clear</button>
      <button onClick={handleSave}>Save Signature</button>
    </div>
  );
}
```

### Date Input Widget (Original Use Case)

```tsx
function DateDrawInput() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { drawTo, clear, toBlob } = useEtchCanvas(canvasRef);
  const [date, setDate] = useState('');

  const submitDrawing = async () => {
    const blob = await toBlob('image/png');
    if (!blob) return;

    const formData = new FormData();
    formData.append('image', blob);

    const response = await fetch('/api/interpret-date', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    setDate(data.date);
  };

  return (
    <div>
      <canvas ref={canvasRef} />
      <button onClick={clear}>Reset</button>
      <button onClick={submitDrawing}>Submit</button>
      <input type="text" value={date} readOnly placeholder="DD-MM-YYYY" />
    </div>
  );
}
```

## Configuration Options

All options are optional with sensible defaults:

```typescript
{
  width: 500,                    // Canvas width in pixels
  height: 300,                   // Canvas height in pixels
  backgroundColor: '#a8a8a8',    // Background color (classic gray)
  inkColor: '#000000',           // Line color (black)
  lineWidth: 2,                  // Line thickness in pixels
  initialPosition: { x: 60, y: 60 }  // Starting cursor position
}
```

## Key Methods

### Drawing Methods
- `drawTo(x, y)` - Draw line to coordinates
- `drawToConstrained(x, y)` - Draw with automatic boundary checking
- `moveTo(x, y)` - Move cursor without drawing

### State Methods
- `getPosition()` - Get current cursor position
- `clear()` - Reset canvas to initial state

### Export Methods
- `toDataURL(type)` - Export as data URL (default: 'image/png')
- `toBlob(type)` - Export as Blob for uploads

### Configuration
- `updateConfig(config)` - Change colors, line width, etc. on the fly
- `getConfig()` - Get current configuration

## Why This is Great for Etch A Sketch Projects

✅ **Smooth Lines**: Uses `lineCap: "round"` and `lineJoin: "round"` for beautiful rendering

✅ **No Duplication**: Draw logic separated from UI/controls

✅ **Flexible**: Works with keyboard, mouse, knobs, or any input method

✅ **Type-Safe**: Full TypeScript support with proper types

✅ **React-Ready**: Hook wrapper for easy React integration

✅ **Framework Agnostic**: Core class works anywhere JavaScript runs

✅ **Export Built-In**: Save drawings as images out of the box

## Testing Your Integration

Quick test to verify it's working:

```tsx
function Test() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { drawTo, isReady } = useEtchCanvas(canvasRef);

  useEffect(() => {
    if (isReady) {
      // Draw a square
      drawTo(100, 100);
      drawTo(200, 100);
      drawTo(200, 200);
      drawTo(100, 200);
      drawTo(100, 100);
    }
  }, [isReady, drawTo]);

  return <canvas ref={canvasRef} />;
}
```

If you see a square drawn on the canvas, it's working! 🎉

## Full Example

See `lib/example.tsx` for a complete, working example with:
- Keyboard and mouse drawing modes
- Color and line width controls
- Export functionality
- All features demonstrated

Run the example in your project to see everything in action.

## Need Help?

- Check `lib/README.md` for full API documentation
- Look at `lib/example.tsx` for working code
- Review the original implementation in `app/page.tsx`

## Credits

Extracted from the Etch-A-Date project, where it powers the smooth drawing interface for the date input widget.