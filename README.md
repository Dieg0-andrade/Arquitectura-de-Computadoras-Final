# Simulador de CPU · Arquitectura von Neumann de 8 bits

<p align="center">
  <img src="assets/logo-los-tigris.jpg" alt="Logo del equipo Los Tigris" width="280"><br>
  <b>Equipo: Los Tigris</b>
</p>

<p align="center">🇪🇸 Español · 🇬🇧 <a href="README_EN.md">English</a></p>

Simulador interactivo de una CPU von Neumann de 8 bits construido en **Google Sheets + Google Apps Script**:
ciclo de instrucción completo con **micro-palabra de control**, **buses con buffers tri-estado**,
**memoria virtual** con Page Fault, **caché L1I / L1D / L2**, **teclado y LCD** mapeados en memoria,
**editor de programas** (crear, editar, borrar y ejecutar) y un módulo de **computación cuántica** con Qiskit.
Es el **Examen Final** de la materia y un regalo abierto a la comunidad: cualquiera puede copiar la hoja y usarla.

- **Materia:** Arquitectura de Computadoras (SIS-131) · Universidad Católica Boliviana "San Pablo", Santa Cruz
- **Docente:** Ing. Paulo César Loayza Carrasco
- **Equipo:** Los Tigris
- **Estudiantes:**
- Adrian Rada
- Diego Andrade
- Daniel Roca

