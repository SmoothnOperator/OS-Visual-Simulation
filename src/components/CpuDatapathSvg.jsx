import React from 'react';

const WIRES = {
  pc_mar: 'M 176 62 L 256 62',
  pc_inc: 'M 102 34 L 102 18 L 194 18 L 194 50 L 176 50',
  ir_mar: 'M 176 140 L 214 140 L 214 78 L 256 78',
  mar_ram: 'M 420 62 L 718 62',
  ram_mdr: 'M 718 144 L 420 144',
  mdr_ram: 'M 420 156 L 718 156',
  mdr_ir: 'M 256 152 L 176 152',
  ir_cu: 'M 102 180 L 102 202',
  cu_ctrl: 'M 102 268 L 102 284 L 694 284 L 694 242 L 718 242',
  mdr_alu: 'M 338 180 L 338 202',
  mdr_ac: 'M 420 166 L 571 166 L 571 202',
  ac_mdr: 'M 571 202 L 571 166 L 420 166',
  alu_ac: 'M 420 235 L 488 235',
};

const STAGE_ITEMS = [
  { id: 'FETCH', num: '1', label: 'FETCH', sub: 'Read next instruction from RAM' },
  { id: 'DECODE', num: '2', label: 'DECODE', sub: 'CU decodes opcode & target addr' },
  { id: 'EXECUTE', num: '3', label: 'EXECUTE', sub: 'ALU compute or RAM read/write' },
];

