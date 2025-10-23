/**
 * EtchCanvas Example Component
 *
 * Demonstrates all major features of the EtchCanvas library:
 * - Keyboard-based drawing (arrow keys)
 * - Mouse/touch drawing
 * - Configuration controls
 * - Export functionality
 * - Clear/reset
 */

"use client";

import { useRef, useState, useEffect } from "react";
import { useEtchCanvas } from "./use-etch-canvas";

export default function EtchCanvasExample() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawMode, setDrawMode] = useState<"keyboard" | "mouse">("keyboard");
  const [isDrawing, setIsDrawing] = useState(false);
  const [inkColor, setInkColor] = useState("#000000");
  const [lineWidth, setLineWidth] = useState(2);
  const [backgroundColor, setBackgroundColor] = useState("#a8a8a8");

  const {
    drawTo,
    drawToConstrained,
    moveTo,
    clear,
    position,
    toDataURL,
    updateConfig,
    isReady,
  } = useEtchCanvas(canvasRef, {
    width: 600,
    height: 400,
    backgroundColor,
    inkColor,
    lineWidth,
    initialPosition: { x: 300, y: 200 },
    onDraw: (pos) => {
      console.log("Drew to:", pos);
    },
    onClear: () => {
      console.log("Canvas cleared");
    },
  });

  // Keyboard drawing
  useEffect(() => {
    if (drawMode !== "keyboard" || !position) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const step = 3;
      let { x, y } = position;

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          y -= step;
          e.preventDefault();
          break;
        case "ArrowDown":
        case "s":
        case "S":
          y += step;
          e.preventDefault();
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          x -= step;
          e.preventDefault();
          break;
        case "ArrowRight":
        case "d":
        case "D":
          x += step;
          e.preventDefault();
          break;
        default:
          return;
      }

      drawToConstrained(x, y);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawMode, position, drawToConstrained]);

  // Mouse/touch drawing
  const getCanvasPosition = (e: React.MouseEvent<HTMLCanvasElement> | React.Touch) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };

    const scaleX = 600 / rect.width;
    const scaleY = 400 / rect.height;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (drawMode !== "mouse") return;
    setIsDrawing(true);
    const pos = getCanvasPosition(e);
    moveTo(pos.x, pos.y);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (drawMode !== "mouse" || !isDrawing) return;
    const pos = getCanvasPosition(e);
    drawToConstrained(pos.x, pos.y);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (drawMode !== "mouse") return;
    e.preventDefault();
    setIsDrawing(true);
    const pos = getCanvasPosition(e.touches[0]);
    moveTo(pos.x, pos.y);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (drawMode !== "mouse" || !isDrawing) return;
    e.preventDefault();
    const pos = getCanvasPosition(e.touches[0]);
    drawToConstrained(pos.x, pos.y);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(false);
  };

  // Configuration updates
  const handleColorChange = (color: string) => {
    setInkColor(color);
    updateConfig({ inkColor: color });
  };

  const handleLineWidthChange = (width: number) => {
    setLineWidth(width);
    updateConfig({ lineWidth: width });
  };

  const handleBackgroundChange = (color: string) => {
    setBackgroundColor(color);
    updateConfig({ backgroundColor: color });
    clear(); // Clear to apply new background
  };

  // Export functionality
  const downloadImage = () => {
    const dataURL = toDataURL("image/png");
    if (!dataURL) return;

    const link = document.createElement("a");
    link.download = `etch-canvas-${Date.now()}.png`;
    link.href = dataURL;
    link.click();
  };

  const copyToClipboard = async () => {
    const dataURL = toDataURL("image/png");
    if (!dataURL) return;

    try {
      const blob = await fetch(dataURL).then((r) => r.blob());
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      alert("Image copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy:", err);
      alert("Failed to copy image");
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <h1 style={{ marginBottom: "20px" }}>EtchCanvas Example</h1>

      {/* Canvas */}
      <div style={{ marginBottom: "20px", position: "relative" }}>
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{
            width: "100%",
            maxWidth: "600px",
            height: "auto",
            border: "2px solid #333",
            borderRadius: "8px",
            cursor: drawMode === "mouse" ? "crosshair" : "default",
            touchAction: "none",
          }}
        />
        {!isReady && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              fontSize: "18px",
              color: "#666",
            }}
          >
            Loading canvas...
          </div>
        )}
      </div>

      {/* Controls */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "20px",
          marginBottom: "20px",
        }}
      >
        {/* Drawing Mode */}
        <div>
          <h3>Drawing Mode</h3>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => setDrawMode("keyboard")}
              style={{
                padding: "10px 20px",
                backgroundColor: drawMode === "keyboard" ? "#0066cc" : "#ddd",
                color: drawMode === "keyboard" ? "white" : "black",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Keyboard
            </button>
            <button
              onClick={() => setDrawMode("mouse")}
              style={{
                padding: "10px 20px",
                backgroundColor: drawMode === "mouse" ? "#0066cc" : "#ddd",
                color: drawMode === "mouse" ? "white" : "black",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Mouse/Touch
            </button>
          </div>
          <p style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>
            {drawMode === "keyboard"
              ? "Use arrow keys or WASD to draw"
              : "Click and drag to draw"}
          </p>
        </div>

        {/* Colors */}
        <div>
          <h3>Colors</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ minWidth: "80px" }}>Ink Color:</span>
              <input
                type="color"
                value={inkColor}
                onChange={(e) => handleColorChange(e.target.value)}
                style={{ width: "50px", height: "30px", cursor: "pointer" }}
              />
              <span style={{ fontSize: "12px", color: "#666" }}>{inkColor}</span>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ minWidth: "80px" }}>Background:</span>
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => handleBackgroundChange(e.target.value)}
                style={{ width: "50px", height: "30px", cursor: "pointer" }}
              />
              <span style={{ fontSize: "12px", color: "#666" }}>
                {backgroundColor}
              </span>
            </label>
          </div>
        </div>

        {/* Line Width */}
        <div>
          <h3>Line Width</h3>
          <label style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <input
              type="range"
              min="1"
              max="20"
              value={lineWidth}
              onChange={(e) => handleLineWidthChange(Number(e.target.value))}
              style={{ width: "100%" }}
            />
            <span style={{ fontSize: "14px" }}>{lineWidth}px</span>
          </label>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <button
          onClick={clear}
          style={{
            padding: "12px 24px",
            backgroundColor: "#ff4444",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Clear Canvas
        </button>
        <button
          onClick={downloadImage}
          style={{
            padding: "12px 24px",
            backgroundColor: "#44aa44",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Download PNG
        </button>
        <button
          onClick={copyToClipboard}
          style={{
            padding: "12px 24px",
            backgroundColor: "#4444aa",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Copy to Clipboard
        </button>
      </div>

      {/* Position Display */}
      {isReady && position && (
        <div
          style={{
            marginTop: "20px",
            padding: "10px",
            backgroundColor: "#f5f5f5",
            borderRadius: "4px",
            fontSize: "14px",
          }}
        >
          <strong>Current Position:</strong> ({position.x.toFixed(1)},{" "}
          {position.y.toFixed(1)})
        </div>
      )}

      {/* Instructions */}
      <div
        style={{
          marginTop: "30px",
          padding: "20px",
          backgroundColor: "#f9f9f9",
          borderRadius: "8px",
        }}
      >
        <h3>Instructions</h3>
        <ul style={{ lineHeight: "1.8" }}>
          <li>
            <strong>Keyboard Mode:</strong> Use arrow keys or WASD to draw
          </li>
          <li>
            <strong>Mouse/Touch Mode:</strong> Click and drag to draw freely
          </li>
          <li>Change colors and line width on the fly</li>
          <li>Export your drawing as PNG or copy to clipboard</li>
          <li>Clear the canvas to start over</li>
        </ul>
      </div>
    </div>
  );
}
