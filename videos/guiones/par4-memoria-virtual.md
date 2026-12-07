# Par 4 — Memoria virtual y Page Fault

**Responsable:** Daniel · **Issue:** #23 · **Equipo:** Los Tigris  
**Objetivo:** grabar dos videos independientes, cada uno de **máximo 5 minutos**, con el expositor visible, y posteriormente publicar ambos en el canal del equipo con subtítulos revisados ES/EN.

> Este documento es el guion de grabación, no evidencia de videos publicados ni archivos de subtítulos sincronizados. Los archivos .srt se producirán y revisarán después de grabar, usando los tiempos reales del audio.

## Video 4A — Teoría

**Título en YouTube:** [Par 4 · Teoría] Memoria virtual y Page Fault — Los Tigris  
**Duración sugerida:** 3:30–4:30  
**Pantalla:** presentación simple con tabla y diagrama + cámara del expositor.

| Tiempo aprox. | Mostrar | Guion del expositor |
|---|---|---|
| 00:00–00:25 | Título y esquema CPU / MMU / RAM / Swap | «Soy Daniel, del equipo Los Tigris. Voy a explicar cómo funciona la memoria virtual que implementamos en nuestro simulador de CPU de 8 bits». |
| 00:25–01:05 | Diagrama 16 páginas virtuales y 8 marcos físicos | «Nuestro espacio de direcciones virtuales es de 512 bytes, dividido en 16 páginas de 32 bytes. La RAM física es de 256 bytes, organizada en 8 marcos de 32 bytes. Los marcos del cero al seis se usan para código y datos, mientras que el marco siete está reservado para entrada y salida». |
| 01:05–01:45 | Hoja TablaMarcos: columnas VPN, Present, PFN, Dirty, Ref | «La MMU, o Unidad de Gestión de Memoria, recibe una dirección virtual y consulta la tabla de páginas. VPN identifica la página virtual. Present vale uno si la página está cargada. PFN indica el marco físico. Dirty indica si se modificó y Ref si se utilizó. La página virtual quince es la zona de entrada y salida y permanece fija en el marco físico siete». |
| 01:45–02:20 | Fórmulas VPN = ⌊VA/32⌋, offset = VA mod 32, PA = PFN×32 + offset | «La dirección virtual se divide en número de página y desplazamiento. Primero la MMU encuentra el marco físico en la tabla; luego calcula la dirección física multiplicando el PFN por 32 y sumando el offset. No recorre los marcos uno por uno». |
| 02:20–03:10 | Esquema Página ausente → Page Fault → Swap → RAM | «Si Present vale cero, aparece un Page Fault. No significa que se perdió el dato. El manejador busca la página por su VPN en Swap y la carga en un marco libre. Si no hay marcos disponibles, debe reemplazar una página y actualizar la tabla, y después se reintenta la micro-operación que originó el fallo». |
| 03:10–04:00 | Comparación FIFO / LRU y Dirty Write-Back | «FIFO reemplaza la página cargada hace más tiempo; LRU reemplaza la que lleva más tiempo sin ser utilizada. Si la víctima tiene Dirty en uno, antes del desalojo copiamos sus 32 bytes actualizados a Swap: eso es Dirty Write-Back. Si está limpia, no hace falta volver a escribirla». |
| 04:00–04:20 | Resumen en tres ideas | «Así logramos simular un espacio virtual mayor que la RAM, traducir direcciones y gestionar fallos de página sin perder modificaciones». |

**Diapositiva de apoyo:** 512 B = 16 × 32 B; 256 B = 8 × 32 B; PFN 0–6 utilizables; VPN 15 → PFN 7 reservado; VPN → PFN mediante tabla; Page Fault y FIFO/LRU.

## Video 4B — Práctica

**Título en YouTube:** [Par 4 · Práctica] Page Fault y reemplazo FIFO/LRU — Los Tigris  
**Duración sugerida:** 3:30–4:30  
**Pantalla:** Google Sheets, con cámara del expositor en una esquina.

