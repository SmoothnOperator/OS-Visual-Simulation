import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, SkipForward, RotateCcw, Zap, ShieldCheck, Layers } from 'lucide-react';
import { soundFx } from '../utils/audioSynthesizer';

const IRQ_PHASES = [
  {
    step: 1,
    tag: 'TC=0 & BUS RELEASE',
    title: 'DMA Terminal Count & IRQ 14 Assertion',
    desc: 'Intel 8237 Byte Count reaches 0x0000. DMA drops HOLD=0 to yield the bus, CPU drops HLDA=0, and DMA pulls hardware IRQ 14 HIGH.',
    mode: 'USER (Ring 3)',
    cs: '0x001B',
    eip: '0x0440',
    esp: '0x8000',
    ifFlag: 1,
    hold: 0,
    irq14: 1,
    intr: 0,
    inta: 0,
    eoi: 0,
    stackItems: [],
    idtActive: false,
    pcbState: 'BLOCKED (Waiting on Disk DMA)',
    instr: 'ADD EAX, EBX        ; User Thread Executing'
  },
  {
    step: 2,
    tag: '8259 PIC ARBITRATION',
    title: 'PIC Prioritizes IRQ 14 & Raises INTR',
    desc: 'The Intel 8259A Programmable Interrupt Controller masks lower priorities, sets In-Service bit ISR[14]=1, and asserts INTR=1 to the CPU.',
    mode: 'USER (Ring 3)',
    cs: '0x001B',
    eip: '0x0444',
    esp: '0x8000',
    ifFlag: 1,
    hold: 0,
    irq14: 1,
    intr: 1,
    inta: 0,
    eoi: 0,
    stackItems: [],
    idtActive: false,
    pcbState: 'BLOCKED (Waiting on Disk DMA)',
    instr: 'MOV ECX, [0x0900]   ; Finishing Current Instruction'
  },
  {
    step: 3,
    tag: 'INTA VECTOR FETCH',
    title: 'CPU Checks IF=1 & Pulses INTA Acknowledge',
    desc: 'At instruction boundary, CPU sees INTR=1 and IF=1. CPU pulses INTA low twice and reads Interrupt Vector 0x2E (INT 46) off the Data Bus.',
    mode: 'TRANSITION → RING 0',
    cs: '0x001B',
    eip: '0x0444',
    esp: '0x8000',
    ifFlag: 1,
    hold: 0,
    irq14: 1,
    intr: 1,
    inta: 1,
    eoi: 0,
    stackItems: [],
    idtActive: false,
    pcbState: 'BLOCKED (Waiting on Disk DMA)',
    instr: '[HW_CYCLE] INTA ← 1 ; Vector 0x2E Latched'
  },
  {
    step: 4,
    tag: 'CONTEXT SAVE (PUSH)',
    title: 'Push EFLAGS, CS, and Return EIP onto Kernel Stack',
    desc: 'Hardware atomically pushes EFLAGS, CS (0x001B), and next EIP (0x0444) onto the Kernel Stack, and clears IF=0 to prevent nested preemption.',
    mode: 'KERNEL (Ring 0)',
    cs: '0x0008',
    eip: '0x0444',
    esp: '0x7FF4',
    ifFlag: 0,
    hold: 0,
    irq14: 1,
    intr: 0,
    inta: 0,
    eoi: 0,
    stackItems: [
      { addr: '0x7FFC', label: 'EFLAGS', val: '0x00000246' },
      { addr: '0x7FF8', label: 'USER CS', val: '0x001B' },
      { addr: '0x7FF4', label: 'RET EIP', val: '0x0444' }
    ],
    idtActive: false,
    pcbState: 'BLOCKED (Waiting on Disk DMA)',
    instr: '[HW_PUSH] SS:ESP ← EFLAGS, CS, EIP (IF ← 0)'
  },
  {
    step: 5,
    tag: 'IDT VECTOR LOOKUP',
    title: 'Jump via IDT[0x2E] to DMA Driver ISR',
    desc: 'CPU indexes Interrupt Descriptor Table entry 0x2E (offset 0x2E × 8) and loads CS:EIP with kernel handler 0x0008:0xF0001A20 (nvme_dma_isr).',
    mode: 'KERNEL (Ring 0)',
    cs: '0x0008',
    eip: '0xF0001A20',
    esp: '0x7FF4',
    ifFlag: 0,
    hold: 0,
    irq14: 1,
    intr: 0,
    inta: 0,
    eoi: 0,
    stackItems: [
      { addr: '0x7FFC', label: 'EFLAGS', val: '0x00000246' },
      { addr: '0x7FF8', label: 'USER CS', val: '0x001B' },
      { addr: '0x7FF4', label: 'RET EIP', val: '0x0444' }
    ],
    idtActive: true,
    pcbState: 'BLOCKED (Waiting on Disk DMA)',
    instr: 'JMP [IDT + 0x2E*8]  ; Enter nvme_dma_isr()'
  },
  {
    step: 6,
    tag: 'OS KERNEL ISR',
    title: 'Wake Blocked I/O Process & Mark RAM Valid',
    desc: 'Kernel ISR validates checksums for RAM[0x8000+], marks the DMA buffer ready, and moves Process PID=42 from BLOCKED queue to READY queue.',
    mode: 'KERNEL (Ring 0)',
    cs: '0x0008',
    eip: '0xF0001A48',
    esp: '0x7FF4',
    ifFlag: 0,
    hold: 0,
    irq14: 0,
    intr: 0,
    inta: 0,
    eoi: 0,
    stackItems: [
      { addr: '0x7FFC', label: 'EFLAGS', val: '0x00000246' },
      { addr: '0x7FF8', label: 'USER CS', val: '0x001B' },
      { addr: '0x7FF4', label: 'RET EIP', val: '0x0444' }
    ],
    idtActive: true,
    pcbState: 'READY (Buffer 0x8000+ Validated)',
    instr: 'CALL wake_process(PID=42) ; Mark PCB READY'
  },
  {
    step: 7,
    tag: 'PIC EOI SIGNAL',
    title: 'Send End-of-Interrupt (EOI = 0x20) to PIC',
    desc: 'Before returning, the ISR writes 0x20 to PIC port 0x20 (OUT 0x20, 0x20), clearing ISR[14] so future disk interrupts can be serviced.',
    mode: 'KERNEL (Ring 0)',
    cs: '0x0008',
    eip: '0xF0001A62',
    esp: '0x7FF4',
    ifFlag: 0,
    hold: 0,
    irq14: 0,
    intr: 0,
    inta: 0,
    eoi: 1,
    stackItems: [
      { addr: '0x7FFC', label: 'EFLAGS', val: '0x00000246' },
      { addr: '0x7FF8', label: 'USER CS', val: '0x001B' },
      { addr: '0x7FF4', label: 'RET EIP', val: '0x0444' }
    ],
    idtActive: false,
    pcbState: 'READY (Buffer 0x8000+ Validated)',
    instr: 'OUT 0x20, 0x20      ; Clear 8259 PIC ISR Bit 14'
  },
  {
    step: 8,
    tag: 'IRET CONTEXT RESTORE',
    title: 'Execute IRET & Resume User Program Seamlessly',
    desc: 'IRET pops EIP (0x0444), CS (0x001B), and EFLAGS (restoring IF=1). ESP resets to 0x8000 and the user program continues with zero lost state.',
    mode: 'USER (Ring 3)',
    cs: '0x001B',
    eip: '0x0444',
    esp: '0x8000',
    ifFlag: 1,
    hold: 0,
    irq14: 0,
    intr: 0,
    inta: 0,
    eoi: 0,
    stackItems: [],
    idtActive: false,
    pcbState: 'RUNNING / READY (I/O Complete)',
    instr: 'IRET → Resume User Thread at 0x001B:0x0444'
  }
];

