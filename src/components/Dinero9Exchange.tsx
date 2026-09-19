import React, { useState } from 'react';
import {
  Coins,
  ArrowRightLeft,
  TrendingUp,
  ShieldCheck,
  Zap,
  Lock,
  Layers,
  Sparkles,
  Volume2,
  DollarSign,
  Activity,
  CheckCircle2,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  ExternalLink,
  PlusCircle,
  HelpCircle,
  BarChart3,
  RefreshCw,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  DeploymentNode,
  Dinero9Candle,
  Dinero9Order,
  Dinero9Trade,
  Dinero9StakingVault,
  Dinero9WalletBalances,
  LedgerTransaction,
} from '../types';
import { generateDragon9Timestamp, BASE_LOCATION } from '../lib/dragon9Engine';
import { INITIAL_54M_CANDLES } from '../lib/storage';

interface Dinero9ExchangeProps {
  selectedNode: DeploymentNode;
  balances: Dinero9WalletBalances;
  onUpdateBalances: (newBalances: Dinero9WalletBalances) => void;
  orders: Dinero9Order[];
  onAddOrder: (order: Dinero9Order) => void;
  onCancelOrder: (orderId: string) => void;
  trades: Dinero9Trade[];
  onAddTrade: (trade: Dinero9Trade) => void;
  vaults: Dinero9StakingVault[];
  onUpdateVaults: (vaults: Dinero9StakingVault[]) => void;
  onAddTransaction: (tx: LedgerTransaction) => void;
}

