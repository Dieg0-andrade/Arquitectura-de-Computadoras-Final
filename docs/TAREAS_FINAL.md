# Tareas del Examen Final — plan del 2/12 al 8/12/2026

> **Para Diego:** cada tarjeta de abajo es un issue. Pega el **título en inglés** como título del issue y el resto como descripción. Asígnalo a la persona indicada, ponle la etiqueta del módulo y el milestone **"Final"**, y agrégalo al tablero (Backlog · To Do · In Progress · In Review · Done).
> **Para todos:** cada tarjeta = 1 rama `feature/<nombre>/<modulo>` creada desde el issue + 1 PR con `Closes #N`, revisado por otro integrante. Mueve tu tarjeta **el mismo día** en que avanzas.
> Contexto completo: `CONTEXTO_FINAL.md`.

## Tarjeta ↔ issue en GitHub

Repo: `Dieg0-andrade/Arquitectura-de-Computadoras-Final`. En el PR se usa el número del **issue** (`Closes #N`), no el de la tarjeta.

| Issue | Tarjeta | Issue | Tarjeta | Issue | Tarjeta |
|---|---|---|---|---|---|
| #3 | DG-00 | #15 | DN-05 | #27 | AD-06 |
| #4 | AD-01 | #16 | AD-04 | #28 | DN-06 |
| #5 | DN-01 | #17 | DG-05 | #29 | DG-07 |
| #6 | DG-01 | #18 | DG-06 | #30 | AD-10 |
| #7 | DN-02 | #19 | AD-05 | #31 | DG-10 |
| #8 | AD-02 | #20 | AD-07 | #32 | DN-10 |
| #9 | DN-03 | #21 | AD-08 | #33 | DN-09 |
| #10 | DG-02 | #22 | DG-08 | #34 | AD-11 |
| #11 | AD-03 | #23 | DN-07 | #35 | DN-11 |
| #12 | DG-03 | #24 | DG-09 | #36 | DG-11 |
| #13 | DG-04 | #25 | DN-08 | — | AD-12 (falta crear el issue) |
| #14 | DN-04 | #26 | AD-09 | | |

## Calendario

| Día | Fecha | Objetivo del día | Hito |
|---|---|---|---|
| 1 | Mié 2/12 (hoy) | Repo público, tablero cargado, auditoría de errores, arranque de Qiskit | Tareas creadas |
| 2 | Jue 3/12 | Arreglos de base: estilo, persistencia del editor, alertas de memoria | — |
| 3 | Vie 4/12 | Centro de Control, editor CRUD, demos, pruebas de punta a punta, portal base | **Integración 1 (noche)** |
| 4 | Sáb 5/12 | Pulido visual de cada módulo, teoría cuántica. **Grabar videos teóricos** | — |
| 5 | Dom 6/12 | README y docs con capturas, corrección de errores | **Integración 2 = CONGELAR simulador (noche)** |
| 6 | Lun 7/12 | **Grabar videos prácticos**, subtítulos, portal completo, diapositivas | **Ensayo cronometrado de 45 min (noche)** |
| 7 | Mar 8/12 | Colchón: verificar enlaces, solo correcciones, **entregar** | Cierre |

Reglas del calendario:
- Si una tarea se atrasa, **se avisa en el grupo ese mismo día**.
- Desde el lunes 7/12 no se agregan funciones nuevas al simulador.
- Los guiones de los videos teóricos se escriben entre el jueves y el viernes, en los ratos libres.

## Resumen por persona

