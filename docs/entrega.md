# Entrega final / Final delivery checklist

**Proyecto / Project:** Los Tigris — Simulador de CPU de 8 bits  
**Tarea / Task:** AD-10, Issue #30  
**Fecha / Date:** 2026-12-09  
**Rama de referencia / Reference branch:** `main`

> Estado al 09/12/2026: el README bilingüe y el portal ES/EN ya apuntan a la presentación Canva actual. El repositorio documenta 308/308 pruebas locales, 16 IDs de video y 32 archivos SRT (ES/EN). Siguen pendientes las verificaciones que requieren acceso externo: ejecutar pruebas en la hoja real, confirmar reproducción pública de los videos, configurar el canal oficial de YouTube con sus ocho listas y administradores, revisar el contenido visual completo de la presentación y comprobar el estado final del tablero. / Status as of 2026-12-09: both READMEs and the bilingual portal now point to the current Canva deck. The repository records 308/308 local tests, 16 video IDs and 32 ES/EN SRT files. External checks remain: run tests in the real spreadsheet, confirm public video playback, configure the official YouTube channel with its eight playlists and managers, review the complete slide content, and verify the final board state.

## 1. Integración / Integration

| Paso / Step | Estado / Status | Notas / Notes |
|---|---|---|
| `node herramientas/construir.js` | ✅ OK | `dist/SimuladorCompleto.gs` (460.1 KB), 39 archivos de código, 36 de pruebas, 2 HTML |
| `node herramientas/probar-local.js` | ✅ 308/308 | Hoja simulada / Simulated sheet |
| Pegar `dist/` en la hoja del equipo y ejecutar *Preparar libro* | ⬜ Pendiente | Hacerlo en Google Sheets / Do it in Google Sheets |
| Ejecutar `probarTodo` en Apps Script (hoja real) | ⬜ Pendiente | Anotar el total aquí / Record the total here |
| Todos los PRs mergeados / All PRs merged | ⬜ Pendiente | Revisar la pestaña *Pull requests* |
| Todas las tarjetas en *Done* / All cards in Done | ⬜ Pendiente | Revisar GitHub Projects |
| Congelar `main` (regla de protección de rama) / Freeze `main` (branch protection) | ⬜ Pendiente | *Settings → Branches* |

## 2. Enlaces del README / README links

| Enlace / Link | URL | Estado / Status |
|---|---|---|
| Hoja `/copy` / Spreadsheet copy | https://docs.google.com/spreadsheets/d/13oXSHVaRQuWlUSj4PYN13QRjcHq-YjIuygGE0FeFRxw/copy | ⬜ Verificar en modo incógnito |
| Portal | https://dieg0-andrade.github.io/Arquitectura-de-Computadoras-Final/ | ⬜ Verificar |
| Repositorio / Repository | https://github.com/Dieg0-andrade/Arquitectura-de-Computadoras-Final | ⬜ Verificar que sea público |
| Kanban | https://github.com/Dieg0-andrade/Arquitectura-de-Computadoras-Final/projects | ⬜ Verificar que sea público |
| Diapositivas / Slides | https://canva.link/wte82i1lr0gi9jn | ✅ Enlace actualizado en README ES/EN y portal ES/EN; diseño Canva de 15 páginas. Revisar contenido visual antes de darlo por final. |
| Qiskit (`cuantica/bell_state.py`, `cuantica/README.md`) | Local | ✅ Los archivos existen |
| Enlaces internos a `docs/` en `README.md` y `README_EN.md` | Local | ✅ Ninguno roto |

## 3. Videos (16)

El README y el portal contienen los 16 IDs de YouTube. El árbol del repositorio contiene los 32 archivos SRT (16 videos × ES/EN). Esto confirma que los enlaces y subtítulos están registrados, pero no sustituye la comprobación de reproducción pública ni la confirmación del canal oficial. / The README and portal contain all 16 YouTube IDs. The repository tree contains all 32 SRT files (16 videos × ES/EN). This confirms that links and captions are recorded, but does not replace public playback checks or confirmation of the official team channel.

| Par | Tema / Topic | Teórico | Práctico | Subtítulos ES/EN |
|---|---|---|---|---|
| 1 | Von Neumann, registros y ciclo | ID registrado | ID registrado | 4 SRT presentes |
| 2 | Buses, buffers y micro-palabra | ID registrado | ID registrado | 4 SRT presentes |
| 3 | Caché L1I / L1D / L2 | ID registrado | ID registrado | 4 SRT presentes |
| 4 | Memoria virtual y Page Fault | ID registrado | ID registrado | 4 SRT presentes |
| 5 | E/S: teclado y LCD | ID registrado | ID registrado | 4 SRT presentes |
| 6 | ISA y editor CRUD | ID registrado | ID registrado | 4 SRT presentes |
| 7 | Kanban y Gitflow | ID registrado | ID registrado | 4 SRT presentes |
| 8 | Computación cuántica y Qiskit | ID registrado | ID registrado | 4 SRT presentes |
