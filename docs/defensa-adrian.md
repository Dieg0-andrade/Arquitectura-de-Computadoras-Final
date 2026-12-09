# Ensayo de defensa de Adrian (#34)

Criterio de aceptación de la tarjeta: **ensayo cronometrado de 45 min con el equipo**, **explicar cada bit de la micro-palabra** y hacer **en vivo un cambio de una instrucción en `ISA.gs` o `UnidadControl.gs`**.

Cómo leer: 🖱️ **HACER** es lo que haces en pantalla · 🎙️ **DECIR** es lo que dices en voz alta.

---

## 0. Checklist antes de entrar

- [ ] Hoja del equipo abierta en **Edición**, región **Estados Unidos**, Centro de Control abierto (*Simulador CPU → ▶ Abrir Centro de Control*).
- [ ] Una pestaña con **Apps Script** abierto (*Extensiones → Apps Script*), en el archivo `SimuladorCompleto`.
- [ ] Pestañas: repo (*Insights → Network*), tablero Kanban, portal y el canal de YouTube.
- [ ] Velocidad del Centro de Control en **300 ms**, modo **instrucción**.
- [ ] Este documento en el celular.

---

## 1. Mis partes de la exposición

| Tema | Hoja / pestaña | Qué mostrar |
|---|---|---|
| Arquitectura y ciclo de instrucción | CPU + Centro de Control | Von Neumann, registros, 4 fases, búsqueda paso a paso |
| Buses, tri-estado y micro-palabra | Buses + Log | Quién conduce (verde), High-Z (gris), 30 bits, regla de oro |
| UX nueva (observaciones 1 y 2 del docente) | Centro de Control + Tablero | Todo desde un solo panel, estilo unificado, alertas en rojo |
| Hardware cuántico | `docs/cuantica.md` | Transmones vs iones, T₁/T₂, CPU + QPU |
| Kanban y Gitflow | GitHub | Tablero, rama → commit → PR con `Closes #N` → revisión |

### Demo rápida (2 min)
1. 🖱️ Centro de Control → **Bucle aritmetico AX-DX** → **⤓ CARGAR** → **↺ REINICIAR**.
2. 🖱️ **▶| PASO** ×4 en la hoja **Buses**.
   🎙️ "MAR ← PC: solo el PC conduce, en verde; todo lo demás está en High-Z. MDR ← RAM: se enciende el bus externo y Read = 1. IR ← MDR: el MDR es el puente entre los dos buses. PC + 1: nadie conduce, el incremento no usa el bus."
3. 🖱️ **Simulador CPU → Avanzado → Ejecutar hasta HLT** → **✓ VERIFICAR** → `PASS` (AX = DX = 0Ch).

---

## 2. Cada bit de la micro-palabra (30 bits)

**Regla:** `En_` = **pone** su valor en el bus (conduce) · `Ld_` = **carga** lo que hay en el bus · **como máximo un `En_` por paso** (si no, `validarUnSoloEmisor` detiene la CPU con error antes de ejecutar).

| Bit | Señal | Qué hace | Ejemplo |
|---:|---|---|---|
| 29 | `En_PC` | PC conduce al bus interno | `MAR ← PC` |
| 28 | `Ld_PC` | PC carga del bus | salto tomado: `PC ← MDR` |
| 27 | `Inc_PC` | PC + 1 con su propio incrementador (sin bus) | después de leer cada byte |
| 26 | `Ld_MAR` | MAR carga; su salida maneja el bus de direcciones | `MAR ← PC`, `MAR ← MDR` |
| 25 | `Mem_R` | línea **Read** del bus de control | toda lectura |
| 24 | `Mem_W` | línea **Write** del bus de control | `STORE`, `OUT` |
| 23 | `Ld_MDR` | MDR carga (del bus interno o del externo) | `MDR ← RAM` |
| 22 | `En_MDR` | MDR conduce | `IR ← MDR`, `PC ← MDR` |
| 21 | `En_RAM` | la RAM pone `RAM[MAR]` en el bus externo | toda lectura de memoria |
| 20 | `Ld_IR` | IR carga el opcode | búsqueda, paso 3 |
| 19 | `En_IR` | IR conduce (reservado, no se usa) | — |
| 18 | `En_ALU` | el resultado de la ALU conduce | `AX ← RESULTADO` |
| 17 | `Ld_REN1` | entrada A de la ALU carga | `REN1 ← AX` |
| 16 | `Ld_REN2` | entrada B de la ALU carga | `REN2 ← BX` |
| 15 | `Ld_FLAGS` | se actualizan ZF, CF y SF | todo paso de ALU (también CMP) |
| 14–7 | `Ld_AX` `En_AX` `Ld_BX` `En_BX` `Ld_CX` `En_CX` `Ld_DX` `En_DX` | cargar / conducir cada registro | según la instrucción |
| 6 | `En_KBD` | la cola del teclado conduce al bus externo | `IN` |
| 5 | `Ld_LCD` | el buffer del LCD carga | `OUT` |
| 4 | `IO` | el acceso va a E/S y no a la RAM | `IN`, `OUT` |
| 3–0 | `ALU_op` | `0001` ADD · `0010` SUB · `0011` INC · `0100` DEC · `0101` CMP · `0110` AND · `0111` OR · `1000` XOR · `1001` NOT · `0000` ninguna | paso de ALU |

