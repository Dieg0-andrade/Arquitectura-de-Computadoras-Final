# CPU Simulator · 8-bit von Neumann Architecture

<p align="center">
  <img src="assets/logo-los-tigris.jpg" alt="Los Tigris team logo" width="280"><br>
  <b>Team: Los Tigris</b>
</p>

<p align="center">🇪🇸 <a href="README.md">Español</a> · 🇬🇧 English</p>

Interactive simulator of an 8-bit von Neumann CPU built on **Google Sheets + Google Apps Script**:
full instruction cycle with a **control word**, **buses with tri-state buffers**, **virtual memory** with
page faults, **L1I / L1D / L2 cache**, a memory-mapped **keyboard and LCD**, a **program editor**
(create, edit, delete and run) and a **quantum computing** module with Qiskit.
It is the course's **Final Exam** and an open gift to the community: anyone can copy the spreadsheet and use it.

- **Course:** Computer Architecture (SIS-131) · Universidad Católica Boliviana "San Pablo", Santa Cruz
- **Instructor:** Ing. Paulo César Loayza Carrasco
- **Team:** Los Tigris
- **Students:**
- Adrian Rada
- Diego Andrade
- Daniel Roca

> 🔗 **Simulator:** [Make a copy of the spreadsheet](https://docs.google.com/spreadsheets/d/13oXSHVaRQuWlUSj4PYN13QRjcHq-YjIuygGE0FeFRxw/copy) — the link ends in `/copy`: whoever opens it gets their own copy with the script included.
>
> 🌐 **Web portal (ES / EN):** [https://dieg0-andrade.github.io/Arquitectura-de-Computadoras-Final/](https://dieg0-andrade.github.io/Arquitectura-de-Computadoras-Final/)
>
> 📦 **Repository:** [https://github.com/Dieg0-andrade/Arquitectura-de-Computadoras-Final](https://github.com/Dieg0-andrade/Arquitectura-de-Computadoras-Final)
>
> 📋 **Kanban board:** [GitHub Projects](https://github.com/Dieg0-andrade/Arquitectura-de-Computadoras-Final/projects)
>
> ▶️ **Videos:** [16 short videos with Spanish and English captions](#19-videos)
>
> 🎞️ **Current defense presentation:** [Open slides on Canva](https://canva.link/wte82i1lr0gi9jn)
---

## Contents

0. [Quick start](#0-quick-start)
1. [Overview](#1-overview)
2. [Architecture](#2-architecture)
3. [Memory map](#3-memory-map)
4. [Registers and flags](#4-registers-and-flags)
5. [Instruction cycle](#5-instruction-cycle)
6. [Buses, tri-state buffers and control word](#6-buses-tri-state-buffers-and-control-word)
7. [Instruction set (ISA)](#7-instruction-set-isa)
8. [Virtual memory](#8-virtual-memory)
9. [L1I / L1D / L2 cache](#9-l1i--l1d--l2-cache)
10. [I/O peripherals](#10-io-peripherals)
11. [Assembler and compiler](#11-assembler-and-compiler)
12. [User manual](#12-user-manual)
13. [Programs](#13-programs)
14. [Tests](#14-tests)
15. [Code structure](#15-code-structure)
16. [Design decisions](#16-design-decisions)
17. [Project management and contributions](#17-project-management-and-contributions)
18. [Quantum computing](#18-quantum-computing)
19. [Videos](#19-videos)
20. [Troubleshooting](#20-troubleshooting)
21. [Glossary](#21-glossary)

---

## 0. Quick start

1. Open the **Simulator** link above and click **Make a copy**. The copy already includes all the code.
2. In your copy: *File → Settings → Locale:* **United States** (see [troubleshooting](#20-troubleshooting)).
3. Menu **Simulador CPU → Preparar libro** and accept the permissions (first time only).
4. Reload the page: the **Control Center** opens by itself on the right. If it does not: *Simulador CPU → ▶ Abrir Centro de Control*.
5. In the Control Center pick **Bucle aritmetico AX-DX → ⤓ CARGAR → ▶ EJECUTAR**. Watch the **CPU** sheet (registers and system dashboard) and the **Buses** sheet; when it finishes, click **✓ VERIFICAR**.


---

## 1. Overview

The simulator runs programs written in a **high-level language** (which is compiled) or directly in
**assembly**. Each instruction is broken down into **micro-operations** executed one at a time across the four
phases of the cycle: **fetch → decode → execute → store**. On every micro-step the control unit emits a 30-bit
**control word** that decides which tri-state buffers drive the bus.

```
high level ──compiler──▶ assembly ──assembler──▶ machine code in virtual memory ──▶ instruction cycle
                                                               │
                                 CPU ──▶ MMU ──▶ L1I / L1D ──▶ L2 ──▶ RAM (8 frames) ◀──▶ Swap (16 pages)
```

| Requirement | Where it is |
|---|---|
| Registers AX, BX, **CX, DX**, PC, IR, MAR, MDR, flags ZF, CF, SF | **CPU** sheet · `Registros.gs` |
| Control, address and data buses; internal and external | **Buses** sheet · `Bus.gs` ([section 6](#6-buses-tri-state-buffers-and-control-word)) |
| Tri-state buffers (CONDUCE / HIGH-Z) and a control word per step | `MicroPalabra.gs`, `VistaBuses.gs`, **Log** sheet (columns F and G) |
| 512 B virtual memory, 256 B RAM (8 frames × 32 B), page fault and swap | **TablaMarcos**, **Swap** and **RAM** sheets ([section 8](#8-virtual-memory)) |
| L1I 8 B, L1D 8 B, L2 32 B cache with hit/miss and counters | **Cache_IO** sheet ([section 9](#9-l1i--l1d--l2-cache)) |
| Memory-mapped keyboard (8 B queue) and 8x1 LCD, `IN` / `OUT` | **Cache_IO** sheet ([section 10](#10-io-peripherals)) |
| Fetch → Decode → Execute → Store cycle, step by step and continuous | `UnidadControl.gs`, `MicroOperaciones.gs` |
| STEP / INSTRUCTION / RUN / PAUSE / RESET and speed | **Control Center** (`Panel.html`, `CentroControl.gs`); also the CPU sheet checkboxes |
| The whole system in one view | **System dashboard** on the CPU sheet (`VistaTablero.gs`) |
| Unknown-opcode and out-of-range access alerts | `AlertasCpu.gs` (IR, status and RAM cell in red) · `MMU.gs` |
| Program editor: create, edit, delete and run | Editor window (`EditorDialogo.html`, `Editor.gs`) · [section 13](#13-programs) |
| Quantum computing: Bell state with Qiskit | `cuantica/` folder · [section 18](#18-quantum-computing) |
| Visual highlighting, log and color legend | `Resaltado.gs`, **Log** sheet, **Inicio** and **CPU** sheets |
| Team name and logo | **Inicio** sheet and this README |

---

## 2. Architecture

```mermaid
flowchart LR
  subgraph CPU["CPU · 8 bits"]
    direction TB
    UC["Control Unit<br/>PC · IR · control word"]
    BI[["INTERNAL data bus"]]
    REGS["AX · BX · CX · DX"]
    ALU["ALU<br/>REN1 · REN2 · ZF CF SF"]
    MAR["MAR"]
    MDR["MDR<br/>(bridge)"]
    UC --- BI
    REGS <-->|En_* / Ld_*| BI
    ALU <-->|En_ALU / Ld_REN*| BI
    BI -->|Ld_MAR| MAR
    MDR <--> BI
  end
  MAR -->|ADDRESS bus| MMU["MMU<br/>frame table"]
  MMU --> L1I["L1I · 8 B"]
  MMU --> L1D["L1D · 8 B"]
  L1I --> L2["L2 · 32 B"]
  L1D --> L2
  L2 --> RAM[("Physical RAM<br/>8 frames × 32 B")]
  RAM <-->|Page fault| SWAP[("Swap<br/>16 pages × 32 B")]
  MDR <-->|EXTERNAL data bus| RAM
  KBD["Keyboard<br/>8 B queue"] -->|En_KBD| MDR
  MDR -->|Ld_LCD| LCD["8x1 LCD"]
  UC -->|CONTROL bus<br/>Read · Write · IO · Clock| RAM
```

**It is still a von Neumann architecture:** code and data share a single (virtual) memory and a single MAR/MDR
path. An instruction and a datum cannot be fetched at the same time: this is the **von Neumann bottleneck**.
The cache splits L1I and L1D to ease it, but behind them there is a single L2 and a single RAM.

| Component | Module | Owner |
|---|---|---|
| Control unit and micro-operations | `UnidadControl.gs`, `MicroOperaciones.gs` | Adrian |
| Control word and tri-state buses | `MicroPalabra.gs`, `Bus.gs`, `VistaBuses.gs` | Adrian |
| Registers and ISA (CX, DX) | `Registros.gs`, `ISA.gs` | Adrian |
| Single memory-access contract | `AccesoMemoria.gs` | Adrian (contract) · Daniel (MMU) · Diego (cache) |
| MMU, frame table, page fault, replacement and swap | `MMU.gs`, `TablaMarcos.gs`, `ManejadorFallos.gs`, `Swap.gs` | Daniel |
| RAM in frames | `VistaRam.gs`, `Memoria.gs` | Daniel |
| L1I / L1D / L2 cache | `Cache.gs`, `VistaCache.gs`, `VistaCacheActividad.gs` | Diego |
| Keyboard, LCD, `IN` / `OUT` | `Perifericos.gs` | Diego |
| ALU, assembler, compiler (Parcial 1) | `ALU.gs`, `Ensamblador*.gs`, `Compilador.gs` | Parcial 1 base |

---

## 3. Memory map

**9-bit virtual space (000h–1FFh = 512 B, 16 pages of 32 B)** and **256 B of physical RAM (8 frames of 32 B)**.

| Virtual address | Pages | Segment | Notes |
|---|---|---|---|
| `000h – 0FFh` | 0 – 7 | Code | 8-bit `PC` = virtual code address |
| `100h – 1DFh` | 8 – 14 | Data | An 8-bit `[addr]` operand points to `100h + addr` |
| `1E0h – 1EFh` | 15 | I/O (free) | Page pinned to frame 7, not cached |
| `1F0h – 1F7h` | 15 | I/O | **Keyboard** queue (8 B) |
| `1F8h – 1FFh` | 15 | I/O | **LCD** buffer (8 B) |

- **Translation:** `VPN = addr >> 5`, `offset = addr & 31`, `physical = PFN × 32 + offset`.
- **Page 15** (I/O) is **pinned to frame 7**, is never evicted and **bypasses the cache**.
- With virtual memory turned off, the physical address equals the virtual one (Parcial 1 mode: code `00h–7Fh`, data `80h–FFh`).
- The **inspector** on the RAM sheet shows any address in hex, binary, decimal, segment and mnemonic.

---

## 4. Registers and flags

| Register | Name in class | Purpose |
|---|---|---|
| PC | C.P. | Address of the next instruction |
| IR | R.I. | Opcode of the current instruction |
| MAR | RDM | Address sent out on the address bus |
| MDR | RIM | Datum coming in or going out on the external data bus (bridge between both data buses) |
| AX | Accumulator | General purpose / results |
| BX | — | General purpose |
| **CX** | Counter | General purpose · loop counter (`DEC CX` + `JNZ`) |
| **DX** | Data | General purpose · data and I/O |
| REN1, REN2 | ALU inputs | Operands A and B |
| RESULTADO | ALU output | Result that goes back to the bus with `En_ALU` |

| Flag | Set when… |
|---|---|
| **ZF** (zero) | the 8-bit result is `00h` |
| **CF** (carry) | an addition goes past `FFh`, or a subtraction needs a borrow (a < b) |
| **SF** (sign) | bit 7 of the result is 1 (negative in two's complement) |

---

## 5. Instruction cycle

```mermaid
flowchart LR
    B["FETCH<br/>MAR ← PC<br/>MDR ← RAM[MAR]<br/>IR ← MDR<br/>PC ← PC + 1"]
    D["DECODE<br/>Decode IR<br/>if there is an operand:<br/>MAR ← PC · MDR ← RAM[MAR] · PC ← PC + 1"]
    E["EXECUTE<br/>ALU · address calculation · jump · I/O"]
    A["STORE<br/>register ← result<br/>or RAM[MAR] ← MDR"]
    PF{{"Page fault<br/>load page from Swap<br/>and retry the micro-operation"}}
    B --> D --> E --> A --> B
    E -. HLT .-> H(("HALTED"))
    B -. P = 0 .-> PF
    E -. P = 0 .-> PF
    PF -. retry .-> B
```

Each micro-operation is one clock step and has its own **control word** ([section 6](#6-buses-tri-state-buffers-and-control-word)).
If the page is not in RAM, the fault handler brings it in from the Swap and **retries the failed micro-operation without advancing the PC**.

| Instruction | Execute | Store |
|---|---|---|
| `MOV r, imm` | — | `r ← MDR` |
| `MOV r1, r2` | — | `r1 ← r2` |
| `LOAD r, [addr]` | `MAR ← MDR` · `MDR ← RAM[MAR]` | `r ← MDR` |
| `STORE [addr], r` | `MAR ← MDR` · `MDR ← r` | `RAM[MAR] ← MDR` |
| `ADD r, x` | `REN1 ← r` · `REN2 ← x` · ALU | `r ← RESULT` |
| `CMP r, x` | `REN1 ← r` · `REN2 ← x` · ALU | (not stored, flags only) |
| `IN r, [KBD]` | `MAR ← MDR` · `MDR ← KBD` | `r ← MDR` |
| `OUT [LCD], r` | `MAR ← MDR` · `MDR ← r` | `LCD ← MDR` |
| `JMP addr` | `PC ← MDR` | — |
| `JZ` / `JNZ addr` | `PC ← MDR` only if ZF = 1 / 0 | — |
| `HLT` | stops the clock | — |

---

## 6. Buses, tri-state buffers and control word

Full detail (in Spanish): [`docs/buses.md`](docs/buses.md) and [`docs/microword.md`](docs/microword.md).

### Buses

| Bus | Connects | Driven by |
|---|---|---|
| **Internal data** | PC, IR, MAR, MDR, AX, BX, CX, DX, REN1, REN2, ALU | the component with `En_*` = 1 |
| **External data** | MDR, RAM, keyboard, LCD | RAM (`En_RAM`), keyboard (`En_KBD`) or MDR (`En_MDR` + `Mem_W`) |
| **Address** | MAR → MMU → cache / RAM or I/O | MAR, when `Mem_R` or `Mem_W` is set |
| **Control** | Control unit → memory and I/O | lines `Read`, `Write`, `IO`, `Clock` |

The **MDR is the bridge**: it is the only register connected to both data buses. RAM, keyboard and LCD talk to the CPU only through the MDR.

### Tri-state rules

- `En_X = 1` → X's buffer **drives** the bus (CONDUCE, green on the Buses sheet). `En_X = 0` → **HIGH-Z** (gray).
- `Ld_X = 1` → X **latches** the value on the bus (amber). Several receivers can load at once.
- **At most one `En_*` per micro-step** (decision D-8). Two drivers = error, and the CPU stops with `ERROR` **without executing the step**.
- Driver and receivers must be on the **same data bus**; between the internal and external bus data goes through the MDR.
- `Mem_R` and `Mem_W` are never set together; a register never drives and loads in the same step.

### Control word (30 bits)

26 one-bit signals + the 4-bit `ALU_op` field, in this order (bit 29 on the left):

| Bits | Signals |
|---|---|
| 29–27 | `En_PC` · `Ld_PC` · `Inc_PC` |
| 26–21 | `Ld_MAR` · `Mem_R` · `Mem_W` · `Ld_MDR` · `En_MDR` · `En_RAM` |
| 20–19 | `Ld_IR` · `En_IR` |
| 18–15 | `En_ALU` · `Ld_REN1` · `Ld_REN2` · `Ld_FLAGS` |
| 14–7 | `Ld_AX` · `En_AX` · `Ld_BX` · `En_BX` · `Ld_CX` · `En_CX` · `Ld_DX` · `En_DX` |
| 6–4 | `En_KBD` · `Ld_LCD` · `IO` |
| 3–0 | `ALU_op`: `0000` none · `0001` ADD · `0010` SUB · `0011` INC · `0100` DEC · `0101` CMP · `0110` AND · `0111` OR · `1000` XOR · `1001` NOT |

**Example: fetch phase**

| Micro-operation | Signals set to 1 | Active bus | Drivers |
|---|---|---|---|
| `MAR ← PC` | `En_PC` `Ld_MAR` | internal: PC → MAR | PC |
| `MDR ← RAM[MAR]` | `Mem_R` `En_RAM` `Ld_MDR` | external: RAM → MDR | RAM, MAR (address) |
| `IR ← MDR` | `En_MDR` `Ld_IR` | internal: MDR → IR | MDR |
| `PC ← PC + 1` | `Inc_PC` | none (everything HIGH-Z) | — |

`MAR ← PC` in bits: `1001 0000 0000 0000 0000 0000 0000 00`. The **Log** sheet records the control word and its bits
on every step, and the **Buses** sheet draws it with the buffers in green or gray.

### Control word, bit by bit

How to read it: **`En_` = puts its value on the bus (its buffer drives)** and **`Ld_` = latches what is on the bus**.
At most one `En_` is 1 on each step.

| Bit | Signal | What it does | When it is 1 |
|---:|---|---|---|
| 29 | `En_PC` | PC drives the internal bus | `MAR ← PC` (fetch and operand) |
| 28 | `Ld_PC` | PC latches the bus value | Taken jump: `PC ← MDR` |
| 27 | `Inc_PC` | PC + 1 with its own incrementer (no bus) | After reading each program byte |
| 26 | `Ld_MAR` | MAR latches; its output drives the address bus | `MAR ← PC`, `MAR ← MDR` |
| 25 | `Mem_R` | **Read** line of the control bus | RAM or keyboard read |
| 24 | `Mem_W` | **Write** line of the control bus | `STORE`, `OUT` |
| 23 | `Ld_MDR` | MDR latches (from the internal or external bus) | `MDR ← RAM`, `MDR ← r`, `MDR ← KBD` |
| 22 | `En_MDR` | MDR drives (internal bus, or external with `Mem_W`) | `IR ← MDR`, `r ← MDR`, `RAM ← MDR`, `LCD ← MDR` |
| 21 | `En_RAM` | Memory puts `RAM[MAR]` on the external bus | Every memory read |
| 20 | `Ld_IR` | IR latches the opcode | `IR ← MDR` |
| 19 | `En_IR` | IR drives the internal bus | Reserved: no current instruction uses it |
| 18 | `En_ALU` | The ALU result drives the internal bus | `r ← RESULT` |
| 17 | `Ld_REN1` | Loads ALU input A | `REN1 ← r` |
| 16 | `Ld_REN2` | Loads ALU input B | `REN2 ← x` |
| 15 | `Ld_FLAGS` | ZF, CF and SF take the ALU result | The ALU step |
| 14 | `Ld_AX` | AX latches from the bus | `AX ← …` |
| 13 | `En_AX` | AX drives the bus | `… ← AX` |
| 12 | `Ld_BX` | BX latches from the bus | `BX ← …` |
| 11 | `En_BX` | BX drives the bus | `… ← BX` |
| 10 | `Ld_CX` | CX latches from the bus | `CX ← …` |
| 9 | `En_CX` | CX drives the bus | `… ← CX` |
| 8 | `Ld_DX` | DX latches from the bus | `DX ← …` |
| 7 | `En_DX` | DX drives the bus | `… ← DX` |
| 6 | `En_KBD` | The keyboard outputs the oldest byte in its queue | `IN r, [KBD]`: `MDR ← KBD` |
| 5 | `Ld_LCD` | The LCD latches the byte into its buffer | `OUT [LCD], r`: `LCD ← MDR` |
| 4 | `IO` | The access goes to I/O instead of RAM | `IN`, `OUT` |
| 3–0 | `ALU_op` | ALU operation (4 bits) | `0000` none · `0001` ADD · `0010` SUB · `0011` INC · `0100` DEC · `0101` CMP · `0110` AND · `0111` OR · `1000` XOR · `1001` NOT |

### One full instruction, micro-step by micro-step

Program: `x DB 7` (at `80h`) and `LOAD AX, [x]` at `00h`, assembled as `14 80`. It takes 11 micro-steps; at the end, `AX = 07h`.
The simulator itself generated this table (control word and bus state of every step).

| Step | Phase | Micro-operation | Signals set to 1 | Control word (30 bits) | Buses |
|---:|---|---|---|---|---|
| 1 | FETCH | `MAR ← PC` | `En_PC Ld_MAR` | `1001 0000 0000 0000 0000 0000 0000 00` | Internal bus: PC → MAR · Drivers: PC |
| 2 | FETCH | `MDR ← RAM[MAR]` | `Mem_R Ld_MDR En_RAM` | `0000 1010 1000 0000 0000 0000 0000 00` | External bus: RAM → MDR · Address: MAR → MEMORY · Drivers: RAM, MAR |
| 3 | FETCH | `IR ← MDR` | `En_MDR Ld_IR` | `0000 0001 0100 0000 0000 0000 0000 00` | Internal bus: MDR → IR · Drivers: MDR |
| 4 | FETCH | `PC ← PC + 1` | `Inc_PC` | `0010 0000 0000 0000 0000 0000 0000 00` | Data bus in HIGH-Z · nobody drives |
| 5 | DECODE | `Decode IR` | (none) | `0000 0000 0000 0000 0000 0000 0000 00` | Data bus in HIGH-Z · nobody drives |
| 6 | DECODE | `MAR ← PC` | `En_PC Ld_MAR` | `1001 0000 0000 0000 0000 0000 0000 00` | Internal bus: PC → MAR · Drivers: PC |
| 7 | DECODE | `MDR ← RAM[MAR]` | `Mem_R Ld_MDR En_RAM` | `0000 1010 1000 0000 0000 0000 0000 00` | External bus: RAM → MDR · Address: MAR → MEMORY · Drivers: RAM, MAR |
| 8 | DECODE | `PC ← PC + 1` | `Inc_PC` | `0010 0000 0000 0000 0000 0000 0000 00` | Data bus in HIGH-Z · nobody drives |
| 9 | EXECUTE | `MAR ← MDR` | `Ld_MAR En_MDR` | `0001 0001 0000 0000 0000 0000 0000 00` | Internal bus: MDR → MAR · Drivers: MDR |
| 10 | EXECUTE | `MDR ← RAM[MAR]` | `Mem_R Ld_MDR En_RAM` | `0000 1010 1000 0000 0000 0000 0000 00` | External bus: RAM → MDR · Address: MAR → MEMORY · Drivers: RAM, MAR |
| 11 | STORE | `AX ← MDR` | `En_MDR Ld_AX` | `0000 0001 0000 0001 0000 0000 0000 00` | Internal bus: MDR → AX · Drivers: MDR |

- Steps **2, 7 and 10** are the three memory accesses through MAR/MDR: fetch the opcode, fetch the operand and read the data. That is the **von Neumann bottleneck**.
- On steps **4, 5 and 8** no buffer drives: incrementing the PC and decoding do not use the data bus.
- The **MDR** is the bridge: it receives from the external bus (steps 2, 7 and 10) and delivers to the internal bus (steps 3, 9 and 11).

### What it looks like on the Buses sheet

- An `En_*` bit set to 1 → **green**: that buffer drives the bus. Any other signal set to 1 → **amber**. A 0 bit → gray with dimmed text.
- The row of signal names lights up with the same colors, and the current-step header turns amber.
- If the control unit finds an **unknown opcode**, it stops and paints the IR, the status and the RAM cell holding that byte in red ([section 20](#20-troubleshooting)).


---

## 7. Instruction set (ISA)

- **101 instructions** of 1 or 2 bytes: 37 base ones (AX, BX and `NOP`), 56 with **CX and DX**, and 8 for **I/O**. They cover the 13 mnemonics the assignment requires: `MOV`, `ADD`, `SUB`, `INC`, `DEC`, `CMP`, `JMP`, `JZ`, `JNZ`, `IN`, `OUT`, `HLT` and `NOP`.
- **Format:** byte 1 = opcode; byte 2 (2-byte instructions only) = immediate value or address.
- Opcodes: `0x` control · `1x` transfer · `2x` arithmetic · `3x` logic · `4x` jumps · `5x` **I/O** ·
  `6x` CX/DX INC/DEC and immediate operations · `7x`–`Ax` register-to-register MOV/ADD/SUB/CMP (`base + 4·dest + src`, with AX = 0, BX = 1, CX = 2, DX = 3).
- Addressing modes: implied, register, immediate (`imm`), direct (`[addr]`), absolute (`addr`) and I/O.
- The same table is on the **ISA** sheet (generated from `ISA.gs`, the single source of truth). CX/DX detail: [`docs/isa-cx-dx.md`](docs/isa-cx-dx.md).

<details>
<summary><b>Full table (101 instructions)</b></summary>

| Opcode | Mnemonic | Operands | Bytes | Mode | Description |
|---|---|---|---|---|---|
| `00h` | HLT | — | 1 | implied | Stops the CPU clock |
| `10h` | MOV | AX, imm | 2 | immediate | AX ← immediate value |
| `11h` | MOV | BX, imm | 2 | immediate | BX ← immediate value |
| `12h` | MOV | AX, BX | 1 | register | AX ← BX |
| `13h` | MOV | BX, AX | 1 | register | BX ← AX |
| `14h` | LOAD | AX, [addr] | 2 | direct | AX ← RAM[addr] |
| `15h` | LOAD | BX, [addr] | 2 | direct | BX ← RAM[addr] |
| `16h` | STORE | [addr], AX | 2 | direct | RAM[addr] ← AX |
| `17h` | STORE | [addr], BX | 2 | direct | RAM[addr] ← BX |
| `18h` | MOV | CX, imm | 2 | immediate | CX ← immediate value |
| `19h` | MOV | DX, imm | 2 | immediate | DX ← immediate value |
| `1Ah` | LOAD | CX, [addr] | 2 | direct | CX ← RAM[addr] |
| `1Bh` | LOAD | DX, [addr] | 2 | direct | DX ← RAM[addr] |
| `1Ch` | STORE | [addr], CX | 2 | direct | RAM[addr] ← CX |
| `1Dh` | STORE | [addr], DX | 2 | direct | RAM[addr] ← DX |
| `20h` | ADD | AX, imm | 2 | immediate | AX ← AX + imm |
| `21h` | ADD | AX, BX | 1 | register | AX ← AX + BX |
| `22h` | ADD | BX, imm | 2 | immediate | BX ← BX + imm |
| `23h` | ADD | BX, AX | 1 | register | BX ← BX + AX |
| `24h` | SUB | AX, imm | 2 | immediate | AX ← AX − imm |
| `25h` | SUB | AX, BX | 1 | register | AX ← AX − BX |
| `26h` | SUB | BX, imm | 2 | immediate | BX ← BX − imm |
| `27h` | SUB | BX, AX | 1 | register | BX ← BX − AX |
| `28h` | INC | AX | 1 | register | AX ← AX + 1 |
| `29h` | INC | BX | 1 | register | BX ← BX + 1 |
| `2Ah` | DEC | AX | 1 | register | AX ← AX − 1 |
| `2Bh` | DEC | BX | 1 | register | BX ← BX − 1 |
| `2Ch` | CMP | AX, imm | 2 | immediate | Flags of AX − imm (result not stored) |
| `2Dh` | CMP | AX, BX | 1 | register | Flags of AX − BX (result not stored) |
| `2Eh` | CMP | BX, imm | 2 | immediate | Flags of BX − imm (result not stored) |
| `2Fh` | CMP | BX, AX | 1 | register | Flags of BX − AX (result not stored) |
| `30h` | AND | AX, imm | 2 | immediate | AX ← AX AND imm |
| `31h` | AND | AX, BX | 1 | register | AX ← AX AND BX |
| `32h` | OR | AX, imm | 2 | immediate | AX ← AX OR imm |
| `33h` | OR | AX, BX | 1 | register | AX ← AX OR BX |
| `34h` | XOR | AX, imm | 2 | immediate | AX ← AX XOR imm |
| `35h` | XOR | AX, BX | 1 | register | AX ← AX XOR BX |
| `36h` | NOT | AX | 1 | register | AX ← NOT AX |
| `37h` | NOT | BX | 1 | register | BX ← NOT BX |
| `40h` | JMP | addr | 2 | absolute | PC ← addr (unconditional jump) |
| `41h` | JZ | addr | 2 | absolute | If ZF = 1: PC ← addr |
| `42h` | JNZ | addr | 2 | absolute | If ZF = 0: PC ← addr |
| `50h` | IN | AX, [KBD] | 2 | I/O | Read one byte from the keyboard into AX |
| `51h` | IN | BX, [KBD] | 2 | I/O | Read one byte from the keyboard into BX |
| `52h` | IN | CX, [KBD] | 2 | I/O | Read one byte from the keyboard into CX |
| `53h` | IN | DX, [KBD] | 2 | I/O | Read one byte from the keyboard into DX |
| `54h` | OUT | [LCD], AX | 2 | I/O | Send AX to the LCD |
| `55h` | OUT | [LCD], BX | 2 | I/O | Send BX to the LCD |
| `56h` | OUT | [LCD], CX | 2 | I/O | Send CX to the LCD |
| `57h` | OUT | [LCD], DX | 2 | I/O | Send DX to the LCD |
| `60h` | INC | CX | 1 | register | CX ← CX + 1 |
| `61h` | INC | DX | 1 | register | DX ← DX + 1 |
| `62h` | DEC | CX | 1 | register | CX ← CX − 1 |
| `63h` | DEC | DX | 1 | register | DX ← DX − 1 |
| `64h` | ADD | CX, imm | 2 | immediate | CX ← CX + imm |
| `65h` | ADD | DX, imm | 2 | immediate | DX ← DX + imm |
| `66h` | SUB | CX, imm | 2 | immediate | CX ← CX − imm |
| `67h` | SUB | DX, imm | 2 | immediate | DX ← DX − imm |
| `68h` | CMP | CX, imm | 2 | immediate | Flags of CX − imm (result not stored) |
| `69h` | CMP | DX, imm | 2 | immediate | Flags of DX − imm (result not stored) |
| `72h` | MOV | AX, CX | 1 | register | AX ← CX |
| `73h` | MOV | AX, DX | 1 | register | AX ← DX |
| `76h` | MOV | BX, CX | 1 | register | BX ← CX |
| `77h` | MOV | BX, DX | 1 | register | BX ← DX |
| `78h` | MOV | CX, AX | 1 | register | CX ← AX |
| `79h` | MOV | CX, BX | 1 | register | CX ← BX |
| `7Bh` | MOV | CX, DX | 1 | register | CX ← DX |
| `7Ch` | MOV | DX, AX | 1 | register | DX ← AX |
| `7Dh` | MOV | DX, BX | 1 | register | DX ← BX |
| `7Eh` | MOV | DX, CX | 1 | register | DX ← CX |
| `82h` | ADD | AX, CX | 1 | register | AX ← AX + CX |
| `83h` | ADD | AX, DX | 1 | register | AX ← AX + DX |
| `86h` | ADD | BX, CX | 1 | register | BX ← BX + CX |
| `87h` | ADD | BX, DX | 1 | register | BX ← BX + DX |
| `88h` | ADD | CX, AX | 1 | register | CX ← CX + AX |
| `89h` | ADD | CX, BX | 1 | register | CX ← CX + BX |
| `8Bh` | ADD | CX, DX | 1 | register | CX ← CX + DX |
| `8Ch` | ADD | DX, AX | 1 | register | DX ← DX + AX |
| `8Dh` | ADD | DX, BX | 1 | register | DX ← DX + BX |
| `8Eh` | ADD | DX, CX | 1 | register | DX ← DX + CX |
| `92h` | SUB | AX, CX | 1 | register | AX ← AX − CX |
| `93h` | SUB | AX, DX | 1 | register | AX ← AX − DX |
| `96h` | SUB | BX, CX | 1 | register | BX ← BX − CX |
| `97h` | SUB | BX, DX | 1 | register | BX ← BX − DX |
| `98h` | SUB | CX, AX | 1 | register | CX ← CX − AX |
| `99h` | SUB | CX, BX | 1 | register | CX ← CX − BX |
| `9Bh` | SUB | CX, DX | 1 | register | CX ← CX − DX |
| `9Ch` | SUB | DX, AX | 1 | register | DX ← DX − AX |
| `9Dh` | SUB | DX, BX | 1 | register | DX ← DX − BX |
| `9Eh` | SUB | DX, CX | 1 | register | DX ← DX − CX |
| `A2h` | CMP | AX, CX | 1 | register | Flags of AX − CX (result not stored) |
| `A3h` | CMP | AX, DX | 1 | register | Flags of AX − DX (result not stored) |
| `A6h` | CMP | BX, CX | 1 | register | Flags of BX − CX (result not stored) |
| `A7h` | CMP | BX, DX | 1 | register | Flags of BX − DX (result not stored) |
| `A8h` | CMP | CX, AX | 1 | register | Flags of CX − AX (result not stored) |
| `A9h` | CMP | CX, BX | 1 | register | Flags of CX − BX (result not stored) |
| `ABh` | CMP | CX, DX | 1 | register | Flags of CX − DX (result not stored) |
| `ACh` | CMP | DX, AX | 1 | register | Flags of DX − AX (result not stored) |
| `ADh` | CMP | DX, BX | 1 | register | Flags of DX − BX (result not stored) |
| `AEh` | CMP | DX, CX | 1 | register | Flags of DX − CX (result not stored) |
</details>

---

## 8. Virtual memory

<!-- Issue #28: expanded maps and examples in both READMEs and docs/virtual-memory.md / docs/memoria-virtual.md. -->

> **Technical documentation:** [Virtual memory (EN)](docs/virtual-memory.md) · [Memoria virtual (ES)](docs/memoria-virtual.md) · [Test results](docs/testing.md).

- **512 B of virtual memory** (16 pages of 32 B) on top of **256 B of RAM** (8 frames of 32 B). The **Swap** sheet holds the 16 pages (it is the "disk").
- **Frame table** (**TablaMarcos** sheet): one row per page with `VPN`, `P` (present), `PFN`, `Dirty` and `Ref`.
- **Translation** (`MMU.traducir`): `VPN = addr >> 5`, `offset = addr & 31`, `physical = PFN × 32 + offset`. The panel shows the last translation and the Log keeps the 10 most recent ones.
- **Page fault:** if `P = 0`, the entry is highlighted in red, a free frame (or a victim) is chosen, 32 B are copied from the Swap, `P` is set to 1 and the **micro-operation is retried** (decision D-7).
- **FIFO or LRU replacement** (selectable on the TablaMarcos sheet). If the victim has `Dirty = 1`, it is written back to the Swap before being replaced, and its cache lines are invalidated. Page 15 (I/O) is never evicted.
- **Counters** for faults and evictions.


![Map of 16 virtual pages and 8 physical frames](docs/imagenes/virtual-memory-map-en.svg)

**Memory map and fields:** virtual memory has **16 pages × 32 B = 512 B** and physical RAM has **8 frames × 32 B = 256 B**. VPN 0–7 hold code, VPN 8–14 data, and VPN 15 memory-mapped I/O. PFN 0–6 are replaceable; **VPN 15 is permanently pinned to PFN 7**. A virtual address consists of a **4-bit VPN plus a 5-bit offset**; physical addresses use a **3-bit PFN plus the same 5-bit offset**.

| Field | Meaning |
|---|---|
| VPN | Virtual page number (0–15) |
| Present (P) | 1: resident; 0: absent and requires a page fault on access |
| PFN | Assigned physical frame (0–7), blank when P=0 |
| Dirty | 1: modified; write the page to Swap if evicted |
| Ref | 1: referenced by a read/write; LRU uses access history |

**Worked translation:** assuming VPN 8 is loaded in PFN 1, `103h` → VPN 8, offset 03h → **`023h`**. In the actual exercise, `STORE [20h], AX` accessed virtual address `120h` (VPN 9), triggering **1 page fault** and loading **PFN 1**, with **Dirty=1, Ref=1 and 0 evictions**.

**FIFO/LRU and Dirty:** with VPN 0–6 occupying the seven replaceable frames, rereading VPN 0 before requesting VPN 8 evicts VPN 0 under **FIFO**, but VPN 1 under **LRU**. Dirty victims write their 32 RAM bytes to Swap; clean victims do not.

**Reproduction and tests:** the assembly example, required real screenshots and step-by-step procedure appear in the [technical guide](docs/virtual-memory.md#12-reproduce-and-record-a-real-page-fault-in-google-sheets). The Google Sheets copy returned **6/6 passed** under **Simulador CPU → Pruebas → Memoria virtual final**. The **three cropped, high-contrast PNG screenshots** are now available: [initial state](docs/imagenes/estado-inicial.png), [VPN 9 page fault](docs/imagenes/page-fault-vpn9.png), and [6/6 test report](docs/imagenes/pruebas-6-de-6.png). All are also embedded in the bilingual technical guide.

---

## 9. L1I / L1D / L2 cache

<!-- Section owned by Diego Andrade (issue #29): cache, I/O and CRUD editor with screenshots, in this file and in README.md. -->

> **Technical documentation** (Diego Andrade): [Cache, I/O and program catalog](docs/cache-io.md).

- **Access order:** CPU → MMU → L1I (instructions) or L1D (data) → L2 → RAM. The cache works with **physical addresses**.
- **L1I and L1D:** one 8 B line each. **L2:** 32 B (4 lines of 8 B), shared.
- **Write-through** with **write-allocate**: RAM and every cached copy of the datum in L1I, L1D and L2 are updated.
- An L1 hit does not count in L2. **Hit rate** = hits / (hits + misses), 0 before the first access.
- **Hit and miss counters** per level and **hit rate**. Each access is painted green (hit) or red (miss) on the **Cache_IO** sheet and noted in the Log.
- Accesses to page 15 (I/O) **bypass the cache**. Loading a program or evicting a page invalidates the affected lines.

---

## 10. I/O peripherals

> **Technical documentation** (Diego Andrade): [Cache, I/O and program catalog](docs/cache-io.md).

| Device | Virtual address | Physical address | Instruction | Control word |
|---|---|---|---|---|
| **Keyboard** (8 B circular FIFO queue) | `1F0h – 1F7h` | `F0h – F7h` | `IN r, [KBD]` | `IO` `Mem_R` `En_KBD` `Ld_MDR` |
| **8x1 LCD** (8 B buffer) | `1F8h – 1FFh` | `F8h – FFh` | `OUT [LCD], r` | `IO` `Mem_W` `En_MDR` `Ld_LCD` |

- On the **Cache_IO** sheet, type a character into cell **C33** and it is queued (shown in `B31:I31`, in output order); `IN` takes the oldest byte. A full queue rejects new input; reading an empty queue returns 0.
- The LCD is shown in `Cache_IO!K31:R31`; ASCII codes 32–126 are displayed as characters.
- `OUT` writes one byte to the LCD buffer and the 8-character display refreshes.
- Both use the external bus with `IO = 1` and always go through the MDR.

```asm
.code
IN  AX, [KBD]     ; AX ← character from the keyboard queue
OUT [LCD], AX     ; echo it on the LCD
HLT
```

---

## 11. Assembler and compiler

> The Final Exam no longer requires the high-level compiler. It is kept because it is part of Parcial 1, but the **Compilador** sheet is hidden and its options live under *Simulador CPU → Avanzado*.

```mermaid
flowchart LR
    AN["Código sheet · col. B<br/>(high level)"] --> CL["Compiler<br/>tokens → AST"]
    CL --> CG["Code generation<br/>(commented assembly)"]
    CG --> F
    F["Código sheet · col. E<br/>(assembly)"] --> L["Lexical analysis<br/>tokens"]
    L --> P1["1st pass<br/>symbol table"]
    P1 --> P2["2nd pass<br/>bytes from the ISA"]
    P2 --> M["Memory<br/>code + data"]
    M --> C["Instruction cycle"]
```

**Syntax**

```asm
.data                   ; data segment
x      DB 5             ; 1-byte variable
.code                   ; code segment (from 00h)
loop:  LOAD AX, [x]     ; label + instruction; [x] = memory address
       ADD AX, 0Fh      ; numbers: 15, 0x0F or 0Fh
       JNZ loop         ; jumps use labels
       HLT
```

- **1st pass:** computes the address of every instruction and variable. It is needed because a jump can use a label defined further down.
- **2nd pass:** generates the bytes from the ISA table and replaces every symbol with its address.
- **Errors** include the line number (unknown mnemonic, invalid operands, undefined or duplicate symbol, number out of 8 bits, full segment). They are marked in red on the Código sheet and the program is not loaded.

### High-level compiler

The language keywords are in Spanish (`var`, `mientras` = while, `si` = if):

```text
// comment
var a = 5                 // declaration: variable in the data segment
var b = 3
var res = 0
mientras b != 0 {         // loop (while)
  res = res + a           // assignment with + and -
  b = b - 1
}
si res == 15 {            // conditional (if)
  res = res + 0
}
```

**Grammar**

```text
program    := statement*
statement  := 'var' ID '=' NUM | ID '=' expression
            | 'mientras' condition '{' statement* '}' | 'si' condition '{' statement* '}'
expression := term (('+' | '-') term)*
condition  := expression ('==' | '!=') term
term       := NUM | ID
```

Only `==` and `!=` exist because the ISA has `JZ` and `JNZ`, which depend only on ZF.

**Stages** (visible on the **Compilador** sheet): tokens → **AST** (indented tree) → **generated assembly**
(with `; Ln:` showing the source line) → symbol table → machine code.

| Construct | Generated assembly (AX accumulator, BX temporary) |
|---|---|
| `x = a + 3` | `LOAD AX, [a]` · `ADD AX, 3` · `STORE [x], AX` |
| `x = a - b` | `LOAD AX, [a]` · `LOAD BX, [b]` · `SUB AX, BX` · `STORE [x], AX` |
| `mientras c != v { … }` | `_mN: …CMP` · `JZ _fN` · body · `JMP _mN` · `_fN:` |
| `si c == v { … }` | `…CMP` · `JNZ _sN` · body · `_sN:` |

**Trace:** while running, the Código sheet highlights in amber the **assembly line** and the **high-level line**
of the current instruction (it follows jumps).

---

## 12. User manual

### Installation
1. From the repo root: `node herramientas/construir.js` → generates `dist/SimuladorCompleto.gs` and copies the `.html` files (`Panel.html`, `EditorDialogo.html`).
2. Create a Google Sheets spreadsheet (region **United States** in *File → Settings*) → **Extensions → Apps Script**.
3. Paste `dist/SimuladorCompleto.gs`. Create two HTML files with **+ → HTML**, named **`Panel`** and **`EditorDialogo`**, and paste each file from `dist/`.
4. Reload the spreadsheet → menu **Simulador CPU → Preparar libro** → accept the permissions.

Or, easier: open the **spreadsheet link** above (it ends in `/copy`) and make a copy, which already includes the script.

### Control Center

The sidebar that runs the whole simulator. It opens by itself when the spreadsheet opens.

| Section | Control | What it does |
|---|---|---|
| 1 · Program | Picker + **⤓ CARGAR** (load) | Loads one of the 3 catalog programs or the one on the Código sheet, in virtual memory |
| | **✎ EDITOR** | Opens the program editor (create, edit, delete and run) |
| | Demos | One-click buttons that load each demo program |
| 2 · Execution | **▶\| PASO** (step) | One micro-operation |
| | **⏭ INSTRUCCIÓN** | The 4 phases of the current instruction |
| | **▶ EJECUTAR** (run) / **❚❚ PAUSA** (pause) | Runs until HLT; PAUSE stops at once and RUN resumes from there |
| | **↺ REINICIAR** (reset) | Registers, flags, log, colors, buses and dashboard back to zero (RAM is kept) |
| | Mode | RUN advances by micro-step or by instruction |
| | Speed | Delay between steps, 0 to 3000 ms (the same "Retardo" cell as the CPU sheet) |
| 3 · State | Phases, registers, flags | Fetch / Decode / Execute / Store highlighted, PC, IR, MAR, MDR, AX–DX, ZF, CF, SF, control word and page fault alert |
| 4 · Keyboard and result | **⌨ ENVIAR** / **✓ VERIFICAR** | Puts a character into the keyboard queue · checks the result of the catalog program |
| 5 · Detail | **IR** (go) | Jumps to any sheet (Buses, Cache_IO, TablaMarcos…) |

RUN runs in the browser: each step is a short server call, so it never reaches Apps Script's 6-minute limit.

### System dashboard (CPU sheet)

Below the CPU, the dashboard summarizes in one view what happens on the current step, without switching sheets:
control word (active signals and 30 bits), buses, L1I / L1D / L2 hits / misses / hit rate, page faults and evictions,
LCD text and keyboard queue usage. Alerts (for example, an unknown opcode) appear in red on its first line.

### CPU sheet checkboxes

They are still available in column **P** of the CPU sheet (STEP, INSTRUCTION, RUN, PAUSE, RESET), with the same speed as the Control Center.
Ticking a checkbox runs the action and the checkbox unticks itself.

### Sheets

| Sheet | What it shows |
|---|---|
| **Inicio** | Cover: logo, team, instructor, controls guide and color legend |
| **CPU** | Registers, phases, micro-operation, last 10 micro-operations, **system dashboard** and control checkboxes |
| **Buses** | Tri-state buffers, internal / external / address / control buses and the 30 control-word bits |
| **RAM** | Physical memory in 8 frames of 32 B + inspector |
| **Código** | Assembly program (col. E) with the running line highlighted |
| **Log** | `[Paso NN]` · instruction · phase · micro-operation · detail · **control word** · **bits** |
| **ISA** | The 101 instructions |
| **Cache_IO** | L1I, L1D, L2, counters and hit rate, keyboard and LCD |
| **Swap** | The 16 virtual pages of 32 B |
| **TablaMarcos** | Page table (P, PFN, Dirty, Ref), last translation, FIFO / LRU and fault counters |
| **Programas** | Catalog of the 3 programs and result check |
| Compilador *(hidden)* | Stages of the Parcial 1 high-level compiler |

Tabs are colored by topic: dark gray = CPU and buses, red = memory, blue = cache and I/O, green = programs, orange = cover.

### Color legend
Every color comes from a single style guide (`ESTILO`, in `Configuracion.gs`). The legend is on the **Inicio** sheet and, in compact form, on the **CPU** sheet.

| Color | Meaning |
|---|---|
| 🟨 Amber | Transfer destination · component that loads (`Ld_*`) · signal set to 1 · current step |
| 🟦 Light blue | Transfer source |
| 🟩 Green | Tri-state buffer **driving** the bus · active bus · `En_*` bit set to 1 |
| ⬜ Gray | Buffer in **HIGH-Z** · idle bus or component · 0 bit |
| 🟢 Light green | Cache hit |
| 🟥 Light red | Cache miss · page fault · **unknown opcode** |
| Pale blue / mint green | Code / data segment in RAM |
| Cream | Editable cell (user input) |

### Simulador CPU menu
| Option | Action |
|---|---|
| ▶ Abrir Centro de Control | Opens the sidebar |
| Preparar libro | Builds (or rebuilds) every sheet |
| Abrir catálogo de programas · Abrir editor de ensamblador | Go to the Programas and Código sheets |
| Avanzado | Parcial 1 options and tools: assemble, step from the menu, demos, compiler, clear RAM, ISA table |
| Pruebas → Ejecutar todas | Runs every automated test ([section 14](#14-tests)) |

---

## 13. Programs

### Program catalog

**Programas** sheet (menu **Simulador CPU → Abrir catalogo de programas**): pick the program in `B3`, load it with **Cargar programa del catalogo**, run it with the controls and check it with **Verificar resultado del catalogo**. Details in [`docs/cache-io.md`](docs/cache-io.md).

| # | Program | What it does | Expected result |
|---|---|---|---|
| 1 | **Bucle aritmetico AX-DX** (arithmetic loop) | Adds 4 three times: AX accumulates, BX holds 4, CX counts the iterations (`DEC CX` + `JNZ`) and DX keeps the result | HLT · AX = 12, BX = 4, CX = 0, DX = 12 |
| 2 | **Eco teclado-LCD** (keyboard echo) | `IN AX, [KBD]` reads the letter typed in `Cache_IO!C33` and `OUT [LCD], AX` shows it in the first LCD position | HLT · AX = ASCII code · the LCD shows the letter |
| 3 | **Accesos dispersos** (scattered accesses) | Adds data spread over 7 pages; the page holding `p6` starts absent | HLT · AX = 28 · page faults > 0 · L1D and L2 misses > 0 |

### Assembly editor

Menu **Simulador CPU → Abrir editor de ensamblador**: write the program on the **Código** sheet, **Validar sintaxis del editor** marks the line with an error, and **Cargar editor en memoria virtual** assembles it and loads it into the virtual pages.

### Parcial 1 demo program and trace

**Multiplication by repeated addition:** `res = a × b` by adding `a` as many times as `b` says.
It uses a loop (`JMP`), a conditional branch (`CMP` + `JZ`), memory reads/writes and `HLT`.

```asm
; Multiplication by repeated addition: res = a × b
; Expected result: RAM[82h] = 0Fh (15)
.data
a      DB 5           ; multiplicand          -> 80h
b      DB 3           ; multiplier / counter  -> 81h
res    DB 0           ; result                -> 82h
.code
       MOV AX, 0      ; res = 0
       STORE [res], AX
bucle: LOAD BX, [b]   ; any iterations left?
       CMP BX, 0
       JZ fin         ; if b = 0, finish
       DEC BX         ; b = b - 1
       STORE [b], BX
       LOAD AX, [res] ; res = res + a
       LOAD BX, [a]
       ADD AX, BX
       STORE [res], AX
       JMP bucle
fin:   HLT
```

The same program in the high-level language (**★ CARGAR DEMO**) compiles to 18 lines of assembly (22 bytes) and gives the same result:

```text
var a = 5
var b = 3
var res = 0
mientras b != 0 {
  res = res + a
  b = b - 1
}
```

```asm
_m1:  LOAD AX, [b]      ; L5: mientras b != 0 {
      CMP AX, 0
      JZ _f1
      LOAD AX, [res]    ; L6: res = res + a
      LOAD BX, [a]
      ADD AX, BX
      STORE [res], AX
      LOAD AX, [b]      ; L7: b = b - 1
      SUB AX, 1
      STORE [b], AX
      JMP _m1
_f1:
      HLT
```

### Generated machine code (assembly version)

| Address | Bytes | Source |
|---|---|---|
| 00h | `10 00` | `MOV AX, 0` |
| 02h | `16 82` | `STORE [res], AX` |
| 04h | `15 81` | `bucle: LOAD BX, [b]` |
| 06h | `2E 00` | `CMP BX, 0` |
| 08h | `41 16` | `JZ fin` |
| 0Ah | `2B` | `DEC BX` |
| 0Bh | `17 81` | `STORE [b], BX` |
| 0Dh | `14 82` | `LOAD AX, [res]` |
| 0Fh | `15 80` | `LOAD BX, [a]` |
| 11h | `21` | `ADD AX, BX` |
| 12h | `16 82` | `STORE [res], AX` |
| 14h | `40 04` | `JMP bucle` |
| 16h | `00` | `fin: HLT` |
| 80h | `05` | `a DB 5` |
| 81h | `03` | `b DB 3` |
| 82h | `00` | `res DB 0` |

| Symbol | Type | Address |
|---|---|---|
| `a` | variable | 80h |
| `b` | variable | 81h |
| `res` | variable | 82h |
| `bucle` | label | 04h |
| `fin` | label | 16h |

### Register trace (one row per instruction, values after it finishes)

| # | Start PC | Instruction | Micro-ops | PC | AX | BX | ZF CF SF | RAM[81h] (b) | RAM[82h] (res) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 00h | `MOV AX, 00h` | 10 | 02h | 00h | 00h | 0 0 0 | 03h | 00h |
| 2 | 02h | `STORE [82h], AX` | 11 | 04h | 00h | 00h | 0 0 0 | 03h | 00h |
| 3 | 04h | `LOAD BX, [81h]` | 11 | 06h | 00h | 03h | 0 0 0 | 03h | 00h |
| 4 | 06h | `CMP BX, 00h` | 12 | 08h | 00h | 03h | 0 0 0 | 03h | 00h |
| 5 | 08h | `JZ 16h` | 9 | 0Ah | 00h | 03h | 0 0 0 | 03h | 00h |
| 6 | 0Ah | `DEC BX` | 8 | 0Bh | 00h | 02h | 0 0 0 | 03h | 00h |
| 7 | 0Bh | `STORE [81h], BX` | 11 | 0Dh | 00h | 02h | 0 0 0 | 02h | 00h |
| 8 | 0Dh | `LOAD AX, [82h]` | 11 | 0Fh | 00h | 02h | 0 0 0 | 02h | 00h |
| 9 | 0Fh | `LOAD BX, [80h]` | 11 | 11h | 00h | 05h | 0 0 0 | 02h | 00h |
| 10 | 11h | `ADD AX, BX` | 9 | 12h | 05h | 05h | 0 0 0 | 02h | 00h |
| 11 | 12h | `STORE [82h], AX` | 11 | 14h | 05h | 05h | 0 0 0 | 02h | 05h |
| 12 | 14h | `JMP 04h` | 9 | 04h | 05h | 05h | 0 0 0 | 02h | 05h |
| 13 | 04h | `LOAD BX, [81h]` | 11 | 06h | 05h | 02h | 0 0 0 | 02h | 05h |
| 14 | 06h | `CMP BX, 00h` | 12 | 08h | 05h | 02h | 0 0 0 | 02h | 05h |
| 15 | 08h | `JZ 16h` | 9 | 0Ah | 05h | 02h | 0 0 0 | 02h | 05h |
| 16 | 0Ah | `DEC BX` | 8 | 0Bh | 05h | 01h | 0 0 0 | 02h | 05h |
| 17 | 0Bh | `STORE [81h], BX` | 11 | 0Dh | 05h | 01h | 0 0 0 | 01h | 05h |
| 18 | 0Dh | `LOAD AX, [82h]` | 11 | 0Fh | 05h | 01h | 0 0 0 | 01h | 05h |
| 19 | 0Fh | `LOAD BX, [80h]` | 11 | 11h | 05h | 05h | 0 0 0 | 01h | 05h |
| 20 | 11h | `ADD AX, BX` | 9 | 12h | 0Ah | 05h | 0 0 0 | 01h | 05h |
| 21 | 12h | `STORE [82h], AX` | 11 | 14h | 0Ah | 05h | 0 0 0 | 01h | 0Ah |
| 22 | 14h | `JMP 04h` | 9 | 04h | 0Ah | 05h | 0 0 0 | 01h | 0Ah |
| 23 | 04h | `LOAD BX, [81h]` | 11 | 06h | 0Ah | 01h | 0 0 0 | 01h | 0Ah |
| 24 | 06h | `CMP BX, 00h` | 12 | 08h | 0Ah | 01h | 0 0 0 | 01h | 0Ah |
| 25 | 08h | `JZ 16h` | 9 | 0Ah | 0Ah | 01h | 0 0 0 | 01h | 0Ah |
| 26 | 0Ah | `DEC BX` | 8 | 0Bh | 0Ah | 00h | 1 0 0 | 01h | 0Ah |
| 27 | 0Bh | `STORE [81h], BX` | 11 | 0Dh | 0Ah | 00h | 1 0 0 | 00h | 0Ah |
| 28 | 0Dh | `LOAD AX, [82h]` | 11 | 0Fh | 0Ah | 00h | 1 0 0 | 00h | 0Ah |
| 29 | 0Fh | `LOAD BX, [80h]` | 11 | 11h | 0Ah | 05h | 1 0 0 | 00h | 0Ah |
| 30 | 11h | `ADD AX, BX` | 9 | 12h | 0Fh | 05h | 0 0 0 | 00h | 0Ah |
| 31 | 12h | `STORE [82h], AX` | 11 | 14h | 0Fh | 05h | 0 0 0 | 00h | 0Fh |
| 32 | 14h | `JMP 04h` | 9 | 04h | 0Fh | 05h | 0 0 0 | 00h | 0Fh |
| 33 | 04h | `LOAD BX, [81h]` | 11 | 06h | 0Fh | 00h | 0 0 0 | 00h | 0Fh |
| 34 | 06h | `CMP BX, 00h` | 12 | 08h | 0Fh | 00h | 1 0 0 | 00h | 0Fh |
| 35 | 08h | `JZ 16h` | 9 | 16h | 0Fh | 00h | 1 0 0 | 00h | 0Fh |
| 36 | 16h | `HLT` | 6 | 17h | 0Fh | 00h | 1 0 0 | 00h | 0Fh |

### Analysis

- **Result:** `res = 5 + 5 + 5 = 15 = 0Fh` in `RAM[82h]` ✔. The counter `b` ends at `00h`.
- **Instructions executed:** 2 at the start + 10 per iteration × 3 iterations + 4 on exit (`LOAD`, `CMP`, `JZ`, `HLT`) = **36**.
- **Micro-operations:** **365** in total. A 2-byte instruction with a memory access (`LOAD`/`STORE`) uses 11,
  3 of which are RAM accesses through MAR/MDR: that is where the von Neumann bottleneck shows.
- **Loop exit:** on the 4th comparison `BX = 0` → `ZF = 1` → `JZ 16h` loads `PC ← 16h` and `HLT` runs.
- With values that overflow (130 × 2 = 260) the result stays in 8 bits: `260 mod 256 = 04h` (see the edge-case tests).


---

## 14. Tests

Menu **Simulador CPU → Pruebas → Ejecutar todas** → **308/308 passing**, and **Pruebas → Integración final (caché, E/S, catálogo)** → **12/12** (also in Node: `node herramientas/probar-local.js`). If Apps Script's 6-minute limit gets close, "Ejecutar todas" splits into parts and resumes where it stopped.

| Suite | Tests | What it covers |
|---|---|---|
| Memoria | 11 | read/write, hex/bin conversion, segments, ranges |
| Acceso a memoria | 16 | `AccesoMemoria.leer/escribir` contract, I/D types, MMU, cache and peripheral contracts |
| Registros | 8 | read/write, validation, flags, reset |
| Registros CX y DX | 15 | MOV, LOAD, STORE, ADD, SUB, INC, DEC and CMP with CX and DX on the full CPU |
| ALU | 18 | arithmetic and logic operations and their flags |
| ISA | 17 | unique opcodes, 101 instructions, `NOP`, the 13 required mnemonics |
| Micro-palabra | 23 | 30-bit format, `ALU_op`, single-driver rule |
| Bus | 21 | internal/external buses, CONDUCE/HIGH-Z, invalid connections, transfers |
| Vista de buses | 12 | Buses sheet: buffers, bus line, `En_*` bits in green and other signals in amber |
| Estilo y tablero | 10 | `ESTILO` style guide, system dashboard, unknown-opcode alert |
| Centro de Control | 7 | full panel flow: load, step, run to HLT, verify, speed, keyboard |
| Identidad y controles | 11 | cover, legend, STEP / RUN / PAUSE / RESET with every module |
| Ensamblador | 16 | lexer, two passes, variables, errors, loading |
| Carga virtual | 9 | assembler and loader on virtual pages (code 0–7, data 8–14) |
| Unidad de control | 20 | phases, operands, jumps, HLT, `NOP`, unknown opcode, control word checked every step |
| Simulación | 13 | log with control word, panel, highlighting, controls |
| Swap | 6 | 16-page virtual storage |
| Tabla de marcos | 9 | P / PFN / Dirty / Ref entries |
| MMU | 7 | virtual address translation |
| Page Fault | 7 | load from Swap and micro-operation retry |
| Reemplazo FIFO/LRU | 8 | FIFO or LRU victim and dirty write-back |
| Visualizacion Page Fault | 7 | fault colors and counters |
| Memoria virtual - verificacion final | 6 | scattered access, dirty eviction, FIFO vs LRU ([`docs/testing.md`](docs/testing.md)) |
| Casos borde | 11 | overflow, negatives, both jump branches, demos |
| Compilador y traza | 11 | lexer, AST, code generation, errors, trace |
| Persistencia del editor | 6 | create, read, update and delete saved programs |
| Punta a punta 1 - Bucle aritmetico | 1 | catalog program 1 end to end until HLT |
| Punta a punta 2 - Eco teclado y LCD | 1 | catalog program 2 end to end until HLT |
| Punta a punta 3 - Memoria y cache | 1 | catalog program 3 end to end until HLT |

**Final integration** (12): cache hierarchy, memory integration, hit/miss animation, keyboard FIFO, LCD, `IN`/`OUT`,
editor, the **3 catalog programs running to HLT**, and no step using two bus drivers.

---

## 15. Code structure

```
src/
├── appsscript.json        manifest (V8 engine)
├── Configuracion.gs       sheets, memory map and the ESTILO style guide
├── Identidad.gs           "Los Tigris" cover, logo and color legend
├── Memoria.gs             physical RAM: read, write, dump, load, clear
├── VistaRam.gs            RAM in 8 frames of 32 B, segments, inspector
├── AccesoMemoria.gs       single memory contract: MMU → cache → RAM
├── MMU.gs                 9-bit virtual address translation
├── TablaMarcos.gs         page table (P, PFN, Dirty, Ref)
├── ManejadorFallos.gs     page fault, FIFO / LRU replacement, dirty write-back
├── Swap.gs                16-page virtual storage
├── Cache.gs               L1I / L1D / L2 cache engine
├── VistaCache.gs          Cache_IO sheet
├── VistaCacheActividad.gs hit / miss animation
├── Perifericos.gs         keyboard FIFO and 8x1 LCD
├── Registros.gs           PC, IR, MAR, MDR, AX, BX, CX, DX, REN1/2, flags
├── ALU.gs                 arithmetic and logic operations + flags
├── ISA.gs                 instruction table (single source of truth)
├── MicroPalabra.gs        control word format and tri-state rules
├── Bus.gs                 internal/external, address and control buses; buffers
├── VistaBuses.gs          Buses sheet (En_* bits in green, other signals in amber)
├── VistaTablero.gs        system dashboard on the CPU sheet
├── AlertasCpu.gs          visible unknown-opcode alert
├── EnsambladorLexico.gs   lexer
├── Ensamblador.gs         two-pass assembler
├── Compilador.gs          high-level compiler (Parcial 1)
├── VistaCompilador.gs     compilation stages on the sheet
├── Traza.gs               running assembly line
├── MicroOperaciones.gs    micro-operations and control word of each instruction
├── UnidadControl.gs       instruction cycle, one micro-operation per step
├── LogMicroops.gs         Log sheet and CPU sheet panel
├── Resaltado.gs           source, destination and phase colors
├── Simulacion.gs          facade for the Control Center, the menu and the checkboxes
├── CentroControl.gs       Control Center server functions
├── Controles.gs           CPU sheet checkboxes
├── ProgramasCatalogo.gs   catalog of the 3 programs
├── Editor.gs              program storage (create, read, update, delete)
├── EditorDialogo.gs       program editor window
├── ProgramasDemo.gs       Parcial 1 demo programs
├── Libro.gs               sheet construction and named ranges
├── Principal.gs           menu and triggers
├── Panel.html             Control Center (sidebar)
├── EditorDialogo.html     CRUD editor window
└── pruebas/               automated tests
cuantica/                  Bell state with Qiskit: bell_state.py, circuito.png, histograma.png
herramientas/              construir.js (joins src/ into dist/) · probar-local.js (tests in Node)
docs/                      specifications (control word, buses, memory, cache, quantum)
assets/                    team logo
```

Convention: names are in Spanish; only standard technical names stay in English
(PC, IR, MAR, MDR, AX…, control-word signals, mnemonics and the Apps Script API).

---

## 16. Design decisions

| # | Decision |
|---|---|
| D-1 | **9-bit virtual space** (000h–1FFh): pages 0–7 code, 8–15 data. The PC stays 8-bit and `[addr]` operands point to `100h + addr`. |
| D-2 | **Translation** `VPN = addr >> 5`, `offset = addr & 31`, `physical = PFN × 32 + offset`. |
| D-3 | **I/O on page 15**, pinned to frame 7, not cached: keyboard `1F0h–1F7h`, LCD `1F8h–1FFh`. |
| D-4 | **Access order** CPU → MMU → L1 → L2 → RAM; the cache uses physical addresses. |
| D-5 | **Cache** L1I and L1D of 8 B, L2 of 32 B, write-through; an eviction invalidates that page's cache lines. |
| D-6 | **FIFO replacement** by default, **LRU** selectable; a victim with Dirty = 1 is saved to the Swap. |
| D-7 | **A page fault restarts the failed micro-operation**, without advancing the PC. |
| D-8 | **Tri-state:** at most one `En_*` per micro-step; checked in code before the step runs. |
| D-9 | **Single memory contract:** the CPU only uses `AccesoMemoria.leer/escribir`; nothing else touches the RAM. |

Also from Parcial 1: the spreadsheet is the source of truth (registers and RAM live in cells); instructions are 1 or 2 bytes;
`PC + 1` happens before decoding; the control unit state is kept in `PropertiesService`; the controls are checkboxes handled
by an installable `onEdit` trigger, and RUN stops before Apps Script's 6-minute limit.

---

## 17. Project management and contributions

- **Kanban board** on GitHub Projects: Backlog → To Do → In Progress → In Review → Done. Each card has *By · For · Reason · Details · Acceptance criteria*.
- **Gitflow:** one branch per task `feature/<name>/<module>`, **pull request** with `Closes #N` and a review from another member before merging.
- **Conventional commits** in Spanish: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`.
- **Joint integration** at fixed points of the plan (for the Final: Friday 12/4 and Sunday 12/6, when `main` is frozen): the team spreadsheet is updated with the `dist/` of the latest `main`.
- **Final repository:** the Parcial 2 repository was imported **with its full history**, so every member's commits are preserved.

| Member | Modules | Sections of this README |
|---|---|---|
| **Adrian Rada** | Repo and Kanban, memory contract, CX/DX and ISA, control word, tri-state buses, control unit, bus view, identity and controls, README | 1–7, 11–12, 14–17 |
| **Daniel Roca** | RAM in frames, Swap, frame table, MMU, page fault, FIFO/LRU, loader | 8 (and test cases in `docs/testing.md`) |
| **Diego Andrade** | Cache and I/O panels, cache engine, memory integration, hit/miss animation, keyboard, LCD, `IN`/`OUT`, catalog and editor | 9, 10, 13 |

Each member completes **their section in both languages** ([`README.md`](README.md) and this file).

## 18. Quantum computing

The quantum module prepares the **Bell state** |Φ⁺⟩ = (|00⟩ + |11⟩)/√2 with an **H** gate and a **CNOT**, measures it 1024 times on **AerSimulator** and gets 00 and 11 about 50 % each, and 01 and 10 at 0 %.

- [Theory: qubits, Bloch sphere, gates and Bell state](docs/cuantica.md#theory)
- [Hardware: transmons, trapped ions, T₁ and T₂, cryogenics and the hybrid CPU + QPU architecture](docs/cuantica.md#quantum-hardware)
- [Circuit source](cuantica/bell_state.py) · [How to run it](cuantica/README.md)

<p align="center">
  <img src="cuantica/circuito.png" alt="Bell state circuit" width="420">
  <img src="cuantica/histograma.png" alt="Histogram of 1024 measurements" width="420">
</p>

---

## 19. Videos

16 videos of 5 minutes at most, in 8 **theory + practice** pairs, with Spanish and English captions.

<!-- All 16 video links and ES/EN caption files are included. Verification of the official channel and playlists is tracked in docs/entrega.md (issue #42). -->

| Pair | Topic | Theory | Practice |
|---|---|---|---|
| 1 | Von Neumann, registers and instruction cycle | [Watch theory](https://youtu.be/fmbs5ZYRKE0) | [Watch practice](https://youtu.be/5iyBYC83sR0) |
| 2 | Buses, tri-state buffers and control word | [Watch theory](https://youtu.be/uMzNrTH4cAs) | [Watch practice](https://youtu.be/mTxYiFCHm2g) |
| 3 | L1I / L1D / L2 cache hierarchy | [Watch theory](https://youtu.be/1gSlGeEeCpo) | [Watch practice](https://youtu.be/UJ8YOMhJy3s) |
| 4 | Virtual memory and page faults | [Watch theory](https://youtu.be/wI_SuY3cmk8) | [Watch practice](https://youtu.be/OCP_KuqJXXw) |
| 5 | Memory-mapped I/O: keyboard and LCD | [Watch theory](https://youtu.be/whX2i6e634Y) | [Watch practice](https://youtu.be/Vo1PL_1NlZQ) |
| 6 | ISA and CRUD editor | [Watch theory](https://youtu.be/YDxlzXyss4w) | [Watch practice](https://youtu.be/onc4G956Z5o) |
| 7 | Kanban and Gitflow | [Watch theory](https://youtu.be/yVZWbNBoBc8) | [Watch practice](https://youtu.be/Ff-T-R6HSfo) |
| 8 | Quantum computing and Qiskit | [Watch theory](https://youtu.be/m3I_KXxxWBY) | [Watch practice](https://youtu.be/bf6NK4VNCW0) |

**Pair 1 — Captions:** [Theory ES](videos/subtitulos/par-1-teoria-von-neumann.es.srt) · [Theory EN](videos/subtitulos/par-1-teoria-von-neumann.en.srt) · [Practice ES](videos/subtitulos/par-1-practica-von-neumann.es.srt) · [Practice EN](videos/subtitulos/par-1-practica-von-neumann.en.srt).

**Pair 2 — Captions:** [Theory ES](videos/subtitulos/par-2-teoria-buses.es.srt) · [Theory EN](videos/subtitulos/par-2-teoria-buses.en.srt) · [Practice ES](videos/subtitulos/par-2-practica-buses.es.srt) · [Practice EN](videos/subtitulos/par-2-practica-buses.en.srt).

**Pair 3 — Captions:** [Theory ES](videos/subtitulos/par-3-teoria-cache.es.srt) · [Theory EN](videos/subtitulos/par-3-teoria-cache.en.srt) · [Practice ES](videos/subtitulos/par-3-practica-cache.es.srt) · [Practice EN](videos/subtitulos/par-3-practica-cache.en.srt).

**Pair 5 — Captions:** [Theory ES](videos/subtitulos/par-5-teoria-es.es.srt) · [Theory EN](videos/subtitulos/par-5-teoria-es.en.srt) · [Practice ES](videos/subtitulos/par-5-practica-es.es.srt) · [Practice EN](videos/subtitulos/par-5-practica-es.en.srt).

**Pair 4 — Captions:** [Theory ES](videos/subtitulos/par-4-teoria-es.es.srt) · [Theory EN](videos/subtitulos/par-4-teoria-es.en.srt) · [Practice ES](videos/subtitulos/par-4-practica-es.es.srt) · [Practice EN](videos/subtitulos/par-4-practica-es.en.srt).

**Pair 6 — Captions:** [Theory ES](videos/subtitulos/par-6-teoria-es.es.srt) · [Theory EN](videos/subtitulos/par-6-teoria-es.en.srt) · [Practice ES](videos/subtitulos/par-6-practica-es.es.srt) · [Practice EN](videos/subtitulos/par-6-practica-es.en.srt).

**Pair 7 — Captions:** [Theory ES](videos/subtitulos/par-7-teoria-kanban-gitflow.es.srt) · [Theory EN](videos/subtitulos/par-7-teoria-kanban-gitflow.en.srt) · [Practice ES](videos/subtitulos/par-7-practica-kanban-gitflow.es.srt) · [Practice EN](videos/subtitulos/par-7-practica-kanban-gitflow.en.srt).

**Pair 8 — Captions:** [Theory ES](videos/subtitulos/par-8-teoria-es.es.srt) · [Theory EN](videos/subtitulos/par-8-teoria-es.en.srt) · [Practice ES](videos/subtitulos/par-8-practica-es.es.srt) · [Practice EN](videos/subtitulos/par-8-practica-es.en.srt).

---

## 20. Troubleshooting

| Problem | Cause and fix |
|---|---|
| `REGEXMATCH` error or formulas not calculating | The spreadsheet uses a Spanish locale. *File → Settings → Locale:* **United States**, then reload. |
| "No existe el rango con nombre…" (named range missing) | The workbook is not built or a sheet was deleted. *Simulador CPU → Preparar libro*. |
| The Control Center does not open by itself | The trigger is created when the workbook is prepared. Open it with *Simulador CPU → ▶ Abrir Centro de Control* or run *Preparar libro* again. |
| It asks for permissions | Normal the first time: the script needs to edit the sheet and create its triggers. |
| "Pruebas: parte terminada" (tests: part finished) | Apps Script stops every run at 6 minutes. Choose *Pruebas → Ejecutar todas* again and it resumes where it stopped. |
| The CPU stops with "Opcode inválido" (unknown opcode) | The byte at that address is not an ISA instruction. The RAM cell, IR and status turn red: fix the program and use RESET. |
| "PAGE FAULT" appears | Not an error: the page was not in RAM. The MMU brings it from Swap and the micro-operation is retried (decision D-7). |
| Program 2 echo shows nothing | The keyboard queue is empty: type a letter in the Control Center (**⌨ ENVIAR**) before running. The LCD shows ASCII codes 32–126. |
| I fixed code in Apps Script and lost it | The code lives in the repository's `src/`; Apps Script is only for testing. Fix it in `src/`, run `node herramientas/construir.js` and paste again. |

---

## 21. Glossary

| Term | Meaning |
|---|---|
| **Von Neumann** | Architecture where code and data share a single memory and a single path to the CPU. |
| **Micro-operation** | Elementary step of an instruction (for example, `MAR ← PC`); it takes one clock cycle. |
| **Control word** | 30-bit vector the control unit emits on every micro-operation: it says which signals are active. |
| **Tri-state buffer** | Gate whose output is 0, 1 or **high impedance (High-Z)**, which disconnects the component from the bus. |
| **High-Z** | High-impedance state: the component does not drive the bus. |
| **Bus** | Set of shared lines: data (internal and external), address and control. |
| **MAR / MDR** | Memory address and data registers: the CPU's only door to memory. |
| **Opcode** | First byte of an instruction: it identifies the operation. |
| **L1I / L1D / L2 cache** | Small, fast memories between the CPU and RAM, for instructions (L1I), data (L1D) and both (L2). |
| **Hit / Miss / Hit rate** | Data found or not in the cache, and the percentage of hits. |
| **Page / frame** | 32 B block of virtual memory / of physical RAM. |
| **MMU** | Unit that translates virtual addresses to physical ones using the frame table. |
| **Page fault** | Access to a page that is not in RAM; it is brought from Swap. |
| **Dirty bit** | Marks a modified page that must be saved to Swap before being replaced. |
| **FIFO / LRU** | Replacement policies: the oldest page / the least recently used one. |
| **Memory-mapped I/O** | Peripherals are used by reading and writing reserved memory addresses. |
| **Qubit** | Unit of quantum information: superposition α\|0⟩ + β\|1⟩. |
| **Bell state** | Entangled state of two qubits; when measured they always agree. |
| **Gitflow / Kanban** | Way of working with one branch per task and pull requests / a board of cards by status. |

## Hands-on guide to the cache, keyboard, LCD and editor

L1I and L1D each hold one 8-byte line. L2 shares 32 bytes between instructions and data. The tag identifies the starting physical address of a line. With an empty cache, fetching an instruction at `00h` causes a miss in L1I and L2. Fetching `01h` next hits in L1I. Writes use write-through to update RAM and any cached copies.

The keyboard occupies `1F0h–1F7h` and the LCD occupies `1F8h–1FFh`. In **Demo E/S**, `IN AX, [KBD]` reads the first character in the queue and `OUT [LCD], AX` displays it on the LCD.

To create a program, open **Centro de Control → Editor → Nuevo**, enter the code and click **Guardar → Ensamblar y ejecutar**. When the editor closes, click **Ejecutar**.

[Read the English manual with screenshots and examples](docs/cache-io.md#hands-on-guide-in-english)