| Adrian | Dani | Diego |
|---|---|---|
| AD-01 Auditoría CPU/buses (D1) | DN-01 Auditoría memoria virtual (D1) | DG-00 Repo público + Pages + tablero (D1) |
| AD-02 Guía de estilo + tablero de la hoja (D2) | DN-02 Script Qiskit (D1–D2) | DG-01 Auditoría caché/E/S/catálogo (D1) |
| AD-03 Centro de Control + velocidad (D3) | DN-03 Alertas de memoria y ensamblador (D2) | DG-02 Persistencia del editor (D2) |
| AD-04 Vista micro-palabra + alerta de opcode (D4) | DN-04 Pruebas de punta a punta (D3) | DG-03 Interfaz del editor CRUD (D3) |
| AD-05 Hardware cuántico (D4) | DN-05 Portal base + ES/EN (D3–D4) | DG-04 Botones de demo + 3 programas (D3) |
| AD-06 README esqueleto + CPU/buses/ISA (D5) | DN-06 Docs de memoria virtual (D5) | DG-05 Pulido visual caché y E/S (D4) |
| AD-07 Videos par 1 (D4/D6) | DN-07 Videos par 4 (D4/D6) | DG-06 Teoría cuántica (D4) |
| AD-08 Videos par 2 (D4/D6) | DN-08 Video 6 teórico + par 8 (D4/D6) | DG-07 Docs caché/E/S/editor (D5) |
| AD-09 Videos par 7 (D4/D6) | DN-09 Portal completo (D6) | DG-08 Videos par 3 (D4/D6) |
| AD-10 Integración, congelado y entrega (D5–D7) | DN-10 Diapositivas de defensa (D6) | DG-09 Videos par 5 (D4/D6) |
| AD-11 Ensayo de defensa (D6) | DN-11 Ensayo de defensa (D6) | DG-10 Video 6 práctico (D6) |
| AD-12 Canal de YouTube del equipo (D1) | | DG-11 Ensayo de defensa (D6) |

---

## Tarjetas de Adrian

### AD-01 · Audit and fix technical debt in CPU, bus and control unit modules
- **Asignado:** Adrian · **Día:** 1 (mié 2/12) · **Etiqueta:** cpu-buses
- **Para:** el simulador consolidado. **Por qué:** el enunciado exige corregir todas las observaciones del P1 y el P2 (punto 2.7).
- **Detalles:** revisar `Registros`, `ISA`, `UnidadControl`, `MicroOperaciones`, `Bus`, `MicroPalabra` y `VistaBuses`. Anotar en `docs/deuda-tecnica.md` cada error conocido y corregir los rápidos. Los grandes pasan a la tarea que corresponda.
- **Criterios de aceptación:** `docs/deuda-tecnica.md` con la sección CPU/buses; todas las pruebas pasan; ningún programa del catálogo se cuelga en la parte de la CPU.

### AD-02 · Create a unified style guide and redesign the main dashboard sheet
- **Asignado:** Adrian · **Día:** 2 (jue 3/12) · **Etiqueta:** ux · **Archivos:** `Configuracion.gs`, `Libro.gs` (compartidos, avisar)
- **Para:** corregir la observación 1 (la hoja no era atractiva).
- **Detalles:** constantes `ESTILO` (colores, fuentes, tamaños) en `Configuracion.gs`. Hoja principal con encabezado (logo, equipo, UCB, cátedra), paneles con marco y título en una grilla (CPU, Buses y micro-palabra, Caché, RAM, Tabla de marcos, Teclado/LCD, Log), sin cuadrícula, hex en fuente monoespaciada, leyenda de colores fija. Ocultar las hojas técnicas.
- **Criterios de aceptación:** después de *Preparar libro* se ve todo el sistema en una sola hoja sin desplazarse de lado (en pantalla de 1366 px o más); ningún módulo usa colores fuera de `ESTILO`; captura de antes y después en el PR.

### AD-03 · Build the Control Center panel with Step, Instruction, Run, Pause, Reset and speed
- **Asignado:** Adrian · **Día:** 3 (vie 4/12) · **Etiqueta:** ux · **Archivos:** `Panel.html`, `Principal.gs`
- **Para:** corregir la observación 2 (había que ir a muchos lugares).
- **Detalles:** panel lateral con selector de programa, Cargar, Step (un micro-paso), Instrucción completa (las 4 fases), Run hasta HLT con temporizador del cliente (para no superar los 6 min de Apps Script), Pause, Reset limpio y velocidad (deslizador de 100 a 2000 ms). Muestra la fase actual y el PC. Deja botones para "Editor" (abre la ventana de Diego) y "Demos" (los conecta Diego).
- **Criterios de aceptación:** se puede ejecutar cualquier programa del catálogo de principio a fin sin salir del panel; Pause detiene y Run continúa; Reset deja registros, cachés, tabla y LCD en el estado inicial; cero timeouts con Run a la velocidad mínima.

