# Portal bilingüe — Los Tigris / Bilingual portal

Sitio estático del proyecto SIS-131, sin dependencias de Node ni frameworks.

## Desarrollo / Development

- Desde la raíz del repositorio, ejecuta `python -m http.server 8000` y abre `http://localhost:8000/web/`.
- No abras directamente el archivo con `file://`: el navegador puede bloquear `fetch()` de los JSON.
- Traducciones: `i18n/es.json` y `i18n/en.json`; el botón cambia el idioma sin recargar.
- Videos: `js/app.js`, arreglo `videoPairs`; `null` indica pendiente, nunca enlaces ficticios.
- El subtítulo `par-5-practica-es.en.srt` fue completado con traducción EN alineada a los 32 segmentos ES; el portal enlaza ambos idiomas.
- Imágenes locales `img/` copiadas a partir del logo real y de las capturas reales de Qiskit.

## Publicación / Publishing

1. Integra el Pull Request en `main`.
2. Settings → Pages → Build and deployment → Source: GitHub Actions.
3. Confirma la ejecución del workflow en la pestaña Actions del repositorio.
4. URL esperada: https://dieg0-andrade.github.io/Arquitectura-de-Computadoras-Final/
5. Si Pages publica desde la raíz de main, `index.html` redirige a `/web/` como alternativa.

## Alcance y pendientes de la Issue #33

- 16 espacios en 8 pares, 10 enlaces YouTube existentes; faltan los 6 videos de los pares 1, 2 y 7.
- Los perfiles y roles se basan en la documentación; faltan las 3 fotografías formales reales.
- La sección cuántica incluye circuito, histograma, ecuación de Bell y 1024 mediciones.
- El enlace de diapositivas se deja marcado pendiente hasta completar la Issue #32.
- Comprobar despliegue GitHub Pages y vínculos con un navegador público sin iniciar sesión.

La Issue #33 permanece abierta hasta completar todos los criterios de aceptación.