export default function IrqContextModal({ blockSize = 16, onClose }) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const timerRef = useRef(null);

  const current = IRQ_PHASES[phaseIdx];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (!isAutoPlaying) return;
    timerRef.current = setInterval(() => {
      setPhaseIdx((prev) => {
        if (prev >= IRQ_PHASES.length - 1) {
          setIsAutoPlaying(false);
          try { soundFx.playCacheHit(); } catch (e) {}
          return prev;
        }
        try { soundFx.playClockTick(); } catch (e) {}
        return prev + 1;
      });
    }, 1350);
    return () => clearInterval(timerRef.current);
  }, [isAutoPlaying]);

  const stepNext = () => {
    setIsAutoPlaying(false);
    setPhaseIdx((prev) => {
      const next = prev < IRQ_PHASES.length - 1 ? prev + 1 : 0;
      try {
        if (next === IRQ_PHASES.length - 1) soundFx.playCacheHit();
        else soundFx.playClick();
      } catch (e) {}
      return next;
    });
  };

  const resetTrace = () => {
    setIsAutoPlaying(false);
    clearInterval(timerRef.current);
    setPhaseIdx(0);
    try { soundFx.playClick(); } catch (e) {}
  };

  const toggleAuto = () => {
    if (phaseIdx >= IRQ_PHASES.length - 1 && !isAutoPlaying) {
      setPhaseIdx(0);
    }
    setIsAutoPlaying(!isAutoPlaying);
    try { soundFx.playClick(); } catch (e) {}
  };

  const isKernel = current.mode.includes('KERNEL');

  return (
    <div className="cpu-xray-modal-backdrop" onClick={onClose}>
      <div
        className="cpu-xray-dialog"
        style={{ maxWidth: '1040px', width: '96%' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="xray-header" style={{ borderBottomColor: 'var(--accent-cyan)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Zap size={24} color="var(--accent-cyan)" />
            <div>
              <div style={{ fontSize: '1.12rem', fontWeight: 800, color: '#ffffff' }}>
                Hardware Interrupt (IRQ 14) &amp; Kernel ISR Context-Switch Visualizer
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Post-DMA Hardware-to-OS Handoff ({blockSize}-Byte Block Complete): 8259 PIC &rarr; IDT Lookup &rarr; Kernel Stack Frame &rarr; IRET
              </div>
            </div>
          </div>
          <button type="button" className="xray-close-btn" onClick={onClose} title="Close IRQ Visualizer (ESC)" aria-label="Close IRQ Visualizer modal">
            <X size={16} />
          </button>
        </div>

        {/* CONTROL BAR & 8-PHASE STEPPER */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem',
          padding: '0.75rem 1rem',
          background: 'rgba(0, 0, 0, 0.4)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '8px',
          margin: '0.75rem 0'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <span className="badge-status badge-cyan" style={{ fontSize: '0.72rem', fontWeight: 800 }}>
                PHASE {current.step} OF {IRQ_PHASES.length}
              </span>
              <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#ffffff' }}>
                {current.title}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <button
                className="btn btn-primary"
                style={{ padding: '0.4rem 0.9rem', fontSize: '0.78rem', fontWeight: 800 }}
                onClick={stepNext}
              >
                <SkipForward size={14} style={{ marginRight: '0.3rem' }} />
                {phaseIdx >= IRQ_PHASES.length - 1 ? 'Restart Trace' : 'Next Phase'}
              </button>
              <button
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem', borderColor: isAutoPlaying ? '#f43f5e' : 'var(--accent-blue)' }}
                onClick={toggleAuto}
              >
                {isAutoPlaying ? <><Pause size={14} style={{ marginRight: '0.3rem' }} /> Pause</> : <><Play size={14} style={{ marginRight: '0.3rem' }} /> Auto-Trace</>}
              </button>
              <button
                className="btn btn-secondary"
                style={{ padding: '0.4rem 0.7rem', fontSize: '0.78rem' }}
                onClick={resetTrace}
                title="Reset to Phase 1"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          {/* 8 CLICKABLE PHASE PILLS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '0.35rem' }}>
            {IRQ_PHASES.map((p, idx) => {
              const active = idx === phaseIdx;
              const done = idx < phaseIdx;
              return (
                <button
                  key={p.step}
                  onClick={() => { setIsAutoPlaying(false); setPhaseIdx(idx); }}
                  style={{
                    padding: '0.32rem 0.25rem',
                    fontSize: '0.62rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-mono)',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    border: active ? '1px solid var(--accent-cyan)' : done ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-subtle)',
                    background: active ? 'rgba(0, 210, 255, 0.22)' : done ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                    color: active ? '#ffffff' : done ? '#6ee7b7' : 'var(--text-muted)',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap'
                  }}
                  title={p.title}
                >
                  {p.step}. {p.tag.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-COLUMN HARDWARE-TO-OS PIPELINE GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr 1fr', gap: '0.85rem', marginBottom: '0.85rem' }}>
          {/* COLUMN 1: HARDWARE SIGNAL LINES & 8259 PIC */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid rgba(0, 82, 255, 0.3)',
            borderRadius: '8px',
            padding: '0.85rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.55rem'
          }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.35rem' }}>
              1. Hardware Interrupt Signals (PIC 8259)
            </div>

            {[
              { label: 'DMA HOLD / HLDA', val: '0 (BUS RELEASED)', active: false, color: '#6ee7b7' },
              { label: 'IRQ 14 (Disk Channel)', val: current.irq14 ? '1 (HIGH - ASSERTED)' : '0 (CLEARED)', active: current.irq14 === 1, color: '#f59e0b' },
              { label: '8259 PIC → CPU INTR', val: current.intr ? '1 (INTR ACTIVE • VEC 0x2E)' : '0 (IDLE)', active: current.intr === 1, color: '#00d2ff' },
              { label: 'CPU → PIC INTA', val: current.inta ? '0 (ACK PULSE • LATCHED)' : '1 (INACTIVE)', active: current.inta === 1, color: '#c084fc' },
              { label: 'PIC EOI (Port 0x20)', val: current.eoi ? '0x20 WRITTEN (ISR CLEARED)' : 'PENDING / IDLE', active: current.eoi === 1, color: '#10b981' }
            ].map((sig) => (
              <div
                key={sig.label}
                style={{
                  background: sig.active ? 'rgba(0, 210, 255, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                  border: sig.active ? `1px solid ${sig.color}` : '1px solid var(--border-subtle)',
                  borderRadius: '5px',
                  padding: '0.42rem 0.6rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem'
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>{sig.label}</span>
                <span style={{ color: sig.active ? sig.color : 'var(--text-secondary)', fontWeight: 800 }}>{sig.val}</span>
              </div>
            ))}
          </div>

          {/* COLUMN 2: CPU PRIVILEGE RING, REGISTERS & IDT */}
          <div style={{
            background: isKernel ? 'rgba(192, 132, 252, 0.08)' : 'rgba(0, 210, 255, 0.05)',
            border: isKernel ? '1px solid rgba(192, 132, 252, 0.45)' : '1px solid rgba(0, 210, 255, 0.35)',
            borderRadius: '8px',
            padding: '0.85rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.35rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#ffffff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                2. CPU Privilege &amp; IDT Vector
              </span>
              <span className={`badge-status ${isKernel ? 'badge-purple' : 'badge-cyan'}`} style={{ fontSize: '0.64rem' }}>
                {current.mode}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem', fontFamily: 'var(--font-mono)', fontSize: '0.74rem' }}>
              <div style={{ background: 'rgba(0,0,0,0.45)', padding: '0.45rem', borderRadius: '5px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Code Segment (CS)</div>
                <div style={{ fontWeight: 900, color: isKernel ? '#c084fc' : 'var(--accent-cyan)', fontSize: '0.92rem' }}>{current.cs}</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.45)', padding: '0.45rem', borderRadius: '5px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Inst Pointer (EIP)</div>
                <div style={{ fontWeight: 900, color: isKernel ? '#c084fc' : 'var(--accent-cyan)', fontSize: '0.92rem' }}>{current.eip}</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.45)', padding: '0.45rem', borderRadius: '5px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Stack Ptr (ESP)</div>
                <div style={{ fontWeight: 900, color: '#fbbf24', fontSize: '0.92rem' }}>{current.esp}</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.45)', padding: '0.45rem', borderRadius: '5px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>EFLAGS (IF Bit)</div>
                <div style={{ fontWeight: 900, color: current.ifFlag ? '#10b981' : '#f43f5e', fontSize: '0.92rem' }}>
                  IF = {current.ifFlag} ({current.ifFlag ? 'Enabled' : 'Masked'})
                </div>
              </div>
            </div>

            {/* IDT TABLE ENTRY */}
            <div style={{
              background: current.idtActive ? 'rgba(192, 132, 252, 0.16)' : 'rgba(0, 0, 0, 0.5)',
              border: current.idtActive ? '1px solid #c084fc' : '1px solid var(--border-subtle)',
              borderRadius: '6px',
              padding: '0.5rem 0.65rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.62rem', marginBottom: '0.2rem' }}>
                <span>IDT GATE ENTRY [VECTOR 0x2E]</span>
                <span style={{ color: current.idtActive ? '#e9d5ff' : 'var(--text-muted)' }}>
                  {current.idtActive ? '● DISPATCHED' : 'STANDBY'}
                </span>
              </div>
              <div style={{ color: '#e9d5ff', fontWeight: 800 }}>
                0x2E &rarr; 0x0008:0xF0001A20 (nvme_dma_isr)
              </div>
            </div>

            {/* CURRENT EXECUTING OP */}
            <div style={{
              background: 'rgba(0, 0, 0, 0.65)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '6px',
              padding: '0.45rem 0.65rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              color: '#67e8f9',
              fontWeight: 800
            }}>
              &gt; {current.instr}
            </div>
          </div>

          {/* COLUMN 3: KERNEL STACK FRAME & OS SCHEDULER PCB */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
            padding: '0.85rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem'
          }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Layers size={14} /> 3. Kernel Stack &amp; OS PCB
            </div>

            {/* STACK VISUALIZER */}
            <div style={{
              flex: 1,
              background: 'rgba(0, 0, 0, 0.5)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '6px',
              padding: '0.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
              minHeight: '132px'
            }}>
              <div style={{ fontSize: '0.64rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', display: 'flex', justifyContent: 'space-between' }}>
                <span>KERNEL STACK (SS:ESP)</span>
                <span style={{ color: '#fbbf24' }}>TOP: {current.esp}</span>
              </div>

              {current.stackItems.length === 0 ? (
                <div style={{ margin: 'auto', fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', fontStyle: 'italic' }}>
                  {current.step === 8
                    ? 'Frame Popped by IRET — Stack Restored (0x8000)'
                    : 'Stack Clean — Waiting for Context Push'}
                </div>
              ) : (
                current.stackItems.map((item) => (
                  <div
                    key={item.addr}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '0.32rem 0.5rem',
                      background: 'rgba(245, 158, 11, 0.14)',
                      border: '1px solid rgba(245, 158, 11, 0.45)',
                      borderRadius: '4px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem'
                    }}
                  >
                    <span style={{ color: '#fde68a', fontWeight: 800 }}>{item.addr} [{item.label}]</span>
                    <span style={{ color: '#ffffff', fontWeight: 800 }}>{item.val}</span>
                  </div>
                ))
              )}
            </div>

            {/* PROCESS CONTROL BLOCK (OS SCHEDULER) */}
            <div style={{
              background: current.pcbState.includes('READY') ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.1)',
              border: current.pcbState.includes('READY') ? '1px solid #10b981' : '1px solid rgba(245, 158, 11, 0.35)',
              borderRadius: '6px',
              padding: '0.5rem 0.65rem'
            }}>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.18rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <ShieldCheck size={12} /> OS Kernel Process Table (PID = 42)
              </div>
              <div style={{ fontSize: '0.76rem', fontWeight: 900, color: current.pcbState.includes('READY') ? '#6ee7b7' : '#fde68a', fontFamily: 'var(--font-mono)' }}>
                {current.pcbState}
              </div>
            </div>
          </div>
        </div>

        {/* EXPLANATION & VIVA INSIGHT FOOTER */}
        <div style={{
          background: 'rgba(0, 0, 0, 0.55)',
          border: '1px solid rgba(0, 210, 255, 0.3)',
          borderRadius: '8px',
          padding: '0.75rem 1rem'
        }}>
          <div style={{ fontSize: '0.82rem', color: '#ffffff', marginBottom: '0.4rem', lineHeight: 1.45 }}>
            <strong style={{ color: 'var(--accent-cyan)' }}>Phase {current.step} Hardware Event:</strong> {current.desc}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.4rem' }}>
            <strong>Faculty Viva Insight:</strong> Hardware interrupts bridge asynchronous silicon transfers (DMA) with synchronous OS scheduling. Saving <code>EFLAGS</code>, <code>CS</code>, and <code>EIP</code> onto the kernel stack ensures the interrupted user thread resumes at the exact next instruction without knowing a hardware disk driver executed in between.
          </div>
        </div>
      </div>
    </div>
  );
}
