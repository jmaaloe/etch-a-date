# Implementation Guide - Etch-A-Date UI Refinements

## Quick Start

This guide helps you understand and extend the refined Etch-A-Date UI based on the Figma designs.

## File Structure

```
etch-a-date/
├── app/
│   ├── page.tsx          # Main component (refined UI)
│   ├── globals.css       # Global styles & theme
│   ├── layout.tsx        # Root layout
│   └── api/
│       └── interpret-date/
│           └── route.ts  # API endpoint for date interpretation
├── public/               # Static assets
└── package.json          # Dependencies
```

## Key Components

### Main Component (`page.tsx`)

The `EtchADate` component is a single React component that manages:
- Canvas drawing state
- Knob rotation and interaction
- Keyboard input
- Mobile shake detection
- API communication

#### State Management

```typescript
// Position tracking
const [pos, setPos] = useState(INIT);      // Current drawing position
const [lRot, setLR] = useState(0);         // Left knob rotation (visual)
const [rRot, setRR] = useState(0);         // Right knob rotation (visual)

// UI state
const [mobile, setMobile] = useState(false);
const [shaking, setShaking] = useState(false);
const [busy, setBusy] = useState(false);

// Output state
const [date, setDate] = useState("");
const [confidence, setConfidence] = useState("");
const [interpretation, setInterpretation] = useState("");
const [err, setErr] = useState("");
```

#### Configuration (`CFG` object)

Located at the top of `page.tsx`, adjust these values to customize behavior:

```typescript
const CFG = {
  w: 500,              // Canvas width (px)
  h: 300,              // Canvas height (px)
  bg: "#a8a8a8",       // Canvas background color
  ink: "#000",         // Drawing line color
  lw: 2,               // Line width (px)
  kSpeed: 0.8,         // Keyboard movement speed
  knobK: 0.8,          // Knob drag sensitivity
  rotK: 1.2,           // Visual rotation multiplier
  shakeThr: 30,        // Shake detection threshold
  shakeStep: 100,      // Shake detection interval (ms)
  shakeAnim: 500,      // Shake animation duration (ms)
};
```

## Styling Architecture

### Global Styles (`globals.css`)

CSS variables define the theme:

```css
:root {
    --background: #ffffff;
    --foreground: #000000;
    --color-red: #e7000b;
    --color-red-dark: #ce000a;
    --color-gray-light: #f5f5f5;
    --color-gray-border: #cfcfcf;
    --color-gray-text: #787878;
    --color-gray-placeholder: #c3c3c3;
    --color-beige: #ebdbdb;
}
```

### Component Styles

Using scoped `<style jsx>` for component-specific styles:
- Keeps styles encapsulated
- Avoids global namespace pollution
- Easy to maintain and update

## Responsive Design

### Breakpoint Strategy

```css
/* Mobile-first approach */
Base styles: 0-767px (mobile)
@media (min-width: 768px): Desktop styles
```

### Layout Switching

```jsx
{/* Flexbox direction changes based on screen size */}
<div className="flex flex-col md:flex-row md:items-center">
  <div className="md:flex-1">
    {/* Instructions - left on desktop, top on mobile */}
  </div>
  <div className="md:flex-shrink-0">
    {/* Device - right on desktop, center on mobile */}
  </div>
</div>
```

## Customization Guide

### Changing Colors

1. Update CSS variables in `globals.css`:
```css
:root {
    --color-red: #YOUR_COLOR;
}
```

2. Update inline styles in `page.tsx` for Etch A Sketch body:
```jsx
className="bg-[#YOUR_COLOR]"
```

### Adjusting Canvas Size

1. Update `CFG` object:
```typescript
const CFG = {
  w: 600,  // New width
  h: 360,  // New height (maintain 5:3 ratio)
  // ...
};
```

2. The canvas will automatically scale responsively.

### Modifying Knob Size

Located in scoped `<style jsx>`:

