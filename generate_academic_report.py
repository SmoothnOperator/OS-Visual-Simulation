# -*- coding: utf-8 -*-
"""
Academic Project Report Generator for OS-ArchLab
Generates:
1. OS_ARCHLAB_PROJECT_REPORT.html (Times New Roman, H1: 16pt, H2: 14pt, Body: 12pt)
2. OS_ARCHLAB_PROJECT_REPORT.pdf (Chrome Headless print-to-pdf)
3. OS_ARCHLAB_PROJECT_REPORT.docx (python-docx with strict Times New Roman typography)
"""
import os
import sys
import subprocess
import shutil
import docx
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

import io

if isinstance(sys.stdout, io.TextIOWrapper):
    sys.stdout.reconfigure(encoding='utf-8')

workspace_dir = r"d:\code\os visual"
artifact_dir = r"C:\Users\NIKHI\.gemini\antigravity\brain\2bd4a69d-7956-4b3b-97bb-f54ae0d89d94"

# ==========================================
# 1. BUILD HTML REPORT (Strict Times New Roman)
# ==========================================
html_content = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>OS Visualization & Simulation Report - OS-ArchLab</title>
<style>
  @page {
    size: A4 portrait;
    margin: 20mm 20mm 20mm 20mm;
    @bottom-center {
      content: counter(page);
      font-family: 'Times New Roman', Times, serif;
      font-size: 12pt;
    }
  }

  *, *:before, *:after {
    box-sizing: border-box;
    font-family: 'Times New Roman', Times, serif !important;
  }

  body {
    font-family: 'Times New Roman', Times, serif !important;
    font-size: 12pt !important;
    line-height: 1.5;
    color: #000000;
    background-color: #ffffff;
    margin: 0;
    padding: 0;
  }

  /* Main Headings: 16pt, Bold, Centered */
  h1 {
    font-size: 16pt !important;
    font-weight: bold !important;
    text-transform: uppercase;
    text-align: center !important;
    margin-top: 24pt;
    margin-bottom: 8pt;
    padding-bottom: 4pt;
    border-bottom: 1.5pt solid #000000;
    page-break-after: avoid;
    color: #000000;
  }

  /* Subheadings: 14pt, Bold */
  h2 {
    font-size: 14pt !important;
    font-weight: bold !important;
    margin-top: 16pt;
    margin-bottom: 6pt;
    page-break-after: avoid;
    color: #000000;
  }

  h3 {
    font-size: 14pt !important;
    font-weight: bold !important;
    font-style: italic;
    margin-top: 12pt;
    margin-bottom: 4pt;
    page-break-after: avoid;
    color: #000000;
  }

  /* Body Content: 12pt */
  p, li, td, th, div, span {
    font-size: 12pt !important;
    line-height: 1.5;
    color: #000000;
  }

  p {
    margin-top: 0;
    margin-bottom: 8pt;
    text-align: justify;
  }

  ul, ol {
    margin-top: 0;
    margin-bottom: 8pt;
    padding-left: 24pt;
  }

  li {
    margin-bottom: 4pt;
  }

  /* Title Page Header */
  .title-block {
    text-align: center;
    border-bottom: 2pt solid #000000;
    padding-bottom: 14pt;
    margin-bottom: 18pt;
  }

  .inst-title {
    font-size: 16pt !important;
    font-weight: bold !important;
    text-transform: uppercase;
    letter-spacing: 0.5pt;
    margin-bottom: 4pt;
  }

  .dept-title {
    font-size: 14pt !important;
    font-weight: bold !important;
    margin-bottom: 8pt;
  }

  .report-main-title {
    font-size: 16pt !important;
    font-weight: bold !important;
    text-transform: uppercase;
    margin: 14pt 0 4pt 0;
  }

  .report-sub-title {
    font-size: 14pt !important;
    font-weight: normal !important;
    font-style: italic;
    margin: 0 0 14pt 0;
  }

  .meta-table {
    width: 100%;
    margin: 12pt 0;
    border-collapse: collapse;
  }

  .meta-table td {
    padding: 3pt 0;
    vertical-align: top;
    font-size: 12pt !important;
  }

  /* Standard Academic Tables */
  table.data-table {
    width: 100%;
    border-collapse: collapse;
    margin: 12pt 0;
    page-break-inside: avoid;
  }

  table.data-table th, table.data-table td {
    border: 1pt solid #000000;
    padding: 5pt 7pt;
    text-align: left;
    font-size: 12pt !important;
    vertical-align: top;
  }

  table.data-table th {
    font-weight: bold !important;
    background-color: #f2f2f2;
    text-align: center;
  }

  .code-block {
    background-color: #f7f7f7;
    border: 1pt solid #cccccc;
    padding: 8pt;
    font-size: 11pt !important;
    margin: 8pt 0;
    white-space: pre-wrap;
    page-break-inside: avoid;
  }

  .page-break {
    page-break-after: always;
  }
