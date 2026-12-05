import React from 'react';

const WIRES = {
  pc_mar:  { d: 'M 156 43 L 258 43', color: '#00d2ff', label: 'PC → MAR' },
  pc_inc:  { d: 'M 90 18 L 90 7 L 170 7 L 170 30 L 156 30', color: '#00d2ff', label: 'PC + 1' },
  ir_mar:  { d: 'M 156 105 L 208 105 L 208 55 L 258 55', color: '#f59e0b', label: 'Operand → MAR' },
  mar_ram: { d: 'M 410 43 L 706 43', color: '#f59e0b', label: 'ADDR BUS' },
  ram_mdr: { d: 'M 706 117 L 410 117', color: '#10b981', label: 'DATA BUS (READ)' },
  mdr_ram: { d: 'M 410 117 L 706 117', color: '#f59e0b', label: 'DATA BUS (WRITE)' },
  mdr_ir:  { d: 'M 258 117 L 156 117', color: '#00d2ff', label: 'MDR → IR' },
  ir_cu:   { d: 'M 90 142 L 90 166', color: '#f59e0b', label: 'OPCODE' },
  cu_ctrl: { d: 'M 156 226 L 680 226 L 680 192 L 706 192', color: '#10b981', label: 'CTRL STROBE' },
  mdr_alu: { d: 'M 334 142 L 334 166', color: '#c084fc', label: 'MDR → ALU' },
  mdr_ac:  { d: 'M 410 128 L 565 128 L 565 166', color: '#c084fc', label: 'MDR → AC' },
  ac_mdr:  { d: 'M 565 166 L 565 128 L 410 128', color: '#f59e0b', label: 'AC → MDR' },
  alu_ac:  { d: 'M 410 192 L 492 192', color: '#c084fc', label: 'ALU → AC' }
};

function resolveDatapath(step) {
  switch (step.activeNode) {
    case 'pc_to_mar':
      return { wires: ['pc_mar'], nodes: ['PC', 'MAR'], summary: `PC (${step.pc}) ──▶ MAR (Load Instruction Address)`, badgeColor: '#00d2ff' };
    case 'bus_read':
      return { wires: ['mar_ram', 'cu_ctrl'], nodes: ['CU', 'MAR', 'RAM'], summary: `CU MemRead=1 & Address ${step.mar} ──▶ RAM`, badgeColor: '#10b981' };
    case 'mem_to_mdr':
      return { wires: ['ram_mdr'], nodes: ['RAM', 'MDR'], summary: `RAM[${step.mar}] (${step.mdr}) ──▶ MDR`, badgeColor: '#10b981' };
    case 'mdr_to_ir':
      return { wires: ['mdr_ir'], nodes: ['MDR', 'IR'], summary: `MDR (${step.mdr}) ──▶ IR`, badgeColor: '#00d2ff' };
    case 'pc_inc':
      return { wires: ['pc_inc'], nodes: ['PC'], summary: `PC Auto-Increment ──▶ ${step.pc}`, badgeColor: '#00d2ff' };
    case 'cu_decode':
      return { wires: ['ir_cu'], nodes: ['IR', 'CU'], summary: `IR Opcode (${step.opcode}) ──▶ Control Unit Decode`, badgeColor: '#f59e0b' };
    case 'cu_operand':
      return { wires: ['ir_cu', 'ir_mar'], nodes: ['IR', 'CU'], summary: `Operand Address (${step.operand}) Extracted`, badgeColor: '#f59e0b' };
    case 'data_read':
      return { wires: ['ir_mar', 'mar_ram', 'cu_ctrl'], nodes: ['IR', 'MAR', 'CU', 'RAM'], summary: `MAR ← ${step.mar} & MemRead=1 ──▶ RAM`, badgeColor: '#10b981' };
    case 'ac_write':
      return { wires: ['mdr_ac'], nodes: ['MDR', 'AC'], summary: `MDR (${step.mdr}) ──▶ Accumulator (AC = ${step.ac})`, badgeColor: '#c084fc' };
    case 'alu_add':
      return { wires: ['mdr_alu', 'alu_ac'], nodes: ['MDR', 'ALU', 'AC'], summary: `ALU: AC + MDR (${step.mdr}) ──▶ AC (${step.ac})`, badgeColor: '#c084fc' };
    case 'ac_to_mdr':
      return { wires: ['ir_mar', 'ac_mdr'], nodes: ['MAR', 'AC', 'MDR'], summary: `MAR ← ${step.mar} & AC (${step.ac}) ──▶ MDR`, badgeColor: '#f59e0b' };
    case 'data_write':
      return { wires: ['mar_ram', 'mdr_ram', 'cu_ctrl'], nodes: ['CU', 'MAR', 'MDR', 'RAM'], summary: `MemWrite=1: MDR (${step.mdr}) ──▶ RAM[${step.mar}]`, badgeColor: '#f59e0b' };
    case 'done':
      return { wires: [], nodes: ['RAM'], summary: `Store Verified: RAM[${step.mar}] = ${step.ac}`, badgeColor: '#10b981' };
    case 'halt':
      return { wires: [], nodes: ['IR', 'CU'], summary: 'HALT Decoded — Execution Cycle Complete', badgeColor: '#94a3b8' };
    default:
      return { wires: [], nodes: [], summary: 'CPU Datapath Standby', badgeColor: '#64748b' };
  }
}

