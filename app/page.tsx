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
  knobK: 1.0, // drag sensitivity (≥1 faster, <1 slower)
  rotK: 2, // knob-rotation visual multiplier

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
  const LRef   = useRef<HTMLDivElement>(null);
  const RRef   = useRef<HTMLDivElement>(null);

  const [pos, setPos] = useState(INIT);
  const [lRot, setLR] = useState(0);
  const [rRot, setRR] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [shakeOK, setShakeOK] = useState(false);
  const [shaking, setShaking] = useState(false);

  const [busy, setBusy] = useState(false);
  const [date, setDate] = useState('');
  const [confidence, setConfidence] = useState('');
  const [interpretation, setInterpretation] = useState('');
  const [err, setErr] = useState('');

  const last = useRef(INIT);
  const keys = useRef<Set<string>>(new Set());
  const Ldrag = useRef(false);
  const Rdrag = useRef(false);
  const Ly0 = useRef(0);
  const Ry0 = useRef(0);

  /* —————— device check —————— */
  useEffect(() => {
    const chk = () =>
      setMobile(/Android|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(navigator.userAgent)
                || window.innerWidth < 768);
    chk();
    window.addEventListener('resize', chk);
    return () => window.removeEventListener('resize', chk);
  }, []);

  /* —————— init canvas —————— */
  useEffect(() => {
    const cvs = cvsRef.current; if (!cvs) return;
    const ctx = cvs.getContext('2d')!;
    cvs.width  = CFG.w;
    cvs.height = CFG.h;
    ctx.fillStyle = CFG.bg; ctx.fillRect(0,0,CFG.w,CFG.h);
    ctx.fillStyle = CFG.ink; ctx.beginPath();
    ctx.arc(INIT.x, INIT.y, 1, 0, Math.PI*2); ctx.fill();
  }, []);

  /* —————— draw —————— */
  useEffect(() => {
    const cvs = cvsRef.current; if (!cvs) return;
    const ctx = cvs.getContext('2d')!;
    ctx.strokeStyle = CFG.ink; ctx.lineWidth = CFG.lw;
    ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.beginPath(); ctx.moveTo(last.current.x,last.current.y);
    ctx.lineTo(pos.x,pos.y); ctx.stroke();
    last.current = pos;
  }, [pos]);

  /* —————— keyboard —————— */
  useEffect(() => {
    if (mobile) return;
    const down = (e:KeyboardEvent)=>{const k=e.key.toLowerCase();
      if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.current.add(k);} };
    const up   = (e:KeyboardEvent)=>{keys.current.delete(e.key.toLowerCase());};
    let raf=0;
    const tick=()=>{
      if(keys.current.size){
        let dx=0,dy=0,v=CFG.kSpeed;
        if(keys.current.has('w')||keys.current.has('arrowup'))    dy-=v;
        if(keys.current.has('s')||keys.current.has('arrowdown'))  dy+=v;
        if(keys.current.has('a')||keys.current.has('arrowleft'))  dx-=v;
        if(keys.current.has('d')||keys.current.has('arrowright')) dx+=v;
        setPos(p=>({
          x:Math.max(1,Math.min(CFG.w-1,p.x+dx)),
          y:Math.max(1,Math.min(CFG.h-1,p.y+dy))
        }));
        if(dy) setLR(r=>r+dy*CFG.rotK);
        if(dx) setRR(r=>r+dx*CFG.rotK);
      }
      raf=requestAnimationFrame(tick);
    };
    window.addEventListener('keydown',down);window.addEventListener('keyup',up);
    raf=requestAnimationFrame(tick);
    return()=>{window.removeEventListener('keydown',down);
      window.removeEventListener('keyup',up);cancelAnimationFrame(raf);}
  },[mobile]);

  /* —————— drag helpers —————— */
  const startDrag=(left:boolean,y:number)=>{(left?Ldrag:Rdrag).current=true;(left?Ly0:Ry0).current=y;};
  const moveDrag=(left:boolean,y:number)=>{
    const active=(left?Ldrag:Rdrag).current; if(!active) return;
    const dy=((left?Ly0:Ry0).current - y)*CFG.knobK;
    (left?Ly0:Ry0).current = y;
    left?setLR(r=>r+dy*CFG.rotK):setRR(r=>r+dy*CFG.rotK);
    setPos(p=>left?{...p,y:Math.max(1,Math.min(CFG.h-1,p.y+dy))}
                    :{...p,x:Math.max(1,Math.min(CFG.w-1,p.x+dy))});
  };
  const endDrag=(left:boolean)=>{(left?Ldrag:Rdrag).current=false;};

  /* —————— shake —————— */
  useEffect(()=>{if(!mobile||!shakeOK||!window.DeviceMotionEvent) return;
    let lx=0,ly=0,lz=0,lt=Date.now();
    const mot=(e:DeviceMotionEvent)=>{
      const a=e.accelerationIncludingGravity; if(!a) return;
      const t=Date.now(); if(t-lt<CFG.shakeStep) return;
      const ax = a.x ?? 0, ay = a.y ?? 0, az = a.z ?? 0;
      const s=Math.abs(ax-lx)+Math.abs(ay-ly)+Math.abs(az-lz);
      if(s>CFG.shakeThr){reset();setShaking(true);setTimeout(()=>setShaking(false),CFG.shakeAnim);}
      lx=ax;ly=ay;lz=az;lt=t;};
    window.addEventListener('devicemotion',mot);
    return()=>window.removeEventListener('devicemotion',mot);
  },[mobile,shakeOK]);

  /* —————— reset —————— */
  const reset=()=>{
    const cvs=cvsRef.current;if(!cvs)return;
    const ctx=cvs.getContext('2d')!;
    ctx.fillStyle=CFG.bg;ctx.fillRect(0,0,CFG.w,CFG.h);
    ctx.fillStyle=CFG.ink;ctx.beginPath();ctx.arc(INIT.x,INIT.y,1,0,Math.PI*2);ctx.fill();
    setPos(INIT);last.current=INIT;
    setDate('');setConfidence('');setInterpretation('');setErr('');
  };

  /* —————— enable shake —————— */
  const enableShake=async()=>{
    if(typeof DeviceMotionEvent!=='undefined'&&
        typeof (DeviceMotionEvent as any).requestPermission==='function'){
      try{const res=await (DeviceMotionEvent as any).requestPermission();
          if(res==='granted')setShakeOK(true);}catch{}
    }else setShakeOK(true);
  };

  /* —————— submit —————— */
  const submit=async()=>{
    const cvs=cvsRef.current;if(!cvs)return;
    setBusy(true);setErr('');setDate('');setConfidence('');setInterpretation('');
    try{
      const img=cvs.toDataURL('image/png');
      const r=await fetch('/api/interpret-date',{method:'POST',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({image:img})});
      const j=await r.json();
      if(!r.ok) throw new Error(j.error||'API error');
      setDate(j.date||'');
      setConfidence(j.confidence||'');
      setInterpretation(j.interpretation||'');
      if(!j.date) setErr('Unable to read');
    }catch(e:any){setErr(e.message||'error');}
    finally{setBusy(false);}
  };

  /* —————— render —————— */
  return(
  <div className="min-h-screen flex flex-col items-center pt-4 sm:pt-8 bg-gray-200 pb-12 px-4">
    {/* frame - now responsive with max-width */}
    <div className="rounded-3xl bg-red-600 p-4 sm:p-6 pb-6 sm:pb-8 shadow-xl border-4 sm:border-8 border-red-700 w-full max-w-[95vw] sm:max-w-none"
         style={{maxWidth: `${CFG.w + 62}px`}}>

      <h1 className="text-center text-white text-2xl sm:text-3xl font-[cursive]">Etch A Date</h1>
      <p className="text-center text-white/80 text-xs sm:text-sm -mt-1 mb-3 sm:mb-4">Draw date (any format)</p>

      {/* screen - canvas scales proportionally */}
      <div className="mx-auto bg-gray-800 p-1 rounded">
        <canvas ref={cvsRef}
          className={`bg-gray-400 rounded border-[3px] border-black w-full h-auto ${shaking?'animate-shake':''}`}
          style={{aspectRatio: `${CFG.w}/${CFG.h}`}}
          width={CFG.w}
          height={CFG.h}
        />
      </div>

      {/* knobs + buttons - UPDATED LAYOUT */}
      <div className="mt-4 sm:mt-6 flex items-center justify-between gap-2">
        {/* left knob - BIGGER on mobile */}
        <div className="flex flex-col items-center flex-shrink-0">
          <span className="text-white text-lg sm:text-lg mb-1">↕</span>
          <div ref={LRef} className="knob" style={{transform:`rotate(${lRot}deg)`}}
            onMouseDown={e=>startDrag(true,e.clientY)}
            onTouchStart={e=>startDrag(true,e.touches[0].clientY)}
            onMouseMove={e=>moveDrag(true,e.clientY)}
            onTouchMove={e=>moveDrag(true,e.touches[0].clientY)}
            onMouseUp={()=>endDrag(true)}
            onTouchEnd={()=>endDrag(true)}
          />
        </div>

        {/* center buttons - STACK on mobile, ROW on desktop */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 items-center justify-center flex-1">
          <button className="btn w-full sm:w-auto" onClick={reset} disabled={busy}>
            Erase 🧽
          </button>
          <button className="btn w-full sm:w-auto" onClick={submit} disabled={busy}>
            {busy ? 'Reading...' : 'Date 🖋'}
          </button>
          {mobile && !shakeOK && (
            <button className="btn w-full sm:w-auto" onClick={enableShake}>
              Enable Shake
            </button>
          )}
        </div>

        {/* right knob - BIGGER on mobile */}
        <div className="flex flex-col items-center flex-shrink-0">
          <div ref={RRef} className="knob" style={{transform:`rotate(${rRot}deg)`}}
            onMouseDown={e=>startDrag(false,e.clientY)}
            onTouchStart={e=>startDrag(false,e.touches[0].clientY)}
            onMouseMove={e=>moveDrag(false,e.clientY)}
            onTouchMove={e=>moveDrag(false,e.touches[0].clientY)}
            onMouseUp={()=>endDrag(false)}
            onTouchEnd={()=>endDrag(false)}
          />
          <span className="text-white text-lg sm:text-lg mt-1">↔</span>
        </div>
      </div>

      {/* desktop shake button (if needed) */}
      {!mobile && (
        <div className="hidden">
          {/* No shake on desktop */}
        </div>
      )}
    </div>

    {/* output - also responsive */}
    <div className="mt-6 sm:mt-8 w-full max-w-[95vw] sm:max-w-none px-2 sm:px-0"
         style={{maxWidth: `${CFG.w + 62}px`}}>
      <label className="block text-gray-600 text-sm mb-1">Date</label>
      <input
        className="w-full border border-gray-300 rounded bg-white px-3 py-2 text-center text-sm sm:text-base"
        placeholder="dd / mm / yyyy"
        readOnly
        value={err||date}
      />

      {/* Confidence & Interpretation */}
      {!err && date && (
        <div className="mt-3 space-y-2">
          {confidence && (
            <div className="flex items-center gap-2">
              <span className="text-gray-600 text-xs">Confidence:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                confidence === 'high' ? 'bg-green-100 text-green-700' :
                confidence === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }`}>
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

    {/* styles - UPDATED knob and button sizes */}
    <style jsx>{`
      /* BIGGER knobs on mobile for finger input */
      .knob{
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: #fff;
        border: 4px solid #ddd;
        box-shadow: inset -3px -3px 4px #bbb;
        cursor: pointer;
        touch-action: none;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      @media (min-width: 640px) {
        .knob{
          width: 64px;
          height: 64px;
        }
      }
      .knob::after{
        content: '';
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #555;
      }

      /* BIGGER buttons on mobile */
      .btn{
        background: #f8f8f8;
        border: 1px solid #ccc;
        border-radius: 8px;
        padding: 12px 20px;
        font-weight: 600;
        font-size: 16px;
        transition: background .2s;
        white-space: nowrap;
        min-height: 48px;
      }
      @media (min-width: 640px) {
        .btn{
          padding: 8px 20px;
          font-size: 14px;
          min-height: auto;
        }
      }
      .btn:hover:enabled{background:#eee}
      .btn:disabled{opacity:0.5;cursor:not-allowed;}

      @keyframes shake{
        0%,100%{transform:translateX(0);}
        10%,30%,50%,70%,90%{transform:translateX(-10px);}
        20%,40%,60%,80%{transform:translateX(10px);}
      }
      .animate-shake{animation:shake 0.5s;}
    `}</style>
  </div>);
}
