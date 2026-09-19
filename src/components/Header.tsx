import React from 'react';
import { Radio, Compass, ShieldCheck, Database, Globe2, ExternalLink } from 'lucide-react';
import { BASE_LOCATION } from '../lib/dragon9Engine';
import { DeploymentNode } from '../types';

interface HeaderProps {
  activeTab: 'clock' | 'nodes' | 'exchange' | 'ledger' | 'producer' | 'comedy' | 'multimodal';
  setActiveTab: (tab: 'clock' | 'nodes' | 'exchange' | 'ledger' | 'producer' | 'comedy' | 'multimodal') => void;
  selectedNode: DeploymentNode;
  activeNodeCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedNode,
  activeNodeCount,
}) => {
  return (
    <header id="app-header" className="border-b border-neutral-800 bg-neutral-900/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-3">
          {/* Brand & Protocol Tag */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-neutral-950 font-black text-xl tracking-tighter">
              D9
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-white text-lg font-['Syne']">
                  FluidmotionTV
                </span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  Dragon 9 Protocol
                </span>
              </div>
              <p className="text-xs text-neutral-400 flex items-center gap-1.5 font-mono">
                <Compass className="w-3 h-3 text-amber-500" />
                Anchor: {BASE_LOCATION.name} [{BASE_LOCATION.code}] • 26.66h / 54m Hour
              </p>
            </div>
          </div>

          {/* Telemetry Status Badges */}
          <div className="flex items-center flex-wrap gap-2 text-xs">
            <a
              id="repo-backbone-link"
              href="https://github.com/fluidmotiontv-oss/Fluidmotiontv-clock"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded-lg bg-neutral-800/80 hover:bg-neutral-800 text-neutral-300 border border-neutral-700/60 flex items-center gap-1.5 transition-colors"
              title="Repository Backbone"
            >
              <Globe2 className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono">Backbone: 36 Nodes</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>

            <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5 font-mono">
              <Radio className="w-3 h-3 animate-pulse text-emerald-400" />
              <span>{activeNodeCount}/36 Synced</span>
            </div>

            <div className="px-2.5 py-1 rounded-lg bg-neutral-800/80 text-neutral-300 border border-neutral-700/60 flex items-center gap-1.5 font-mono">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span>Obs: {selectedNode.code}</span>
            </div>

            <div className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 flex items-center gap-1.5 font-mono">
              <Database className="w-3 h-3 text-indigo-400" />
              <span>Register: Active</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center space-x-1 overflow-x-auto py-2 border-t border-neutral-800/60 no-scrollbar">
          <button
            id="tab-clock-engine"
            onClick={() => setActiveTab('clock')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'clock'
                ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <span>Dragon 9 Clock</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-black/20">26.66h</span>
          </button>

          <button
            id="tab-deployment-nodes"
            onClick={() => setActiveTab('nodes')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'nodes'
                ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <span>36 Deployment Nodes</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-black/20">Global</span>
          </button>

          <button
            id="tab-dinero9-exchange"
            onClick={() => setActiveTab('exchange')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'exchange'
                ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <span>Dinero9 Exchange</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 font-bold">D9</span>
          </button>

          <button
            id="tab-currency-register"
            onClick={() => setActiveTab('ledger')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'ledger'
                ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <span>Native Currency Register</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-black/20">Ledger</span>
          </button>

          <button
            id="tab-media-producer"
            onClick={() => setActiveTab('producer')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'producer'
                ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <span>Digital Content Producer</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-black/20">E-Book & Scripts</span>
          </button>

          <button
            id="tab-comedy-engine"
            onClick={() => setActiveTab('comedy')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'comedy'
                ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <span>Stand-Up Comedy Localization</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-black/20">Timing Engine</span>
          </button>

          <button
            id="tab-multimodal-hub"
            onClick={() => setActiveTab('multimodal')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'multimodal'
                ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20 font-bold'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <span>Multimodal Ingestion</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-black/20">Video & 3D Book</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