export default function CpuDatapathSvg({ currentStep }) {
  const active = resolveDatapath(currentStep);
  const isNodeActive = (key) => active.nodes.includes(key);
  const isWireActive = (key) => active.wires.includes(key);
  const ctrlColor = currentStep.bus === 'WRITE_STROBE' ? '#f59e0b' : '#10b981';

  const nodeStyle = (key, accent) => {
    const on = isNodeActive(key);
    return {
      fill: on ? 'rgba(0, 210, 255, 0.14)' : 'rgba(6, 12, 26, 0.92)',
      stroke: on ? accent : 'rgba(56, 189, 248, 0.25)',
      strokeWidth: on ? 2.2 : 1.2
    };
  };

  return (
    <div className="cyber-panel card-hud-corner" style={{ marginBottom: '1.25rem', padding: '0.85rem 1.15rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <span className="badge-status badge-cyan" style={{ fontSize: '0.68rem' }}>LIVE SILICON DATAPATH</span>
          <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#ffffff' }}>
            Von Neumann Register-Transfer Bus Flow
          </span>
        </div>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.78rem',
          fontWeight: 800,
          color: active.badgeColor,
          background: 'rgba(0, 0, 0, 0.45)',
          border: `1px solid ${active.badgeColor}55`,
          padding: '0.25rem 0.65rem',
          borderRadius: '4px'
        }}>
          DATAFLOW: {active.summary}
        </div>
      </div>

      <svg
        viewBox="0 0 880 238"
        style={{ width: '100%', height: 'auto', maxHeight: '240px', display: 'block', background: 'rgba(2, 6, 16, 0.75)', borderRadius: '6px', border: '1px solid rgba(0, 82, 255, 0.22)' }}
        role="img"
        aria-label="Live CPU Instruction Cycle Datapath Diagram"
      >
        <defs>
          <marker id="dpArrowCyan" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#00d2ff" />
          </marker>
          <marker id="dpArrowGreen" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#10b981" />
          </marker>
          <marker id="dpArrowAmber" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#f59e0b" />
          </marker>
          <marker id="dpArrowPurple" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#c084fc" />
          </marker>
          <marker id="dpArrowDim" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#334155" />
          </marker>
        </defs>

        {/* STATIC BASE BUS TRACES */}
        {Object.entries(WIRES).map(([k, w]) => {
          const on = isWireActive(k);
          if (k === 'mdr_ram' && !on) return null;
          if (k === 'ram_mdr' && isWireActive('mdr_ram')) return null;
          if (k === 'ac_mdr' && !on) return null;
          if (k === 'mdr_ac' && isWireActive('ac_mdr')) return null;
          const strokeCol = k === 'cu_ctrl' ? ctrlColor : w.color;
          const markerId = !on
            ? 'url(#dpArrowDim)'
            : strokeCol === '#00d2ff'
            ? 'url(#dpArrowCyan)'
            : strokeCol === '#10b981'
            ? 'url(#dpArrowGreen)'
            : strokeCol === '#f59e0b'
            ? 'url(#dpArrowAmber)'
            : 'url(#dpArrowPurple)';
          return (
            <g key={k}>
              {on && (
                <path
                  d={w.d}
                  fill="none"
                  stroke={strokeCol}
                  strokeWidth="6"
                  opacity="0.22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              <path
                d={w.d}
                fill="none"
                stroke={on ? strokeCol : '#24344d'}
                strokeWidth={on ? 2.5 : 1.3}
                strokeDasharray={on ? '8 6' : 'none'}
                className={on ? 'datapath-wire-flow' : ''}
                markerEnd={markerId}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          );
        })}

        {/* BUS LABELS */}
        <text x="558" y="34" fill={isWireActive('mar_ram') ? '#f59e0b' : '#64748b'} fontSize="10" fontWeight="700" fontFamily="monospace" textAnchor="middle">
          ADDRESS BUS (MAR → RAM)
        </text>
        <text x="558" y="108" fill={isWireActive('ram_mdr') ? '#10b981' : (isWireActive('mdr_ram') ? '#f59e0b' : '#64748b')} fontSize="10" fontWeight="700" fontFamily="monospace" textAnchor="middle">
          {isWireActive('mdr_ram') ? 'DATA BUS (MDR → RAM)' : 'DATA BUS (RAM ↔ MDR)'}
        </text>
        <text x="430" y="220" fill={isWireActive('cu_ctrl') ? ctrlColor : '#64748b'} fontSize="9.5" fontWeight="700" fontFamily="monospace" textAnchor="middle">
          CONTROL BUS ({currentStep.bus === 'WRITE_STROBE' ? 'MEM_WRITE = 1' : currentStep.bus === 'READ_STROBE' ? 'MEM_READ = 1' : 'STROBE IDLE'})
        </text>

        {/* PC NODE */}
        <g>
          <rect x="24" y="18" width="132" height="50" rx="6" {...nodeStyle('PC', '#00d2ff')} />
          <text x="34" y="35" fill="#94a3b8" fontSize="9.5" fontWeight="700" fontFamily="monospace">PC (Pointer)</text>
          <text x="34" y="56" fill="#00d2ff" fontSize="16" fontWeight="900" fontFamily="monospace">{currentStep.pc}</text>
        </g>

        {/* IR NODE */}
        <g>
          <rect x="24" y="92" width="132" height="50" rx="6" {...nodeStyle('IR', '#f59e0b')} />
          <text x="34" y="109" fill="#94a3b8" fontSize="9.5" fontWeight="700" fontFamily="monospace">IR (Inst Reg)</text>
          <text x="34" y="130" fill="#fbbf24" fontSize="14" fontWeight="900" fontFamily="monospace">{currentStep.ir}</text>
        </g>

        {/* CU NODE */}
        <g>
          <rect x="24" y="166" width="132" height="52" rx="6" {...nodeStyle('CU', '#f59e0b')} />
          <text x="34" y="183" fill="#94a3b8" fontSize="9.5" fontWeight="700" fontFamily="monospace">CONTROL UNIT</text>
          <text x="34" y="204" fill={currentStep.phase === 'DECODE' ? '#fbbf24' : '#38bdf8'} fontSize="12" fontWeight="800" fontFamily="monospace">
            {currentStep.phase === 'DECODE' ? 'DECODING...' : currentStep.bus}
          </text>
        </g>

        {/* MAR NODE */}
        <g>
          <rect x="258" y="18" width="152" height="50" rx="6" {...nodeStyle('MAR', '#00d2ff')} />
          <text x="268" y="35" fill="#94a3b8" fontSize="9.5" fontWeight="700" fontFamily="monospace">MAR (Addr Reg)</text>
          <text x="268" y="56" fill="#00d2ff" fontSize="16" fontWeight="900" fontFamily="monospace">{currentStep.mar}</text>
        </g>

        {/* MDR NODE */}
        <g>
          <rect x="258" y="92" width="152" height="50" rx="6" {...nodeStyle('MDR', '#10b981')} />
          <text x="268" y="109" fill="#94a3b8" fontSize="9.5" fontWeight="700" fontFamily="monospace">MDR (Data Reg)</text>
          <text x="268" y="130" fill="#10b981" fontSize="14.5" fontWeight="900" fontFamily="monospace">{currentStep.mdr || 'EMPTY'}</text>
        </g>

        {/* ALU NODE */}
        <g>
          <rect x="258" y="166" width="152" height="52" rx="6" {...nodeStyle('ALU', '#c084fc')} />
          <text x="268" y="183" fill="#94a3b8" fontSize="9.5" fontWeight="700" fontFamily="monospace">ARITHMETIC ALU</text>
          <text x="268" y="204" fill={isNodeActive('ALU') ? '#e9d5ff' : '#94a3b8'} fontSize="12.5" fontWeight="800" fontFamily="monospace">
            {currentStep.activeNode === 'alu_add' ? `3456 + ${currentStep.mdr}` : 'ALU STANDBY'}
          </text>
        </g>

        {/* AC NODE */}
        <g>
          <rect x="492" y="166" width="146" height="52" rx="6" {...nodeStyle('AC', '#c084fc')} />
          <text x="502" y="183" fill="#94a3b8" fontSize="9.5" fontWeight="700" fontFamily="monospace">ACCUMULATOR (AC)</text>
          <text x="502" y="205" fill="#c084fc" fontSize="16" fontWeight="900" fontFamily="monospace">{currentStep.ac}</text>
        </g>

        {/* RAM MODULE */}
        <g>
          <rect x="706" y="18" width="150" height="200" rx="7" {...nodeStyle('RAM', '#10b981')} />
          <text x="781" y="39" fill="#ffffff" fontSize="12" fontWeight="900" fontFamily="monospace" textAnchor="middle">MAIN MEMORY</text>
          <text x="781" y="53" fill="#64748b" fontSize="9.5" fontWeight="700" fontFamily="monospace" textAnchor="middle">(Physical RAM)</text>

          <rect x="718" y="66" width="126" height="32" rx="4" fill="rgba(0, 0, 0, 0.5)" stroke="rgba(0, 210, 255, 0.25)" />
          <text x="726" y="80" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">TARGET ADDR:</text>
          <text x="726" y="93" fill="#fbbf24" fontSize="11" fontWeight="800" fontFamily="monospace">RAM[{currentStep.mar}]</text>

          <rect x="718" y="106" width="126" height="44" rx="4" fill="rgba(0, 0, 0, 0.5)" stroke="rgba(16, 185, 129, 0.25)" />
          <text x="726" y="121" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">PROG: 100–103</text>
          <text x="726" y="134" fill="#6ee7b7" fontSize="9.5" fontWeight="700" fontFamily="monospace">500: 3456 | 600: 1200</text>
          <text x="726" y="146" fill="#00d2ff" fontSize="9.5" fontWeight="800" fontFamily="monospace">700: {currentStep.ac === 4656 && (currentStep.activeNode === 'data_write' || currentStep.activeNode === 'done' || currentStep.activeNode === 'halt') ? '4656' : '0'}</text>

          <rect x="718" y="160" width="126" height="44" rx="4" fill="rgba(0, 0, 0, 0.5)" stroke={isWireActive('cu_ctrl') ? ctrlColor : 'rgba(255,255,255,0.1)'} />
          <text x="726" y="175" fill="#94a3b8" fontSize="8.5" fontFamily="monospace">MEMORY STROBE:</text>
          <text x="726" y="192" fill={isWireActive('cu_ctrl') ? ctrlColor : '#64748b'} fontSize="11" fontWeight="900" fontFamily="monospace">
            {currentStep.bus === 'WRITE_STROBE' ? 'MEM_WRITE = 1' : currentStep.bus === 'READ_STROBE' ? 'MEM_READ = 1' : 'IDLE'}
          </text>
        </g>
      </svg>
    </div>
  );
}