**Preparación anterior a la grabación:**
1. Trabajar sobre una **copia personal** del Google Sheets, no la hoja compartida del equipo.
2. Comprobar que existen las hojas **CPU**, **RAM**, **Swap**, **TablaMarcos** y **Programas**.
3. Menú **Simulador CPU → Abrir catalogo de programas**. En **Programas!B3**, elegir **Accesos dispersos**.
4. Menú **Simulador CPU → Cargar programa del catalogo**. La carga reemplaza el programa activo y reinicia el estado.
5. Abrir **TablaMarcos**: mostrar **H20** (FIFO, política predeterminada), **H23** (Page Faults), **H24** (Desalojos) y **H25** (Último marco). La descripción del último fallo aparece en **G16:H18**.
6. Revisar que alguna página de datos tenga **Present=0**, y que **VPN 15 → PFN 7** permanezca fija.
7. Tener las pestañas **CPU**, **TablaMarcos**, **Swap** y **RAM** localizadas para cambiar rápidamente.

| Tiempo aprox. | Mostrar/hacer | Narración |
|---|---|---|
| 00:00–00:30 | CPU y pestañas de memoria | «Ahora voy a demostrar el Page Fault en el simulador que construimos en Google Sheets». |
| 00:30–01:10 | Programas, selector Accesos dispersos y cargar | «Elegí Accesos dispersos. Este programa solicita datos distribuidos entre diferentes páginas. Algunas están ausentes de la RAM al empezar, por eso podemos observar fallos de página reales dentro de la simulación». |
| 01:10–01:55 | TablaMarcos: Present, PFN y política H20 | «Aquí se ve qué páginas están residentes, en qué marco físico se encuentran y cuáles todavía están ausentes. FIFO es la política predeterminada. La página quince permanece protegida en el marco siete». |
| 01:55–02:55 | CPU: ejecutar por **INSTRUCCIÓN** hasta producir el primer fallo; volver a TablaMarcos | «La CPU intenta acceder a una dirección virtual. La MMU calcula la VPN y consulta la tabla. Si Present está en cero, se produce el Page Fault. El sistema busca los 32 bytes de esa página en Swap. Si la RAM está llena, FIFO elige una víctima, la desaloja y carga la página solicitada en el marco liberado». |
| 02:55–03:35 | G16:H18, H23:H25 y filas resaltadas; RAM y Swap | «En la tabla queda identificada la VPN solicitada, el PFN asignado y la víctima. También suben los contadores de fallos y desalojos. La RAM contiene ahora los datos cargados. Si una víctima tiene Dirty igual a uno, antes del reemplazo sus cambios se guardan en Swap». |
| 03:35–04:10 | Ejecutar hasta HLT; mostrar AX=1Ch (28) y contadores; verificar catálogo | «Dejo finalizar el programa. Se detiene con HLT y el registro AX contiene 28, que es 1C en hexadecimal. El resultado demuestra que los datos se recuperaron correctamente y que el algoritmo pudo continuar después de los Page Faults». |
| 04:10–04:25 | TablaMarcos!H20 y resumen | «También podríamos elegir LRU en este selector para comparar el reemplazo de páginas, sin modificar el código». |

**Notas para grabación:** no afirmar un número fijo de Page Faults o desalojos: leer los valores que efectivamente arroja la ejecución. Para garantizar evidencia de selección de víctima, detenerse en el primer fallo que muestre **Víctima ≠ Ninguna** en **G16:H18**. Si el programa continúa demasiado rápido, usar **INSTRUCCIÓN** en vez de **EJECUTAR**. El resultado final esperado es AX=28 (hex 1C) y HLT.

## Entregables pendientes

- [ ] Video teórico grabado, expositor visible, máximo 5 minutos.
- [ ] Video práctico grabado, expositor visible, máximo 5 minutos.
- [ ] Ambos videos subidos al canal de YouTube Los Tigris.
- [ ] Subtítulos en español revisados con el audio real: guardar dos archivos .srt en \`videos/subtitulos/\`.
- [ ] Subtítulos en inglés revisados con el audio real: guardar dos archivos .srt en \`videos/subtitulos/\`.
- [ ] Registrar las URL de ambos videos en README.md, sección 19, y compartirlas para el portal.
- [ ] Ejecutar verificaciones, crear PR con \`Closes #23\` y completar tarjeta del tablero.

**Nombres propuestos para subtítulos:**
- \`videos/subtitulos/par4-teoria-es.srt\`
- \`videos/subtitulos/par4-teoria-en.srt\`
- \`videos/subtitulos/par4-practica-es.srt\`
- \`videos/subtitulos/par4-practica-en.srt\`