**Para memorizar:**
- `MAR ← PC` = bits 29 y 26 → `1001 0000 0000 0000 0000 0000 0000 00`
- `MDR ← RAM` = `Mem_R` + `En_RAM` + `Ld_MDR`
- `IN AX, [KBD]` (paso de E/S) = `IO` + `Mem_R` + `En_KBD` + `Ld_MDR`
- `OUT [LCD], AX` = `IO` + `Mem_W` + `En_MDR` + `Ld_LCD`
- Un salto **no tomado** = palabra vacía: todo en High-Z.

---

## 3. Cambio de código en vivo (lo pide la tarjeta)

Los dos cambios ya los **probé** en una copia del proyecto: funcionan y las pruebas pasan. La única prueba que falla es *"la ISA tiene 101 variantes"*, y **eso es bueno mostrarlo**: la prueba detecta que la ISA cambió.

### Nivel 1 · Instrucción nueva en `ISA.gs` (1 línea, ~2 min)

`XOR BX, BX` → pone BX en cero (y ZF = 1). No hace falta tocar la Unidad de Control: las micro-operaciones se generan solas a partir de la tabla.

1. 🖱️ En Apps Script, `Ctrl + F` → busca `BX ← NOT BX`.
2. 🖱️ Al final de esa línea, **Enter** y pega:
   ```js
   { opcode: 0x38, mnemonico: 'XOR',   operandos: 'BX, BX',   bytes: 1, modo: 'registro',  destino: 'BX',  origen: 'BX',   alu: 'XOR', descripcion: 'BX ← 0 (BX XOR BX)' },
   ```
3. 🖱️ `Ctrl + S`. Vuelve a la hoja, pestaña **Código**, escribe:
   ```
   MOV BX, 7
   XOR BX, BX
   HLT
   ```
4. 🖱️ Centro de Control → programa **"Programa de la hoja Código"** → **⤓ CARGAR** → **▶| PASO** hasta el `XOR`.
   🎙️ "La ISA es la única fuente de verdad: el ensamblador y el decodificador la leen. Agregué una fila con un opcode libre, el 38h, y la UC genera sola las micro-operaciones: REN1 ← BX, REN2 ← BX, la ALU con ALU_op = 1000 (XOR) y Ld_FLAGS, y después BX ← RESULTADO. BX queda en 0 y ZF en 1."

### Nivel 2 · Salto nuevo `JC` (3 cambios, ~4 min), si piden algo de la Unidad de Control

`JC dir` = salta si hay acarreo (CF = 1).

1. 🖱️ `Ctrl + F` → `Si ZF = 0: PC ← dir' }` → agrega **una coma** al final de esa línea, **Enter** y pega:
   ```js
   { opcode: 0x43, mnemonico: 'JC',    operandos: 'dir',      bytes: 2, modo: 'absoluto',  destino: null,  origen: 'DIR', alu: null,  descripcion: 'Si CF = 1: PC ← dir' }
   ```
2. 🖱️ `Ctrl + F` → `if (m === 'JNZ')` → debajo de esa línea pega:
   ```js
   if (m === 'JC')  { ops.push({ fase: E, tipo: 'salto', bandera: 'CF', valor: 1 }); return ops; }
   ```
3. 🖱️ `Ctrl + F` → `const SALTOS = ['JMP', 'JZ', 'JNZ'];` → cámbialo por:
   ```js
   const SALTOS = ['JMP', 'JZ', 'JNZ', 'JC'];
   ```
4. 🖱️ `Ctrl + S`. En la hoja **Código**:
   ```
   MOV AX, 0FFh
   ADD AX, 1
   JC fin
   MOV BX, 9
   fin: HLT
   ```
   🎙️ "FFh + 1 desborda: AX = 00, CF = 1, así que JC salta y BX no se carga. Si cambio FFh por 01h, CF = 0: la micro-palabra del salto queda vacía, todo en High-Z, y BX vale 9."

### Después de la demo
🖱️ En Apps Script, `Ctrl + Z` hasta dejarlo como estaba → `Ctrl + S`. Así la hoja vuelve a pasar 308/308.

### Plan B (si no quieren que toques el código)
- **Cambiar una instrucción del programa:** en la hoja Código escribe `MOV AX, 5` · `ADD AX, 3` · `HLT` → CARGAR → Ejecutar hasta HLT → AX = 08h. Cambia `ADD AX, 3` por `SUB AX, 3` → CARGAR otra vez → AX = 02h.
- **Provocar un error:** una línea con `MOV EX, 1` → el ensamblador marca la línea en rojo con el motivo.
- **Opcode inválido:** escribir `FF` en una celda de la RAM donde vaya a pasar el PC → la CPU se detiene y marca IR, ESTADO y la celda en rojo.

