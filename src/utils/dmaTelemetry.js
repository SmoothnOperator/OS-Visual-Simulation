/**
 * Shared DMA telemetry calculations and theoretical mode specifications.
 * Keeps HardwareGaugesCluster and DmaAnalyticsPanel synchronized.
 */

export const DMA_MODES_META = [
  {
    id: 'burst',
    name: 'Burst Mode',
    shortName: 'Burst',
    policy: 'Continuous Bus Lock',
    useCase: 'Bulk NVMe / GPU / Framebuffer blocks',
    accent: 'var(--accent-red)',
    badgeClass: 'badge-red',
    note: 'Highest single-shot throughput, 0% concurrent CPU bus access.'
  },
  {
    id: 'stealing',
    name: 'Cycle Stealing',
    shortName: 'Cycle Steal',
    policy: '1-Cycle Interleaved Arbitration',
    useCase: 'Balanced real-time audio / network I/O',
    accent: 'var(--accent-amber)',
    badgeClass: 'badge-amber',
    note: 'Alternates bus ownership so CPU never starves.'
  },
  {
    id: 'transparent',
    name: 'Transparent Mode',
    shortName: 'Transparent',
    policy: 'CPU Internal-Cycle Stealth',
    useCase: 'Compute-bound ALU/FPU + background I/O',
    accent: 'var(--accent-green)',
    badgeClass: 'badge-green',
    note: 'Zero CPU stalls; constrained by available CPU idle-bus windows.'
  }
];

export function getPcieMultiplier(pcieGen = 'gen4') {
  if (pcieGen === 'gen5') return 2;
  if (pcieGen === 'legacy') return 0.5;
  return 1;
}

export function computeDmaTickTelemetry({
  mode,
  busOwner = '',
  transferredBytes = 0,
  blockSize = 16,
  currentClock = 0,
  stressInjected = false,
  pcieGen = 'gen4'
}) {
  let busSaturation = 0;
  if (stressInjected) {
    busSaturation = 98;
  } else if (busOwner.includes('DMA')) {
    if (mode === 'burst') busSaturation = 96;
    else if (mode === 'stealing') busSaturation = (currentClock % 2 === 1) ? 36 : 10;
    else if (mode === 'transparent') busSaturation = 12;
  } else {
    busSaturation = mode === 'burst' ? 5 : 8;
  }

  let bandwidthNum = 0;
  let bandwidthPct = 0;
  const multiplier = getPcieMultiplier(pcieGen);
  const maxBwNum = 3.2 * multiplier;
  const maxBw = maxBwNum.toFixed(2);

  if (busOwner.includes('DMA') && transferredBytes < blockSize) {
    if (mode === 'burst') {
      bandwidthNum = 2.84 * multiplier;
      bandwidthPct = 88;
    } else if (mode === 'stealing') {
      bandwidthNum = 0.48 * multiplier;
      bandwidthPct = 25;
    } else if (mode === 'transparent') {
      bandwidthNum = 1.92 * multiplier;
      bandwidthPct = 65;
    }
  } else if (transferredBytes >= blockSize) {
    bandwidthNum = maxBwNum;
    bandwidthPct = 100;
  }

  return {
    busSaturation,
    bandwidthGb: bandwidthNum.toFixed(2),
    bandwidthNum,
    bandwidthPct,
    maxBw
  };
}

export function computeModeProjection(modeId, blockSize, pcieGen = 'gen4') {
  const n = Math.max(1, Number(blockSize) || 16);
  const multiplier = getPcieMultiplier(pcieGen);

  if (modeId === 'burst') {
    return {
      totalClocks: n,
      cpuStalls: n,
      cpuWork: 0,
      cpuUtilPct: 0,
      bytesPerClock: '1.00',
      peakBandwidthGb: (2.84 * multiplier).toFixed(2)
    };
  }

  if (modeId === 'stealing') {
    const totalClocks = 2 * n - 1;
    const cpuWork = Math.max(0, n - 1);
    const cpuUtilPct = Math.round((cpuWork / totalClocks) * 100);
    return {
      totalClocks,
      cpuStalls: n,
      cpuWork,
      cpuUtilPct,
      bytesPerClock: (n / totalClocks).toFixed(2),
      peakBandwidthGb: (0.48 * multiplier).toFixed(2)
    };
  }

  return {
    totalClocks: n,
    cpuStalls: 0,
    cpuWork: n,
    cpuUtilPct: 100,
    bytesPerClock: '1.00*',
    peakBandwidthGb: (1.92 * multiplier).toFixed(2)
  };
}