```css
.knob {
  width: 84px;   /* Mobile size */
  height: 84px;
}

@media (min-width: 768px) {
  .knob {
    width: 72px;  /* Desktop size */
    height: 72px;
  }
}
```

### Customizing Buttons

Button styles use pseudo-elements for the inner/outer effect:

```css
.btn-submit {
  /* Outer wrapper */
  background: #ebdbdb;
  padding: 2px;
  border-radius: 8px;
}

.btn-submit::after {
  /* Inner button face */
  content: "SUBMIT";
  background: #ffffff;
  border-radius: 6px;
  color: #ce000a;
}
```

## Input Methods

### 1. Keyboard Control (Desktop)

Keys detected in `useEffect` hook:
- `W` / `↑`: Move up (left knob CCW)
- `S` / `↓`: Move down (left knob CW)
- `A` / `←`: Move left (right knob CCW)
- `D` / `→`: Move right (right knob CW)

### 2. Mouse/Touch Drag (All Devices)

Knobs respond to both mouse and touch events:
- `onMouseDown` / `onTouchStart`: Begin drag
- `onMouseMove` / `onTouchMove`: Track angle change
- `onMouseUp` / `onTouchEnd`: End drag

Angle calculation handles 360° wrapping:
```typescript
const normalizeDelta = (delta: number) => {
  if (delta > 180) return delta - 360;
  if (delta < -180) return delta + 360;
  return delta;
};
```

### 3. Shake to Clear (Mobile)

Uses DeviceMotionEvent API:
- Detects acceleration changes
- Threshold: 30 units
- Triggers reset function
- Requires user permission on iOS

## API Integration

### Endpoint: `/api/interpret-date`

**Request:**
```json
{
  "image": "data:image/png;base64,..."
}
```

**Response:**
```json
{
  "date": "2024-12-15",
  "confidence": "high",
  "interpretation": "Clear digits visible..."
}
```

### Frontend Implementation

```typescript
const submit = async () => {
  const cvs = cvsRef.current;
  if (!cvs) return;
  
  setBusy(true);
  setErr("");
  
  try {
    const img = cvs.toDataURL("image/png");
    const r = await fetch("/api/interpret-date", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: img }),
    });
    
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "API error");
    
    setDate(j.date || "");
    setConfidence(j.confidence || "");
    setInterpretation(j.interpretation || "");
  } catch (e: any) {
    setErr(e.message || "error");
  } finally {
    setBusy(false);
  }
};
```

## Performance Optimization

### Canvas Drawing

Uses `requestAnimationFrame` for smooth keyboard input:
```typescript
let raf = 0;
const tick = () => {
  if (keys.current.size) {
    // Update position based on keys pressed
    setPos(newPos);
  }
  raf = requestAnimationFrame(tick);
};
```

### State Updates

Batch related state updates:
```typescript
// Bad: Multiple state updates
setDate("");
setConfidence("");
setInterpretation("");

// Good: Batch in same execution context
const resetState = () => {
  setDate("");
  setConfidence("");
  setInterpretation("");
};
```

### Refs for Non-Reactive Data

Use refs for values that don't need re-renders:
```typescript
const last = useRef(INIT);          // Last drawing position
const keys = useRef<Set<string>>(new Set());  // Active keys
const Ldrag = useRef(false);        // Left knob drag state
```

## Testing Checklist

### Visual Testing