### AD-04 · Animate the control word and tri-state buffers and add the unknown-opcode alert
- **Asignado:** Adrian · **Día:** 4 (sáb 5/12) · **Etiqueta:** cpu-buses
- **Para:** criterio G4 ("micro-palabra animada, buffers tri-estado exactos").
- **Detalles:** en cada micro-paso, los bits activos de la micro-palabra se encienden con color y los inactivos quedan en gris. Cada buffer se ve como "conduce" (verde) o High-Z (gris). Bus interno y externo separados. Un opcode desconocido detiene la ejecución con un mensaje en pantalla que indica la dirección y el valor.
- **Criterios de aceptación:** prueba que verifica un solo `En_*` activo por micro-paso en los 3 programas; prueba de opcode desconocido; captura en el PR.

### AD-05 · Write the quantum hardware and hybrid architecture section
- **Asignado:** Adrian · **Día:** 4 (sáb 5/12) · **Etiqueta:** cuantica
- **Detalles:** `docs/cuantica.md`, sección *Hardware*: transmones frente a iones atrapados, T₁ y T₂, refrigerador de dilución a 10–15 mK, CPU anfitriona clásica que manda pulsos de microondas a la QPU, y comparación con Von Neumann (una tabla). Versión en español y en inglés.
- **Criterios de aceptación:** sección bilingüe con fuentes citadas; una tabla comparativa Von Neumann frente a cuántica.

### AD-06 · Write the bilingual README skeleton with CPU, bus, ISA and control word sections
- **Asignado:** Adrian · **Día:** 5 (dom 6/12) · **Etiqueta:** docs · **Archivos:** `README.md`, `README_EN.md`
- **Para:** corregir la observación 3 y el criterio G2.
- **Detalles:** índice, inicio rápido en 5 pasos, enlace a la hoja (`.../copy`), enlace al portal, diagrama Mermaid de la arquitectura, tabla completa de la ISA con opcodes en hex y modos de direccionamiento, micro-palabra bit a bit (señal, de dónde a dónde, cuándo se activa), traza completa de `MOV AX,[10h]` micro-paso por micro-paso, problemas frecuentes y glosario. Deja los huecos marcados para las secciones de Dani y Diego.
- **Criterios de aceptación:** los dos README tienen el mismo contenido; Mermaid se ve bien en GitHub; capturas en `docs/img/`.

### AD-07 / AD-08 / AD-09 · Record video pair 1 / 2 / 7 with ES/EN captions
- **Asignado:** Adrian · **Día:** teórico sáb 5/12, práctico lun 7/12 · **Etiqueta:** videos
- **Par 1:** Von Neumann, registros y las 4 fases → práctico: una instrucción aritmética paso a paso.
- **Par 2:** buses, High-Z y micro-palabra → práctico: transferencias por bus con buffers activos frente a High-Z.
- **Par 7:** Kanban (límite WIP, lead time) y Gitflow (main, develop, feature, commits semánticos, revisión) → práctico: el tablero en GitHub Projects y la terminal Git (rama, PR, merge).
- **Criterios de aceptación (cada par):** 2 videos de ≤ 5:00, con título, expositor visible, pistas CC ES y EN revisadas, subidos al **canal del equipo** en la lista de reproducción de su par, `.srt` en `videos/subtitulos/` y enlaces enviados a Dani para el portal.

