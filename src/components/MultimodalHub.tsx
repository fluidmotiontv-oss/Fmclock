import React, { useState, useRef, useEffect } from 'react';
import { Camera, BookOpen, ShieldCheck, Heart, Sparkles, AlertTriangle, Play, Pause, ChevronLeft, ChevronRight, Eye, Volume2 } from 'lucide-react';
import { INITIAL_WEB_BOOK_CHAPTERS } from '../lib/storage';
import { VideoCoachTelemetry } from '../types';

export const MultimodalHub: React.FC = () => {
  const [activeMultimodalView, setActiveMultimodalView] = useState<'video' | 'book'>('video');

  // Video Coaching & Safety Guardian State
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [telemetry, setTelemetry] = useState<VideoCoachTelemetry>({
    fluidScore: 94,
    cadenceStatus: 'FLUID',
    breathCycleSec: 5.4,
    postureScore: 91,
    currentCadenceMinute: 38, // 38 of 54 min
    alertMessage: 'Optimal spinal alignment. 16 minutes remaining until 54-minute block completes.',
  });

  // 3D Web Book State
  const [currentChapterIdx, setCurrentChapterIdx] = useState<number>(0);
  const [bookPerspectiveDeg, setBookPerspectiveDeg] = useState<number>(-4);
  const [isNarrating, setIsNarrating] = useState<boolean>(false);

  const currentChapter = INITIAL_WEB_BOOK_CHAPTERS[currentChapterIdx] || INITIAL_WEB_BOOK_CHAPTERS[0];

  // Start / Stop Camera feed
  const toggleCamera = async () => {
    if (isCameraActive) {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }
      setIsCameraActive(false);
    } else {
      try {
        setCameraError(null);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 360 },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setIsCameraActive(true);
      } catch (err: any) {
        console.warn('Camera access error', err);
        setCameraError('Camera feed simulated due to environment container permissions.');
        setIsCameraActive(true); // fall back to simulated stream
      }
    }
  };

  // Breath cycle simulation
  const [breathPhase, setBreathPhase] = useState<'Inhale (5.4s)' | 'Hold (2.7s)' | 'Exhale (5.4s)'>('Inhale (5.4s)');
  useEffect(() => {
    const timer = setInterval(() => {
      setBreathPhase((prev) => {
        if (prev === 'Inhale (5.4s)') return 'Hold (2.7s)';
        if (prev === 'Hold (2.7s)') return 'Exhale (5.4s)';
        return 'Inhale (5.4s)';
      });
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Text-to-Speech Narration for Web Book
  const toggleNarration = () => {
    if (isNarrating) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      setIsNarrating(false);
    } else {
      if ('speechSynthesis' in window) {
        const text = `${currentChapter.title}. ${currentChapter.subtitle}. ${currentChapter.content.join(' ')}`;
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.95;
        utter.onend = () => setIsNarrating(false);
        utter.onerror = () => setIsNarrating(false);
        window.speechSynthesis.speak(utter);
        setIsNarrating(true);
      } else {
        setIsNarrating(true);
        setTimeout(() => setIsNarrating(false), 5000);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Multimodal Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-neutral-900 to-amber-500/5 border border-amber-500/30 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider">
                Multimodal Ingestion Architecture // Real-Time Feeds
              </span>
            </div>
            <h2 className="text-2xl font-black text-white font-['Syne']">
              Video Coaching, Safety Guardian & 3D Web Book
            </h2>
            <p className="text-sm text-neutral-400 mt-1 max-w-3xl">
              Supports real-time biomechanical video coaching feeds, 54-minute cadence safety guardians,
              and 3D dimensional reading architectures for FluidmotionTV manuscripts.
            </p>
          </div>

          {/* Sub-view switcher */}
          <div className="flex items-center gap-2 font-mono text-xs">
            <button
              onClick={() => setActiveMultimodalView('video')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 ${
                activeMultimodalView === 'video'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-neutral-950 text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Video Coaching Feed</span>
            </button>

            <button
              onClick={() => setActiveMultimodalView('book')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 ${
                activeMultimodalView === 'book'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-neutral-950 text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>3D Web Book Architecture</span>
            </button>
          </div>
        </div>
      </div>

      {/* View 1: Video Coaching & Safety Guardian Feed */}
      {activeMultimodalView === 'video' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Video Stream Container (7 cols) */}
          <div className="lg:col-span-7 bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
                <span className="text-xs font-mono text-white font-bold uppercase tracking-wider">
                  Guardian Telemetry Feed // Port Waikato Biomechanical Node
                </span>
              </div>

              <button
                onClick={toggleCamera}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  isCameraActive
                    ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                    : 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{isCameraActive ? 'Disconnect Feed' : 'Connect Camera'}</span>
              </button>
            </div>

            {/* Video Canvas / Screen */}
            <div className="relative w-full aspect-video rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${isCameraActive && !cameraError ? 'block' : 'hidden'}`}
              />

              {/* Simulated Feed Overlay if camera not hardware enabled */}
              {(!isCameraActive || cameraError) && (
                <div className="absolute inset-0 bg-gradient-to-br from-neutral-950 via-neutral-900 to-black flex flex-col items-center justify-center p-6 text-center space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white font-['Syne']">
                      Safety Guardian Standby Stream
                    </h4>
                    <p className="text-xs text-neutral-400 mt-1 max-w-md font-mono">
                      {cameraError || 'Click "Connect Camera" to ingest real-time webcam telemetry for 54-minute posture & fluid breathing tracking.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Live HUD Overlays on top of feed */}
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-neutral-700 font-mono text-[11px] text-emerald-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>HUD: 54m Cadence Tracker</span>
              </div>

              <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-neutral-700 font-mono text-[11px] text-amber-300">
                Fluid Score: {telemetry.fluidScore}/100
              </div>

              <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-xl bg-black/80 backdrop-blur-md border border-neutral-700/80 font-mono text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-400 animate-pulse" />
                  <span className="text-neutral-300">Rhythmic Breath:</span>
                  <span className="text-amber-400 font-bold">{breathPhase}</span>
                </div>
                <span className="text-emerald-400 font-bold">
                  Cadence: Min {telemetry.currentCadenceMinute}/54
                </span>
              </div>
            </div>

            {/* Alert Message */}
            <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-mono text-neutral-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>{telemetry.alertMessage}</span>
            </div>
          </div>

          {/* Right: Telemetry Diagnostic Gauges (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
              <span className="text-xs font-mono text-amber-400 uppercase tracking-wider font-bold">
                Guardian Bio-Cadence Diagnostics
              </span>

              {/* 54-Minute Progress */}
              <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-neutral-400">Current 54m Focal Cycle</span>
                  <span className="text-amber-400 font-bold">{telemetry.currentCadenceMinute} of 54m</span>
                </div>
                <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-amber-500 to-amber-400 h-2 transition-all duration-500"
                    style={{ width: `${(telemetry.currentCadenceMinute / 54) * 100}%` }}
                  ></div>
                </div>
                <span className="text-[10px] font-mono text-neutral-500 block">
                  16 minutes remaining until automatic 18-minute intermission prompt.
                </span>
              </div>

              {/* Fluidity & Posture Score */}
              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px] uppercase">Fluid Movement</span>
                  <div className="text-2xl font-black text-emerald-400 mt-1">94%</div>
                  <span className="text-neutral-400 text-[10px]">Zero micro-tension</span>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px] uppercase">Posture Index</span>
                  <div className="text-2xl font-black text-amber-400 mt-1">91%</div>
                  <span className="text-neutral-400 text-[10px]">Cervical aligned</span>
                </div>
              </div>

              {/* Safety Guardian Protocol Checklist */}
              <div className="space-y-2 text-xs font-mono">
                <span className="text-neutral-400 uppercase text-[10px] block font-bold">
                  Active Guardian Protocols:
                </span>
                <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800/80 flex items-center justify-between text-neutral-300">
                  <span>54-Min Eye Strain Prevention</span>
                  <span className="text-emerald-400 font-bold">ENABLED</span>
                </div>
                <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800/80 flex items-center justify-between text-neutral-300">
                  <span>Zenith Midday Intermission Pacer</span>
                  <span className="text-emerald-400 font-bold">ARMED</span>
                </div>
                <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800/80 flex items-center justify-between text-neutral-300">
                  <span>Port Waikato Tidal Resonance</span>
                  <span className="text-indigo-400 font-bold">LOCKED</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View 2: 3D Web Book Architecture */}
      {activeMultimodalView === 'book' && (
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
            <div>
              <span className="text-xs font-mono text-amber-400 uppercase tracking-wider font-bold">
                3D Dimensional Web Book Architecture
              </span>
              <h3 className="text-2xl font-black text-white font-['Syne'] mt-1">
                The Fluid Architecture of Time: Manuscript Edition
              </h3>
              <p className="text-xs font-mono text-neutral-400 mt-0.5">
                Chapter {currentChapterIdx + 1} of {INITIAL_WEB_BOOK_CHAPTERS.length} • {currentChapter.d9Cycle}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={toggleNarration}
                className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-mono flex items-center gap-2 border border-neutral-700 transition-all"
              >
                <Volume2 className={`w-4 h-4 ${isNarrating ? 'text-amber-400 animate-pulse' : 'text-neutral-400'}`} />
                <span>{isNarrating ? 'Pause Audio' : 'Audio Narration'}</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  disabled={currentChapterIdx === 0}
                  onClick={() => setCurrentChapterIdx((prev) => Math.max(0, prev - 1))}
                  className="p-2 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300 hover:text-white disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentChapterIdx === INITIAL_WEB_BOOK_CHAPTERS.length - 1}
                  onClick={() => setCurrentChapterIdx((prev) => Math.min(INITIAL_WEB_BOOK_CHAPTERS.length - 1, prev + 1))}
                  className="p-2 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300 hover:text-white disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 3D Perspective Book Frame */}
          <div
            className="p-6 sm:p-10 rounded-2xl bg-gradient-to-br from-neutral-950 via-neutral-900 to-black border border-amber-500/30 shadow-2xl relative transition-all duration-700"
            style={{
              transform: `perspective(1000px) rotateY(${bookPerspectiveDeg}deg)`,
            }}
          >
            {/* Book Spine Accent */}
            <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-gradient-to-b from-amber-600 via-amber-500 to-amber-700 rounded-l-2xl"></div>

            <div className="max-w-3xl mx-auto space-y-6">
              <div className="border-b border-neutral-800 pb-4">
                <span className="text-xs font-mono text-amber-400 font-bold uppercase">
                  {currentChapter.subtitle}
                </span>
                <h2 className="text-3xl font-extrabold text-white font-['Syne'] tracking-tight mt-1">
                  {currentChapter.title}
                </h2>
              </div>

              {/* Manuscript Content */}
              <div className="space-y-4 text-neutral-200 text-base leading-relaxed font-serif">
                {currentChapter.content.map((paragraph, pIdx) => (
                  <p key={pIdx} className="first-letter:text-3xl first-letter:font-bold first-letter:text-amber-400">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Architectural Annotations */}
              <div className="pt-6 border-t border-neutral-800/80 space-y-2">
                <span className="text-[11px] font-mono text-neutral-500 uppercase block font-bold">
                  Mathematical & Topological Annotations:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {currentChapter.annotations.map((ann, aIdx) => (
                    <div
                      key={aIdx}
                      className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs font-mono text-amber-300/90"
                    >
                      • {ann}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3D Angle Slider */}
          <div className="flex items-center justify-between text-xs font-mono text-neutral-500 pt-2">
            <span>3D Tilt Perspective: {bookPerspectiveDeg}°</span>
            <input
              type="range"
              min="-15"
              max="15"
              value={bookPerspectiveDeg}
              onChange={(e) => setBookPerspectiveDeg(parseInt(e.target.value))}
              className="w-48 accent-amber-500 cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};