</style>
</head>
<body>

  <!-- COVER TITLE BLOCK -->
  <div class="title-block">
    <div class="inst-title">JAIN (Deemed-to-be University)</div>
    <div class="dept-title">Department of Computer Science & Engineering</div>
    <div style="font-size: 14pt; font-weight: bold; margin-bottom: 12pt;">
      Course: Operating Systems (23CSE301) &bull; Module 1
    </div>

    <div class="report-main-title">OS VISUALIZATION & SIMULATION REPORT</div>
    <div style="font-size: 14pt; font-weight: bold; margin-bottom: 4pt;">OPERATING SYSTEM ARCHITECTURE LAB (OS-ArchLab)</div>
    <div class="report-sub-title">
      An Interactive Hardware-Accurate Simulation Workbench for Direct Memory Access (DMA) Modes & CPU Instruction Execution Cycle Architecture
    </div>

    <table class="meta-table" style="text-align: left; margin-top: 14pt;">
      <tr>
        <td style="width: 50%;">
          <strong>Submitted To:</strong><br>
          Prof. Shivashish Gour<br>
          Department of Computer Science & Engineering<br>
          JAIN (Deemed-to-be University)
        </td>
        <td style="width: 50%;">
          <strong>Submitted By (Project Team):</strong><br>
          &bull; <strong>Nikhil</strong> &mdash; USN: <strong>25BTRBT026</strong><br>
          &bull; <strong>Sakshi</strong> &mdash; USN: <strong>25BTRC0045</strong><br>
          Department of Computer Science & Engineering
        </td>
      </tr>
    </table>
  </div>

  <!-- TABLE OF CONTRIBUTIONS -->
  <h2>Project Team & Technical Responsibilities</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 25%;">Team Member & USN</th>
        <th style="width: 35%;">Module & Primary Domain</th>
        <th style="width: 40%;">Key Technical Deliverables</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Nikhil</strong><br>USN: 25BTRBT026</td>
        <td><strong>Direct Memory Access (DMA) & System Bus Arbitration</strong></td>
        <td>Intel 8237 DMA finite state machine, HOLD/HLDA bus handshaking, 24-cycle logic timing waveform analyzer, interactive contention gauges, and silicon ALU X-Ray modal.</td>
      </tr>
      <tr>
        <td><strong>Sakshi</strong><br>USN: 25BTRC0045</td>
        <td><strong>CPU Instruction Execution Cycle & Machine Registers</strong></td>
        <td>Von Neumann 3-phase machine cycle (Fetch, Decode, Execute), 31-step discrete micro-operations engine, register bank tracking (PC, MAR, MDR, IR, AC), and RAM matrix visualization.</td>
      </tr>
    </tbody>
  </table>

  <!-- SECTION 1 -->
  <h1>1. Executive Summary & Problem Formulation</h1>
  
  <h2>1.1 Pedagogical Context & Motivation</h2>
  <p>
    In contemporary computer engineering curricula, understanding low-level hardware concurrency presents a significant pedagogical obstacle. Foundational concepts such as high-impedance tri-state isolation, hardware bus arbitration handshakes (<code>HOLD</code> / <code>HLDA</code>), cycle-stealing delays, and register-transfer micro-operations occur at sub-nanosecond intervals within integrated circuits.
  </p>
  <p>
    <strong>OS-ArchLab</strong> was engineered as an interactive, cycle-accurate visual simulation platform that translates abstract hardware-operating system interactions into tangible, measurable silicon events.
  </p>

  <h2>1.2 Core Architectural Bottlenecks Addressed</h2>
  <ul>
    <li><strong>The Programmed I/O Bottleneck:</strong> Without Direct Memory Access, the CPU must execute polling loops and individual register-shuttling instructions for every single byte moved between peripherals and RAM, starving compute threads.</li>
    <li><strong>Bus Contention & Arbitration:</strong> The system address and data buses are shared parallel electrical conduits. If multiple devices drive signals simultaneously, electrical bus contention corrupts data. A bus arbiter is strictly required.</li>
    <li><strong>Microscopic Machine Cycle Transparency:</strong> The Von Neumann machine cycle consists of discrete micro-operations requiring exact coordination of internal registers (PC, MAR, MDR, IR, AC) and control unit strobes.</li>
  </ul>

  <!-- SECTION 2 -->
  <h1>2. Theoretical Foundations</h1>

  <h2>2.1 Direct Memory Access (DMA) Principles</h2>
  <p>
    The Direct Memory Access (DMA) controller (modeled after the industry-standard Intel 8237) functions as a dedicated coprocessor that assumes bus mastership to stream data directly between I/O peripherals (such as NVMe drives or network interfaces) and physical RAM without CPU polling loops.
  </p>

  <h2>2.2 The 4-Phase Hardware Handshake Protocol</h2>
  <ul>
    <li><strong>Phase 1 &mdash; DMA Request (<code>DREQ = 1</code>):</strong> The I/O peripheral fills its buffer and asserts <code>DREQ</code> high to the DMA Controller.</li>
    <li><strong>Phase 2 &mdash; Bus Request (<code>HOLD = 1</code>):</strong> The DMA Controller asserts <code>HOLD</code> to the host CPU, requesting bus mastership.</li>
    <li><strong>Phase 3 &mdash; Bus Grant & Tri-State (<code>HLDA = 1</code>):</strong> The CPU finishes its current machine cycle, places its address, data, and control lines into high-impedance (tri-state mode <em>Z</em>), and returns <code>HLDA = 1</code>.</li>
    <li><strong>Phase 4 &mdash; Acknowledge & Transfer (<code>DACK = 0</code>):</strong> The DMA controller asserts <code>DACK</code>, places target physical RAM addresses onto the address bus, and transfers data directly over the data bus at memory speed.</li>
  </ul>

  <h2>2.3 Comparison of the Three DMA Operating Modes</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th>Architectural Metric</th>
        <th>Burst Mode (Block Transfer)</th>
        <th>Cycle Stealing Mode</th>
        <th>Transparent Mode (Hidden DMA)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Bus Holding Duration</strong></td>
        <td>Continuous until entire block is transferred.</td>
        <td>Exactly 1 clock cycle per byte transferred.</td>
        <td>Dynamically scheduled during CPU ALU cycles.</td>
      </tr>
      <tr>
        <td><strong>CPU Operational Status</strong></td>
        <td>Completely stalled (0% active utilization).</td>
        <td>Interleaved execution (~50% active utilization).</td>
        <td>Fully active (100% utilization, 0 wait-states).</td>
      </tr>
      <tr>
        <td><strong>Total Transfer Time</strong></td>
        <td>Lowest (Maximum bulk I/O throughput).</td>
        <td>Moderate (Handshake overhead per byte).</td>
        <td>Variable (Depends on CPU instruction mix).</td>
      </tr>
      <tr>
        <td><strong>Optimal Use-Case</strong></td>
        <td>Bulk disk sector reads, OS page swap-ins.</td>
        <td>Real-time sensors, keyboard input streams.</td>
        <td>High-performance systems running compute loops.</td>
      </tr>
    </tbody>
  </table>

  <h2>2.4 CPU Instruction Execution Cycle & Machine Micro-Operations</h2>
  <p>
    Every Von Neumann instruction is processed through three fundamental sequential phases:
  </p>
  <ul>
    <li><strong>Fetch Phase:</strong> Address in Program Counter (<code>PC</code>) is copied to Memory Address Register (<code>MAR</code>). A <code>MEM_READ</code> strobe retrieves the instruction word into Memory Data Register (<code>MDR</code>), which transfers to Instruction Register (<code>IR</code>). <code>PC</code> is incremented.</li>
    <li><strong>Decode Phase:</strong> The Control Unit interprets the opcode bits and decodes the operand address.</li>
    <li><strong>Execute Phase:</strong> The Control Unit coordinates register moves, activates the Arithmetic Logic Unit (ALU), or writes results into RAM.</li>
  </ul>

  <!-- SECTION 3 -->
  <h1>3. System Architecture & Simulation Modules</h1>

  <h2>3.1 Module 1: The DMA Modes Simulator</h2>
  <p>
    Module 1 implements an Intel 8237 finite state machine with interactive parameter configuration (Burst, Cycle Stealing, Transparent), configurable block sizes (8, 16, 32 bytes), and real-time execution speeds. It features:
  </p>
  <ul>
    <li><strong>Interactive Gauges Cluster:</strong> Bus Saturation Gauge with live contention injection, DMA Bandwidth Gauge (PCIe Gen4, Gen5, Legacy ATA), and Clock Harmonic Overclocking (1.60 GHz to 4.80 GHz).</li>
    <li><strong>Silicon Microarchitecture X-Ray:</strong> Popover inspection dialog revealing core register states (AX, BX, CX, DX, SP, FLAGS) and the ALU arithmetic unit.</li>
    <li><strong>24-Cycle Digital Logic Analyzer:</strong> Cycle-synchronized square-wave oscilloscope tracing <code>CLK</code>, <code>HOLD</code>, <code>HLDA</code>, <code>DREQ</code>, and <code>DACK</code>.</li>
  </ul>

  <h2>3.2 Module 2: The CPU Instruction Execution Cycle Lab</h2>
  <p>
    Module 2 models a complete Von Neumann execution pipeline executing an arithmetic assembly sequence:
  </p>
  <div class="code-block">Address 100: LOAD 500       ; Accumulator &larr; RAM[500] (Value: 3456)
