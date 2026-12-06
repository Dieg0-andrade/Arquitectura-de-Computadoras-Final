# Contexto del Examen Final — SIS-131 Arquitectura de Computadoras

> **Para Adrian, Diego, Dani y sus IAs.** Pega este archivo (y `COMO_TRABAJAR.md`) al iniciar cualquier chat con tu IA. Si algo de aquí contradice lo que la IA "supone", manda este documento. Las tareas están en `TAREAS_FINAL.md`.

## 1. Qué es el Final

Es un proyecto integrador en equipo, sobre 100 puntos, con una **defensa abierta de 45 minutos**. Se presenta el simulador de 8 bits **consolidado** (P1 + P2 + correcciones) junto con:

1. **Portal web público en GitHub Pages**, bilingüe ES/EN con botón para cambiar de idioma.
2. **Documentación técnica profunda** en `README.md` y `README_EN.md`.
3. **16 videos** (8 pares teoría + práctica), cada uno de **≤ 5 min**, con subtítulos CC en español e inglés y el expositor visible en pantalla.
4. **Editor CRUD** de programas en el simulador: crear, editar, borrar con confirmación, y ejecutar.
5. **Módulo cuántico**: teoría, hardware y un script de Qiskit con el estado de Bell.

**Fecha límite: todo listo el martes 8/12/2026** (confirmar la hora exacta de cierre con el docente). Después del cierre no se hace ningún commit. Calendario: hoy miércoles 2/12 (Día 1) → martes 8/12 (Día 7, solo entrega).

### Rúbrica

| Grupal (40) | Pts | Individual (60, por persona) | Pts |
|---|---|---|---|
| G1 Portal GitHub Pages | 7 | I1 Participación del semestre | 25 |
| G2 Documentación bilingüe | 8 | I2 Defensa de código en vivo (45 min) | 15 |
| G3 16 videos con CC ES/EN | 8 | I3 Calidad de **tu** código + **tus** ramas Gitflow | 8 |
| G4 Simulador + Editor CRUD | 7 | I4 **Tus** tarjetas en Kanban | 7 |
| G5 Cuántica (teoría + Qiskit) | 10 | I5 Tu defensa oral de cuántica | 5 |

**Importante:** I2, I3, I4 e I5 se califican **por persona**. Cada uno necesita sus propias ramas, commits, PRs y tarjetas, y tiene que poder explicar **cualquier** línea del código, no solo la suya.

## 2. Equipo y responsabilidades

| Integrante | Módulos de código (dueño) | Además en el Final |
|---|---|---|
| **Adrian** | `MicroPalabra.gs`, `Bus.gs`, `VistaBuses.gs`, `Registros.gs`, `ISA.gs`, `UnidadControl.gs`, `MicroOperaciones.gs`, `Panel.html` (Centro de Control) | Guía de estilo y tablero principal de la hoja, controles Step/Run/Pause/Reset/velocidad, esqueleto del README, sección de hardware cuántico, videos 1, 2 y 7 |
| **Dani** | `MMU.gs`, `TablaMarcos.gs`, `Swap.gs`, `VistaRam.gs`, `ManejadorFallos.gs`, `Ensamblador.gs` | Alertas de memoria, pruebas de punta a punta, **portal GitHub Pages**, diapositivas, **script de Qiskit**, videos 4, 6 (teoría) y 8 |
| **Diego** | `Cache.gs`, `VistaCache.gs`, `Perifericos.gs`, `ProgramasCatalogo.gs`, `Editor.gs`, `EditorDialogo.html` (ventana del editor que se abre desde el Centro de Control) | **Editor CRUD**, botones de demo, dueño del repo (lo hace público y activa Pages), **crea las tareas y el Kanban**, sección de teoría cuántica, videos 3, 5 y 6 (práctica) |

Archivos compartidos (se cambian con PRs cortos y avisando en el grupo): `Principal.gs`, `EjecutorPruebas.gs`, `Libro.gs`, `Configuracion.gs`, `AccesoMemoria.gs`, `README.md`, `README_EN.md`.

## 3. Repositorio y estructura

- **Repo del Final:** `https://github.com/Dieg0-andrade/Arquitectura-de-Computadoras-Final` (público). El código del Parcial 2 se importó **con todo su historial** (rama `chore/adrian/import-parcial2`), así se conservan los commits de cada uno. El repo viejo `Arquitectura-Computadoras-Parcial-2` ya no se toca.
- Clónalo con GitHub Desktop en `Documents\GitHub\Arquitectura-de-Computadoras-Final`.
- El simulador **sigue en Google Sheets + Apps Script**. El código vive en `src/` y la hoja solo sirve para probar (ver `COMO_TRABAJAR.md`).

