/**
 * EtchCanvas Library
 *
 * A reusable Etch A Sketch canvas drawing module with smooth line rendering
 * and React integration.
 *
 * @example Basic usage with vanilla JavaScript
 * ```ts
 * import { createEtchCanvas } from '@/lib';
 *
 * const canvas = document.querySelector('canvas');
 * const etch = createEtchCanvas(canvas, {
 *   width: 500,
 *   height: 300,
 *   inkColor: '#000000',
 * });
 *
 * etch.drawTo(100, 100);
 * etch.drawTo(200, 200);
 * ```
 *
 * @example React usage with hook
 * ```tsx
 * import { useEtchCanvas } from '@/lib';
 *
 * function MyComponent() {
 *   const canvasRef = useRef<HTMLCanvasElement>(null);
 *   const { drawTo, clear } = useEtchCanvas(canvasRef);
 *
 *   return <canvas ref={canvasRef} />;
 * }
 * ```
 */

// Core canvas class
export { EtchCanvas, createEtchCanvas } from "./etch-canvas";

// Types
export type { EtchCanvasConfig, Point } from "./etch-canvas";

// React hook
export { useEtchCanvas } from "./use-etch-canvas";
export type { UseEtchCanvasOptions, UseEtchCanvasReturn } from "./use-etch-canvas";
