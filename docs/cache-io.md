# Caché, entrada/salida y catálogo / Cache, I/O and program catalog

[Guía práctica en español](#guía-práctica-en-español) · [Hands-on guide in English](#hands-on-guide-in-english) · [Matriz de pruebas / Test matrix](#matriz-de-pruebas--test-matrix)

## Español

### Jerarquía de caché

La caché utiliza direcciones físicas después de la traducción de la MMU. L1I guarda instrucciones, L1D guarda datos y ambas comparten L2.

| Nivel | Capacidad | Organización |
|---|---|---|
| L1I | 8 bytes | Una línea de instrucciones |
| L1D | 8 bytes | Una línea de datos |
| L2 | 32 bytes | Un bloque compartido de cuatro líneas de 8 bytes |

El simulador usa la **dirección física inicial de cada línea como etiqueta**. Por ejemplo, las direcciones `00h` a `07h` pertenecen a la línea con etiqueta `00h`. La línea siguiente comienza en `08h`.

**Ejemplo de miss y hit con la caché vacía**

1. La CPU busca una instrucción en `00h`. La línea falta en L1I y el bloque falta en L2. Se cuenta un **miss en L1I** y un **miss en L2**.
2. Se trae de RAM el bloque `00h–1Fh`. L2 conserva los 32 bytes y se copia la línea `00h–07h` a L1I.
3. La CPU busca la siguiente instrucción en `01h`. Como pertenece a la línea que ya está en L1I, se cuenta un **hit en L1I**. Los contadores de L2 quedan iguales en ese acceso.

Cuando L2 necesita un bloque distinto, reemplaza su bloque anterior de 32 bytes. Cada L1 reemplaza su línea cuando necesita otra. Al invalidar un marco físico, se eliminan de caché las líneas que pertenecen a ese marco.

Las escrituras usan **write-through** y **write-allocate**. La escritura llega a RAM y actualiza las copias del dato presentes en L1I, L1D y L2. Si la línea que se quiere escribir está ausente, se carga en caché.

Cada nivel mantiene sus propios contadores. La tasa de aciertos se calcula como `hits / (hits + misses)`. Antes del primer acceso, el simulador muestra cero. La hoja `Cache_IO` muestra el contenido de las líneas, los contadores y los porcentajes. El verde identifica un hit y el rojo, un miss.

### Teclado FIFO y LCD

La página virtual 15 está reservada para E/S y permanece en el marco físico 7. Los accesos al teclado y al LCD evitan la jerarquía de caché.

| Dispositivo | Direcciones virtuales | Direcciones físicas | Dónde verlo |
|---|---|---|---|
| Teclado FIFO de 8 bytes | `1F0h–1F7h` | `F0h–F7h` | Entrada en `Cache_IO!C33` y cola en `Cache_IO!B31:I31` |
| LCD de 8 posiciones | `1F8h–1FFh` | `F8h–FFh` | Pantalla en `Cache_IO!K31:R31` |

El teclado utiliza una cola circular. Leer extrae el byte más antiguo. Si la cola está vacía, la lectura devuelve cero. Si está llena, rechaza una nueva entrada. Los bytes se almacenan en RAM y la cabeza y la longitud de la cola se guardan en las propiedades del documento.

El LCD tiene un búfer de ocho bytes. Los valores ASCII imprimibles de 32 a 126 se muestran como caracteres. Los demás valores se representan como espacios. La instrucción `OUT [LCD], reg` escribe en la primera posición. Las ocho posiciones también pueden escribirse por dirección.

### Instrucciones de E/S

| Instrucción | Qué hace | Señales de acceso al dispositivo |
|---|---|---|
| `IN reg, [KBD]` | Transfiere el byte más antiguo del teclado al MDR y luego al registro. | `IO`, `Mem_R`, `En_KBD`, `Ld_MDR` |
| `OUT [LCD], reg` | Transfiere el contenido del registro al MDR y luego al LCD. | `IO`, `Mem_W`, `En_MDR`, `Ld_LCD` |

Se admiten `AX`, `BX`, `CX` y `DX`. Los opcodes `50h–53h` corresponden a `IN` y `54h–57h` a `OUT`, en ese orden de registros.

### Catálogo de programas

En la hoja `Programas`, seleccioná un ejemplo en `B3` y elegí **Simulador CPU → Cargar programa del catálogo**. También podés cargar las demos desde el Centro de Control.

La carga utiliza el ensamblador virtual y Swap, reemplaza el programa activo y reinicia la CPU, el teclado, el LCD y los contadores de caché. Por eso, en la demo de teclado, primero se carga el programa y después se ingresan las letras.

| Programa | Resultado esperado |
|---|---|
| Bucle aritmético AX–DX | Termina en `HLT` con `AX=12`, `BX=4`, `CX=0` y `DX=12`. |
| Eco teclado-LCD | `IN` lee una letra del teclado y `OUT` la muestra en el LCD. |
| Accesos dispersos | Termina en `HLT` con `AX=28`, fallos de página y misses de caché positivos. |

*Accesos dispersos* utiliza siete páginas de datos y una de código. El cargador precarga siete páginas y una queda ausente. Cuando se solicita una página ausente, el manejador la carga y la CPU reintenta la operación.

## Guía práctica en español

### 1. Comparar los contadores de caché con el Log

1. Abrí **Simulador CPU → Abrir Centro de Control**.
2. Tocá **Demo Memoria y Caché** para cargar *Accesos dispersos*. Tocá **Ejecutar** y esperá a que la CPU llegue a `HLT`.
3. En el panel, tocá **Verificar resultado del programa**. En la ejecución documentada se obtuvo `AX=28`, con seis fallos de página, siete misses en L1D y catorce misses en L2.
4. Para generar la comparación, abrí **Extensiones → Apps Script**, seleccioná la función `verificarCacheConLog` y tocá **Ejecutar**. Cuando termine, volvé a la hoja `Cache_IO`.
5. Buscá la tabla de comparación en `K38:O42`. Compará **Hits panel** con **Hits Log** y **Miss panel** con **Miss Log** en cada fila. En la captura, L1D registra **0 hits y 7 misses** en ambos lados. La tabla muestra `PASS` porque los tres niveles coinciden.

![La tabla compara los contadores del panel y del Log para L1I, L1D y L2 y muestra PASS.](capturas/cache-log.png)

### 2. Seguir una letra desde el teclado hasta el LCD

1. En el Centro de Control, tocá **Demo E/S** para cargar *Eco teclado-LCD*.
2. En la entrada de teclado del panel, escribí `A` y tocá **Enviar**. Repetí con `B`. También podés ingresar una letra por vez en `Cache_IO!C33`.
3. Tocá **Ejecutar** y esperá a que aparezca `HLT`.
4. Abrí `Cache_IO`. La primera posición del LCD muestra `A`. En la cola queda `42h`, el código de `B`, y el indicador marca `1/8`.

El programa ejecutó `IN AX, [KBD]`, que extrajo `41h` (`A`) de la cola, y después `OUT [LCD], AX`, que mostró esa letra en la pantalla. Como hubo una sola instrucción `IN`, la segunda letra sigue esperando.

![El LCD muestra A en la primera posición y el teclado conserva el byte 42h en una cola de 1/8.](capturas/teclado-lcd.png)

### 3. Crear, guardar, editar y ejecutar un programa

1. En el Centro de Control, tocá **Editor → Nuevo**. En **Nombre**, escribí `Mi primer programa`.
2. En **Código ensamblador**, pegá:

   ```asm
   .code
   MOV AX, 12
   HLT
   ```

3. Tocá **Guardar**. Para abrirlo otra vez, elegilo en **Programa guardado**. Podés modificar el código y volver a tocar **Guardar**. **Duplicar** permite crear una copia con otro nombre. **Borrar** pide confirmación antes de eliminar el programa.
4. Tocá **Ensamblar y ejecutar**. Si hay un error de sintaxis, el editor señala la línea y muestra el motivo. Corregí el código y volvé a intentarlo.
5. Cuando se cierre el editor, tocá directamente **Ejecutar** en el Centro de Control. Al terminar, la CPU muestra `HLT` y el **Acumulador · AX** muestra `0C` en hexadecimal, equivalente a **12 en decimal**.

En la captura, el mismo ejemplo está guardado con el nombre `Demo Diego tarea 10`.

![Editor de programas con Demo Diego tarea 10, el código MOV AX, 12 y HLT, y los botones Guardar y Ensamblar y ejecutar.](capturas/editor-programa.png)

### Verificación y evidencias

Desde la raíz del repositorio, construí el simulador y ejecutá las pruebas locales:

```bash
node herramientas/construir.js
node herramientas/probar-local.js
```

Para las pruebas en Google Sheets, copiá `dist/SimuladorCompleto.gs` en Apps Script y ejecutá individualmente las funciones de la matriz al final de este documento. Usá una copia de trabajo de la hoja. Algunas pruebas cargan programas y modifican la RAM, los registros, la cola de teclado y el LCD.

Durante el desarrollo se verificaron los tres programas del catálogo en Google Sheets. Los valores mostrados para *Accesos dispersos* corresponden a la ejecución documentada con FIFO.

Los resultados de Node verifican la simulación local. Las capturas de Sheets documentan la ejecución en la hoja real. La validación de la versión integrada se registra en la issue #29 y en su pull request con los resultados y las capturas correspondientes. Cada prueba se marca como completada después de obtener `PASS`.

## English

### Cache hierarchy

The cache uses physical addresses after MMU translation. L1I stores instructions, L1D stores data, and both share L2.

| Level | Capacity | Organization |
|---|---|---|
| L1I | 8 bytes | One instruction line |
| L1D | 8 bytes | One data line |
| L2 | 32 bytes | One shared block containing four 8-byte lines |

The simulator uses **the starting physical address of each line as its tag**. For example, addresses `00h` through `07h` belong to the line tagged `00h`. The next line starts at `08h`.

**Example of a miss and a hit with an empty cache**

1. The CPU fetches an instruction at `00h`. The line is absent from L1I and the block is absent from L2. This produces **one L1I miss** and **one L2 miss**.
2. The simulator fetches block `00h–1Fh` from RAM. L2 keeps all 32 bytes, and line `00h–07h` is copied into L1I.
3. The CPU fetches the next instruction at `01h`. It belongs to the line already in L1I, producing **one L1I hit**. The L2 counters stay the same for this access.

When L2 needs a different block, it replaces its previous 32-byte block. Each L1 replaces its line when another line is required. Invalidating a physical frame removes the cached lines belonging to that frame.

Writes use **write-through** and **write-allocate**. A write reaches RAM and updates any copies of the byte present in L1I, L1D and L2. If the line to be written is absent, the cache loads it.

Each level maintains its own counters. The hit rate is `hits / (hits + misses)`. Before the first access, the simulator displays zero. The `Cache_IO` sheet shows the lines, counters and percentages. Green indicates a hit and red indicates a miss.

### Keyboard FIFO and LCD

Virtual page 15 is reserved for I/O and remains mapped to physical frame 7. Keyboard and LCD accesses bypass the cache hierarchy.

| Device | Virtual addresses | Physical addresses | Where to find it |
|---|---|---|---|
| 8-byte keyboard FIFO | `1F0h–1F7h` | `F0h–F7h` | Input at `Cache_IO!C33` and queue at `Cache_IO!B31:I31` |
| 8-position LCD | `1F8h–1FFh` | `F8h–FFh` | Display at `Cache_IO!K31:R31` |

The keyboard uses a circular queue. Reading removes the oldest byte. Reading an empty queue returns zero. A full queue rejects additional input. Queue bytes are stored in RAM. The head index and queue length are stored in document properties.

The LCD has an eight-byte buffer. Printable ASCII values from 32 to 126 appear as characters. Other values appear as spaces. The instruction `OUT [LCD], reg` writes to the first position. All eight positions can also be written by address.

### I/O instructions

| Instruction | What it does | Device access signals |
|---|---|---|
| `IN reg, [KBD]` | Transfers the oldest keyboard byte to MDR and then to the register. | `IO`, `Mem_R`, `En_KBD`, `Ld_MDR` |
| `OUT [LCD], reg` | Transfers the register value to MDR and then to the LCD. | `IO`, `Mem_W`, `En_MDR`, `Ld_LCD` |

Supported registers are `AX`, `BX`, `CX` and `DX`. Opcodes `50h–53h` encode `IN`, and `54h–57h` encode `OUT`, in that register order.

### Program catalog

On the `Programas` sheet, select an example in `B3` and choose **Simulador CPU → Cargar programa del catálogo**. You can also load the demos from the Control Center.

Loading uses the virtual assembler and Swap, replaces the active program, and resets the CPU, keyboard, LCD and cache counters. For the keyboard demo, load the program first and then enter the characters.

| Program | Expected result |
|---|---|
| Bucle aritmético AX–DX | Reaches `HLT` with `AX=12`, `BX=4`, `CX=0` and `DX=12`. |
| Eco teclado-LCD | `IN` reads a character from the keyboard and `OUT` displays it on the LCD. |
| Accesos dispersos | Reaches `HLT` with `AX=28`, page faults and positive cache miss counts. |

*Accesos dispersos* uses seven data pages and one code page. The loader preloads seven pages, leaving one absent. When an absent page is requested, the handler loads it and the CPU retries the operation.

## Hands-on guide in English

### 1. Compare the cache counters with the Log

1. Open **Simulador CPU → Abrir Centro de Control**.
2. Click **Demo Memoria y Caché** to load *Accesos dispersos*. Click **Ejecutar** and wait until the CPU reaches `HLT`.
3. In the panel, click **Verificar resultado del programa**. The documented run produced `AX=28`, six page faults, seven L1D misses and fourteen L2 misses.
4. To generate the comparison, open **Extensiones → Apps Script**, select `verificarCacheConLog` and click **Ejecutar**. When it finishes, return to the `Cache_IO` sheet.
5. Find the comparison table at `K38:O42`. Compare **Hits panel** with **Hits Log** and **Miss panel** with **Miss Log** for each row. In the screenshot, both sides report **0 hits and 7 misses** for L1D. The table shows `PASS` because all three levels match.

![The table compares panel and Log counters for L1I, L1D and L2 and shows PASS.](capturas/cache-log.png)

### 2. Follow a character from the keyboard to the LCD

1. In the Control Center, click **Demo E/S** to load *Eco teclado-LCD*.
2. Type `A` in the panel’s keyboard input and click **Enviar**. Repeat with `B`. You can also enter one character at a time in `Cache_IO!C33`.
3. Click **Ejecutar** and wait for `HLT`.
4. Open `Cache_IO`. The first LCD position shows `A`. The queue still holds `42h`, the code for `B`, and the indicator reads `1/8`.

The program executed `IN AX, [KBD]`, which removed `41h` (`A`) from the queue, followed by `OUT [LCD], AX`, which displayed the character. The program contains one `IN` instruction, so the second character remains in the queue.

![The LCD shows A in the first position and the keyboard still holds byte 42h in a queue reading 1/8.](capturas/teclado-lcd.png)

### 3. Create, save, edit and run a program

1. In the Control Center, click **Editor → Nuevo**. Under **Nombre**, enter `Mi primer programa`.
2. Paste the following under **Código ensamblador**:

   ```asm
   .code
   MOV AX, 12
   HLT
   ```

3. Click **Guardar**. To open the program again, select it under **Programa guardado**. You can edit the code and click **Guardar** again. Use **Duplicar** to create a copy under another name or **Borrar** to delete the program after confirmation.
4. Click **Ensamblar y ejecutar**. If the code contains a syntax error, the editor highlights the line and explains the cause. Correct it and try again.
5. When the editor closes, click **Ejecutar** directly in the Control Center. The CPU finishes at `HLT` and **Acumulador · AX** shows hexadecimal `0C`, which equals **12 in decimal**.

In the screenshot, this example is saved under the name `Demo Diego tarea 10`.

![Program editor showing Demo Diego tarea 10, MOV AX, 12 and HLT, and the Save and Assemble and Run buttons.](capturas/editor-programa.png)

### Verification and evidence

From the repository root, build the simulator and run the local tests:

```bash
node herramientas/construir.js
node herramientas/probar-local.js
```

For Google Sheets tests, copy `dist/SimuladorCompleto.gs` into Apps Script and run each function in the test matrix separately. Use a working copy of the spreadsheet. Some tests load programs and modify RAM, registers, the keyboard queue and the LCD.

All three catalog programs were verified in Google Sheets during development. The values shown for *Accesos dispersos* come from the documented FIFO run.

Node results verify the local simulation. Sheets screenshots document execution in the spreadsheet. Integrated-version verification is recorded in issue #29 and its pull request with the corresponding results and screenshots. Mark each test complete after it reports `PASS`.

## Matriz de pruebas / Test matrix

| Función / Function | Cobertura / Coverage |
|---|---|
| `probarJerarquiaCache` | L1I, L2 y reemplazo / L1I, L2 and replacement |
| `probarIntegracionCache` | MMU, L1I/L1D/L2, write-through, coherencia y porcentajes / MMU, L1I/L1D/L2, write-through, coherence and hit rates |
| `probarAnimacionCache` | Colores, líneas, contadores y Log / Colors, lines, counters and Log |
| `probarTecladoFIFO` | Capacidad, orden FIFO, vuelta circular y En_KBD / Capacity, FIFO order, wraparound and En_KBD |
| `probarLCD8x1` | Ocho caracteres, búfer y Ld_LCD / Eight characters, display buffer and Ld_LCD |
| `probarInOut` | Ciclo completo de CPU con IN/OUT / Full CPU cycle with IN/OUT |
| `probarCatalogoAritmetica` | Cuatro registros y resultado / Four registers and result |
| `probarCatalogoEco` | Teclado a LCD / Keyboard-to-LCD echo |
| `probarCatalogoDispersos` | Fallos de página, misses y HLT / Page faults, misses and HLT |