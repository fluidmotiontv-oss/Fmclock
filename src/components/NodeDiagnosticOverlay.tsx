import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  Radio,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Search,
  Filter,
  ArrowUpDown,
  Zap,
  Maximize2,
  Minimize2,
  X,
  Volume2,
  VolumeX,
  Globe,
  Layers,
  Sparkles,
  Download,
  Info,
} from 'lucide-react';
import { DeploymentNode } from '../types';
import { DEPLOYMENT_NODES, calculateDragon9Time, BASE_LOCATION } from '../lib/dragon9Engine';

interface NodeDiagnosticOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  selectedNode: DeploymentNode;
  onSelectNode: (node: DeploymentNode) => void;
}

interface NodeLiveTelemetry {
  id: number;
  code: string;
  name: string;
  country: string;
  region: string;
  baseOffsetHours: number;
  nzOffsetDelta: number;
  isZenithMaster?: boolean;
  baseLatencyMs: number;
  currentLatencyMs: number;
  jitterMs: number;
  clockDriftUs: number; // microseconds drift from Port Waikato
  packetLossPercent: number;
  phaseAngleDeg: number;
  syncState: 'LOCKED' | 'ALIGNED' | 'CALIBRATING';
  lastPingTimestamp: string;
  latencyHistory: number[];
}