export const Dinero9Exchange: React.FC<Dinero9ExchangeProps> = ({
  selectedNode,
  balances,
  onUpdateBalances,
  orders,
  onAddOrder,
  onCancelOrder,
  trades,
  onAddTrade,
  vaults,
  onUpdateVaults,
  onAddTransaction,
}) => {
  // Active Trading Pair
  const [selectedPair, setSelectedPair] = useState<string>('DINERO9/NZD');
  const [timeframe, setTimeframe] = useState<'5.4m' | '18m' | '54m' | '26.66h'>('54m');
  const [activeTradeTab, setActiveTradeTab] = useState<'SWAP' | 'LIMIT' | 'STAKE' | 'INGEST'>('SWAP');
  const [hoveredCandle, setHoveredCandle] = useState<Dinero9Candle | null>(null);

  // Swap State
  const [swapFrom, setSwapFrom] = useState<keyof Dinero9WalletBalances>('NZD');
  const [swapTo, setSwapTo] = useState<keyof Dinero9WalletBalances>('DINERO9');
  const [swapAmount, setSwapAmount] = useState<string>('270');
  const [slippage, setSlippage] = useState<number>(0.5);
  const [isSwapping, setIsSwapping] = useState<boolean>(false);
  const [swapSuccessMsg, setSwapSuccessMsg] = useState<string | null>(null);

  // Limit Order State
  const [limitSide, setLimitSide] = useState<'BUY' | 'SELL'>('BUY');
  const [limitPrice, setLimitPrice] = useState<string>('53.80');
  const [limitAmount, setLimitAmount] = useState<string>('10');

  // Staking Modal/Action State
  const [stakeAmount, setStakeAmount] = useState<Record<string, string>>({
    'VLT-54M-ALPHA': '25',
    'VLT-ZENITH-PORT': '15',
    'VLT-36MESH-GLOBAL': '50',
  });

  // Sound synthesis chime
  const playExchangeChime = (type: 'swap' | 'stake' | 'order' = 'swap') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      const freq = type === 'swap' ? 660 : type === 'stake' ? 880 : 528;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 1.2);
    } catch {
      // Ignore if user has not interacted
    }
  };

  // Asset Price Matrix (Rates relative to 1 NZD)
  // Anchor: 1 DINERO9 = 54.00 NZD = 1 FLUID = 1 Chrono-Hour
  const ratesToNZD: Record<string, number> = {
    DINERO9: 54.0,
    FLUID: 54.0,
    NZD: 1.0,
    USD: 1.63,
    EUR: 1.76,
    GBP: 2.11,
    SOL: 245.0,
    ETH: 4500.0,
  };

  // Calculate conversion output
  const fromRate = ratesToNZD[swapFrom] || 1.0;
  const toRate = ratesToNZD[swapTo] || 54.0;
  const parsedSwapAmt = parseFloat(swapAmount) || 0;
  const totalNZDVal = parsedSwapAmt * fromRate;
  const estimatedOutput = parsedSwapAmt > 0 ? parseFloat((totalNZDVal / toRate).toFixed(4)) : 0;
  const chronoHoursEquivalent = parseFloat((totalNZDVal / 54.0).toFixed(3));
  const focusMinutesEquivalent = (chronoHoursEquivalent * 54).toFixed(0);

  // Execute Swap
  const handleExecuteSwap = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedSwapAmt <= 0) return;
    if ((balances[swapFrom] || 0) < parsedSwapAmt) {
      alert(`Insufficient ${swapFrom} balance. Available: ${balances[swapFrom]} ${swapFrom}`);
      return;
    }

    setIsSwapping(true);
    playExchangeChime('swap');

    setTimeout(() => {
      // Update balances
      const updatedBalances: Dinero9WalletBalances = {
        ...balances,
        [swapFrom]: parseFloat((balances[swapFrom] - parsedSwapAmt).toFixed(4)),
        [swapTo]: parseFloat(((balances[swapTo] || 0) + estimatedOutput).toFixed(4)),
      };
      onUpdateBalances(updatedBalances);

      const d9TS = generateDragon9Timestamp(selectedNode.code);
      const randomHex = Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const txHash = `0xd9${randomHex}...dinero9`;

      // Add Trade
      const newTrade: Dinero9Trade = {
        id: `TRD-D9-${Date.now().toString().slice(-4)}`,
        timestampD9: d9TS,
        pair: `${swapFrom}/${swapTo}`,
        side: swapTo === 'DINERO9' ? 'BUY' : 'SELL',
        price: parseFloat((fromRate / toRate).toFixed(6)),
        amount: parsedSwapAmt,
        total: estimatedOutput,
        txHash,
        nodeOrigin: `${selectedNode.code} (${selectedNode.name})`,
      };
      onAddTrade(newTrade);

      // Register in Native Electronic Register
      const newTx: LedgerTransaction = {
        id: `TX-D9-${Date.now().toString().slice(-4)}`,
        timestamp: d9TS,
        gregorianDate: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        source: 'Dinero9 Exchange',
        txHash,
        externalAmount: parsedSwapAmt,
        externalCurrency: swapFrom,
        fluidAmount: chronoHoursEquivalent,
        anchorRate: 54.0,
        type: 'DINERO9_SWAP',
        description: `Dinero9 Swap: Exchanged ${parsedSwapAmt} ${swapFrom} for ${estimatedOutput} ${swapTo} via Port Waikato Reserve`,
        status: 'SETTLED',
        nodeOriginId: selectedNode.id,
      };
      onAddTransaction(newTx);

      setIsSwapping(false);
      setSwapSuccessMsg(
        `Successfully swapped ${parsedSwapAmt} ${swapFrom} → ${estimatedOutput} ${swapTo} (${focusMinutesEquivalent} Focus Minutes Unlocked)`
      );
      setTimeout(() => setSwapSuccessMsg(null), 6000);
    }, 450);
  };

  // Place Limit Order
  const handlePlaceLimitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(limitPrice) || 0;
    const amtNum = parseFloat(limitAmount) || 0;
    if (priceNum <= 0 || amtNum <= 0) return;

    const totalVal = parseFloat((priceNum * amtNum).toFixed(2));
    const d9TS = generateDragon9Timestamp(selectedNode.code);

    const newOrder: Dinero9Order = {
      id: `ORD-D9-${Date.now().toString().slice(-4)}`,
      timestampD9: d9TS,
      gregorianDate: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      pair: selectedPair,
      side: limitSide,
      type: 'LIMIT',
      price: priceNum,
      amount: amtNum,
      total: totalVal,
      filled: 0,
      status: 'OPEN',
      nodeOrigin: `${selectedNode.code} (${selectedNode.name})`,
    };

    onAddOrder(newOrder);
    playExchangeChime('order');
    alert(`Limit ${limitSide} Order Placed: ${amtNum} DINERO9 @ ${priceNum} (Total: ${totalVal})`);
  };

  // Staking Handlers
  const handleStakeInVault = (vaultId: string) => {
    const amt = parseFloat(stakeAmount[vaultId] || '0');
    if (amt <= 0) return;
    if (balances.DINERO9 < amt) {
      alert(`Insufficient DINERO9 balance. You have ${balances.DINERO9} DINERO9 available.`);
      return;
    }

    // Deduct DINERO9
    const updatedBalances = {
      ...balances,
      DINERO9: parseFloat((balances.DINERO9 - amt).toFixed(4)),
    };
    onUpdateBalances(updatedBalances);

    // Update Vault
    const updatedVaults = vaults.map((v) => {
      if (v.id === vaultId) {
        return {
          ...v,
          myStaked: parseFloat((v.myStaked + amt).toFixed(2)),
          totalStaked: parseFloat((v.totalStaked + amt).toFixed(2)),
        };
      }
      return v;
    });
    onUpdateVaults(updatedVaults);

    playExchangeChime('stake');

    const d9TS = generateDragon9Timestamp(selectedNode.code);
    const randomHex = Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const txHash = `0xd9${randomHex}...stk`;

    // Add to ledger
    const newTx: LedgerTransaction = {
      id: `TX-D9-${Date.now().toString().slice(-4)}`,
      timestamp: d9TS,
      gregorianDate: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      source: 'Dinero9 Exchange',
      txHash,
      externalAmount: amt,
      externalCurrency: 'DINERO9',
      fluidAmount: amt,
      anchorRate: 54.0,
      type: 'DINERO9_STAKE',
      description: `Chrono-Staking: Locked ${amt} DINERO9 in ${vaultId} (54-Minute Epoch Yield)`,
      status: 'SETTLED',
      nodeOriginId: selectedNode.id,
    };
    onAddTransaction(newTx);
  };

  const handleHarvestRewards = (vaultId: string) => {
    const vault = vaults.find((v) => v.id === vaultId);
    if (!vault || vault.rewardEarned <= 0) return;

    const reward = vault.rewardEarned;
    const updatedBalances = {
      ...balances,
      DINERO9: parseFloat((balances.DINERO9 + reward).toFixed(4)),
    };
    onUpdateBalances(updatedBalances);

    const updatedVaults = vaults.map((v) => {
      if (v.id === vaultId) {
        return { ...v, rewardEarned: 0 };
      }
      return v;
    });
    onUpdateVaults(updatedVaults);

    playExchangeChime('stake');
    alert(`Harvested ${reward.toFixed(2)} DINERO9 rewards from ${vault.name}!`);
  };

  // Quick Ingest Presets
  const handleQuickIngest = (source: string, amountVal: number, curr: string) => {
    setSwapFrom(curr as any);
    setSwapTo('DINERO9');
    setSwapAmount(amountVal.toString());
    setActiveTradeTab('SWAP');
  };

  // Order Book Bids & Asks Simulation based on 54.00 NZD anchor
  const orderBookAsks = [
    { price: 54.45, amount: 24.5, total: 1334.02, depth: 85 },
    { price: 54.30, amount: 18.0, total: 977.4, depth: 62 },
    { price: 54.20, amount: 42.0, total: 2276.4, depth: 95 },
    { price: 54.10, amount: 15.5, total: 838.55, depth: 40 },
    { price: 54.05, amount: 9.8, total: 529.69, depth: 25 },
  ];

  const orderBookBids = [
    { price: 53.95, amount: 12.0, total: 647.4, depth: 32 },
    { price: 53.90, amount: 35.0, total: 1886.5, depth: 78 },
    { price: 53.80, amount: 50.0, total: 2690.0, depth: 100 },
    { price: 53.65, amount: 22.4, total: 1201.76, depth: 55 },
    { price: 53.50, amount: 19.2, total: 1027.2, depth: 48 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Protocol & Exchange Header */}
      <div className="bg-gradient-to-r from-amber-500/15 via-neutral-900 to-amber-500/5 border border-amber-500/30 rounded-2xl p-4 sm:p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <div className="px-2.5 py-0.5 rounded-full bg-amber-500 text-neutral-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                <Coins className="w-3.5 h-3.5" />
                <span>Dinero9 Sovereign Exchange</span>
              </div>
              <span className="text-xs font-mono text-amber-300 font-semibold">
                // Dragon 9 Cross-Temporal Liquidity Terminal
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-['Syne'] tracking-tight">
              Dinero9 Native Currency & Liquidity Exchange
            </h1>
            <p className="text-sm text-neutral-400 mt-1 max-w-3xl font-sans">
              The primary exchange mechanism for the Dragon 9 ecosystem. Anchored strictly to the Port Waikato standard:{' '}
              <span className="text-amber-300 font-bold">1 DINERO9 = 54.00 NZD = 1 Chrono-Hour (54 Focus Minutes)</span>.
              Zero fees for synchronized planetary nodes.
            </p>
          </div>

          {/* Wallet Summary Pill */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-amber-500/40 font-mono min-w-64">
            <div className="flex items-center justify-between text-[11px] text-neutral-400 uppercase mb-1">
              <span>Your D9 Balances</span>
              <span className="text-emerald-400 font-bold">● Active Node</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-amber-400 font-['Syne']">
                {balances.DINERO9.toFixed(2)} <span className="text-xs text-neutral-300">DINERO9</span>
              </span>
              <span className="text-xs text-neutral-400">
                ≈ ${(balances.DINERO9 * 54).toFixed(0)} NZD
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1 mt-2 pt-2 border-t border-neutral-800 text-[10px] text-neutral-400">
              <div>FLUID: <span className="text-white font-bold">{balances.FLUID.toFixed(1)}</span></div>
              <div>NZD: <span className="text-white font-bold">${balances.NZD.toFixed(0)}</span></div>
              <div>SOL: <span className="text-white font-bold">{balances.SOL.toFixed(2)}</span></div>
            </div>
          </div>
        </div>

        {/* Global Market Ticker Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mt-5 pt-4 border-t border-neutral-800 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800">
            <span className="text-neutral-500 block text-[10px]">Anchor Standard</span>
            <span className="text-amber-400 font-bold">1 D9 = 54.00 NZD</span>
          </div>
          <div className="p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800">
            <span className="text-neutral-500 block text-[10px]">USD Parity</span>
            <span className="text-white font-bold">$33.12 USD <span className="text-emerald-400 text-[10px]">+2.1%</span></span>
          </div>
          <div className="p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800">
            <span className="text-neutral-500 block text-[10px]">Chrono-Credit Parity</span>
            <span className="text-indigo-300 font-bold">1 D9 = 1.00 FLUID</span>
          </div>
          <div className="p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800">
            <span className="text-neutral-500 block text-[10px]">26.66h Day Volume</span>
            <span className="text-emerald-400 font-bold">184,500 NZD</span>
          </div>
          <div className="p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800">
            <span className="text-neutral-500 block text-[10px]">Vault Reserve</span>
            <span className="text-amber-300 font-bold">2.91M NZD (Port Waikato)</span>
          </div>
          <div className="p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800">
            <span className="text-neutral-500 block text-[10px]">Peg Stability</span>
            <span className="text-emerald-400 font-bold">99.98% Harmonic</span>
          </div>
        </div>
      </div>

      {/* Main Trading Terminal: Chart & Order Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: 54-Minute Chrono-Candlestick Chart & Order Book (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* 54-Minute Candlestick Chart */}
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5">
            {/* Chart Controls Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 font-bold font-mono text-white text-base">
                  <BarChart3 className="w-5 h-5 text-amber-400" />
                  <span>{selectedPair}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-normal">
                    54.00 NZD
                  </span>
                </div>

                {/* Pair Selector */}
                <select
                  value={selectedPair}
                  onChange={(e) => setSelectedPair(e.target.value)}
                  className="bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1 text-xs text-neutral-300 font-mono focus:outline-none focus:border-amber-500"
                >
                  <option value="DINERO9/NZD">DINERO9 / NZD (Port Waikato Anchor)</option>
                  <option value="DINERO9/USD">DINERO9 / USD</option>
                  <option value="DINERO9/FLUID">DINERO9 / FLUID (1:1 Parity)</option>
                  <option value="DINERO9/SOL">DINERO9 / SOL</option>
                  <option value="DINERO9/ETH">DINERO9 / ETH</option>
                  <option value="DINERO9/EUR">DINERO9 / EUR</option>
                  <option value="DINERO9/GBP">DINERO9 / GBP</option>
                </select>
              </div>

              {/* Timeframe selector */}
              <div className="flex items-center gap-1 font-mono text-xs">
                {(['5.4m', '18m', '54m', '26.66h'] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      timeframe === tf
                        ? 'bg-amber-500 text-neutral-950 font-bold shadow-sm'
                        : 'bg-neutral-950 text-neutral-400 hover:text-white border border-neutral-800'
                    }`}
                  >
                    {tf === '54m' ? '54m Hour' : tf === '18m' ? '18m Interm' : tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive SVG Chrono-Candle Visualizer */}
            <div className="relative bg-neutral-950 rounded-xl p-4 border border-neutral-800 overflow-hidden">
              {/* Candlestick Canvas */}
              <div className="w-full h-64 relative">
                <svg viewBox="0 0 700 240" className="w-full h-full">
                  {/* Grid Lines */}
                  <line x1="0" y1="40" x2="700" y2="40" stroke="#262626" strokeDasharray="3 3" />
                  <line x1="0" y1="90" x2="700" y2="90" stroke="#262626" strokeDasharray="3 3" />
                  <line x1="0" y1="140" x2="700" y2="140" stroke="#262626" strokeDasharray="3 3" />
                  <line x1="0" y1="190" x2="700" y2="190" stroke="#262626" strokeDasharray="3 3" />

                  {/* 54.00 NZD Sovereign Baseline */}
                  <line x1="0" y1="115" x2="700" y2="115" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 2" />
                  <text x="635" y="110" fill="#f59e0b" fontSize="10" fontFamily="monospace" fontWeight="bold">
                    54.00 NZD PEG
                  </text>

                  {/* Midday Zenith Intermission Marker Zone (Center) */}
                  <rect x="325" y="10" width="35" height="210" fill="#f59e0b" fillOpacity="0.08" stroke="#f59e0b" strokeOpacity="0.3" strokeDasharray="2 2" rx="4" />
                  <text x="330" y="25" fill="#f59e0b" fontSize="8" fontFamily="monospace" fontWeight="bold">
                    ZENITH 18m
                  </text>

                  {/* Midnight Reset Intermission Marker Zone (End) */}
                  <rect x="660" y="10" width="35" height="210" fill="#818cf8" fillOpacity="0.08" stroke="#818cf8" strokeOpacity="0.3" strokeDasharray="2 2" rx="4" />
                  <text x="664" y="25" fill="#818cf8" fontSize="8" fontFamily="monospace" fontWeight="bold">
                    RESET 18m
                  </text>

                  {/* Render 54m Candles */}
                  {INITIAL_54M_CANDLES.map((c, i) => {
                    const x = 20 + i * 24;
                    // Min 53.00, Max 55.50 -> Range 2.50
                    // Height 200px (y = 20 to 220)
                    const minPrice = 53.0;
                    const maxPrice = 55.5;
                    const scaleY = (p: number) => 220 - ((p - minPrice) / (maxPrice - minPrice)) * 190;

                    const highY = scaleY(c.high);
                    const lowY = scaleY(c.low);
                    const openY = scaleY(c.open);
                    const closeY = scaleY(c.close);

                    const isUp = c.close >= c.open;
                    const bodyTop = Math.min(openY, closeY);
                    const bodyHeight = Math.max(3, Math.abs(closeY - openY));
                    const isZenith = c.isZenith;

                    return (
                      <g
                        key={c.time}
                        className="cursor-pointer group"
                        onMouseEnter={() => setHoveredCandle(c)}
                        onMouseLeave={() => setHoveredCandle(null)}
                      >
                        {/* Wick */}
                        <line
                          x1={x + 6}
                          y1={highY}
                          x2={x + 6}
                          y2={lowY}
                          stroke={isZenith ? '#fbbf24' : isUp ? '#34d399' : '#f87171'}
                          strokeWidth="1.5"
                        />
                        {/* Body */}
                        <rect
                          x={x}
                          y={bodyTop}
                          width="12"
                          height={bodyHeight}
                          fill={isZenith ? '#fbbf24' : isUp ? '#10b981' : '#ef4444'}
                          rx="1.5"
                          className="transition-all group-hover:brightness-125"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Candle Details Tooltip */}
                {hoveredCandle ? (
                  <div className="absolute top-2 left-4 bg-neutral-900/95 border border-amber-500/50 rounded-lg px-3 py-1.5 text-xs font-mono text-neutral-200 shadow-xl flex items-center gap-3">
                    <span className="text-amber-400 font-bold">{hoveredCandle.timestampD9} ({hoveredCandle.time})</span>
                    <span>O: <strong className="text-white">${hoveredCandle.open}</strong></span>
                    <span>H: <strong className="text-emerald-400">${hoveredCandle.high}</strong></span>
                    <span>L: <strong className="text-rose-400">${hoveredCandle.low}</strong></span>
                    <span>C: <strong className="text-amber-300">${hoveredCandle.close}</strong></span>
                    <span>Vol: <strong className="text-indigo-300">{hoveredCandle.volume} D9</strong></span>
                  </div>
                ) : (
                  <div className="absolute top-2 left-4 text-[11px] font-mono text-neutral-500">
                    Hover over 54-minute candles to inspect Chrono-Hour price action
                  </div>
                )}
              </div>

              {/* Chart Footer Stats */}
              <div className="flex items-center justify-between pt-3 mt-2 border-t border-neutral-800 text-[11px] font-mono text-neutral-400">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>26-Hour Cycle: H01 to H26 + Midday & Midnight Intermissions</span>
                </div>
                <div className="text-neutral-500">
                  Time Engine: <span className="text-amber-400">{selectedNode.code} Standard</span>
                </div>
              </div>
            </div>
          </div>

          {/* Live Order Book & Depth Ladder */}
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                Live Order Book Depth // {selectedPair}
              </h3>
              <span className="text-xs font-mono text-neutral-400">
                Spread: <strong className="text-emerald-400">0.08%</strong> (Port Waikato Liquidity)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              {/* Asks (Sells - Red) */}
              <div className="space-y-1">
                <div className="text-[10px] text-neutral-500 flex justify-between pb-1 border-b border-neutral-800 uppercase">
                  <span>Ask Price</span>
                  <span>Size (D9)</span>
                </div>
                {orderBookAsks.map((ask, idx) => (
                  <div
                    key={idx}
                    onClick={() => setLimitPrice(ask.price.toString())}
                    className="relative flex justify-between py-1 px-1.5 rounded cursor-pointer hover:bg-neutral-800/80 transition-colors text-[11px]"
                  >
                    <div
                      className="absolute right-0 top-0 bottom-0 bg-rose-500/10 rounded"
                      style={{ width: `${ask.depth}%` }}
                    ></div>
                    <span className="text-rose-400 font-bold relative z-10">{ask.price.toFixed(2)}</span>
                    <span className="text-neutral-300 relative z-10">{ask.amount.toFixed(1)}</span>
                  </div>
                ))}
              </div>

              {/* Bids (Buys - Green) */}
              <div className="space-y-1">
                <div className="text-[10px] text-neutral-500 flex justify-between pb-1 border-b border-neutral-800 uppercase">
                  <span>Bid Price</span>
                  <span>Size (D9)</span>
                </div>
                {orderBookBids.map((bid, idx) => (
                  <div
                    key={idx}
                    onClick={() => setLimitPrice(bid.price.toString())}
                    className="relative flex justify-between py-1 px-1.5 rounded cursor-pointer hover:bg-neutral-800/80 transition-colors text-[11px]"
                  >
                    <div
                      className="absolute right-0 top-0 bottom-0 bg-emerald-500/10 rounded"
                      style={{ width: `${bid.depth}%` }}
                    ></div>
                    <span className="text-emerald-400 font-bold relative z-10">{bid.price.toFixed(2)}</span>
                    <span className="text-neutral-300 relative z-10">{bid.amount.toFixed(1)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Instant Swap & Trade Execution Console (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Main Execution Box */}
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5">
            {/* Mode Switcher Tabs */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-neutral-950 rounded-xl mb-4 font-mono text-xs">
              <button
                onClick={() => setActiveTradeTab('SWAP')}
                className={`py-2 rounded-lg font-bold transition-all ${
                  activeTradeTab === 'SWAP'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Instant Swap
              </button>
              <button
                onClick={() => setActiveTradeTab('LIMIT')}
                className={`py-2 rounded-lg font-bold transition-all ${
                  activeTradeTab === 'LIMIT'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Limit Order
              </button>
              <button
                onClick={() => setActiveTradeTab('STAKE')}
                className={`py-2 rounded-lg font-bold transition-all ${
                  activeTradeTab === 'STAKE'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Chrono-Staking
              </button>
              <button
                onClick={() => setActiveTradeTab('INGEST')}
                className={`py-2 rounded-lg font-bold transition-all ${
                  activeTradeTab === 'INGEST'
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Bridge Ingest
              </button>
            </div>

            {/* TAB 1: INSTANT SWAP */}
            {activeTradeTab === 'SWAP' && (
              <form onSubmit={handleExecuteSwap} className="space-y-4 font-mono text-xs">
                {/* From Asset */}
                <div>
                  <div className="flex justify-between text-neutral-400 mb-1">
                    <span>You Pay</span>
                    <span>Bal: {(balances[swapFrom] || 0).toFixed(2)} {swapFrom}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-700 rounded-xl p-2.5">
                    <input
                      type="number"
                      step="any"
                      required
                      value={swapAmount}
                      onChange={(e) => setSwapAmount(e.target.value)}
                      placeholder="0.00"
                      className="bg-transparent text-white font-bold text-lg w-full focus:outline-none"
                    />
                    <select
                      value={swapFrom}
                      onChange={(e) => setSwapFrom(e.target.value as any)}
                      className="bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1 text-amber-400 font-bold focus:outline-none"
                    >
                      <option value="NZD">NZD ($)</option>
                      <option value="DINERO9">DINERO9</option>
                      <option value="FLUID">FLUID</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="SOL">SOL</option>
                      <option value="ETH">ETH</option>
                    </select>
                  </div>
                </div>

                {/* Flip Button */}
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      const temp = swapFrom;
                      setSwapFrom(swapTo);
                      setSwapTo(temp);
                    }}
                    className="p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-amber-400 border border-neutral-700 transition-transform active:rotate-180 shadow-md"
                    title="Switch assets"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                  </button>
                </div>

                {/* To Asset */}
                <div>
                  <div className="flex justify-between text-neutral-400 mb-1">
                    <span>You Receive (Estimated)</span>
                    <span>Bal: {(balances[swapTo] || 0).toFixed(2)} {swapTo}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-neutral-950 border border-neutral-700 rounded-xl p-2.5">
                    <input
                      type="text"
                      readOnly
                      value={estimatedOutput}
                      className="bg-transparent text-amber-300 font-bold text-lg w-full focus:outline-none cursor-default"
                    />
                    <select
                      value={swapTo}
                      onChange={(e) => setSwapTo(e.target.value as any)}
                      className="bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1 text-amber-400 font-bold focus:outline-none"
                    >
                      <option value="DINERO9">DINERO9</option>
                      <option value="FLUID">FLUID</option>
                      <option value="NZD">NZD ($)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="SOL">SOL</option>
                      <option value="ETH">ETH</option>
                    </select>
                  </div>
                </div>

                {/* Temporal & Value Anchoring Details */}
                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1.5 text-[11px]">
                  <div className="flex justify-between text-neutral-400">
                    <span>Anchor Rate:</span>
                    <span className="text-white font-bold">1 DINERO9 = 54.00 NZD</span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Chrono-Hours Equivalent:</span>
                    <span className="text-amber-300 font-bold">{chronoHoursEquivalent} D9 Hours</span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Verified Focus Unlocked:</span>
                    <span className="text-emerald-400 font-bold">{focusMinutesEquivalent} Solar Minutes</span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Routing Standard:</span>
                    <span className="text-neutral-300">{selectedNode.code} Sovereign Reserve</span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Protocol Fee:</span>
                    <span className="text-emerald-400 font-bold">0.00 D9 (0% Mesh Node Fee)</span>
                  </div>
                </div>

                {/* Slippage tolerance */}
                <div className="flex items-center justify-between text-[11px] text-neutral-400">
                  <span>Slippage Tolerance:</span>
                  <div className="flex gap-1.5">
                    {[0.1, 0.5, 1.0].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSlippage(s)}
                        className={`px-2 py-0.5 rounded ${
                          slippage === s
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                            : 'bg-neutral-950 border border-neutral-800 text-neutral-400'
                        }`}
                      >
                        {s}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Success Alert */}
                {swapSuccessMsg && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{swapSuccessMsg}</span>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSwapping || parsedSwapAmt <= 0}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
                >
                  <Zap className="w-4 h-4 fill-neutral-950" />
                  <span>{isSwapping ? 'Executing Harmonic Swap...' : `Swap ${swapFrom} → ${swapTo}`}</span>
                </button>
              </form>
            )}

            {/* TAB 2: LIMIT ORDER */}
            {activeTradeTab === 'LIMIT' && (
              <form onSubmit={handlePlaceLimitOrder} className="space-y-4 font-mono text-xs">
                {/* Buy / Sell Selector */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLimitSide('BUY')}
                    className={`py-2 rounded-xl font-bold transition-all ${
                      limitSide === 'BUY'
                        ? 'bg-emerald-500 text-neutral-950 shadow-md shadow-emerald-500/20'
                        : 'bg-neutral-950 text-neutral-400 border border-neutral-800'
                    }`}
                  >
                    Buy DINERO9
                  </button>
                  <button
                    type="button"
                    onClick={() => setLimitSide('SELL')}
                    className={`py-2 rounded-xl font-bold transition-all ${
                      limitSide === 'SELL'
                        ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                        : 'bg-neutral-950 text-neutral-400 border border-neutral-800'
                    }`}
                  >
                    Sell DINERO9
                  </button>
                </div>

                <div>
                  <label className="text-neutral-400 block mb-1">Limit Price ({selectedPair.split('/')[1]})</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={limitPrice}
                    onChange={(e) => setLimitPrice(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white font-bold text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-neutral-400 block mb-1">Amount (DINERO9)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={limitAmount}
                    onChange={(e) => setLimitAmount(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white font-bold text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] space-y-1">
                  <div className="flex justify-between text-neutral-400">
                    <span>Order Total:</span>
                    <span className="text-amber-300 font-bold">
                      {((parseFloat(limitPrice) || 0) * (parseFloat(limitAmount) || 0)).toFixed(2)}{' '}
                      {selectedPair.split('/')[1]}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Target Node:</span>
                    <span className="text-neutral-300">{selectedNode.name}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className={`w-full py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-md ${
                    limitSide === 'BUY'
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 shadow-emerald-500/20'
                      : 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/20'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>Place Limit {limitSide} Order</span>
                </button>
              </form>
            )}

            {/* TAB 3: CHRONO-STAKING VAULTS */}
            {activeTradeTab === 'STAKE' && (
              <div className="space-y-4 font-mono text-xs">
                <div className="text-[11px] text-neutral-400">
                  Lock DINERO9 in 54-minute block epochs to earn yield with automatic Zenith and Midnight Intermission boosts.
                </div>

                <div className="space-y-3">
                  {vaults.map((vault) => (
                    <div
                      key={vault.id}
                      className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-bold text-white text-xs">{vault.name}</div>
                          <span className="text-[10px] text-amber-400/90">{vault.intermissionBonus}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold text-xs">
                          {vault.apy}% APY
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] text-neutral-400 pt-1 border-t border-neutral-900">
                        <div>My Staked: <strong className="text-white">{vault.myStaked} D9</strong></div>
                        <div>Rewards: <strong className="text-amber-400">{vault.rewardEarned.toFixed(2)} D9</strong></div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="number"
                          value={stakeAmount[vault.id] || ''}
                          onChange={(e) =>
                            setStakeAmount({ ...stakeAmount, [vault.id]: e.target.value })
                          }
                          placeholder="Amount D9"
                          className="bg-neutral-900 border border-neutral-700 rounded-lg px-2 py-1 text-white text-xs w-28 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleStakeInVault(vault.id)}
                          className="flex-1 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors"
                        >
                          Stake
                        </button>
                        {vault.rewardEarned > 0 && (
                          <button
                            type="button"
                            onClick={() => handleHarvestRewards(vault.id)}
                            className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 font-bold text-xs transition-colors"
                          >
                            Harvest
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: MULTI-GATEWAY BRIDGE INGEST */}
            {activeTradeTab === 'INGEST' && (
              <div className="space-y-4 font-mono text-xs">
                <div className="text-[11px] text-neutral-400">
                  1-Click Ingestion Bridge: Automatically bridge external e-book revenues, storefront sales, and bank wires straight into Dinero9.
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => handleQuickIngest('Payhip', 249, 'NZD')}
                    className="w-full p-3 rounded-xl bg-neutral-950 hover:bg-neutral-800/80 border border-neutral-800 text-left transition-all flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-white">Payhip E-Book License ($249 NZD)</div>
                      <span className="text-[10px] text-neutral-400">Converts to 4.61 DINERO9 (4.6 Chrono-Hours)</span>
                    </div>
                    <ArrowDownLeft className="w-4 h-4 text-amber-400" />
                  </button>

                  <button
                    onClick={() => handleQuickIngest('Gumroad', 89, 'USD')}
                    className="w-full p-3 rounded-xl bg-neutral-950 hover:bg-neutral-800/80 border border-neutral-800 text-left transition-all flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-white">Gumroad Media Package ($89 USD)</div>
                      <span className="text-[10px] text-neutral-400">Converts to 2.69 DINERO9 (2.7 Chrono-Hours)</span>
                    </div>
                    <ArrowDownLeft className="w-4 h-4 text-amber-400" />
                  </button>

                  <button
                    onClick={() => handleQuickIngest('Stripe', 320, 'EUR')}
                    className="w-full p-3 rounded-xl bg-neutral-950 hover:bg-neutral-800/80 border border-neutral-800 text-left transition-all flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-white">Stripe SaaS Ingestion (320 EUR)</div>
                      <span className="text-[10px] text-neutral-400">Converts to 9.87 DINERO9 (9.9 Chrono-Hours)</span>
                    </div>
                    <ArrowDownLeft className="w-4 h-4 text-amber-400" />
                  </button>

                  <button
                    onClick={() => handleQuickIngest('Bank NZD', 1000, 'NZD')}
                    className="w-full p-3 rounded-xl bg-neutral-950 hover:bg-neutral-800/80 border border-neutral-800 text-left transition-all flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-white">Direct Port Waikato Wire ($1,000 NZD)</div>
                      <span className="text-[10px] text-neutral-400">Converts to 18.52 DINERO9 (18.5 Chrono-Hours)</span>
                    </div>
                    <ArrowDownLeft className="w-4 h-4 text-amber-400" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Dinero9 Sovereign Anchor Card */}
          <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-xl p-4 text-xs font-mono text-neutral-400 space-y-1.5">
            <div className="flex items-center gap-2 text-neutral-300 font-bold">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Dinero9 Invariant Guarantee:</span>
            </div>
            <p className="text-[11px] text-neutral-400">
              1 DINERO9 is backed by 54 minutes of verified cognitive focus in the Dragon 9 Protocol. External transactions are verified across all 36 deployment nodes anchored to Port Waikato, New Zealand.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Section: Open Orders & Planetary Trades Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* My Open Orders */}
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              My Orders ({orders.length})
            </h3>
            <span className="text-xs font-mono text-neutral-400">
              {orders.filter((o) => o.status === 'OPEN').length} Active
            </span>
          </div>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {orders.length === 0 ? (
              <div className="text-center py-8 text-neutral-500 font-mono text-xs">
                No orders currently placed.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-mono flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          order.side === 'BUY'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}
                      >
                        {order.side}
                      </span>
                      <span className="font-bold text-white">{order.pair}</span>
                      <span className="text-neutral-400">
                        {order.amount} D9 @ {order.price}
                      </span>
                    </div>
                    <div className="text-[10px] text-neutral-500 flex items-center gap-2">
                      <span>{order.timestampD9}</span>
                      <span>• {order.nodeOrigin}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        order.status === 'FILLED'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : order.status === 'CANCELLED'
                          ? 'bg-neutral-800 text-neutral-500'
                          : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                      }`}
                    >
                      {order.status}
                    </span>

                    {order.status === 'OPEN' && (
                      <button
                        onClick={() => onCancelOrder(order.id)}
                        className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-rose-400 transition-colors"
                        title="Cancel Order"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live Planetary Trades Feed */}
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Planetary Trade Feed ({trades.length})
            </h3>
            <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              36 Nodes Synced
            </span>
          </div>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {trades.map((trade) => (
              <div
                key={trade.id}
                className="p-3 rounded-xl bg-neutral-950 border border-neutral-800/80 text-xs font-mono flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        trade.side === 'BUY'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {trade.side}
                    </span>
                    <span className="font-bold text-white">{trade.pair}</span>
                    <span className="text-amber-400 font-bold">
                      {trade.amount.toFixed(2)} D9
                    </span>
                  </div>
                  <div className="text-[10px] text-neutral-500">
                    Node: {trade.nodeOrigin} • Hash: {trade.txHash}
                  </div>
                </div>

                <div className="text-right text-[11px]">
                  <div className="text-neutral-300 font-bold">{trade.price.toFixed(2)}</div>
                  <div className="text-neutral-500 text-[10px]">{trade.timestampD9}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
