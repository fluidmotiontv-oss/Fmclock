/**
 * Dragon 9 Clock Protocol - Core Temporal Calculation Engine
 * Reallocates 1,440 daily solar minutes into:
 * - 26 standard 54-minute hours (1,404 minutes)
 * - Midday Intermission: 18 minutes (between H13 and H14, min 702..719)
 * - Midnight Intermission: 18 minutes (after H26, min 1422..1439)
 * Total: 1,440 minutes (26.66 hours)
 * Anchored to New Zealand (Port Waikato / "pee dub", UTC+12 / UTC+13)
 */

import { Dragon9Time, DeploymentNode } from '../types';

export const BASE_LOCATION = {
  name: 'Port Waikato ("pee dub")',
  country: 'New Zealand',
  code: 'NZ-PW',
  coordinates: '37.3882° S, 174.7222° E',
  standardUtcOffset: 12, // NZST
  dstUtcOffset: 13, // NZDT
};

export const DEPLOYMENT_NODES: DeploymentNode[] = [
  { id: 1, code: 'NZ-PW', name: 'Port Waikato ("pee dub")', country: 'New Zealand', region: 'Oceania (Zenith Master)', baseOffsetHours: 12, nzOffsetDelta: 0, isZenithMaster: true, status: 'ONLINE', latencyMs: 4, phaseAngleDeg: 0 },
  { id: 2, code: 'AU-SYD', name: 'Sydney / Byron Bay', country: 'Australia', region: 'Oceania', baseOffsetHours: 10, nzOffsetDelta: -2, status: 'ONLINE', latencyMs: 24, phaseAngleDeg: 27 },
  { id: 3, code: 'JP-TYO', name: 'Tokyo Node', country: 'Japan', region: 'East Asia', baseOffsetHours: 9, nzOffsetDelta: -3, status: 'ONLINE', latencyMs: 38, phaseAngleDeg: 40.5 },
  { id: 4, code: 'KR-SEL', name: 'Seoul Hub', country: 'South Korea', region: 'East Asia', baseOffsetHours: 9, nzOffsetDelta: -3, status: 'ONLINE', latencyMs: 41, phaseAngleDeg: 40.5 },
  { id: 5, code: 'SG-SIN', name: 'Singapore Changi Gate', country: 'Singapore', region: 'Southeast Asia', baseOffsetHours: 8, nzOffsetDelta: -4, status: 'ONLINE', latencyMs: 52, phaseAngleDeg: 54 },
  { id: 6, code: 'ID-DPS', name: 'Bali Node', country: 'Indonesia', region: 'Southeast Asia', baseOffsetHours: 8, nzOffsetDelta: -4, status: 'ONLINE', latencyMs: 58, phaseAngleDeg: 54 },
  { id: 7, code: 'TH-BKK', name: 'Bangkok Flow', country: 'Thailand', region: 'Southeast Asia', baseOffsetHours: 7, nzOffsetDelta: -5, status: 'ONLINE', latencyMs: 64, phaseAngleDeg: 67.5 },
  { id: 8, code: 'IN-BOM', name: 'Mumbai Mesh', country: 'India', region: 'South Asia', baseOffsetHours: 5.5, nzOffsetDelta: -6.5, status: 'ONLINE', latencyMs: 82, phaseAngleDeg: 87.75 },
  { id: 9, code: 'AE-DXB', name: 'Dubai Oasis', country: 'UAE', region: 'Middle East', baseOffsetHours: 4, nzOffsetDelta: -8, status: 'ONLINE', latencyMs: 96, phaseAngleDeg: 108 },
  { id: 10, code: 'ZA-CPT', name: 'Cape Town Point', country: 'South Africa', region: 'Africa', baseOffsetHours: 2, nzOffsetDelta: -10, status: 'ONLINE', latencyMs: 140, phaseAngleDeg: 135 },
  { id: 11, code: 'KE-NBO', name: 'Nairobi Rift', country: 'Kenya', region: 'East Africa', baseOffsetHours: 3, nzOffsetDelta: -9, status: 'ONLINE', latencyMs: 125, phaseAngleDeg: 121.5 },
  { id: 12, code: 'EG-CAI', name: 'Cairo Meridian', country: 'Egypt', region: 'North Africa', baseOffsetHours: 2, nzOffsetDelta: -10, status: 'ONLINE', latencyMs: 135, phaseAngleDeg: 135 },
  { id: 13, code: 'GR-ATH', name: 'Athens Oracle', country: 'Greece', region: 'Southern Europe', baseOffsetHours: 2, nzOffsetDelta: -10, status: 'ONLINE', latencyMs: 138, phaseAngleDeg: 135 },
  { id: 14, code: 'DE-BER', name: 'Berlin Pulse', country: 'Germany', region: 'Central Europe', baseOffsetHours: 1, nzOffsetDelta: -11, status: 'ONLINE', latencyMs: 145, phaseAngleDeg: 148.5 },
  { id: 15, code: 'FR-PAR', name: 'Paris Seine', country: 'France', region: 'Western Europe', baseOffsetHours: 1, nzOffsetDelta: -11, status: 'ONLINE', latencyMs: 148, phaseAngleDeg: 148.5 },
  { id: 16, code: 'GB-LON', name: 'London Prime', country: 'United Kingdom', region: 'Northern Europe', baseOffsetHours: 0, nzOffsetDelta: -12, status: 'ONLINE', latencyMs: 152, phaseAngleDeg: 162 },
  { id: 17, code: 'IS-KEF', name: 'Reykjavik Geysir', country: 'Iceland', region: 'North Atlantic', baseOffsetHours: 0, nzOffsetDelta: -12, status: 'ONLINE', latencyMs: 164, phaseAngleDeg: 162 },
  { id: 18, code: 'BR-SAO', name: 'São Paulo Helix', country: 'Brazil', region: 'South America', baseOffsetHours: -3, nzOffsetDelta: -15, status: 'ONLINE', latencyMs: 175, phaseAngleDeg: 202.5 },
  { id: 19, code: 'AR-BUE', name: 'Buenos Aires Plata', country: 'Argentina', region: 'South America', baseOffsetHours: -3, nzOffsetDelta: -15, status: 'ONLINE', latencyMs: 178, phaseAngleDeg: 202.5 },
  { id: 20, code: 'CL-SCL', name: 'Santiago Andes', country: 'Chile', region: 'South America', baseOffsetHours: -4, nzOffsetDelta: -16, status: 'ONLINE', latencyMs: 172, phaseAngleDeg: 216 },
  { id: 21, code: 'US-NYC', name: 'New York Liberty', country: 'USA', region: 'North America East', baseOffsetHours: -5, nzOffsetDelta: -17, status: 'ONLINE', latencyMs: 160, phaseAngleDeg: 229.5 },
  { id: 22, code: 'US-CHI', name: 'Chicago Loop', country: 'USA', region: 'North America Central', baseOffsetHours: -6, nzOffsetDelta: -18, status: 'ONLINE', latencyMs: 165, phaseAngleDeg: 243 },
  { id: 23, code: 'US-DEN', name: 'Denver Peak', country: 'USA', region: 'North America Mountain', baseOffsetHours: -7, nzOffsetDelta: -19, status: 'ONLINE', latencyMs: 158, phaseAngleDeg: 256.5 },
  { id: 24, code: 'US-LAX', name: 'Los Angeles / Big Sur', country: 'USA', region: 'North America Pacific', baseOffsetHours: -8, nzOffsetDelta: -20, status: 'ONLINE', latencyMs: 142, phaseAngleDeg: 270 },
  { id: 25, code: 'CA-YVR', name: 'Vancouver Inlet', country: 'Canada', region: 'Pacific Northwest', baseOffsetHours: -8, nzOffsetDelta: -20, status: 'ONLINE', latencyMs: 145, phaseAngleDeg: 270 },
  { id: 26, code: 'MX-MEX', name: 'Mexico City Solar', country: 'Mexico', region: 'Central America', baseOffsetHours: -6, nzOffsetDelta: -18, status: 'ONLINE', latencyMs: 155, phaseAngleDeg: 243 },
  { id: 27, code: 'CO-BOG', name: 'Bogotá Equatorial', country: 'Colombia', region: 'South America', baseOffsetHours: -5, nzOffsetDelta: -17, status: 'ONLINE', latencyMs: 168, phaseAngleDeg: 229.5 },
  { id: 28, code: 'US-HNL', name: 'Honolulu Aloha', country: 'USA (Hawaii)', region: 'Polynesia', baseOffsetHours: -10, nzOffsetDelta: -22, status: 'ONLINE', latencyMs: 88, phaseAngleDeg: 297 },
  { id: 29, code: 'PF-PPT', name: 'Tahiti Lagoon', country: 'French Polynesia', region: 'Polynesia', baseOffsetHours: -10, nzOffsetDelta: -22, status: 'ONLINE', latencyMs: 76, phaseAngleDeg: 297 },
  { id: 30, code: 'FJ-SUV', name: 'Suva Reef', country: 'Fiji', region: 'Melanesia', baseOffsetHours: 12, nzOffsetDelta: 0, status: 'ONLINE', latencyMs: 32, phaseAngleDeg: 0 },
  { id: 31, code: 'NO-OSL', name: 'Oslo Fjord', country: 'Norway', region: 'Scandinavia', baseOffsetHours: 1, nzOffsetDelta: -11, status: 'ONLINE', latencyMs: 156, phaseAngleDeg: 148.5 },
  { id: 32, code: 'ES-BCN', name: 'Barcelona Med', country: 'Spain', region: 'Southern Europe', baseOffsetHours: 1, nzOffsetDelta: -11, status: 'ONLINE', latencyMs: 150, phaseAngleDeg: 148.5 },
  { id: 33, code: 'IT-ROM', name: 'Rome Colosseum', country: 'Italy', region: 'Southern Europe', baseOffsetHours: 1, nzOffsetDelta: -11, status: 'ONLINE', latencyMs: 149, phaseAngleDeg: 148.5 },
  { id: 34, code: 'TR-IST', name: 'Istanbul Bosphorus', country: 'Turkey', region: 'Eurasia', baseOffsetHours: 3, nzOffsetDelta: -9, status: 'ONLINE', latencyMs: 130, phaseAngleDeg: 121.5 },
  { id: 35, code: 'NG-LOS', name: 'Lagos Atlantic', country: 'Nigeria', region: 'West Africa', baseOffsetHours: 1, nzOffsetDelta: -11, status: 'ONLINE', latencyMs: 162, phaseAngleDeg: 148.5 },
  { id: 36, code: 'CN-SHG', name: 'Shanghai Pearl', country: 'China', region: 'East Asia', baseOffsetHours: 8, nzOffsetDelta: -4, status: 'ONLINE', latencyMs: 46, phaseAngleDeg: 54 },
];