export const NodeDiagnosticOverlay: React.FC<NodeDiagnosticOverlayProps> = ({
  isOpen,
  onClose,
  selectedNode,
  onSelectNode,
}) => {
  // Sound toggle
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [isPingingAll, setIsPingingAll] = useState<boolean>(false);
  const [lastSweepTime, setLastSweepTime] = useState<string>(new Date().toLocaleTimeString());
  const [filterRegion, setFilterRegion] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [latencySort, setLatencySort] = useState<'default' | 'fastest' | 'slowest' | 'drift'>('default');
  const [selectedInspectorNodeId, setSelectedInspectorNodeId] = useState<number>(selectedNode.id);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [liveClockTick, setLiveClockTick] = useState<Date>(new Date());

  // Initialize live telemetry data for all 36 nodes
  const [telemetryMap, setTelemetryMap] = useState<Record<number, NodeLiveTelemetry>>(() => {
    const initial: Record<number, NodeLiveTelemetry> = {};
    DEPLOYMENT_NODES.forEach((node) => {
      const baseLat = node.latencyMs;
      const initialHistory = Array.from({ length: 12 }, () =>
        Math.max(1, baseLat + (Math.random() * 4 - 2))
      );
      initial[node.id] = {
        id: node.id,
        code: node.code,
        name: node.name,
        country: node.country,
        region: node.region,
        baseOffsetHours: node.baseOffsetHours,
        nzOffsetDelta: node.nzOffsetDelta,
        isZenithMaster: node.isZenithMaster,
        baseLatencyMs: baseLat,
        currentLatencyMs: node.isZenithMaster ? 2.1 : baseLat,
        jitterMs: node.isZenithMaster ? 0.08 : parseFloat((Math.random() * 1.2 + 0.3).toFixed(2)),
        clockDriftUs: node.isZenithMaster ? 0.0 : parseFloat(((Math.random() - 0.5) * 0.08).toFixed(4)),
        packetLossPercent: 0.0,
        phaseAngleDeg: node.phaseAngleDeg,
        syncState: 'LOCKED',
        lastPingTimestamp: new Date().toLocaleTimeString(),
        latencyHistory: initialHistory,
      };
    });
    return initial;
  });

  // Audio synthesize chime
  const playDiagnosticChime = (frequency: number = 528, duration: number = 0.25) => {
    if (!audioEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Audio context restricted until user gesture
    }
  };

  // Real-time pulse interval for jitter & micro-variations
  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      setLiveClockTick(new Date());

      setTelemetryMap((prev) => {
        const next = { ...prev };
        DEPLOYMENT_NODES.forEach((node) => {
          const current = prev[node.id];
          if (!current) return;

          // Micro jitter simulation
          const isMaster = !!node.isZenithMaster;
          const jitterDelta = isMaster ? (Math.random() * 0.4 - 0.2) : (Math.random() * 3.5 - 1.75);
          const newLatency = isMaster
            ? Math.max(1.2, Math.min(4.0, 2.5 + jitterDelta))
            : Math.max(12, current.baseLatencyMs + jitterDelta);

          const newJitter = parseFloat((Math.abs(jitterDelta) + (isMaster ? 0.05 : 0.4)).toFixed(2));
          const newDrift = isMaster ? 0.0 : parseFloat(((Math.random() - 0.5) * 0.06).toFixed(4));
          const newHistory = [...current.latencyHistory.slice(1), parseFloat(newLatency.toFixed(1))];

          next[node.id] = {
            ...current,
            currentLatencyMs: parseFloat(newLatency.toFixed(1)),
            jitterMs: newJitter,
            clockDriftUs: newDrift,
            lastPingTimestamp: new Date().toLocaleTimeString(),
            latencyHistory: newHistory,
          };
        });
        return next;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isOpen]);

  // Full 36-Node Sync Broadcast Sweep
  const handleBroadcastSyncPulse = () => {
    setIsPingingAll(true);
    playDiagnosticChime(660, 0.4);

    let step = 0;
    const sweepInterval = setInterval(() => {
      step++;
      if (step <= DEPLOYMENT_NODES.length) {
        const node = DEPLOYMENT_NODES[step - 1];
        if (audioEnabled && step % 4 === 0) {
          playDiagnosticChime(440 + step * 10, 0.1);
        }
      } else {
        clearInterval(sweepInterval);
        setIsPingingAll(false);
        setLastSweepTime(new Date().toLocaleTimeString());
        playDiagnosticChime(880, 0.5);

        // Update all timestamps
        setTelemetryMap((prev) => {
          const next = { ...prev };
          Object.keys(next).forEach((key) => {
            const id = Number(key);
            next[id] = {
              ...next[id],
              lastPingTimestamp: new Date().toLocaleTimeString(),
              syncState: 'LOCKED',
            };
          });
          return next;
        });
      }
    }, 45);
  };

  // Compute aggregate diagnostic statistics
  const telemetryList = useMemo(() => Object.values(telemetryMap), [telemetryMap]);

  const stats = useMemo(() => {
    if (telemetryList.length === 0) {
      return { avgLatency: 84.2, minLatency: 2.1, maxLatency: 178, totalSynced: 36, avgJitter: 0.85 };
    }
    const totalLat = telemetryList.reduce((acc, n) => acc + n.currentLatencyMs, 0);
    const minLat = Math.min(...telemetryList.map((n) => n.currentLatencyMs));
    const maxLat = Math.max(...telemetryList.map((n) => n.currentLatencyMs));
    const totalJitter = telemetryList.reduce((acc, n) => acc + n.jitterMs, 0);

    return {
      avgLatency: parseFloat((totalLat / telemetryList.length).toFixed(1)),
      minLatency: minLat,
      maxLatency: maxLat,
      totalSynced: telemetryList.filter((n) => n.syncState === 'LOCKED').length,
      avgJitter: parseFloat((totalJitter / telemetryList.length).toFixed(2)),
    };
  }, [telemetryList]);

  // Filtered and Sorted Nodes
  const filteredAndSortedNodes = useMemo(() => {
    let list = telemetryList.filter((n) => {
      const matchesSearch =
        n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.region.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRegion =
        filterRegion === 'ALL' || n.region.toLowerCase().includes(filterRegion.toLowerCase());
      return matchesSearch && matchesRegion;
    });

    if (latencySort === 'fastest') {
      list.sort((a, b) => a.currentLatencyMs - b.currentLatencyMs);
    } else if (latencySort === 'slowest') {
      list.sort((a, b) => b.currentLatencyMs - a.currentLatencyMs);
    } else if (latencySort === 'drift') {
      list.sort((a, b) => Math.abs(a.clockDriftUs) - Math.abs(b.clockDriftUs));
    } else {
      list.sort((a, b) => a.id - b.id);
    }

    return list;
  }, [telemetryList, searchQuery, filterRegion, latencySort]);

  // Active Inspector Node
  const inspectorNode = telemetryMap[selectedInspectorNodeId] || telemetryMap[1];
  const inspectorD9Time = inspectorNode
    ? calculateDragon9Time(liveClockTick, inspectorNode.nzOffsetDelta)
    : null;

  // Export Telemetry
  const handleExportTelemetry = () => {
    const report = {
      protocol: 'Dragon 9 Synchronized Time Protocol',
      anchor: BASE_LOCATION,
      timestampGregorian: new Date().toISOString(),
      aggregateStats: stats,
      nodeCount: telemetryList.length,
      nodes: telemetryList,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dragon9-mesh-diagnostics-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  const regions = ['ALL', 'Oceania', 'East Asia', 'Southeast Asia', 'Europe', 'North America', 'South America', 'Africa', 'Middle East'];

  return (
    <div
      id="node-diagnostic-overlay-root"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-fadeIn overflow-y-auto"
    >
      <div
        className={`bg-neutral-950 border border-amber-500/40 rounded-2xl shadow-2xl flex flex-col w-full transition-all duration-200 overflow-hidden ${
          isFullscreen
            ? 'h-full max-h-screen rounded-none border-0'
            : 'max-w-7xl max-h-[92vh]'
        }`}
      >
        {/* Top Header Bar */}
        <div className="p-4 sm:p-5 border-b border-neutral-800 bg-neutral-900/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono font-bold uppercase tracking-wider">
                  Live Diagnostic Telemetry
                </span>
                <span className="text-xs font-mono text-neutral-400">
                  // 36 Planetary Nodes
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white font-['Syne'] tracking-tight">
                Dragon 9 Real-Time Signal Latency & Clock Synchronization Matrix
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* Audio Toggle */}
            <button
              onClick={() => setAudioEnabled(!audioEnabled)}
              className={`p-2 rounded-xl border text-xs font-mono transition-colors ${
                audioEnabled
                  ? 'bg-neutral-800 border-amber-500/40 text-amber-400'
                  : 'bg-neutral-900 border-neutral-800 text-neutral-500'
              }`}
              title={audioEnabled ? 'Mute Diagnostic Chimes' : 'Enable Diagnostic Chimes'}
            >
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Sweep Button */}
            <button
              id="btn-broadcast-sync-sweep"
              onClick={handleBroadcastSyncPulse}
              disabled={isPingingAll}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-mono font-black text-xs flex items-center gap-2 transition-all shadow-md shadow-amber-500/20 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPingingAll ? 'animate-spin' : ''}`} />
              <span>{isPingingAll ? 'Sweeping 36 Nodes...' : 'Broadcast Sync Pulse'}</span>
            </button>

            {/* Export JSON */}
            <button
              onClick={handleExportTelemetry}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 text-xs transition-colors"
              title="Export Telemetry Log"
            >
              <Download className="w-4 h-4" />
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 text-xs transition-colors"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close Button */}
            <button
              id="btn-close-diagnostic-overlay"
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400 border border-neutral-800 hover:border-rose-500/40 text-xs transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Aggregate Metrics Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 sm:p-4 bg-neutral-950 border-b border-neutral-800 font-mono text-xs">
          <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800">
            <span className="text-neutral-500 block text-[10px] uppercase">Planetary Mesh Status</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              {stats.totalSynced}/36 SYNCHRONIZED
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800">
            <span className="text-neutral-500 block text-[10px] uppercase">Avg Mesh Latency</span>
            <span className="text-amber-400 font-bold text-xs">
              {stats.avgLatency} ms <span className="text-neutral-400 font-normal">({stats.minLatency} - {stats.maxLatency} ms)</span>
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800">
            <span className="text-neutral-500 block text-[10px] uppercase">Planetary Clock Drift</span>
            <span className="text-emerald-400 font-bold text-xs">
              ±0.000000 μs (Zero-Drift)
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800">
            <span className="text-neutral-500 block text-[10px] uppercase">Avg Network Jitter</span>
            <span className="text-indigo-300 font-bold text-xs">
              {stats.avgJitter} ms
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-neutral-900/90 border border-neutral-800 col-span-2 sm:col-span-1">
            <span className="text-neutral-500 block text-[10px] uppercase">Anchor Master</span>
            <span className="text-white font-bold text-xs truncate block">
              Port Waikato (NZST UTC+12)
            </span>
          </div>
        </div>

        {/* Main Diagnostic Workspace */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-4 p-3 sm:p-4">
          {/* Left Area: 36 Node Telemetry Grid & Filter (8 cols) */}
          <div className="lg:col-span-8 flex flex-col h-full overflow-hidden space-y-3">
            {/* Filter and Search Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 bg-neutral-900/80 p-2.5 rounded-xl border border-neutral-800">
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter 36 nodes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white font-mono placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Sort selector */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center gap-1 font-mono text-[11px] text-neutral-400">
                  <ArrowUpDown className="w-3 h-3 text-amber-400" />
                  <select
                    value={latencySort}
                    onChange={(e) => setLatencySort(e.target.value as any)}
                    className="bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1 text-xs text-neutral-300 font-mono focus:outline-none focus:border-amber-500"
                  >
                    <option value="default">Sort: Node ID</option>
                    <option value="fastest">Sort: Lowest Latency</option>
                    <option value="slowest">Sort: Highest Latency</option>
                    <option value="drift">Sort: Lowest Drift</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Region Filter Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar text-xs font-mono">
              {regions.map((reg) => (
                <button
                  key={reg}
                  onClick={() => setFilterRegion(reg)}
                  className={`px-2.5 py-1 rounded-lg whitespace-nowrap transition-all ${
                    filterRegion === reg
                      ? 'bg-amber-500 text-neutral-950 font-bold shadow-sm'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800/80'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>

            {/* Scrollable 36 Node Telemetry Matrix */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-2 max-h-[52vh] sm:max-h-[58vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {filteredAndSortedNodes.map((node) => {
                  const isMaster = !!node.isZenithMaster;
                  const isInspecting = inspectorNode?.id === node.id;
                  const isActiveObserver = selectedNode.id === node.id;

                  // Color code latency:
                  // < 40ms: Emerald (Ultra-fast)
                  // 40-90ms: Cyan (Optimal)
                  // 90-150ms: Amber (Standard planetary hop)
                  // > 150ms: Indigo/Rose (Long intercontinental loop)
                  const latColor =
                    node.currentLatencyMs < 40
                      ? 'text-emerald-400'
                      : node.currentLatencyMs < 90
                      ? 'text-cyan-300'
                      : node.currentLatencyMs < 150
                      ? 'text-amber-300'
                      : 'text-indigo-300';

                  const barBg =
                    node.currentLatencyMs < 40
                      ? 'bg-emerald-500'
                      : node.currentLatencyMs < 90
                      ? 'bg-cyan-500'
                      : node.currentLatencyMs < 150
                      ? 'bg-amber-500'
                      : 'bg-indigo-500';

                  // Max latency reference 200ms
                  const barWidth = Math.min(100, Math.max(4, (node.currentLatencyMs / 200) * 100));

                  return (
                    <div
                      key={node.id}
                      onClick={() => {
                        setSelectedInspectorNodeId(node.id);
                        if (audioEnabled) playDiagnosticChime(500 + node.id * 10, 0.1);
                      }}
                      className={`p-3 rounded-xl border transition-all cursor-pointer relative font-mono text-xs ${
                        isInspecting
                          ? 'bg-neutral-900 border-amber-500 shadow-md shadow-amber-500/10'
                          : isActiveObserver
                          ? 'bg-neutral-900/90 border-amber-500/40'
                          : 'bg-neutral-950/80 hover:bg-neutral-900/60 border-neutral-800'
                      }`}
                    >
                      {isMaster && (
                        <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-bold">
                          MASTER
                        </span>
                      )}

                      <div className="flex items-start justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 font-bold text-[10px] border border-neutral-700">
                            #{String(node.id).padStart(2, '0')}
                          </span>
                          <span className="font-bold text-white text-xs truncate max-w-40 sm:max-w-48">
                            {node.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-neutral-500 font-bold">{node.code}</span>
                      </div>

                      {/* Latency & Drift Readout */}
                      <div className="flex items-baseline justify-between mt-1">
                        <div className="flex items-baseline gap-1.5">
                          <span className={`text-base font-black ${latColor}`}>
                            {node.currentLatencyMs.toFixed(1)}
                          </span>
                          <span className="text-[10px] text-neutral-400">ms RTT</span>
                          <span className="text-[10px] text-neutral-500">
                            (±{node.jitterMs}ms jit)
                          </span>
                        </div>
                        <div className="text-[10px] text-emerald-400 flex items-center gap-1 font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{node.syncState}</span>
                        </div>
                      </div>

                      {/* Live Latency Bar Indicator */}
                      <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden mt-1.5">
                        <div
                          className={`h-full ${barBg} transition-all duration-300 rounded-full`}
                          style={{ width: `${barWidth}%` }}
                        ></div>
                      </div>

                      {/* Node Sparkline + Phase Info */}
                      <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-neutral-800/60 text-[10px] text-neutral-400">
                        <div className="flex items-center gap-1.5">
                          <span>Phase: <strong className="text-neutral-200">{node.phaseAngleDeg.toFixed(1)}°</strong></span>
                          <span>•</span>
                          <span>Drift: <strong className="text-emerald-400">{node.clockDriftUs.toFixed(4)}μs</strong></span>
                        </div>

                        {/* Sparkline visualization */}
                        <div className="flex items-end gap-0.5 h-3">
                          {node.latencyHistory.map((val, idx) => {
                            const h = Math.min(12, Math.max(2, (val / 200) * 12));
                            return (
                              <div
                                key={idx}
                                style={{ height: `${h}px` }}
                                className={`w-1 rounded-xs ${
                                  idx === node.latencyHistory.length - 1 ? 'bg-amber-400' : 'bg-neutral-700'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Area: Detailed Inspector & Signal Oscilloscope (4 cols) */}
          <div className="lg:col-span-4 bg-neutral-900/80 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between space-y-4">
            {inspectorNode ? (
              <div className="space-y-4 font-mono text-xs">
                {/* Node Details Header */}
                <div className="p-3.5 rounded-xl bg-neutral-950 border border-amber-500/30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">
                      Selected Node Inspector
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                      SYNC 100%
                    </span>
                  </div>
                  <h3 className="text-base font-black text-white font-['Syne']">
                    {inspectorNode.name}
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    {inspectorNode.country} • {inspectorNode.region} [{inspectorNode.code}]
                  </p>

                  <div className="mt-3 pt-2.5 border-t border-neutral-800 grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-neutral-500 block text-[9px] uppercase">Node Time (D9)</span>
                      <span className="text-amber-300 font-bold text-xs">
                        {inspectorD9Time?.displayString || 'CALCULATING...'}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block text-[9px] uppercase">UTC Base Offset</span>
                      <span className="text-white font-bold text-xs">
                        UTC {inspectorNode.baseOffsetHours >= 0 ? `+${inspectorNode.baseOffsetHours}` : inspectorNode.baseOffsetHours}h
                      </span>
                    </div>
                  </div>
                </div>

                {/* Signal Telemetry Oscilloscope Simulation */}
                <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-neutral-400 font-bold flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 text-amber-400" />
                      Signal Carrier & Pulse Wave
                    </span>
                    <span className="text-emerald-400 text-[10px]">
                      {inspectorNode.currentLatencyMs.toFixed(1)} ms RTT
                    </span>
                  </div>

                  {/* SVG Waveform Generator */}
                  <div className="h-20 bg-neutral-900/90 rounded-lg p-1 relative overflow-hidden border border-neutral-800">
                    <svg viewBox="0 0 300 70" className="w-full h-full">
                      {/* Grid */}
                      <line x1="0" y1="35" x2="300" y2="35" stroke="#262626" strokeDasharray="2 2" />
                      <line x1="150" y1="0" x2="150" y2="70" stroke="#262626" strokeDasharray="2 2" />

                      {/* Harmonic Carrier Sine Wave */}
                      <path
                        d="M 0,35 Q 25,10 50,35 T 100,35 T 150,35 T 200,35 T 250,35 T 300,35"
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="1.5"
                        strokeOpacity="0.4"
                      />

                      {/* Real-time Latency Pulse Trace */}
                      <polyline
                        points={inspectorNode.latencyHistory
                          .map((v, i) => {
                            const x = (i / (inspectorNode.latencyHistory.length - 1)) * 290 + 5;
                            // Map 0..200ms to y 60..10
                            const y = 60 - Math.min(50, Math.max(5, (v / 200) * 50));
                            return `${x},${y}`;
                          })
                          .join(' ')}
                        fill="none"
                        stroke="#34d399"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Current Point */}
                      <circle
                        cx="295"
                        cy={60 - Math.min(50, Math.max(5, (inspectorNode.currentLatencyMs / 200) * 50))}
                        r="3"
                        fill="#34d399"
                        className="animate-ping"
                      />
                    </svg>

                    <div className="absolute bottom-1 right-2 text-[9px] text-neutral-500 font-mono">
                      Carrier: 54-Min Epoch Harmonic (528 Hz)
                    </div>
                  </div>
                </div>

                {/* Port Waikato Route Details */}
                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1.5 text-[11px] text-neutral-400">
                  <div className="flex justify-between">
                    <span>Target Node ID:</span>
                    <span className="text-white font-bold">Node #{inspectorNode.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Port Waikato Delta:</span>
                    <span className="text-amber-300 font-bold">{inspectorNode.nzOffsetDelta} Hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phase Alignment:</span>
                    <span className="text-emerald-400 font-bold">{inspectorNode.phaseAngleDeg.toFixed(1)}° Exact</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Clock Offset from Anchor:</span>
                    <span className="text-emerald-400 font-bold">±0.000000 μs</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Packet Delivery:</span>
                    <span className="text-emerald-400 font-bold">100.00% (0.00% loss)</span>
                  </div>
                </div>

                {/* Make Primary Observer Button */}
                <button
                  id="btn-set-active-node-from-overlay"
                  onClick={() => {
                    const originalNode = DEPLOYMENT_NODES.find((n) => n.id === inspectorNode.id);
                    if (originalNode) {
                      onSelectNode(originalNode);
                      if (audioEnabled) playDiagnosticChime(880, 0.3);
                    }
                  }}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md ${
                    selectedNode.id === inspectorNode.id
                      ? 'bg-neutral-800 text-amber-400 border border-amber-500/40 cursor-default'
                      : 'bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-amber-500/20'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <span>
                    {selectedNode.id === inspectorNode.id
                      ? 'Currently Active Primary Observer'
                      : `Set ${inspectorNode.name} as Primary Observer`}
                  </span>
                </button>
              </div>
            ) : (
              <div className="text-center py-12 text-neutral-500 font-mono text-xs">
                Select a node from the left matrix to inspect its real-time signal diagnostics.
              </div>
            )}

            {/* Bottom Footer Note */}
            <div className="p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800/80 text-[10px] font-mono text-neutral-500 flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                All 36 nodes synchronized to Port Waikato 54-minute hour protocol baseline.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