### AD-12 · Create the team YouTube channel with managers and playlists
- **Asignado:** Adrian · **Día:** 1 (mié 2/12) · **Etiqueta:** videos
- **Detalles:** canal con el nombre del equipo (cuenta de marca, para que tenga varios administradores). Logo, banner y descripción en ES/EN con la UCB y la cátedra. Diego y Dani como administradores. Ocho listas de reproducción, una por par ("Par 1 — Von Neumann…"), y una plantilla de título: `[Par N · Teoría|Práctica] Tema — Equipo`.
- **Criterios de aceptación:** los tres pueden subir videos al canal desde su propia cuenta; las 8 listas están creadas; el enlace del canal está en el README y en el portal.

### AD-10 · Final integration, freeze main and verify all delivery links
- **Asignado:** Adrian · **Día:** 5 a 7 (dom 6 a mar 8/12) · **Etiqueta:** integracion
- **Detalles:** integración del domingo a la noche (pegar `dist/` en la hoja del equipo, *Preparar libro*, todas las pruebas). Congelar `main`. El martes, verificar uno por uno los enlaces del README y del portal (hoja `/copy`, repo, Kanban, 16 videos, diapositivas, Qiskit).
- **Criterios de aceptación:** todas las pruebas pasan en la hoja real; todos los PRs mergeados; todas las tarjetas en Done; lista de enlaces verificada en `docs/entrega.md`.

### AD-11 · Rehearse defense: control word, buses and live code change
- **Asignado:** Adrian · **Día:** 6 (lun 7/12, noche)
- **Criterios de aceptación:** ensayo cronometrado de 45 min con el equipo; sabe explicar cada bit de la micro-palabra y hace en vivo un cambio de una instrucción en `ISA.gs` o `UnidadControl.gs`.

---

## Tarjetas de Dani

### DN-01 · Audit and fix technical debt in virtual memory modules
- **Asignado:** Dani · **Día:** 1 (mié 2/12) · **Etiqueta:** memoria
- **Detalles:** revisar `MMU`, `TablaMarcos`, `Swap`, `ManejadorFallos`, `VistaRam` y `Ensamblador`. Agregar la sección de memoria a `docs/deuda-tecnica.md` y corregir los errores rápidos.
- **Criterios de aceptación:** sección en `docs/deuda-tecnica.md`; el programa 3 (estrés de memoria) llega a HLT sin errores.

### DN-02 · Implement the Bell state circuit in Qiskit with a 1024-shot histogram
- **Asignado:** Dani · **Día:** 1–2 (mié 2 y jue 3/12) · **Etiqueta:** cuantica · **Archivos:** `cuantica/`
- **Detalles:** `bell_state.py` comentado en español: 2 qubits, H(q0), CNOT(q0→q1), barrera, medición, AerSimulator con 1024 shots. Imprime los conteos y guarda `circuito.png` y `histograma.png`. Agregar `requirements.txt` (qiskit, qiskit-aer, matplotlib) y un `cuantica/README.md` con cómo ejecutarlo.
- **Criterios de aceptación:** se ejecuta con `python bell_state.py` en una instalación limpia; P(00) y P(11) ≈ 50 %, P(01) = P(10) = 0; las dos imágenes generadas quedan en el repo.

### DN-03 · Add clear alerts for out-of-range memory access and assembler errors
- **Asignado:** Dani · **Día:** 2 (jue 3/12) · **Etiqueta:** memoria · **Archivos:** `AccesoMemoria.gs` (compartido, avisar), `MMU.gs`, `Ensamblador.gs`
- **Detalles:** un acceso fuera de 000h–1FFh o una página inválida detiene la ejecución con un mensaje en pantalla y resalta la celda. Los errores del ensamblador muestran el número de línea y el motivo.
- **Criterios de aceptación:** pruebas de dirección fuera de rango y de sintaxis inválida; cero errores sin capturar.

