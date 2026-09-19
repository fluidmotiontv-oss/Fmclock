/**
 * FluidmotionTV - Dragon 9 Protocol Types
 */

export interface Dragon9Time {
  totalMinutes: number; // 0..1439
  hour: number; // 1..26
  minute: number; // 0..53
  second: number; // 0..53 (or 0..59 standard)
  isIntermission: boolean;
  intermissionType: 'none' | 'midday' | 'midnight';
  intermissionProgress: number; // 0..100%
  displayString: string; // e.g. "D9-14:32:10" or "MIDDAY INTERMISSION (08m remaining)"
  dayProgressPercent: number; // 0..100%
  nzGregorianString: string;
  utcGregorianString: string;
}

export interface DeploymentNode {
  id: number;
  code: string;
  name: string;
  country: string;
  region: string;
  baseOffsetHours: number; // relative to UTC
  nzOffsetDelta: number; // relative to Port Waikato (UTC+12/13)
  isZenithMaster?: boolean;
  status: 'ONLINE' | 'SYNCED' | 'CALIBRATING';
  latencyMs: number;
  phaseAngleDeg: number;
}

export interface Dinero9Candle {
  time: string;
  timestampD9: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isZenith?: boolean;
  isReset?: boolean;
}

export interface Dinero9Order {
  id: string;
  timestampD9: string;
  gregorianDate: string;
  pair: string; // e.g. 'DINERO9/NZD'
  side: 'BUY' | 'SELL';
  type: 'LIMIT' | 'MARKET';
  price: number;
  amount: number;
  total: number;
  filled: number;
  status: 'OPEN' | 'FILLED' | 'CANCELLED';
  nodeOrigin: string;
}

export interface Dinero9Trade {
  id: string;
  timestampD9: string;
  pair: string;
  side: 'BUY' | 'SELL';
  price: number;
  amount: number;
  total: number;
  txHash: string;
  nodeOrigin: string;
}

export interface Dinero9StakingVault {
  id: string;
  name: string;
  lockDuration: string;
  d9Epochs: number; // 54-min epochs
  apy: number; // Annualized percentage yield
  totalStaked: number;
  myStaked: number;
  rewardEarned: number;
  intermissionBonus: string;
  status: 'ACTIVE' | 'HARVEST_READY';
}

export interface Dinero9WalletBalances {
  DINERO9: number;
  FLUID: number;
  NZD: number;
  USD: number;
  SOL: number;
  ETH: number;
  EUR: number;
  GBP: number;
}

export interface LedgerTransaction {
  id: string;
  timestamp: string; // Dragon 9 timestamp format
  gregorianDate: string;
  source: 'Dinero9 Exchange' | 'Denaro Nine (DEN9)' | 'Payhip' | 'Gumroad' | 'Stripe' | 'Bank NZD' | 'Solana' | 'Ethereum' | 'Manual Ingestion';
  txHash: string;
  externalAmount: number;
  externalCurrency: string;
  fluidAmount: number; // Chrono-Credits or Dinero9 Amount
  anchorRate: number; // e.g. 1 DINERO9 = 54 NZD
  type: 'INFLOW' | 'OUTFLOW' | 'ASSET_REGISTRATION' | 'CHRONO_REALLOCATION' | 'DENARO_NINE_MINT' | 'DINERO9_SWAP' | 'DINERO9_STAKE' | 'DINERO9_LIMIT_FILL';
  description: string;
  status: 'VERIFIED' | 'PENDING' | 'SETTLED';
  nodeOriginId: number;
}

export interface ComedySegment {
  segment_id: string;
  target_language: string;
  source_text: string;
  localized_text: string;
  timing_markers: string;
  adaptation_notes: string;
  syllable_count_orig?: number;
  syllable_count_loc?: number;
  created_at_d9?: string;
}

export interface DigitalProductPackage {
  id: string;
  topic: string;
  createdAtD9: string;
  ebook: {
    title: string;
    subtitles: string[];
    chapterBreakdown: Array<{ chapterNumber: number; title: string; d9Alignment: string; summary: string }>;
    salesPitch: string;
    pricingTiers: Array<{ tierName: string; priceUSD: number; priceFLUID: number; platform: string; perks: string }>;
  };
  storefront: {
    headline: string;
    subheadline: string;
    keyBenefits: string[];
    callToAction: string;
    socialProofSnippet: string;
  };
  mediaScript: {
    targetDurationMinutes: number;
    atmosphericPacing: string;
    scriptLines: Array<{ speaker: string; cue: string; dialogue: string }>;
  };
  promotionalSnippets: Array<{ platform: string; hook: string; text: string; hashtags: string[] }>;
}

export interface VideoCoachTelemetry {
  fluidScore: number; // 0..100
  cadenceStatus: 'FLUID' | 'STRESSED' | 'INTERMISSION_NEEDED' | 'RE-CENTERING';
  breathCycleSec: number;
  postureScore: number;
  currentCadenceMinute: number; // 0..54
  alertMessage?: string;
}

export interface WebBookChapter {
  id: string;
  title: string;
  subtitle: string;
  d9Cycle: string;
  content: string[];
  annotations: string[];
}