Address 101: ADD 600        ; Accumulator &larr; Accumulator + RAM[600] (3456 + 1200 = 4656)
Address 102: STORE 700      ; RAM[700] &larr; Accumulator (Result: 4656)
Address 103: HALT           ; Termination</div>
  <p>
    The engine provides discrete clock-by-clock stepping across 31 individual micro-operations, with live telemetry reflecting values in PC, MAR, MDR, IR, and Accumulator (AC).
  </p>

  <!-- SECTION 4 -->
  <h1>4. Experimental Results & Verification</h1>

  <h2>4.1 Test Case 1: DMA Mode Performance Matrix (16-Byte Transfer Benchmark)</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th>Performance Metric</th>
        <th>Burst Mode</th>
        <th>Cycle Stealing Mode</th>
        <th>Transparent Mode</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Block Size Transferred</strong></td>
        <td>16 Bytes</td>
        <td>16 Bytes</td>
        <td>16 Bytes</td>
      </tr>
      <tr>
        <td><strong>Total System Clocks</strong></td>
        <td>16 Cycles</td>
        <td>32 Cycles</td>
        <td>24 Cycles</td>
      </tr>
      <tr>
        <td><strong>CPU Cycles Stalled</strong></td>
        <td>16 Cycles (100% stalled)</td>
        <td>16 Cycles (50% stalled)</td>
        <td>0 Cycles (0% stalled)</td>
      </tr>
      <tr>
        <td><strong>CPU Active Utilization</strong></td>
        <td>0.0%</td>
        <td>50.0%</td>
        <td>100.0%</td>
      </tr>
      <tr>
        <td><strong>RAM Data Integrity (0x8000+)</strong></td>
        <td>Verified Correct</td>
        <td>Verified Correct</td>
        <td>Verified Correct</td>
      </tr>
    </tbody>
  </table>

  <h2>4.2 Test Case 2: Complete 31-Step RTL Micro-Operation Breakdown</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 18%;">Instruction</th>
        <th style="width: 12%;">Phase</th>
        <th style="width: 8%;">Steps</th>
        <th style="width: 42%;">Register Transfer Transitions (RTL)</th>
        <th style="width: 20%;">Active Bus Strobes</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td rowspan="3"><strong>100: LOAD 500</strong></td>
        <td>Fetch</td>
        <td>5</td>
        <td>MAR &larr; 100, MDR &larr; "LOAD 500", IR &larr; "LOAD 500", PC &larr; 101</td>
        <td>MEM_READ = 1</td>
      </tr>
      <tr>
        <td>Decode</td>
        <td>2</td>
        <td>Opcode parsed: LOAD; Target operand address resolved: 500</td>
        <td>None (Internal CU)</td>
      </tr>
      <tr>
        <td>Execute</td>
        <td>3</td>
        <td>MAR &larr; 500, MDR &larr; 3456, <strong>Accumulator &larr; 3456</strong></td>
        <td>MEM_READ = 1</td>
      </tr>
      <tr>
        <td rowspan="3"><strong>101: ADD 600</strong></td>
        <td>Fetch</td>
        <td>5</td>
        <td>MAR &larr; 101, MDR &larr; "ADD 600", IR &larr; "ADD 600", PC &larr; 102</td>
        <td>MEM_READ = 1</td>
      </tr>
      <tr>
        <td>Decode</td>
        <td>2</td>
        <td>Opcode parsed: ADD; Second operand address resolved: 600</td>
        <td>None (Internal CU)</td>
      </tr>
      <tr>
        <td>Execute</td>
        <td>3</td>
        <td>MAR &larr; 600, MDR &larr; 1200, <strong>Accumulator &larr; 3456 + 1200 = 4656</strong></td>
        <td>MEM_READ = 1, ALU_OP = ADD</td>
      </tr>
      <tr>
        <td rowspan="3"><strong>102: STORE 700</strong></td>
        <td>Fetch</td>
        <td>5</td>
        <td>MAR &larr; 102, MDR &larr; "STORE 700", IR &larr; "STORE 700", PC &larr; 103</td>
        <td>MEM_READ = 1</td>
      </tr>
      <tr>
        <td>Decode</td>
        <td>2</td>
        <td>Opcode parsed: STORE; Destination address resolved: 700</td>
        <td>None (Internal CU)</td>
      </tr>
      <tr>
        <td>Execute</td>
        <td>3</td>
        <td>MAR &larr; 700, MDR &larr; 4656, <strong>Memory[700] &larr; 4656 in RAM</strong></td>
        <td>MEM_WRITE = 1</td>
      </tr>
      <tr>
        <td><strong>103: HALT</strong></td>
        <td>Complete</td>
        <td>1</td>
        <td>Machine cycle halted. Final result in RAM[700] verified: 4656</td>
        <td>All lines idle</td>
      </tr>
    </tbody>
  </table>

  <h2>4.3 Test Case 3: Head-to-Head Benchmark — Programmed I/O (PIO) vs. DMA (64 KB)</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th>Benchmark Parameter</th>
        <th>Programmed I/O (CPU Polling)</th>
        <th>DMA Controller (Intel 8237)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Block Transfer Size</strong></td>
        <td>64 KB (65,536 Bytes)</td>
        <td>64 KB (65,536 Bytes)</td>
      </tr>
      <tr>
        <td><strong>Execution Cost per Byte</strong></td>
        <td>24 CPU Cycles (IN/TEST/MOV/LOOP)</td>
        <td>1 Bus Cycle (+8 Setup Clocks)</td>
      </tr>
      <tr>
        <td><strong>Total CPU Cycles Spent</strong></td>
        <td>1,572,864 Clocks</td>
        <td>8 Setup Clocks (+65,536 Bus Clocks)</td>
      </tr>
      <tr>
        <td><strong>CPU Availability for User Code</strong></td>
        <td>0.0% (Frozen in busy-wait)</td>
        <td>100.0% (Smooth execution)</td>
      </tr>
      <tr>
        <td><strong>Speedup &amp; Cycles Saved</strong></td>
        <td>Baseline (1.0x)</td>
        <td>24.0x Faster (1,507,320 Cycles Saved)</td>
      </tr>
    </tbody>
  </table>

  <h2>4.4 Test Case 4: Hardware Interrupt (IRQ 14) &amp; Kernel ISR Context-Switch Trace</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 10%;">Phase</th>
        <th style="width: 16%;">Privilege Mode</th>
        <th style="width: 44%;">Hardware &amp; Kernel Event</th>
        <th style="width: 30%;">Stack &amp; Scheduler Impact</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1&ndash;2</strong></td>
        <td>User (Ring 3)</td>
        <td>DMA reaches TC=0, drops HOLD=0, asserts IRQ 14; 8259 PIC sets ISR[14]=1 and INTR=1</td>
        <td>Waiting process remains BLOCKED</td>
      </tr>
      <tr>
        <td><strong>3&ndash;4</strong></td>
        <td>Ring 3 &rarr; Ring 0</td>
        <td>CPU checks IF=1, pulses INTA, latches vector 0x2E, pushes EFLAGS/CS/EIP onto Kernel Stack</td>
        <td>Kernel Stack ESP=0x7FF4; IF=0</td>
      </tr>
      <tr>
        <td><strong>5&ndash;7</strong></td>
        <td>Kernel (Ring 0)</td>
        <td>Indexes IDT[0x2E] &rarr; nvme_dma_isr, validates RAM[0x8000+], writes EOI (0x20) to Port 0x20</td>
        <td>PID=42 transitions BLOCKED &rarr; READY</td>
      </tr>
      <tr>
        <td><strong>8</strong></td>
        <td>User (Ring 3)</td>
        <td>IRET pops EIP (0x0444), CS (0x001B), and EFLAGS (restoring IF=1)</td>
        <td>Stack restored (ESP=0x8000); resumes</td>
      </tr>
    </tbody>
  </table>

  <!-- SECTION 5 -->
  <h1>5. Software Engineering & Deployment Architecture</h1>
  <p>
    The project is engineered as a zero-dependency standalone web platform and modern modular React application:
  </p>
  <ul>
    <li><strong>Hosted GitHub Pages Live Prototype:</strong> <a href="https://smoothnoperator.github.io/OS-Visual-Simulation/standalone.html">https://smoothnoperator.github.io/OS-Visual-Simulation/standalone.html</a> (Repository: <code>https://github.com/SmoothnOperator/OS-Visual-Simulation</code>).</li>
    <li><strong>Zero-Install Offline Standalone (<code>standalone.html</code>):</strong> A consolidated self-contained application file running directly in modern web browsers without internet access or Node.js runtime.</li>
    <li><strong>React 19 Vite Development Build:</strong> Modular component structure (<code>DmaSimulator.jsx</code>, <code>InstructionCycleLab.jsx</code>, <code>CpuXrayModal.jsx</code>) with Web Audio API procedural synthesis.</li>
  </ul>

  <!-- SECTION 6 -->
  <h1>6. Conclusion & Architectural Insights</h1>

  <h2>6.1 Summary of Architectural Findings</h2>
  <p>
    The <strong>OS-ArchLab</strong> interactive simulation platform provides rigorous empirical proof of low-level hardware concurrency mechanisms that govern operating system performance. By transforming abstract microarchitectural protocols into cycle-accurate, observable silicon events, the workbench successfully bridges the divide between textbook operating systems theory and physical hardware implementation.
  </p>
  <p>
    Through quantitative experimentation on the tripartite system bus and finite state machines, several critical architectural principles were validated:
  </p>
  <ul>
    <li><strong>Elimination of the Programmed I/O Bottleneck:</strong> Without Direct Memory Access, the processor wastes billions of clock cycles executing tight polling loops and register-shuttling routines. Delegating autonomous data streaming to a dedicated bus master coprocessor (Intel 8237) releases the CPU to execute user threads concurrently.</li>
    <li><strong>Empirical Verification of DMA Trade-Offs:</strong>
      <ul>
        <li><em>Burst Mode</em> achieves maximum bulk transfer throughput (16 bytes in 16 cycles) by holding bus mastership continuously, making it optimal for disk paging swap-ins, but incurs 100% CPU stall wait-states.</li>
        <li><em>Cycle Stealing Mode</em> trades total transfer duration for system responsiveness, interleaving bus tenure so that the processor maintains ~50% active utilization, which is essential for interactive multitasking kernels.</li>
        <li><em>Transparent Mode</em> demonstrates that dynamic bus snooping during internal ALU instruction phases enables concurrent data transfer with <strong>zero CPU stall cycles</strong> and 100% active processor efficiency.</li>
      </ul>
    </li>
    <li><strong>Isolation via High-Impedance Tri-State Logic:</strong> Cycle-by-cycle logic analyzer waveforms verify that electrical bus contention is prevented through the <code>HOLD</code> / <code>HLDA</code> handshake, wherein the CPU electrically isolates its address and data lines (state <em>Z</em>) before peripheral data transfers begin.</li>
    <li><strong>Micro-Architectural Von Neumann Determinism:</strong> The 31-step execution stepper traces the exact register-transfer level (RTL) transitions across the Program Counter (PC), Memory Address Register (MAR), Memory Data Register (MDR), Instruction Register (IR), and Accumulator (AC), confirming that internal register operations remain decoupled from external DRAM latency.</li>
  </ul>

  <h2>6.2 Practical Significance in Modern Operating Systems</h2>
  <p>
    While contemporary processors operate at multi-gigahertz clock rates across multi-channel PCIe Gen5/Gen6 highways, the fundamental arbitration and concurrency principles modeled in OS-ArchLab remain central to modern kernel engineering:
  </p>
  <ul>
    <li><strong>Zero-Copy I/O & DMA Buffers:</strong> Modern Linux kernel subsystems (such as <code>io_uring</code>, <code>DMA-BUF</code>, and Direct I/O) directly inherit the bus mastering concepts simulated in this lab, eliminating intermediate kernel memory copies.</li>
    <li><strong>NVMe Asynchronous Queuing:</strong> Solid-state drives rely on hardware submission and completion queues mapped into host DRAM via direct bus mastering, operating under the same request-acknowledge dynamics demonstrated in our peripheral interface.</li>
    <li><strong>Real-Time Kernel Scheduling:</strong> Understanding bus preemption and cycle stealing is foundational for designing deterministic hard real-time operating systems (RTOS), where peripheral bus contention must not induce deadline misses in critical control threads.</li>
  </ul>

  <h2>6.3 Scope for Future Architectural Enhancements</h2>
  <p>
    The modular architecture of OS-ArchLab provides a scalable foundation for modeling advanced computing systems. Future technical extensions planned for subsequent development phases include:
  </p>
  <ul>
    <li><strong>Scatter-Gather Virtual DMA:</strong> Simulating chained physical memory descriptors to illustrate how the OS kernel maps non-contiguous physical pages into contiguous peripheral streams under virtual memory paging.</li>
    <li><strong>Hardware Cache Coherency Snooping (MESI / MOESI):</strong> Modeling bus snooping protocols to visualize how DMA writes to physical DRAM invalidate or update stale cache lines residing in CPU L1/L2 caches.</li>
    <li><strong>Multicore Shared Crossbar & NUMA Topologies:</strong> Expanding the bus highway into a non-blocking crossbar interconnect with symmetric multi-core arbitration, demonstrating memory bus saturation under high multi-threaded contention.</li>
  </ul>

  <h2>6.4 Final Concluding Remarks</h2>
  <p>
    In conclusion, <strong>OS-ArchLab</strong> achieves its educational and technical objectives by delivering a dual-module laboratory workbench that unites cycle-accurate bus arbitration with granular instruction execution. By empowering students and researchers to inspect, step, and analyze hardware states at discrete clock intervals, the platform transforms opaque integrated circuits into an open, deterministic, and highly engaging learning environment.
  </p>

  <div style="margin-top: 24pt; border-top: 1pt solid #000000; padding-top: 8pt; text-align: center; font-size: 11pt;">
    <em>Report submitted for the course <strong>Operating Systems (23CSE301)</strong> &bull; Department of Computer Science & Engineering &bull; JAIN (Deemed-to-be University)</em>
  </div>

