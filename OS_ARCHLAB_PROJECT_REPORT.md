<div align="center">

# OS VISUALIZATION & SIMULATION REPORT
## JAIN (Deemed-to-be University)
### Department of Computer Science & Engineering

---

## OPERATING SYSTEM ARCHITECTURE LAB (OS-ArchLab)
### An Interactive Hardware-Accurate Simulation Workbench for Direct Memory Access (DMA) Modes & CPU Instruction Execution Cycle Architecture

---

**Course Title:** Operating Systems (23CSE301)  
**Academic Module:** Module 1 — Operating System Overview & Computer System Architecture  

---

**Submitted To:**  
**Prof. Shivashish Gour**  
Department of Computer Science & Engineering  
JAIN (Deemed-to-be University)  

**Submitted By (Project Team):**  
* **Nikhil** — USN: **25BTRBT026** (DMA Architecture, Bus Handshake & Timing Engine)  
* **Sakshi** — USN: **25BTRC0045** (CPU Instruction Cycle Engine, Register State Machine & Telemetry)  
Department of Computer Science & Engineering  

</div>

---

### Project Team & Technical Distribution of Responsibilities

| Team Member & USN | Module & Domain | Key Technical Deliverables |
| :--- | :--- | :--- |
| **Nikhil**<br>USN: **25BTRBT026** | **Topic 1: Direct Memory Access (DMA) & Tripartite Bus Arbitration**<br>• Intel 8237 DMA Finite State Machine & `HOLD`/`HLDA` Handshaking<br>• Tripartite Bus Architecture (32-bit Address, 64-bit Data, Async Control)<br>• 24-Cycle Logic Analyzer Oscilloscope Waveform & Timing Engine<br>• Interactive Gauges Cluster (Bus Contention, PCIe Multiplier, Overclocking)<br>• Silicon Microarchitecture ALU & Register Bank X-Ray Popover Modal | [`DmaSimulator.jsx`](file:///d:/code/os%20visual/src/components/DmaSimulator.jsx)<br>[`standalone.html`](file:///d:/code/os%20visual/standalone.html) (Tab 1)<br>Hardware Test Case 1 |
| **Sakshi**<br>USN: **25BTRC0045** | **Topic 2: CPU Instruction Execution Cycle & Machine Registers**<br>• Von Neumann Machine Cycle (Fetch → Decode → Execute) Pipeline<br>• 31 Discrete Micro-Operations Engine with Clock Stepper & Auto-Run<br>• Hardware Register Bank Modeling (PC, MAR, MDR, IR, Accumulator)<br>• Live Memory Matrix Tracking for Program (`0x0100`) & Data (`0x0500`) RAM<br>• Control Unit Bus Strobe Telemetry (`MEM_READ`, `MEM_WRITE`, `ALU_OP`) | [`InstructionCycleLab.jsx`](file:///d:/code/os%20visual/src/components/InstructionCycleLab.jsx)<br>[`standalone.html`](file:///d:/code/os%20visual/standalone.html) (Tab 2)<br>Hardware Test Case 2 |

---

<h2 align="center">1. Executive Summary & Problem Formulation</h2>

### 1.1 Motivation & Pedagogical Context
Undergraduate computer engineering education often faces a severe pedagogical barrier when teaching low-level hardware concurrency. Concepts such as bus arbitration handshakes (`HOLD` / `HLDA`), high-impedance tri-state isolation, cycle-stealing delays, and register-transfer micro-operations (`MAR ← PC`, `MDR ← Memory[MAR]`) occur at gigahertz frequencies within opaque silicon packages. Students are left trying to comprehend dynamic concurrency from static textbook timing diagrams.

**OS-ArchLab** eliminates this barrier by creating an interactive, cycle-accurate visual simulation environment that mirrors real microprocessor architectures.

```mermaid
flowchart LR
    subgraph Bottleneck["Legacy Programmed I/O Bottleneck"]
        P1["I/O Device"] -->|"Byte 0"| P2["CPU Register (AX)"]
        P2 -->|"Write Byte 0"| P3["DRAM"]
        P4["CPU Stalled in Polling Loop\n(Billions of cycles wasted)"]
    end
    
    subgraph Solution["OS-ArchLab: DMA Co-Processing"]
        D1["I/O Device"] -->|"Direct 64-bit Stream"| D2["DRAM"]
        D3["DMA Controller (8237)\nArbitrates System Bus"]
        D4["CPU Executes User Threads\n(100% Efficiency in Transparent Mode)"]
    end
```

### 1.2 Core Problems Addressed
1. **The Programmed I/O Bottleneck:** Without DMA, the central processor must execute explicit instruction loops for every byte transferred between disk controllers and RAM, starving compute-bound threads.
2. **Bus Master Contention:** Because the system address and data highways are shared electrical physical channels, only one controller can drive signals at any instant without causing electrical shorts.
3. **Von Neumann Cycle Transparency:** Making the microscopic steps of instruction fetching, register updates, decoding, and ALU execution visually inspectable at single-clock granularity.

---

<h2 align="center">2. Theoretical Foundations</h2>

### 2.1 Direct Memory Access (DMA) Principles
The Direct Memory Access controller (modeled on the classic industry standard **Intel 8237**) acts as a dedicated I/O coprocessor. It contains internal registers:
* **Source Address Register:** Holds the peripheral buffer address (`0x1000` Disk Buffer).
* **Destination Address Register:** Holds the physical RAM target (`0x8000` DRAM).
* **Byte Count Register:** Decrements with each byte transferred until reaching terminal count ($0$).
* **Control / Status Register:** Configures transfer mode and monitors terminal interrupts.

#### The 4-Phase Hardware Handshake Protocol
```mermaid
sequenceDiagram
    autonumber
    participant DEV as I/O Peripheral (NVMe/Disk)
    participant DMAC as DMA Controller (Intel 8237)
    participant CPU as CPU (Host Processor)
    participant BUS as Tripartite System Bus
    participant RAM as Physical RAM (DRAM)

    DEV->>DMAC: DREQ = 1 (DMA Request: Data ready in FIFO)
    DMAC->>CPU: HOLD = 1 (Bus Mastership Request)
    Note over CPU: Completes current bus cycle & tri-states pins
    CPU->>DMAC: HLDA = 1 (Hold Acknowledge Grant)
    DMAC->>DEV: DACK = 0 (DMA Acknowledge)
    DMAC->>BUS: Asserts physical addresses (0x8000+) & IOR / MEMW
    DEV->>RAM: Direct Data Transfer via Data Bus
    Note over DMAC: Byte counter decrements to 0
    DMAC->>CPU: HOLD = 0 (Relinquishes Bus) & Fires IRQ
```

### 2.2 Comparison of the Three DMA Operating Modes

| Architectural Metric | Burst Mode (Block Transfer) | Cycle Stealing Mode (Single Byte) | Transparent Mode (Hidden DMA) |
| :--- | :--- | :--- | :--- |
| **Bus Holding Duration** | Continuous until terminal count ($0$) | Exactly 1 clock cycle per byte transferred | Dynamically matched to CPU ALU execution |
| **CPU Operational Status** | **Completely Stalled** (0% Active) | **Interleaved** (~50% Active) | **Fully Active** (100% Active) |
| **CPU Wait-States** | $N$ stall cycles for $N$-byte block | 1 wait-state per byte | **0 Wait-States** |
| **Total Transfer Latency** | **Lowest** (Maximum Throughput) | Moderate (Overhead per arbitration) | Highest completion time |
| **Ideal Operating System Use-Case** | Bulk disk sector reads, paging swap-ins | Real-time sensor sampling, keyboard buffers | Cache-rich CPUs executing compute-heavy loops |

### 2.3 CPU Instruction Execution Cycle & Machine Micro-Operations
Every instruction executed by a Von Neumann processor follows the machine cycle:
1. **Fetch:** Retrieves instruction word from memory location referenced by Program Counter (`PC`).
2. **Decode:** Control Unit parses opcode and evaluates effective operand addresses.
3. **Execute:** Control Unit asserts control strobes to execute arithmetic in the ALU or update memory.

```mermaid
flowchart TD
    subgraph FetchPhase["1. Fetch Phase (5 Clocks)"]
        F1["MAR ← PC"] --> F2["MEM_READ Strobe"]
        F2 --> F3["MDR ← Memory[MAR]"]
        F3 --> F4["IR ← MDR"]
        F4 --> F5["PC ← PC + 1"]
    end
    
    subgraph DecodePhase["2. Decode Phase (2-3 Clocks)"]
        D1["CU Opcode Parsing"] --> D2["Operand Address Extraction"]
    end
    
    subgraph ExecutePhase["3. Execute Phase (3-4 Clocks)"]
        E1["Load Operand / ALU Add / Store RAM"]
    end
    
    FetchPhase --> DecodePhase
    DecodePhase --> ExecutePhase
    ExecutePhase -->|"Next Instruction"| FetchPhase
```

---

<h2 align="center">3. System Architecture & Simulation Modules</h2>

The **OS-ArchLab** software platform consists of two specialized interactive engines:

### 3.1 Module 1: The DMA Modes Simulator
* **Interactive Control Matrix:** Select between *Burst*, *Cycle Stealing*, and *Transparent* modes; adjust block sizes ($8$, $16$, $32$ bytes) and clock step speeds ($0.5\times$ to $2.0\times$).
* **Real-Time Interactive Gauges:**
  * **Bus Saturation Gauge:** Displays real-time bus utilization with interactive contention stress toggle.
  * **DMA Bandwidth Multiplier:** Cycles between PCIe Gen4 ($3.2\text{ GB/s}$), PCIe Gen5 ($6.4\text{ GB/s}$), and Legacy ATA ($133\text{ MB/s}$).
  * **Clock Harmonic Gauge:** Adjusts simulated clock frequency ($1.60\text{ GHz}$, $3.20\text{ GHz}$, $4.80\text{ GHz}$).
* **Silicon Microarchitecture X-Ray Modal:** Provides a popover view of the internal CPU core:
  * Registers: `AX`, `BX`, `CX`, `DX`, `SP`, `FLAGS`.
  * Arithmetic Logic Unit (ALU): Real-time visual indicator of internal multiplication (`ALU_MUL R1, R2`) proving zero external bus usage during Transparent DMA.
* **24-Cycle Timing Logic Analyzer:** Generates synchronized digital square waves for `CLK`, `HOLD`, `HLDA`, `DREQ`, `DACK`, and the Address/Data bus lines.

### 3.2 Module 2: The CPU Instruction Execution Cycle Lab
* **Assembly Benchmark Program:**
  ```assembly
  ; Address 100: Load variable A into Accumulator
  100: LOAD 500       ; AC <- RAM[500] (Value: 3456)
  
  ; Address 101: Add variable B to Accumulator
  101: ADD 600        ; AC <- AC + RAM[600] (3456 + 1200 = 4656)
  
  ; Address 102: Store computed result back to RAM
  102: STORE 700      ; RAM[700] <- AC (Result: 4656)
  
  ; Address 103: Halt processor
  103: HALT
  ```
* **5 Core Machine Registers:**
  * **PC (Program Counter):** Tracks sequential instruction execution pointer.
  * **MAR (Memory Address Register):** Drives address pins of physical DRAM.
  * **MDR (Memory Data Register):** Two-way data latch buffer between CPU and RAM.
  * **IR (Instruction Register):** Holds current opcode for decoding.
  * **AC (Accumulator):** High-speed register storing intermediate math and logic outcomes.
* **Execution Stepper:** Allows users to step clock-by-clock through all 31 individual micro-operations or run continuously at variable frequencies ($0.8\text{ Hz}$ to $2.8\text{ Hz}$).

---

<h2 align="center">4. Experimental Results & Verification</h2>

### Test Case 1: DMA Mode Performance Matrix (16-Byte Transfer Benchmark)
| Parameter / Metric | Burst Mode | Cycle Stealing Mode | Transparent Mode |
| :--- | :--- | :--- | :--- |
| **Transfer Size** | 16 Bytes | 16 Bytes | 16 Bytes |
| **Total Clocks Required** | 16 Cycles | 32 Cycles | 24 Cycles |
| **CPU Cycles Stalled** | **16 Cycles (100%)** | 16 Cycles (50%) | **0 Cycles (0%)** |
| **CPU Active Utilization** | **0.0%** | **50.0%** | **100.0%** |
| **Bus Arbitration Handshakes** | 1 initial handshake | 16 distinct handshakes | Dynamic cycle snooping |
| **Data Integrity in RAM (`0x8000+`)** | 100% verified | 100% verified | 100% verified |

> [!NOTE]
> **Observation:** Burst Mode achieves the lowest wall-clock completion time for I/O but completely freezes the CPU. Cycle Stealing preserves responsiveness for time-sharing operating systems, while Transparent Mode eliminates CPU stalls entirely at the cost of higher scheduling complexity.

### Test Case 2: Instruction Cycle Micro-Operation Breakdown
| Instruction | Phase | Steps | Key Register Transitions | Control Strobes |
| :--- | :--- | :--- | :--- | :--- |
| **100: LOAD 500** | Fetch | 5 | $\text{MAR} \leftarrow 100$, $\text{MDR} \leftarrow \text{LOAD 500}$, $\text{IR} \leftarrow \text{LOAD 500}$, $\text{PC} \leftarrow 101$ | `MEM_READ = 1` |
| | Decode | 2 | Opcode decoded: `LOAD`, Operand resolved: `500` | None |
| | Execute | 3 | $\text{MAR} \leftarrow 500$, $\text{MDR} \leftarrow 3456$, $\mathbf{AC \leftarrow 3456}$ | `MEM_READ = 1` |
| **101: ADD 600** | Fetch | 5 | $\text{MAR} \leftarrow 101$, $\text{MDR} \leftarrow \text{ADD 600}$, $\text{IR} \leftarrow \text{ADD 600}$, $\text{PC} \leftarrow 102$ | `MEM_READ = 1` |
| | Decode | 2 | Opcode decoded: `ADD`, Operand resolved: `600` | None |
| | Execute | 3 | $\text{MAR} \leftarrow 600$, $\text{MDR} \leftarrow 1200$, $\mathbf{AC \leftarrow 3456 + 1200 = 4656}$ | `MEM_READ = 1`, `ALU_OP = ADD` |
| **102: STORE 700** | Fetch | 5 | $\text{MAR} \leftarrow 102$, $\text{MDR} \leftarrow \text{STORE 700}$, $\text{IR} \leftarrow \text{STORE 700}$, $\text{PC} \leftarrow 103$ | `MEM_READ = 1` |
| | Decode | 2 | Opcode decoded: `STORE`, Target resolved: `700` | None |
| | Execute | 3 | $\text{MAR} \leftarrow 700$, $\text{MDR} \leftarrow 4656$, $\mathbf{\text{RAM}[700] \leftarrow 4656}$ | `MEM_WRITE = 1` |
| **103: HALT** | Terminate | 1 | Pipeline stops, Execution verified complete | All lines Idle |

### Test Case 3: Head-to-Head Benchmark — Programmed I/O (PIO) vs. DMA (64 KB Workload)
| Benchmark Parameter | Programmed I/O (CPU Polling) | DMA Controller (Intel 8237) |
| :--- | :--- | :--- |
| **Transfer Size** | 64 KB (65,536 Bytes) | 64 KB (65,536 Bytes) |
| **Execution Cost per Byte** | 24 CPU Clock Cycles (`IN`/`TEST`/`MOV`/`LOOP`) | 1 Bus Clock Cycle (8-Cycle Setup Overhead) |
| **Total CPU Cycles Consumed** | **1,572,864 Clocks** | **8 Setup Clocks** (+65,536 Bus Cycles) |
| **CPU Availability for User Threads** | **0.0%** (CPU frozen in busy-wait) | **100.0%** (Free for user applications) |
| **Transfer Speedup Factor** | Baseline ($1.0\times$) | **$24.0\times$ Faster** ($1,507,320$ Cycles Saved) |

### Test Case 4: Hardware Interrupt (`IRQ 14`) & Kernel ISR Context-Switch Trace
| Stage | Privilege Level | Hardware / Kernel Event | Stack & Scheduler Impact |
| :--- | :--- | :--- | :--- |
| **1–2** | User (Ring 3) | DMA reaches Terminal Count (`TC=0`), drops `HOLD=0`, raises `IRQ 14`; 8259 PIC sets `ISR[14]=1` and asserts `INTR=1` | Waiting process remains `BLOCKED` |
| **3–4** | Ring 3 $\rightarrow$ Ring 0 | CPU checks `IF=1`, pulses `INTA`, latches vector `0x2E`, pushes `EFLAGS`, `CS`, `EIP` onto Kernel Stack (`0x7FF4`), clears `IF=0` | Kernel Stack grows by 12 bytes (`SS:ESP = 0x7FF4`) |
| **5–7** | Kernel (Ring 0) | Indexes `IDT[0x2E]` to `nvme_dma_isr`, marks RAM `0x8000+` valid, wakes `PID=42`, sends `EOI (0x20)` to port `0x20` | `PID=42` transitions `BLOCKED` $\rightarrow$ `READY` |
| **8** | User (Ring 3) | `IRET` pops `EIP (0x0444)`, `CS (0x001B)`, and `EFLAGS (IF=1)` | Stack restored (`ESP = 0x8000`); user thread resumes |

---

<h2 align="center">5. Software Engineering & Deployment Architecture</h2>

* **Hosted GitHub Pages Live Prototype:** [https://smoothnoperator.github.io/OS-Visual-Simulation/standalone.html](https://smoothnoperator.github.io/OS-Visual-Simulation/standalone.html)  
  *Repository:* [https://github.com/SmoothnOperator/OS-Visual-Simulation](https://github.com/SmoothnOperator/OS-Visual-Simulation)

```
d:\code\os visual\
├── src/
│   ├── components/
│   │   ├── Navbar.jsx                  # Top navigation & theme toggling
│   │   ├── DmaSimulator.jsx            # Module 1: DMA finite state machine & timing engine
│   │   ├── InstructionCycleLab.jsx     # Module 2: Von Neumann 31-step micro-op lab
│   │   ├── PioRaceModal.jsx            # Head-to-Head Programmed I/O vs DMA race benchmark
│   │   ├── IrqContextModal.jsx         # Hardware completion IRQ 14 & kernel ISR context switch
│   │   ├── CpuXrayModal.jsx            # Popover silicon core ALU & register inspector
│   │   ├── HardwareGaugesCluster.jsx   # Interactive circular HUD gauges
│   │   └── StartupBootScreen.jsx       # Cybernetic POST boot animation
│   ├── utils/
│   │   └── audioSynthesizer.js         # Web Audio API procedural sound synthesizer
│   ├── App.jsx                         # Main React application layout
│   └── index.css                       # High-performance glassmorphism stylesheet
├── standalone.html                     # 100% offline single-file distribution (Zero dependencies)
├── OS_ArchLab_Comprehensive_Guide.pdf  # Print-ready submission manual
└── package.json                        # Vite + React 19 configuration
```

### Deployment Options:
1. **Zero-Install Offline Standalone (`standalone.html`):** Can be run by double-clicking directly in any browser (Chrome, Edge, Firefox, Safari) without requiring Node.js, terminal commands, or internet access.
2. **React 19 Vite Server:** Run `npm run dev` in the terminal to launch with Hot Module Replacement on `http://localhost:3000`.

---

<h2 align="center">6. Conclusion & Architectural Insights</h2>

### 6.1 Summary of Architectural Findings
The **OS-ArchLab** interactive simulation platform provides rigorous empirical proof of low-level hardware concurrency mechanisms that govern operating system performance. By transforming abstract microarchitectural protocols into cycle-accurate, observable silicon events, the workbench successfully bridges the divide between textbook operating systems theory and physical hardware implementation.

Through quantitative experimentation on the tripartite system bus and finite state machines, several critical architectural principles were validated:
* **Elimination of the Programmed I/O Bottleneck:** Without Direct Memory Access, the processor wastes billions of clock cycles executing tight polling loops and register-shuttling routines. Delegating autonomous data streaming to a dedicated bus master coprocessor (Intel 8237) releases the CPU to execute user threads concurrently.
* **Empirical Verification of DMA Trade-Offs:**
  * *Burst Mode* achieves maximum bulk transfer throughput (16 bytes in 16 cycles) by holding bus mastership continuously, making it optimal for disk paging swap-ins, but incurs 100% CPU stall wait-states.
  * *Cycle Stealing Mode* trades total transfer duration for system responsiveness, interleaving bus tenure so that the processor maintains ~50% active utilization, which is essential for interactive multitasking kernels.
  * *Transparent Mode* demonstrates that dynamic bus snooping during internal ALU instruction phases enables concurrent data transfer with **zero CPU stall cycles** and 100% active processor efficiency.
* **Isolation via High-Impedance Tri-State Logic:** Cycle-by-cycle logic analyzer waveforms verify that electrical bus contention is prevented through the `HOLD` / `HLDA` handshake, wherein the CPU electrically isolates its address and data lines (state $Z$) before peripheral data transfers begin.
* **Micro-Architectural Von Neumann Determinism:** The 31-step execution stepper traces the exact register-transfer level (RTL) transitions across the Program Counter (PC), Memory Address Register (MAR), Memory Data Register (MDR), Instruction Register (IR), and Accumulator (AC), confirming that internal register operations remain decoupled from external DRAM latency.

### 6.2 Practical Significance in Modern Operating Systems
While contemporary processors operate at multi-gigahertz clock rates across multi-channel PCIe Gen5/Gen6 highways, the fundamental arbitration and concurrency principles modeled in OS-ArchLab remain central to modern kernel engineering:
* **Zero-Copy I/O & DMA Buffers:** Modern Linux kernel subsystems (such as `io_uring`, `DMA-BUF`, and Direct I/O) directly inherit the bus mastering concepts simulated in this lab, eliminating intermediate kernel memory copies.
* **NVMe Asynchronous Queuing:** Solid-state drives rely on hardware submission and completion queues mapped into host DRAM via direct bus mastering, operating under the same request-acknowledge dynamics demonstrated in our peripheral interface.
* **Real-Time Kernel Scheduling:** Understanding bus preemption and cycle stealing is foundational for designing deterministic hard real-time operating systems (RTOS), where peripheral bus contention must not induce deadline misses in critical control threads.

### 6.3 Scope for Future Architectural Enhancements
The modular architecture of OS-ArchLab provides a scalable foundation for modeling advanced computing systems. Future technical extensions planned for subsequent development phases include:
* **Scatter-Gather Virtual DMA:** Simulating chained physical memory descriptors to illustrate how the OS kernel maps non-contiguous physical pages into contiguous peripheral streams under virtual memory paging.
* **Hardware Cache Coherency Snooping (MESI / MOESI):** Modeling bus snooping protocols to visualize how DMA writes to physical DRAM invalidate or update stale cache lines residing in CPU L1/L2 caches.
* **Multicore Shared Crossbar & NUMA Topologies:** Expanding the bus highway into a non-blocking crossbar interconnect with symmetric multi-core arbitration, demonstrating memory bus saturation under high multi-threaded contention.

### 6.4 Final Concluding Remarks
In conclusion, **OS-ArchLab** achieves its educational and technical objectives by delivering a dual-module laboratory workbench that unites cycle-accurate bus arbitration with granular instruction execution. By empowering students and researchers to inspect, step, and analyze hardware states at discrete clock intervals, the platform transforms opaque integrated circuits into an open, deterministic, and highly engaging learning environment.

---
*Report submitted in partial fulfillment of the requirements for the course **Operating Systems (23CSE301)**.*
