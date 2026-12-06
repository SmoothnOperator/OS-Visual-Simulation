import React, { useState } from 'react';
import { BarChart3, TrendingUp, CheckCircle2, Layers } from 'lucide-react';
import { DMA_MODES_META, computeModeProjection } from '../utils/dmaTelemetry';
import { soundFx } from '../utils/audioSynthesizer';

const SERIES_CONFIG = [
  { key: 'cpuUtilPct', label: 'CPU Active %', color: '#38bdf8' },
  { key: 'busSaturation', label: 'Bus Saturation %', color: '#f59e0b' },
  { key: 'progressPct', label: 'Transfer Progress %', color: '#10b981' }
];

export default function DmaAnalyticsPanel({
  mode,
  blockSize,
  pcieGen,
  currentClock,
  transferredBytes,
  cpuUtilization,
  telemetryHistory,
  measuredRuns,
  onSelectMode
}) {
  const [visibleSeries, setVisibleSeries] = useState({
    cpuUtilPct: true,
    busSaturation: true,
    progressPct: true
  });
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const toggleSeries = (key) => {
    try { soundFx.playClick(); } catch (e) {}
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Prevent turning off all series simultaneously
      if (!next.cpuUtilPct && !next.busSaturation && !next.progressPct) {
        return prev;
      }
      return next;
    });
  };

  // Chart dimensions
  const W = 560;
  const H = 190;
  const PAD_L = 38;
  const PAD_R = 16;
  const PAD_T = 16;
  const PAD_B = 28;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const points = telemetryHistory.slice(-24);
  const pointCount = points.length;

  const getX = (idx) => {
    if (pointCount <= 1) return PAD_L + plotW / 2;
    return PAD_L + (idx / (pointCount - 1)) * plotW;
  };

  const getY = (val) => {
    const clamped = Math.max(0, Math.min(100, Number(val) || 0));
    return PAD_T + plotH - (clamped / 100) * plotH;
  };

  const buildPolyline = (key) => {
    if (pointCount === 0) return '';
    return points
      .map((pt, idx) => `${getX(idx).toFixed(1)},${getY(pt[key]).toFixed(1)}`)
      .join(' ');
  };

  const buildAreaPath = (key) => {
    if (pointCount < 2) return '';
    const coords = points.map((pt, idx) => `${getX(idx).toFixed(1)},${getY(pt[key]).toFixed(1)}`);
    const lastX = getX(pointCount - 1).toFixed(1);
    const firstX = getX(0).toFixed(1);
    const bottomY = (PAD_T + plotH).toFixed(1);
    return `M ${firstX},${bottomY} L ${coords.join(' L ')} L ${lastX},${bottomY} Z`;
  };

  const inspectedPoint =
    hoveredIdx !== null && points[hoveredIdx]
      ? points[hoveredIdx]
      : pointCount > 0
      ? points[pointCount - 1]
      : null;

  const latestBw = inspectedPoint ? inspectedPoint.bandwidthGb : '0.00';
  const peakBus = points.length > 0 ? Math.max(...points.map((p) => p.busSaturation)) : 0;
  const currentThroughputRatio = currentClock > 0 ? (transferredBytes / currentClock).toFixed(2) : '0.00';

  return (
    <div className="dma-analytics-grid">
      {/* LEFT: REAL-TIME TELEMETRY SPARKLINE CHART */}
      <div className="glass-card card-hud-corner dma-analytics-card">
        <div className="card-heading" style={{ flexWrap: 'wrap', gap: '0.65rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={17} color="var(--accent-cyan)" />
            <span>Live Telemetry Curves</span>
          </div>
          <div className="series-toggle-row">
            {SERIES_CONFIG.map((s) => {
              const active = visibleSeries[s.key];
              return (
                <button
                  key={s.key}
                  type="button"
                  className={`series-toggle-pill ${active ? 'active' : ''}`}
                  style={{
                    borderColor: active ? s.color : 'var(--border-subtle)',
                    color: active ? s.color : 'var(--text-muted)'
                  }}
                  onClick={() => toggleSeries(s.key)}
                  title={`Toggle ${s.label} trace`}
                >
                  <span
                    className="series-dot"
                    style={{ background: active ? s.color : 'var(--text-muted)' }}
                  />
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="telemetry-chart-shell">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="telemetry-svg"
            role="img"
            aria-label="Real-time CPU Utilization, Bus Saturation, and Transfer Progress chart"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <defs>
              <linearGradient id="gradCpu" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="gradProgress" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal percentage gridlines */}
            {[0, 25, 50, 75, 100].map((pct) => {
              const y = getY(pct);
              return (
                <g key={pct}>
                  <line
                    x1={PAD_L}
                    y1={y}
                    x2={W - PAD_R}
                    y2={y}
                    stroke="rgba(148, 163, 184, 0.16)"
                    strokeDasharray={pct === 0 || pct === 100 ? undefined : '4 4'}
                    strokeWidth="1"
                  />
                  <text
                    x={PAD_L - 6}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="var(--text-muted)"
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                  >
                    {pct}%
                  </text>
                </g>
              );
            })}

            {/* Area fills */}
            {visibleSeries.cpuUtilPct && pointCount >= 2 && (
              <path d={buildAreaPath('cpuUtilPct')} fill="url(#gradCpu)" />
            )}
            {visibleSeries.progressPct && pointCount >= 2 && (
              <path d={buildAreaPath('progressPct')} fill="url(#gradProgress)" />
            )}

            {/* Polylines */}
            {SERIES_CONFIG.map((s) =>
              visibleSeries[s.key] && pointCount >= 2 ? (
                <polyline
                  key={s.key}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={buildPolyline(s.key)}
                />
              ) : null
            )}

            {/* Single-point markers + hover targets */}
            {points.map((pt, idx) => {
              const cx = getX(idx);
              const isSelected = hoveredIdx === idx || (hoveredIdx === null && idx === pointCount - 1);
              return (
                <g
                  key={pt.cycle}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  style={{ cursor: 'crosshair' }}
                >
                  {isSelected && (
                    <line
                      x1={cx}
                      y1={PAD_T}
                      x2={cx}
                      y2={PAD_T + plotH}
                      stroke="rgba(226, 232, 240, 0.3)"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                  )}
                  {SERIES_CONFIG.map((s) =>
                    visibleSeries[s.key] ? (
                      <circle
                        key={s.key}
                        cx={cx}
                        cy={getY(pt[s.key])}
                        r={isSelected ? 4.2 : 2.3}
                        fill={s.color}
                        stroke="var(--bg-base)"
                        strokeWidth={isSelected ? 1.5 : 0.8}
                      />
                    ) : null
                  )}
                  {/* Wide invisible hit column */}
                  <rect
                    x={cx - Math.max(8, plotW / Math.max(2, pointCount * 2))}
                    y={PAD_T}
                    width={Math.max(16, plotW / Math.max(1, pointCount))}
                    height={plotH}
                    fill="transparent"
                  />
                  {/* Cycle labels along bottom axis (sparse for readability) */}
                  {(idx === 0 || idx === pointCount - 1 || idx % 4 === 0) && (
                    <text
                      x={cx}
                      y={H - 8}
                      textAnchor="middle"
                      fill="var(--text-muted)"
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                    >
                      T{pt.cycle}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Empty state prompt */}
            {pointCount === 0 && (
              <text
                x={PAD_L + plotW / 2}
                y={PAD_T + plotH / 2}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="12"
                fontFamily="var(--font-main)"
              >
                Click "Start Transfer" or "Step Cycle" to plot live bus telemetry
              </text>
            )}
          </svg>
        </div>

        {/* Chart footer KPI readout */}
        <div className="telemetry-inspector-strip">
          <div className="inspector-chip">
            <span className="inspector-k">INSPECTING</span>
            <span className="inspector-v" style={{ color: 'var(--accent-cyan)' }}>
              {inspectedPoint ? `Cycle T${inspectedPoint.cycle}` : 'T0 (Idle)'}
            </span>
          </div>
          <div className="inspector-chip">
            <span className="inspector-k">CPU ACTIVE</span>
            <span className="inspector-v" style={{ color: '#38bdf8' }}>
              {inspectedPoint ? `${inspectedPoint.cpuUtilPct}%` : `${cpuUtilization}%`}
            </span>
          </div>
          <div className="inspector-chip">
            <span className="inspector-k">PEAK BUS</span>
            <span className="inspector-v" style={{ color: '#f59e0b' }}>
              {peakBus}%
            </span>
          </div>
          <div className="inspector-chip">
            <span className="inspector-k">LINK RATE</span>
            <span className="inspector-v" style={{ color: '#10b981' }}>
              {latestBw} GB/s ({currentThroughputRatio} B/clk)
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT: INTERACTIVE DMA MODE COMPARISON MATRIX */}
      <div className="glass-card card-hud-corner dma-analytics-card">
        <div className="card-heading" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart3 size={17} color="var(--accent-amber)" />
            <span>DMA Mode Comparison Matrix</span>
          </div>
          <span className="badge-status badge-blue" style={{ fontSize: '0.68rem' }}>
            {blockSize}B Block • Click row to switch
          </span>
        </div>

        <div className="matrix-table-wrap">
          <table className="dma-matrix-table">
            <thead>
              <tr>
                <th>Transfer Mode</th>
                <th>Total Clocks</th>
                <th>CPU Stalls</th>
                <th>CPU Active</th>
                <th>Rate (B/clk)</th>
              </tr>
            </thead>
            <tbody>
              {DMA_MODES_META.map((row) => {
                const proj = computeModeProjection(row.id, blockSize, pcieGen);
                const isActive = mode === row.id;
                const observed = measuredRuns?.[row.id];

                return (
                  <tr
                    key={row.id}
                    className={`matrix-row ${isActive ? 'matrix-row-active' : ''}`}
                    onClick={() => onSelectMode && onSelectMode(row.id)}
                    title={`${row.note} — Click to switch simulator to ${row.name}`}
                  >
                    <td>
                      <div className="matrix-mode-cell">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <span className="matrix-mode-name" style={{ color: row.accent }}>
                            {row.shortName}
                          </span>
                          {isActive && (
                            <span className="badge-status badge-blue" style={{ fontSize: '0.58rem', padding: '0.1rem 0.4rem' }}>
                              ACTIVE
                            </span>
                          )}
                          {observed && (
                            <span
                              className="matrix-measured-tag"
                              title={`Observed run for ${observed.blockSize}B: ${observed.clocks} clks, ${observed.cpuUtil}% CPU`}
                            >
                              <CheckCircle2 size={11} /> {observed.clocks}c
                            </span>
                          )}
                        </div>
                        <span className="matrix-mode-sub">{row.policy}</span>
                      </div>
                    </td>
                    <td className="mono-cell">{proj.totalClocks} clk</td>
                    <td className="mono-cell" style={{ color: proj.cpuStalls > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                      {proj.cpuStalls} clk
                    </td>
                    <td>
                      <div className="matrix-bar-cell">
                        <span className="mono-cell" style={{ color: row.accent, minWidth: '34px' }}>
                          {proj.cpuUtilPct}%
                        </span>
                        <div className="matrix-mini-track">
                          <div
                            className="matrix-mini-fill"
                            style={{
                              width: `${proj.cpuUtilPct}%`,
                              background: row.accent
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="mono-cell">{proj.bytesPerClock}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Architectural trade-off summary */}
        <div className="matrix-footer-callout">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.25rem' }}>
            <Layers size={14} color="var(--accent-cyan)" />
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>
              Architectural Trade-Off ({DMA_MODES_META.find((m) => m.id === mode)?.name})
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
            {DMA_MODES_META.find((m) => m.id === mode)?.note}{' '}
            <span style={{ color: 'var(--text-muted)' }}>
              Best fit: {DMA_MODES_META.find((m) => m.id === mode)?.useCase}.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