---

## 4. Preguntas probables

**Ciclo y buses**
- *¿Qué es High-Z?* Alta impedancia: el buffer se "desconecta" del bus, ni 0 ni 1, para no interferir con quien conduce.
- *¿Por qué solo un `En_` por paso?* Dos salidas con valores distintos en el mismo cable = cortocircuito (contención). El simulador lo valida en cada palabra antes de ejecutarla.
- *¿Por qué la RAM no escribe directo en AX?* Están en buses distintos: AX en el interno y la RAM en el externo. El MDR es el único conectado a los dos.
- *¿Cuello de botella de Von Neumann?* Instrucciones y datos usan el mismo camino (MAR/MDR): un `LOAD` hace 3 accesos a memoria y 11 micro-pasos.
- *¿Para qué sirve NOP?* Recorre las 4 fases sin usar la ALU ni el bus: consume un ciclo de instrucción (útil para esperas y alineación).
- *¿Qué pasa con un opcode que no existe?* La UC lanza `OPCODE_INVALIDO` y `AlertasCpu` pinta en rojo el IR, el ESTADO y la celda de la RAM.
- *¿Y un bucle infinito?* Límite de 50 micro-pasos por instrucción; si se pasa, error claro.

**Observaciones del docente (qué cambiamos)**
- *Diseño:* guía de estilo única (`ESTILO` en `Configuracion.gs`): colores por unidad, fuente monoespaciada para hex, bandas de título, hojas técnicas ocultas.
- *UX:* **un solo Centro de Control** para cargar, ejecutar, ver estado, teclado y verificar; botones de demo; el tablero resume micro-palabra, buses, caché y fallos de página.
- *Pruebas completas:* 308 pruebas, incluidas 3 de punta a punta que corren cada programa del catálogo hasta HLT y verifican registros, caché y memoria virtual.
- *Documentación:* README ES/EN con inicio rápido, tabla de micro-palabra, traza de `LOAD`, problemas frecuentes y glosario.

**Hardware cuántico**
- *T₁ y T₂:* T₁ = tiempo en que |1⟩ decae a |0⟩ (pierde energía); T₂ = tiempo en que se pierde la fase. T₂ ≤ 2T₁.
- *Transmones:* circuito superconductor con unión Josephson, controlado con pulsos de microondas, a ~15–20 mK en un refrigerador de dilución. Puertas rápidas (decenas de ns), coherencia de decenas a cientos de µs.
- *Iones atrapados:* iones en una trampa de Paul, controlados con láser, en ultra alto vacío. Coherencia de segundos, puertas lentas (10–100 µs).
- *¿La QPU reemplaza a la CPU?* No: es un coprocesador, como una GPU. La CPU arma y transpila el circuito, la electrónica lo convierte en pulsos, la QPU los aplica, y la CPU junta los 1024 *shots* en el histograma.
- *¿Por qué el Bell real no da 50/50 exacto?* Decoherencia y errores de lectura: aparecen algunos 01 y 10.

**Gitflow y Kanban**
- Una rama por tarea `feature/<nombre>/<módulo>`, commits semánticos (`feat`, `fix`, `docs`, `test`, `refactor`), PR con `Closes #N` y revisión de otro integrante antes del merge.
- Tablero con Backlog · To Do · In Progress · In Review · Done; límite WIP, lead time y flujo continuo.

---

## 5. Datos para tener a mano

| Dato | Valor |
|---|---|
| Instrucciones | 101 (incluye NOP 01h y 8 de E/S) |
| Micro-palabra | 30 bits = 26 señales + ALU_op de 4 |
| Memoria | 512 B virtuales (16 páginas × 32 B) · 256 B físicos (8 marcos) |
| Caché | L1I 8 B · L1D 8 B · L2 32 B · write-through |
| E/S | Teclado `1F0h–1F7h` · LCD `1F8h–1FFh` · página 15 fija en el marco 7 |
| Pruebas | 308 |
| Videos | 16 (8 pares), canal @LosTigris, subtítulos ES/EN |

---

## 6. Ensayo cronometrado (para cerrar la tarjeta)

- [ ] Ensayo de 45 min con Diego y Dani, con cronómetro.
- [ ] Expliqué la tabla de bits sin leerla (al menos `MAR ← PC`, `MDR ← RAM`, `IN` y `OUT`).
- [ ] Hice el cambio del **Nivel 1** en vivo y lo deshice.
- [ ] Cada uno respondió 3 preguntas del otro.

Después: mueve **#34** a **Done** y comenta en la issue: *"Ensayo cronometrado de 45 min hecho el 8/12 con el equipo; cambio en vivo de `ISA.gs` (XOR BX, BX) practicado."*