/**
 * Calculates current Port Waikato New Zealand time
 */
export function getNewZealandTime(date: Date = new Date()): Date {
  // Use Intl to get NZ date accurately respecting NZST/NZDT
  try {
    const nzString = date.toLocaleString('en-US', { timeZone: 'Pacific/Auckland' });
    return new Date(nzString);
  } catch {
    // Fallback: UTC + 12
    return new Date(date.getTime() + 12 * 3600 * 1000);
  }
}

/**
 * Computes Dragon 9 time from a given Date
 * Port Waikato Anchor is used as prime meridian
 */
export function calculateDragon9Time(inputDate: Date = new Date(), offsetDeltaHours: number = 0): Dragon9Time {
  const nzDate = getNewZealandTime(inputDate);
  // Apply regional node offset if evaluating another node
  const adjustedTime = new Date(nzDate.getTime() + offsetDeltaHours * 3600 * 1000);

  const hours = adjustedTime.getHours();
  const minutes = adjustedTime.getMinutes();
  const seconds = adjustedTime.getSeconds();

  // Total elapsed solar minutes in the current day (0..1439)
  const totalSolarMinutes = hours * 60 + minutes;
  const fractionalMinutes = totalSolarMinutes + seconds / 60;

  // Dragon 9 Architecture:
  // Phase 1: 13 hours of 54 mins = 702 minutes (Min 0 to 701.999) -> Hours 1 to 13
  // Midday Intermission: 18 minutes (Min 702 to 719.999)
  // Phase 2: 13 hours of 54 mins = 702 minutes (Min 720 to 1421.999) -> Hours 14 to 26
  // Midnight Intermission: 18 minutes (Min 1422 to 1439.999)
  
  let d9Hour = 1;
  let d9Minute = 0;
  let d9Second = Math.floor(seconds * (54 / 60)); // Scaled harmonic second
  let isIntermission = false;
  let intermissionType: 'none' | 'midday' | 'midnight' = 'none';
  let intermissionProgress = 0;
  let displayString = '';

  if (fractionalMinutes < 702) {
    // Phase 1: Hours 1..13
    d9Hour = Math.floor(fractionalMinutes / 54) + 1;
    d9Minute = Math.floor(fractionalMinutes % 54);
    const minuteFrac = (fractionalMinutes % 54) - d9Minute;
    d9Second = Math.floor(minuteFrac * 54);
    displayString = `H${String(d9Hour).padStart(2, '0')}:${String(d9Minute).padStart(2, '0')}:${String(d9Second).padStart(2, '0')}`;
  } else if (fractionalMinutes < 720) {
    // Midday Intermission: 18 minutes
    isIntermission = true;
    intermissionType = 'midday';
    const elapsedIntermission = fractionalMinutes - 702;
    intermissionProgress = (elapsedIntermission / 18) * 100;
    const remainingMins = Math.ceil(18 - elapsedIntermission);
    displayString = `MIDDAY ZENITH (18m Intermission - ${remainingMins}m rem)`;
    d9Hour = 13;
    d9Minute = Math.floor(elapsedIntermission);
  } else if (fractionalMinutes < 1422) {
    // Phase 2: Hours 14..26
    const phase2Minutes = fractionalMinutes - 720;
    d9Hour = 14 + Math.floor(phase2Minutes / 54);
    d9Minute = Math.floor(phase2Minutes % 54);
    const minuteFrac = (phase2Minutes % 54) - d9Minute;
    d9Second = Math.floor(minuteFrac * 54);
    displayString = `H${String(d9Hour).padStart(2, '0')}:${String(d9Minute).padStart(2, '0')}:${String(d9Second).padStart(2, '0')}`;
  } else {
    // Midnight Intermission: 18 minutes (1422..1439)
    isIntermission = true;
    intermissionType = 'midnight';
    const elapsedIntermission = fractionalMinutes - 1422;
    intermissionProgress = (elapsedIntermission / 18) * 100;
    const remainingMins = Math.ceil(18 - elapsedIntermission);
    displayString = `ZERO-POINT RESET (18m Intermission - ${remainingMins}m rem)`;
    d9Hour = 26;
    d9Minute = Math.floor(elapsedIntermission);
  }

  const dayProgressPercent = (totalSolarMinutes / 1440) * 100;

  return {
    totalMinutes: totalSolarMinutes,
    hour: d9Hour,
    minute: d9Minute,
    second: d9Second,
    isIntermission,
    intermissionType,
    intermissionProgress: Math.min(100, Math.max(0, intermissionProgress)),
    displayString,
    dayProgressPercent,
    nzGregorianString: adjustedTime.toLocaleTimeString('en-NZ', { hour12: false }),
    utcGregorianString: inputDate.toUTCString().slice(17, 25),
  };
}