```
src/                  código Apps Script (.gs) + Panel.html
src/pruebas/          pruebas unitarias y de punta a punta
herramientas/         construir.js, probar-local.js
docs/                 documentación detallada por módulo (md), enlazada desde el README
docs/img/             capturas de pantalla para el manual
web/                  portal GitHub Pages (index.html, css/, js/, img/, i18n/es.json, i18n/en.json)
cuantica/             bell_state.py, requirements.txt, histograma.png, circuito.png
videos/subtitulos/    archivos .srt de cada video (es y en)
README.md / README_EN.md
```

## 4. Decisiones de diseño

Siguen vigentes **D-1 a D-9 del Parcial 2** (espacio virtual de 9 bits, E/S en la página 15 fija en el marco 7, caché física write-through, Page Fault que reinicia la micro-operación, un solo `En_*` activo, todo acceso a memoria pasa por `AccesoMemoria`). Detalle en `PLAN_PARCIAL2.md`.

Decisiones nuevas para el Final:

- **F-1 Repo nuevo y público, con el historial del P2.** Ver la sección 3.
- **F-2 Portal en `web/`.** Se publica con GitHub Actions (Settings → Pages → Source: *GitHub Actions*, workflow de sitio estático que sube `web/`). HTML, CSS y JS puros, sin frameworks. Los textos van en `i18n/es.json` y `i18n/en.json`, y el botón ES/EN cambia el idioma sin recargar la página.
- **F-3 Videos en YouTube** como "No listado" o "Público", con dos pistas de subtítulos (Español e English) subidas desde `.srt` corregidos a mano. No se usan subtítulos automáticos sin revisar. Los `.srt` también se suben al repo.
- **F-4 Guía de estilo única** en `Configuracion.gs` (constantes de colores y fuentes). Verde = Hit o conduce, rojo = Miss o Page Fault, gris = High-Z o reposo, amarillo = paso actual. Nadie pone colores "a mano" en su módulo.
- **F-5 Centro de Control.** Todo se maneja desde el panel lateral (`Panel.html`): programa, Cargar, Step, Instrucción completa, Run, Pause, Reset, velocidad, Editor CRUD y botones de demostración.
- **F-6 Persistencia del editor.** Los programas se guardan en una hoja oculta `ProgramasGuardados`: una fila por programa con nombre, código fuente, fecha y si es de sistema o de usuario. Los 3 programas del sistema no se pueden borrar, solo duplicar.
- **F-7 Cuántica en Python** dentro de `cuantica/`, con Qiskit + qiskit-aer: H → CNOT → barrera → medición, 1024 shots en AerSimulator. Se guardan `histograma.png` y `circuito.png` para el portal y el README.

## 5. Observaciones del docente que hay que corregir (obligatorio)

1. **La hoja no era visualmente atractiva.** Se corrige con la guía de estilo, un encabezado con el logo y la UCB, paneles con marco y título en una grilla ordenada, sin líneas de cuadrícula, hojas técnicas ocultas y una leyenda de colores fija.
2. **Mala experiencia de usuario: había que ir a muchos lugares y las pruebas no recorrían el ciclo completo.** Se corrige con el Centro de Control único, una vista donde se ve todo a la vez (CPU, buses, micro-palabra, cachés, RAM, tabla de marcos, teclado y LCD), botones de demo de un clic y Step / Instrucción completa / Run hasta HLT. Las pruebas de punta a punta corren cada programa hasta HLT.
3. **La documentación debe ser más completa y clara.** Se corrige con un índice, un inicio rápido, y para cada módulo qué es, cómo funciona y cómo probarlo, con capturas. Además: una instrucción trazada micro-paso por micro-paso con la micro-palabra bit a bit, problemas frecuentes, glosario y el inglés revisado.

Detalle completo en `OBSERVACIONES_DOCENTE_Y_CORRECCIONES_FINAL.md`.

## 6. Requisitos técnicos del simulador (enunciado, resumen)

