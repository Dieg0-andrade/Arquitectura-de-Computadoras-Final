# Ensayo de defensa · Los Tigris (45 min)

Simulacro de la defensa real, siguiendo el **protocolo oficial del enunciado**:
- **Min 0–15 · Demostración práctica abierta:** portal bilingüe, videos con CC ES/EN, editor CRUD en el simulador (crear, editar, borrar y ejecutar con buses y cachés) y corrida de Qiskit.
- **Min 15–45 · Defensa individual:** cada uno justifica líneas exactas de código, explica la micro-palabra y la gestión de memoria, y hace una **modificación de código en vivo**. Además, cada uno tiene **5 puntos individuales de cuántica**.

> ⚠️ La interrogación es **individual sobre todo el proyecto**: el profe le puede preguntar a cualquiera por la micro-palabra, la memoria virtual o el qubit. Por eso en el ensayo **cada uno contesta también preguntas fuera de su módulo**.

---

## 0. Cómo se hace el ensayo (léanlo los 3)

- Por **Meet**, con la pantalla compartida y la cámara prendida. Si se puede, **con la ropa formal puesta**: también se evalúa.
- **Roles que rotan:** el que no está defendiendo hace de **profe** (lee las tarjetas de preguntas de la sección 3) y otro lleva el **cronómetro**.
- Regla del ensayo: **si alguien se traba más de 20 segundos, el "profe" lee la respuesta corta en voz alta y se sigue**. Se anota la pregunta para repasarla al final.
- Duración total: **45 min de simulacro + 10 min de repaso de errores**.

### Preparación (10 min antes)
| Quién | Qué tiene abierto |
|---|---|
| Dani | Portal (`dieg0-andrade.github.io/Arquitectura-de-Computadoras-Final`) · un video con CC · terminal con `python cuantica/bell_state.py` listo para correr |
| Diego | Hoja del equipo en Edición, **Centro de Control** abierto · el editor CRUD (botón **✎ EDITOR**) |
| Adrian | Hoja en la pestaña **Buses** · Apps Script en `SimuladorCompleto` · `docs/defensa-adrian.md` |
| Todos | El repo en GitHub (por si piden ver una línea exacta) |

---

## 1. Bloque A · Demostración (min 0–15)

| Min | Quién | 🖱️ Hace | 🎙️ Dice (idea) |
|---|---|---|---|
| 0:00–1:00 | **Adrian** | Presenta al equipo con el portal en pantalla | "Somos Los Tigris: simulador de CPU de 8 bits en Google Sheets con Apps Script, portal bilingüe, 16 videos y módulo cuántico en Qiskit." |
| 1:00–4:00 | **Dani** | Portal: cambia ES ↔ EN, recorre Equipo, Simulador, Videos y Enlaces. Abre **un video** y activa **CC en español y en inglés** | "El portal está en GitHub Pages en dos idiomas. Los 16 videos tienen subtítulos ES/EN y los `.srt` también están en el repo." |
| 4:00–10:00 | **Diego** | Editor CRUD: **crea** un programa (`MOV AX, 5` · `ADD AX, 3` · `HLT`), lo **guarda**, lo **ejecuta**, lo **edita** (`ADD` → `SUB`), lo vuelve a ejecutar y lo **borra** | "Así se crea, edita, ejecuta y borra un programa. Al ejecutar se ven los buses y la caché: el primer acceso es Miss y los siguientes son Hit." |
| 6:00–8:00 | **Adrian** (mientras Diego ejecuta) | Señala en la hoja **Buses** el paso actual | "En verde el componente que conduce y en gris los que están en High-Z. Abajo, los 30 bits de la micro-palabra de este paso." |
| 10:00–13:30 | **Dani** | Corre `python cuantica/bell_state.py`, muestra el circuito y el histograma | "H pone el qubit 0 en superposición y CNOT lo entrelaza con el qubit 1. En 1024 shots sale 00 y 11 cerca del 50 % cada uno, y nunca 01 ni 10." |
| 13:30–15:00 | **Adrian** | Tablero Kanban + *Insights → Network* | "Cada tarea fue una tarjeta con criterios de aceptación, una rama feature y un PR revisado por otro integrante." |

