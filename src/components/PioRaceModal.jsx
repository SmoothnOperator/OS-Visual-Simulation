import React, { useState, useEffect, useRef } from 'react';
import { X, Play, RotateCcw, Award, FastForward } from 'lucide-react';
import { soundFx } from '../utils/audioSynthesizer';

const PIO_OPCODES = [
  'IN AL, [0x01F7]      ; Poll Disk Status Port',
  'TEST AL, 0x08        ; Check Data Request (DRQ) Bit',
  'JZ 0x0400            ; Busy-wait: Jump if Not Ready',
  'IN AL, [0x01F0]      ; Read 1 Byte from Data Port into Register AL',
  'MOV [ES:DI], AL      ; Write Byte from AL into RAM Destination',
  'INC DI               ; Increment RAM Destination Pointer',
  'DEC CX               ; Decrement Byte Counter',
  'JNZ 0x0400           ; Loop until all bytes transferred'
];

export default function PioRaceModal({ onClose }) {
  const [workloadKb, setWorkloadKb] = useState(64);
  const [isRacing, setIsRacing] = useState(false);
  const [raceFinished, setRaceFinished] = useState(false);
  const [raceState, setRaceState] = useState({
    pioProgress: 0,
    dmaProgress: 0,
    pioOpIndex: 0,
    pioFps: 60
  });

  const timerRef = useRef(null);
  const dmaCelebratedRef = useRef(false);

  const totalBytes = workloadKb * 1024;
  const theoreticalPioTotalCycles = totalBytes * 24;
  const theoreticalDmaTotalCycles = totalBytes * 1 + 8;
  const theoreticalSpeedup = (theoreticalPioTotalCycles / theoreticalDmaTotalCycles).toFixed(1);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (!isRacing) return;

    timerRef.current = setInterval(() => {
      setRaceState((prev) => {
        const nextDma = Math.min(100, prev.dmaProgress + 4.2);
        const nextPio = Math.min(100, prev.pioProgress + 0.48);
        return {
          pioProgress: nextPio,
          dmaProgress: nextDma,
          pioOpIndex: (prev.pioOpIndex + 1) % PIO_OPCODES.length,
          pioFps: nextPio < 100 ? Math.floor(Math.random() * 3) : 60
        };
      });
    }, 50);

    return () => clearInterval(timerRef.current);
  }, [isRacing]);

  useEffect(() => {
    if (isRacing && raceState.dmaProgress >= 100 && !dmaCelebratedRef.current) {
      dmaCelebratedRef.current = true;
      try { soundFx.playCacheHit(); } catch (e) {}
    }
    if (isRacing && raceState.pioProgress >= 100) {
      setIsRacing(false);
      setRaceFinished(true);
    }
  }, [isRacing, raceState.dmaProgress, raceState.pioProgress]);

  const resetRace = () => {
    setIsRacing(false);
    clearInterval(timerRef.current);
    dmaCelebratedRef.current = false;
    setRaceFinished(false);
    setRaceState({
      pioProgress: 0,
      dmaProgress: 0,
      pioOpIndex: 0,
      pioFps: 60
    });
    try { soundFx.playClick(); } catch (e) {}
  };

  const startRace = () => {
    clearInterval(timerRef.current);
    dmaCelebratedRef.current = false;
    setRaceFinished(false);
    setRaceState({
      pioProgress: 0,
      dmaProgress: 0,
      pioOpIndex: 0,
      pioFps: 0
    });
    setIsRacing(true);
    try { soundFx.playClick(); } catch (e) {}
  };

  const instantBenchmark = () => {
    setIsRacing(false);
    clearInterval(timerRef.current);
    dmaCelebratedRef.current = true;
    setRaceState({
      pioProgress: 100,
      dmaProgress: 100,
      pioOpIndex: 0,
      pioFps: 60
    });
    setRaceFinished(true);
    try { soundFx.playCacheHit(); } catch (e) {}
  };

  const { pioProgress, dmaProgress, pioOpIndex, pioFps } = raceState;
  const pioCycles = Math.round((pioProgress / 100) * theoreticalPioTotalCycles);
  const dmaCycles = Math.round((dmaProgress / 100) * theoreticalDmaTotalCycles);
  const pioBytesDone = Math.round((pioProgress / 100) * totalBytes);
  const dmaBytesDone = Math.round((dmaProgress / 100) * totalBytes);
  const cyclesSaved = Math.max(0, pioCycles - dmaCycles);

  return (
    <div className="cpu-xray-modal-backdrop" onClick={onClose}>
      <div
        className="cpu-xray-dialog"
        style={{ maxWidth: '980px', width: '95%' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="xray-header" style={{ borderBottomColor: '#f59e0b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.75rem' }}>🏎️</span>
            <div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.01em' }}>
                Head-to-Head Architectural Race: Programmed I/O vs. DMA
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Empirical Hardware Benchmark: Measuring CPU Starvation, Latency, and Throughput
              </div>
            </div>
          </div>
          <button type="button" className="xray-close-btn" onClick={onClose} title="Close Race Benchmark (ESC)" aria-label="Close PIO vs DMA Race modal">
            <X size={16} />
          </button>
        </div>

        {/* WORKLOAD CONFIGURATION STRIP */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          padding: '0.75rem 1rem',
          background: 'rgba(0, 0, 0, 0.4)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '8px',
          margin: '0.75rem 0 1rem 0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>WORKLOAD:</span>
            {[16, 64, 256].map((kb) => (
              <button
                key={kb}
                disabled={isRacing}
                onClick={() => { setWorkloadKb(kb); resetRace(); }}
                style={{
                  padding: '0.3rem 0.75rem',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  borderRadius: '4px',
                  border: workloadKb === kb ? '1px solid var(--accent-cyan)' : '1px solid var(--border-subtle)',
                  background: workloadKb === kb ? 'rgba(0, 210, 255, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                  color: workloadKb === kb ? '#ffffff' : 'var(--text-muted)',
                  cursor: isRacing ? 'not-allowed' : 'pointer'
                }}
              >
                {kb} KB Block
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              className="btn btn-primary"
              style={{ padding: '0.45rem 1.15rem', fontSize: '0.8rem', fontWeight: 800, background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
              onClick={startRace}
              disabled={isRacing}
            >
              <Play size={14} style={{ marginRight: '0.35rem' }} />
              {isRacing ? 'RACE IN PROGRESS...' : 'START BENCHMARK RACE'}
            </button>

            <button
              className="btn btn-secondary"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.78rem' }}
              onClick={instantBenchmark}
            >
              <FastForward size={14} style={{ marginRight: '0.35rem' }} /> Instant
            </button>

            <button
              className="btn btn-secondary"
              style={{ padding: '0.45rem 0.75rem', fontSize: '0.78rem' }}
              onClick={resetRace}
              title="Reset Race"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* SIDE-BY-SIDE LANES GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          {/* LANE A: PROGRAMMED I/O */}
          <div style={{
            background: 'rgba(244, 63, 94, 0.05)',
            border: '1px solid rgba(244, 63, 94, 0.35)',
            borderRadius: '8px',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.92rem', fontWeight: 900, color: '#f43f5e' }}>
                LANE A: Programmed I/O (CPU Polling)
              </span>
              <span className="badge-status badge-red" style={{ fontSize: '0.65rem' }}>
                {isRacing && dmaProgress >= 100 && pioProgress < 100
                  ? '⚠️ CPU 100% STARVED'
                  : isRacing
                  ? 'CPU BUSY-WAITING'
                  : pioProgress >= 100
                  ? 'COMPLETED'
                  : 'READY'}
              </span>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', marginBottom: '0.25rem', fontFamily: 'var(--font-mono)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Progress ({pioBytesDone.toLocaleString()} / {totalBytes.toLocaleString()} B):</span>
                <span style={{ color: '#f43f5e', fontWeight: 800 }}>{pioProgress.toFixed(1)}%</span>
              </div>
              <div className="progress-bar-track" style={{ height: '8px' }}>
                <div
                  className="progress-bar-fill"
                  style={{ width: `${pioProgress}%`, background: '#f43f5e', transition: 'width 0.05s linear' }}
                />
              </div>
            </div>

            <div style={{
              background: 'rgba(0, 0, 0, 0.6)',
              border: '1px solid rgba(244, 63, 94, 0.25)',
              borderRadius: '6px',
              padding: '0.5rem 0.75rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem'
            }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.62rem', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                Active CPU Micro-Op Loop (24 Clocks/Byte):
              </div>
              <div style={{ color: '#fca5a5', fontWeight: 800 }}>
                {isRacing ? PIO_OPCODES[pioOpIndex] : 'POLL_LOOP: IN AL, [PORT] -> MOV [DI], AL'}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.75rem' }}>
              <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.64rem' }}>CPU Active for User Code:</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#f43f5e' }}>
                  {isRacing || pioProgress >= 100 ? '0.0%' : '100%'}
                </div>
                <div style={{ color: '#fca5a5', fontSize: '0.62rem' }}>CPU frozen in polling loop</div>
              </div>

              <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.64rem' }}>User App UI Framerate:</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: isRacing ? '#f43f5e' : '#10b981' }}>
                  {isRacing ? `${pioFps} FPS` : '60 FPS'}
                </div>
                <div style={{ color: isRacing ? '#fca5a5' : 'var(--text-muted)', fontSize: '0.62rem' }}>
                  {isRacing ? 'Frozen / UI Stutter' : 'Normal responsive state'}
                </div>
              </div>
            </div>

            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)' }}>
              <span>CPU Cycles Spent:</span>
              <span style={{ color: '#f43f5e', fontWeight: 800 }}>{pioCycles.toLocaleString()} Clocks</span>
            </div>
          </div>

          {/* LANE B: DMA CONTROLLER */}
          <div style={{
            background: 'rgba(0, 210, 255, 0.05)',
            border: '1px solid rgba(0, 210, 255, 0.35)',
            borderRadius: '8px',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.92rem', fontWeight: 900, color: 'var(--accent-cyan)' }}>
                LANE B: DMA Controller (Intel 8237)
              </span>
              <span className={`badge-status ${dmaProgress >= 100 ? 'badge-green' : isRacing ? 'badge-cyan' : 'badge-blue'}`} style={{ fontSize: '0.65rem' }}>
                {dmaProgress >= 100 ? '🏆 WINNER (IRQ FIRED)' : isRacing ? 'HARDWARE STREAMING' : 'READY'}
              </span>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', marginBottom: '0.25rem', fontFamily: 'var(--font-mono)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Progress ({dmaBytesDone.toLocaleString()} / {totalBytes.toLocaleString()} B):</span>
                <span style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>{dmaProgress.toFixed(1)}%</span>
              </div>
              <div className="progress-bar-track" style={{ height: '8px' }}>
                <div
                  className="progress-bar-fill"
                  style={{ width: `${dmaProgress}%`, background: 'var(--accent-cyan)', transition: 'width 0.05s linear' }}
                />
              </div>
            </div>

            <div style={{
              background: 'rgba(0, 0, 0, 0.6)',
              border: '1px solid rgba(0, 210, 255, 0.25)',
              borderRadius: '6px',
              padding: '0.5rem 0.75rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem'
            }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.62rem', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                Hardware Bus Action (1 Clock/Byte Direct Stream):
              </div>
              <div style={{ color: '#67e8f9', fontWeight: 800 }}>
                {dmaProgress >= 100
                  ? 'Terminal Count Reached! IRQ fired to CPU; Buffer Ready in RAM'
                  : isRacing
                  ? 'HOLD/HLDA Bus Master: 64-bit Direct Memory Stream'
                  : 'Coprocessor ready for autonomous block transfer'}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.75rem' }}>
              <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.64rem' }}>CPU Active for User Code:</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#10b981' }}>100%</div>
                <div style={{ color: '#6ee7b7', fontSize: '0.62rem' }}>Free to execute user threads</div>
              </div>

              <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.64rem' }}>User App UI Framerate:</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#10b981' }}>60 FPS</div>
                <div style={{ color: '#6ee7b7', fontSize: '0.62rem' }}>Silky smooth / zero stutter</div>
              </div>
            </div>

            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)' }}>
              <span>CPU Setup Overhead:</span>
              <span style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>8 Clocks Only</span>
            </div>
          </div>
        </div>

        {/* COMPARATIVE SCORECARD & VIVA PROOF */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.55)',
          border: '1px solid rgba(245, 158, 11, 0.35)',
          borderRadius: '8px',
          padding: '0.85rem 1rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Award size={16} /> Empirical Hardware Outcome: Why Modern OS Demands DMA
            </span>
            <span className="badge-status badge-amber" style={{ fontSize: '0.68rem' }}>
              {theoreticalSpeedup}x SPEEDUP FACTOR
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '0.6rem' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.45rem 0.65rem', borderRadius: '4px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
              <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)' }}>I/O Transfer Throughput:</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 900, color: 'var(--accent-cyan)' }}>{theoreticalSpeedup}x Faster</div>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Hardware streaming vs polling</div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.45rem 0.65rem', borderRadius: '4px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
              <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)' }}>CPU Cycles Saved:</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#10b981' }}>
                {raceFinished || dmaProgress >= 100 ? (theoreticalPioTotalCycles - theoreticalDmaTotalCycles).toLocaleString() : cyclesSaved.toLocaleString()}
              </div>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Available for user applications</div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.45rem 0.65rem', borderRadius: '4px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
              <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)' }}>CPU Availability:</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 900, color: '#10b981' }}>+98.5% Gain</div>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Zero polling starvation</div>
            </div>
          </div>

          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4, borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '0.5rem' }}>
            <strong>Faculty Viva Insight:</strong> Programmed I/O forces the CPU to spend 24 clock cycles per byte checking hardware status bits (<code>IN AL, DX</code> / <code>TEST AL, 0x08</code>), completely starving user threads. The Intel 8237 DMA coprocessor accepts a single 8-cycle setup command, transfers the entire block autonomously via bus grant (<code>HLDA=1</code>), and notifies the OS kernel via a hardware interrupt (<code>IRQ</code>) when complete.
          </div>
        </div>
      </div>
    </div>
  );
}
