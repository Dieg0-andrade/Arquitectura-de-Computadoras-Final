# Memoria virtual — módulo y verificación (español)

**Proyecto:** Simulador de CPU de 8 bits, Los Tigris — Arquitectura de Computadoras.  
**Tarea:** Implementación 26, Issue #27; documentación ampliada Issue #28.  
**Implementación:** Google Sheets y Apps Script.

## 1. Organización de memoria

El espacio virtual tiene **512 bytes**, con direcciones de `000h` a `1FFh` (9 bits), organizados en **16 páginas de 32 bytes**. La memoria RAM física tiene **256 bytes**: **8 marcos de 32 bytes**. Los marcos 0–6 se pueden reemplazar; el **marco 7** está reservado para la página virtual **15** de entrada/salida.

| Segmento virtual | Direcciones | VPN | Finalidad |
|---|---|---|---|
| Código | `000h–0FFh` | 0–7 | Instrucciones; el PC sigue teniendo 8 bits |
| Datos | `100h–1DFh` | 8–14 | Variables y datos |
| E/S | `1E0h–1FFh` | 15 | Dispositivos; VPN 15 fija en PFN 7 |

El teclado ocupa `1F0h–1F7h` y el LCD, `1F8h–1FFh`. El almacenamiento secundario simulado es la hoja **Swap**, que contiene 16 páginas de 32 bytes; en la carga de programas se utilizan las páginas 0–14, mientras que la 15 está reservada a E/S.

## 2. Traducción de direcciones

La **MMU** calcula:

```text
VPN          = direccionVirtual >> 5
Desplazamiento = direccionVirtual & 31
DireccionFisica = PFN * 32 + Desplazamiento
```

La hoja **TablaMarcos** muestra `VPN`, `P` (presencia), `PFN` (marco físico), `Dirty` (modificada) y `Ref` (referenciada). Una entrada con `P = 0` no tiene marco asignado. Como ejemplo, si VPN 8 está en PFN 1, la dirección virtual `103h` se convierte en la dirección física `023h`.

Con la memoria virtual desactivada se conserva el modo del primer parcial: código `00h–7Fh` y datos `80h–FFh` en RAM plana.

## 3. Carga y Page Fault

El ensamblador en modo virtual genera una imagen de 512 bytes: código desde `000h` y datos desde `100h`. Los símbolos de datos conservan direcciones completas, y las instrucciones `LOAD`/`STORE` usan desplazamientos de 8 bits relativos a `100h`. Durante la carga, se guardan las páginas de programa en **Swap** y se precargan hasta siete páginas en los marcos disponibles sin incrementar el contador de fallos.

Si una instrucción intenta acceder a una página ausente, `AccesoMemoria` comunica un `PAGE_FAULT`. El manejador lee los 32 bytes desde Swap, elige un marco libre o una víctima y actualiza la tabla. La **UnidadControl** reintenta la micro-operación sin adelantar el PC por el fallo. El simulador destaca la página que faltaba en rojo y el marco de destino en amarillo.

## 4. Políticas FIFO y LRU

La política se elige en **TablaMarcos!H20**:

- **FIFO:** desaloja la página residente cuya carga ocurrió primero, aunque haya sido utilizada recientemente.
- **LRU:** desaloja la página residente menos recientemente utilizada; las lecturas/escrituras actualizan su historial.

La página virtual 15 no puede ser víctima. Al reutilizar un marco, se invalidan sus líneas de caché para evitar leer datos antiguos.

## 5. Dirty Write-Back

Las lecturas marcan `Ref = 1`; las escrituras marcan además `Dirty = 1`. Cuando una víctima está modificada, **ManejadorFallos** escribe sus 32 bytes actuales en Swap antes de sustituirla. Una víctima limpia no requiere escritura de regreso. Tras un nuevo fallo, la página puede recargarse desde Swap con sus cambios conservados.

La caché de datos utiliza *write-through* hacia RAM, mientras que **Dirty Write-Back** se refiere al respaldo de la página **RAM → Swap** cuando se desaloja. Son dos niveles distintos de persistencia.