/**
 * Generate standard Dragon 9 Timestamp formatted code
 * e.g. D9-PW-2026.09.18-H14:32:15-Z36
 */
export function generateDragon9Timestamp(nodeCode: string = 'NZ-PW', date: Date = new Date()): string {
  const d9 = calculateDragon9Time(date);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  
  if (d9.isIntermission) {
    return `D9-${nodeCode}-${year}.${month}.${day}-INT-${d9.intermissionType.toUpperCase()}-Z36`;
  }
  
  const h = String(d9.hour).padStart(2, '0');
  const m = String(d9.minute).padStart(2, '0');
  const s = String(d9.second).padStart(2, '0');
  return `D9-${nodeCode}-${year}.${month}.${day}-H${h}:${m}:${s}-Z36`;
}

/**
 * Converts standard Gregorian 24h (HH:MM) to Dragon 9 hour & minute
 */
export function convertGregorianToDragon9(gregorianHours: number, gregorianMinutes: number): { d9Hour: number; d9Minute: number; isIntermission: boolean; phase: string } {
  const totalMins = (gregorianHours * 60 + gregorianMinutes) % 1440;
  
  if (totalMins >= 702 && totalMins < 720) {
    return {
      d9Hour: 13,
      d9Minute: totalMins - 702,
      isIntermission: true,
      phase: 'Midday Zenith Intermission (18m)',
    };
  }
  
  if (totalMins >= 1422) {
    return {
      d9Hour: 26,
      d9Minute: totalMins - 1422,
      isIntermission: true,
      phase: 'Midnight Harmonic Reset (18m)',
    };
  }

  if (totalMins < 702) {
    const hour = Math.floor(totalMins / 54) + 1;
    const minute = totalMins % 54;
    return { d9Hour: hour, d9Minute: minute, isIntermission: false, phase: `Morning Harmonic Cycle (H${hour}/26)` };
  } else {
    const p2 = totalMins - 720;
    const hour = 14 + Math.floor(p2 / 54);
    const minute = p2 % 54;
    return { d9Hour: hour, d9Minute: minute, isIntermission: false, phase: `Evening Harmonic Cycle (H${hour}/26)` };
  }
}
