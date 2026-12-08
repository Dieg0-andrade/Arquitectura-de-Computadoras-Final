# Virtual memory — module and verification (English)

**Project:** 8-bit CPU Simulator, Los Tigris — Computer Architecture.  
**Task:** Implementation 26, Issue #27; expanded documentation Issue #28.  
**Implementation:** Google Sheets and Apps Script.

## 1. Memory organization

The virtual address space has **512 bytes** (`000h–1FFh`, 9-bit addresses), split into **16 pages of 32 bytes**. Physical RAM contains **256 bytes**, arranged as **8 frames of 32 bytes** each. Frames 0–6 are replaceable; **frame 7** is reserved for virtual page **15** (memory-mapped I/O).

| Virtual segment | Addresses | VPN | Purpose |
|---|---|---|---|
| Code | `000h–0FFh` | 0–7 | Instructions; the PC remains 8 bits wide |
| Data | `100h–1DFh` | 8–14 | Variables and program data |
| I/O | `1E0h–1FFh` | 15 | Devices; VPN 15 is pinned to PFN 7 |

The keyboard uses `1F0h–1F7h`, and the LCD uses `1F8h–1FFh`. The **Swap** sheet simulates secondary storage using 16 pages of 32 bytes. Program loading uses pages 0–14; page 15 is reserved for I/O.

## 2. Address translation

The **MMU** computes:

```text
VPN            = virtualAddress >> 5
Offset         = virtualAddress & 31
PhysicalAddress = PFN * 32 + Offset
```

The **TablaMarcos** sheet displays `VPN`, `P` (present), `PFN` (physical frame number), `Dirty` (modified), and `Ref` (referenced). A page with `P = 0` has no assigned physical frame. For example, if VPN 8 resides in PFN 1, virtual address `103h` translates to physical address `023h`.

When virtual memory is disabled, the simulator keeps its first-midterm flat-RAM mode: code at `00h–7Fh` and data at `80h–FFh`.

## 3. Program loading and page faults

The virtual assembler generates a 512-byte image, placing code at `000h` and data at `100h`. Data symbols retain their full virtual addresses; `LOAD`/`STORE` instructions use 8-bit offsets relative to `100h`. The loader writes program pages to **Swap** and preloads up to seven pages into replaceable RAM frames without incrementing the page-fault counter.

If a CPU operation accesses a nonresident page, `AccesoMemoria` raises a `PAGE_FAULT`. The handler reads 32 bytes from Swap, finds a free frame or chooses a victim, and updates the page table. **UnidadControl** retries the failed micro-operation without incorrectly advancing the PC. The missing page is highlighted in red and the target RAM frame in yellow.

## 4. FIFO and LRU replacement

The replacement policy is selected in **TablaMarcos!H20**:

- **FIFO (First-In, First-Out):** evicts the resident page that was loaded first, even if it was accessed recently.
- **LRU (Least Recently Used):** evicts the resident page that has not been accessed for the longest time; reads and writes update access history.

VPN 15 can never be evicted. When a frame is reused, its cache lines are invalidated to prevent stale data from being read.

## 5. Dirty-page write-back

Reads set `Ref = 1`; writes also set `Dirty = 1`. If a dirty page becomes a victim, **ManejadorFallos** copies its current 32-byte RAM contents to Swap before loading the replacement page. A clean page does not require this write-back. If the page is requested again, it can be loaded from Swap with the modified bytes preserved.

The data cache uses *write-through* to RAM, whereas page-level **Dirty Write-Back** refers to the **RAM → Swap** copy at eviction time. These are distinct persistence layers.

## 6. Counters and visual feedback

The **TablaMarcos** sheet provides the FIFO/LRU selector, page-fault and eviction counters, and the most recently assigned frame. Columns G–H show the most recent page-fault details, and the **Log** sheet records the event. Running `prepararLibro()` rebuilds the simulator, so it should only be used on a test copy when existing data must be preserved.

## 7. Responsible source files

| File | Responsibility |
|---|---|
| `src/MMU.gs` | Virtual-to-physical address translation |
| `src/TablaMarcos.gs` | Visual page table and P/PFN/Dirty/Ref bits |
| `src/Swap.gs` | Reading and writing 32-byte pages |
| `src/ManejadorFallos.gs` | Page faults, FIFO/LRU, eviction, dirty write-back |
| `src/AccesoMemoria.gs` | MMU → cache → RAM integration |
| `src/Ensamblador.gs` | Virtual program image, Swap loading, RAM preloading |
| `src/pruebas/PruebasMemoriaVirtualFinal.gs` | Final tests for task 26 |

## 8. Reproducible tests

