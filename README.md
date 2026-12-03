# OS-ArchLab: Interactive System Architecture Simulator (Node + React Edition)
**Module 1: Operating System Overview (Course Project / Prototype)**  
*Topics: Direct Memory Access (DMA Modes) & CPU Instruction Execution Cycle Architecture*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2ea44f?style=for-the-badge&logo=github)](https://smoothnoperator.github.io/OS-Visual-Simulation/standalone.html)
[![Repository](https://img.shields.io/badge/GitHub-OS--Visual--Simulation-0969da?style=for-the-badge&logo=github)](https://github.com/SmoothnOperator/OS-Visual-Simulation)
[![Course](https://img.shields.io/badge/Course-23CSE301-informational?style=for-the-badge)](https://github.com/SmoothnOperator/OS-Visual-Simulation)

---

## 🌐 Live Prototype (Instant Web Access)

You can run and interact with the complete simulation workbench directly in your web browser:

* 🚀 **GitHub Pages Live Simulator:** **[https://smoothnoperator.github.io/OS-Visual-Simulation/standalone.html](https://smoothnoperator.github.io/OS-Visual-Simulation/standalone.html)**
* 📦 **GitHub Repository:** **[https://github.com/SmoothnOperator/OS-Visual-Simulation](https://github.com/SmoothnOperator/OS-Visual-Simulation)**

> 💡 **Zero Setup Required:** The standalone runner executes offline directly in modern web browsers (Chrome, Edge, Firefox, Safari) with clock stepping, digital oscilloscope logic analysis, interactive HUD gauges, and silicon-core ALU X-Ray popover.

---

## ⚡ How to Run Locally

### Option 1: Modern Node + React Development Server (Recommended)
This project is built with **Node.js**, **React 19**, and **Vite** with **Lucide Icons**:
```bash
# In the project directory:
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser. Features full Hot Module Replacement (HMR).

### Option 2: Production Build
```bash
npm run build
```
Creates an optimized, tree-shaken static bundle in the `/dist` directory.

### Option 3: Offline Zero-Install Standalone
Double-click [`standalone.html`](file:///d:/code/os%20visual/standalone.html) in Windows File Explorer or open via Live Server. Runs 100% offline without needing `npm` or `node`.

---

## 📂 Project Architecture

```
d:\code\os visual\
├── src/
│   ├── components/
│   │   ├── Navbar.jsx                       # Top brand & tab routing
│   │   ├── DmaSimulator.jsx                 # DMA Engine, Bus Arbitration & 3 Modes
│   │   ├── InstructionCycleLab.jsx          # CPU Fetch-Decode-Execute 31-Step Lab
│   │   ├── PioRaceModal.jsx                 # Head-to-Head Benchmark: Programmed I/O vs DMA
│   │   ├── IrqContextModal.jsx              # Hardware Interrupt (IRQ 14) & Kernel ISR Context Switch
│   │   ├── CpuXrayModal.jsx                 # Silicon ALU & Core Register X-Ray Modal
│   │   ├── HardwareGaugesCluster.jsx        # Interactive Bus/Bandwidth/Clock Gauges
│   │   └── StartupBootScreen.jsx            # Cybernetic POST Boot Sequence
│   ├── App.jsx                              # Root React Application
│   ├── main.jsx                             # React 19 Entry Point
│   └── index.css                            # Modern glassmorphism & typography
├── dist/                                    # Production build
├── package.json                             # Dependencies (React, Vite, Lucide)
├── vite.config.js                           # Vite configuration
├── standalone.html                          # Single-file zero-install fallback
└── index.html                               # Vite HTML entry point
```

---

## 🖥️ What is Built in the Interface

### Tab 1: DMA Controller & Transfer Modes
- **Interactive State Machine:** CPU, Intel 8237 DMA Controller, NVMe Peripheral Buffer, and DRAM Target (`0x8000+`).
- **The 3 Transfer Modes:**
  - **Burst Mode:** Continuous block transfer with CPU stalled (proven on Gantt chart & CPU active dropping to 0%).
  - **Cycle Stealing Mode:** 1 byte / 1 clock cycle interleaved bus sharing (~50% CPU utilization).
  - **Transparent Mode:** Sneaks transfers only during CPU internal ALU/Decode cycles (**100% CPU utilization, 0 stalls**).
- **24-Cycle Logic Analyzer & Gauges:** Synchronized oscilloscope waveforms (`CLK`, `HOLD`, `HLDA`, `MEMW`) and interactive HUD gauges.
- **CPU Microarchitecture X-Ray:** Popover silicon core inspector showing register banks (`AX`, `BX`, `CX`, `DX`, `SP`, `FLAGS`) and ALU state.

### Tab 2: CPU Instruction Execution Cycle Lab
- **31-Step Micro-Operation Engine:** Discrete clock stepping across **Fetch**, **Decode**, and **Execute** phases for `100: LOAD 500`, `101: ADD 600`, `102: STORE 700`, and `103: HALT`.
- **Live Hardware Registers & Memory:** Real-time updates for `PC`, `MAR`, `MDR`, `IR`, `AC`, Control Unit bus strobes (`MEM_READ`, `MEM_WRITE`, `ALU_OP`), and RAM cells.

### 🏎️ Head-to-Head Architectural Race: Programmed I/O vs. DMA
- **Dual-Lane Live Benchmark:** Compares CPU busy-wait polling (`IN AL, DX` / `TEST AL, 0x08` / `MOV [ES:DI], AL`, 24 cycles/byte) directly against autonomous Intel 8237 DMA streaming (1 cycle/byte + 8-clock setup) across 16 KB, 64 KB, and 256 KB workloads.
- **Real-Time Telemetry:** Tracks user app UI responsiveness (`0 FPS stutter` vs `60 FPS smooth`), total clock cycles saved, and the **$24.0\times$ throughput speedup**.

### ⚡ Hardware Interrupt (IRQ 14) & Kernel ISR Context-Switch Visualizer
- **8-Phase Post-DMA Handoff:** Steps through Terminal Count (`TC=0`), `IRQ 14` assertion, Intel `8259A PIC` prioritization & `INTR`/`INTA` vector `0x2E` latching, hardware stack push (`EFLAGS`, `CS`, `EIP`), `IDT[0x2E]` dispatch to `nvme_dma_isr`, OS Process Table wakeup (`BLOCKED` $\rightarrow$ `READY`), `EOI (0x20)`, and `IRET` restore.

---

## 👥 Authors & Academic Submission

* **Institution:** **JAIN (Deemed-to-be University)** — Department of Computer Science & Engineering
* **Course:** Operating Systems (`23CSE301`) — Module 1: Computer System Architecture & OS Overview
* **Faculty Evaluator:** **Prof. Shivashish Gour**, Department of Computer Science & Engineering
* **Project Team & Contributions:**
  * **Nikhil (`25BTRBT026`):** DMA Controller Finite State Machine, Bus Arbitration (`HOLD`/`HLDA`), 24-Cycle Logic Analyzer, PIO vs DMA Race Benchmark, Silicon Core X-Ray
  * **Sakshi (`25BTRC0045`):** Von Neumann Instruction Execution Cycle Engine, 31-Step Micro-Operation Stepper, Register Bank & RAM Matrix Telemetry

