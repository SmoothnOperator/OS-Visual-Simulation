# -*- coding: utf-8 -*-
"""
Dedicated Word Document Generator (.docx)
Title: OS VISUALIZATION & SIMULATION REPORT
University: JAIN (Deemed-to-be University)
Course: Operating Systems (23CSE301)
Students: Nikhil (25BTRBT026) & Sakshi (25BTRC0045)
Evaluator: Prof. Shivashish Gour
Font: Times New Roman throughout
Sizes: Main Heading = 16pt, Subheading = 14pt, Content = 12pt
"""
import os
import sys
import shutil
import docx
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls

import io

if isinstance(sys.stdout, io.TextIOWrapper):
    sys.stdout.reconfigure(encoding='utf-8')

workspace_dir = r"d:\code\os visual"
artifact_dir = r"C:\Users\NIKHI\.gemini\antigravity\brain\2bd4a69d-7956-4b3b-97bb-f54ae0d89d94"

doc = docx.Document()

# Page Margins: 1 inch (72 pt) all around
for s in doc.sections:
    s.top_margin = Inches(1)
    s.bottom_margin = Inches(1)
    s.left_margin = Inches(1)
    s.right_margin = Inches(1)
    
    # Add page number in footer
    footer = s.footer
    f_p = footer.paragraphs[0]
    f_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    f_run = f_p.add_run("JAIN (Deemed-to-be University) • OS-ArchLab Report")
    f_run.font.name = 'Times New Roman'
    f_run.font.size = Pt(10)
    f_run.font.italic = True
    f_run.font.color.rgb = RGBColor(120, 120, 120)

# Set base style to Times New Roman
style_normal = doc.styles['Normal']
font_normal = getattr(style_normal, 'font')  # type: ignore
font_normal.name = 'Times New Roman'
font_normal.size = Pt(12)
font_normal.color.rgb = RGBColor(0, 0, 0)

def set_cell_shading(cell, fill_hex="EAEAEA"):
    tcPr = cell._tc.get_or_add_tcPr()
    for ch in list(tcPr):
        if ch.tag.endswith('shd'):
            tcPr.remove(ch)
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    vAlign = tcPr.find(qn('w:vAlign'))
    if vAlign is not None:
        vAlign.addprevious(shd)
    else:
        tcPr.append(shd)
