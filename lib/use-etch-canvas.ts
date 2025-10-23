/**
 * React hook for EtchCanvas
 *
 * Provides easy integration of EtchCanvas drawing functionality into React components.
 * Handles initialization, cleanup, and provides convenient methods.
 */

import { useEffect, useRef, useState, RefObject } from "react";
import { EtchCanvas, EtchCanvasConfig, Point } from "./etch-canvas";

export interface UseEtchCanvasOptions extends EtchCanvasConfig {
  /** Callback fired when drawing occurs */
  onDraw?: (position: Point) => void;
  /** Callback fired when canvas is cleared */
  onClear?: () => void;
}

export interface UseEtchCanvasReturn {
  /** The EtchCanvas instance */
  etchCanvas: EtchCanvas | null;
  /** Current cursor position */
  position: Point | null;
  /** Draw a line to the specified position */
  drawTo: (x: number, y: number) => void;
  /** Draw a line with automatic boundary constraints */
  drawToConstrained: (x: number, y: number) => void;
  /** Move cursor without drawing */
  moveTo: (x: number, y: number) => void;
  /** Clear the canvas */
  clear: () => void;
  /** Export canvas as data URL */
  toDataURL: (type?: string) => string | null;
  /** Export canvas as Blob */
  toBlob: (type?: string) => Promise<Blob | null>;
  /** Update configuration */
  updateConfig: (config: Partial<EtchCanvasConfig>) => void;
  /** Check if canvas is ready */
  isReady: boolean;
}

/**
 * Hook for managing an EtchCanvas instance
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const canvasRef = useRef<HTMLCanvasElement>(null);
 *   const { drawTo, clear, position } = useEtchCanvas(canvasRef, {
 *     width: 500,
 *     height: 300,
 *     inkColor: "#000000",
 *   });
 *
 *   return <canvas ref={canvasRef} />;
 * }
 * ```
 */
export function useEtchCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  options: UseEtchCanvasOptions = {}
): UseEtchCanvasReturn {
  const [etchCanvas, setEtchCanvas] = useState<EtchCanvas | null>(null);
  const [position, setPosition] = useState<Point | null>(null);
  const [isReady, setIsReady] = useState(false);
  const optionsRef = useRef(options);

  // Update options ref when they change
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  // Initialize EtchCanvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const instance = new EtchCanvas(canvas, options);
      setEtchCanvas(instance);
      setPosition(instance.getPosition());
      setIsReady(true);
    } catch (error) {
      console.error("Failed to initialize EtchCanvas:", error);
      setIsReady(false);
    }

    // Cleanup is not needed as we're just creating an instance
    // The canvas element itself will be cleaned up by React
  }, [canvasRef]);

  const drawTo = (x: number, y: number) => {
    if (!etchCanvas) return;
    etchCanvas.drawTo(x, y);
    const newPos = etchCanvas.getPosition();
    setPosition(newPos);
    optionsRef.current.onDraw?.(newPos);
  };

  const drawToConstrained = (x: number, y: number) => {
    if (!etchCanvas) return;
    etchCanvas.drawToConstrained(x, y);
    const newPos = etchCanvas.getPosition();
    setPosition(newPos);
    optionsRef.current.onDraw?.(newPos);
  };

  const moveTo = (x: number, y: number) => {
    if (!etchCanvas) return;
    etchCanvas.moveTo(x, y);
    setPosition(etchCanvas.getPosition());
  };

  const clear = () => {
    if (!etchCanvas) return;
    etchCanvas.clear();
    setPosition(etchCanvas.getPosition());
    optionsRef.current.onClear?.();
  };

  const toDataURL = (type: string = "image/png"): string | null => {
    if (!etchCanvas) return null;
    return etchCanvas.toDataURL(type);
  };

  const toBlob = async (type: string = "image/png"): Promise<Blob | null> => {
    if (!etchCanvas) return null;
    return etchCanvas.toBlob(type);
  };

  const updateConfig = (config: Partial<EtchCanvasConfig>) => {
    if (!etchCanvas) return;
    etchCanvas.updateConfig(config);
  };

  return {
    etchCanvas,
    position,
    drawTo,
    drawToConstrained,
    moveTo,
    clear,
    toDataURL,
    toBlob,
    updateConfig,
    isReady,
  };
}

export default useEtchCanvas;
