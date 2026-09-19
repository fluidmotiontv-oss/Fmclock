import React, { useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  ArrowRightLeft,
  Sparkles,
  Sun,
  Moon,
  Info,
  CheckCircle2,
  Box,
  Compass,
  Layers,
  Eye,
} from 'lucide-react';
import { Dragon9Time, DeploymentNode } from '../types';
import { convertGregorianToDragon9, generateDragon9Timestamp, BASE_LOCATION } from '../lib/dragon9Engine';
import { Dragon9WebGLClock } from './Dragon9WebGLClock';
import { Dragon9Clock3D } from './Dragon9Clock3D';

interface Dragon9ClockDisplayProps {
  d9Time: Dragon9Time;
  selectedNode: DeploymentNode;
  onSelectNode: (node: DeploymentNode) => void;
}

export const Dragon9ClockDisplay: React.FC<Dragon9ClockDisplayProps> = ({
  d9Time,
  selectedNode,
  onSelectNode,
}) => {
  // View Mode: '3d' (WebGL Astrolabe) | '2d' (Precision Radial Dial) | 'split' (Dual Matrix)
  const [viewMode, setViewMode] = useState<'3d' | '2d' | 'split'>('3d');

  // Gregorian to D9 conversion state
  const [convHour, setConvHour] = useState<number>(14);
  const [convMin, setConvMin] = useState<number>(30);
  const [isAudioChimeActive, setIsAudioChimeActive] = useState<boolean>(false);

  const convertedResult = convertGregorianToDragon9(convHour, convMin);

  // Play synthesized harmonic chime
  const playHarmonicChime = (freq: number = 528) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      // Harmonic overtone
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.8);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 1.8);

      setIsAudioChimeActive(true);
      setTimeout(() => setIsAudioChimeActive(false), 1800);
    } catch (e) {
      console.log('AudioContext not allowed without gesture', e);
    }
  };

  // Dial calculations for 26 hours + 2 intermission sectors
  // 1440 total minutes = 360 degrees.
  // 1 minute = 360 / 1440 = 0.25 degrees.
  const currentAngleDeg = (d9Time.totalMinutes / 1440) * 360;
  
  // Midday Intermission: Minute 702 to 720 (18 minutes) -> Angle: 702*0.25 = 175.5 deg to 180 deg
  // Midnight Intermission: Minute 1422 to 1440 (18 minutes) -> Angle: 1422*0.25 = 355.5 deg to 360 deg

  return (
    <div className="space-y-6">
      {/* Top Protocol Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-neutral-900 to-amber-500/5 border border-amber-500/30 rounded-2xl p-4 sm:p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-xs font-mono tracking-wider text-amber-400 font-bold uppercase">
                Dragon 9 Temporal Protocol // Live Node Standard
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-mono font-bold">
                WebGL 3D ENGINE ACTIVE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Syne'] tracking-tight">
              The 54-Minute Hour & 26.66-Hour Day
            </h1>
            <p className="text-sm text-neutral-400 mt-1 max-w-2xl">
              Reallocating the 1,440 daily solar minutes into twenty-six 54-minute focal cycles with 
              symmetric 18-minute Midday and Midnight restorative intermissions. Anchored to Port Waikato, NZ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 3D vs 2D vs Split View Switcher */}
            <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-xl p-1 font-mono text-xs shadow-inner">
              <button
                id="btn-viewmode-3d"
                onClick={() => setViewMode('3d')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-bold transition-all ${
                  viewMode === '3d'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D WebGL</span>
              </button>
              <button
                id="btn-viewmode-2d"
                onClick={() => setViewMode('2d')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-bold transition-all ${
                  viewMode === '2d'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>2D Dial</span>
              </button>
              <button
                id="btn-viewmode-split"
                onClick={() => setViewMode('split')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-bold transition-all ${
                  viewMode === 'split'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Dual View</span>
              </button>
            </div>

            <button
              onClick={() => playHarmonicChime(d9Time.isIntermission ? 432 : 528)}
              className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
              title="Test 54-minute harmonic resonance chime"
            >
              <Volume2 className={`w-4 h-4 ${isAudioChimeActive ? 'text-amber-400 animate-bounce' : 'text-neutral-400'}`} />
              <span>{isAudioChimeActive ? 'Sounding 528Hz...' : 'Harmonic Chime'}</span>
            </button>

            <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs">
              <span className="text-neutral-400">Node: </span>
              <span className="font-bold">{selectedNode.name}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3D WebGL Primary Astrolabe Display */}
      {(viewMode === '3d' || viewMode === 'split') && (
        <div className="space-y-3">
          <Dragon9WebGLClock
            d9Time={d9Time}
            selectedNode={selectedNode}
            onSelectNode={onSelectNode}
          />
        </div>
      )}

      {/* Main Clock Grid (2D Radial Dial & Telemetry Readouts) */}
      {(viewMode === '2d' || viewMode === 'split') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: The Radial 26.66-Hour Dial (5 cols) */}
          <div className="lg:col-span-5 bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 flex flex-col items-center justify-center relative">
            <div className="w-full flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-neutral-400 flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                1,440 Solar Min Dial
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-neutral-800 text-amber-300 border border-neutral-700">
                360° Cyclic Wheel
              </span>
            </div>

            {/* SVG Radial Clock */}
            <div className="relative w-64 h-64 sm:w-76 sm:h-76 flex items-center justify-center my-2">
              <svg viewBox="0 0 300 300" className="w-full h-full transform -rotate-90">
                {/* Outer dial ring */}
                <circle
                  cx="150"
                  cy="150"
                  r="130"
                  className="stroke-neutral-800"
                  strokeWidth="6"
                  fill="none"
                />

                {/* Solar Day Progress Arc */}
                <circle
                  cx="150"
                  cy="150"
                  r="130"
                  stroke="url(#dialGradient)"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray="816.8"
                  strokeDashoffset={816.8 - (816.8 * (d9Time.totalMinutes / 1440))}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-linear"
                />

                {/* Midday Zenith Intermission Sector Arc (min 702..720 = 175.5 deg to 180 deg) */}
                {/* StrokeDasharray for 18 min = (18 / 1440) * 816.8 = 10.21 */}
                <circle
                  cx="150"
                  cy="150"
                  r="130"
                  className="stroke-amber-400"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray="10.21 806.6"
                  strokeDashoffset={-((702 / 1440) * 816.8)}
                />

                {/* Midnight Zero-Point Intermission Sector Arc (min 1422..1440 = 355.5 deg to 360 deg) */}
                <circle
                  cx="150"
                  cy="150"
                  r="130"
                  className="stroke-indigo-400"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray="10.21 806.6"
                  strokeDashoffset={-((1422 / 1440) * 816.8)}
                />

              {/* Hour Tick Markers (26 hours) */}
              {Array.from({ length: 26 }).map((_, i) => {
                const hourNum = i + 1;
                // Minute mark of hour start
                const startMin = hourNum <= 13 ? (hourNum - 1) * 54 : 720 + (hourNum - 14) * 54;
                const angle = (startMin / 1440) * 360;
                const rad = (angle * Math.PI) / 180;
                const x1 = 150 + 118 * Math.cos(rad);
                const y1 = 150 + 118 * Math.sin(rad);
                const x2 = 150 + 128 * Math.cos(rad);
                const y2 = 150 + 128 * Math.sin(rad);

                const isMidZenith = hourNum === 14;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isMidZenith ? '#f59e0b' : '#525252'}
                    strokeWidth={isMidZenith ? 3 : 1.5}
                  />
                );
              })}

              {/* Hand Indicator */}
              <line
                x1="150"
                y1="150"
                x2={150 + 105 * Math.cos((currentAngleDeg * Math.PI) / 180)}
                y2={150 + 105 * Math.sin((currentAngleDeg * Math.PI) / 180)}
                stroke="#fbbf24"
                strokeWidth="3"
                strokeLinecap="round"
                className="transition-all duration-700 ease-out shadow-lg"
              />

              {/* Center Hub */}
              <circle cx="150" cy="150" r="10" className="fill-neutral-900 stroke-amber-400" strokeWidth="3" />
              <circle cx="150" cy="150" r="4" className="fill-amber-400" />

              {/* Defs for gradients */}
              <defs>
                <linearGradient id="dialGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#d97706" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
            </svg>

            {/* In-Dial Floating Text (Center Status) */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
                {d9Time.isIntermission ? 'INTERMISSION' : 'DRAGON 9 CYCLE'}
              </span>
              <span className="text-xl sm:text-2xl font-black font-mono text-white tracking-tight">
                {d9Time.isIntermission ? (d9Time.intermissionType === 'midday' ? 'ZENITH 18m' : 'RESET 18m') : `H${String(d9Time.hour).padStart(2, '0')}`}
              </span>
              <span className="text-[11px] font-mono text-amber-400 font-semibold">
                {d9Time.isIntermission ? `${d9Time.minute}m elapsed` : `${String(d9Time.minute).padStart(2, '0')}:${String(d9Time.second).padStart(2, '0')}`}
              </span>
            </div>
          </div>

          {/* Dial Legend */}
          <div className="w-full grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-neutral-800 text-[11px] font-mono">
            <div className="flex items-center gap-2 text-neutral-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span>Midday Zenith: 18m</span>
            </div>
            <div className="flex items-center gap-2 text-neutral-400">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400"></span>
              <span>Midnight Reset: 18m</span>
            </div>
            <div className="flex items-center gap-2 text-neutral-400">
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-600"></span>
              <span>26 Hours × 54 Min</span>
            </div>
            <div className="flex items-center gap-2 text-neutral-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <span>1,440 Solar Total</span>
            </div>
          </div>
        </div>

        {/* Right: Digital Readout, Intermission State, & Node Details (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Main Digital Readout Card */}
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
                Observer Timeframe: {selectedNode.name} ({selectedNode.code})
              </span>
              <span className="text-xs font-mono text-neutral-400">
                Phase Angle: {selectedNode.phaseAngleDeg.toFixed(1)}°
              </span>
            </div>

            {/* Primary Time Display */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
              <div>
                <span className="text-3xl sm:text-5xl font-black font-mono tracking-tight text-white">
                  {d9Time.displayString}
                </span>
                <p className="text-xs font-mono text-neutral-400 mt-1">
                  Day Elapsed: {d9Time.dayProgressPercent.toFixed(1)}% ({d9Time.totalMinutes}/1440 min)
                </p>
              </div>

              <div className="text-right font-mono text-xs text-neutral-400 space-y-1">
                <div>Port Waikato Ref: <span className="text-neutral-200 font-bold">{d9Time.nzGregorianString}</span></div>
                <div>UTC Standard: <span className="text-neutral-200 font-bold">{d9Time.utcGregorianString}</span></div>
              </div>
            </div>

            {/* Intermission Banner */}
            {d9Time.isIntermission ? (
              <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-300 animate-pulse">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <span className="font-bold font-mono text-sm">
                    {d9Time.intermissionType === 'midday' ? 'MIDDAY ZENITH INTERMISSION ACTIVE' : 'MIDNIGHT HARMONIC RESET ACTIVE'}
                  </span>
                </div>
                <p className="text-xs text-amber-200/80 mt-1">
                  18-Minute Universal Biological Rest Period. All corporate urgency and friction suspended across all 36 nodes.
                </p>
                <div className="w-full bg-neutral-800 rounded-full h-2 mt-2 overflow-hidden">
                  <div
                    className="bg-amber-400 h-2 transition-all duration-500"
                    style={{ width: `${d9Time.intermissionProgress}%` }}
                  ></div>
                </div>
              </div>
            ) : (
              <div className="mt-4 p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80 flex items-center justify-between text-xs font-mono text-neutral-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Cycle State: 54-Minute Work Cadence (Hour {d9Time.hour} of 26)</span>
                </div>
                <span className="text-neutral-300">
                  {54 - d9Time.minute}m to next hour boundary
                </span>
              </div>
            )}

            {/* Generated Timestamp Hash */}
            <div className="mt-4 pt-3 border-t border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono text-neutral-400 gap-2">
              <span className="text-neutral-500">Node Timestamp Code:</span>
              <span className="px-2.5 py-1 rounded bg-neutral-800 text-amber-300 font-bold border border-neutral-700/60 select-all">
                {generateDragon9Timestamp(selectedNode.code)}
              </span>
            </div>
          </div>

          {/* Interactive Gregorian to Dragon 9 Converter */}
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <ArrowRightLeft className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Cross-Temporal Translator: Gregorian 24h ⇄ Dragon 9
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-5 flex items-center gap-2">
                <div className="flex-1">
                  <label className="text-[10px] font-mono text-neutral-400 block mb-1">Standard Hour (0..23)</label>
                  <input
                    type="number"
                    min="0"
                    max="23"
                    value={convHour}
                    onChange={(e) => setConvHour(Math.min(23, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
                <span className="text-neutral-500 font-mono text-lg mt-4">:</span>
                <div className="flex-1">
                  <label className="text-[10px] font-mono text-neutral-400 block mb-1">Minute (0..59)</label>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={convMin}
                    onChange={(e) => setConvMin(Math.min(59, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="sm:col-span-7 bg-neutral-950 p-3 rounded-xl border border-neutral-800">
                <div className="text-[10px] font-mono text-neutral-500 uppercase">Dragon 9 Output</div>
                <div className="text-base font-bold font-mono text-amber-400">
                  {convertedResult.isIntermission
                    ? convertedResult.phase
                    : `H${String(convertedResult.d9Hour).padStart(2, '0')}:${String(convertedResult.d9Minute).padStart(2, '0')} (54m Hour)`}
                </div>
                <div className="text-xs text-neutral-400 mt-0.5">
                  {convertedResult.phase}
                </div>
              </div>
            </div>
          </div>

          {/* Mathematical Proof Card */}
          <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-xl p-4 text-xs font-mono text-neutral-400 space-y-1.5">
            <div className="flex items-center gap-2 text-neutral-300 font-bold mb-1">
              <Info className="w-3.5 h-3.5 text-amber-400" />
              <span>The Invariant Equation of Dragon 9:</span>
            </div>
            <div className="text-amber-300 font-bold">
              1,440 Solar Minutes = [ 26 Hours × 54 Min ] + [ 2 Intermissions × 18 Min ] = 1,404 + 36 = 1,440 min
            </div>
            <div className="text-neutral-500">
              Decimal ratio: 1,440 / 54 = 26.6666... hours. Midday intermission occurs at solar noon (Min 702..719); Midnight reset at Min 1422..1439.
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
};