function resolveDatapath(step) {
  const node = step?.activeNode || 'pc_to_mar';
  const pc = step?.pc ?? 100;
  const mar = step?.mar ?? 100;
  const mdr = step?.mdr ?? '---';
  const ir = step?.ir ?? '---';
  const ac = step?.ac ?? 0;

  switch (node) {
    case 'pc_to_mar':
      return {
        stage: 'FETCH',
        wires: ['pc_mar'],
        nodes: ['PC', 'MAR'],
        summary: `PC (${pc}) → MAR`,
        plainEnglish: `Step 1 of Fetch: CPU copies the next instruction address (${pc}) from Program Counter into MAR so it knows where to look in RAM.`,
        badgeColor: '#00d2ff',
        pillText: `ADDR ${pc} →`,
        pillPos: { x: 216, y: 62 },
      };
    case 'bus_read':
      return {
        stage: 'FETCH',
        wires: ['mar_ram', 'cu_ctrl'],
        nodes: ['MAR', 'CU', 'RAM'],
        summary: `MAR (${mar}) ══▶ RAM [READ]`,
        plainEnglish: `Address Bus carries location ${mar} to Main Memory while Control Unit activates the READ signal.`,
        badgeColor: '#f59e0b',
        pillText: `READ ADDR ${mar} →`,
        pillPos: { x: 569, y: 62 },
      };
    case 'mem_to_mdr':
      return {
        stage: 'FETCH',
        wires: ['ram_mdr'],
        nodes: ['RAM', 'MDR'],
        summary: `RAM[${mar}] (${mdr}) ══▶ MDR`,
        plainEnglish: `Main Memory places instruction "${mdr}" onto the Data Bus and latches it into the Memory Data Register (MDR).`,
        badgeColor: '#10b981',
        pillText: `← OPCODE: ${mdr}`,
        pillPos: { x: 569, y: 144 },
      };
    case 'mdr_to_ir':
      return {
        stage: 'FETCH',
        wires: ['mdr_ir'],
        nodes: ['MDR', 'IR'],
        summary: `MDR (${mdr}) → IR`,
        plainEnglish: `Instruction "${mdr}" moves from MDR into the Instruction Register (IR) so the Control Unit can inspect it.`,
        badgeColor: '#00d2ff',
        pillText: `← ${mdr}`,
        pillPos: { x: 216, y: 152 },
      };
    case 'pc_inc':
      return {
        stage: 'FETCH',
        wires: ['pc_inc'],
        nodes: ['PC'],
        summary: `PC + 1 → ${pc}`,
        plainEnglish: `Program Counter increments by 1 (now ${pc}) so the CPU automatically points to the following instruction next time.`,
        badgeColor: '#00d2ff',
        pillText: `PC ← ${pc} (+1)`,
        pillPos: { x: 148, y: 18 },
      };
    case 'cu_decode':
      return {
        stage: 'DECODE',
        wires: ['ir_cu'],
        nodes: ['IR', 'CU'],
        summary: `IR (${ir}) → Control Unit`,
        plainEnglish: `Decode Phase: Control Unit reads "${ir}" from IR, identifies the operation type, and selects the operand address.`,
        badgeColor: '#f59e0b',
        pillText: `DECODE: ${ir}`,
        pillPos: { x: 102, y: 191 },
      };
    case 'cu_operand':
      return {
        stage: 'EXECUTE',
        wires: ['ir_mar'],
        nodes: ['IR', 'MAR', 'CU'],
        summary: `Operand Addr (${mar}) → MAR`,
        plainEnglish: `Control Unit extracts operand address ${mar} from "${ir}" and loads it into MAR to target that RAM cell.`,
        badgeColor: '#f59e0b',
        pillText: `TARGET ${mar} →`,
        pillPos: { x: 214, y: 108 },
      };
    case 'data_read':
      return {
        stage: 'EXECUTE',
        wires: ['mar_ram', 'ram_mdr', 'cu_ctrl'],
        nodes: ['MAR', 'RAM', 'MDR'],
        summary: `RAM[${mar}] (${mdr}) ══▶ MDR`,
        plainEnglish: `Memory Read: Address Bus requests RAM[${mar}] and Data Bus returns value ${mdr} into MDR.`,
        badgeColor: '#10b981',
        pillText: `← DATA: ${mdr}`,
        pillPos: { x: 569, y: 144 },
      };
    case 'ac_write':
      return {
        stage: 'EXECUTE',
        wires: ['mdr_ac'],
        nodes: ['MDR', 'AC'],
        summary: `MDR (${mdr}) → AC (${ac})`,
        plainEnglish: `Load Complete: Loaded value ${ac} is saved directly into the Accumulator (AC) register inside the CPU.`,
        badgeColor: '#c084fc',
        pillText: `LOAD AC ← ${ac}`,
        pillPos: { x: 500, y: 166 },
      };
    case 'alu_add':
      return {
        stage: 'EXECUTE',
        wires: ['mdr_alu', 'alu_ac'],
        nodes: ['MDR', 'ALU', 'AC'],
        summary: `ALU computes → AC (${ac})`,
        plainEnglish: `ALU executes arithmetic addition on the Accumulator and MDR operand (${mdr}), storing result ${ac} back into AC.`,
        badgeColor: '#c084fc',
        pillText: `RESULT = ${ac} →`,
        pillPos: { x: 454, y: 235 },
      };
    case 'ac_to_mdr':
      return {
        stage: 'EXECUTE',
        wires: ['ac_mdr'],
        nodes: ['AC', 'MDR'],
        summary: `AC (${ac}) → MDR`,
        plainEnglish: `Preparing Memory Write: Final result ${ac} moves from Accumulator (AC) out to the MDR data buffer.`,
        badgeColor: '#f59e0b',
        pillText: `← BUFFER ${ac}`,
        pillPos: { x: 500, y: 166 },
      };
    case 'data_write':
      return {
        stage: 'EXECUTE',
        wires: ['mar_ram', 'mdr_ram', 'cu_ctrl'],
        nodes: ['MAR', 'MDR', 'CU', 'RAM'],
        summary: `MDR (${mdr}) ══▶ RAM[${mar}] [WRITE]`,
        plainEnglish: `Memory Write: Control Unit pulses WRITE while Data Bus sends ${mdr} into physical RAM slot [${mar}].`,
        badgeColor: '#f59e0b',
        pillText: `WRITE ${mdr} → [${mar}]`,
        pillPos: { x: 569, y: 156 },
      };
    case 'done':
    case 'halt':
      return {
        stage: 'DONE',
        wires: [],
        nodes: ['CU', 'AC', 'RAM'],
        summary: 'PROGRAM HALTED — Execution Complete',
        plainEnglish: 'All 4 instructions finished! Result 4656 (3456 + 1200) is computed in AC and saved permanently in RAM[700].',
        badgeColor: '#10b981',
        pillText: null,
        pillPos: null,
      };
    default:
      return {
        stage: 'FETCH',
        wires: [],
        nodes: [],
        summary: 'DATAPATH STANDBY',
        plainEnglish: 'CPU registers and buses are ready to begin the Fetch–Decode–Execute cycle.',
        badgeColor: '#38bdf8',
        pillText: null,
        pillPos: null,
      };
  }
}

