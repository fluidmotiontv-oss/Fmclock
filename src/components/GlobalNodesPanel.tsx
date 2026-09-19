import React, { useState } from 'react';
import {
  Globe,
  Radio,
  ExternalLink,
  Search,
  Filter,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Activity,
  Zap,
  Layers,
  Sparkles,
  BarChart2,
  Box,
  LayoutGrid,
} from 'lucide-react';
import { DeploymentNode } from '../types';
import { DEPLOYMENT_NODES, calculateDragon9Time } from '../lib/dragon9Engine';
import { NodeDiagnosticOverlay } from './NodeDiagnosticOverlay';
import { GlobalNodesGlobe3D, getNodeHealthInfo } from './GlobalNodesGlobe3D';

interface GlobalNodesPanelProps {
  selectedNode: DeploymentNode;
  onSelectNode: (node: DeploymentNode) => void;
}

export const GlobalNodesPanel: React.FC<GlobalNodesPanelProps> = ({
  selectedNode,
  onSelectNode,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRegion, setFilterRegion] = useState<string>('ALL');
  const [isDiagnosticOverlayOpen, setIsDiagnosticOverlayOpen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'globe' | 'grid' | 'split'>('globe');

  const regions = ['ALL', 'Oceania', 'East Asia', 'Southeast Asia', 'Europe', 'North America', 'South America', 'Africa', 'Middle East'];

  const filteredNodes = DEPLOYMENT_NODES.filter((node) => {
    const matchesSearch =
      node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion =
      filterRegion === 'ALL' || node.region.toLowerCase().includes(filterRegion.toLowerCase());
    return matchesSearch && matchesRegion;
  });

  return (
    <div className="space-y-6">
      {/* Overview & Repository Backbone Banner */}
      <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider">
                36 Active Deployment Nodes // Repository Backbone
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-mono font-bold">
                3D WEBGL GLOBE ACTIVE
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono font-bold">
                100% TEMPORAL SYNC
              </span>
            </div>
            <h2 className="text-2xl font-black text-white font-['Syne']">
              Global Planetary Mesh Synchronization
            </h2>
            <p className="text-sm text-neutral-400 mt-1 max-w-3xl">
              Synchronized with the live 36-country repository standard (<span className="text-amber-300 font-mono">fluidmotiontv-oss/Fluidmotiontv-clock</span>).
              Every node maintains continuous temporal parity, phase angle tracking, and connection health metrics anchored to Port Waikato, NZ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* View Mode Toggle: 3D Globe / Grid / Split */}
            <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-xl p-1 font-mono text-xs shadow-inner">
              <button
                id="btn-view-globe"
                onClick={() => setViewMode('globe')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-bold transition-all ${
                  viewMode === 'globe'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>3D Globe</span>
              </button>
              <button
                id="btn-view-split"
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
              <button
                id="btn-view-grid"
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-bold transition-all ${
                  viewMode === 'grid'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Node Grid</span>
              </button>
            </div>

            {/* Live Diagnostic Overlay Action Trigger */}
            <button
              id="btn-open-diagnostic-overlay"
              onClick={() => setIsDiagnosticOverlayOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
            >
              <Activity className="w-4 h-4 animate-pulse" />
              <span>Diagnostic Overlay</span>
            </button>

            <a
              href="https://github.com/fluidmotiontv-oss/Fluidmotiontv-clock"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-700 text-white font-bold text-xs flex items-center justify-center transition-all"
              title="GitHub Repository"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Global Mesh Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-neutral-800 text-xs font-mono">
          <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800/80">
            <span className="text-neutral-500 block mb-0.5">Zenith Master Node</span>
            <span className="text-amber-400 font-bold">Port Waikato [NZ-PW]</span>
          </div>
          <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800/80">
            <span className="text-neutral-500 block mb-0.5">Active Nodes</span>
            <span className="text-emerald-400 font-bold">36 Planetary Beacons</span>
          </div>
          <div
            onClick={() => setIsDiagnosticOverlayOpen(true)}
            className="p-3 rounded-xl bg-neutral-950/80 hover:bg-neutral-800/80 border border-neutral-800/80 hover:border-amber-500/40 cursor-pointer transition-all group"
            title="Click to view live signal latency overlay"
          >
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-neutral-500">Average Mesh Ping</span>
              <Activity className="w-3 h-3 text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="text-indigo-300 font-bold group-hover:text-amber-400 transition-colors">
              84.2 ms <span className="text-[10px] text-neutral-400 underline ml-1">Live Telemetry →</span>
            </span>
          </div>
          <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800/80">
            <span className="text-neutral-500 block mb-0.5">Temporal Drift</span>
            <span className="text-emerald-400 font-bold">±0.000000 μs</span>
          </div>
        </div>
      </div>

      {/* 3D WebGL Rotating Globe Section */}
      {(viewMode === 'globe' || viewMode === 'split') && (
        <div className="space-y-3">
          <GlobalNodesGlobe3D
            selectedNode={selectedNode}
            onSelectNode={onSelectNode}
            filterRegion={filterRegion}
            searchTerm={searchTerm}
          />
        </div>
      )}

      {/* Filter and Search Bar for Node Grid */}
      {(viewMode === 'grid' || viewMode === 'split') && (
        <>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search 36 nodes by city, country, or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white font-mono placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Region Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 no-scrollbar">
              {regions.map((reg) => (
                <button
                  key={reg}
                  onClick={() => setFilterRegion(reg)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all whitespace-nowrap ${
                    filterRegion === reg
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>

          {/* Nodes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredNodes.map((node) => {
              const isSelected = selectedNode.id === node.id;
              const nodeTime = calculateDragon9Time(new Date(), node.nzOffsetDelta);
              const health = getNodeHealthInfo(node);

              return (
                <div
                  key={node.id}
                  onClick={() => onSelectNode(node)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer relative group ${
                    isSelected
                      ? 'bg-gradient-to-b from-amber-500/10 to-neutral-900 border-amber-500/60 shadow-lg shadow-amber-500/10'
                      : 'bg-neutral-900/60 hover:bg-neutral-900 border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  {node.isZenithMaster && (
                    <div className="absolute top-2.5 right-3 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-[10px] font-mono text-amber-300 font-bold">
                      MASTER ZENITH ANCHOR
                    </div>
                  )}

                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                          Node {String(node.id).padStart(2, '0')}
                        </span>
                        <span className="font-extrabold text-white text-sm font-['Syne']">
                          {node.name}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1 font-mono">
                        {node.country} • {node.region}
                      </p>
                    </div>
                  </div>

                  {/* Node Telemetry Box */}
                  <div className="mt-3 p-2.5 rounded-lg bg-neutral-950 border border-neutral-800/80 font-mono text-xs flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-neutral-500 uppercase block">Local D9 Time</span>
                      <span className="text-amber-400 font-bold text-sm">
                        {nodeTime.displayString}
                      </span>
                    </div>

                    <div className="text-right text-[11px]">
                      <span className="text-neutral-500 block">Connection Health</span>
                      <span className={`font-semibold ${health.tier === 'OPTIMAL' || health.tier === 'MASTER' ? 'text-emerald-400' : health.tier === 'NOMINAL' ? 'text-cyan-400' : 'text-indigo-400'}`}>
                        {health.label}
                      </span>
                    </div>
                  </div>

                  {/* Node Status & Latency Footer */}
                  <div className="mt-3 flex items-center justify-between text-[11px] font-mono pt-2 border-t border-neutral-800/60">
                    <div className="flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{node.status}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectNode(node);
                        setIsDiagnosticOverlayOpen(true);
                      }}
                      className="px-2 py-0.5 rounded bg-neutral-950 hover:bg-neutral-800 text-neutral-300 hover:text-amber-300 border border-neutral-800 flex items-center gap-1 transition-colors"
                      title="Open real-time signal diagnostics"
                    >
                      <Activity className="w-3 h-3 text-amber-400" />
                      <span>{node.latencyMs}ms</span>
                    </button>
                    {isSelected ? (
                      <span className="text-amber-400 font-bold">Active Observer</span>
                    ) : (
                      <span className="text-neutral-500 group-hover:text-amber-400 transition-colors">Select Node →</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Real-time Signal Latency & Clock Synchronization Diagnostic Overlay Modal */}
      <NodeDiagnosticOverlay
        isOpen={isDiagnosticOverlayOpen}
        onClose={() => setIsDiagnosticOverlayOpen(false)}
        selectedNode={selectedNode}
        onSelectNode={onSelectNode}
      />
    </div>
  );
};

