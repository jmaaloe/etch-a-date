# EtchCanvas Library

A reusable Etch A Sketch canvas drawing module with smooth, high-quality line rendering. Perfect for creating drawing interfaces, signature pads, or any interactive sketching application.

## Features

- 🎨 **Smooth Line Rendering** - Beautiful, anti-aliased lines with rounded caps and joins
- 🔧 **Highly Configurable** - Customize colors, dimensions, line width, and more
- ⚛️ **React Integration** - Custom hook for seamless React integration
- 🎯 **Boundary Constraints** - Built-in methods to keep drawings within canvas bounds
- 💾 **Export Support** - Export drawings as PNG, JPEG, or other image formats
- 🪶 **Lightweight** - Zero dependencies (except React for the hook)
- 📦 **TypeScript Support** - Full type definitions included

## Installation

The library is located in the `lib` directory. Import it directly in your project:

```typescript
// Vanilla JavaScript/TypeScript
import { createEtchCanvas, EtchCanvas } from '@/lib';

// React
import { useEtchCanvas } from '@/lib';
```

## Quick Start

### Vanilla JavaScript/TypeScript

```typescript
import { createEtchCanvas } from '@/lib';

// Get your canvas element
const canvas = document.getElementById('myCanvas') as HTMLCanvasElement;

// Create an EtchCanvas instance
const etch = createEtchCanvas(canvas, {
  width: 500,
  height: 300,
  backgroundColor: '#a8a8a8',
  inkColor: '#000000',
  lineWidth: 2,
  initialPosition: { x: 60, y: 60 }
});

// Draw lines
etch.drawTo(100, 100);
etch.drawTo(200, 150);
etch.drawTo(150, 200);

// Clear the canvas
etch.clear();

// Export as image
const dataURL = etch.toDataURL('image/png');
console.log(dataURL);
```

### React

```tsx
import { useRef } from 'react';
import { useEtchCanvas } from '@/lib';

function DrawingComponent() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const { drawTo, clear, position, isReady } = useEtchCanvas(canvasRef, {
    width: 500,
    height: 300,
    inkColor: '#000000',
    onDraw: (pos) => console.log('Drew to:', pos),
  });

  const handleClick = () => {
    drawTo(Math.random() * 500, Math.random() * 300);
  };

  return (
    <div>
      <canvas ref={canvasRef} />
      <button onClick={handleClick}>Random Draw</button>
      <button onClick={clear}>Clear</button>
      {isReady && position && (
        <p>Position: ({position.x.toFixed(0)}, {position.y.toFixed(0)})</p>
      )}
    </div>
  );
}
```

## API Reference

### EtchCanvas Class

#### Constructor

```typescript
new EtchCanvas(canvas: HTMLCanvasElement, config?: EtchCanvasConfig)
```

#### Configuration Options

```typescript
interface EtchCanvasConfig {
  width?: number;              // Canvas width (default: 500)
  height?: number;             // Canvas height (default: 300)
  backgroundColor?: string;    // Background color (default: '#a8a8a8')
  inkColor?: string;          // Line color (default: '#000000')
  lineWidth?: number;         // Line thickness (default: 2)
  initialPosition?: Point;    // Starting position (default: {x: 60, y: 60})
}

interface Point {
  x: number;
  y: number;
}
```

#### Methods

##### `drawTo(x: number, y: number): void`
Draw a line from the current position to the specified coordinates.

```typescript
etch.drawTo(100, 150);
```

##### `drawToConstrained(x: number, y: number): void`
Draw a line to the specified coordinates, automatically constraining within canvas bounds.

```typescript
etch.drawToConstrained(1000, 1000); // Will stop at canvas edge
```

##### `moveTo(x: number, y: number): void`
Move the cursor to a position without drawing.

```typescript
etch.moveTo(50, 50);
etch.drawTo(100, 100); // Line starts from (50, 50)
```

##### `getPosition(): Point`
Get the current cursor position.

```typescript
const pos = etch.getPosition();
console.log(pos.x, pos.y);
```

##### `clear(): void`
Clear the canvas and reset to initial state.

```typescript
etch.clear();
```

##### `toDataURL(type?: string): string`
Export the canvas as a data URL.

```typescript
const png = etch.toDataURL('image/png');
const jpg = etch.toDataURL('image/jpeg');
```

##### `toBlob(type?: string): Promise<Blob | null>`
Export the canvas as a Blob (useful for uploads).

```typescript
const blob = await etch.toBlob('image/png');
if (blob) {
  // Upload or process the blob
  const formData = new FormData();
  formData.append('image', blob, 'drawing.png');
}
```

##### `constrainPoint(x: number, y: number): Point`
Constrain a point to canvas boundaries without drawing.

```typescript
const constrained = etch.constrainPoint(1000, 1000);
// Returns point at canvas edge
```

##### `updateConfig(config: Partial<EtchCanvasConfig>): void`
Update configuration after initialization.

```typescript
etch.updateConfig({
  inkColor: '#ff0000',
  lineWidth: 4
});
```

##### `getConfig(): Required<EtchCanvasConfig>`
Get the current configuration.

```typescript
const config = etch.getConfig();
console.log(config.width, config.height);
```

##### `getCanvas(): HTMLCanvasElement`
Get the underlying canvas element.

```typescript
const canvas = etch.getCanvas();
```

##### `getContext(): CanvasRenderingContext2D`
Get the 2D rendering context.

```typescript
const ctx = etch.getContext();
// Direct canvas manipulation if needed
```

### React Hook: useEtchCanvas