- [ ] Desktop layout displays side-by-side at 1024px+ width
- [ ] Mobile layout stacks vertically below 768px
- [ ] Canvas maintains aspect ratio across all sizes
- [ ] Knobs are visible and properly sized (84px mobile, 72px desktop)
- [ ] Buttons have correct styling (beige wrapper, colored inner)
- [ ] Shadows render correctly on all elements
- [ ] Colors match Figma design (#E7000B for red, etc.)

### Functional Testing

- [ ] Arrow keys move cursor (desktop)
- [ ] WASD keys move cursor (desktop)
- [ ] Left knob drag moves cursor vertically
- [ ] Right knob drag moves cursor horizontally
- [ ] Knobs rotate visually when dragged
- [ ] Reset button clears canvas
- [ ] Submit button sends drawing to API
- [ ] Date appears in input field after submit
- [ ] Shake gesture clears canvas (mobile, after permission)
- [ ] Error messages display properly

### Cross-Browser Testing

- [ ] Chrome (desktop & mobile)
- [ ] Firefox (desktop & mobile)
- [ ] Safari (desktop & mobile)
- [ ] Edge (desktop)

### Accessibility Testing

- [ ] Touch targets ≥44px (knobs are 84px on mobile)
- [ ] Color contrast meets WCAG AA
- [ ] Buttons have clear disabled states
- [ ] Error messages are readable

## Common Issues & Solutions

### Issue: Knobs don't rotate smoothly

**Solution:** Ensure `touch-action: none` is set:
```css
.knob {
  touch-action: none;
}
```

### Issue: Canvas drawing is pixelated

**Solution:** Canvas dimensions should match CSS size:
```jsx
<canvas
  width={CFG.w}
  height={CFG.h}
  style={{ width: '100%', height: 'auto' }}
/>
```

### Issue: Buttons look wrong on mobile

**Solution:** Check pseudo-element content:
```css
.btn-submit::after {
  content: "SUBMIT";  /* Must have content */
  position: absolute;
  inset: 2px;
  /* ... */
}
```

### Issue: Font not loading

**Solution:** Verify import order in `globals.css`:
```css
@import url("https://fonts.googleapis.com/...");
@import "tailwindcss";  /* Must come after @import url */
```

### Issue: Layout breaks on tablet sizes

**Solution:** Test specifically at 768px breakpoint. Adjust if needed:
```css
@media (min-width: 768px) {
  /* Desktop styles */
}
```

## Extending the Design

### Adding New Input Methods

1. Add state for new input:
```typescript
const [voiceMode, setVoiceMode] = useState(false);
```

2. Add event handlers in `useEffect`:
```typescript
useEffect(() => {
  // Voice input logic
}, [voiceMode]);
```

3. Add UI controls:
```jsx
<button onClick={() => setVoiceMode(true)}>
  Voice Input
</button>
```

### Adding Animations

Use CSS transitions or animations:
```css
.knob {
  transition: transform 0.3s ease;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.btn-submit:active {
  animation: pulse 0.3s;
}
```

### Adding Themes

Create theme objects:
```typescript
const themes = {
  classic: {
    red: '#E7000B',
    canvas: '#A8A8A8',
  },
  modern: {
    red: '#0066FF',
    canvas: '#FFFFFF',
  },
};
```

Update CSS variables dynamically:
```typescript
const setTheme = (theme: 'classic' | 'modern') => {
  document.documentElement.style.setProperty(
    '--color-red',
    themes[theme].red
  );
};
```

## Best Practices

1. **Keep CFG values reasonable** - Extreme values can break the UI
2. **Test on real devices** - Simulators don't capture touch interactions perfectly
3. **Maintain aspect ratio** - Canvas should stay 5:3 for best appearance
4. **Use semantic HTML** - Buttons are buttons, not divs
5. **Preserve refs** - Don't recreate refs on every render
6. **Optimize re-renders** - Use refs for non-visual state
7. **Handle errors gracefully** - Show user-friendly error messages
8. **Test accessibility** - Use keyboard and screen readers

## Resources

- [Figma Design - Desktop](https://www.figma.com/design/wau454VcVyZDZ73mnB8VGS/Etch-A-Date?node-id=96-135&m=dev)
- [Figma Design - Mobile](https://www.figma.com/design/wau454VcVyZDZ73mnB8VGS/Etch-A-Date?node-id=96-96&m=dev)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

## Support

For issues or questions:
1. Check the diagnostics: `npm run build`
2. Review browser console for errors
3. Verify API endpoint is responding
4. Test on multiple devices/browsers

---

**Last Updated:** December 2024  
**Version:** 1.0.0