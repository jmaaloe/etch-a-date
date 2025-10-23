"use client";
import { useEffect, useRef, useState } from "react";

/* ═════════════ CONFIG – tweak here ═════════════ */
const CFG = {
  /* canvas */
  w: 500,
  h: 300,
  bg: "#a8a8a8",
  ink: "#000",
  lw: 2,

  /* controls */
  kSpeed: 0.8, // arrow/WASD speed  (px / frame)
  knobK: 0.8, // drag sensitivity (≥1 faster, <1 slower)
  rotK: 1.2, // knob-rotation visual multiplier

  /* shake (mobile) */
  shakeThr: 30,
  shakeStep: 100,
  shakeAnim: 500,
};
/* derived */
const INIT = { x: 60, y: 60 };

/* ═════════════ COMPONENT ═════════════ */
export default function EtchADate() {
  const cvsRef = useRef<HTMLCanvasElement>(null);
  const LRef = useRef<HTMLDivElement>(null);
  const RRef = useRef<HTMLDivElement>(null);

  const [pos, setPos] = useState(INIT);
  const [lRot, setLR] = useState(0);
  const [rRot, setRR] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [shakeOK, setShakeOK] = useState(false);
  const [shaking, setShaking] = useState(false);

  const [busy, setBusy] = useState(false);
  const [date, setDate] = useState("");
  const [confidence, setConfidence] = useState("");
  const [interpretation, setInterpretation] = useState("");
  const [err, setErr] = useState("");

  const last = useRef(INIT);
  const keys = useRef<Set<string>>(new Set());
  const Ldrag = useRef(false);
  const Rdrag = useRef(false);
  const Langle = useRef(0);
  const Rangle = useRef(0);

  /* —————— device check —————— */
  useEffect(() => {
    const chk = () =>
      setMobile(
        /Android|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(
          navigator.userAgent,
        ) || window.innerWidth < 768,
      );
    chk();
    window.addEventListener("resize", chk);
    return () => window.removeEventListener("resize", chk);
  }, []);

  /* —————— init canvas —————— */
  useEffect(() => {
    const cvs = cvsRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d")!;
    cvs.width = CFG.w;
    cvs.height = CFG.h;
    ctx.fillStyle = CFG.bg;
    ctx.fillRect(0, 0, CFG.w, CFG.h);
    ctx.fillStyle = CFG.ink;
    ctx.beginPath();
    ctx.arc(INIT.x, INIT.y, 1, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  /* —————— draw —————— */
  useEffect(() => {
    const cvs = cvsRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d")!;
    ctx.strokeStyle = CFG.ink;
    ctx.lineWidth = CFG.lw;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    last.current = pos;
  }, [pos]);

  /* —————— keyboard —————— */
  useEffect(() => {
    if (mobile) return;
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        [
          "w",
          "a",
          "s",
          "d",
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
        ].includes(k)
      ) {
        e.preventDefault();
        keys.current.add(k);
      }
    };
    const up = (e: KeyboardEvent) => {
      keys.current.delete(e.key.toLowerCase());
    };
    let raf = 0;
    const tick = () => {
      if (keys.current.size) {
        let dx = 0,
          dy = 0,
          v = CFG.kSpeed;
        if (keys.current.has("w") || keys.current.has("arrowup")) dy -= v;
        if (keys.current.has("s") || keys.current.has("arrowdown")) dy += v;
        if (keys.current.has("a") || keys.current.has("arrowleft")) dx -= v;
        if (keys.current.has("d") || keys.current.has("arrowright")) dx += v;
        setPos((p) => ({
          x: Math.max(1, Math.min(CFG.w - 1, p.x + dx)),
          y: Math.max(1, Math.min(CFG.h - 1, p.y + dy)),
        }));
        if (dy) setLR((r) => r + dy * CFG.rotK);
        if (dx) setRR((r) => r + dx * CFG.rotK);
      }
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      cancelAnimationFrame(raf);
    };
  }, [mobile]);

  /* —————— drag helpers —————— */
  const getKnobCenter = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (!ref.current) return null;
    const rect = ref.current.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  };

  const getAngle = (
    centerX: number,
    centerY: number,
    pointX: number,
    pointY: number,
  ) => {
    return Math.atan2(pointY - centerY, pointX - centerX) * (180 / Math.PI);
  };

  const normalizeDelta = (delta: number) => {
    if (delta > 180) return delta - 360;
    if (delta < -180) return delta + 360;
    return delta;
  };

  const startDrag = (left: boolean, clientX: number, clientY: number) => {
    (left ? Ldrag : Rdrag).current = true;
    const knobRef = left ? LRef : RRef;
    const center = getKnobCenter(knobRef);
    if (center) {
      const angle = getAngle(center.x, center.y, clientX, clientY);
      (left ? Langle : Rangle).current = angle;
    }
  };

  const moveDrag = (left: boolean, clientX: number, clientY: number) => {
    const active = (left ? Ldrag : Rdrag).current;
    if (!active) return;

    const knobRef = left ? LRef : RRef;
    const center = getKnobCenter(knobRef);
    if (!center) return;

    const newAngle = getAngle(center.x, center.y, clientX, clientY);
    const oldAngle = (left ? Langle : Rangle).current;
    let deltaAngle = normalizeDelta(newAngle - oldAngle);

    deltaAngle *= CFG.knobK;
    (left ? Langle : Rangle).current = newAngle;

    left
      ? setLR((r) => r + deltaAngle * CFG.rotK)
      : setRR((r) => r + deltaAngle * CFG.rotK);

    const movement = deltaAngle;

    setPos((p) =>
      left
        ? { ...p, y: Math.max(1, Math.min(CFG.h - 1, p.y + movement)) }
        : { ...p, x: Math.max(1, Math.min(CFG.w - 1, p.x + movement)) },
    );
  };

  const endDrag = (left: boolean) => {
    (left ? Ldrag : Rdrag).current = false;
  };

  /* —————— shake —————— */
  useEffect(() => {
    if (!mobile || !shakeOK || !window.DeviceMotionEvent) return;
    let lx = 0,
      ly = 0,
      lz = 0,
      lt = Date.now();
    const mot = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const t = Date.now();
      if (t - lt < CFG.shakeStep) return;
      const ax = a.x ?? 0,
        ay = a.y ?? 0,
        az = a.z ?? 0;
      const s = Math.abs(ax - lx) + Math.abs(ay - ly) + Math.abs(az - lz);
      if (s > CFG.shakeThr) {
        reset();
        setShaking(true);
        setTimeout(() => setShaking(false), CFG.shakeAnim);
      }
      lx = ax;
      ly = ay;
      lz = az;
      lt = t;
    };
    window.addEventListener("devicemotion", mot);
    return () => window.removeEventListener("devicemotion", mot);
  }, [mobile, shakeOK]);

  /* —————— reset —————— */
  const reset = () => {
    const cvs = cvsRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d")!;
    ctx.fillStyle = CFG.bg;
    ctx.fillRect(0, 0, CFG.w, CFG.h);
    ctx.fillStyle = CFG.ink;
    ctx.beginPath();
    ctx.arc(INIT.x, INIT.y, 1, 0, Math.PI * 2);
    ctx.fill();
    setPos(INIT);
    last.current = INIT;
    setDate("");
    setConfidence("");
    setInterpretation("");
    setErr("");
  };

  /* —————— enable shake —————— */
  const enableShake = async () => {
    if (
      typeof DeviceMotionEvent !== "undefined" &&
      typeof (DeviceMotionEvent as any).requestPermission === "function"
    ) {
      try {
        const res = await (DeviceMotionEvent as any).requestPermission();
        if (res === "granted") setShakeOK(true);
      } catch {}
    } else setShakeOK(true);
  };

  /* —————— submit —————— */
  const submit = async () => {
    const cvs = cvsRef.current;
    if (!cvs) return;
    setBusy(true);
    setErr("");
    setDate("");
    setConfidence("");
    setInterpretation("");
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
      if (!j.date) setErr("Unable to read");
    } catch (e: any) {
      setErr(e.message || "error");
    } finally {
      setBusy(false);
    }
  };

  /* —————— render —————— */
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4 py-8 md:py-12">
      <div className="w-full max-w-[1400px] mx-auto md:px-12">
        {/* Desktop: Side-by-side | Mobile: Stacked */}
        <div className="flex flex-col md:flex-row md:items-center md:gap-20 md:justify-center">
          {/* LEFT SIDE - Instructions & Date Input (Desktop) | TOP (Mobile) */}
          <div className="flex flex-col gap-16 md:w-[350px] md:flex-shrink-0 mb-8 md:mb-0">
            {/* Instructions Section */}
            <div className="flex flex-col gap-4">
              <h1 className="text-2xl md:text-[24px] font-bold leading-[1.164] text-black">
                Etch-A-Date Date Selector
              </h1>
              <p className="text-base md:text-[16px] font-bold leading-[1.164] text-[#787878]">
                Draw date with Etch A Date. "Submit" sketch to make an AI
                interpret it and add to date field.
              </p>
              <p className="text-base md:text-[16px] font-bold leading-[1.164] text-black">
                &lt; Use arrow keys to sketch. Or a mouse cursor directly on the
                rotating knobs if you enjoy pain &gt;
              </p>
            </div>

            {/* Date Input Section */}
            <div className="flex flex-col gap-4">
              <label className="text-2xl md:text-[24px] font-bold leading-[1.164] text-black">
                Date
              </label>
              <div className="bg-[#F5F5F5] border border-[#CFCFCF] rounded-lg px-[10px] py-4 text-center">
                <input
                  className="w-full bg-transparent text-2xl md:text-[24px] font-bold leading-[1.164] text-center text-[#C3C3C3] outline-none"
                  placeholder="DD-MM-YYYY"
                  readOnly
                  value={err || date}
                />
              </div>

              {/* Confidence & Interpretation */}
              {!err && date && (
                <div className="mt-2 space-y-2">
                  {confidence && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600 text-xs">Confidence:</span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          confidence === "high"
                            ? "bg-green-100 text-green-700"
                            : confidence === "medium"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {confidence.toUpperCase()}
                      </span>
                    </div>
                  )}

                  {interpretation && (
                    <div className="bg-gray-50 border border-gray-200 rounded p-3">
                      <p className="text-gray-700 text-xs italic break-words">
                        "{interpretation}"
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDE - Etch A Sketch Device (Desktop) | MIDDLE (Mobile) */}
          <div className="w-full md:w-[850px] md:flex-shrink-0">
            <div
              className="etch-frame mx-auto"
              style={{
                width: "100%",
                maxWidth: "850px",
              }}
            >
              {/* Logo/Top Section */}
              <div className="bg-[#E7000B] rounded-t-[40px] md:rounded-t-[10px] pt-[50px] md:pt-4 px-[26px] pb-[26px] flex items-center justify-center">
                <div className="text-white text-center">
                  <div className="text-xl md:text-2xl font-bold tracking-wider">
                    Etch A Sketch®
                  </div>
                </div>
              </div>

              {/* Screen Section */}
              <div className="bg-[#E7000B] px-4 md:px-6 flex items-center justify-center">
                <div
                  className="relative w-full"
                  style={{ paddingBottom: "60%" }}
                >
                  <div className="absolute inset-0 bg-[#A8A8A8] border-2 border-[#E7000B] rounded-[10px] shadow-[inset_0px_0px_16px_1px_rgba(0,0,0,0.2),inset_0px_2px_6px_2px_rgba(0,0,0,0.2)] p-4 md:p-6">
                    <canvas
                      ref={cvsRef}
                      className={`w-full h-full bg-[#A8A8A8] ${shaking ? "animate-shake" : ""}`}
                      width={CFG.w}
                      height={CFG.h}
                    />
                  </div>
                </div>
              </div>

              {/* Controls Section */}
              <div className="bg-[#E7000B] rounded-b-[40px] md:rounded-b-[10px] px-4 md:px-4 pt-4 pb-4 md:pb-6">
                <div className="flex items-end justify-between gap-4">
                  {/* Left Knob */}
                  <div className="flex flex-col items-center gap-1 flex-shrink-0">
                    <div className="knob-wrapper">
                      <div
                        ref={LRef}
                        className="knob"
                        style={{ transform: `rotate(${lRot}deg)` }}
                        onMouseDown={(e) =>
                          startDrag(true, e.clientX, e.clientY)
                        }
                        onTouchStart={(e) =>
                          startDrag(
                            true,
                            e.touches[0].clientX,
                            e.touches[0].clientY,
                          )
                        }
                        onMouseMove={(e) =>
                          moveDrag(true, e.clientX, e.clientY)
                        }
                        onTouchMove={(e) =>
                          moveDrag(
                            true,
                            e.touches[0].clientX,
                            e.touches[0].clientY,
                          )
                        }
                        onMouseUp={() => endDrag(true)}
                        onTouchEnd={() => endDrag(true)}
                      />
                    </div>
                  </div>

                  {/* Center Buttons */}
                  <div className="flex flex-col md:flex-row gap-2 md:gap-8 flex-1 items-center justify-center">
                    <button
                      className="btn-reset"
                      onClick={reset}
                      disabled={busy}
                    >
                      RESET
                    </button>
                    <button
                      className="btn-submit"
                      onClick={submit}
                      disabled={busy}
                    >
                      {busy ? "..." : "SUBMIT"}
                    </button>
                    {mobile && !shakeOK && (
                      <button
                        className="btn-submit text-xs"
                        onClick={enableShake}
                      >
                        SHAKE
                      </button>
                    )}
                  </div>

                  {/* Right Knob */}
                  <div className="flex flex-col items-center gap-1 flex-shrink-0">
                    <div className="knob-wrapper">
                      <div
                        ref={RRef}
                        className="knob"
                        style={{ transform: `rotate(${rRot}deg)` }}
                        onMouseDown={(e) =>
                          startDrag(false, e.clientX, e.clientY)
                        }
                        onTouchStart={(e) =>
                          startDrag(
                            false,
                            e.touches[0].clientX,
                            e.touches[0].clientY,
                          )
                        }
                        onMouseMove={(e) =>
                          moveDrag(false, e.clientX, e.clientY)
                        }
                        onTouchMove={(e) =>
                          moveDrag(
                            false,
                            e.touches[0].clientX,
                            e.touches[0].clientY,
                          )
                        }
                        onMouseUp={() => endDrag(false)}
                        onTouchEnd={() => endDrag(false)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Styles */}
      <style jsx>{`
        .etch-frame {
          box-shadow:
            0px 4px 16px 0px rgba(17, 17, 26, 0.1),
            0px 8px 24px 0px rgba(17, 17, 26, 0.1),
            0px 16px 56px 0px rgba(17, 17, 26, 0.1);
        }

        .knob-wrapper {
          padding: 18px;
          background: #ebdbdb;
          border-radius: 50%;
          box-shadow:
            0px 0.79px 1.58px 0px rgba(60, 64, 67, 0.3),
            0px 1.58px 4.75px 1.58px rgba(60, 64, 67, 0.15);
        }

        .knob {
          width: 84px;
          height: 84px;
          border-radius: 50%;
          background: #fff;
          border: 3px solid #e0e0e0;
          cursor: pointer;
          touch-action: none;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          box-shadow: inset -2px -2px 4px rgba(0, 0, 0, 0.1);
        }

        @media (min-width: 768px) {
          .knob {
            width: 72px;
            height: 72px;
          }
        }

        .knob::after {
          content: "";
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #888;
          position: absolute;
          top: 15px;
          left: 50%;
          transform: translateX(-50%);
        }

        .btn-reset,
        .btn-submit {
          padding: 2px;
          border-radius: 8px;
          background: #ebdbdb;
          box-shadow:
            0px 0.79px 1.58px 0px rgba(60, 64, 67, 0.3),
            0px 1.58px 4.75px 1.58px rgba(60, 64, 67, 0.15);
          border: none;
          cursor: pointer;
          font-family:
            -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-weight: 700;
          font-size: 20px;
          line-height: 1.2;
          letter-spacing: 0.02em;
          text-transform: uppercase;
          min-width: 100px;
          transition: all 0.2s;
        }

        .btn-reset {
          width: 100%;
        }

        @media (min-width: 768px) {
          .btn-reset {
            width: auto;
          }
        }

        .btn-reset > span,
        .btn-submit > span {
          display: block;
          padding: 12px 16px;
          border-radius: 6px;
        }

        .btn-reset {
          background: #ebdbdb;
        }

        .btn-reset::before {
          content: "";
          display: block;
          padding: 12px 16px;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.5);
          color: #ccc0c0;
        }

        .btn-reset::before {
          content: attr(data-text);
        }

        .btn-submit {
          background: #ebdbdb;
        }

        .btn-submit::before {
          content: "";
          display: block;
          padding: 16px;
          border-radius: 6px;
          background: #ffffff;
          color: #ce000a;
        }

        .btn-submit::before {
          content: attr(data-text);
        }

        .btn-reset,
        .btn-submit {
          position: relative;
          overflow: hidden;
          color: transparent;
        }

        .btn-reset {
          color: #ccc0c0;
          background: #ebdbdb;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 40px;
        }

        .btn-reset > * {
          display: none;
        }

        .btn-reset::after {
          content: "RESET";
          position: absolute;
          inset: 2px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.5);
          border-radius: 6px;
          color: #ccc0c0;
        }

        .btn-submit {
          color: #ce000a;
          background: #ebdbdb;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 40px;
        }

        .btn-submit > * {
          display: none;
        }

        .btn-submit::after {
          content: "SUBMIT";
          position: absolute;
          inset: 2px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          border-radius: 6px;
          color: #ce000a;
        }

        .btn-submit:disabled::after {
          content: attr(data-busy-text);
        }

        .btn-reset:hover:not(:disabled),
        .btn-submit:hover:not(:disabled) {
          transform: translateY(-1px);
        }

        .btn-reset:disabled,
        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          10%,
          30%,
          50%,
          70%,
          90% {
            transform: translateX(-10px);
          }
          20%,
          40%,
          60%,
          80% {
            transform: translateX(10px);
          }
        }

        .animate-shake {
          animation: shake 0.5s;
        }
      `}</style>
    </div>
  );
}