Run these commands from the repository root:

```powershell
node herramientas/construir.js
node herramientas/probar-local.js
```

In a **personal copy** of Google Sheets, paste `dist/SimuladorCompleto.gs`, refresh the spreadsheet, and run **Simulador CPU → Preparar libro**. Then use the Apps Script function selector to execute **`probarMemoriaVirtualFinal`**.

The suite checks scattered accesses, FIFO, LRU, dirty write-back, no write-back for clean pages, and protection of VPN 15. The Node-based emulator does not check actual spreadsheet rendering or colors; therefore the real Apps Script results must be checked separately. Record actual execution results in [`testing.md`](testing.md).

**Español:** [`memoria-virtual.md`](memoria-virtual.md).
---

## 9. Complete memory maps (Issue #28)

![Schematic showing 16 virtual pages and 8 physical RAM frames](imagenes/virtual-memory-map-en.svg)

> This is a map of **address ranges and capacities**, not a fixed runtime mapping. VPN 0–14 can move between physical frames; only VPN 15 is permanently pinned to PFN 7.

### All 16 virtual pages

Each page holds 32 bytes (20h). A virtual address is **9 bits: a 4-bit VPN plus a 5-bit offset**.

| VPN | Virtual range | Segment | VPN | Virtual range | Segment |
|---:|---|---|---:|---|---|
| 0 | 000h–01Fh | Code | 8 | 100h–11Fh | Data |
| 1 | 020h–03Fh | Code | 9 | 120h–13Fh | Data |
| 2 | 040h–05Fh | Code | 10 | 140h–15Fh | Data |
| 3 | 060h–07Fh | Code | 11 | 160h–17Fh | Data |
| 4 | 080h–09Fh | Code | 12 | 180h–19Fh | Data |
| 5 | 0A0h–0BFh | Code | 13 | 1A0h–1BFh | Data |
| 6 | 0C0h–0DFh | Code | 14 | 1C0h–1DFh | Data |
| 7 | 0E0h–0FFh | Code | 15 | 1E0h–1FFh | Pinned I/O |

### All 8 physical frames

A physical address is **8 bits: a 3-bit PFN plus a 5-bit offset**.

| PFN | Physical range | Purpose |
|---:|---|---|
| 0 | 00h–1Fh | Replaceable |
| 1 | 20h–3Fh | Replaceable |
| 2 | 40h–5Fh | Replaceable |
| 3 | 60h–7Fh | Replaceable |
| 4 | 80h–9Fh | Replaceable |
| 5 | A0h–BFh | Replaceable |
| 6 | C0h–DFh | Replaceable |
| 7 | E0h–FFh | **Reserved: VPN 15, I/O** |

Seven replaceable frames hold **224 B** of program code/data. The remaining **32 B** belong to memory-mapped I/O.

## 10. Page table, bit-by-bit, and calculated translations

| `TablaMarcos` field | Values | Behavior |
|---|---|---|
| `VPN` | 0–15 (4 bits) | Virtual page index; it is not modified by execution. |
| `Present (P)` | 1 = in RAM; 0 = absent | A `P=0` reference causes a page fault; the PFN is blank. |
| `PFN` | 0–7 (3 bits), or blank | Physical resident frame; PFN 7 is reserved for VPN 15. |
| `Dirty` | 1 = written; 0 = no pending writes | A dirty victim is written back to Swap before eviction. |
| `Ref` | 1 = referenced; 0 = not accessed after loading | Reads and writes set it; LRU uses **access timestamps**, not just this one-bit flag. |

**Worked example A — `103h → 023h` (hypothetical mapping):**

1. `103h` = decimal 259 = 9-bit binary `1 0000 0011`.
2. `VPN = 259 >> 5 = 8`; `offset = 259 & 31 = 3` (`03h`).
3. Assume the page table contains **VPN 8 → P=1, PFN=1**.
4. `physical address = 1 × 32 + 3 = decimal 35 = 023h` (bits: `001 00011`).
5. If `P=0`, there is no current physical address until the page-fault handler loads the page.

**Worked example B — actual Google Sheets observation, December 8, 2026:**

In virtual mode, the data operand `[20h]` in `STORE [20h], AX` becomes virtual address **`120h` = VPN 9, offset `00h`**. VPN 9 was missing, so a page fault loaded **VPN 9 into PFN 1**. The physical address became **`020h`** (`1 × 32 + 0`). The final VPN 9 entry showed **`P=1, PFN=1, Dirty=1, Ref=1`**, with **1 page fault**, **0 evictions**, and the I/O page still pinned at VPN 15 → PFN 7.

## 11. FIFO versus LRU: eviction and dirty-page write-back

