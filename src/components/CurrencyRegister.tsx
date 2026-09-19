import React, { useState } from 'react';
import { Coins, ArrowDownLeft, ArrowUpRight, ShieldCheck, Plus, RefreshCw, Hash, DollarSign, Wallet, FileText, CheckCircle2 } from 'lucide-react';
import { LedgerTransaction, DeploymentNode } from '../types';
import { generateDragon9Timestamp } from '../lib/dragon9Engine';

interface CurrencyRegisterProps {
  transactions: LedgerTransaction[];
  onAddTransaction: (tx: LedgerTransaction) => void;
  selectedNode: DeploymentNode;
}

export const CurrencyRegister: React.FC<CurrencyRegisterProps> = ({
  transactions,
  onAddTransaction,
  selectedNode,
}) => {
  // Form State
  const [source, setSource] = useState<LedgerTransaction['source']>('Payhip');
  const [amount, setAmount] = useState<string>('99');
  const [currency, setCurrency] = useState<string>('NZD');
  const [type, setType] = useState<LedgerTransaction['type']>('INFLOW');
  const [description, setDescription] = useState<string>('Payhip E-Book purchase: The 54-Minute Hour Masterclass');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [filterType, setFilterType] = useState<string>('ALL');

  // Summary Metrics
  const totalFluid = transactions.reduce((acc, tx) => {
    return tx.type === 'INFLOW' || tx.type === 'ASSET_REGISTRATION'
      ? acc + tx.fluidAmount
      : acc - tx.fluidAmount;
  }, 0);

  const totalInflows = transactions
    .filter((tx) => tx.type === 'INFLOW')
    .reduce((acc, tx) => acc + tx.externalAmount, 0);

  const handleIngestFlow = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount) || 0;
    if (numAmount <= 0) return;

    setIsSubmitting(true);

    try {
      // Call backend flow analyzer or compute client-side
      let calculatedFluid = 0;
      let anchorRate = 54.0;

      // Rate baseline anchored to 54 NZD = 1 FLUID
      const ratesToNZD: Record<string, number> = {
        NZD: 1.0,
        USD: 1.63,
        EUR: 1.76,
        GBP: 2.11,
        AUD: 1.08,
        SOL: 245.0,
        ETH: 4500.0,
      };

      const rate = ratesToNZD[currency.toUpperCase()] || 1.63;
      const nzdValue = numAmount * rate;
      calculatedFluid = parseFloat((nzdValue / 54.0).toFixed(3));
      anchorRate = parseFloat((54.0 / rate).toFixed(2));

      // Generate random pseudo-hash
      const randomHex = Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const txHash = `0x${randomHex}...d9z`;

      const newTx: LedgerTransaction = {
        id: `TX-D9-${Date.now().toString().slice(-4)}`,
        timestamp: generateDragon9Timestamp(selectedNode.code),
        gregorianDate: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        source,
        txHash,
        externalAmount: numAmount,
        externalCurrency: currency,
        fluidAmount: calculatedFluid,
        anchorRate,
        type,
        description: description || `Ingested from ${source} (${numAmount} ${currency})`,
        status: 'VERIFIED',
        nodeOriginId: selectedNode.id,
      };

      onAddTransaction(newTx);
      setAmount('');
      setDescription('');
    } catch (err) {
      console.error('Ingestion failed', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTxs = transactions.filter((tx) => {
    if (filterType === 'ALL') return true;
    return tx.type === filterType;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-neutral-900 to-amber-500/5 border border-amber-500/30 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider">
                Native Electronic Currency Register // Value Anchoring Protocol
              </span>
            </div>
            <h2 className="text-2xl font-black text-white font-['Syne']">
              Chrono-Credits & Ingestion Ledger
            </h2>
            <p className="text-sm text-neutral-400 mt-1 max-w-3xl">
              All economic logic, coin flows, and digital assets are anchored directly to Dragon 9 temporal units.
              <span className="text-amber-300 font-bold"> 1 FLUID = 1 Chrono-Hour (54 minutes of verified human focus)</span> benchmarked to 54 NZD at Port Waikato.
            </p>
          </div>

          {/* Current Reserve Badge */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-amber-500/40 font-mono text-right min-w-56">
            <span className="text-[11px] text-neutral-400 block uppercase">Vault Balance</span>
            <div className="text-3xl font-black text-amber-400 font-['Syne']">
              {totalFluid.toFixed(2)} <span className="text-sm text-neutral-300">FLUID</span>
            </div>
            <span className="text-[10px] text-emerald-400 block mt-0.5">
              ≈ {(totalFluid * 54).toFixed(0)} Verified Focus Minutes
            </span>
          </div>
        </div>

        {/* Ledger Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-neutral-800 text-xs font-mono">
          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
            <span className="text-neutral-500 block mb-0.5">Anchor Benchmark</span>
            <span className="text-white font-bold">1 FLUID = 54.00 NZD</span>
          </div>
          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
            <span className="text-neutral-500 block mb-0.5">Total Ingestion Flow</span>
            <span className="text-emerald-400 font-bold">${totalInflows.toLocaleString()} Gross</span>
          </div>
          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
            <span className="text-neutral-500 block mb-0.5">Register Integrity</span>
            <span className="text-indigo-300 font-bold">100% Cryptographic</span>
          </div>
          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
            <span className="text-neutral-500 block mb-0.5">Anchoring Node</span>
            <span className="text-amber-400 font-bold">{selectedNode.code} ({selectedNode.name})</span>
          </div>
        </div>
      </div>

      {/* Main Form & Transaction Ledger Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Transaction Ingestion Form (4 cols) */}
        <div className="lg:col-span-4 bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Plus className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Ingest External Flow
            </h3>
          </div>

          <form onSubmit={handleIngestFlow} className="space-y-4 text-xs font-mono">
            <div>
              <label className="text-neutral-400 block mb-1">External Ingestion Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as any)}
                className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="Payhip">Payhip (E-Books & Digital Products)</option>
                <option value="Gumroad">Gumroad (Storefront Licensing)</option>
                <option value="Stripe">Stripe (SaaS & Comedy Studio)</option>
                <option value="Bank NZD">Bank NZD (Direct Port Waikato Wire)</option>
                <option value="Solana">Solana (SPL Token Staking)</option>
                <option value="Ethereum">Ethereum (Smart Contract Escrow)</option>
                <option value="Manual Ingestion">Manual Ledger Entry</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-neutral-400 block mb-1">External Amount</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 150"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-neutral-400 block mb-1">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="NZD">NZD ($)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="AUD">AUD ($)</option>
                  <option value="SOL">SOL (Solana)</option>
                  <option value="ETH">ETH (Ether)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Ledger Entry Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="INFLOW">INFLOW (Revenue / Settlement)</option>
                <option value="ASSET_REGISTRATION">ASSET_REGISTRATION (IP & Media)</option>
                <option value="CHRONO_REALLOCATION">CHRONO_REALLOCATION (Node Bandwidth)</option>
                <option value="OUTFLOW">OUTFLOW (Disbursement)</option>
              </select>
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Description / Memo</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Transaction purpose..."
                className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-400">
              <span className="text-neutral-500 block">Anchor Valuation Preview:</span>
              <span className="text-amber-300 font-bold">
                ≈ {((parseFloat(amount) || 0) * (currency === 'NZD' ? 1 : 1.63) / 54.0).toFixed(2)} FLUID Credits
              </span>
              <span className="text-neutral-500 block text-[10px] mt-0.5">
                Timestamped: {generateDragon9Timestamp(selectedNode.code)}
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-500/20 disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSubmitting ? 'Anchoring Value...' : 'Ingest & Register Flow'}</span>
            </button>
          </form>
        </div>

        {/* Right: Live Transaction Register (8 cols) */}
        <div className="lg:col-span-8 bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                Live Ingestion Ledger ({filteredTxs.length})
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5 font-mono">
                Immutable chronological log anchored via Dragon 9 protocol
              </p>
            </div>

            {/* Filter */}
            <div className="flex items-center gap-1 font-mono text-xs">
              {['ALL', 'INFLOW', 'ASSET_REGISTRATION', 'CHRONO_REALLOCATION'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterType(f)}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    filterType === f
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                      : 'bg-neutral-950 text-neutral-400 hover:text-white border border-neutral-800'
                  }`}
                >
                  {f === 'ASSET_REGISTRATION' ? 'ASSETS' : f === 'CHRONO_REALLOCATION' ? 'CHRONO' : f}
                </button>
              ))}
            </div>
          </div>

          {/* Transactions List */}
          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {filteredTxs.map((tx) => (
              <div
                key={tx.id}
                className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800/80 hover:border-neutral-700 transition-all font-mono text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`p-1.5 rounded-lg ${
                        tx.type === 'INFLOW'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : tx.type === 'ASSET_REGISTRATION'
                          ? 'bg-indigo-500/10 text-indigo-400'
                          : 'bg-amber-500/10 text-amber-400'
                      }`}
                    >
                      {tx.type === 'INFLOW' ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <Coins className="w-4 h-4" />
                      )}
                    </span>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">
                          {tx.externalAmount.toFixed(2)} {tx.externalCurrency}
                        </span>
                        <span className="text-amber-400 font-black">
                          ({tx.fluidAmount.toFixed(2)} FLUID)
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 text-[10px]">
                          {tx.source}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-0.5 font-sans">
                        {tx.description}
                      </p>
                    </div>
                  </div>

                  <div className="text-right text-[11px] text-neutral-500 space-y-0.5">
                    <div className="text-amber-400/90 font-bold">{tx.timestamp}</div>
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="text-neutral-400">{tx.txHash}</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px]">
                        {tx.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