### DN-04 · Add end-to-end tests that run every catalog program until HLT
- **Asignado:** Dani · **Día:** 3 (vie 4/12) · **Etiqueta:** pruebas · **Archivos:** `src/pruebas/PruebasPuntaAPunta.gs`, `EjecutorPruebas.gs` (compartido)
- **Para:** corregir la observación 2 (las pruebas no recorrían el ciclo completo).
- **Detalles:** por cada programa del catálogo: cargar, ejecutar hasta HLT y verificar el estado final (registros, flags, contadores de Hit/Miss, fallos de página y texto del LCD con una entrada de teclado simulada).
- **Criterios de aceptación:** 3 pruebas de punta a punta registradas en "Ejecutar todas"; pasan en `probar-local.js` y en la hoja real.

### DN-05 · Build the GitHub Pages portal skeleton with an ES/EN language toggle
- **Asignado:** Dani · **Día:** 3–4 (vie 4 y sáb 5/12) · **Etiqueta:** portal · **Archivos:** `web/`, `.github/workflows/pages.yml`
- **Detalles:** HTML, CSS y JS puros, responsive. Secciones: Inicio (membrete UCB, cátedra Ing. Paulo César Loayza Carrasco, logo), Equipo, Simulador, Documentación, Videos, Cuántica, Enlaces. Los textos van en `i18n/es.json` y `i18n/en.json`, y el botón ES/EN cambia el idioma sin recargar y recuerda la elección. Workflow de Actions que publica `web/`.
- **Criterios de aceptación:** el sitio está publicado en `https://dieg0-andrade.github.io/<repo>/`; se ve bien en el celular; el botón ES/EN cambia todo el texto.

### DN-06 · Document virtual memory in Spanish and English with memory maps
- **Asignado:** Dani · **Día:** 5 (dom 6/12) · **Etiqueta:** docs
- **Detalles:** secciones en ambos README y `docs/memoria-virtual.md`: mapa físico (8 marcos) y virtual (16 páginas, código y datos, página 15 de E/S), traducción con un ejemplo numérico, tabla de marcos bit por bit, FIFO frente a LRU, Page Fault paso a paso con capturas y cómo probarlo en la hoja.
- **Criterios de aceptación:** mapas en tabla o Mermaid; al menos un ejemplo de traducción y uno de desalojo con Dirty = 1; las dos versiones de idioma con el mismo contenido.

### DN-07 · Record video pair 4 (virtual memory and page fault) with ES/EN captions
- **Asignado:** Dani · **Día:** teórico sáb 5/12, práctico lun 7/12 · **Etiqueta:** videos
- **Detalles:** el teórico cubre 16 páginas frente a 8 marcos, la tabla (P, Dirty) y el swap. El práctico provoca un Page Fault, muestra el desalojo de la víctima y la recarga.
- **Criterios de aceptación:** los mismos de AD-07.

### DN-08 · Record video 6 theory (ISA and machine code) and video pair 8 (quantum)
- **Asignado:** Dani · **Día:** teóricos sáb 5/12, práctico lun 7/12 · **Etiqueta:** videos
- **Detalles:** el 6 teórico cubre el diseño de la ISA y la traducción de mnemónico a código máquina (ensamblador de dos pasadas). El 8 teórico cubre qubit, superposición, entrelazamiento, H, CNOT y Pauli, decoherencia y criogenia. El 8 práctico corre `bell_state.py` y explica el circuito y el histograma.
- **Criterios de aceptación:** 3 videos de ≤ 5:00 con CC ES/EN; los demás, igual que AD-07.

### DN-09 · Complete the portal: team bios, video gallery, quantum section and links
- **Asignado:** Dani · **Día:** 6 (lun 7/12) · **Etiqueta:** portal
- **Detalles:** foto formal, bio y rol de cada integrante (cada uno se los pasa a Dani antes del domingo). Galería con los 16 videos insertados en 8 pares. Sección cuántica con el circuito, el histograma y un resumen. Enlaces al repo, al Kanban, a la hoja (`/copy`) y a las diapositivas.
- **Criterios de aceptación:** los 16 videos se reproducen desde el portal; todos los enlaces funcionan; textos completos en ES y en EN.