def add_title(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(16)
    run.font.bold = True
    run.font.color.rgb = RGBColor(0, 0, 0)
    return p

def add_heading_1(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(20)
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
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(14)
    run.font.bold = True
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
        r_pre.font.color.rgb = RGBColor(0, 0, 0)
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(12)
    run.font.color.rgb = RGBColor(0, 0, 0)
    return p

def format_cell(cell, text, bold=False, italic=False, align=WD_ALIGN_PARAGRAPH.LEFT, font_size=12, is_header=False):
    cell.text = ""
    tcPr = cell._tc.get_or_add_tcPr()
    for ch in list(tcPr):
        if ch.tag.endswith('shd') or ch.tag.endswith('vAlign'):
            tcPr.remove(ch)
    if is_header:
        shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="EAEAEA"/>')
        tcPr.append(shd)
    vAlign = parse_xml(f'<w:vAlign {nsdecls("w")} w:val="center"/>')
    tcPr.append(vAlign)
    
    p = cell.paragraphs[0]
    p.alignment = align
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.15
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = RGBColor(0, 0, 0)

# ==========================================
# COVER / HEADER BLOCK (ALL CENTERED)
# ==========================================
add_title("JAIN (Deemed-to-be University)")

p_dept = doc.add_paragraph()
p_dept.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_dept.paragraph_format.space_before = Pt(0)
p_dept.paragraph_format.space_after = Pt(4)
r_dept = p_dept.add_run("Department of Computer Science & Engineering")
r_dept.font.name = 'Times New Roman'
r_dept.font.size = Pt(14)
r_dept.font.bold = True

p_course = doc.add_paragraph()
p_course.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_course.paragraph_format.space_before = Pt(0)
p_course.paragraph_format.space_after = Pt(14)
r_course = p_course.add_run("Course: Operating Systems (23CSE301) • Academic Module 1")
r_course.font.name = 'Times New Roman'
r_course.font.size = Pt(12)
r_course.font.bold = True

add_title("OS VISUALIZATION & SIMULATION REPORT")

p_lab = doc.add_paragraph()
p_lab.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_lab.paragraph_format.space_before = Pt(2)
p_lab.paragraph_format.space_after = Pt(4)
r_lab = p_lab.add_run("OPERATING SYSTEM ARCHITECTURE LAB (OS-ArchLab)")
r_lab.font.name = 'Times New Roman'
r_lab.font.size = Pt(14)
r_lab.font.bold = True

p_sub = doc.add_paragraph()
p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_sub.paragraph_format.space_before = Pt(0)
p_sub.paragraph_format.space_after = Pt(16)
r_sub = p_sub.add_run("An Interactive Hardware-Accurate Simulation Workbench for Direct Memory Access (DMA) Modes & CPU Instruction Execution Cycle Architecture")
r_sub.font.name = 'Times New Roman'
r_sub.font.size = Pt(12)
r_sub.font.italic = True

# Institutional Metadata Table (Grid with borders)
meta_t = doc.add_table(rows=1, cols=2)
meta_t.style = 'Table Grid'
meta_t.alignment = WD_TABLE_ALIGNMENT.CENTER
meta_t.autofit = False
meta_t.columns[0].width = Inches(3.25)
meta_t.columns[1].width = Inches(3.25)

format_cell(meta_t.cell(0, 0), "Submitted To:\nProf. Shivashish Gour\nDepartment of Computer Science & Engineering\nJAIN (Deemed-to-be University)", bold=False, font_size=12)
format_cell(meta_t.cell(0, 1), "Submitted By (Project Team):\n• Nikhil — USN: 25BTRBT026\n• Sakshi — USN: 25BTRC0045\nDepartment of Computer Science & Engineering", bold=False, font_size=12)

# ==========================================
# TEAM RESPONSIBILITIES TABLE
# ==========================================
add_heading_2("Project Team & Technical Responsibilities")
team_t = doc.add_table(rows=3, cols=3)
team_t.style = 'Table Grid'
team_t.alignment = WD_TABLE_ALIGNMENT.CENTER
team_headers = ["Team Member & USN", "Module & Primary Domain", "Key Technical Deliverables"]
for i, h in enumerate(team_headers):
    format_cell(team_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, is_header=True)

format_cell(team_t.cell(1, 0), "Nikhil\nUSN: 25BTRBT026", bold=True)
format_cell(team_t.cell(1, 1), "Direct Memory Access (DMA) & System Bus Arbitration")
format_cell(team_t.cell(1, 2), "Intel 8237 finite state machine, HOLD/HLDA bus handshaking, 24-cycle logic timing analyzer, interactive contention gauges, and silicon ALU X-Ray popover modal.")

format_cell(team_t.cell(2, 0), "Sakshi\nUSN: 25BTRC0045", bold=True)
format_cell(team_t.cell(2, 1), "CPU Instruction Execution Cycle & Machine Registers")
format_cell(team_t.cell(2, 2), "Von Neumann 3-phase machine cycle (Fetch, Decode, Execute), 31-step discrete micro-operations engine, register bank tracking (PC, MAR, MDR, IR, AC), and RAM matrix.")

# ==========================================
# 1. EXECUTIVE SUMMARY & PROBLEM FORMULATION
# ==========================================
add_heading_1("1. Executive Summary & Problem Formulation")

add_heading_2("1.1 Pedagogical Context & Motivation")
add_body("In contemporary computer engineering curricula, understanding low-level hardware concurrency presents a significant pedagogical obstacle. Foundational concepts such as high-impedance tri-state isolation, hardware bus arbitration handshakes (HOLD / HLDA), cycle-stealing delays, and register-transfer micro-operations occur at sub-nanosecond intervals within integrated circuits.")
add_body("OS-ArchLab was engineered as an interactive, cycle-accurate visual simulation platform that translates abstract hardware-operating system interactions into tangible, measurable silicon events.")

add_heading_2("1.2 Core Architectural Bottlenecks Addressed")
add_body(" Without Direct Memory Access, the CPU must execute polling loops and individual register-shuttling instructions for every single byte moved between peripherals and RAM, starving compute threads.", bold_prefix="• The Programmed I/O Bottleneck:")
add_body(" The system address and data buses are shared parallel electrical conduits. If multiple devices drive signals simultaneously, electrical bus contention corrupts data. A bus arbiter is strictly required.", bold_prefix="• Bus Contention & Arbitration:")
add_body(" The Von Neumann machine cycle consists of discrete micro-operations requiring exact coordination of internal registers (PC, MAR, MDR, IR, AC) and control unit strobes.", bold_prefix="• Microscopic Machine Cycle Transparency:")

# ==========================================
# 2. THEORETICAL FOUNDATIONS
# ==========================================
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
dma_t.style = 'Table Grid'
dma_t.alignment = WD_TABLE_ALIGNMENT.CENTER
dma_cols = ["Architectural Metric", "Burst Mode", "Cycle Stealing", "Transparent Mode"]
for i, h in enumerate(dma_cols):
    format_cell(dma_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, is_header=True)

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

# ==========================================
# 3. SYSTEM ARCHITECTURE & SIMULATION MODULES
# ==========================================
add_heading_1("3. System Architecture & Simulation Modules")

add_heading_2("3.1 Module 1: The DMA Modes Simulator")
add_body("Module 1 implements an Intel 8237 finite state machine with interactive parameter configuration (Burst, Cycle Stealing, Transparent), configurable block sizes (8, 16, 32 bytes), and real-time execution speeds. It features an interactive HUD gauges cluster (Bus Saturation, PCIe Bandwidth Multiplier, and Clock Harmonic Overclocking from 1.60 GHz to 4.80 GHz), a silicon microarchitecture ALU X-Ray popover, and a 24-cycle digital logic analyzer.")

add_heading_2("3.2 Module 2: The CPU Instruction Execution Cycle Lab")
add_body("Module 2 models a complete Von Neumann execution pipeline executing an arithmetic assembly sequence: LOAD 500 (AC <- RAM[500] = 3456), ADD 600 (AC <- AC + RAM[600] = 4656), STORE 700 (RAM[700] <- AC = 4656), and HALT. The engine provides discrete clock-by-clock stepping across 31 individual micro-operations, with live telemetry reflecting values in PC, MAR, MDR, IR, and Accumulator (AC).")

# ==========================================
# 4. EXPERIMENTAL RESULTS & VERIFICATION
# ==========================================
add_heading_1("4. Experimental Results & Verification")

add_heading_2("4.1 Test Case 1: DMA Mode Performance Matrix (16-Byte Transfer Benchmark)")
res_t = doc.add_table(rows=6, cols=4)
res_t.style = 'Table Grid'
res_t.alignment = WD_TABLE_ALIGNMENT.CENTER
res_cols = ["Performance Metric", "Burst Mode", "Cycle Stealing", "Transparent Mode"]
for i, h in enumerate(res_cols):
    format_cell(res_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, is_header=True)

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

add_heading_2("4.2 Test Case 2: Complete 31-Step RTL Micro-Operation Breakdown")
rtl_t = doc.add_table(rows=11, cols=4)
rtl_t.style = 'Table Grid'
rtl_t.alignment = WD_TABLE_ALIGNMENT.CENTER
rtl_cols = ["Instruction", "Phase", "Micro-Operation Transition (RTL)", "Control Strobes"]
for i, h in enumerate(rtl_cols):
    format_cell(rtl_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, is_header=True)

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
        format_cell(rtl_t.cell(r_idx + 1, c_idx), val, bold=(c_idx == 0), font_size=11)

add_heading_2("4.3 Test Case 3: Head-to-Head Benchmark — Programmed I/O (PIO) vs. DMA (64 KB)")
pio_t = doc.add_table(rows=6, cols=3)
pio_t.style = 'Table Grid'
pio_t.alignment = WD_TABLE_ALIGNMENT.CENTER
pio_cols = ["Benchmark Metric", "Programmed I/O (CPU Polling)", "DMA Controller (Intel 8237)"]
for i, h in enumerate(pio_cols):
    format_cell(pio_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, is_header=True)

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
irq_t.style = 'Table Grid'
irq_t.alignment = WD_TABLE_ALIGNMENT.CENTER
irq_cols = ["Phase", "Privilege Level", "Hardware & Kernel Event", "Stack & OS Scheduler Impact"]
for i, h in enumerate(irq_cols):
    format_cell(irq_t.cell(0, i), h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, is_header=True)

irq_rows = [
    ("1–2", "User (Ring 3)", "DMA reaches TC=0, drops HOLD=0, asserts IRQ 14; 8259 PIC sets ISR[14]=1 and INTR=1", "Waiting process remains BLOCKED"),
    ("3–4", "Ring 3 -> Ring 0", "CPU checks IF=1, pulses INTA, reads vector 0x2E, pushes EFLAGS/CS/EIP onto Kernel Stack", "Kernel Stack ESP moves to 0x7FF4; IF=0"),
    ("5–7", "Kernel (Ring 0)", "Looks up IDT[0x2E] -> nvme_dma_isr, validates RAM[0x8000+], writes EOI (0x20) to Port 0x20", "PID=42 transitions BLOCKED -> READY"),
    ("8", "User (Ring 3)", "IRET pops EIP (0x0444), CS (0x001B), and EFLAGS (restoring IF=1)", "Stack restored (ESP=0x8000); user resumes")
]
for r_idx, row_vals in enumerate(irq_rows):
    for c_idx, val in enumerate(row_vals):
        format_cell(irq_t.cell(r_idx + 1, c_idx), val, bold=(c_idx == 0), font_size=11)

# ==========================================
# 5. SOFTWARE ENGINEERING & DEPLOYMENT ARCHITECTURE
# ==========================================
add_heading_1("5. Software Engineering & Deployment Architecture")
add_body("The project is engineered as a zero-dependency standalone web platform and modern modular React application:")
add_body(" https://smoothnoperator.github.io/OS-Visual-Simulation/standalone.html (Repository: https://github.com/SmoothnOperator/OS-Visual-Simulation)", bold_prefix="• Hosted GitHub Pages Live Prototype:")
add_body(" A consolidated self-contained application file running directly in modern web browsers without internet access or Node.js runtime.", bold_prefix="• Zero-Install Offline Standalone (standalone.html):")
add_body(" Modular component structure (DmaSimulator.jsx, InstructionCycleLab.jsx, PioRaceModal.jsx, IrqContextModal.jsx, CpuXrayModal.jsx) with Web Audio API procedural synthesis.", bold_prefix="• React 19 Vite Development Build:")

# ==========================================
# 6. EXPANDED CONCLUSION & ARCHITECTURAL INSIGHTS
# ==========================================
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

# Footer statement
p_foot = doc.add_paragraph()
p_foot.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_foot.paragraph_format.space_before = Pt(28)
r_foot = p_foot.add_run("Report submitted for the course Operating Systems (23CSE301) • Department of Computer Science & Engineering • JAIN (Deemed-to-be University)")
r_foot.font.name = 'Times New Roman'
r_foot.font.size = Pt(11)
r_foot.font.italic = True

# Save to both target file names
out_files = [
    os.path.join(workspace_dir, "OS_VISUALIZATION_AND_SIMULATION_REPORT.docx"),
    os.path.join(workspace_dir, "OS_ARCHLAB_PROJECT_REPORT.docx")
]

for out_path in out_files:
    doc.save(out_path)
    print(f"Generated DOCX: {out_path} ({os.path.getsize(out_path)} bytes)")
    if os.path.exists(artifact_dir):
        shutil.copy2(out_path, os.path.join(artifact_dir, os.path.basename(out_path)))
        print(f"Copied to artifact directory: {os.path.basename(out_path)}")