## 6. Contadores e interfaz

En la hoja **TablaMarcos** se muestran el selector FIFO/LRU, los Page Faults, los desalojos y el último marco utilizado. Las columnas G–H muestran la información del último fallo y la hoja **Log** mantiene el evento. `prepararLibro()` reconstruye el simulador, por lo que debe ejecutarse solamente en una copia de prueba si existen datos que se quieren conservar.

## 7. Archivos responsables

| Archivo | Función |
|---|---|
| `src/MMU.gs` | Traducción de direcciones virtuales |
| `src/TablaMarcos.gs` | Tabla visible y bits P, PFN, Dirty, Ref |
| `src/Swap.gs` | Lectura y escritura de páginas de 32 bytes |
| `src/ManejadorFallos.gs` | Page Fault, FIFO/LRU, desalojo y Dirty Write-Back |
| `src/AccesoMemoria.gs` | Enlace MMU → caché → RAM |
| `src/Ensamblador.gs` | Imagen virtual, carga en Swap y precarga en RAM |
| `src/pruebas/PruebasMemoriaVirtualFinal.gs` | Pruebas finales de la tarea 26 |

## 8. Pruebas reproducibles

Ejecutar, desde la raíz del repositorio:

```powershell
node herramientas/construir.js
node herramientas/probar-local.js
```

En una **copia personal** de Google Sheets, pegar `dist/SimuladorCompleto.gs`, recargar y ejecutar **Simulador CPU → Preparar libro**. Después, en Apps Script, elegir **`probarMemoriaVirtualFinal`** y pulsar **Ejecutar**.

La suite incluye accesos dispersos, FIFO, LRU, Dirty Write-Back, ausencia de write-back en páginas limpias y protección de la página 15. El simulador de Node no verifica colores ni interacción real de Sheets; por eso el resultado de Apps Script debe comprobarse aparte. Los resultados efectivamente obtenidos se registran en [`testing.md`](testing.md).

**English:** [`virtual-memory.md`](virtual-memory.md).
---

## 9. Mapas completos de memoria (Issue #28)

![Esquema del mapa virtual de 16 páginas y de la RAM física de 8 marcos](imagenes/mapa-memoria-virtual-es.svg)

> El gráfico muestra **rangos y capacidades**, no una asignación de páginas inmutable. Las VPN 0–14 pueden cambiar de PFN; solo VPN 15 está fijada a PFN 7.

### Mapa de las 16 páginas virtuales

Cada VPN ocupa 32 bytes (20h); la dirección virtual tiene **9 bits**, separados en **VPN de 4 bits + desplazamiento de 5 bits**.

| VPN | Rango virtual | Segmento | VPN | Rango virtual | Segmento |
|---:|---|---|---:|---|---|
| 0 | 000h–01Fh | Código | 8 | 100h–11Fh | Datos |
| 1 | 020h–03Fh | Código | 9 | 120h–13Fh | Datos |
| 2 | 040h–05Fh | Código | 10 | 140h–15Fh | Datos |
| 3 | 060h–07Fh | Código | 11 | 160h–17Fh | Datos |
| 4 | 080h–09Fh | Código | 12 | 180h–19Fh | Datos |
| 5 | 0A0h–0BFh | Código | 13 | 1A0h–1BFh | Datos |
| 6 | 0C0h–0DFh | Código | 14 | 1C0h–1DFh | Datos |
| 7 | 0E0h–0FFh | Código | 15 | 1E0h–1FFh | E/S fija |

### Mapa de los 8 marcos físicos

La dirección física tiene **8 bits: PFN de 3 bits + desplazamiento de 5 bits**.

| PFN | Rango físico | Uso |
|---:|---|---|
| 0 | 00h–1Fh | Reemplazable |
| 1 | 20h–3Fh | Reemplazable |
| 2 | 40h–5Fh | Reemplazable |
| 3 | 60h–7Fh | Reemplazable |
| 4 | 80h–9Fh | Reemplazable |
| 5 | A0h–BFh | Reemplazable |
| 6 | C0h–DFh | Reemplazable |
| 7 | E0h–FFh | **Reservado: VPN 15, E/S** |