**Plan B si algo falla:** si el Python no corre, se muestran `cuantica/circuito.png` e `histograma.png` del repo. Si Apps Script tarda, usen **Avanzado → Ejecutar hasta HLT**.

---

## 2. Bloque B · Defensa individual (min 15–45)

Tres turnos de **10 minutos**, con este orden **dentro de cada turno**:

| Min del turno | Qué | Cómo |
|---|---|---|
| 0–2 | **Justificar líneas de código** | El "profe" elige un archivo de la persona; ella lo abre y explica 3 a 5 líneas |
| 2–4 | **Micro-palabra / memoria** | 2 tarjetas de la sección 3 (una de su módulo y una de otro) |
| 4–7 | **Modificación en vivo** | La de la sección 4, sin ayuda |
| 7–10 | **Cuántica (individual)** | 3 tarjetas de cuántica |

| Turno | Defiende | Hace de profe | Cronómetro |
|---|---|---|---|
| 15–25 | **Adrian** | Dani | Diego |
| 25–35 | **Diego** | Adrian | Dani |
| 35–45 | **Dani** | Diego | Adrian |

### Líneas que cada uno debe poder justificar
| Quién | Archivo y línea | Qué hace |
|---|---|---|
| Adrian | `MicroPalabra.gs` línea 123, `validarUnSoloEmisor` | Lanza error si hay más de un `En_` activo (regla tri-estado) |
| Adrian | `Bus.gs` línea 95 | Antes de mover un dato por el bus, valida la micro-palabra |
| Adrian | `UnidadControl.gs` líneas 31 y 54–56, `MAX_PASOS_INSTRUCCION` | Corta una instrucción que no termina en 50 micro-pasos |
| Adrian | `UnidadControl.gs` línea 314, `OPCODE_INVALIDO` | Opcode desconocido → error con dirección y valor; `AlertasCpu` lo pinta en rojo |
| Adrian | `MicroOperaciones.gs`, `busqueda()` y `planificar()` | Genera las micro-operaciones de cada instrucción a partir de la ISA |
| Dani | `MMU.gs` línea 57: `vpn = dirVirtual >> 5` y `offset = dirVirtual & 31` | Corta la dirección de 9 bits en página (4 bits) y desplazamiento (5 bits) |
| Dani | `MMU.gs` línea 154: `pfn * 32 + offset` | Arma la dirección física con el marco |
| Dani | `ManejadorFallos.gs`, `elegirVictima_` (línea 208) y `resolver` (línea 256) | Elige la víctima con FIFO o LRU; si está Dirty la guarda en Swap; trae la página y pone P = 1 |
| Dani | `Ensamblador.gs`, `ensamblar` (línea 42) | Dos pasadas: la 1.ª arma la tabla de etiquetas, la 2.ª genera los bytes |
| Dani | `cuantica/bell_state.py`, `build_bell_circuit` | `h(0)`, `cx(0, 1)`, `barrier()`, `measure` |
| Diego | `Cache.gs`, `acceder` (línea 52) y comentario de la línea 69 | L1 → L2 → RAM; si hay Hit en L1, L2 no cuenta ni Hit ni Miss |
| Diego | `Cache.gs`, `escribirCoherente_` (línea 132) | Write-through: la escritura va a L1D, L2 y RAM |
| Diego | `Editor.gs`: `crear` (148), `actualizar` (170), `borrar` (177), `ejecutar` (207) | Las 4 operaciones del CRUD |
| Diego | `Perifericos.gs` | Cola del teclado `1F0h–1F7h` y LCD `1F8h–1FFh` |

> Antes del ensayo, cada uno abre **sus** archivos y lee esas funciones en voz alta una vez.

---

## 3. Tarjetas de preguntas (el "profe" las lee)

