# Entrega final / Final delivery checklist

**Proyecto / Project:** Los Tigris — Simulador de CPU de 8 bits  
**Tarea / Task:** AD-10, Issue #30  
**Fecha / Date:** 2026-12-07  
**Commit verificado / Verified commit:** `6ee9171` (`main`)

> Estado: verificación parcial. La compilación y las pruebas locales pasan; faltan las pruebas en la hoja real, el congelado de `main` y la revisión de los enlaces externos. / Status: partial verification. Build and local tests pass; the real-sheet run, freezing `main` and the external link check are still pending.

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
| Diapositivas / Slides | https://canva.link/z34w6gvmg8b2gc3 | ⬜ Verificar sin sesión iniciada |
| Qiskit (`cuantica/bell_state.py`, `cuantica/README.md`) | Local | ✅ Los archivos existen |
| Enlaces internos a `docs/` en `README.md` y `README_EN.md` | Local | ✅ Ninguno roto |

## 3. Videos (16)

La tabla de la sección 19 del README todavía dice *pendiente* en los 16 enlaces. / All 16 links in README section 19 are still *pending*.

| Par | Tema / Topic | Teórico | Práctico | Subtítulos ES/EN |
|---|---|---|---|---|
| 1 | Von Neumann, registros y ciclo | ⬜ | ⬜ | ⬜ |
| 2 | Buses, buffers y micro-palabra | ⬜ | ⬜ | ⬜ |
| 3 | Caché L1I / L1D / L2 | ⬜ | ⬜ | ✅ |
| 4 | Memoria virtual y Page Fault | ⬜ | ⬜ | ⬜ |
| 5 | E/S: teclado y LCD | ⬜ | ⬜ | ✅ |
| 6 | ISA y editor CRUD | ⬜ | ⬜ | ⬜ |
| 7 | Kanban y Gitflow | ⬜ | ⬜ | ⬜ |
| 8 | Computación cuántica y Qiskit | ⬜ | ⬜ | ⬜ |