> 🔗 **Simulador:** [Hacer una copia de la hoja de cálculo](https://docs.google.com/spreadsheets/d/13oXSHVaRQuWlUSj4PYN13QRjcHq-YjIuygGE0FeFRxw/copy) — el enlace termina en `/copy`: quien lo abre obtiene su propia copia con el script incluido.
>
> 🌐 **Portal web (ES / EN):** [https://dieg0-andrade.github.io/Arquitectura-de-Computadoras-Final/](https://dieg0-andrade.github.io/Arquitectura-de-Computadoras-Final/)
>
> 📦 **Repositorio:** [https://github.com/Dieg0-andrade/Arquitectura-de-Computadoras-Final](https://github.com/Dieg0-andrade/Arquitectura-de-Computadoras-Final)
>
> 📋 **Tablero Kanban:** [GitHub Projects](https://github.com/Dieg0-andrade/Arquitectura-de-Computadoras-Final/projects)
>
> ▶️ **Videos:** [16 cápsulas con subtítulos en español e inglés](#19-videos)
>
> 🎞️ **Presentación actual de defensa:** [Abrir diapositivas en Canva](https://canva.link/wte82i1lr0gi9jn)
---

## Contenido

0. [Inicio rápido](#0-inicio-rápido)
1. [Descripción](#1-descripción)
2. [Arquitectura](#2-arquitectura)
3. [Mapa de memoria](#3-mapa-de-memoria)
4. [Registros y banderas](#4-registros-y-banderas)
5. [Ciclo de instrucción](#5-ciclo-de-instrucción)
6. [Buses, buffers tri-estado y micro-palabra](#6-buses-buffers-tri-estado-y-micro-palabra)
7. [Conjunto de instrucciones (ISA)](#7-conjunto-de-instrucciones-isa)
8. [Memoria virtual](#8-memoria-virtual)
9. [Caché L1I / L1D / L2](#9-caché-l1i--l1d--l2)
10. [Periféricos de E/S](#10-periféricos-de-es)
11. [Ensamblador y compilador](#11-ensamblador-y-compilador)
12. [Manual de usuario](#12-manual-de-usuario)
13. [Programas](#13-programas)
14. [Pruebas](#14-pruebas)
15. [Estructura del código](#15-estructura-del-código)
16. [Decisiones de diseño](#16-decisiones-de-diseño)
17. [Gestión del proyecto y contribuciones](#17-gestión-del-proyecto-y-contribuciones)
18. [Computación cuántica](#18-computación-cuántica)
19. [Videos](#19-videos)
20. [Problemas frecuentes](#20-problemas-frecuentes)
21. [Glosario](#21-glosario)

---

## 0. Inicio rápido

1. Abre el enlace **Simulador** de arriba y toca **Hacer una copia**. La copia ya trae todo el código.
2. En tu copia: *Archivo → Configuración → Configuración regional:* **Estados Unidos** (ver [problemas frecuentes](#20-problemas-frecuentes)).
3. Menú **Simulador CPU → Preparar libro** y acepta los permisos (solo la primera vez).
4. Recarga la página: el **Centro de Control** se abre solo a la derecha. Si no aparece: *Simulador CPU → ▶ Abrir Centro de Control*.
5. En el Centro de Control elige **Bucle aritmetico AX-DX → ⤓ CARGAR → ▶ EJECUTAR**. Mira la hoja **CPU** (registros y tablero del sistema) y la hoja **Buses**; cuando termine, toca **✓ VERIFICAR**.


---

## 1. Descripción

El simulador ejecuta programas escritos en un **lenguaje de alto nivel** (que se compila) o directamente en
**ensamblador**. Cada instrucción se descompone en **micro-operaciones** que se ejecutan una por una en las
cuatro fases del ciclo: **búsqueda → decodificación → ejecución → almacenamiento**. En cada micro-paso la
Unidad de Control emite una **micro-palabra** de 30 bits que decide qué buffers tri-estado conducen al bus.

```
alto nivel ──compilador──▶ ensamblador ──ensamblador──▶ código máquina en memoria virtual ──▶ ciclo de instrucción
                                                                     │
                                       CPU ──▶ MMU ──▶ L1I / L1D ──▶ L2 ──▶ RAM (8 marcos) ◀──▶ Swap (16 páginas)
```

| Requisito | Dónde está |
|---|---|
| Registros AX, BX, **CX, DX**, PC, IR, MAR, MDR, banderas ZF, CF, SF | Hoja **CPU** · `Registros.gs` |
| Buses de control, direcciones y datos; interno y externo | Hoja **Buses** · `Bus.gs` ([sección 6](#6-buses-buffers-tri-estado-y-micro-palabra)) |
| Buffers tri-estado (CONDUCE / HIGH-Z) y micro-palabra por paso | `MicroPalabra.gs`, `VistaBuses.gs`, hoja **Log** (columnas F y G) |
| Memoria virtual de 512 B, RAM de 256 B (8 marcos × 32 B), Page Fault y swap | Hojas **TablaMarcos**, **Swap**, **RAM** ([sección 8](#8-memoria-virtual)) |
| Caché L1I 8 B, L1D 8 B, L2 32 B con Hit/Miss y contadores | Hoja **Cache_IO** ([sección 9](#9-caché-l1i--l1d--l2)) |
| Teclado (cola de 8 B) y LCD 8x1 mapeados en memoria, `IN` / `OUT` | Hoja **Cache_IO** ([sección 10](#10-periféricos-de-es)) |
| Ciclo Fetch → Decode → Execute → Store, paso a paso y continuo | `UnidadControl.gs`, `MicroOperaciones.gs` |
| STEP / INSTRUCCIÓN / RUN / PAUSE / RESET y velocidad | **Centro de Control** (`Panel.html`, `CentroControl.gs`); también las casillas de la hoja CPU |
| Todo el sistema en una sola vista | **Tablero del sistema** en la hoja CPU (`VistaTablero.gs`) |
| Alertas de opcode inválido y de acceso fuera de rango | `AlertasCpu.gs` (IR, estado y celda de RAM en rojo) · `MMU.gs` |
| Editor de programas: crear, editar, borrar y ejecutar | Ventana del editor (`EditorDialogo.html`, `Editor.gs`) · [sección 13](#13-programas) |
| Computación cuántica: estado de Bell con Qiskit | Carpeta `cuantica/` · [sección 18](#18-computación-cuántica) |
| Resaltado visual, log y leyenda de colores | `Resaltado.gs`, hoja **Log**, hojas **Inicio** y **CPU** |
| Nombre y logo del equipo | Hoja **Inicio** y este README |

---

## 2. Arquitectura

```mermaid
flowchart LR
  subgraph CPU["CPU · 8 bits"]
    direction TB
    UC["Unidad de Control<br/>PC · IR · micro-palabra"]
    BI[["Bus de datos INTERNO"]]
    REGS["AX · BX · CX · DX"]
    ALU["ALU<br/>REN1 · REN2 · ZF CF SF"]
    MAR["MAR"]
    MDR["MDR<br/>(puente)"]
    UC --- BI
    REGS <-->|En_* / Ld_*| BI
    ALU <-->|En_ALU / Ld_REN*| BI
    BI -->|Ld_MAR| MAR
    MDR <--> BI
  end
  MAR -->|Bus de DIRECCIONES| MMU["MMU<br/>tabla de marcos"]
  MMU --> L1I["L1I · 8 B"]
  MMU --> L1D["L1D · 8 B"]
  L1I --> L2["L2 · 32 B"]
  L1D --> L2
  L2 --> RAM[("RAM física<br/>8 marcos × 32 B")]
  RAM <-->|Page Fault| SWAP[("Swap<br/>16 páginas × 32 B")]
  MDR <-->|Bus de datos EXTERNO| RAM
  KBD["Teclado<br/>cola 8 B"] -->|En_KBD| MDR
  MDR -->|Ld_LCD| LCD["LCD 8x1"]
  UC -->|Bus de CONTROL<br/>Read · Write · IO · Clock| RAM
```

**Sigue siendo una arquitectura von Neumann:** código y datos comparten una sola memoria (virtual) y un solo
camino MAR/MDR. No se puede traer una instrucción y un dato a la vez: es el **cuello de botella de von Neumann**.
La caché separa L1I y L1D para aliviarlo, pero detrás de ellas hay una sola L2 y una sola RAM.

| Componente | Módulo | Responsable |
|---|---|---|
| Unidad de Control y micro-operaciones | `UnidadControl.gs`, `MicroOperaciones.gs` | Adrian |
| Micro-palabra y buses tri-estado | `MicroPalabra.gs`, `Bus.gs`, `VistaBuses.gs` | Adrian |
| Registros e ISA (CX, DX) | `Registros.gs`, `ISA.gs` | Adrian |
| Contrato único de memoria | `AccesoMemoria.gs` | Adrian (contrato) · Daniel (MMU) · Diego (caché) |
| MMU, tabla de marcos, Page Fault, reemplazo y swap | `MMU.gs`, `TablaMarcos.gs`, `ManejadorFallos.gs`, `Swap.gs` | Daniel |
| RAM en marcos | `VistaRam.gs`, `Memoria.gs` | Daniel |
| Caché L1I / L1D / L2 | `Cache.gs`, `VistaCache.gs`, `VistaCacheActividad.gs` | Diego |
| Teclado, LCD, `IN` / `OUT` | `Perifericos.gs` | Diego |
| ALU, ensamblador, compilador (Parcial 1) | `ALU.gs`, `Ensamblador*.gs`, `Compilador.gs` | Base del Parcial 1 |

---

## 3. Mapa de memoria

**Espacio virtual de 9 bits (000h–1FFh = 512 B, 16 páginas de 32 B)** y **RAM física de 256 B (8 marcos de 32 B)**.

| Dirección virtual | Páginas | Segmento | Notas |
|---|---|---|---|
| `000h – 0FFh` | 0 – 7 | Código | `PC` de 8 bits = dirección virtual de código |
| `100h – 1DFh` | 8 – 14 | Datos | Un operando `[dir]` de 8 bits apunta a `100h + dir` |
| `1E0h – 1EFh` | 15 | E/S (libre) | Página fija en el marco 7, sin caché |
| `1F0h – 1F7h` | 15 | E/S | Cola del **teclado** (8 B) |
| `1F8h – 1FFh` | 15 | E/S | Buffer del **LCD** (8 B) |

- **Traducción:** `VPN = dir >> 5`, `desplazamiento = dir & 31`, `dirFísica = PFN × 32 + desplazamiento`.
- La **página 15** (E/S) queda **fija en el marco 7**, nunca se desaloja y **no pasa por la caché**.
- Con la memoria virtual desactivada, la dirección física es la virtual (modo del Parcial 1: código `00h–7Fh`, datos `80h–FFh`).
- El **inspector** de la hoja RAM muestra cualquier dirección en hex, binario, decimal, segmento y mnemónico.

---

## 4. Registros y banderas

| Registro | Nombre en clase | Función |
|---|---|---|
| PC | C.P. | Dirección de la siguiente instrucción |
| IR | R.I. | Opcode de la instrucción en curso |
| MAR | RDM | Dirección que sale por el bus de direcciones |
| MDR | RIM | Dato que entra o sale por el bus de datos externo (puente entre los dos buses de datos) |
| AX | Acumulador | Propósito general / resultados |
| BX | — | Propósito general |
| **CX** | Contador | Propósito general · contador de bucles (`DEC CX` + `JNZ`) |
| **DX** | Datos | Propósito general · datos y E/S |
| REN1, REN2 | Entradas de la ALU | Operandos A y B |
| RESULTADO | Salida de la ALU | Resultado que vuelve al bus con `En_ALU` |

| Bandera | Se activa cuando… |
|---|---|
| **ZF** (cero) | el resultado de 8 bits es `00h` |
| **CF** (acarreo) | una suma pasa de `FFh`, o una resta necesita préstamo (a < b) |
| **SF** (signo) | el bit 7 del resultado es 1 (negativo en complemento a 2) |

---

## 5. Ciclo de instrucción

```mermaid
flowchart LR
    B["BÚSQUEDA<br/>MAR ← PC<br/>MDR ← RAM[MAR]<br/>IR ← MDR<br/>PC ← PC + 1"]
    D["DECODIFICACIÓN<br/>Decodificar IR<br/>si hay operando:<br/>MAR ← PC · MDR ← RAM[MAR] · PC ← PC + 1"]
    E["EJECUCIÓN<br/>ALU · cálculo de dirección · salto · E/S"]
    A["ALMACENAMIENTO<br/>registro ← resultado<br/>o RAM[MAR] ← MDR"]
    PF{{"Page Fault<br/>cargar página desde Swap<br/>y repetir la micro-operación"}}
    B --> D --> E --> A --> B
    E -. HLT .-> H(("DETENIDO"))
    B -. P = 0 .-> PF
    E -. P = 0 .-> PF
    PF -. reintento .-> B
```

Cada micro-operación es un paso del reloj y tiene su **micro-palabra** ([sección 6](#6-buses-buffers-tri-estado-y-micro-palabra)).
Si la página no está en RAM, el manejador de fallos la trae desde el Swap y **repite la micro-operación que falló sin avanzar el PC**.

| Instrucción | Ejecución | Almacenamiento |
|---|---|---|
| `MOV r, inm` | — | `r ← MDR` |
| `MOV r1, r2` | — | `r1 ← r2` |
| `LOAD r, [dir]` | `MAR ← MDR` · `MDR ← RAM[MAR]` | `r ← MDR` |
| `STORE [dir], r` | `MAR ← MDR` · `MDR ← r` | `RAM[MAR] ← MDR` |
| `ADD r, x` | `REN1 ← r` · `REN2 ← x` · ALU | `r ← RESULTADO` |
| `CMP r, x` | `REN1 ← r` · `REN2 ← x` · ALU | (no guarda, solo banderas) |
| `IN r, [KBD]` | `MAR ← MDR` · `MDR ← KBD` | `r ← MDR` |
| `OUT [LCD], r` | `MAR ← MDR` · `MDR ← r` | `LCD ← MDR` |
| `JMP dir` | `PC ← MDR` | — |
| `JZ` / `JNZ dir` | `PC ← MDR` solo si ZF = 1 / 0 | — |
| `HLT` | detiene el reloj | — |

---

## 6. Buses, buffers tri-estado y micro-palabra

Detalle completo: [`docs/buses.md`](docs/buses.md) y [`docs/microword.md`](docs/microword.md).

### Buses

| Bus | Conecta | Quién lo maneja |
|---|---|---|
| **Datos interno** | PC, IR, MAR, MDR, AX, BX, CX, DX, REN1, REN2, ALU | el componente con `En_*` = 1 |
| **Datos externo** | MDR, RAM, teclado, LCD | RAM (`En_RAM`), teclado (`En_KBD`) o MDR (`En_MDR` + `Mem_W`) |
| **Direcciones** | MAR → MMU → caché / RAM o E/S | MAR, cuando hay `Mem_R` o `Mem_W` |
| **Control** | Unidad de Control → memoria y E/S | líneas `Read`, `Write`, `IO`, `Clock` |

El **MDR es el puente**: es el único registro conectado a los dos buses de datos. La RAM, el teclado y el LCD hablan con el CPU solo a través del MDR.

### Reglas tri-estado

- `En_X = 1` → el buffer de X **CONDUCE** (verde en la hoja Buses). `En_X = 0` → **HIGH-Z** (gris).
- `Ld_X = 1` → X **carga** el dato del bus (ámbar). Puede haber varios receptores a la vez.
- **Como máximo un `En_*` por micro-paso** (decisión D-8). Dos emisores = error y el CPU se detiene con `ERROR` **sin ejecutar el paso**.
- Emisor y receptores deben estar en el **mismo bus de datos**; entre bus interno y externo se pasa por el MDR.
- `Mem_R` y `Mem_W` nunca juntas; un registro no emite y carga en el mismo paso.

### Micro-palabra (30 bits)

26 señales de 1 bit + el campo `ALU_op` de 4 bits, en este orden (bit 29 a la izquierda):

| Bits | Señales |
|---|---|
| 29–27 | `En_PC` · `Ld_PC` · `Inc_PC` |
| 26–21 | `Ld_MAR` · `Mem_R` · `Mem_W` · `Ld_MDR` · `En_MDR` · `En_RAM` |
| 20–19 | `Ld_IR` · `En_IR` |
| 18–15 | `En_ALU` · `Ld_REN1` · `Ld_REN2` · `Ld_FLAGS` |
| 14–7 | `Ld_AX` · `En_AX` · `Ld_BX` · `En_BX` · `Ld_CX` · `En_CX` · `Ld_DX` · `En_DX` |
| 6–4 | `En_KBD` · `Ld_LCD` · `IO` |
| 3–0 | `ALU_op`: `0000` ninguna · `0001` ADD · `0010` SUB · `0011` INC · `0100` DEC · `0101` CMP · `0110` AND · `0111` OR · `1000` XOR · `1001` NOT |

**Ejemplo: fase de búsqueda**

| Micro-operación | Señales en 1 | Bus activo | Conducen |
|---|---|---|---|
| `MAR ← PC` | `En_PC` `Ld_MAR` | interno: PC → MAR | PC |
| `MDR ← RAM[MAR]` | `Mem_R` `En_RAM` `Ld_MDR` | externo: RAM → MDR | RAM, MAR (direcciones) |
| `IR ← MDR` | `En_MDR` `Ld_IR` | interno: MDR → IR | MDR |
| `PC ← PC + 1` | `Inc_PC` | ninguno (todo en HIGH-Z) | — |

`MAR ← PC` en bits: `1001 0000 0000 0000 0000 0000 0000 00`. La hoja **Log** muestra la micro-palabra y sus bits
en cada paso, y la hoja **Buses** la dibuja con los buffers en verde o gris.

### Micro-palabra bit a bit

Regla para leerla: **`En_` = pone su valor en el bus (su buffer CONDUCE)** y **`Ld_` = carga lo que hay en el bus**.
Como máximo un `En_` vale 1 en cada paso.

| Bit | Señal | Qué hace | Cuándo vale 1 |
|---:|---|---|---|
| 29 | `En_PC` | El PC conduce al bus interno | `MAR ← PC` (búsqueda y operando) |
| 28 | `Ld_PC` | El PC carga el valor del bus | Salto tomado: `PC ← MDR` |
| 27 | `Inc_PC` | PC + 1 con su propio incrementador (no usa el bus) | Después de leer cada byte del programa |
| 26 | `Ld_MAR` | El MAR carga; su salida maneja el bus de direcciones | `MAR ← PC`, `MAR ← MDR` |
| 25 | `Mem_R` | Línea **Read** del bus de control | Lectura de RAM o del teclado |
| 24 | `Mem_W` | Línea **Write** del bus de control | `STORE`, `OUT` |
| 23 | `Ld_MDR` | El MDR carga (del bus interno o del externo) | `MDR ← RAM`, `MDR ← r`, `MDR ← KBD` |
| 22 | `En_MDR` | El MDR conduce (al interno, o al externo con `Mem_W`) | `IR ← MDR`, `r ← MDR`, `RAM ← MDR`, `LCD ← MDR` |
| 21 | `En_RAM` | La memoria pone `RAM[MAR]` en el bus externo | Toda lectura de memoria |
| 20 | `Ld_IR` | El IR carga el opcode | `IR ← MDR` |
| 19 | `En_IR` | El IR conduce al bus interno | Reservada: ninguna instrucción la usa hoy |
| 18 | `En_ALU` | El resultado de la ALU conduce al bus interno | `r ← RESULTADO` |
| 17 | `Ld_REN1` | Carga la entrada A de la ALU | `REN1 ← r` |
| 16 | `Ld_REN2` | Carga la entrada B de la ALU | `REN2 ← x` |
| 15 | `Ld_FLAGS` | ZF, CF y SF toman el resultado de la ALU | El paso de la ALU |
| 14 | `Ld_AX` | AX carga del bus | `AX ← …` |
| 13 | `En_AX` | AX conduce al bus | `… ← AX` |
| 12 | `Ld_BX` | BX carga del bus | `BX ← …` |
| 11 | `En_BX` | BX conduce al bus | `… ← BX` |
| 10 | `Ld_CX` | CX carga del bus | `CX ← …` |
| 9 | `En_CX` | CX conduce al bus | `… ← CX` |
| 8 | `Ld_DX` | DX carga del bus | `DX ← …` |
| 7 | `En_DX` | DX conduce al bus | `… ← DX` |
| 6 | `En_KBD` | El teclado entrega el byte más antiguo de su cola | `IN r, [KBD]`: `MDR ← KBD` |
| 5 | `Ld_LCD` | El LCD carga el byte en su buffer | `OUT [LCD], r`: `LCD ← MDR` |
| 4 | `IO` | El acceso va a E/S y no a la RAM | `IN`, `OUT` |
| 3–0 | `ALU_op` | Operación de la ALU (4 bits) | `0000` ninguna · `0001` ADD · `0010` SUB · `0011` INC · `0100` DEC · `0101` CMP · `0110` AND · `0111` OR · `1000` XOR · `1001` NOT |

### Una instrucción completa, micro-paso por micro-paso

Programa: `x DB 7` (en `80h`) y `LOAD AX, [x]` en `00h`, que se ensambla como `14 80`. Son 11 micro-pasos; al terminar, `AX = 07h`.
La tabla la generó el propio simulador (micro-palabra y estado de los buses de cada paso).

| Paso | Fase | Micro-operación | Señales en 1 | Micro-palabra (30 bits) | Buses |
|---:|---|---|---|---|---|
| 1 | BÚSQUEDA | `MAR ← PC` | `En_PC Ld_MAR` | `1001 0000 0000 0000 0000 0000 0000 00` | Bus interno: PC → MAR · Conducen: PC |
| 2 | BÚSQUEDA | `MDR ← RAM[MAR]` | `Mem_R Ld_MDR En_RAM` | `0000 1010 1000 0000 0000 0000 0000 00` | Bus externo: RAM → MDR · Direcciones: MAR → MEMORIA · Conducen: RAM, MAR |
| 3 | BÚSQUEDA | `IR ← MDR` | `En_MDR Ld_IR` | `0000 0001 0100 0000 0000 0000 0000 00` | Bus interno: MDR → IR · Conducen: MDR |
| 4 | BÚSQUEDA | `PC ← PC + 1` | `Inc_PC` | `0010 0000 0000 0000 0000 0000 0000 00` | Bus de datos en HIGH-Z · nadie conduce |
| 5 | DECODIFICACIÓN | `Decodificar IR` | (ninguna) | `0000 0000 0000 0000 0000 0000 0000 00` | Bus de datos en HIGH-Z · nadie conduce |
| 6 | DECODIFICACIÓN | `MAR ← PC` | `En_PC Ld_MAR` | `1001 0000 0000 0000 0000 0000 0000 00` | Bus interno: PC → MAR · Conducen: PC |
| 7 | DECODIFICACIÓN | `MDR ← RAM[MAR]` | `Mem_R Ld_MDR En_RAM` | `0000 1010 1000 0000 0000 0000 0000 00` | Bus externo: RAM → MDR · Direcciones: MAR → MEMORIA · Conducen: RAM, MAR |
| 8 | DECODIFICACIÓN | `PC ← PC + 1` | `Inc_PC` | `0010 0000 0000 0000 0000 0000 0000 00` | Bus de datos en HIGH-Z · nadie conduce |
| 9 | EJECUCIÓN | `MAR ← MDR` | `Ld_MAR En_MDR` | `0001 0001 0000 0000 0000 0000 0000 00` | Bus interno: MDR → MAR · Conducen: MDR |
| 10 | EJECUCIÓN | `MDR ← RAM[MAR]` | `Mem_R Ld_MDR En_RAM` | `0000 1010 1000 0000 0000 0000 0000 00` | Bus externo: RAM → MDR · Direcciones: MAR → MEMORIA · Conducen: RAM, MAR |
| 11 | ALMACENAMIENTO | `AX ← MDR` | `En_MDR Ld_AX` | `0000 0001 0000 0001 0000 0000 0000 00` | Bus interno: MDR → AX · Conducen: MDR |

- Los pasos **2, 7 y 10** son los tres accesos a memoria por MAR/MDR: buscar el opcode, buscar el operando y leer el dato. Ahí se ve el **cuello de botella de von Neumann**.
- En los pasos **4, 5 y 8** ningún buffer conduce: el incremento del PC y la decodificación no usan el bus de datos.
- El **MDR** aparece como puente: recibe del bus externo (pasos 2, 7 y 10) y entrega al interno (pasos 3, 9 y 11).

### Cómo se ve en la hoja Buses

- Bit `En_*` en 1 → **verde**: ese buffer conduce al bus. Cualquier otra señal en 1 → **ámbar**. Bit en 0 → gris con el texto apagado.
- La fila con los nombres de las señales se ilumina con los mismos colores, y el encabezado del paso actual se pinta de ámbar.
- Si la Unidad de Control encuentra un **opcode inválido**, se detiene y pinta en rojo el IR, el estado y la celda de RAM con ese byte ([sección 20](#20-problemas-frecuentes)).


---

## 7. Conjunto de instrucciones (ISA)

- **101 instrucciones** de 1 o 2 bytes: 37 base (AX, BX y `NOP`), 56 con **CX y DX** y 8 de **E/S**. Cubren los 13 mnemónicos que pide el enunciado: `MOV`, `ADD`, `SUB`, `INC`, `DEC`, `CMP`, `JMP`, `JZ`, `JNZ`, `IN`, `OUT`, `HLT` y `NOP`.
- **Formato:** byte 1 = opcode; byte 2 (solo en las de 2 bytes) = dato inmediato o dirección.
- Opcodes: `0x` control · `1x` transferencia · `2x` aritmética · `3x` lógica · `4x` saltos · `5x` **E/S** ·
  `6x` INC/DEC y operaciones con inmediato de CX/DX · `7x`–`Ax` MOV/ADD/SUB/CMP entre registros (`base + 4·destino + origen`, con AX = 0, BX = 1, CX = 2, DX = 3).
- Modos de direccionamiento: implícito, registro, inmediato (`inm`), directo (`[dir]`), absoluto (`dir`) y E/S.
- La misma tabla está en la hoja **ISA** (se genera desde `ISA.gs`, que es la única fuente de verdad). Detalle de CX/DX: [`docs/isa-cx-dx.md`](docs/isa-cx-dx.md).

<details>
<summary><b>Tabla completa (101 instrucciones)</b></summary>

| Opcode | Mnemónico | Operandos | Bytes | Modo | Descripción |
|---|---|---|---|---|---|
| `00h` | HLT | — | 1 | implícito | Detiene el reloj del CPU |
| `01h` | NOP | — | 1 | implícito | No hace nada: solo consume un ciclo de instrucción |
| `10h` | MOV | AX, inm | 2 | inmediato | AX ← dato inmediato |
| `11h` | MOV | BX, inm | 2 | inmediato | BX ← dato inmediato |
| `12h` | MOV | AX, BX | 1 | registro | AX ← BX |
| `13h` | MOV | BX, AX | 1 | registro | BX ← AX |
| `14h` | LOAD | AX, [dir] | 2 | directo | AX ← RAM[dir] |
| `15h` | LOAD | BX, [dir] | 2 | directo | BX ← RAM[dir] |
| `16h` | STORE | [dir], AX | 2 | directo | RAM[dir] ← AX |
| `17h` | STORE | [dir], BX | 2 | directo | RAM[dir] ← BX |
| `18h` | MOV | CX, inm | 2 | inmediato | CX ← dato inmediato |
| `19h` | MOV | DX, inm | 2 | inmediato | DX ← dato inmediato |
| `1Ah` | LOAD | CX, [dir] | 2 | directo | CX ← RAM[dir] |
| `1Bh` | LOAD | DX, [dir] | 2 | directo | DX ← RAM[dir] |
| `1Ch` | STORE | [dir], CX | 2 | directo | RAM[dir] ← CX |
| `1Dh` | STORE | [dir], DX | 2 | directo | RAM[dir] ← DX |
| `20h` | ADD | AX, inm | 2 | inmediato | AX ← AX + inm |
| `21h` | ADD | AX, BX | 1 | registro | AX ← AX + BX |
| `22h` | ADD | BX, inm | 2 | inmediato | BX ← BX + inm |
| `23h` | ADD | BX, AX | 1 | registro | BX ← BX + AX |
| `24h` | SUB | AX, inm | 2 | inmediato | AX ← AX − inm |
| `25h` | SUB | AX, BX | 1 | registro | AX ← AX − BX |
| `26h` | SUB | BX, inm | 2 | inmediato | BX ← BX − inm |
| `27h` | SUB | BX, AX | 1 | registro | BX ← BX − AX |
| `28h` | INC | AX | 1 | registro | AX ← AX + 1 |
| `29h` | INC | BX | 1 | registro | BX ← BX + 1 |
| `2Ah` | DEC | AX | 1 | registro | AX ← AX − 1 |
| `2Bh` | DEC | BX | 1 | registro | BX ← BX − 1 |
| `2Ch` | CMP | AX, inm | 2 | inmediato | Banderas de AX − inm (no guarda) |
| `2Dh` | CMP | AX, BX | 1 | registro | Banderas de AX − BX (no guarda) |
| `2Eh` | CMP | BX, inm | 2 | inmediato | Banderas de BX − inm (no guarda) |
| `2Fh` | CMP | BX, AX | 1 | registro | Banderas de BX − AX (no guarda) |
| `30h` | AND | AX, inm | 2 | inmediato | AX ← AX AND inm |
| `31h` | AND | AX, BX | 1 | registro | AX ← AX AND BX |
| `32h` | OR | AX, inm | 2 | inmediato | AX ← AX OR inm |
| `33h` | OR | AX, BX | 1 | registro | AX ← AX OR BX |
| `34h` | XOR | AX, inm | 2 | inmediato | AX ← AX XOR inm |
| `35h` | XOR | AX, BX | 1 | registro | AX ← AX XOR BX |
| `36h` | NOT | AX | 1 | registro | AX ← NOT AX |
| `37h` | NOT | BX | 1 | registro | BX ← NOT BX |
| `40h` | JMP | dir | 2 | absoluto | PC ← dir (salto incondicional) |
| `41h` | JZ | dir | 2 | absoluto | Si ZF = 1: PC ← dir |
| `42h` | JNZ | dir | 2 | absoluto | Si ZF = 0: PC ← dir |
| `50h` | IN | AX, [KBD] | 2 | E/S | Leer un byte del teclado en AX |
| `51h` | IN | BX, [KBD] | 2 | E/S | Leer un byte del teclado en BX |
| `52h` | IN | CX, [KBD] | 2 | E/S | Leer un byte del teclado en CX |
| `53h` | IN | DX, [KBD] | 2 | E/S | Leer un byte del teclado en DX |
| `54h` | OUT | [LCD], AX | 2 | E/S | Enviar AX al LCD |
| `55h` | OUT | [LCD], BX | 2 | E/S | Enviar BX al LCD |
| `56h` | OUT | [LCD], CX | 2 | E/S | Enviar CX al LCD |
| `57h` | OUT | [LCD], DX | 2 | E/S | Enviar DX al LCD |
| `60h` | INC | CX | 1 | registro | CX ← CX + 1 |
| `61h` | INC | DX | 1 | registro | DX ← DX + 1 |
| `62h` | DEC | CX | 1 | registro | CX ← CX − 1 |
| `63h` | DEC | DX | 1 | registro | DX ← DX − 1 |
| `64h` | ADD | CX, inm | 2 | inmediato | CX ← CX + inm |
| `65h` | ADD | DX, inm | 2 | inmediato | DX ← DX + inm |
| `66h` | SUB | CX, inm | 2 | inmediato | CX ← CX − inm |
| `67h` | SUB | DX, inm | 2 | inmediato | DX ← DX − inm |
| `68h` | CMP | CX, inm | 2 | inmediato | Banderas de CX − inm (no guarda) |
| `69h` | CMP | DX, inm | 2 | inmediato | Banderas de DX − inm (no guarda) |
| `72h` | MOV | AX, CX | 1 | registro | AX ← CX |
| `73h` | MOV | AX, DX | 1 | registro | AX ← DX |
| `76h` | MOV | BX, CX | 1 | registro | BX ← CX |
| `77h` | MOV | BX, DX | 1 | registro | BX ← DX |
| `78h` | MOV | CX, AX | 1 | registro | CX ← AX |
| `79h` | MOV | CX, BX | 1 | registro | CX ← BX |
| `7Bh` | MOV | CX, DX | 1 | registro | CX ← DX |
| `7Ch` | MOV | DX, AX | 1 | registro | DX ← AX |
| `7Dh` | MOV | DX, BX | 1 | registro | DX ← BX |
| `7Eh` | MOV | DX, CX | 1 | registro | DX ← CX |
| `82h` | ADD | AX, CX | 1 | registro | AX ← AX + CX |
| `83h` | ADD | AX, DX | 1 | registro | AX ← AX + DX |
| `86h` | ADD | BX, CX | 1 | registro | BX ← BX + CX |
| `87h` | ADD | BX, DX | 1 | registro | BX ← BX + DX |
| `88h` | ADD | CX, AX | 1 | registro | CX ← CX + AX |
| `89h` | ADD | CX, BX | 1 | registro | CX ← CX + BX |
| `8Bh` | ADD | CX, DX | 1 | registro | CX ← CX + DX |
| `8Ch` | ADD | DX, AX | 1 | registro | DX ← DX + AX |
| `8Dh` | ADD | DX, BX | 1 | registro | DX ← DX + BX |
| `8Eh` | ADD | DX, CX | 1 | registro | DX ← DX + CX |
| `92h` | SUB | AX, CX | 1 | registro | AX ← AX − CX |
| `93h` | SUB | AX, DX | 1 | registro | AX ← AX − DX |
| `96h` | SUB | BX, CX | 1 | registro | BX ← BX − CX |
| `97h` | SUB | BX, DX | 1 | registro | BX ← BX − DX |
| `98h` | SUB | CX, AX | 1 | registro | CX ← CX − AX |
| `99h` | SUB | CX, BX | 1 | registro | CX ← CX − BX |
| `9Bh` | SUB | CX, DX | 1 | registro | CX ← CX − DX |
| `9Ch` | SUB | DX, AX | 1 | registro | DX ← DX − AX |
| `9Dh` | SUB | DX, BX | 1 | registro | DX ← DX − BX |
| `9Eh` | SUB | DX, CX | 1 | registro | DX ← DX − CX |
| `A2h` | CMP | AX, CX | 1 | registro | Banderas de AX − CX (no guarda) |
| `A3h` | CMP | AX, DX | 1 | registro | Banderas de AX − DX (no guarda) |
| `A6h` | CMP | BX, CX | 1 | registro | Banderas de BX − CX (no guarda) |
| `A7h` | CMP | BX, DX | 1 | registro | Banderas de BX − DX (no guarda) |
| `A8h` | CMP | CX, AX | 1 | registro | Banderas de CX − AX (no guarda) |
| `A9h` | CMP | CX, BX | 1 | registro | Banderas de CX − BX (no guarda) |
| `ABh` | CMP | CX, DX | 1 | registro | Banderas de CX − DX (no guarda) |
| `ACh` | CMP | DX, AX | 1 | registro | Banderas de DX − AX (no guarda) |
| `ADh` | CMP | DX, BX | 1 | registro | Banderas de DX − BX (no guarda) |
| `AEh` | CMP | DX, CX | 1 | registro | Banderas de DX − CX (no guarda) |
</details>

---

## 8. Memoria virtual

<!-- Issue #28: mapas y ejemplos ampliados en ambos README y en docs/memoria-virtual.md / docs/virtual-memory.md. -->

> **Documentación técnica** (Daniel Roca): [Memoria virtual (ES)](docs/memoria-virtual.md) · [Virtual memory (EN)](docs/virtual-memory.md) · [Resultados de pruebas](docs/testing.md).

- **512 B virtuales** (16 páginas de 32 B) sobre **256 B de RAM** (8 marcos de 32 B). La hoja **Swap** guarda las 16 páginas (es el "disco").
- **Tabla de marcos** (hoja **TablaMarcos**): una fila por página con `VPN`, `P` (presente), `PFN`, `Dirty` y `Ref`.
- **Traducción** (`MMU.traducir`): `VPN = dir >> 5`, `offset = dir & 31`, `física = PFN × 32 + offset`. El panel muestra la última traducción y el Log guarda las 10 más recientes.
- **Page Fault:** si `P = 0`, la entrada se resalta en rojo, se busca un marco libre (o una víctima), se copian 32 B desde el Swap, se pone `P = 1` y se **repite la micro-operación** (decisión D-7).
- **Reemplazo FIFO o LRU** (seleccionable en la hoja TablaMarcos). Si la víctima tiene `Dirty = 1`, se escribe en el Swap antes de reemplazarla, y se invalida su caché. La página 15 (E/S) nunca se desaloja.
- **Contadores** de fallos y desalojos.


![Mapa de 16 páginas virtuales y 8 marcos físicos](docs/imagenes/mapa-memoria-virtual-es.svg)

**Mapa y campos explicados:** el espacio virtual tiene **16 páginas × 32 B = 512 B** y la RAM **8 marcos × 32 B = 256 B**. Las páginas VPN 0–7 corresponden al código, VPN 8–14 a datos y VPN 15 a E/S. Los marcos PFN 0–6 son reemplazables; **VPN 15 permanece fijada a PFN 7** (E/S). Una dirección virtual consta de **VPN de 4 bits + offset de 5 bits**; la física, de **PFN de 3 bits + offset de 5 bits**.

| Campo | Interpretación |
|---|---|
| VPN | Número de página virtual (0–15) |
| Present (P) | 1: cargada; 0: ausente, ocasiona un Page Fault al acceder |
| PFN | Marco físico asignado (0–7) o vacío si P=0 |
| Dirty | 1: modificada; se escribe a Swap si es desalojada |
| Ref | 1: referenciada por lectura/escritura; LRU usa historial temporal |

**Traducción calculada:** si VPN 8 está en PFN 1, `103h` → VPN 8, offset 03h → **`023h`**. En el ejercicio real, `STORE [20h], AX` accedió a la dirección virtual `120h` (VPN 9), provocó **1 Page Fault** y asignó **PFN 1**, con **Dirty=1, Ref=1 y 0 desalojos**.

**FIFO/LRU y Dirty:** con VPN 0–6 ocupando los siete marcos, releer VPN 0 antes de solicitar VPN 8 expulsa VPN 0 en **FIFO** pero VPN 1 en **LRU**. Una víctima Dirty guarda sus 32 bytes en Swap; una página limpia no requiere ese respaldo.

**Reproducibilidad y pruebas:** el ejemplo de ensamblador, las capturas necesarias y el procedimiento paso a paso aparecen en [la guía técnica](docs/memoria-virtual.md#12-reproducción-visual-en-google-sheets-evidencia-de-un-page-fault-real). En la copia de Google Sheets se observó **6/6 aprobadas** en **Simulador CPU → Pruebas → Memoria virtual final**. Las **tres capturas reales en PNG**, recortadas y con contraste mejorado, están disponibles en [estado inicial](docs/imagenes/estado-inicial.png), [Page Fault de VPN 9](docs/imagenes/page-fault-vpn9.png) y [reporte 6/6](docs/imagenes/pruebas-6-de-6.png); también están integradas en la guía técnica.

---

## 9. Caché L1I / L1D / L2

<!-- Sección a cargo de Diego Andrade (issue #29): caché, E/S y editor CRUD con capturas, en este archivo y en README_EN.md. -->

> **Documentación técnica** (Diego Andrade): [Caché, E/S y catálogo](docs/cache-io.md).

- **Orden de acceso:** CPU → MMU → L1I (instrucciones) o L1D (datos) → L2 → RAM. La caché trabaja con **direcciones físicas**.
- **L1I y L1D:** una línea de 8 B cada una. **L2:** 32 B (4 líneas de 8 B), compartida.
- Política de escritura **write-through** con **write-allocate**: se actualizan la RAM y las copias del dato en L1I, L1D y L2.
- Un hit en L1 no cuenta en L2. **Hit Rate** = hits / (hits + misses), 0 si todavía no hubo accesos.
- **Contadores** de hits y misses por nivel y **Hit Rate**. Cada acceso se pinta en verde (hit) o rojo (miss) en la hoja **Cache_IO** y se anota en el Log.
- Los accesos a la página 15 (E/S) **no pasan por la caché**. Cargar un programa o desalojar una página invalida las líneas afectadas.

---

## 10. Periféricos de E/S

> **Documentación técnica** (Diego Andrade): [Caché, E/S y catálogo](docs/cache-io.md).

| Dispositivo | Dirección virtual | Dirección física | Instrucción | Micro-palabra |
|---|---|---|---|---|
| **Teclado** (cola FIFO circular de 8 B) | `1F0h – 1F7h` | `F0h – F7h` | `IN r, [KBD]` | `IO` `Mem_R` `En_KBD` `Ld_MDR` |
| **LCD 8x1** (buffer de 8 B) | `1F8h – 1FFh` | `F8h – FFh` | `OUT [LCD], r` | `IO` `Mem_W` `En_MDR` `Ld_LCD` |

- En la hoja **Cache_IO** se escribe un carácter en la celda **C33** y queda en la cola (se ve en `B31:I31`, en orden de salida); `IN` saca el byte más antiguo. Con la cola llena se rechaza la entrada; leerla vacía devuelve 0.
- El LCD se ve en `Cache_IO!K31:R31`; los códigos ASCII 32–126 se muestran como caracteres.
- `OUT` escribe un byte en el buffer del LCD y la pantalla de 8 caracteres se refresca.
- Los dos usan el bus externo con la señal `IO = 1` y siempre pasan por el MDR.

```asm
.code
IN  AX, [KBD]     ; AX ← carácter de la cola del teclado
OUT [LCD], AX     ; eco en el LCD
HLT
```

---

## 11. Ensamblador y compilador

> El Examen Final ya no pide el compilador de alto nivel. Se conserva porque es parte del Parcial 1, pero la hoja **Compilador** queda oculta y sus opciones están en *Simulador CPU → Avanzado*.

```mermaid
flowchart LR
    AN["Hoja Código · col. B<br/>(alto nivel)"] --> CL["Compilador<br/>tokens → AST"]
    CL --> CG["Generación de código<br/>(ensamblador comentado)"]
    CG --> F
    F["Hoja Código · col. E<br/>(ensamblador)"] --> L["Análisis léxico<br/>tokens"]
    L --> P1["1ª pasada<br/>tabla de símbolos"]
    P1 --> P2["2ª pasada<br/>bytes con la ISA"]
    P2 --> M["RAM<br/>código 00h · datos 80h"]
    M --> C["Ciclo de instrucción"]
```

**Sintaxis**

```asm
.data                   ; segmento de datos (desde 80h)
x      DB 5             ; variable de 1 byte
.code                   ; segmento de código (desde 00h)
bucle: LOAD AX, [x]     ; etiqueta + instrucción; [x] = dirección de memoria
       ADD AX, 0Fh      ; números: 15, 0x0F o 0Fh
       JNZ bucle        ; los saltos usan etiquetas
       HLT
```

- **1ª pasada:** calcula la dirección de cada instrucción y variable. Hace falta porque un salto puede usar una etiqueta que se define más abajo.
- **2ª pasada:** genera los bytes con la tabla ISA y reemplaza cada símbolo por su dirección.
- **Errores** con número de línea (mnemónico desconocido, operandos inválidos, símbolo no definido, duplicado, número fuera de 8 bits, segmento lleno). Se marcan en rojo en la hoja Código y el programa no se carga.

### Compilador de alto nivel

```text
// comentario
var a = 5                 // declaración: variable en el segmento de datos
var b = 3
var res = 0
mientras b != 0 {         // bucle
  res = res + a           // asignación con + y -
  b = b - 1
}
si res == 15 {            // condicional
  res = res + 0
}
```

**Gramática**

```text
programa   := sentencia*
sentencia  := 'var' ID '=' NUM | ID '=' expresion
            | 'mientras' condicion '{' sentencia* '}' | 'si' condicion '{' sentencia* '}'
expresion  := termino (('+' | '-') termino)*
condicion  := expresion ('==' | '!=') termino
termino    := NUM | ID
```

Solo hay `==` y `!=` porque la ISA tiene `JZ` y `JNZ`, que dependen únicamente de ZF.

**Etapas** (visibles en la hoja **Compilador**): tokens → **AST** (árbol indentado) → **ensamblador generado**
(con `; Ln:` indicando la línea de origen) → tabla de símbolos → código máquina.

| Construcción | Ensamblador generado (AX acumulador, BX temporal) |
|---|---|
| `x = a + 3` | `LOAD AX, [a]` · `ADD AX, 3` · `STORE [x], AX` |
| `x = a - b` | `LOAD AX, [a]` · `LOAD BX, [b]` · `SUB AX, BX` · `STORE [x], AX` |
| `mientras c != v { … }` | `_mN: …CMP` · `JZ _fN` · cuerpo · `JMP _mN` · `_fN:` |
| `si c == v { … }` | `…CMP` · `JNZ _sN` · cuerpo · `_sN:` |

**Traza:** mientras se ejecuta, la hoja Código resalta en ámbar la **línea de ensamblador** y la **línea de alto
nivel** de la instrucción en curso (sigue los saltos).

---

## 12. Manual de usuario

### Instalación
1. En la raíz del repo: `node herramientas/construir.js` → genera `dist/SimuladorCompleto.gs` y copia los `.html` (`Panel.html`, `EditorDialogo.html`).
2. Crear una hoja de Google Sheets (región **Estados Unidos** en *Archivo → Configuración*) → **Extensiones → Apps Script**.
3. Pegar `dist/SimuladorCompleto.gs`. Crear dos archivos HTML con el botón **+ → HTML**, llamados **`Panel`** y **`EditorDialogo`**, y pegar en cada uno su archivo de `dist/`.
4. Recargar la hoja → menú **Simulador CPU → Preparar libro** → aceptar permisos.

O, más fácil: abrir el **enlace de la hoja** de arriba (termina en `/copy`) y hacer una copia, que ya trae el script.

### Centro de Control

Es el panel lateral desde el que se maneja todo el simulador. Se abre solo al abrir la hoja.

| Sección | Control | Qué hace |
|---|---|---|
| 1 · Programa | Selector + **⤓ CARGAR** | Carga uno de los 3 programas del catálogo o el de la hoja Código, en memoria virtual |
| | **✎ EDITOR** | Abre el editor de programas (crear, editar, borrar y ejecutar) |
| | Demos | Botones de un clic que cargan cada programa de demostración |
| 2 · Ejecución | **▶\| PASO** | Una micro-operación |
| | **⏭ INSTRUCCIÓN** | Las 4 fases de la instrucción actual |
| | **▶ EJECUTAR** / **❚❚ PAUSA** | Corre hasta HLT; PAUSA la detiene al instante y EJECUTAR continúa desde ahí |
| | **↺ REINICIAR** | Registros, banderas, log, colores, buses y tablero en cero (la RAM se mantiene) |
| | Modo | EJECUTAR avanza por micro-paso o por instrucción |
| | Velocidad | Pausa entre pasos, de 0 a 3000 ms (es la misma celda "Retardo" de la hoja CPU) |
| 3 · Estado | Fases, registros, banderas | Fetch / Decode / Execute / Store resaltadas, PC, IR, MAR, MDR, AX–DX, ZF, CF, SF, micro-palabra y aviso de Page Fault |
| 4 · Teclado y resultado | **⌨ ENVIAR** / **✓ VERIFICAR** | Pone un carácter en la cola del teclado · comprueba el resultado del programa del catálogo |
| 5 · Ver detalle | **IR** | Salta a cualquier hoja (Buses, Cache_IO, TablaMarcos…) |

EJECUTAR corre en el navegador: cada paso es una llamada corta al servidor, así nunca se llega al límite de 6 minutos de Apps Script.

### Tablero del sistema (hoja CPU)

Debajo de la CPU, el tablero resume en una sola vista lo que pasa en el paso actual, sin cambiar de hoja:
micro-palabra (señales activas y 30 bits), buses, hits / misses / Hit Rate de L1I, L1D y L2, Page Faults y desalojos,
texto del LCD y ocupación de la cola del teclado. Las alertas (por ejemplo, un opcode inválido) aparecen en rojo en su primera línea.

### Casillas de la hoja CPU

Siguen disponibles en la columna **P** de la hoja CPU (PASO, INSTRUCCIÓN, EJECUTAR, PAUSA, REINICIAR), con la misma velocidad que el Centro de Control.
Al marcar una casilla se ejecuta la acción y la casilla se desmarca sola.

### Hojas del libro

| Hoja | Qué muestra |
|---|---|
| **Inicio** | Portada: logo, equipo, docente, guía de controles y leyenda de colores |
| **CPU** | Registros, fases, micro-operación, últimas 10 micro-operaciones, **tablero del sistema** y casillas de control |
| **Buses** | Buffers tri-estado, buses interno / externo / direcciones / control y los 30 bits de la micro-palabra |
| **RAM** | Memoria física en 8 marcos de 32 B + inspector |
| **Código** | Programa en ensamblador (col. E) con la línea en ejecución resaltada |
| **Log** | `[Paso NN]` · instrucción · fase · micro-operación · detalle · **micro-palabra** · **bits** |
| **ISA** | Las 101 instrucciones |
| **Cache_IO** | L1I, L1D, L2, contadores y Hit Rate, teclado y LCD |
| **Swap** | Las 16 páginas virtuales de 32 B |
| **TablaMarcos** | Tabla de páginas (P, PFN, Dirty, Ref), última traducción, FIFO / LRU y contadores de fallos |
| **Programas** | Catálogo de los 3 programas y verificación del resultado |
| Compilador *(oculta)* | Etapas del compilador de alto nivel del Parcial 1 |

Las pestañas tienen color por tema: gris oscuro = CPU y buses, rojo = memoria, azul = caché y E/S, verde = programas, naranja = inicio.

### Leyenda de colores
Todos los colores salen de una sola guía de estilo (`ESTILO`, en `Configuracion.gs`). La leyenda está en la hoja **Inicio** y, compacta, en la hoja **CPU**.

| Color | Significado |
|---|---|
| 🟨 Ámbar | Destino de la transferencia · componente que carga (`Ld_*`) · señal en 1 · paso actual |
| 🟦 Celeste | Origen de la transferencia |
| 🟩 Verde | Buffer tri-estado que **conduce** · bus activo · bit `En_*` en 1 |
| ⬜ Gris | Buffer en **HIGH-Z** · bus o componente en reposo · bit en 0 |
| 🟢 Verde claro | Hit de caché |
| 🟥 Rojo claro | Miss de caché · Page Fault · **opcode inválido** |
| Azul claro / verde menta | Segmento de código / de datos en la RAM |
| Crema | Celda editable (entrada del usuario) |

### Menú Simulador CPU
| Opción | Acción |
|---|---|
| ▶ Abrir Centro de Control | Abre el panel lateral |
| Preparar libro | Construye (o reconstruye) todas las hojas |
| Abrir catálogo de programas · Abrir editor de ensamblador | Van a las hojas Programas y Código |
| Avanzado | Opciones del Parcial 1 y herramientas: ensamblar, paso a paso desde el menú, demos, compilador, limpiar RAM, tabla ISA |
| Pruebas → Ejecutar todas | Corre todas las pruebas automáticas ([sección 14](#14-pruebas)) |

---

## 13. Programas

### Catálogo de programas

Hoja **Programas** (menú **Simulador CPU → Abrir catalogo de programas**): se elige el programa en `B3`, se carga con **Cargar programa del catalogo**, se ejecuta con los controles y se comprueba con **Verificar resultado del catalogo**. Detalle en [`docs/cache-io.md`](docs/cache-io.md).

| # | Programa | Qué hace | Resultado esperado |
|---|---|---|---|
| 1 | **Bucle aritmetico AX-DX** | Suma 4 tres veces: AX acumula, BX vale 4, CX cuenta las vueltas (`DEC CX` + `JNZ`) y DX guarda el resultado | HLT · AX = 12, BX = 4, CX = 0, DX = 12 |
| 2 | **Eco teclado-LCD** | `IN AX, [KBD]` lee la letra ingresada en `Cache_IO!C33` y `OUT [LCD], AX` la muestra en la primera posición del LCD | HLT · AX = código ASCII · el LCD muestra la letra |
| 3 | **Accesos dispersos** | Suma datos repartidos en 7 páginas; la página de `p6` empieza ausente | HLT · AX = 28 · Page Faults > 0 · misses en L1D y L2 > 0 |

### Editor de ensamblador

Menú **Simulador CPU → Abrir editor de ensamblador**: se escribe el programa en la hoja **Código**, **Validar sintaxis del editor** marca la línea con error, y **Cargar editor en memoria virtual** lo ensambla y lo carga en las páginas virtuales.

### Programa demostrativo del Parcial 1 y traza

**Multiplicación por sumas sucesivas:** `res = a × b` sumando `a` tantas veces como indica `b`.
Usa un bucle (`JMP`), una bifurcación condicional (`CMP` + `JZ`), lectura/escritura en memoria y `HLT`.

```asm
; Multiplicación por sumas sucesivas: res = a × b
; Resultado esperado: RAM[82h] = 0Fh (15)
.data
a      DB 5           ; multiplicando          -> 80h
b      DB 3           ; multiplicador/contador -> 81h
res    DB 0           ; resultado              -> 82h
.code
       MOV AX, 0      ; res = 0
       STORE [res], AX
bucle: LOAD BX, [b]   ; ¿quedan vueltas?
       CMP BX, 0
       JZ fin         ; si b = 0 terminar
       DEC BX         ; b = b - 1
       STORE [b], BX
       LOAD AX, [res] ; res = res + a
       LOAD BX, [a]
       ADD AX, BX
       STORE [res], AX
       JMP bucle
fin:   HLT
```

### Versión en alto nivel

El mismo programa en el lenguaje de alto nivel (**★ DEMO ALTO NIVEL**) se compila a 18 líneas de ensamblador
(22 bytes) y da el mismo resultado:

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

### Código máquina generado (versión en ensamblador)

| Dirección | Bytes | Fuente |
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

| Símbolo | Tipo | Dirección |
|---|---|---|
| `a` | variable | 80h |
| `b` | variable | 81h |
| `res` | variable | 82h |
| `bucle` | etiqueta | 04h |
| `fin` | etiqueta | 16h |

### Traza de registros (una fila por instrucción, valores al terminarla)

| # | PC inicial | Instrucción | Micro-ops | PC | AX | BX | ZF CF SF | RAM[81h] (b) | RAM[82h] (res) |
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

### Análisis

- **Resultado:** `res = 5 + 5 + 5 = 15 = 0Fh` en `RAM[82h]` ✔. El contador `b` termina en `00h`.
- **Instrucciones ejecutadas:** 2 de inicio + 10 por vuelta × 3 vueltas + 4 de salida (`LOAD`, `CMP`, `JZ`, `HLT`) = **36**.
- **Micro-operaciones:** **365** en total. Una instrucción de 2 bytes con acceso a memoria (`LOAD`/`STORE`) usa 11,
  de las cuales 3 son accesos a RAM por MAR/MDR: ahí se ve el cuello de botella de von Neumann.
- **Salida del bucle:** en la 4.ª comparación `BX = 0` → `ZF = 1` → `JZ 16h` carga `PC ← 16h` y se ejecuta `HLT`.
- Con valores que desbordan (130 × 2 = 260) el resultado queda en 8 bits: `260 mod 256 = 04h` (ver pruebas de casos borde).

---

## 14. Pruebas

Menú **Simulador CPU → Pruebas → Ejecutar todas** → **308/308 aprobadas**, y **Pruebas → Integración final (caché, E/S, catálogo)** → **12/12** (también en Node: `node herramientas/probar-local.js`). Si se acerca el límite de 6 minutos de Apps Script, "Ejecutar todas" se corta en partes y continúa donde quedó.

| Suite | Pruebas | Qué cubre |
|---|---|---|
| Memoria | 11 | lectura/escritura, conversión hex/bin, segmentos, rangos |
| Acceso a memoria | 16 | contrato `AccesoMemoria.leer/escribir`, tipos I/D, contratos de MMU, caché y periféricos |
| Registros | 8 | lectura/escritura, validación, banderas, reinicio |
| Registros CX y DX | 15 | MOV, LOAD, STORE, ADD, SUB, INC, DEC y CMP con CX y DX en el CPU completo |
| ALU | 18 | operaciones aritméticas y lógicas y sus banderas |
| ISA | 17 | opcodes únicos, 101 instrucciones, `NOP`, los 13 mnemónicos del enunciado |
| Micro-palabra | 23 | formato de 30 bits, `ALU_op`, regla de un solo emisor |
| Bus | 21 | buses interno/externo, CONDUCE/HIGH-Z, conexiones inválidas, transferencias |
| Vista de buses | 12 | hoja Buses: buffers, línea del bus, bits `En_*` en verde y otras señales en ámbar |
| Estilo y tablero | 10 | guía de estilo `ESTILO`, tablero del sistema, alerta de opcode inválido |
| Centro de Control | 7 | flujo completo desde el panel: cargar, paso, ejecutar hasta HLT, verificar, velocidad, teclado |
| Identidad y controles | 11 | portada, leyenda, PASO / EJECUTAR / PAUSA / REINICIAR con todos los módulos |
| Ensamblador | 16 | léxico, dos pasadas, variables, errores, carga |
| Carga virtual | 9 | ensamblador y cargador en páginas virtuales (código 0–7, datos 8–14) |
| Unidad de control | 20 | fases, operandos, saltos, HLT, `NOP`, opcode inválido, micro-palabra validada en cada paso |
| Simulación | 13 | log con micro-palabra, panel, resaltado, controles |
| Swap | 6 | almacenamiento virtual de 16 páginas |
| Tabla de marcos | 9 | entradas P / PFN / Dirty / Ref |
| MMU | 7 | traducción de direcciones virtuales |
| Page Fault | 7 | carga desde el Swap y reintento de la micro-operación |
| Reemplazo FIFO/LRU | 8 | víctima FIFO o LRU y dirty write-back |
| Visualizacion Page Fault | 7 | colores y contadores de fallos |
| Memoria virtual - verificacion final | 6 | acceso disperso, desalojo con Dirty, FIFO vs LRU ([`docs/testing.md`](docs/testing.md)) |
| Casos borde | 11 | desbordamiento, negativos, ambas ramas de saltos, demos |
| Compilador y traza | 11 | léxico, AST, generación de código, errores, traza |
| Persistencia del editor | 6 | crear, leer, actualizar y borrar programas guardados |
| Punta a punta 1 - Bucle aritmetico | 1 | programa 1 del catálogo de principio a fin hasta HLT |
| Punta a punta 2 - Eco teclado y LCD | 1 | programa 2 del catálogo de principio a fin hasta HLT |
| Punta a punta 3 - Memoria y cache | 1 | programa 3 del catálogo de principio a fin hasta HLT |

**Integración final** (12): jerarquía de caché, integración con memoria, animación hit/miss, teclado FIFO, LCD, `IN`/`OUT`,
editor, los **3 programas del catálogo hasta HLT** y que ningún paso use dos emisores en el bus.

---

## 15. Estructura del código

```
src/
├── appsscript.json        manifiesto (motor V8)
├── Configuracion.gs       hojas, mapa de memoria y guía de estilo ESTILO
├── Identidad.gs           portada "Los Tigris", logo y leyenda de colores
├── Memoria.gs             RAM física: leer, escribir, volcar, cargar, limpiar
├── VistaRam.gs            RAM en 8 marcos de 32 B, segmentos, inspector
├── AccesoMemoria.gs       contrato único de memoria: MMU → caché → RAM
├── MMU.gs                 traducción de direcciones virtuales de 9 bits
├── TablaMarcos.gs         tabla de páginas (P, PFN, Dirty, Ref)
├── ManejadorFallos.gs     Page Fault, reemplazo FIFO / LRU, dirty write-back
├── Swap.gs                almacenamiento virtual de 16 páginas
├── Cache.gs               motor de caché L1I / L1D / L2
├── VistaCache.gs          hoja Cache_IO
├── VistaCacheActividad.gs animación de hit / miss
├── Perifericos.gs         teclado FIFO y LCD 8x1
├── Registros.gs           PC, IR, MAR, MDR, AX, BX, CX, DX, REN1/2, banderas
├── ALU.gs                 operaciones aritméticas y lógicas + banderas
├── ISA.gs                 tabla de instrucciones (única fuente de verdad)
├── MicroPalabra.gs        formato de la micro-palabra y reglas tri-estado
├── Bus.gs                 buses interno/externo, direcciones y control; buffers
├── VistaBuses.gs          hoja Buses (bits En_* en verde, otras señales en ámbar)
├── VistaTablero.gs        tablero del sistema en la hoja CPU
├── AlertasCpu.gs          alerta visible de opcode inválido
├── EnsambladorLexico.gs   análisis léxico
├── Ensamblador.gs         ensamblador de dos pasadas
├── Compilador.gs          compilador de alto nivel (Parcial 1)
├── VistaCompilador.gs     etapas de compilación en la hoja
├── Traza.gs               línea de ensamblador en ejecución
├── MicroOperaciones.gs    micro-operaciones y micro-palabra de cada instrucción
├── UnidadControl.gs       ciclo de instrucción, una micro-operación por paso
├── LogMicroops.gs         hoja Log y panel de la hoja CPU
├── Resaltado.gs           colores de origen, destino y fase
├── Simulacion.gs          fachada para el Centro de Control, el menú y las casillas
├── CentroControl.gs       funciones del servidor del Centro de Control
├── Controles.gs           casillas de la hoja CPU
├── ProgramasCatalogo.gs   catálogo de los 3 programas
├── Editor.gs              guardado de programas (crear, leer, actualizar, borrar)
├── EditorDialogo.gs       ventana del editor de programas
├── ProgramasDemo.gs       programas demostrativos del Parcial 1
├── Libro.gs               construcción de las hojas y rangos con nombre
├── Principal.gs           menú y activadores
├── Panel.html             Centro de Control (panel lateral)
├── EditorDialogo.html     ventana del editor CRUD
└── pruebas/               pruebas automáticas
cuantica/                  estado de Bell con Qiskit: bell_state.py, circuito.png, histograma.png
herramientas/              construir.js (une src/ en dist/) · probar-local.js (pruebas en Node)
docs/                      especificaciones (micro-palabra, buses, memoria, caché, cuántica)
assets/                    logo del equipo
```

Convención: nombres en español; se mantienen en inglés solo los nombres técnicos estándar
(PC, IR, MAR, MDR, AX…, señales de la micro-palabra, mnemónicos y la API de Apps Script).

---

## 16. Decisiones de diseño

| # | Decisión |
|---|---|
| D-1 | **Espacio virtual de 9 bits** (000h–1FFh): páginas 0–7 código, 8–15 datos. El PC sigue siendo de 8 bits y los operandos `[dir]` apuntan a `100h + dir`. |
| D-2 | **Traducción** `VPN = dir >> 5`, `offset = dir & 31`, `física = PFN × 32 + offset`. |
| D-3 | **E/S en la página 15**, fija en el marco 7, sin caché: teclado `1F0h–1F7h`, LCD `1F8h–1FFh`. |
| D-4 | **Orden de acceso** CPU → MMU → L1 → L2 → RAM; la caché usa direcciones físicas. |
| D-5 | **Caché** L1I y L1D de 8 B, L2 de 32 B, write-through; un desalojo invalida la caché de esa página. |
| D-6 | **Reemplazo FIFO** por defecto y **LRU** seleccionable; víctima con Dirty = 1 se guarda en el Swap. |
| D-7 | **Page Fault reinicia la micro-operación** que falló, sin avanzar el PC. |
| D-8 | **Tri-estado:** como máximo un `En_*` por micro-paso; se valida por código antes de ejecutar el paso. |
| D-9 | **Contrato único de memoria:** el CPU solo usa `AccesoMemoria.leer/escribir`; nadie más toca la RAM. |

Además, del Parcial 1: la hoja es la fuente de verdad (registros y RAM viven en celdas); instrucciones de 1 o 2 bytes;
`PC + 1` antes de decodificar; el estado de la Unidad de Control se guarda en `PropertiesService`; los controles son casillas
atendidas por un activador `onEdit` instalable, y EJECUTAR se detiene antes del límite de 6 minutos de Apps Script.

---

## 17. Gestión del proyecto y contribuciones

- **Tablero Kanban** en GitHub Projects: Backlog → To Do → In Progress → In Review → Done. Cada tarjeta tiene *By · For · Reason · Details · Acceptance criteria*.
- **Gitflow:** una rama por tarea `feature/<nombre>/<módulo>`, **Pull Request** con `Closes #N` y revisión de otro integrante antes del merge.
- **Commits convencionales** en español: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`.
- **Integración** conjunta en puntos fijos del plan (en el Final: viernes 4/12 y domingo 6/12, cuando se congela `main`): la hoja del equipo se actualiza con el `dist/` del último `main`.
- **Repositorio del Final:** se importó el del Parcial 2 **con todo su historial**, así se conservan los commits de cada integrante.

| Integrante | Módulos | Secciones de este README |
|---|---|---|
| **Adrian Rada** | Repo y Kanban, contrato de memoria, CX/DX e ISA, micro-palabra, buses tri-estado, Unidad de Control, vista de buses, identidad y controles, README | 1–7, 11–12, 14–17 |
| **Daniel Roca** | RAM en marcos, Swap, tabla de marcos, MMU, Page Fault, FIFO/LRU, cargador | 8 (y casos de prueba en `docs/testing.md`) |
| **Diego Andrade** | Paneles de caché y E/S, motor de caché, integración con memoria, animación hit/miss, teclado, LCD, `IN`/`OUT`, catálogo y editor | 9, 10, 13 |

Cada integrante completa **su sección en los dos idiomas** (este archivo y [`README_EN.md`](README_EN.md)).

## 18. Computación cuántica

El módulo cuántico prepara el **estado de Bell** |Φ⁺⟩ = (|00⟩ + |11⟩)/√2 con una puerta **H** y una **CNOT**, lo mide 1024 veces en **AerSimulator** y obtiene 00 y 11 con alrededor de 50 % cada uno, y 01 y 10 con 0 %.

- [Teoría: qubits, esfera de Bloch, puertas y estado de Bell](docs/cuantica.md#teoría)
- [Hardware: transmones, iones atrapados, T₁ y T₂, criogenia y arquitectura híbrida CPU + QPU](docs/cuantica.md#hardware-cuántico)
- [Código del circuito](cuantica/bell_state.py) · [Cómo ejecutarlo](cuantica/README.md)

<p align="center">
  <img src="cuantica/circuito.png" alt="Circuito del estado de Bell" width="420">
  <img src="cuantica/histograma.png" alt="Histograma de 1024 mediciones" width="420">
</p>

---

## 19. Videos

16 cápsulas de 5 minutos como máximo, en 8 pares de **teoría + práctica**, con subtítulos en español e inglés.

<!-- Los 16 enlaces de video y los subtítulos ES/EN están incorporados. La verificación del canal oficial y sus listas se registra en docs/entrega.md (issue #42). -->

| Par | Tema | Teórico | Práctico |
|---|---|---|---|
| 1 | Von Neumann, registros y ciclo de instrucción | [Ver teoría](https://youtu.be/fmbs5ZYRKE0) | [Ver práctica](https://youtu.be/5iyBYC83sR0) |
| 2 | Buses, buffers tri-estado y micro-palabra | [Ver teoría](https://youtu.be/uMzNrTH4cAs) | [Ver práctica](https://youtu.be/mTxYiFCHm2g) |
| 3 | Jerarquía de caché L1I / L1D / L2 | [Ver teoría](https://youtu.be/1gSlGeEeCpo) | [Ver práctica](https://youtu.be/UJ8YOMhJy3s) |
| 4 | Memoria virtual y Page Fault | [Ver teoría](https://youtu.be/wI_SuY3cmk8) | [Ver práctica](https://youtu.be/OCP_KuqJXXw) |
| 5 | E/S mapeada: teclado y LCD | [Ver teoría](https://youtu.be/whX2i6e634Y) | [Ver práctica](https://youtu.be/Vo1PL_1NlZQ) |
| 6 | ISA y editor CRUD | [Ver teoría](https://youtu.be/YDxlzXyss4w) | [Ver práctica](https://youtu.be/onc4G956Z5o) |
| 7 | Kanban y Gitflow | [Ver teoría](https://youtu.be/yVZWbNBoBc8) | [Ver práctica](https://youtu.be/Ff-T-R6HSfo) |
| 8 | Computación cuántica y Qiskit | [Ver teoría](https://youtu.be/m3I_KXxxWBY) | [Ver práctica](https://youtu.be/bf6NK4VNCW0) |

**Par 1 — Subtítulos:** [Teoría ES](videos/subtitulos/par-1-teoria-von-neumann.es.srt) · [Teoría EN](videos/subtitulos/par-1-teoria-von-neumann.en.srt) · [Práctica ES](videos/subtitulos/par-1-practica-von-neumann.es.srt) · [Práctica EN](videos/subtitulos/par-1-practica-von-neumann.en.srt).

**Par 2 — Subtítulos:** [Teoría ES](videos/subtitulos/par-2-teoria-buses.es.srt) · [Teoría EN](videos/subtitulos/par-2-teoria-buses.en.srt) · [Práctica ES](videos/subtitulos/par-2-practica-buses.es.srt) · [Práctica EN](videos/subtitulos/par-2-practica-buses.en.srt).

**Par 3 — Subtítulos:** [Teoría ES](videos/subtitulos/par-3-teoria-cache.es.srt) · [Teoría EN](videos/subtitulos/par-3-teoria-cache.en.srt) · [Práctica ES](videos/subtitulos/par-3-practica-cache.es.srt) · [Práctica EN](videos/subtitulos/par-3-practica-cache.en.srt).

**Par 5 — Subtítulos:** [Teoría ES](videos/subtitulos/par-5-teoria-es.es.srt) · [Teoría EN](videos/subtitulos/par-5-teoria-es.en.srt) · [Práctica ES](videos/subtitulos/par-5-practica-es.es.srt) · [Práctica EN](videos/subtitulos/par-5-practica-es.en.srt).

**Par 4 — Subtítulos:** [Teoría ES](videos/subtitulos/par-4-teoria-es.es.srt) · [Teoría EN](videos/subtitulos/par-4-teoria-es.en.srt) · [Práctica ES](videos/subtitulos/par-4-practica-es.es.srt) · [Práctica EN](videos/subtitulos/par-4-practica-es.en.srt).

**Par 6 — Subtítulos:** [Teoría ES](videos/subtitulos/par-6-teoria-es.es.srt) · [Teoría EN](videos/subtitulos/par-6-teoria-es.en.srt) · [Práctica ES](videos/subtitulos/par-6-practica-es.es.srt) · [Práctica EN](videos/subtitulos/par-6-practica-es.en.srt).

**Par 7 — Subtítulos:** [Teoría ES](videos/subtitulos/par-7-teoria-kanban-gitflow.es.srt) · [Teoría EN](videos/subtitulos/par-7-teoria-kanban-gitflow.en.srt) · [Práctica ES](videos/subtitulos/par-7-practica-kanban-gitflow.es.srt) · [Práctica EN](videos/subtitulos/par-7-practica-kanban-gitflow.en.srt).

**Par 8 — Subtítulos:** [Teoría ES](videos/subtitulos/par-8-teoria-es.es.srt) · [Teoría EN](videos/subtitulos/par-8-teoria-es.en.srt) · [Práctica ES](videos/subtitulos/par-8-practica-es.es.srt) · [Práctica EN](videos/subtitulos/par-8-practica-es.en.srt).

---

## 20. Problemas frecuentes

| Problema | Causa y solución |
|---|---|
| Error con `REGEXMATCH` o fórmulas que no calculan | La hoja está en una región en español. *Archivo → Configuración → Configuración regional:* **Estados Unidos** y recarga. |
| "No existe el rango con nombre…" | El libro no está construido o se borró una hoja. *Simulador CPU → Preparar libro*. |
| El Centro de Control no se abre solo | El activador se crea al preparar el libro. Ábrelo con *Simulador CPU → ▶ Abrir Centro de Control* o vuelve a *Preparar libro*. |
| Pide permisos | Es normal la primera vez: el script necesita editar la hoja y crear sus activadores. |
| "Pruebas: parte terminada" | Apps Script corta cada ejecución a los 6 minutos. Vuelve a elegir *Pruebas → Ejecutar todas* y continúa donde quedó. |
| La CPU se detiene con "Opcode inválido" | El byte en la dirección indicada no es una instrucción de la ISA. La celda de RAM, el IR y el estado quedan en rojo: corrige el programa y usa REINICIAR. |
| Aparece "PAGE FAULT" | No es un error: la página no estaba en RAM. La MMU la trae del Swap y la micro-operación se repite (decisión D-7). |
| El eco del programa 2 no muestra nada | La cola del teclado está vacía: escribe una letra en el Centro de Control (**⌨ ENVIAR**) antes de ejecutar. El LCD muestra los códigos ASCII 32–126. |
| Arreglé código en Apps Script y se perdió | El código vive en `src/` del repositorio; Apps Script solo es para probar. Corrige en `src/`, ejecuta `node herramientas/construir.js` y vuelve a pegar. |

---

## 21. Glosario

| Término | Significado |
|---|---|
| **Von Neumann** | Arquitectura en la que código y datos comparten una sola memoria y un solo camino hacia la CPU. |
| **Micro-operación** | Paso elemental de una instrucción (por ejemplo, `MAR ← PC`); dura un ciclo de reloj. |
| **Micro-palabra** | Vector de 30 bits que emite la Unidad de Control en cada micro-operación: dice qué señales están activas. |
| **Buffer tri-estado** | Compuerta con salida 0, 1 o **alta impedancia (High-Z)**, que desconecta al componente del bus. |
| **High-Z** | Estado de alta impedancia: el componente no maneja el bus. |
| **Bus** | Conjunto de líneas compartidas: datos (interno y externo), direcciones y control. |
| **MAR / MDR** | Registros de dirección y de dato de memoria: la única puerta de la CPU hacia la memoria. |
| **Opcode** | Primer byte de una instrucción: identifica la operación. |
| **Caché L1I / L1D / L2** | Memorias pequeñas y rápidas entre la CPU y la RAM, para instrucciones (L1I), datos (L1D) y ambas (L2). |
| **Hit / Miss / Hit Rate** | Dato encontrado o no en la caché, y porcentaje de aciertos. |
| **Página / marco** | Bloque de 32 B de la memoria virtual / de la RAM física. |
| **MMU** | Unidad que traduce direcciones virtuales a físicas con la tabla de marcos. |
| **Page Fault** | Acceso a una página que no está en RAM; se trae desde el Swap. |
| **Dirty bit** | Indica que la página se modificó y hay que guardarla en el Swap antes de reemplazarla. |
| **FIFO / LRU** | Políticas de reemplazo: la página más antigua / la menos usada recientemente. |
| **E/S mapeada en memoria** | Los periféricos se usan leyendo y escribiendo direcciones de memoria reservadas. |
| **Qubit** | Unidad de información cuántica: superposición α\|0⟩ + β\|1⟩. |
| **Estado de Bell** | Estado entrelazado de dos qubits; al medirlos siempre coinciden. |
| **Gitflow / Kanban** | Forma de trabajo con ramas por tarea y Pull Requests / tablero de tarjetas por estado. |


## Guía práctica de caché, teclado, LCD y editor

L1I y L1D tienen una línea de 8 bytes cada una. L2 comparte 32 bytes entre instrucciones y datos. La etiqueta identifica la dirección física inicial de la línea. Con la caché vacía, buscar una instrucción en `00h` produce un miss en L1I y L2. Buscar después en `01h` produce un hit en L1I. Las escrituras usan write-through para actualizar la RAM y las copias en caché.

El teclado ocupa `1F0h–1F7h` y el LCD ocupa `1F8h–1FFh`. En **Demo E/S**, `IN AX, [KBD]` lee la primera letra de la cola y `OUT [LCD], AX` la muestra en el LCD.

Para crear un programa, abrí **Centro de Control → Editor → Nuevo**, escribí el código y tocá **Guardar → Ensamblar y ejecutar**. Cuando se cierre el editor, tocá **Ejecutar**.

[Ver el manual en español con capturas y ejemplos](docs/cache-io.md#guía-práctica-en-español)