Formato: **pregunta** → *respuesta corta esperada*.

### Micro-palabra y buses (para los 3)
1. **¿Cuántos bits tiene la micro-palabra y cómo se reparten?** → *30: 26 señales de 1 bit y 4 bits de ALU_op.*
2. **¿Qué diferencia hay entre `En_X` y `Ld_X`?** → *En_ pone el valor de X en el bus (conduce); Ld_ hace que X cargue lo que hay en el bus.*
3. **¿Qué bits se encienden en `MAR ← PC`?** → *En_PC y Ld_MAR (bits 29 y 26); todo lo demás en 0.*
4. **¿Qué es High-Z y por qué solo un `En_` por paso?** → *Alta impedancia: el buffer se desconecta. Dos emisores a la vez serían un cortocircuito; el simulador lo valida y se detiene con error.*
5. **¿Por qué la RAM no carga directo en AX?** → *Están en buses distintos (externo e interno); el MDR es el único puente.*
6. **¿Qué señales usa `IN AX, [KBD]`?** → *IO, Mem_R, En_KBD y Ld_MDR; después MDR → AX.*
7. **¿Cuáles son las 4 fases y qué pasa en la búsqueda?** → *Búsqueda, decodificación, ejecución y almacenamiento. Búsqueda: MAR ← PC, MDR ← RAM, IR ← MDR, PC + 1.*

### Memoria virtual (para los 3)
8. **¿Cuánta memoria virtual y física hay?** → *512 B virtuales (16 páginas de 32 B) y 256 B físicos (8 marcos).*
9. **Traduce la dirección virtual `103h` si la página 8 está en el marco 1.** → *VPN = 103h >> 5 = 8; offset = 3; física = 1 × 32 + 3 = 23h.*
10. **¿Qué pasa en un Page Fault?** → *Se elige un marco libre o una víctima (FIFO/LRU). Si la víctima está Dirty, se guarda en Swap. Se trae la página, P = 1 y se repite la micro-operación sin avanzar el PC.*
11. **¿Por qué la página 15 nunca se desaloja?** → *Es la de E/S: el teclado y el LCD tienen que estar siempre en el marco 7.*
12. **¿FIFO o LRU, cuál es mejor?** → *LRU suele fallar menos porque respeta la localidad temporal; FIFO es más simple. Se puede cambiar en vivo en la hoja TablaMarcos.*

### Caché y E/S (para los 3)
13. **¿Tamaños de la caché?** → *L1I 8 B, L1D 8 B y L2 32 B.*
14. **¿Por qué separar L1I y L1D?** → *Instrucciones y datos no se pisan y se alivia el cuello de botella de Von Neumann.*
15. **¿Qué es write-through?** → *Cada escritura va a la caché y también a la RAM; la RAM nunca queda vieja.*
16. **¿Por qué la E/S no pasa por la caché?** → *El teclado cambia sin que la CPU escriba: si estuviera en caché se leería un valor viejo.*
17. **¿Cómo se calcula el Hit Rate?** → *Hits / (Hits + Misses), por nivel.*