Los siete marcos reemplazables proporcionan **224 B** para páginas de código/datos; los otros **32 B** corresponden a E/S.

## 10. Tabla de páginas, bit por bit, y traducciones calculadas

| Campo de `TablaMarcos` | Significado de sus valores | Comportamiento |
|---|---|---|
| `VPN` | 0 a 15 (4 bits) | Índice de página virtual, no se modifica al ejecutar. |
| `Present (P)` | 1 = en RAM; 0 = ausente | Si `P=0`, el acceso requiere Page Fault; no hay PFN válido. |
| `PFN` | 0 a 7 (3 bits), o vacío | Identifica el marco residente; PFN 7 solo para VPN 15. |
| `Dirty` | 1 = página escrita; 0 = sin escrituras pendientes | Una víctima con Dirty=1 se guarda en Swap antes de desalojarla. |
| `Ref` | 1 = página accedida; 0 = no accedida desde su carga | Se activa al leer o escribir; LRU se decide por el historial de accesos, **no solo por Ref**. |

**Ejemplo numérico A — `103h → 023h` (asignación hipotética):**

1. `103h` = 259 decimal = `1 0000 0011` en 9 bits.
2. `VPN = 259 >> 5 = 8`, y `offset = 259 & 31 = 3` (`03h`).
3. Supongamos que `TablaMarcos` tiene para **VPN 8**: `P=1, PFN=1`.
4. `dirección física = 1 × 32 + 3 = 35 = 023h` (bits: `001 00011`).
5. Si `P=0`, no se puede calcular una dirección física vigente hasta que el manejador cargue la página.

**Ejemplo numérico B — resultado observado en Google Sheets, 8 de diciembre de 2026:**

El ensamblador virtual codifica `STORE [20h], AX` con un desplazamiento de datos `20h`. El acceso de datos se resuelve como virtual **`120h` = VPN 9, offset `00h`**. Como VPN 9 estaba ausente, se produjo un fallo: **VPN 9 → PFN 1**. La dirección física fue **`020h`** (`1 × 32 + 0`). La tabla terminó con **`P=1, PFN=1, Dirty=1, Ref=1`** en VPN 9, **1 Page Fault** y **0 desalojos**. VPN 0 permaneció en PFN 0, y VPN 15 en PFN 7.

## 11. FIFO frente a LRU: ejemplo y desalojo Dirty

Se parte de los **siete marcos reemplazables ocupados**: VPN 0, 1, 2, 3, 4, 5 y 6 en PFN 0–6, cargadas en ese orden. Se accede de nuevo a VPN 0, y finalmente se solicita VPN 8 (ausente).

| Política | Orden que importa | Víctima al pedir VPN 8 | Motivo |
|---|---|---|---|
| **FIFO** | Instante de **carga** | **VPN 0** (PFN 0) | Fue la primera cargada; leerla de nuevo no cambia su antigüedad FIFO. |
| **LRU** | Instante del **último acceso** | **VPN 1** (PFN 1) | VPN 0 acaba de utilizarse y se conserva; VPN 1 es la menos reciente. |

**Dirty Write-Back comprobado (caso VM-04):**

1. La prueba llena Swap para VPN 0 con `11h`, carga VPN 0–6 y escribe `ABh` en la dirección virtual `003h`, marcando **Dirty=1** en VPN 0.
2. Al pedir VPN 8 con FIFO y sin marcos libres, la víctima es VPN 0. El manejador copia los **32 bytes del PFN 0 a Swap de VPN 0**, incluida la posición `003h = ABh`.
3. VPN 0 pasa a `P=0`, se invalida su caché y VPN 8 ocupa el PFN 0. Aumentan Page Faults y desalojos.
4. Si se solicita nuevamente `003h`, otro fallo recarga VPN 0 desde Swap y recupera **`ABh`**.