</body>
</html>
"""

html_path = os.path.join(workspace_dir, "OS_ARCHLAB_PROJECT_REPORT.html")
with open(html_path, "w", encoding="utf-8") as f:
    f.write(html_content)
print(f"Generated HTML: {html_path}")

# ==========================================
# 2. COMPILE TO PDF (Chrome Headless)
# ==========================================
pdf_path = os.path.join(workspace_dir, "OS_ARCHLAB_PROJECT_REPORT.pdf")
chrome_paths = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
]
chrome_bin = next((p for p in chrome_paths if os.path.exists(p)), None)

if chrome_bin:
    cmd = [
        chrome_bin,
        "--headless=new",
        "--disable-gpu",
        "--allow-file-access-from-files",
        f"--print-to-pdf={pdf_path}",
        "--print-to-pdf-no-header",
        html_path
    ]
    print("Generating PDF via Chrome headless...")
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0 and os.path.exists(pdf_path):
        print(f"Generated PDF: {pdf_path} ({os.path.getsize(pdf_path)} bytes)")
        if os.path.exists(artifact_dir):
            shutil.copy2(pdf_path, os.path.join(artifact_dir, "OS_ARCHLAB_PROJECT_REPORT.pdf"))
            print("Copied PDF to artifact directory.")
    else:
        print("Chrome PDF generation returned code:", res.returncode, res.stderr)
else:
    print("Chrome not found for PDF compilation.")

# ==========================================
# 3. BUILD DOCX (python-docx, Strict TNR, 16/14/12)
# ==========================================
doc = docx.Document()

# Page Margins: 1 inch (72 pt) all around
sections = doc.sections
for s in sections:
    s.top_margin = Inches(1)
    s.bottom_margin = Inches(1)
    s.left_margin = Inches(1)
    s.right_margin = Inches(1)

# Set base style to Times New Roman
style_normal = doc.styles['Normal']
font_normal = style_normal.font
font_normal.name = 'Times New Roman'
font_normal.size = Pt(12)
font_normal.color.rgb = RGBColor(0, 0, 0)

def add_title(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(16)
    run.font.bold = True
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4)
    return p

def add_heading_1(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(16)
    run.font.bold = True
    run.font.color.rgb = RGBColor(0, 0, 0)
    return p

def add_heading_2(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(14)
    run.font.bold = True
    run.font.color.rgb = RGBColor(0, 0, 0)
    return p

def add_heading_3(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(14)
    run.font.bold = True
    run.font.italic = True
    run.font.color.rgb = RGBColor(0, 0, 0)
    return p

def add_body(text, bold_prefix=None, space_after=6):
    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = 1.25
    p.paragraph_format.space_after = Pt(space_after)
    if bold_prefix:
        r_pre = p.add_run(bold_prefix)
        r_pre.font.name = 'Times New Roman'
        r_pre.font.size = Pt(12)
        r_pre.font.bold = True
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(12)
    return p

def format_cell(cell, text, bold=False, italic=False, align=WD_ALIGN_PARAGRAPH.LEFT, font_size=12):
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = align
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.15
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.italic = italic
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

# Header Block
add_title("JAIN (Deemed-to-be University)")
p_dept = doc.add_paragraph()
p_dept.alignment = WD_ALIGN_PARAGRAPH.CENTER
r_dept = p_dept.add_run("Department of Computer Science & Engineering\nCourse: Operating Systems (23CSE301) • Module 1")
r_dept.font.name = 'Times New Roman'
r_dept.font.size = Pt(14)
r_dept.font.bold = True
p_dept.paragraph_format.space_after = Pt(12)

add_title("OS VISUALIZATION & SIMULATION REPORT")
p_lab = doc.add_paragraph()
p_lab.alignment = WD_ALIGN_PARAGRAPH.CENTER
r_lab = p_lab.add_run("OPERATING SYSTEM ARCHITECTURE LAB (OS-ArchLab)")
r_lab.font.name = 'Times New Roman'
r_lab.font.size = Pt(14)
r_lab.font.bold = True
p_lab.paragraph_format.space_after = Pt(4)

p_sub = doc.add_paragraph()
p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
r_sub = p_sub.add_run("An Interactive Hardware-Accurate Simulation Workbench for Direct Memory Access (DMA) Modes & CPU Instruction Execution Cycle Architecture")
r_sub.font.name = 'Times New Roman'
r_sub.font.size = Pt(14)
r_sub.font.italic = True
p_sub.paragraph_format.space_after = Pt(16)

# Meta Table
meta_t = doc.add_table(rows=1, cols=2)
meta_t.alignment = WD_TABLE_ALIGNMENT.CENTER
meta_t.autofit = False
meta_t.columns[0].width = Inches(3.2)
meta_t.columns[1].width = Inches(3.3)

format_cell(meta_t.cell(0, 0), "Submitted To:\nProf. Shivashish Gour\nDepartment of Computer Science & Engineering\nJAIN (Deemed-to-be University)", bold=False, font_size=12)
format_cell(meta_t.cell(0, 1), "Submitted By (Project Team):\n• Nikhil — USN: 25BTRBT026\n• Sakshi — USN: 25BTRC0045\nDepartment of Computer Science & Engineering", bold=False, font_size=12)

# Team Roles Table
add_heading_2("Project Team & Technical Responsibilities")
team_t = doc.add_table(rows=3, cols=3)
team_t.alignment = WD_TABLE_ALIGNMENT.CENTER
headers = ["Team Member & USN", "Module & Domain", "Key Technical Deliverables"]
for i, h in enumerate(headers):
    format_cell(team_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)

format_cell(team_t.cell(1, 0), "Nikhil\nUSN: 25BTRBT026", bold=True)
format_cell(team_t.cell(1, 1), "Direct Memory Access (DMA) & System Bus Arbitration")
format_cell(team_t.cell(1, 2), "Intel 8237 finite state machine, HOLD/HLDA bus handshaking, 24-cycle logic timing analyzer, interactive contention gauges, and silicon ALU X-Ray modal.")

format_cell(team_t.cell(2, 0), "Sakshi\nUSN: 25BTRC0045", bold=True)
format_cell(team_t.cell(2, 1), "CPU Instruction Execution Cycle & Machine Registers")
format_cell(team_t.cell(2, 2), "Von Neumann 3-phase machine cycle (Fetch, Decode, Execute), 31-step discrete micro-operations engine, register bank tracking (PC, MAR, MDR, IR, AC), and RAM matrix.")

# 1. Executive Summary
add_heading_1("1. Executive Summary & Problem Formulation")
add_heading_2("1.1 Pedagogical Context & Motivation")
add_body("In contemporary computer engineering curricula, understanding low-level hardware concurrency presents a significant pedagogical obstacle. Foundational concepts such as high-impedance tri-state isolation, hardware bus arbitration handshakes (HOLD / HLDA), cycle-stealing delays, and register-transfer micro-operations occur at sub-nanosecond intervals within integrated circuits.")
add_body("OS-ArchLab was engineered as an interactive, cycle-accurate visual simulation platform that translates abstract hardware-operating system interactions into tangible, measurable silicon events.")

add_heading_2("1.2 Core Architectural Bottlenecks Addressed")
add_body(" Without Direct Memory Access, the CPU must execute polling loops and individual register-shuttling instructions for every single byte moved between peripherals and RAM, starving compute threads.", bold_prefix="• The Programmed I/O Bottleneck:")
add_body(" The system address and data buses are shared parallel electrical conduits. If multiple devices drive signals simultaneously, electrical bus contention corrupts data. A bus arbiter is strictly required.", bold_prefix="• Bus Contention & Arbitration:")
add_body(" The Von Neumann machine cycle consists of discrete micro-operations requiring exact coordination of internal registers (PC, MAR, MDR, IR, AC) and control unit strobes.", bold_prefix="• Microscopic Machine Cycle Transparency:")

# 2. Theoretical Foundations
add_heading_1("2. Theoretical Foundations")
add_heading_2("2.1 Direct Memory Access (DMA) Principles")
add_body("The Direct Memory Access (DMA) controller (modeled after the industry-standard Intel 8237) functions as a dedicated coprocessor that assumes bus mastership to stream data directly between I/O peripherals (such as NVMe drives or network interfaces) and physical RAM without CPU polling loops.")

add_heading_2("2.2 The 4-Phase Hardware Handshake Protocol")
add_body(" The I/O peripheral fills its buffer and asserts DREQ high to the DMA Controller.", bold_prefix="1. DMA Request (DREQ = 1):")
add_body(" The DMA Controller asserts HOLD to the host CPU, requesting bus mastership.", bold_prefix="2. Bus Request (HOLD = 1):")
add_body(" The CPU finishes its current machine cycle, places its address, data, and control lines into high-impedance (tri-state mode Z), and returns HLDA = 1.", bold_prefix="3. Bus Grant & Tri-State (HLDA = 1):")
add_body(" The DMA controller asserts DACK, places target physical RAM addresses onto the address bus, and transfers data directly over the data bus at memory speed.", bold_prefix="4. Acknowledge & Transfer (DACK = 0):")

add_heading_2("2.3 Comparison of the Three DMA Operating Modes")
dma_t = doc.add_table(rows=5, cols=4)
dma_t.alignment = WD_TABLE_ALIGNMENT.CENTER
dma_cols = ["Architectural Metric", "Burst Mode", "Cycle Stealing", "Transparent Mode"]
for i, h in enumerate(dma_cols):
    format_cell(dma_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)

dma_rows = [
    ("Bus Holding Duration", "Continuous until block complete", "1 cycle per byte transferred", "Scheduled in CPU ALU cycles"),
    ("CPU Operational Status", "Completely stalled (0% active)", "Interleaved (~50% active)", "Fully active (100% active)"),
    ("Total Transfer Time", "Lowest (Fastest bulk transfer)", "Moderate (Arbitration overhead)", "Variable (Depends on CPU mix)"),
    ("Optimal Use-Case", "Disk sector reads, page swap-ins", "Real-time sensors, keyboard", "High-performance compute loops")
]
for r_idx, row_vals in enumerate(dma_rows):
    for c_idx, val in enumerate(row_vals):
        format_cell(dma_t.cell(r_idx + 1, c_idx), val, bold=(c_idx == 0))

add_heading_2("2.4 CPU Instruction Execution Cycle & Machine Micro-Operations")
add_body("Every Von Neumann instruction is processed through three fundamental sequential phases:")
add_body(" Address in Program Counter (PC) is copied to Memory Address Register (MAR). A MEM_READ strobe retrieves the instruction word into Memory Data Register (MDR), which transfers to Instruction Register (IR). PC is incremented.", bold_prefix="• Fetch Phase (5 Clocks):")
add_body(" The Control Unit interprets the opcode bits and decodes the operand address.", bold_prefix="• Decode Phase (2-3 Clocks):")
add_body(" The Control Unit coordinates register moves, activates the Arithmetic Logic Unit (ALU), or writes results into RAM.", bold_prefix="• Execute Phase (3-4 Clocks):")

# 3. System Architecture
add_heading_1("3. System Architecture & Simulation Modules")
add_heading_2("3.1 Module 1: The DMA Modes Simulator")
add_body("Module 1 implements an Intel 8237 finite state machine with interactive parameter configuration (Burst, Cycle Stealing, Transparent), configurable block sizes (8, 16, 32 bytes), and real-time execution speeds. It features an interactive HUD gauges cluster (Bus Saturation, PCIe Bandwidth Multiplier, and Clock Harmonic Overclocking from 1.60 GHz to 4.80 GHz), a silicon microarchitecture ALU X-Ray popover, and a 24-cycle digital logic analyzer.")

add_heading_2("3.2 Module 2: The CPU Instruction Execution Cycle Lab")
add_body("Module 2 models a complete Von Neumann execution pipeline executing an arithmetic assembly sequence: LOAD 500 (AC <- RAM[500] = 3456), ADD 600 (AC <- AC + RAM[600] = 4656), STORE 700 (RAM[700] <- AC = 4656), and HALT. The engine provides discrete clock-by-clock stepping across 31 individual micro-operations, with live telemetry reflecting values in PC, MAR, MDR, IR, and Accumulator (AC).")

# 4. Experimental Results
add_heading_1("4. Experimental Results & Verification")
add_heading_2("4.1 Test Case 1: DMA Mode Performance Matrix (16-Byte Transfer Benchmark)")
res_t = doc.add_table(rows=6, cols=4)
res_t.alignment = WD_TABLE_ALIGNMENT.CENTER
res_cols = ["Performance Metric", "Burst Mode", "Cycle Stealing", "Transparent Mode"]
for i, h in enumerate(res_cols):
    format_cell(res_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)

res_rows = [
    ("Block Size Transferred", "16 Bytes", "16 Bytes", "16 Bytes"),
    ("Total System Clocks", "16 Cycles", "32 Cycles", "24 Cycles"),
    ("CPU Cycles Stalled", "16 Cycles (100% stalled)", "16 Cycles (50% stalled)", "0 Cycles (0% stalled)"),
    ("CPU Active Utilization", "0.0%", "50.0%", "100.0%"),
    ("RAM Data Integrity (0x8000+)", "Verified Correct", "Verified Correct", "Verified Correct")
]
for r_idx, row_vals in enumerate(res_rows):
    for c_idx, val in enumerate(row_vals):
        format_cell(res_t.cell(r_idx + 1, c_idx), val, bold=(c_idx == 0))

add_heading_2("4.2 Test Case 2: 31-Step RTL Micro-Operation Breakdown")
rtl_t = doc.add_table(rows=11, cols=4)
rtl_t.alignment = WD_TABLE_ALIGNMENT.CENTER
rtl_cols = ["Instruction", "Phase", "Micro-Operation Transition (RTL)", "Control Strobes"]
for i, h in enumerate(rtl_cols):
    format_cell(rtl_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)

rtl_rows = [
    ("100: LOAD 500", "Fetch (5)", "MAR <- 100, MDR <- 'LOAD 500', IR <- 'LOAD 500', PC <- 101", "MEM_READ = 1"),
    ("100: LOAD 500", "Decode (2)", "Opcode parsed: LOAD; Target address resolved: 500", "None (Internal CU)"),
    ("100: LOAD 500", "Execute (3)", "MAR <- 500, MDR <- 3456, Accumulator (AC) <- 3456", "MEM_READ = 1"),
    ("101: ADD 600", "Fetch (5)", "MAR <- 101, MDR <- 'ADD 600', IR <- 'ADD 600', PC <- 102", "MEM_READ = 1"),
    ("101: ADD 600", "Decode (2)", "Opcode parsed: ADD; Operand address resolved: 600", "None (Internal CU)"),
    ("101: ADD 600", "Execute (3)", "MAR <- 600, MDR <- 1200, AC <- 3456 + 1200 = 4656", "MEM_READ = 1, ALU_OP = ADD"),
    ("102: STORE 700", "Fetch (5)", "MAR <- 102, MDR <- 'STORE 700', IR <- 'STORE 700', PC <- 103", "MEM_READ = 1"),
    ("102: STORE 700", "Decode (2)", "Opcode parsed: STORE; Destination address resolved: 700", "None (Internal CU)"),
    ("102: STORE 700", "Execute (3)", "MAR <- 700, MDR <- 4656, RAM[700] <- 4656 written", "MEM_WRITE = 1"),
    ("103: HALT", "Complete (1)", "Machine cycle halted. Final result in RAM[700] verified: 4656", "All lines idle")
]
for r_idx, row_vals in enumerate(rtl_rows):
    for c_idx, val in enumerate(row_vals):
        format_cell(rtl_t.cell(r_idx + 1, c_idx), val, bold=(c_idx == 0))

add_heading_2("4.3 Test Case 3: Head-to-Head Benchmark — Programmed I/O (PIO) vs. DMA (64 KB)")
pio_t = doc.add_table(rows=6, cols=3)
pio_t.alignment = WD_TABLE_ALIGNMENT.CENTER
pio_cols = ["Benchmark Metric", "Programmed I/O (CPU Polling)", "DMA Controller (Intel 8237)"]
for i, h in enumerate(pio_cols):
    format_cell(pio_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)

pio_rows = [
    ("Block Transfer Size", "64 KB (65,536 Bytes)", "64 KB (65,536 Bytes)"),
    ("Clock Cost per Byte", "24 CPU Cycles (IN/TEST/MOV/LOOP)", "1 Bus Cycle (+8 Setup Clocks)"),
    ("Total CPU Cycles Spent", "1,572,864 Clocks", "8 Setup Clocks (+65,536 Bus Clocks)"),
    ("User Thread Availability", "0.0% (Frozen in Polling Loop)", "100.0% (Smooth 60 FPS Execution)"),
    ("Speedup & Cycles Saved", "Baseline (1.0x)", "24.0x Faster (1,507,320 Cycles Saved)")
]
for r_idx, row_vals in enumerate(pio_rows):
    for c_idx, val in enumerate(row_vals):
        format_cell(pio_t.cell(r_idx + 1, c_idx), val, bold=(c_idx == 0))

add_heading_2("4.4 Test Case 4: Hardware Interrupt (IRQ 14) & Kernel ISR Context-Switch Trace")
irq_t = doc.add_table(rows=5, cols=4)
irq_t.alignment = WD_TABLE_ALIGNMENT.CENTER
irq_cols = ["Phase", "Privilege Mode", "Hardware & Kernel Event", "Stack & OS Scheduler Impact"]
for i, h in enumerate(irq_cols):
    format_cell(irq_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)

irq_rows = [
    ("1–2", "User (Ring 3)", "DMA reaches TC=0, drops HOLD=0, asserts IRQ 14; 8259 PIC sets ISR[14]=1 and INTR=1", "Waiting process remains BLOCKED"),
    ("3–4", "Ring 3 -> Ring 0", "CPU checks IF=1, pulses INTA, reads vector 0x2E, pushes EFLAGS/CS/EIP onto Kernel Stack", "Kernel Stack ESP=0x7FF4; IF=0"),
    ("5–7", "Kernel (Ring 0)", "Looks up IDT[0x2E] -> nvme_dma_isr, validates RAM[0x8000+], writes EOI (0x20) to Port 0x20", "PID=42 transitions BLOCKED -> READY"),
    ("8", "User (Ring 3)", "IRET pops EIP (0x0444), CS (0x001B), and EFLAGS (restoring IF=1)", "Stack restored (ESP=0x8000); user resumes")
]
for r_idx, row_vals in enumerate(irq_rows):
    for c_idx, val in enumerate(row_vals):
        format_cell(irq_t.cell(r_idx + 1, c_idx), val, bold=(c_idx == 0))

# 5. Software Engineering
add_heading_1("5. Software Engineering & Deployment Architecture")
add_body("The project is engineered as a zero-dependency standalone web platform and modern modular React application:")
add_body(" https://smoothnoperator.github.io/OS-Visual-Simulation/standalone.html (Repository: https://github.com/SmoothnOperator/OS-Visual-Simulation)", bold_prefix="• Hosted GitHub Pages Live Prototype:")
add_body(" A consolidated self-contained application file running directly in modern web browsers without internet access or Node.js runtime.", bold_prefix="• Zero-Install Offline Standalone (standalone.html):")
add_body(" Modular component structure (DmaSimulator.jsx, InstructionCycleLab.jsx, PioRaceModal.jsx, IrqContextModal.jsx, CpuXrayModal.jsx) with Web Audio API procedural synthesis.", bold_prefix="• React 19 Vite Development Build:")

# 6. Conclusion
add_heading_1("6. Conclusion & Architectural Insights")

add_heading_2("6.1 Summary of Architectural Findings")
add_body("The OS-ArchLab interactive simulation platform provides rigorous empirical proof of low-level hardware concurrency mechanisms that govern operating system performance. By transforming abstract microarchitectural protocols into cycle-accurate, observable silicon events, the workbench successfully bridges the divide between textbook operating systems theory and physical hardware implementation.")
add_body("Through quantitative experimentation on the tripartite system bus and finite state machines, several critical architectural principles were validated:")
add_body(" Without Direct Memory Access, the processor wastes billions of clock cycles executing tight polling loops and register-shuttling routines. Delegating autonomous data streaming to a dedicated bus master coprocessor (Intel 8237) releases the CPU to execute user threads concurrently.", bold_prefix="• Elimination of Programmed I/O Bottleneck:")
add_body(" Burst Mode achieves maximum bulk transfer throughput (16 bytes in 16 cycles) by monopolizing the bus, making it optimal for disk paging, but forces 100% CPU stall wait-states. Cycle Stealing Mode trades transfer latency for system responsiveness, interleaving bus tenure so that the processor maintains ~50% active utilization. Transparent Mode proves that dynamic bus snooping during internal ALU phases enables concurrent data transfer with zero CPU stall cycles and 100% active processor efficiency.", bold_prefix="• Empirical Verification of DMA Trade-Offs:")
add_body(" Cycle-by-cycle logic analyzer waveforms verify that electrical bus contention is prevented through the HOLD / HLDA handshake, wherein the CPU electrically isolates its address and data lines (state Z) before peripheral data transfers begin.", bold_prefix="• Isolation via High-Impedance Tri-State Logic:")
add_body(" The 31-step execution stepper traces the exact register-transfer level (RTL) transitions across the Program Counter (PC), Memory Address Register (MAR), Memory Data Register (MDR), Instruction Register (IR), and Accumulator (AC), confirming that internal register operations remain decoupled from external DRAM latency.", bold_prefix="• Micro-Architectural Von Neumann Determinism:")

add_heading_2("6.2 Practical Significance in Modern Operating Systems")
add_body("While contemporary processors operate at multi-gigahertz clock rates across multi-channel PCIe Gen5/Gen6 highways, the fundamental arbitration and concurrency principles modeled in OS-ArchLab remain central to modern kernel engineering:")
add_body(" Modern Linux kernel subsystems (such as io_uring, DMA-BUF, and Direct I/O) directly inherit the bus mastering concepts simulated in this lab, eliminating intermediate kernel memory copies.", bold_prefix="• Zero-Copy I/O & DMA Buffers:")
add_body(" Solid-state drives rely on hardware submission and completion queues mapped into host DRAM via direct bus mastering, operating under the same request-acknowledge dynamics demonstrated in our peripheral interface.", bold_prefix="• NVMe Asynchronous Queuing:")
add_body(" Understanding bus preemption and cycle stealing is foundational for designing deterministic hard real-time operating systems (RTOS), where peripheral bus contention must not induce deadline misses in critical control threads.", bold_prefix="• Real-Time Kernel Scheduling:")

add_heading_2("6.3 Scope for Future Architectural Enhancements")
add_body("The modular architecture of OS-ArchLab provides a scalable foundation for modeling advanced computing systems. Future technical extensions planned for subsequent development phases include:")
add_body(" Simulating chained physical memory descriptors to illustrate how the OS kernel maps non-contiguous physical pages into contiguous peripheral streams under virtual memory paging.", bold_prefix="• Scatter-Gather Virtual DMA:")
add_body(" Modeling bus snooping protocols to visualize how DMA writes to physical DRAM invalidate or update stale cache lines residing in CPU L1/L2 caches.", bold_prefix="• Hardware Cache Coherency Snooping (MESI / MOESI):")
add_body(" Expanding the bus highway into a non-blocking crossbar interconnect with symmetric multi-core arbitration, demonstrating memory bus saturation under high multi-threaded contention.", bold_prefix="• Multicore Shared Crossbar & NUMA Topologies:")

add_heading_2("6.4 Final Concluding Remarks")
add_body("In conclusion, OS-ArchLab achieves its educational and technical objectives by delivering a dual-module laboratory workbench that unites cycle-accurate bus arbitration with granular instruction execution. By empowering students and researchers to inspect, step, and analyze hardware states at discrete clock intervals, the platform transforms opaque integrated circuits into an open, deterministic, and highly engaging learning environment.")

p_foot = doc.add_paragraph()
p_foot.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_foot.paragraph_format.space_before = Pt(24)
r_foot = p_foot.add_run("Report submitted for the course Operating Systems (23CSE301) • Department of Computer Science & Engineering • JAIN (Deemed-to-be University)")
r_foot.font.name = 'Times New Roman'
r_foot.font.size = Pt(11)
r_foot.font.italic = True

docx_path = os.path.join(workspace_dir, "OS_ARCHLAB_PROJECT_REPORT.docx")
doc.save(docx_path)
print(f"Generated DOCX: {docx_path}")
if os.path.exists(artifact_dir):
    shutil.copy2(docx_path, os.path.join(artifact_dir, "OS_ARCHLAB_PROJECT_REPORT.docx"))
    print("Copied DOCX to artifact directory.")