- CPU de 8 bits Von Neumann. AX, BX, CX, DX, PC, IR, MAR, MDR y las flags ZF, CF y SF. Ciclo Fetch, Decode, Execute y Store visible.
- Buses de direcciones, datos y control. Bus interno frente a externo. Buffers tri-estado (1, 0, High-Z) con un solo emisor. Micro-palabra visible en cada micro-paso.
- Caché L1I de 8 B, L1D de 8 B y L2 de 32 B, con Hit en verde, Miss en rojo y Hit Rate.
- RAM de 256 B en 8 marcos de 32 B, y memoria virtual de 512 B en 16 páginas. Tabla con VPN, P, PFN, Dirty y Ref. Page Fault con FIFO/LRU y swap.
- Teclado con cola circular de 8 B (`En_KBD`) y LCD 8x1 con buffer de 8 B (`Ld_LCD`).
- Catálogo con 3 programas: (1) bucle con CX y JNZ, (2) teclado → LCD, (3) estrés de memoria virtual y caché. Editor CRUD con Assemble & Run en Step o Run.
- ISA mínima: MOV, ADD, SUB, INC, DEC, CMP, JMP, JZ, JNZ, IN, OUT, HLT, NOP. La nuestra tiene 92 instrucciones; IN/OUT usan `50h–57h`.
- Estabilidad total (cero cuelgues y cero timeouts), alertas de dirección fuera de rango y de instrucción desconocida, control de velocidad.

## 7. Videos (8 pares, cada uno de ≤ 5 min, con CC ES/EN y el expositor visible)

| Par | Tema | Teórico | Práctico |
|---|---|---|---|
| 1 | Von Neumann, registros, ciclo | Adrian | Adrian |
| 2 | Buses, tri-estado, micro-palabra | Adrian | Adrian |
| 3 | Caché L1I/L1D/L2 | Diego | Diego |
| 4 | Memoria virtual y Page Fault | Dani | Dani |
| 5 | E/S: teclado y LCD | Diego | Diego |
| 6 | ISA y Editor CRUD | Dani | Diego |
| 7 | Kanban y Gitflow | Adrian | Adrian |
| 8 | Computación cuántica y Qiskit | Dani | Dani |

Cómo se hace cada video: guion de 400–500 palabras, grabación con OBS (pantalla + cámara web en una esquina), subida a YouTube y pistas de subtítulos ES y EN cargadas desde el guion y revisadas. Los teóricos se graban el **sábado 5/12**. Los **prácticos se graban el lunes 7/12**, con el simulador ya congelado.

## 8. Cómo se trabaja

Igual que en el Parcial 2; todo el detalle está en `COMO_TRABAJAR.md`:

1. Antes de cada tarea: `main` → Fetch → Pull.
2. Rama creada desde el issue: `feature/<nombre>/<modulo>`, por ejemplo `feature/dani/portal-web`.
3. Primero la prueba en `src/pruebas/`, después el código en `src/`. `node herramientas/construir.js` y `node herramientas/probar-local.js`.
4. Probar en **tu copia personal** de la hoja (región Estados Unidos). **Nunca** se arregla código dentro de Apps Script.
5. Commits pequeños, en español, con prefijo (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`).
6. PR con título en inglés y la primera línea de la descripción sola: `Closes #N`. La revisa **otro** integrante. Antes de abrirlo: *Update from main* y volver a correr las pruebas.
7. **Mover tu tarjeta en el Kanban cada día** (Backlog → To Do → In Progress → In Review → Done), no todo al final.
8. Tarjetas y títulos de PR en inglés; código, comentarios y commits en español.

La hoja del equipo se actualiza solo en las integraciones (**viernes 4/12 a la noche** y **domingo 6/12 a la noche**, cuando se congela el simulador), y la actualiza una sola persona. Desde el lunes 7/12 solo se aceptan correcciones de errores, sin funciones nuevas.

## 9. Defensa (45 min)

- **Minutos 0–15, demo:** portal, un video con subtítulos, Editor CRUD (crear, editar, borrar y ejecutar), una corrida con buses y cachés, y Qiskit.
- **Minutos 15–45, preguntas individuales:** justificar líneas exactas de código, explicar la micro-palabra y la gestión de memoria, y **modificar código en vivo**.
- Todos con ropa formal uniformada.

## 10. Reglas para la IA que te ayude

- No propongas editar código dentro de Google Sheets ni de Apps Script. Se escribe en `src/` y se pega en la hoja solo para probar.
- Respeta D-1 a D-9 y F-1 a F-7, y no cambies firmas de otros módulos (contratos en `CONTEXTO_ADRIAN_CONTINUAR.md` §5).
- No modifiques archivos que no son del integrante que te consulta, salvo los compartidos y con aviso.
- Aplica siempre las 3 observaciones del docente (sección 5).
- Entrega siempre: (1) pruebas, (2) código, (3) mensajes de commit sugeridos, (4) texto del PR en inglés con `Closes #N`, (5) cómo verificarlo en la hoja real.
