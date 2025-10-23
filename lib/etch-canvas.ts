/**
 * EtchCanvas - Reusable Etch A Sketch canvas drawing module
 *
 * Provides smooth, high-quality line drawing with configurable styling.
 * Can be used standalone or integrated into React components.
 */

export interface EtchCanvasConfig {
  /** Canvas width in pixels */
  width?: number;
  /** Canvas height in pixels */
  height?: number;
  /** Background color */
  backgroundColor?: string;
  /** Line/ink color */
  inkColor?: string;
  /** Line width in pixels */
  lineWidth?: number;
  /** Initial cursor position */
  initialPosition?: { x: number; y: number };
}

export interface Point {
  x: number;
  y: number;
}

export class EtchCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private currentPosition: Point;
  private config: Required<EtchCanvasConfig>;

  constructor(canvas: HTMLCanvasElement, config: EtchCanvasConfig = {}) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Failed to get 2D context from canvas");
    }
    this.ctx = ctx;

    // Set default configuration
    this.config = {
      width: config.width ?? 500,
      height: config.height ?? 300,
      backgroundColor: config.backgroundColor ?? "#a8a8a8",
      inkColor: config.inkColor ?? "#000000",
      lineWidth: config.lineWidth ?? 2,
      initialPosition: config.initialPosition ?? { x: 60, y: 60 },
    };

    this.currentPosition = { ...this.config.initialPosition };

    this.initialize();
  }

  /**
   * Initialize the canvas with background and starting position
   */
  private initialize(): void {
    // Set canvas dimensions
    this.canvas.width = this.config.width;
    this.canvas.height = this.config.height;

    // Fill background
    this.ctx.fillStyle = this.config.backgroundColor;
    this.ctx.fillRect(0, 0, this.config.width, this.config.height);

    // Draw initial position dot
    this.ctx.fillStyle = this.config.inkColor;
    this.ctx.beginPath();
    this.ctx.arc(
      this.config.initialPosition.x,
      this.config.initialPosition.y,
      1,
      0,
      Math.PI * 2
    );
    this.ctx.fill();

    // Set drawing style for lines
    this.ctx.strokeStyle = this.config.inkColor;
    this.ctx.lineWidth = this.config.lineWidth;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
  }

  /**
   * Draw a line from current position to new position
   */
  public drawTo(x: number, y: number): void {
    this.ctx.beginPath();
    this.ctx.moveTo(this.currentPosition.x, this.currentPosition.y);
    this.ctx.lineTo(x, y);
    this.ctx.stroke();

    this.currentPosition = { x, y };
  }

  /**
   * Move cursor to position without drawing
   */
  public moveTo(x: number, y: number): void {
    this.currentPosition = { x, y };
  }

  /**
   * Get current cursor position
   */
  public getPosition(): Point {
    return { ...this.currentPosition };
  }

  /**
   * Clear the canvas and reset to initial state
   */
  public clear(): void {
    this.currentPosition = { ...this.config.initialPosition };
    this.initialize();
  }

  /**
   * Get canvas as data URL (for saving/exporting)
   */
  public toDataURL(type: string = "image/png"): string {
    return this.canvas.toDataURL(type);
  }

  /**
   * Get canvas as Blob (for uploading)
   */
  public async toBlob(type: string = "image/png"): Promise<Blob | null> {
    return new Promise((resolve) => {
      this.canvas.toBlob((blob) => resolve(blob), type);
    });
  }

  /**
   * Update configuration
   */
  public updateConfig(config: Partial<EtchCanvasConfig>): void {
    if (config.width !== undefined) this.config.width = config.width;
    if (config.height !== undefined) this.config.height = config.height;
    if (config.backgroundColor !== undefined)
      this.config.backgroundColor = config.backgroundColor;
    if (config.inkColor !== undefined) this.config.inkColor = config.inkColor;
    if (config.lineWidth !== undefined) this.config.lineWidth = config.lineWidth;
    if (config.initialPosition !== undefined)
      this.config.initialPosition = config.initialPosition;

    // Update drawing style
    this.ctx.strokeStyle = this.config.inkColor;
    this.ctx.lineWidth = this.config.lineWidth;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
  }

  /**
   * Get current configuration
   */
  public getConfig(): Required<EtchCanvasConfig> {
    return { ...this.config };
  }

  /**
   * Constrain a point to canvas boundaries
   */
  public constrainPoint(x: number, y: number): Point {
    return {
      x: Math.max(1, Math.min(this.config.width - 1, x)),
      y: Math.max(1, Math.min(this.config.height - 1, y)),
    };
  }

  /**
   * Draw constrained - ensures point stays within canvas bounds
   */
  public drawToConstrained(x: number, y: number): void {
    const constrained = this.constrainPoint(x, y);
    this.drawTo(constrained.x, constrained.y);
  }

  /**
   * Get the underlying canvas element
   */
  public getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  /**
   * Get the 2D rendering context
   */
  public getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }
}

/**
 * Factory function for creating EtchCanvas instances
 */
export function createEtchCanvas(
  canvas: HTMLCanvasElement,
  config?: EtchCanvasConfig
): EtchCanvas {
  return new EtchCanvas(canvas, config);
}

export default EtchCanvas;