### DN-10 · Create the defense slide deck
- **Asignado:** Dani · **Día:** 6 (lun 7/12) · **Etiqueta:** defensa
- **Detalles:** unas 10–12 diapositivas para los primeros 15 minutos: equipo, arquitectura, qué se corrigió, demo, cuántica y enlaces. Enlace en el portal y en el README.
- **Criterios de aceptación:** las diapositivas están publicadas y enlazadas; el guion de la demo dura 15 minutos o menos.

### DN-11 · Rehearse defense: virtual memory, assembler and Qiskit
- **Asignado:** Dani · **Día:** 6 (lun 7/12, noche)
- **Criterios de aceptación:** explica cada bit de la tabla de marcos; cambia en vivo la política de reemplazo o un valor de memoria; explica la matemática de H y CNOT sobre |00⟩.

---

## Tarjetas de Diego

### DG-00 · Make the repository public, enable GitHub Pages and load the Final board
- **Asignado:** Diego · **Día:** 1 (mié 2/12, hoy) · **Etiqueta:** gestion
- **Detalles:**
  - Hacer público el repo (Settings → General → Danger zone). Renombrarlo es opcional.
  - Settings → Pages → Source: *GitHub Actions*.
  - Crear el milestone "Final" y las etiquetas: cpu-buses, memoria, cache-es, editor, ux, pruebas, docs, portal, videos, cuantica, integracion, defensa, gestion.
  - Cargar todas las tarjetas de este archivo y asignarlas.
- **Criterios de aceptación:** el repo es público; Pages está activo; todas las tarjetas están en Backlog, asignadas, con etiqueta y milestone.

### DG-01 · Audit and fix technical debt in cache, I/O and catalog modules
- **Asignado:** Diego · **Día:** 1 (mié 2/12) · **Etiqueta:** cache-es
- **Detalles:** revisar `Cache`, `VistaCache`, `Perifericos`, `ProgramasCatalogo` y `Editor`. Agregar la sección de caché y E/S a `docs/deuda-tecnica.md` y corregir los errores rápidos.
- **Criterios de aceptación:** sección en `docs/deuda-tecnica.md`; los programas 1 y 2 llegan a HLT sin errores.

### DG-02 · Implement persistent program storage for the CRUD editor
- **Asignado:** Diego · **Día:** 2 (jue 3/12) · **Etiqueta:** editor · **Archivos:** `Editor.gs`, `ProgramasCatalogo.gs`
- **Detalles:** hoja oculta `ProgramasGuardados` (nombre, código, fecha, tipo sistema/usuario). Funciones `Editor.listar()`, `crear(nombre, codigo)`, `leer(nombre)`, `actualizar(nombre, codigo)` y `borrar(nombre)`. Los programas de sistema no se pueden borrar. Los nombres no se pueden repetir.
- **Criterios de aceptación:** pruebas de cada operación CRUD; los datos siguen ahí después de recargar la hoja y de *Preparar libro*.

### DG-03 · Build the CRUD editor window with validation, delete confirmation and Assemble & Run
- **Asignado:** Diego · **Día:** 3 (vie 4/12) · **Etiqueta:** editor · **Archivos:** `EditorDialogo.html`, `Editor.gs`
- **Detalles:** ventana que se abre desde el botón "Editor" del Centro de Control: lista de programas, Nuevo, Editar, Guardar, Duplicar, Borrar (pide confirmación) y Ensamblar y ejecutar (valida la sintaxis, marca la línea con error, carga el programa y vuelve al Centro de Control listo para Step o Run).
- **Criterios de aceptación:** se puede crear, editar, guardar, borrar y ejecutar un programa nuevo sin errores; borrar siempre pide confirmación; un error de sintaxis muestra la línea.

