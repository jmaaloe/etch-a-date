/**
 * Simple test component for EtchCanvas
 *
 * This component verifies that the EtchCanvas library is working correctly.
 * It draws a simple test pattern and provides a clear button.
 */

"use client";

import { useRef, useEffect } from "react";
import { useEtchCanvas } from "./use-etch-canvas";

export default function EtchCanvasTest() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { drawTo, clear, position, isReady } = useEtchCanvas(canvasRef, {
    width: 500,
    height: 300,
    backgroundColor: "#a8a8a8",
    inkColor: "#000000",
    lineWidth: 2,
    initialPosition: { x: 60, y: 60 },
  });

  // Draw a test pattern when canvas is ready
  useEffect(() => {
    if (!isReady) return;

    // Draw a simple test pattern: square + diagonal
    setTimeout(() => {
      // Square
      drawTo(100, 100);
      drawTo(200, 100);
      drawTo(200, 200);
      drawTo(100, 200);
      drawTo(100, 100);

      // Diagonal
      drawTo(200, 200);

      // Circle (approximation)
      const cx = 300;
      const cy = 150;
      const r = 50;
      for (let angle = 0; angle <= 360; angle += 10) {
        const rad = (angle * Math.PI) / 180;
        const x = cx + r * Math.cos(rad);
        const y = cy + r * Math.sin(rad);
        drawTo(x, y);
      }

      // Spiral
      drawTo(400, 150);
      for (let i = 0; i < 50; i++) {
        const angle = i * 0.5;
        const radius = i * 0.5;
        const x = 400 + radius * Math.cos(angle);
        const y = 150 + radius * Math.sin(angle);
        drawTo(x, y);
      }
    }, 100);
  }, [isReady, drawTo]);

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h2 style={{ marginBottom: "10px" }}>EtchCanvas Test</h2>
      <p style={{ marginBottom: "20px", color: "#666" }}>
        If you see shapes drawn on the canvas below, the library is working correctly!
      </p>

      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          maxWidth: "500px",
          height: "auto",
          border: "2px solid #333",
          borderRadius: "8px",
          display: "block",
          marginBottom: "10px",
        }}
      />

      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        <button
          onClick={clear}
          style={{
            padding: "10px 20px",
            backgroundColor: "#e74c3c",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Clear Canvas
        </button>

        {isReady && position && (
          <span style={{ fontSize: "14px", color: "#666" }}>
            Position: ({position.x.toFixed(0)}, {position.y.toFixed(0)})
          </span>
        )}

        {isReady && (
          <span style={{ fontSize: "14px", color: "#27ae60", fontWeight: "bold" }}>
            ✓ Canvas Ready
          </span>
        )}
      </div>

      <div
        style={{
          marginTop: "20px",
          padding: "15px",
          backgroundColor: "#f8f9fa",
          borderRadius: "4px",
          fontSize: "14px",
        }}
      >
        <p style={{ margin: "0 0 10px 0", fontWeight: "bold" }}>
          Test Pattern Includes:
        </p>
        <ul style={{ margin: 0, paddingLeft: "20px" }}>
          <li>Square with diagonal line</li>
          <li>Circle (approximate)</li>
          <li>Spiral pattern</li>
        </ul>
      </div>
    </div>
  );
}