```typescript
useEtchCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  options?: UseEtchCanvasOptions
): UseEtchCanvasReturn
```

#### Options

```typescript
interface UseEtchCanvasOptions extends EtchCanvasConfig {
  onDraw?: (position: Point) => void;    // Called after each draw
  onClear?: () => void;                  // Called when canvas is cleared
}
```

#### Return Value

```typescript
interface UseEtchCanvasReturn {
  etchCanvas: EtchCanvas | null;                          // Canvas instance
  position: Point | null;                                 // Current position
  drawTo: (x: number, y: number) => void;                // Draw to position
  drawToConstrained: (x: number, y: number) => void;     // Draw constrained
  moveTo: (x: number, y: number) => void;                // Move cursor
  clear: () => void;                                      // Clear canvas
  toDataURL: (type?: string) => string | null;           // Export as data URL
  toBlob: (type?: string) => Promise<Blob | null>;       // Export as Blob
  updateConfig: (config: Partial<EtchCanvasConfig>) => void; // Update config
  isReady: boolean;                                       // Ready state
}
```

## Advanced Examples

### Drawing with Arrow Keys

```tsx
import { useRef, useEffect } from 'react';
import { useEtchCanvas } from '@/lib';

function KeyboardDrawing() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { drawTo, position, clear } = useEtchCanvas(canvasRef, {
    width: 600,
    height: 400,
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!position) return;
      
      const step = 5;
      let { x, y } = position;

      switch (e.key) {
        case 'ArrowUp':
          y -= step;
          break;
        case 'ArrowDown':
          y += step;
          break;
        case 'ArrowLeft':
          x -= step;
          break;
        case 'ArrowRight':
          x += step;
          break;
        default:
          return;
      }

      e.preventDefault();
      drawTo(x, y);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [position, drawTo]);

  return (
    <div>
      <canvas ref={canvasRef} style={{ border: '1px solid black' }} />
      <p>Use arrow keys to draw</p>
      <button onClick={clear}>Clear</button>
    </div>
  );
}
```

### Mouse Drawing

```tsx
import { useRef, useState } from 'react';
import { useEtchCanvas } from '@/lib';

function MouseDrawing() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const { drawTo, moveTo, clear } = useEtchCanvas(canvasRef, {
    width: 600,
    height: 400,
    inkColor: '#0066cc',
    lineWidth: 3,
  });

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const pos = getMousePos(e);
    moveTo(pos.x, pos.y);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const pos = getMousePos(e);
    drawTo(pos.x, pos.y);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  return (
    <div>
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ border: '2px solid #333', cursor: 'crosshair' }}
      />
      <button onClick={clear}>Clear</button>
    </div>
  );
}
```

### Exporting Drawing

```tsx
import { useRef } from 'react';
import { useEtchCanvas } from '@/lib';

function ExportDrawing() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { drawTo, toDataURL, toBlob } = useEtchCanvas(canvasRef);

  const downloadImage = () => {
    const dataURL = toDataURL('image/png');
    if (!dataURL) return;

    const link = document.createElement('a');
    link.download = 'my-drawing.png';
    link.href = dataURL;
    link.click();
  };

  const uploadToServer = async () => {
    const blob = await toBlob('image/png');
    if (!blob) return;

    const formData = new FormData();
    formData.append('drawing', blob, 'drawing.png');

    await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
  };

  return (
    <div>
      <canvas ref={canvasRef} />
      <button onClick={() => drawTo(100, 100)}>Draw Something</button>
      <button onClick={downloadImage}>Download PNG</button>
      <button onClick={uploadToServer}>Upload to Server</button>
    </div>
  );
}
```

### Dynamic Configuration

```tsx
import { useRef, useState } from 'react';
import { useEtchCanvas } from '@/lib';

function ConfigurableCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(2);
  
  const { drawTo, updateConfig, clear } = useEtchCanvas(canvasRef, {
    width: 600,
    height: 400,
  });

  const handleColorChange = (newColor: string) => {
    setColor(newColor);
    updateConfig({ inkColor: newColor });
  };

  const handleLineWidthChange = (width: number) => {
    setLineWidth(width);
    updateConfig({ lineWidth: width });
  };

  return (
    <div>
      <canvas ref={canvasRef} />
      <div>
        <label>
          Color:
          <input
            type="color"
            value={color}
            onChange={(e) => handleColorChange(e.target.value)}
          />
        </label>
        <label>
          Line Width:
          <input
            type="range"
            min="1"
            max="10"
            value={lineWidth}
            onChange={(e) => handleLineWidthChange(Number(e.target.value))}
          />
          {lineWidth}px
        </label>
        <button onClick={clear}>Clear</button>
      </div>
    </div>
  );
}
```

## Use Cases

- **Date Input Widget** - Like the Etch-A-Date project
- **Signature Pad** - Capture user signatures
- **Drawing Application** - Simple sketching interface
- **Handwriting Recognition** - Capture input for AI processing
- **Educational Tools** - Teaching drawing or handwriting
- **Game Controls** - Gesture-based input
- **Whiteboard Features** - Collaborative drawing

## Tips & Best Practices

1. **Performance**: For smooth animations, use `requestAnimationFrame` when drawing multiple points rapidly.

2. **Touch Support**: Add touch event handlers alongside mouse events for mobile compatibility.

3. **Undo/Redo**: Store canvas states as data URLs or coordinates to implement undo/redo functionality.

4. **Scaling**: The canvas renders at its specified width/height. Use CSS for display size and adjust coordinates accordingly.

5. **Memory**: Call `clear()` when resetting rather than recreating the instance.

## License

Part of the Etch-A-Date project.