**Caso de control VM-05:** si una página tiene **Dirty=0**, el desalojo no sobrescribe su contenido previo de Swap. *Write-through* de caché hacia RAM no sustituye el *write-back* de la página RAM → Swap.

## 12. Reproducción visual en Google Sheets (evidencia de un Page Fault real)

**Preparación segura:** usa **Archivo → Hacer una copia** del libro. En esa copia, no edites manualmente `P/PFN/Dirty/Ref` ni vuelvas a ejecutar `Preparar libro` una vez iniciada la prueba.

1. Abre la hoja **Código** y limpia exclusivamente las celdas **E4:E103**. Escribe una línea por celda comenzando en E4:

   ```asm
   .code
   MOV AX, 05h
   STORE [20h], AX
   LOAD BX, [20h]
   HLT
   ```

2. En el menú **Simulador CPU → Avanzado → Ensamblar en memoria virtual**, confirma el aviso **«Programa cargado en memoria virtual y Swap»**. La VPN 0 puede aparecer precargada en PFN 0; el contador de fallos todavía es 0.
3. Ejecuta **Simulador CPU → Avanzado → Ejecutar hasta HLT**. La escritura a la dirección virtual `120h` provoca el fallo de VPN 9 y la ejecución continúa con la lectura posterior.
4. Inspecciona **TablaMarcos**: en la fila **VPN 9** deben verse `P=1, PFN=1, Dirty=1, Ref=1`; en **G16:H18** aparecerán `PAGE FAULT / VPN 9`, `Marco asignado / PFN 1` y `Víctima / Ninguna`; en **H23:H25** deben constar `1 / 0 / PFN 1`.
5. Comprueba el evento registrado en la hoja **Log** (columnas G–J, fila 17). Si observas un estado distinto, conserva la captura y revisa que realmente se ejecutó *hasta HLT* después de ensamblar.
6. Para comprobar las políticas sin alterar permanentemente el escenario, ejecuta **Simulador CPU → Pruebas → Memoria virtual final**. El cuadro de resultados debe mostrar **6/6 aprobadas**: VM-01 a VM-06. La suite restaura el estado original al terminar; no se espera ver sus reemplazos reflejados permanentemente en la tabla.

**Evidencia gráfica real de Google Sheets — 08/12/2026:** los siguientes PNG son **recortes de las capturas de pantalla proporcionadas durante la validación**, convertidos a alto contraste para leer los valores; no son datos inventados ni representaciones generadas del simulador.

**Estado inicial — VPN 0 y 15 presentes, FIFO, 0 fallos / 0 desalojos**

![Estado inicial de TablaMarcos, antes de ejecutar instrucciones](imagenes/estado-inicial.png)

**Page Fault reproducido — VPN 9 → PFN 1; P/Dirty/Ref = 1; un fallo, sin desalojo**

![Page Fault real registrado en TablaMarcos al ejecutar STORE](imagenes/page-fault-vpn9.png)

**Verificación final — 6 de 6 pruebas aprobadas**

![Resultados de la suite de memoria virtual: 6 de 6 aprobadas](imagenes/pruebas-6-de-6.png)

Los **tres PNG están versionados** en `docs/imagenes/`. El diagrama SVG de la sección 9 es un **mapa didáctico independiente**, no una captura real. El caso de reemplazo FIFO/LRU y Dirty Write-Back se comprueba mediante el resultado 6/6 y el código de prueba; el fallo visual individual presentado aquí no necesitó reemplazar ninguna página.

## 13. Trazabilidad

- Implementación: [`MMU.gs`](../src/MMU.gs), [`TablaMarcos.gs`](../src/TablaMarcos.gs), [`ManejadorFallos.gs`](../src/ManejadorFallos.gs), [`Ensamblador.gs`](../src/Ensamblador.gs).
- Pruebas automatizadas en Apps Script: [`PruebasMemoriaVirtualFinal.gs`](../src/pruebas/PruebasMemoriaVirtualFinal.gs).
- Resultado documentado en ambos idiomas: [`testing.md`](testing.md).
- Documentación equivalente en inglés: [`virtual-memory.md`](virtual-memory.md).