Assume the **seven replaceable frames are full**: VPN 0–6 loaded into PFN 0–6 in that order. VPN 0 is accessed once more, and then missing VPN 8 is requested.

| Policy | What determines priority | Victim when loading VPN 8 | Why |
|---|---|---|---|
| **FIFO** | Earliest **load** | **VPN 0**, PFN 0 | It was loaded first; recent use does not refresh FIFO order. |
| **LRU** | Oldest **last access** | **VPN 1**, PFN 1 | VPN 0 was just accessed; VPN 1 is now least recently used. |

**Verified dirty write-back (test VM-04):**

1. The test fills VPN 0's Swap page with `11h`, loads VPN 0–6, and writes `ABh` to virtual address `003h`, setting VPN 0 **Dirty=1**.
2. Requesting VPN 8 with FIFO and no free frames evicts VPN 0. The handler writes its **32 RAM bytes to VPN 0 in Swap**, including `003h = ABh`.
3. VPN 0 becomes nonresident (`P=0`), its cache lines are invalidated, and VPN 8 takes PFN 0. Page-fault and eviction counters increase.
4. Accessing `003h` again causes another fault; VPN 0 reloads from Swap and **`ABh`** is recovered.

**Clean-page control test VM-05:** `Dirty=0` means the eviction does **not** overwrite the previous Swap contents. Cache *write-through* into RAM and page-level *write-back* from RAM to Swap are separate operations.

## 12. Reproduce and record a real page fault in Google Sheets

**Safety:** use **File → Make a copy** first. Do not hand-edit `P/PFN/Dirty/Ref`, and do not rerun `Preparar libro` once the experiment starts.

1. Open the **Código** sheet. Clear **E4:E103 only** and enter one assembly line per cell, starting at E4:

   ```asm
   .code
   MOV AX, 05h
   STORE [20h], AX
   LOAD BX, [20h]
   HLT
   ```

2. Choose **Simulador CPU → Avanzado → Ensamblar en memoria virtual**. Confirm the message **“Programa cargado en memoria virtual y Swap”**. VPN 0 may be preloaded into PFN 0, and page faults initially stay at 0.
3. Choose **Simulador CPU → Avanzado → Ejecutar hasta HLT**. The write to virtual address `120h` causes a VPN 9 page fault, then the CPU executes the subsequent read.
4. In **TablaMarcos**, inspect the **VPN 9** row: `P=1, PFN=1, Dirty=1, Ref=1`. The **G16:H18** panel should read `PAGE FAULT / VPN 9`, `Marco asignado / PFN 1`, and `Víctima / Ninguna`. The **H23:H25** counters show `1 / 0 / PFN 1`.
5. Check the **Log** sheet's G–J columns, row 17, for the latest `PAGE FAULT` event. If your values differ, preserve your screenshot and verify that you ran **until HLT** after virtual assembly.
6. For an automated check of replacement algorithms, choose **Simulador CPU → Pruebas → Memoria virtual final**. The report should show **6/6 passed** (VM-01 through VM-06). The suite restores its original state after finishing, so temporary evictions may not remain visible.

**Real Google Sheets visual evidence — December 8, 2026:** these are **cropped, high-contrast PNGs produced from the screenshots captured during the exercise**. They are not synthetic simulator results.

**Initial state — VPN 0 and 15 resident, FIFO, zero faults and evictions**

![Initial TablaMarcos state](imagenes/estado-inicial.png)

**Observed page fault — VPN 9 → PFN 1, Dirty=1, Ref=1, one fault and no eviction**

![Recorded page fault after executing STORE](imagenes/page-fault-vpn9.png)

**Final automated verification — 6 of 6 cases passed**

![Memory virtual regression test report: six tests passed](imagenes/pruebas-6-de-6.png)

All **three PNG files are committed** under `docs/imagenes/`. The SVG diagram in section 9 is a separate **explanatory map**, not a screenshot. FIFO/LRU eviction and dirty write-back are validated by the 6/6 test suite and its code; the single observed visual page fault above did **not** require an eviction.

## 13. Traceability

- Implementation: [`MMU.gs`](../src/MMU.gs), [`TablaMarcos.gs`](../src/TablaMarcos.gs), [`ManejadorFallos.gs`](../src/ManejadorFallos.gs), [`Ensamblador.gs`](../src/Ensamblador.gs).
- Apps Script regression suite: [`PruebasMemoriaVirtualFinal.gs`](../src/pruebas/PruebasMemoriaVirtualFinal.gs).
- Bilingual test results: [`testing.md`](testing.md).
- Spanish equivalent: [`memoria-virtual.md`](memoria-virtual.md).