### DG-04 · Add one-click demo buttons and verify the 3 required catalog programs
- **Asignado:** Diego · **Día:** 3 (vie 4/12) · **Etiqueta:** ux
- **Detalles:** botones "Demo Ciclo/Bucle" (programa 1, CX + JNZ), "Demo E/S" (programa 2, teclado → LCD) y "Demo Memoria y Caché" (programa 3, Page Faults y desalojos en L1 y L2). Cada uno carga el programa, hace Reset y lo deja listo. Programas comentados.
- **Criterios de aceptación:** los 3 botones funcionan desde el Centro de Control; cada programa llega a HLT; el programa 3 provoca al menos 2 Page Faults y Misses en L1 y L2.

### DG-05 · Polish cache and I/O panels with the style guide (Hit/Miss, Hit Rate, keyboard, LCD)
- **Asignado:** Diego · **Día:** 4 (sáb 5/12) · **Etiqueta:** cache-es
- **Detalles:** aplicar `ESTILO`. Hit en verde y Miss en rojo en cada acceso, línea cargada resaltada, contadores y Hit Rate por nivel. Teclado con la cola circular visible (cabeza y cola). LCD 8x1 con aspecto de display.
- **Criterios de aceptación:** captura en el PR; los contadores coinciden con el log en el programa 3.

### DG-06 · Write the quantum theory section (qubit, Bloch sphere, gates, Bell states)
- **Asignado:** Diego · **Día:** 4 (sáb 5/12) · **Etiqueta:** cuantica
- **Detalles:** en `docs/cuantica.md`, sección *Teoría*: |ψ⟩ = α|0⟩ + β|1⟩ y la esfera de Bloch, 2ⁿ estados, matrices de X, H, CNOT, S y T, el cálculo paso a paso de H y luego CNOT sobre |00⟩ hasta llegar a |Φ⁺⟩, y la medición destructiva. Versión en español y en inglés.
- **Criterios de aceptación:** matrices y cálculo correctos; versión bilingüe; se enlaza desde el README y el portal.

### DG-07 · Document cache, I/O and the CRUD editor with screenshots (ES/EN)
- **Asignado:** Diego · **Día:** 5 (dom 6/12) · **Etiqueta:** docs
- **Detalles:** secciones en ambos README y en `docs/`: caché (tamaños, etiquetas, write-through, un ejemplo de Hit y Miss), E/S mapeada (direcciones `1F0h–1FFh`, IN/OUT), y el manual del editor CRUD y del Centro de Control con capturas.
- **Criterios de aceptación:** manual ilustrado que permite que alguien nuevo use el simulador sin ayuda; las dos versiones de idioma con el mismo contenido.

### DG-08 / DG-09 · Record video pair 3 (cache) / pair 5 (I/O) with ES/EN captions
- **Asignado:** Diego · **Día:** teórico sáb 5/12, práctico lun 7/12 · **Etiqueta:** videos
- **Par 3:** localidad, L1I/L1D/L2 → práctico: bucle con el primer Miss, la recarga, los Hits y el Hit Rate.
- **Par 5:** E/S mapeada, cola de teclado, buffer de LCD, IN/OUT → práctico: escribir en el teclado, ver la cola en RAM y el resultado en el LCD.
- **Criterios de aceptación:** los mismos de AD-07.

### DG-10 · Record video 6 practical (CRUD editor live demo) with ES/EN captions
- **Asignado:** Diego · **Día:** lun 7/12 · **Etiqueta:** videos
- **Detalles:** crear, editar, guardar, borrar y ejecutar un programa sin errores.
- **Criterios de aceptación:** los mismos de AD-07.

### DG-11 · Rehearse defense: cache, I/O and CRUD editor live change
- **Asignado:** Diego · **Día:** 6 (lun 7/12, noche)
- **Criterios de aceptación:** explica el flujo L1 → L2 → RAM y la cola y el LCD; hace en vivo un cambio en un programa o en el editor.

---

## Antes del domingo 6/12, cada uno le pasa a Dani

Foto formal, bio de 2 o 3 líneas en español y en inglés, y su rol en el equipo, para el portal.