### Cuántica (individual, 5 puntos cada uno)
18. **¿Qué diferencia hay entre un bit y un qubit?** → *El bit es 0 o 1. El qubit es α|0⟩ + β|1⟩ con |α|² + |β|² = 1; al medirlo sale 0 con probabilidad |α|² y 1 con |β|².*
19. **¿Qué hace la compuerta H sobre |0⟩?** → *Lo lleva a (|0⟩ + |1⟩)/√2: superposición con 50 % y 50 %. Matriz 1/√2 · [[1, 1], [1, −1]].*
20. **¿Qué hace CNOT y por qué queda entrelazado?** → *Invierte el qubit objetivo si el de control vale 1. Con el control en superposición queda (|00⟩ + |11⟩)/√2: no se puede escribir como producto de dos qubits sueltos.*
21. **¿Por qué nunca sale 01 ni 10?** → *El estado de Bell solo tiene amplitud en 00 y 11; medir un qubit fija el otro.*
22. **¿Qué es una compuerta unitaria?** → *U†U = I: conserva la norma y es reversible. La medición no es unitaria: colapsa el estado.*
23. **¿Qué son T₁ y T₂?** → *T₁: tiempo en que |1⟩ decae a |0⟩. T₂: tiempo en que se pierde la fase. T₂ ≤ 2T₁.*
24. **¿Por qué un transmón necesita 10–15 mK?** → *A ~5 GHz la energía del qubit es tan pequeña que el calor lo excitaría solo, y el superconductor necesita frío extremo. Se usa un refrigerador de dilución.*
25. **Transmones frente a iones atrapados.** → *Transmones: puertas rápidas (ns), coherencia de µs, criogenia. Iones: coherencia de segundos, puertas lentas (µs), vacío y láseres.*
26. **¿Cómo trabajan juntas la CPU y la QPU?** → *La CPU arma y transpila el circuito; la electrónica lo convierte en pulsos de microondas; la QPU los aplica y se mide; la CPU junta los 1024 shots en un histograma.*
27. **¿Por qué el estado de Bell real no da 50/50 exacto?** → *Por la decoherencia y los errores de puerta y de lectura.*

---

## 4. Modificaciones de código en vivo (practicar cada una 2 veces)

| Quién | Cambio | Resultado esperado |
|---|---|---|
| **Adrian** | En `ISA.gs` agregar la instrucción `XOR BX, BX` (opcode `38h`); las instrucciones están en `docs/defensa-adrian.md` | BX = 0, ZF = 1; la prueba "101 variantes" falla y lo detecta |
| **Diego** | En `ISA.gs`, debajo de `BX ← NOT BX`, agregar:<br>`{ opcode: 0x39, mnemonico: 'OR', operandos: 'BX, AX', bytes: 1, modo: 'registro', destino: 'BX', origen: 'AX', alu: 'OR', descripcion: 'BX ← BX OR AX' },`<br>Probar con `MOV AX, 0Fh` · `MOV BX, 0F0h` · `OR BX, AX` · `HLT` en el editor CRUD | BX = FFh; en la micro-palabra, ALU_op = `0111` |
| **Dani** | En `bell_state.py`, después de `circuit.cx(0, 1)`, agregar `circuit.x(1)` y volver a correr | Ahora salen **01 y 10** (estado Ψ⁺), y nunca 00 ni 11 |
| **Dani** (plan B) | En la hoja **TablaMarcos**, cambiar la política de **FIFO** a **LRU** y correr *Accesos dispersos* | Cambia la página víctima y los contadores |

**Después de cada cambio:** `Ctrl + Z` y guardar, para que la hoja vuelva a pasar todas las pruebas (308/308).

---

## 5. Al terminar (10 min)

1. Cada uno lee en voz alta las preguntas en las que se trabó y el equipo las responde juntos.
2. Se repiten **las 3 modificaciones en vivo** de una vez, cronometradas: **menos de 3 minutos cada una**.
3. Último repaso para todos: **pregunta 3** (`MAR ← PC`), **pregunta 9** (traducir `103h`) y **pregunta 20** (CNOT y entrelazamiento).
4. Adrian mueve **#34** a Done, y Diego y Dani mueven **#36** y **#35**. Comentario en cada issue:
   > Ensayo cronometrado de 45 min hecho el 8/12 por Meet: demo del portal, videos con CC, editor CRUD y Qiskit (0–15) y defensa individual con preguntas y cambio de código en vivo (15–45).

### Para el día de la defensa
- [ ] Los 3 **uniformados**.
- [ ] Hoja en Edición, región Estados Unidos, Centro de Control abierto.
- [ ] Python con `qiskit`, `qiskit-aer` y `matplotlib` instalados en la compu que se va a usar.
- [ ] Portal, repo, tablero y YouTube abiertos en pestañas.
- [ ] No dejar ningún cambio de código guardado antes de entrar.