export default function CpuDatapathSvg({ currentStep }) {
  const dp = resolveDatapath(currentStep);
  const activeWires = new Set(dp.wires);
  const activeNodes = new Set(dp.nodes);
  const stageDone = dp.stage === 'DONE';

  const wireColor = (id) => {
    if (id === 'ram_mdr' || id === 'cu_ctrl') return '#10b981';
    if (id === 'mar_ram' || id === 'mdr_ram' || id === 'ir_cu' || id === 'ir_mar' || id === 'ac_mdr') return '#f59e0b';
    if (id === 'mdr_alu' || id === 'alu_ac' || id === 'mdr_ac') return '#c084fc';
    return '#00d2ff';
  };

  const markerFor = (id, active) => {
    if (!active) return 'url(#dpArrowDim)';
    const c = wireColor(id);
    if (c === '#10b981') return 'url(#dpArrowGreen)';
    if (c === '#f59e0b') return 'url(#dpArrowAmber)';
    if (c === '#c084fc') return 'url(#dpArrowPurple)';
    return 'url(#dpArrowCyan)';
  };

  const nodeStyle = (id, accent) => {
    const active = activeNodes.has(id);
    return {
      fill: active ? 'rgba(12, 26, 54, 0.96)' : 'rgba(6, 12, 26, 0.92)',
      stroke: active ? accent : 'rgba(56, 189, 248, 0.22)',
      strokeWidth: active ? 2.4 : 1.2,
      transition: 'all 0.2s ease',
    };
  };

  const ramAccessRead = currentStep?.activeNode === 'bus_read' || currentStep?.activeNode === 'mem_to_mdr' || currentStep?.activeNode === 'data_read';
  const ramAccessWrite = currentStep?.activeNode === 'data_write';
  const ram700Val = Number(currentStep?.mar) === 700 && ramAccessWrite
    ? currentStep?.mdr
    : (currentStep?.activeNode === 'halt' || currentStep?.activeNode === 'done' ? 4656 : 0);

  return (
    <div className="cyber-panel card-hud-corner" style={{ marginBottom: '1.25rem', padding: '1rem 1.2rem' }}>
      {/* TOP BAR: TITLE + 3-STAGE PHASE STEPPER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <span className="badge-status badge-cyan" style={{ fontSize: '0.68rem' }}>LIVE SILICON DATAPATH</span>
          <span style={{ fontSize: '0.96rem', fontWeight: 800, color: '#ffffff' }}>How the CPU Executes Each Instruction</span>
        </div>

        {/* 3-STAGE PIPELINE INDICATOR */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
          {STAGE_ITEMS.map((st, idx) => {
            const isCurrent = dp.stage === st.id;
            const stageColor = st.id === 'FETCH' ? '#00d2ff' : st.id === 'DECODE' ? '#f59e0b' : '#c084fc';
            return (
              <React.Fragment key={st.id}>
                <div
                  title={st.sub}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.26rem 0.65rem',
                    borderRadius: '999px',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-mono)',
                    border: `1px solid ${isCurrent ? stageColor : stageDone ? 'rgba(16, 185, 129, 0.4)' : 'rgba(148, 163, 184, 0.25)'}`,
                    background: isCurrent ? `${stageColor}24` : stageDone ? 'rgba(16, 185, 129, 0.1)' : 'rgba(15, 23, 42, 0.55)',
                    color: isCurrent ? '#ffffff' : stageDone ? '#6ee7b7' : '#64748b',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    fontSize: '0.65rem',
                    background: isCurrent ? stageColor : stageDone ? '#10b981' : '#334155',
                    color: isCurrent || stageDone ? '#020617' : '#94a3b8',
                    fontWeight: 900,
                  }}>
                    {stageDone ? '✓' : st.num}
                  </span>
                  <span>{st.label}</span>
                </div>
                {idx < STAGE_ITEMS.length - 1 && (
                  <span style={{ color: '#475569', fontSize: '0.8rem', fontWeight: 700 }}>→</span>
                )}
              </React.Fragment>
            );
          })}
          {stageDone && (
            <span className="badge-status badge-green" style={{ marginLeft: '0.25rem', fontSize: '0.7rem' }}>
              ✓ HALTED
            </span>
          )}
        </div>
      </div>

      {/* ARCHITECTURAL DATAPATH DIAGRAM */}
      <svg
        viewBox="0 0 920 304"
        style={{
          width: '100%',
          height: 'auto',
          maxHeight: '286px',
          display: 'block',
          background: 'radial-gradient(circle at 50% 45%, rgba(14, 30, 62, 0.55), rgba(2, 6, 16, 0.92))',
          borderRadius: '8px',
          border: '1px solid rgba(56, 189, 248, 0.22)',
        }}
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

        {/* LAYER 0: ARCHITECTURAL BOUNDARIES (CPU CHIP vs SYSTEM BUS vs RAM) */}
        <rect
          x="14"
          y="8"
          width="664"
          height="286"
          rx="12"
          fill="rgba(15, 32, 65, 0.22)"
          stroke="rgba(56, 189, 248, 0.22)"
          strokeWidth="1.2"
          strokeDasharray="6 4"
        />
        <text x="664" y="23" fill="#38bdf8" fontSize="9.5" fontWeight="800" fontFamily="monospace" textAnchor="end" letterSpacing="0.06em" opacity="0.88">
          CPU SILICON CORE (On-Chip Registers &amp; ALU)
        </text>

        <rect
          x="440"
          y="28"
          width="258"
          height="154"
          rx="8"
          fill="rgba(2, 8, 22, 0.68)"
          stroke="rgba(148, 163, 184, 0.22)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <text x="569" y="42" fill="#94a3b8" fontSize="9" fontWeight="800" fontFamily="monospace" textAnchor="middle" letterSpacing="0.08em">
          EXTERNAL SYSTEM BUSES
        </text>

        {/* LAYER 1: WIRES + TRANSLUCENT HALOS */}
        {Object.entries(WIRES).map(([id, d]) => {
          const active = activeWires.has(id);
          const color = wireColor(id);
          if ((id === 'mdr_ram' && !active) || (id === 'ac_mdr' && !active)) {
            return null;
          }
          return (
            <g key={id}>
              {active && (
                <path
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth="7"
                  strokeOpacity="0.22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              <path
                d={d}
                fill="none"
                stroke={active ? color : '#25354f'}
                strokeWidth={active ? 2.8 : 1.4}
                strokeDasharray={active ? '8 6' : undefined}
                markerEnd={markerFor(id, active)}
                className={active ? 'datapath-wire-flow' : ''}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          );
        })}

        {/* BUS LANE LABELS */}
        <text
          x="569"
          y="88"
          fill={activeWires.has('mar_ram') ? '#fbbf24' : '#64748b'}
          fontSize="10"
          fontWeight="800"
          fontFamily="monospace"
          textAnchor="middle"
        >
          ADDRESS BUS (MAR → RAM)
        </text>
        <text
          x="569"
          y="122"
          fill={activeWires.has('ram_mdr') ? '#34d399' : activeWires.has('mdr_ram') ? '#fbbf24' : '#64748b'}
          fontSize="10"
          fontWeight="800"
          fontFamily="monospace"
          textAnchor="middle"
        >
          DATA BUS (RAM ↔ MDR)
        </text>
        <text
          x="420"
          y="279"
          fill={activeWires.has('cu_ctrl') ? '#34d399' : '#64748b'}
          fontSize="9.5"
          fontWeight="800"
          fontFamily="monospace"
          textAnchor="middle"
        >
          {activeWires.has('cu_ctrl')
            ? ramAccessWrite ? 'CONTROL BUS: MEM_WRITE STROBE ACTIVE' : 'CONTROL BUS: MEM_READ STROBE ACTIVE'
            : 'CONTROL BUS (READ / WRITE TIMING LINE)'}
        </text>

        {/* LAYER 2: HARDWARE BLOCKS WITH HUMAN-READABLE SUBTITLES */}
        {/* PC */}
        <g>
          <rect x="28" y="34" width="148" height="62" rx="7" style={nodeStyle('PC', '#00d2ff')} />
          <text x="38" y="51" fill="#e2e8f0" fontSize="11" fontWeight="800" fontFamily="monospace">PC</text>
          <text x="60" y="51" fill="#64748b" fontSize="9.5" fontWeight="600" fontFamily="sans-serif">Next Inst Addr</text>
          <text x="38" y="81" fill="#00d2ff" fontSize="20" fontWeight="900" fontFamily="monospace">
            {currentStep?.pc ?? 100}
          </text>
        </g>

        {/* IR */}
        <g>
          <rect x="28" y="118" width="148" height="62" rx="7" style={nodeStyle('IR', '#fbbf24')} />
          <text x="38" y="135" fill="#e2e8f0" fontSize="11" fontWeight="800" fontFamily="monospace">IR</text>
          <text x="60" y="135" fill="#64748b" fontSize="9.5" fontWeight="600" fontFamily="sans-serif">Current Opcode</text>
          <text x="38" y="165" fill="#fbbf24" fontSize="15.5" fontWeight="900" fontFamily="monospace">
            {currentStep?.ir || '---'}
          </text>
        </g>

        {/* CONTROL UNIT */}
        <g>
          <rect x="28" y="202" width="148" height="66" rx="7" style={nodeStyle('CU', '#38bdf8')} />
          <text x="38" y="219" fill="#e2e8f0" fontSize="11" fontWeight="800" fontFamily="monospace">CU</text>
          <text x="60" y="219" fill="#64748b" fontSize="9.5" fontWeight="600" fontFamily="sans-serif">Decoder / Brain</text>
          <text x="38" y="246" fill="#38bdf8" fontSize="13" fontWeight="800" fontFamily="monospace">
            {currentStep?.cu || 'IDLE'}
          </text>
        </g>

        {/* MAR */}
        <g>
          <rect x="256" y="34" width="164" height="62" rx="7" style={nodeStyle('MAR', '#f59e0b')} />
          <text x="266" y="51" fill="#e2e8f0" fontSize="11" fontWeight="800" fontFamily="monospace">MAR</text>
          <text x="296" y="51" fill="#64748b" fontSize="9.5" fontWeight="600" fontFamily="sans-serif">Target Addr Reg</text>
          <text x="266" y="81" fill="#00d2ff" fontSize="20" fontWeight="900" fontFamily="monospace">
            {currentStep?.mar ?? 100}
          </text>
        </g>

        {/* MDR */}
        <g>
          <rect x="256" y="118" width="164" height="62" rx="7" style={nodeStyle('MDR', '#10b981')} />
          <text x="266" y="135" fill="#e2e8f0" fontSize="11" fontWeight="800" fontFamily="monospace">MDR</text>
          <text x="296" y="135" fill="#64748b" fontSize="9.5" fontWeight="600" fontFamily="sans-serif">RAM Data Buffer</text>
          <text x="266" y="165" fill="#10b981" fontSize="15.5" fontWeight="900" fontFamily="monospace">
            {currentStep?.mdr ?? '---'}
          </text>
        </g>

        {/* ALU */}
        <g>
          <rect x="256" y="202" width="164" height="66" rx="7" style={nodeStyle('ALU', '#c084fc')} />
          <text x="266" y="219" fill="#e2e8f0" fontSize="11" fontWeight="800" fontFamily="monospace">ALU</text>
          <text x="296" y="219" fill="#64748b" fontSize="9.5" fontWeight="600" fontFamily="sans-serif">Math Engine (+)</text>
          <text x="266" y="246" fill={activeNodes.has('ALU') ? '#e9d5ff' : '#94a3b8'} fontSize="13.5" fontWeight="800" fontFamily="monospace">
            {currentStep?.alu || 'ALU STANDBY'}
          </text>
        </g>

        {/* ACCUMULATOR (AC) */}
        <g>
          <rect x="488" y="202" width="168" height="66" rx="7" style={nodeStyle('AC', '#c084fc')} />
          <text x="498" y="219" fill="#e2e8f0" fontSize="11" fontWeight="800" fontFamily="monospace">AC</text>
          <text x="520" y="219" fill="#64748b" fontSize="9.5" fontWeight="600" fontFamily="sans-serif">Working Result</text>
          <text x="498" y="250" fill="#c084fc" fontSize="20" fontWeight="900" fontFamily="monospace">
            {currentStep?.ac ?? 0}
          </text>
        </g>

        {/* MAIN MEMORY (RAM) */}
        <g>
          <rect x="718" y="18" width="188" height="256" rx="10" style={nodeStyle('RAM', '#10b981')} />
          <text x="812" y="42" fill="#ffffff" fontSize="13" fontWeight="900" fontFamily="monospace" textAnchor="middle">
            MAIN MEMORY
          </text>
          <text x="812" y="57" fill="#64748b" fontSize="9.5" fontWeight="700" fontFamily="sans-serif" textAnchor="middle">
            Program &amp; Variables (RAM)
          </text>

          <rect x="732" y="72" width="160" height="44" rx="5" fill="rgba(0, 0, 0, 0.5)" stroke="rgba(0, 210, 255, 0.28)" />
          <text x="742" y="88" fill="#94a3b8" fontSize="9" fontWeight="700" fontFamily="sans-serif">SELECTED ADDRESS:</text>
          <text x="742" y="106" fill="#fbbf24" fontSize="13" fontWeight="900" fontFamily="monospace">
            RAM[{currentStep?.mar ?? 100}]
          </text>

          <rect x="732" y="126" width="160" height="72" rx="5" fill="rgba(0, 0, 0, 0.5)" stroke="rgba(16, 185, 129, 0.28)" />
          <text x="742" y="143" fill="#94a3b8" fontSize="9" fontWeight="700" fontFamily="sans-serif">STORED SLOTS:</text>
          <text x="742" y="159" fill="#cbd5e1" fontSize="10.5" fontWeight="700" fontFamily="monospace">100–103: Code</text>
          <text x="742" y="174" fill="#6ee7b7" fontSize="10.5" fontWeight="700" fontFamily="monospace">500:3456 | 600:1200</text>
          <text x="742" y="190" fill={ram700Val ? '#34d399' : '#38bdf8'} fontSize="11.5" fontWeight="900" fontFamily="monospace">
            700: {ram700Val} {ram700Val ? '✓' : ''}
          </text>

          <rect
            x="732"
            y="208"
            width="160"
            height="52"
            rx="5"
            fill={ramAccessWrite ? 'rgba(245, 158, 11, 0.16)' : ramAccessRead ? 'rgba(16, 185, 129, 0.16)' : 'rgba(0, 0, 0, 0.5)'}
            stroke={ramAccessWrite ? '#f59e0b' : ramAccessRead ? '#10b981' : 'rgba(255,255,255,0.12)'}
          />
          <text x="742" y="226" fill="#94a3b8" fontSize="9" fontWeight="700" fontFamily="sans-serif">BUS SIGNAL:</text>
          <text
            x="742"
            y="246"
            fill={ramAccessWrite ? '#fbbf24' : ramAccessRead ? '#34d399' : '#64748b'}
            fontSize="12.5"
            fontWeight="900"
            fontFamily="monospace"
          >
            {ramAccessWrite ? 'WRITE STROBE ✍' : ramAccessRead ? 'READ STROBE ⚡' : 'IDLE'}
          </text>
        </g>

        {/* LAYER 3: LIVE IN-FLIGHT DATA CALLOUT PILL */}
        {dp.pillText && dp.pillPos && (
          <g transform={`translate(${dp.pillPos.x}, ${dp.pillPos.y})`}>
            <rect
              x="-66"
              y="-12"
              width="132"
              height="24"
              rx="12"
              fill="#030712"
              stroke={dp.badgeColor}
              strokeWidth="1.6"
            />
            <text
              x="0"
              y="4"
              fill="#ffffff"
              fontSize="10"
              fontWeight="900"
              fontFamily="monospace"
              textAnchor="middle"
            >
              {dp.pillText}
            </text>
          </g>
        )}
      </svg>

      {/* BOTTOM BAR: PLAIN-ENGLISH EXPLANATION + COLOR LEGEND */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem',
        marginTop: '0.75rem',
        padding: '0.6rem 0.85rem',
        borderRadius: '8px',
        background: 'rgba(2, 8, 23, 0.7)',
        border: `1px solid ${dp.badgeColor}44`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: '1 1 420px' }}>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.74rem',
            fontWeight: 900,
            color: dp.badgeColor,
            background: `${dp.badgeColor}1a`,
            border: `1px solid ${dp.badgeColor}55`,
            padding: '0.2rem 0.55rem',
            borderRadius: '4px',
            whiteSpace: 'nowrap',
          }}>
            {dp.summary}
          </span>
          <span style={{ fontSize: '0.84rem', color: '#e2e8f0', lineHeight: 1.4 }}>
            {dp.plainEnglish}
          </span>
        </div>

        {/* COMPACT COLOR LEGEND */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00d2ff', display: 'inline-block' }} />
            Pointer / Inst
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} />
            Address / Write
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
            RAM Read
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#c084fc', display: 'inline-block' }} />
            ALU / Result
          </span>
        </div>
      </div>
    </div>
  );
}
