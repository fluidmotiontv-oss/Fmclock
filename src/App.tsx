/**
 * FluidmotionTV - The Fluid Motion of the Future
 * Dragon 9 Clock Protocol Master Intelligence
 * Anchored to Port Waikato ("pee dub"), New Zealand
 * 36 Active Deployment Nodes
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Dragon9ClockDisplay } from './components/Dragon9ClockDisplay';
import { GlobalNodesPanel } from './components/GlobalNodesPanel';
import { Dinero9Exchange } from './components/Dinero9Exchange';
import { CurrencyRegister } from './components/CurrencyRegister';
import { MediaProducerStudio } from './components/MediaProducerStudio';
import { StandupComedyEngine } from './components/StandupComedyEngine';
import { MultimodalHub } from './components/MultimodalHub';
import { calculateDragon9Time, DEPLOYMENT_NODES, BASE_LOCATION } from './lib/dragon9Engine';
import {
  getStoredLedger,
  saveStoredLedger,
  getStoredComedy,
  saveStoredComedy,
  getStoredDigitalPackages,
  saveStoredDigitalPackages,
  getStoredDinero9Balances,
  saveStoredDinero9Balances,
  getStoredDinero9Orders,
  saveStoredDinero9Orders,
  getStoredDinero9Trades,
  saveStoredDinero9Trades,
  getStoredDinero9Vaults,
  saveStoredDinero9Vaults,
} from './lib/storage';
import {
  DeploymentNode,
  LedgerTransaction,
  DigitalProductPackage,
  ComedySegment,
  Dinero9Order,
  Dinero9Trade,
  Dinero9StakingVault,
  Dinero9WalletBalances,
} from './types';
import { Radio, Database, ShieldCheck, Download, Upload } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'clock' | 'nodes' | 'exchange' | 'ledger' | 'producer' | 'comedy' | 'multimodal'>('clock');
  
  // Selected Node (defaults to Node 1: Port Waikato Zenith Master)
  const [selectedNode, setSelectedNode] = useState<DeploymentNode>(DEPLOYMENT_NODES[0]);

  // Live Dragon 9 Time calculation (ticks every second)
  const [d9Time, setD9Time] = useState(() =>
    calculateDragon9Time(new Date(), selectedNode.nzOffsetDelta)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setD9Time(calculateDragon9Time(new Date(), selectedNode.nzOffsetDelta));
    }, 1000);
    return () => clearInterval(timer);
  }, [selectedNode.nzOffsetDelta]);

  // Persistent State
  const [ledgerTransactions, setLedgerTransactions] = useState<LedgerTransaction[]>(() =>
    getStoredLedger()
  );
  const [comedySegments, setComedySegments] = useState<ComedySegment[]>(() =>
    getStoredComedy()
  );
  const [digitalPackages, setDigitalPackages] = useState<DigitalProductPackage[]>(() =>
    getStoredDigitalPackages()
  );

  // Dinero9 State
  const [dineroBalances, setDineroBalances] = useState<Dinero9WalletBalances>(() =>
    getStoredDinero9Balances()
  );
  const [dineroOrders, setDineroOrders] = useState<Dinero9Order[]>(() =>
    getStoredDinero9Orders()
  );
  const [dineroTrades, setDineroTrades] = useState<Dinero9Trade[]>(() =>
    getStoredDinero9Trades()
  );
  const [dineroVaults, setDineroVaults] = useState<Dinero9StakingVault[]>(() =>
    getStoredDinero9Vaults()
  );

  // Sync to persistence
  const handleAddTransaction = (tx: LedgerTransaction) => {
    const updated = [tx, ...ledgerTransactions];
    setLedgerTransactions(updated);
    saveStoredLedger(updated);
  };

  const handleAddComedySegment = (seg: ComedySegment) => {
    const updated = [seg, ...comedySegments];
    setComedySegments(updated);
    saveStoredComedy(updated);
  };

  const handleAddDigitalPackage = (pkg: DigitalProductPackage) => {
    const updated = [pkg, ...digitalPackages];
    setDigitalPackages(updated);
    saveStoredDigitalPackages(updated);
  };

  // Dinero9 Handlers
  const handleUpdateDineroBalances = (newBalances: Dinero9WalletBalances) => {
    setDineroBalances(newBalances);
    saveStoredDinero9Balances(newBalances);
  };

  const handleAddDineroOrder = (order: Dinero9Order) => {
    const updated = [order, ...dineroOrders];
    setDineroOrders(updated);
    saveStoredDinero9Orders(updated);
  };

  const handleCancelDineroOrder = (orderId: string) => {
    const updated = dineroOrders.map((o) =>
      o.id === orderId ? { ...o, status: 'CANCELLED' as const } : o
    );
    setDineroOrders(updated);
    saveStoredDinero9Orders(updated);
  };

  const handleAddDineroTrade = (trade: Dinero9Trade) => {
    const updated = [trade, ...dineroTrades];
    setDineroTrades(updated);
    saveStoredDinero9Trades(updated);
  };

  const handleUpdateDineroVaults = (newVaults: Dinero9StakingVault[]) => {
    setDineroVaults(newVaults);
    saveStoredDinero9Vaults(newVaults);
  };

  // Export full persistent context
  const exportFullState = () => {
    const state = {
      ecosystem: 'FluidmotionTV',
      protocol: 'Dragon 9 Clock Protocol',
      anchor: BASE_LOCATION,
      exportedAtD9: d9Time.displayString,
      nodes: DEPLOYMENT_NODES.length,
      ledger: ledgerTransactions,
      digitalPackages,
      comedySegments,
      dinero9: {
        balances: dineroBalances,
        orders: dineroOrders,
        trades: dineroTrades,
        vaults: dineroVaults,
      },
    };
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fluidmotiontv-dragon9-context-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200">
      {/* App Header & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedNode={selectedNode}
        activeNodeCount={DEPLOYMENT_NODES.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'clock' && (
          <Dragon9ClockDisplay
            d9Time={d9Time}
            selectedNode={selectedNode}
            onSelectNode={setSelectedNode}
          />
        )}

        {activeTab === 'nodes' && (
          <GlobalNodesPanel
            selectedNode={selectedNode}
            onSelectNode={setSelectedNode}
          />
        )}

        {activeTab === 'exchange' && (
          <Dinero9Exchange
            selectedNode={selectedNode}
            balances={dineroBalances}
            onUpdateBalances={handleUpdateDineroBalances}
            orders={dineroOrders}
            onAddOrder={handleAddDineroOrder}
            onCancelOrder={handleCancelDineroOrder}
            trades={dineroTrades}
            onAddTrade={handleAddDineroTrade}
            vaults={dineroVaults}
            onUpdateVaults={handleUpdateDineroVaults}
            onAddTransaction={handleAddTransaction}
          />
        )}

        {activeTab === 'ledger' && (
          <CurrencyRegister
            transactions={ledgerTransactions}
            onAddTransaction={handleAddTransaction}
            selectedNode={selectedNode}
          />
        )}

        {activeTab === 'producer' && (
          <MediaProducerStudio
            packages={digitalPackages}
            onAddPackage={handleAddDigitalPackage}
            selectedNode={selectedNode}
          />
        )}

        {activeTab === 'comedy' && (
          <StandupComedyEngine
            segments={comedySegments}
            onAddSegment={handleAddComedySegment}
            selectedNode={selectedNode}
          />
        )}

        {activeTab === 'multimodal' && (
          <MultimodalHub />
        )}
      </main>

      {/* Persistent Continuity Footer */}
      <footer className="border-t border-neutral-900 bg-neutral-950/80 py-6 text-xs font-mono text-neutral-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-neutral-400">
              Contextual Continuity: Active & Persisted across all mobile nodes and private sessions.
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={exportFullState}
              className="px-3 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 flex items-center gap-1.5 transition-colors"
              title="Download full JSON memory context"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Export Memory Archive</span>
            </button>

            <span className="text-neutral-600">|</span>

            <span>Port Waikato Zenith [37.38° S, 174.72° E]</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
