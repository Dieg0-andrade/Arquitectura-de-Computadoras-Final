// ######################################################################
// SimuladorCompleto.gs — ARCHIVO GENERADO AUTOMÁTICAMENTE. NO EDITAR A MANO.
// Se genera con: node herramientas/construir.js
// Generado: 2026-12-07T23:29:32.260Z
// ######################################################################

// ======================================================================
// ARCHIVO: src/Configuracion.gs
// ======================================================================
/**
 * Configuracion.gs
 * Constantes globales compartidas por todos los módulos: nombres de hojas,
 * mapa de memoria, posiciones de la matriz, guía de estilo (ESTILO) y paleta
 * de colores. Aquí solo hay constantes, nada de lógica.
 */

const HOJAS = {
  INICIO: 'Inicio',
  CPU: 'CPU',
  BUSES: 'Buses',
  RAM: 'RAM',
  CODIGO: 'Código',
  COMPILADOR: 'Compilador',
  LOG: 'Log',
  ISA: 'ISA',
  CACHE_IO: 'Cache_IO',
  SWAP: 'Swap',
  PROGRAMAS: 'Programas',
  TABLA_MARCOS: 'TablaMarcos'
};

/** Mapa de memoria (espacio de direcciones de 8 bits: 00h–FFh). */
const MAPA_MEMORIA = {
  TAMANO: 256,
  CODIGO_INICIO: 0x00,
  CODIGO_FIN: 0x7F,
  DATOS_INICIO: 0x80,
  DATOS_FIN: 0xFF,
  BYTE_MAX: 0xFF
};

/** Posición de la matriz 16x16 dentro de la hoja RAM (base 1). */
const MATRIZ_RAM = {
  FILA_ENCABEZADO: 3,   // fila con los encabezados de columna +0..+F
  PRIMERA_FILA: 4,      // primera fila de datos (direcciones 00h–0Fh)
  COL_ENCABEZADO: 2,    // columna B: encabezados de fila 00h..F0h
  PRIMERA_COL: 3,       // columna C: nibble bajo 0
  TAMANO: 16
};

/** Posición del inspector de memoria dentro de la hoja RAM. */
const INSPECTOR = {
  ENTRADA: 'U4',        // dirección que escribe el usuario (hex)
  COL_ETIQUETA: 20,     // columna T
  COL_VALOR: 21         // columna U
};

/**
 * Guía de estilo única del simulador (Examen Final, observación O-1 del docente).
 * Todos los módulos toman de aquí colores, fuentes y tamaños: nadie escribe un
 * color "a mano". Un mismo color significa lo mismo en todas las hojas:
 *
 *   ACTIVO   ámbar      destino de la transferencia · Ld_* · bit en 1 · paso actual
 *   ORIGEN   celeste    origen de la transferencia
 *   CONDUCE  verde      buffer tri-estado que conduce · bus activo
 *   HIGH_Z   gris       buffer en alta impedancia · bus o componente en reposo
 *   HIT      verde claro  acierto de caché
 *   MISS     rojo claro   fallo de caché · Page Fault · error
 */
const ESTILO = {
  FUENTE: 'Roboto',
  FUENTE_MONO: 'Roboto Mono',             // valores hex, binarios y código
  TAMANOS: { BANDA: 15, TITULO: 14, NORMAL: 10, PEQUENO: 9, NOTA: 8, VALOR: 13 },
  ALTO_BANDA: 36,                          // px de la fila de la banda de título

  MARCA: {
    OSCURO: '#263238',        // barras de título y encabezados
    ACENTO: '#F57C00',        // naranja del equipo: banda, pestaña de inicio y líneas de acento
    TEXTO: '#263238',
    TEXTO_SUAVE: '#546E7A',   // notas y subtítulos
    TEXTO_TENUE: '#B0BEC5',   // bits en 0 y señales en reposo
    TEXTO_CLARO: '#FFFFFF',   // texto sobre fondo oscuro
    BORDE: '#90A4AE',
    SUPERFICIE: '#FFFFFF'
  },

  SEMANTICA: {
    ACTIVO: '#FFD54F',
    ORIGEN: '#B3E5FC',
    CONDUCE: '#A5D6A7',
    HIGH_Z: '#CFD8DC',
    HIT: '#C8E6C9',
    MISS: '#FFCDD2',
    SEG_CODIGO: '#E3F2FD',
    SEG_DATOS: '#E8F5E9',
    ENTRADA: '#FFF8E1',       // celda que el usuario puede editar
    REPOSO: '#ECEFF1'         // registro o celda sin actividad
  },

  UNIDADES: {
    CONTROL: '#DDE7F7',
    ALU: '#EEF5DC',
    MEMORIA: '#F6E3E3',
    TABLERO: '#FFF3E0'
  },

  /** Color de la pestaña de cada hoja, agrupadas por tema. */
  PESTANAS: {
    Inicio: '#F57C00',
    CPU: '#263238', Buses: '#263238', Log: '#263238', ISA: '#263238',
    RAM: '#C62828', Swap: '#C62828', TablaMarcos: '#C62828',
    Cache_IO: '#1565C0',
    'Código': '#2E7D32', Programas: '#2E7D32', Compilador: '#2E7D32'
  },

  /** Hojas que se ocultan: el Final ya no pide el compilador de alto nivel (el código sigue en el repo). */
  HOJAS_OCULTAS: ['Compilador']
};

/** Paleta histórica de todo el libro: ahora sale de ESTILO (mismas claves que en el Parcial 2). */
const COLORES = {
  ENCABEZADO_FONDO: ESTILO.MARCA.OSCURO,
  ENCABEZADO_TEXTO: ESTILO.MARCA.TEXTO_CLARO,
  TITULO: ESTILO.MARCA.TEXTO,
  SEG_CODIGO: ESTILO.SEMANTICA.SEG_CODIGO,   // segmento de código
  SEG_DATOS: ESTILO.SEMANTICA.SEG_DATOS,     // segmento de datos
  ACTIVO: ESTILO.SEMANTICA.ACTIVO,           // componente / celda activa (destino)
  ORIGEN: ESTILO.SEMANTICA.ORIGEN,           // origen de una transferencia
  REGISTRO: ESTILO.SEMANTICA.REPOSO,         // registro en reposo
  UNIDAD_CONTROL: ESTILO.UNIDADES.CONTROL,
  UNIDAD_ALU: ESTILO.UNIDADES.ALU,
  UNIDAD_MEMORIA: ESTILO.UNIDADES.MEMORIA,
  ENTRADA: ESTILO.SEMANTICA.ENTRADA,
  BORDE: ESTILO.MARCA.BORDE
};

// ======================================================================
// ARCHIVO: src/Memoria.gs
// ======================================================================
/**
 * RAM física de 256 bytes y acceso a las celdas de la hoja RAM.
 */
const Memoria = {
  leer(direccion) {
    UtilMemoria.validarDireccion(direccion);
    const crudo = UtilMemoria.copiaRam_()[direccion];
    const valor = UtilMemoria.parsearByte(crudo);

    if (valor === null) {
      throw new Error(
        'Byte inválido "' + crudo + '" en la dirección ' + UtilMemoria.aHex(direccion) + 'h'
      );
    }
    return valor;
  },

  escribir(direccion, valor) {
    Memoria.escribirFisica_(direccion, valor);
    // Una escritura directa puede dejar copias antiguas en caché.
    Cache.invalidarPagina(direccion >> 5);
  },

  escribirFisica_(direccion, valor) {
    UtilMemoria.validarDireccion(direccion);
    UtilMemoria.validarByte(valor);
    UtilMemoria.celdaDe(direccion).setValue(UtilMemoria.aHex(valor));
    if (UtilMemoria.ram_) UtilMemoria.ram_[direccion] = UtilMemoria.aHex(valor);
    const lcd = Perifericos.lcd;
    if (direccion >= lcd.BASE) lcd.mostrar_(direccion - lcd.BASE, [valor]);
  },

  volcar() {
    return UtilMemoria.copiaRam_().map(texto => {
      const v = UtilMemoria.parsearByte(texto);
      return v === null ? 0 : v;
    });
  },

  cargar(inicio, bytes) {
    UtilMemoria.validarDireccion(inicio);

    if (inicio + bytes.length > MAPA_MEMORIA.TAMANO) {
      throw new Error(
        'El programa no cabe en memoria: ' + bytes.length +
        ' bytes desde ' + UtilMemoria.aHex(inicio) + 'h'
      );
    }

    bytes.forEach(b => UtilMemoria.validarByte(b));
    const actual = Memoria.volcar();
    bytes.forEach((b, i) => { actual[inicio + i] = b; });
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(actual));
    UtilMemoria.ram_ = actual.map(UtilMemoria.aHex);
    const lcd = Perifericos.lcd;
    const desde = Math.max(inicio, lcd.BASE);
    const fin = inicio + bytes.length;
    if (desde < fin) lcd.mostrar_(desde - lcd.BASE, actual.slice(desde, fin));
    Cache.invalidarTodo();
  },

  limpiar() {
    const ceros = new Array(MAPA_MEMORIA.TAMANO).fill(0);
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(ceros));
    UtilMemoria.ram_ = ceros.map(UtilMemoria.aHex);
    Perifericos.lcd.mostrar_(0, ceros.slice(Perifericos.lcd.BASE));
    Cache.invalidarTodo();
  }
};

const UtilMemoria = {
  /**
   * Copia en memoria del texto de las 256 celdas de la RAM (tarea 1-10): la
   * matriz se lee de la hoja una vez y cada escritura actualiza la hoja y la
   * copia. rangoMatriz() la olvida, porque quien pide la matriz puede
   * escribirla directamente, y Simulacion la olvida al empezar cada acción
   * para ver los valores editados a mano en la hoja RAM.
   */
  ram_: null,

  copiaRam_() {
    if (!UtilMemoria.ram_) {
      const valores = UtilMemoria.rangoMatriz().getDisplayValues();
      const textos = [];
      valores.forEach(fila => fila.forEach(v => textos.push(v)));
      UtilMemoria.ram_ = textos;
    }
    return UtilMemoria.ram_;
  },

  olvidar() {
    UtilMemoria.ram_ = null;
  },

  validarDireccion(direccion) {
    if (!Number.isInteger(direccion) || direccion < 0 || direccion >= MAPA_MEMORIA.TAMANO) {
      throw new Error('Dirección fuera de rango: ' + direccion + ' (válido 00h–FFh)');
    }
  },

  validarByte(valor) {
    if (!Number.isInteger(valor) || valor < 0 || valor > MAPA_MEMORIA.BYTE_MAX) {
      throw new Error('Valor fuera de rango: ' + valor + ' (válido 00h–FFh)');
    }
  },

  parsearByte(texto) {
    if (texto === null || texto === undefined) return null;
    let s = String(texto).trim().toUpperCase();
    if (s === '') return 0;
    if (s.indexOf('0X') === 0) s = s.slice(2);
    if (s.charAt(s.length - 1) === 'H') s = s.slice(0, -1);
    if (!/^[0-9A-F]{1,2}$/.test(s)) return null;
    return parseInt(s, 16);
  },

  aHex(valor) {
    return ('0' + valor.toString(16).toUpperCase()).slice(-2);
  },

  aBin(valor) {
    return ('00000000' + valor.toString(2)).slice(-8);
  },

  posicion(direccion) {
    return {
      fila: MATRIZ_RAM.PRIMERA_FILA + (direccion >> 4),
      col: MATRIZ_RAM.PRIMERA_COL + (direccion & 0x0F)
    };
  },

  direccionEn(fila, col) {
    const f = fila - MATRIZ_RAM.PRIMERA_FILA;
    const c = col - MATRIZ_RAM.PRIMERA_COL;
    if (f < 0 || f >= MATRIZ_RAM.TAMANO || c < 0 || c >= MATRIZ_RAM.TAMANO) {
      return -1;
    }
    return f * 16 + c;
  },

  segmentoDe(direccion) {
    return direccion <= MAPA_MEMORIA.CODIGO_FIN ? 'CODIGO' : 'DATOS';
  },

  aMatriz(bytes) {
    const matriz = [];
    for (let f = 0; f < MATRIZ_RAM.TAMANO; f++) {
      const fila = [];
      for (let c = 0; c < MATRIZ_RAM.TAMANO; c++) {
        fila.push(UtilMemoria.aHex(bytes[f * 16 + c]));
      }
      matriz.push(fila);
    }
    return matriz;
  },

  hoja() {
    return SpreadsheetApp.getActive().getSheetByName(HOJAS.RAM);
  },

  rangoMatriz() {
    UtilMemoria.ram_ = null;
    return UtilMemoria.hoja().getRange(
      MATRIZ_RAM.PRIMERA_FILA, MATRIZ_RAM.PRIMERA_COL,
      MATRIZ_RAM.TAMANO, MATRIZ_RAM.TAMANO
    );
  },

  celdaDe(direccion) {
    const p = UtilMemoria.posicion(direccion);
    return UtilMemoria.hoja().getRange(p.fila, p.col);
  }
};

// ======================================================================
// ARCHIVO: src/Registros.gs
// ======================================================================
/**
 * Registros.gs
 * Banco de registros del CPU. Cada registro vive en una celda con nombre de la
 * hoja CPU (ver NOMBRES en Libro.gs), así su valor siempre está visible y se
 * puede editar a mano durante la demostración.
 *
 * Registros de 8 bits (se guardan como hex de 2 dígitos):
 *   PC, IR, MAR, MDR, AX, BX, CX, DX, REN1, REN2, RESULTADO_ALU
 *   (AX, BX, CX y DX son los 4 registros de propósito general)
 * Banderas de 1 bit (R. Estado):
 *   ZF (cero), CF (acarreo/préstamo), SF (signo = bit 7)
 * Campos de texto de la Unidad de Control:
 *   OP_ALU, DECODIFICADO, ESTADO, FASE, MICROPASO, RELOJ, BUS_ULTIMO
 *
 * API pública:
 *   Registros.leer('PC')                     -> número 0..255
 *   Registros.escribir('PC', 0x06)           -> escribe el registro
 *   Registros.leerBanderas()                 -> {ZF, CF, SF}
 *   Registros.escribirBanderas({ZF: 1, ...}) -> actualiza solo las banderas indicadas
 *   Registros.leerTexto / escribirTexto      -> campos de texto
 *   Registros.instantanea()                  -> copia de todos los registros y banderas
 *   Registros.reiniciar()                    -> todo a cero y estado LISTO
 */

const LISTA_REGISTROS = ['PC', 'IR', 'MAR', 'MDR', 'AX', 'BX', 'CX', 'DX', 'REN1', 'REN2', 'RESULTADO_ALU'];
const LISTA_BANDERAS = ['ZF', 'CF', 'SF'];
const CAMPOS_TEXTO = ['OP_ALU', 'DECODIFICADO', 'ESTADO', 'FASE', 'MICROPASO', 'RELOJ', 'BUS_ULTIMO'];

const Registros = {

  leer(nombre) {
    Registros.validarRegistro_(nombre);
    if (nombre in Registros.valores_) return Registros.valores_[nombre];
    const crudo = Registros.rango_(nombre).getDisplayValue();
    const valor = UtilMemoria.parsearByte(crudo);
    if (valor === null) throw new Error('Valor inválido "' + crudo + '" en el registro ' + nombre);
    Registros.valores_[nombre] = valor;
    return valor;
  },

  escribir(nombre, valor) {
    Registros.validarRegistro_(nombre);
    UtilMemoria.validarByte(valor);
    Registros.valores_[nombre] = valor;
    Registros.rango_(nombre).setValue(UtilMemoria.aHex(valor));
  },

  leerBanderas() {
    const banderas = {};
    LISTA_BANDERAS.forEach(f => {
      if (!(f in Registros.valores_)) Registros.valores_[f] = Registros.rango_(f).getDisplayValue() === '1' ? 1 : 0;
      banderas[f] = Registros.valores_[f];
    });
    return banderas;
  },

  escribirBanderas(banderas) {
    Object.keys(banderas).forEach(f => {
      if (LISTA_BANDERAS.indexOf(f) === -1) throw new Error('Bandera desconocida: ' + f);
      Registros.valores_[f] = banderas[f] ? 1 : 0;
      Registros.rango_(f).setValue(banderas[f] ? '1' : '0');
    });
  },

  leerTexto(campo) {
    Registros.validarTexto_(campo);
    const clave = 'texto:' + campo;
    if (!(clave in Registros.valores_)) Registros.valores_[clave] = Registros.rango_(campo).getDisplayValue();
    return Registros.valores_[clave];
  },

  escribirTexto(campo, texto) {
    Registros.validarTexto_(campo);
    Registros.valores_['texto:' + campo] = String(texto);
    Registros.rango_(campo).setValue(String(texto));
  },

  /**
   * Olvida la copia en memoria: la próxima lectura vuelve a leer la hoja.
   * Simulacion lo llama al empezar cada acción (PASO, INSTRUCCIÓN, cada
   * instrucción de EJECUTAR), así un valor editado a mano en la hoja CPU se
   * ve en el siguiente paso aunque el programa esté corriendo.
   */
  olvidar() {
    Registros.valores_ = {};
  },

  instantanea() {
    const copia = {};
    LISTA_REGISTROS.forEach(r => { copia[r] = Registros.leer(r); });
    Object.assign(copia, Registros.leerBanderas());
    return copia;
  },

  reiniciar() {
    LISTA_REGISTROS.forEach(r => Registros.escribir(r, 0));
    Registros.escribirBanderas({ ZF: 0, CF: 0, SF: 0 });
    Registros.escribirTexto('OP_ALU', '—');
    Registros.escribirTexto('DECODIFICADO', '—');
    Registros.escribirTexto('ESTADO', 'LISTO');
    Registros.escribirTexto('FASE', '—');
    Registros.escribirTexto('MICROPASO', '—');
    Registros.escribirTexto('RELOJ', '0');
    Registros.escribirTexto('BUS_ULTIMO', '—');
  },

  esRegistro(nombre) {
    return LISTA_REGISTROS.indexOf(nombre) !== -1;
  },

  // ── Internos ────────────────────────────────────────────────────

  /** Guarda cada rango ya buscado: getRangeByName es lento si se llama en cada paso. */
  cache_: {},

  /**
   * Copia en memoria de los valores (tarea 1-10). Leer una celda después de
   * escribir otra obliga a Sheets a sincronizar y es lo más lento del
   * simulador; con esta copia las lecturas no tocan la hoja. Todas las
   * escrituras siguen yendo a la hoja, que continúa siendo la fuente de verdad.
   */
  valores_: {},

  rango_(nombre) {
    if (Registros.cache_[nombre]) return Registros.cache_[nombre];
    const nombreRango = NOMBRES[nombre];
    const rango = nombreRango && SpreadsheetApp.getActive().getRangeByName(nombreRango);
    if (!rango) throw new Error('No existe el rango con nombre de ' + nombre + '. Ejecuta "Preparar libro".');
    Registros.cache_[nombre] = rango;
    return rango;
  },

  validarRegistro_(nombre) {
    if (!Registros.esRegistro(nombre)) throw new Error('Registro desconocido: ' + nombre);
  },

  validarTexto_(campo) {
    if (CAMPOS_TEXTO.indexOf(campo) === -1) throw new Error('Campo desconocido: ' + campo);
  }
};

// ======================================================================
// ARCHIVO: src/ALU.gs
// ======================================================================
/**
 * ALU.gs
 * Unidad Aritmético-Lógica de 8 bits.
 *
 * ALU.calcular(op, a, b) es una función pura: recibe la operación y los dos
 * operandos (REN1 = a, REN2 = b) y devuelve el resultado de 8 bits y las
 * banderas. No toca la hoja, por eso se puede probar de forma aislada.
 *
 * ALU.ciclo(op) es la versión "hardware": lee REN1 y REN2 de la hoja, pone
 * la operación en C.OP, calcula y escribe el resultado y el R. Estado.
 *
 * Reglas de banderas:
 *   ZF = 1 si el resultado (8 bits) es 0
 *   SF = bit 7 del resultado (1 = negativo en complemento a 2)
 *   CF = ADD/INC: 1 si la suma pasa de FFh (acarreo)
 *        SUB/DEC/CMP: 1 si a < b (préstamo)
 *        AND/OR/XOR/NOT: siempre 0
 *   Nota: a diferencia de x86, aquí INC/DEC y NOT sí actualizan CF. Se eligió
 *   así para que todas las operaciones sigan una regla simple y uniforme.
 *
 * CMP calcula a - b solo para las banderas: guardar = false indica que el
 * resultado no se guarda en el registro destino.
 */

const OPERACIONES_ALU = {
  ADD: { aridad: 2, guardar: true },
  SUB: { aridad: 2, guardar: true },
  INC: { aridad: 1, guardar: true },
  DEC: { aridad: 1, guardar: true },
  CMP: { aridad: 2, guardar: false },
  AND: { aridad: 2, guardar: true },
  OR:  { aridad: 2, guardar: true },
  XOR: { aridad: 2, guardar: true },
  NOT: { aridad: 1, guardar: true }
};

const ALU = {

  /** Función pura: (op, a, b) -> {resultado, ZF, CF, SF, guardar}. */
  calcular(op, a, b) {
    const especificacion = OPERACIONES_ALU[op];
    if (!especificacion) throw new Error('Operación de ALU desconocida: ' + op);
    UtilMemoria.validarByte(a);
    if (especificacion.aridad === 2) UtilMemoria.validarByte(b);

    let crudo, acarreo;
    switch (op) {
      case 'ADD': crudo = a + b; acarreo = crudo > 0xFF; break;
      case 'INC': crudo = a + 1; acarreo = crudo > 0xFF; break;
      case 'SUB':
      case 'CMP': crudo = a - b; acarreo = a < b; break;
      case 'DEC': crudo = a - 1; acarreo = a < 1; break;
      case 'AND': crudo = a & b; acarreo = false; break;
      case 'OR':  crudo = a | b; acarreo = false; break;
      case 'XOR': crudo = a ^ b; acarreo = false; break;
      case 'NOT': crudo = ~a; acarreo = false; break;
    }

    const resultado = crudo & 0xFF;   // se recorta a 8 bits (también convierte negativos a C2)
    return {
      resultado: resultado,
      ZF: resultado === 0 ? 1 : 0,
      CF: acarreo ? 1 : 0,
      SF: (resultado >> 7) & 1,
      guardar: especificacion.guardar
    };
  },

  /**
   * Ciclo de la ALU sobre la hoja: C.OP ← op, lee REN1/REN2, escribe el
   * resultado y el R. Estado. Devuelve el mismo objeto que compute().
   */
  ciclo(op) {
    const a = Registros.leer('REN1');
    const b = Registros.leer('REN2');
    const salida = ALU.calcular(op, a, b);
    Registros.escribirTexto('OP_ALU', op);
    Registros.escribir('RESULTADO_ALU', salida.resultado);
    Registros.escribirBanderas({ ZF: salida.ZF, CF: salida.CF, SF: salida.SF });
    return salida;
  },

  /** Interpreta un byte como entero con signo en complemento a 2 (-128..127). */
  conSigno(valor) {
    return valor > 127 ? valor - 256 : valor;
  }
};

// ======================================================================
// ARCHIVO: src/ISA.gs
// ======================================================================
/**
 * ISA.gs
 * Conjunto de instrucciones (ISA) del simulador. Esta tabla es la única
 * fuente de verdad: la usan el ensamblador (mnemónico -> bytes), el
 * decodificador de la Unidad de Control (opcode -> instrucción) y la hoja ISA.
 *
 * Formato de instrucción (1 o 2 bytes):
 *   byte 1: opcode
 *   byte 2: operando (dato inmediato o dirección), solo si bytes = 2
 *
 * Modos de direccionamiento:
 *   implícito  -> sin operandos (HLT, NOP)
 *   registro   -> los operandos son registros (MOV AX, BX)
 *   inmediato  -> el byte 2 es el dato (MOV AX, 05h)
 *   directo    -> el byte 2 es una dirección de memoria (LOAD AX, [80h])
 *   absoluto   -> el byte 2 es la dirección de salto (JMP 06h)
 *
 * Organización de los opcodes por grupos (nibble alto):
 *   0x -> control   1x -> transferencia   2x -> aritmética
 *   3x -> lógica    4x -> saltos          5x -> entrada y salida (IN / OUT)
 *   6x..Ax -> variantes con CX y DX (Parcial 2, ver generarIsaRegistrosExtra_)
 *
 * Registros de propósito general: AX, BX, CX y DX (8 bits). Los opcodes del
 * Parcial 1 (solo AX y BX) NO cambian; las variantes con CX/DX usan opcodes
 * nuevos para no romper programas ya ensamblados.
 *
 * Campos de cada entrada:
 *   opcode, mnemonico, operandos (texto), bytes, modo, descripcion
 *   destino  -> destino: 'AX' | 'BX' | 'CX' | 'DX' | 'MEM' | null
 *   origen  -> origen: 'AX' | 'BX' | 'CX' | 'DX' | 'INM' | 'MEM' | 'DIR' | null
 *   alu  -> operación de ALU que usa (o null)
 */

const TABLA_ISA_PARCIAL1_ = [
  // ── Control ──
  { opcode: 0x00, mnemonico: 'HLT',   operandos: '',         bytes: 1, modo: 'implícito', destino: null,  origen: null,   alu: null,  descripcion: 'Detiene el reloj del CPU' },
  { opcode: 0x01, mnemonico: 'NOP',   operandos: '',         bytes: 1, modo: 'implícito', destino: null,  origen: null,   alu: null,  descripcion: 'No hace nada: solo consume un ciclo de instrucción' },

  // ── Transferencia de datos ──
  { opcode: 0x10, mnemonico: 'MOV',   operandos: 'AX, inm',  bytes: 2, modo: 'inmediato', destino: 'AX',  origen: 'INM',  alu: null,  descripcion: 'AX ← dato inmediato' },
  { opcode: 0x11, mnemonico: 'MOV',   operandos: 'BX, inm',  bytes: 2, modo: 'inmediato', destino: 'BX',  origen: 'INM',  alu: null,  descripcion: 'BX ← dato inmediato' },
  { opcode: 0x12, mnemonico: 'MOV',   operandos: 'AX, BX',   bytes: 1, modo: 'registro',  destino: 'AX',  origen: 'BX',   alu: null,  descripcion: 'AX ← BX' },
  { opcode: 0x13, mnemonico: 'MOV',   operandos: 'BX, AX',   bytes: 1, modo: 'registro',  destino: 'BX',  origen: 'AX',   alu: null,  descripcion: 'BX ← AX' },
  { opcode: 0x14, mnemonico: 'LOAD',  operandos: 'AX, [dir]', bytes: 2, modo: 'directo',  destino: 'AX',  origen: 'MEM',  alu: null,  descripcion: 'AX ← RAM[dir]' },
  { opcode: 0x15, mnemonico: 'LOAD',  operandos: 'BX, [dir]', bytes: 2, modo: 'directo',  destino: 'BX',  origen: 'MEM',  alu: null,  descripcion: 'BX ← RAM[dir]' },
  { opcode: 0x16, mnemonico: 'STORE', operandos: '[dir], AX', bytes: 2, modo: 'directo',  destino: 'MEM', origen: 'AX',   alu: null,  descripcion: 'RAM[dir] ← AX' },
  { opcode: 0x17, mnemonico: 'STORE', operandos: '[dir], BX', bytes: 2, modo: 'directo',  destino: 'MEM', origen: 'BX',   alu: null,  descripcion: 'RAM[dir] ← BX' },

  // ── Aritmética ──
  { opcode: 0x20, mnemonico: 'ADD',   operandos: 'AX, inm',  bytes: 2, modo: 'inmediato', destino: 'AX',  origen: 'INM',  alu: 'ADD', descripcion: 'AX ← AX + inm' },
  { opcode: 0x21, mnemonico: 'ADD',   operandos: 'AX, BX',   bytes: 1, modo: 'registro',  destino: 'AX',  origen: 'BX',   alu: 'ADD', descripcion: 'AX ← AX + BX' },
  { opcode: 0x22, mnemonico: 'ADD',   operandos: 'BX, inm',  bytes: 2, modo: 'inmediato', destino: 'BX',  origen: 'INM',  alu: 'ADD', descripcion: 'BX ← BX + inm' },
  { opcode: 0x23, mnemonico: 'ADD',   operandos: 'BX, AX',   bytes: 1, modo: 'registro',  destino: 'BX',  origen: 'AX',   alu: 'ADD', descripcion: 'BX ← BX + AX' },
  { opcode: 0x24, mnemonico: 'SUB',   operandos: 'AX, inm',  bytes: 2, modo: 'inmediato', destino: 'AX',  origen: 'INM',  alu: 'SUB', descripcion: 'AX ← AX − inm' },
  { opcode: 0x25, mnemonico: 'SUB',   operandos: 'AX, BX',   bytes: 1, modo: 'registro',  destino: 'AX',  origen: 'BX',   alu: 'SUB', descripcion: 'AX ← AX − BX' },
  { opcode: 0x26, mnemonico: 'SUB',   operandos: 'BX, inm',  bytes: 2, modo: 'inmediato', destino: 'BX',  origen: 'INM',  alu: 'SUB', descripcion: 'BX ← BX − inm' },
  { opcode: 0x27, mnemonico: 'SUB',   operandos: 'BX, AX',   bytes: 1, modo: 'registro',  destino: 'BX',  origen: 'AX',   alu: 'SUB', descripcion: 'BX ← BX − AX' },
  { opcode: 0x28, mnemonico: 'INC',   operandos: 'AX',       bytes: 1, modo: 'registro',  destino: 'AX',  origen: null,   alu: 'INC', descripcion: 'AX ← AX + 1' },
  { opcode: 0x29, mnemonico: 'INC',   operandos: 'BX',       bytes: 1, modo: 'registro',  destino: 'BX',  origen: null,   alu: 'INC', descripcion: 'BX ← BX + 1' },
  { opcode: 0x2A, mnemonico: 'DEC',   operandos: 'AX',       bytes: 1, modo: 'registro',  destino: 'AX',  origen: null,   alu: 'DEC', descripcion: 'AX ← AX − 1' },
  { opcode: 0x2B, mnemonico: 'DEC',   operandos: 'BX',       bytes: 1, modo: 'registro',  destino: 'BX',  origen: null,   alu: 'DEC', descripcion: 'BX ← BX − 1' },
  { opcode: 0x2C, mnemonico: 'CMP',   operandos: 'AX, inm',  bytes: 2, modo: 'inmediato', destino: 'AX',  origen: 'INM',  alu: 'CMP', descripcion: 'Banderas de AX − inm (no guarda)' },
  { opcode: 0x2D, mnemonico: 'CMP',   operandos: 'AX, BX',   bytes: 1, modo: 'registro',  destino: 'AX',  origen: 'BX',   alu: 'CMP', descripcion: 'Banderas de AX − BX (no guarda)' },
  { opcode: 0x2E, mnemonico: 'CMP',   operandos: 'BX, inm',  bytes: 2, modo: 'inmediato', destino: 'BX',  origen: 'INM',  alu: 'CMP', descripcion: 'Banderas de BX − inm (no guarda)' },
  { opcode: 0x2F, mnemonico: 'CMP',   operandos: 'BX, AX',   bytes: 1, modo: 'registro',  destino: 'BX',  origen: 'AX',   alu: 'CMP', descripcion: 'Banderas de BX − AX (no guarda)' },

  // ── Lógica ──
  { opcode: 0x30, mnemonico: 'AND',   operandos: 'AX, inm',  bytes: 2, modo: 'inmediato', destino: 'AX',  origen: 'INM',  alu: 'AND', descripcion: 'AX ← AX AND inm' },
  { opcode: 0x31, mnemonico: 'AND',   operandos: 'AX, BX',   bytes: 1, modo: 'registro',  destino: 'AX',  origen: 'BX',   alu: 'AND', descripcion: 'AX ← AX AND BX' },
  { opcode: 0x32, mnemonico: 'OR',    operandos: 'AX, inm',  bytes: 2, modo: 'inmediato', destino: 'AX',  origen: 'INM',  alu: 'OR',  descripcion: 'AX ← AX OR inm' },
  { opcode: 0x33, mnemonico: 'OR',    operandos: 'AX, BX',   bytes: 1, modo: 'registro',  destino: 'AX',  origen: 'BX',   alu: 'OR',  descripcion: 'AX ← AX OR BX' },
  { opcode: 0x34, mnemonico: 'XOR',   operandos: 'AX, inm',  bytes: 2, modo: 'inmediato', destino: 'AX',  origen: 'INM',  alu: 'XOR', descripcion: 'AX ← AX XOR inm' },
  { opcode: 0x35, mnemonico: 'XOR',   operandos: 'AX, BX',   bytes: 1, modo: 'registro',  destino: 'AX',  origen: 'BX',   alu: 'XOR', descripcion: 'AX ← AX XOR BX' },
  { opcode: 0x36, mnemonico: 'NOT',   operandos: 'AX',       bytes: 1, modo: 'registro',  destino: 'AX',  origen: null,   alu: 'NOT', descripcion: 'AX ← NOT AX' },
  { opcode: 0x37, mnemonico: 'NOT',   operandos: 'BX',       bytes: 1, modo: 'registro',  destino: 'BX',  origen: null,   alu: 'NOT', descripcion: 'BX ← NOT BX' },

  // ── Control de flujo ──
  { opcode: 0x40, mnemonico: 'JMP',   operandos: 'dir',      bytes: 2, modo: 'absoluto',  destino: null,  origen: 'DIR', alu: null,  descripcion: 'PC ← dir (salto incondicional)' },
  { opcode: 0x41, mnemonico: 'JZ',    operandos: 'dir',      bytes: 2, modo: 'absoluto',  destino: null,  origen: 'DIR', alu: null,  descripcion: 'Si ZF = 1: PC ← dir' },
  { opcode: 0x42, mnemonico: 'JNZ',   operandos: 'dir',      bytes: 2, modo: 'absoluto',  destino: null,  origen: 'DIR', alu: null,  descripcion: 'Si ZF = 0: PC ← dir' }
];

/**
 * Variantes con CX y DX (tarea 1-3). Esquema de opcodes:
 *
 *   18h–1Dh  MOV r, inm · LOAD r, [dir] · STORE [dir], r      (r = CX, DX)
 *   60h–63h  INC CX · INC DX · DEC CX · DEC DX
 *   64h–69h  ADD/SUB/CMP r, inm                                (r = CX, DX)
 *   70h–7Fh  MOV  destino, origen   ┐ opcode = base + 4·d + s
 *   80h–8Fh  ADD  destino, origen   │ con AX=0, BX=1, CX=2, DX=3
 *   90h–9Fh  SUB  destino, origen   │ (d = destino, s = origen, d ≠ s).
 *   A0h–AFh  CMP  destino, origen   ┘ Los pares (AX,BX) y (BX,AX) ya existen
 *                                     con sus opcodes del Parcial 1 (12h, 21h...),
 *                                     así que esos huecos quedan sin usar.
 *   50h-53h IN y 54h-57h OUT, en orden AX, BX, CX, DX. 58h-5Fh libres.
 */
const REGISTROS_ISA_ = ['AX', 'BX', 'CX', 'DX'];

function generarIsaRegistrosExtra_() {
  const lista = [];
  const agregar = (opcode, mnemonico, operandos, bytes, modo, destino, origen, alu, descripcion) =>
    lista.push({ opcode: opcode, mnemonico: mnemonico, operandos: operandos, bytes: bytes, modo: modo,
      destino: destino, origen: origen, alu: alu, descripcion: descripcion });
  const nuevos = ['CX', 'DX'];

  // E/S: el opcode identifica el registro y el segundo byte identifica el puerto.
  REGISTROS_ISA_.forEach((r, i) => {
    agregar(0x50 + i, 'IN', r + ', [KBD]', 2, 'E/S', r, 'KBD', null, 'Leer un byte del teclado en ' + r);
    agregar(0x54 + i, 'OUT', '[LCD], ' + r, 2, 'E/S', 'LCD', r, null, 'Enviar ' + r + ' al LCD');
  });

  // Transferencia con CX y DX
  nuevos.forEach((r, i) => {
    agregar(0x18 + i, 'MOV',   r + ', inm',   2, 'inmediato', r,     'INM', null, r + ' ← dato inmediato');
    agregar(0x1A + i, 'LOAD',  r + ', [dir]', 2, 'directo',   r,     'MEM', null, r + ' ← RAM[dir]');
    agregar(0x1C + i, 'STORE', '[dir], ' + r, 2, 'directo',   'MEM', r,     null, 'RAM[dir] ← ' + r);
  });

  // INC y DEC
  nuevos.forEach((r, i) => {
    agregar(0x60 + i, 'INC', r, 1, 'registro', r, null, 'INC', r + ' ← ' + r + ' + 1');
    agregar(0x62 + i, 'DEC', r, 1, 'registro', r, null, 'DEC', r + ' ← ' + r + ' − 1');
  });

  // ADD, SUB y CMP con dato inmediato
  [['ADD', 0x64, '+'], ['SUB', 0x66, '−'], ['CMP', 0x68, '−']].forEach(([m, base, signo]) => {
    nuevos.forEach((r, i) => {
      const desc = m === 'CMP' ? 'Banderas de ' + r + ' − inm (no guarda)' : r + ' ← ' + r + ' ' + signo + ' inm';
      agregar(base + i, m, r + ', inm', 2, 'inmediato', r, 'INM', m, desc);
    });
  });

  // MOV, ADD, SUB y CMP entre registros: opcode = base + 4·d + s
  [['MOV', 0x70, null, '←'], ['ADD', 0x80, 'ADD', '+'], ['SUB', 0x90, 'SUB', '−'], ['CMP', 0xA0, 'CMP', '−']]
    .forEach(([m, base, alu, signo]) => {
      REGISTROS_ISA_.forEach((d, i) => {
        REGISTROS_ISA_.forEach((s, j) => {
          if (i === j) return;                                  // no hay MOV AX, AX ni similares
          if ((i === 0 && j === 1) || (i === 1 && j === 0)) return; // ya existen en el Parcial 1
          let desc;
          if (m === 'MOV') desc = d + ' ← ' + s;
          else if (m === 'CMP') desc = 'Banderas de ' + d + ' − ' + s + ' (no guarda)';
          else desc = d + ' ← ' + d + ' ' + signo + ' ' + s;
          agregar(base + 4 * i + j, m, d + ', ' + s, 1, 'registro', d, s, alu, desc);
        });
      });
    });

  return lista;
}

/** Tabla completa, ordenada por opcode, incluidos los perifericos de E/S. */
const TABLA_ISA = TABLA_ISA_PARCIAL1_.concat(generarIsaRegistrosExtra_()).sort((a, b) => a.opcode - b.opcode);

const ISA = {

  /** Busca por opcode (número). Devuelve la entrada o null si no existe. */
  porOpcode(opcode) {
    return INDICE_ISA_.porOpcode()[opcode] || null;
  },

  /**
   * Busca por firma: mnemónico + tipos de operandos, p. ej.
   * ISA.porFirma('ADD', ['AX', 'INM']) -> entrada de 20h.
   * Tipos: 'AX', 'BX', 'CX', 'DX', 'INM', 'MEM' (dirección entre corchetes), 'DIR'.
   */
  porFirma(mnemonico, tiposOp) {
    const clave = ISA.claveFirma(mnemonico, tiposOp);
    return INDICE_ISA_.porFirma()[clave] || null;
  },

  claveFirma(mnemonico, tiposOp) {
    return String(mnemonico).toUpperCase() + ' ' + (tiposOp || []).join(',');
  },

  /** Tipos de operandos de una entrada, en el orden en que se escriben. */
  tiposOperandos(entrada) {
    if (entrada.bytes === 1 && !entrada.origen && !entrada.destino) return [];
    if (entrada.origen === 'DIR') return ['DIR'];
    if (entrada.destino === 'MEM') return ['MEM', entrada.origen];
    if (!entrada.origen) return [entrada.destino];
    return [entrada.destino, entrada.origen];
  },

  /** Texto legible de una instrucción ya decodificada: "ADD AX, 05h". */
  formatear(entrada, operando) {
    const hex = v => UtilMemoria.aHex(v) + 'h';
    const texto = entrada.operandos
      .replace('inm', operando !== undefined ? hex(operando) : 'inm')
      .replace('[dir]', operando !== undefined ? '[' + hex(operando) + ']' : '[dir]')
      .replace(/^dir$/, operando !== undefined ? hex(operando) : 'dir');
    return (entrada.mnemonico + ' ' + texto).trim();
  },

  /** Escribe la tabla en la hoja ISA (a partir de la fila 3). */
  escribirEnHoja() {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.ISA);
    const filas = TABLA_ISA.map(e => [
      UtilMemoria.aHex(e.opcode), e.mnemonico, e.operandos || '—', e.bytes, e.modo, e.descripcion
    ]);
    hoja.getRange(3, 1, 200, 6).clearContent();
    hoja.getRange(3, 1, filas.length, 6).setValues(filas);
  },

  /** Verifica que no haya opcodes ni firmas repetidas. Lanza error si las hay. */
  validar() {
    const vistosOp = {}, vistasFirma = {};
    TABLA_ISA.forEach(e => {
      if (vistosOp[e.opcode]) throw new Error('Opcode repetido: ' + UtilMemoria.aHex(e.opcode));
      vistosOp[e.opcode] = true;
      const clave = ISA.claveFirma(e.mnemonico, ISA.tiposOperandos(e));
      if (vistasFirma[clave]) throw new Error('Firma repetida: ' + clave);
      vistasFirma[clave] = true;
      if (e.bytes !== 1 && e.bytes !== 2) throw new Error('Tamaño inválido en ' + clave);
    });
    return true;
  }
};

/** Índices construidos una sola vez (búsqueda O(1)). */
const INDICE_ISA_ = {
  cacheOp_: null,
  cacheFirma_: null,
  porOpcode() {
    if (!this.cacheOp_) {
      this.cacheOp_ = {};
      TABLA_ISA.forEach(e => { this.cacheOp_[e.opcode] = e; });
    }
    return this.cacheOp_;
  },
  porFirma() {
    if (!this.cacheFirma_) {
      this.cacheFirma_ = {};
      TABLA_ISA.forEach(e => { this.cacheFirma_[ISA.claveFirma(e.mnemonico, ISA.tiposOperandos(e))] = e; });
    }
    return this.cacheFirma_;
  }
};

// ======================================================================
// ARCHIVO: src/Bus.gs
// ======================================================================
/**
 * Bus.gs
 * Buses del sistema con buffers tri-estado (tarea 1-5).
 *
 * ┌──────────────────── CPU ────────────────────┐
 * │  PC  IR  MAR  AX BX CX DX  REN1 REN2  ALU   │
 * │  ════════════ BUS DE DATOS INTERNO ═════════ │
 * │                    MDR (puente)              │
 * └─────────┬───────────┬─────────────┬─────────┘
 *    BUS DE DATOS      BUS DE         BUS DE CONTROL
 *    EXTERNO           DIRECCIONES    (Read, Write, IO, Clock)
 *    MDR ↔ RAM/KBD/LCD MAR → MMU/RAM  UC → memoria y E/S
 *
 * Reglas:
 *   - Un componente pone su valor en el bus solo si su buffer tri-estado
 *     CONDUCE (señal En_* = 1). Si no, queda en HIGH-Z (desconectado).
 *   - Como máximo un emisor por micro-paso (D-8). Dos emisores = error.
 *   - El MDR es el único registro conectado a los dos segmentos del bus de
 *     datos: RAM, teclado y LCD hablan con el CPU solo a través del MDR.
 *   - El MAR maneja el bus de direcciones cuando hay Read o Write.
 *
 * Bus.estadoBuffers(palabra) y Bus.estadoBuses(palabra) calculan, a partir
 * de la micro-palabra, qué buffers conducen y qué hace cada bus en el paso.
 *
 * Bus.transferir(origen, destino, inmediato, acceso) sigue moviendo los datos
 * como en el Parcial 1, y ahora además calcula la micro-palabra y el estado de
 * los buffers de cada transferencia (evento.palabra, evento.buses).
 * Todo acceso a 'RAM' pasa por AccesoMemoria (contrato D-9).
 *
 * Orígenes y destinos válidos de transferir():
 *   - cualquier registro de LISTA_REGISTROS ('PC', 'MAR', 'MDR', 'AX', ...)
 *   - 'RAM': la celda apuntada por MAR
 *       Bus.transferir('RAM', 'MDR')  ->  MDR ← RAM[MAR]   (lectura)
 *       Bus.transferir('MDR', 'RAM')  ->  RAM[MAR] ← MDR   (escritura)
 *   - 'INM': un valor constante que se pasa como tercer argumento
 *       Bus.transferir('INM', 'REN2', 1)  ->  REN2 ← 01h
 */

/** Estados posibles de un buffer tri-estado. */
const CONDUCE = 'CONDUCE';
const HIGH_Z = 'HIGH-Z';

/** Segmentos del bus de datos. */
const SEGMENTO_INTERNO = 'INTERNO';
const SEGMENTO_EXTERNO = 'EXTERNO';

/**
 * Componentes con buffer tri-estado de salida, en el orden en que se muestran.
 * MAR no está en el bus de datos: su buffer maneja el bus de direcciones.
 */
const BUFFERS_BUS = ['PC', 'IR', 'MDR', 'AX', 'BX', 'CX', 'DX', 'ALU', 'RAM', 'KBD', 'MAR'];

/** A qué segmento del bus de datos está conectado cada componente (MDR: a los dos). */
const CONEXIONES_BUS = {
  PC: SEGMENTO_INTERNO, IR: SEGMENTO_INTERNO, MAR: SEGMENTO_INTERNO,
  AX: SEGMENTO_INTERNO, BX: SEGMENTO_INTERNO, CX: SEGMENTO_INTERNO, DX: SEGMENTO_INTERNO,
  REN1: SEGMENTO_INTERNO, REN2: SEGMENTO_INTERNO, ALU: SEGMENTO_INTERNO,
  MDR: 'AMBOS',
  RAM: SEGMENTO_EXTERNO, KBD: SEGMENTO_EXTERNO, LCD: SEGMENTO_EXTERNO
};

const Bus = {

  oyentes_: [],

  // ── Buffers tri-estado ──────────────────────────────────────────

  /**
   * Estado de cada buffer en el micro-paso descrito por la palabra:
   *   { PC: 'HIGH-Z', MDR: 'CONDUCE', ..., MAR: 'CONDUCE' }
   * Lanza error si la palabra tiene 2 emisores o una conexión imposible.
   */
  estadoBuffers(palabra) {
    return Bus.estadoBuses(palabra).buffers;
  },

  /**
   * Estado completo de los buses en un micro-paso:
   * {
   *   buffers:      { componente: 'CONDUCE' | 'HIGH-Z' },
   *   emisor:       'MDR' | null,            componente que conduce al bus de datos
   *   receptores:   ['IR'],                  componentes que cargan (Ld_*) del bus
   *   datosInterno: { activo, emisor, receptores },
   *   datosExterno: { activo, emisor, receptores },
   *   direcciones:  { activo, origen: 'MAR'|null, destino: 'MEMORIA'|'E/S'|null },
   *   control:      { Read, Write, IO, Clock }
   * }
   */
  estadoBuses(palabra) {
    MicroPalabra.validar(palabra);
    const s = palabra.senales;
    const lectura = s.Mem_R === 1, escritura = s.Mem_W === 1, io = s.IO === 1;

    // Emisor del bus de datos (como mucho uno: ya lo garantizó validar).
    const senalEmisor = MicroPalabra.validarUnSoloEmisor(palabra);
    const emisor = senalEmisor ? senalEmisor.slice(3) : null;

    // Coherencia de las líneas de control con quien emite.
    if (emisor === 'RAM' && (!lectura || io)) throw new Error('En_RAM necesita Mem_R = 1 e IO = 0 (la RAM solo conduce en una lectura de memoria)');
    if (emisor === 'KBD' && (!lectura || !io)) throw new Error('En_KBD necesita Mem_R = 1 e IO = 1 (lectura del teclado)');
    if (lectura && emisor !== 'RAM' && emisor !== 'KBD') throw new Error('Mem_R activa pero ni la RAM ni el teclado conducen al bus (falta En_RAM o En_KBD)');
    if (s.Ld_LCD && (!escritura || !io)) throw new Error('Ld_LCD necesita Mem_W = 1 e IO = 1 (escritura en el LCD)');
    if (escritura && emisor !== 'MDR') throw new Error('Mem_W activa: solo el MDR puede conducir hacia la memoria o la E/S (falta En_MDR)');

    // Segmento por el que viaja el dato.
    let segmento = null;
    if (emisor === 'RAM' || emisor === 'KBD') segmento = SEGMENTO_EXTERNO;
    else if (emisor === 'MDR' && escritura) segmento = SEGMENTO_EXTERNO;
    else if (emisor) segmento = SEGMENTO_INTERNO;

    // Receptores (Ld_*) y el segmento en el que están.
    const receptores = [];
    const agregar = (nombre, seg) => {
      if (!segmento) throw new Error(nombre + ' intenta cargar del bus, pero ningún buffer conduce (bus en HIGH-Z)');
      if (seg !== segmento) {
        throw new Error(nombre + ' está en el bus de datos ' + seg.toLowerCase() + ' y el emisor ' + emisor +
          ' en el ' + segmento.toLowerCase() + ': el dato debe pasar por el MDR');
      }
      receptores.push(nombre);
    };
    ['PC', 'IR', 'MAR', 'REN1', 'REN2', 'AX', 'BX', 'CX', 'DX'].forEach(r => {
      if (s['Ld_' + r]) agregar(r, SEGMENTO_INTERNO);
    });
    if (s.Ld_MDR) agregar('MDR', lectura ? SEGMENTO_EXTERNO : SEGMENTO_INTERNO);
    if (escritura && !io) agregar('RAM', SEGMENTO_EXTERNO);
    if (s.Ld_LCD) agregar('LCD', SEGMENTO_EXTERNO);
    if (escritura && io && !s.Ld_LCD) throw new Error('Escritura de E/S (IO = 1, Mem_W = 1) sin dispositivo destino (falta Ld_LCD)');
    if (emisor && receptores.length === 0) throw new Error(emisor + ' conduce al bus pero nadie carga el dato (falta un Ld_*)');

    // Buffers: conduce el emisor; el MAR conduce al bus de direcciones si hay Read o Write.
    const buffers = {};
    BUFFERS_BUS.forEach(c => { buffers[c] = HIGH_Z; });
    if (emisor) buffers[emisor] = CONDUCE;
    const usaDirecciones = lectura || escritura;
    if (usaDirecciones) buffers.MAR = CONDUCE;

    const bus = seg => ({
      activo: segmento === seg,
      emisor: segmento === seg ? emisor : null,
      receptores: segmento === seg ? receptores.slice() : []
    });

    return {
      buffers: buffers,
      emisor: emisor,
      receptores: receptores,
      segmento: segmento,
      datosInterno: bus(SEGMENTO_INTERNO),
      datosExterno: bus(SEGMENTO_EXTERNO),
      direcciones: {
        activo: usaDirecciones,
        origen: usaDirecciones ? 'MAR' : null,
        destino: usaDirecciones ? (io ? 'E/S' : 'MEMORIA') : null
      },
      control: { Read: s.Mem_R, Write: s.Mem_W, IO: s.IO, Clock: 1 }
    };
  },

  /** Texto para el log: "Bus interno: MDR → IR · conducen: MDR · resto HIGH-Z". */
  describirBuses(estado) {
    const partes = [];
    if (!estado.emisor) partes.push('Bus de datos en HIGH-Z');
    else partes.push('Bus ' + estado.segmento.toLowerCase() + ': ' + estado.emisor + ' → ' + estado.receptores.join(', '));
    if (estado.direcciones.activo) partes.push('Direcciones: MAR → ' + estado.direcciones.destino);
    const conducen = BUFFERS_BUS.filter(c => estado.buffers[c] === CONDUCE);
    partes.push('Conducen: ' + (conducen.length ? conducen.join(', ') : 'ninguno') + ' · resto HIGH-Z');
    return partes.join(' · ');
  },

  // ── Transferencias (Parcial 1, sin cambios de firma) ─────────────

  /**
   * Mueve un byte de origen a destino. Devuelve un objeto con el detalle
   * de la transferencia: {origen, destino, valor, direccion, acceso, palabra, buses}.
   * `acceso` ('I' | 'D') solo se usa cuando origen o destino es 'RAM'.
   * `palabra` y `buses` son null para 'INM' (constante que pone la UC, sin buffer).
   */
  transferir(origen, destino, inmediato, acceso) {
    if (destino === 'LCD' && origen !== 'MDR') {
      throw new Error('El LCD solo recibe datos del MDR');
    }
    if (origen === 'KBD' && destino !== 'MDR') {
      throw new Error('El teclado solo entrega datos al MDR');
    }
    if (origen === destino) throw new Error('Origen y destino iguales: ' + origen);
    if (destino === 'INM') throw new Error('INM no puede ser destino');

    // Micro-palabra y buffers del paso: si la conexión es imposible, falla antes de mover nada.
    let palabra = null, buses = null;
    if (origen !== 'INM' && Bus.tieneConexion_(origen) && Bus.tieneConexion_(destino)) {
      palabra = MicroPalabra.paraMicroOperacion({ tipo: 'bus', origen: origen, destino: destino });
      buses = Bus.estadoBuses(palabra);
    }

    let direccion = null;
    const usaRam = origen === 'RAM' || destino === 'RAM';
    if (usaRam || origen === 'KBD' || destino === 'LCD') direccion = Registros.leer('MAR');
    const tipoAcceso = usaRam ? (acceso || 'D') : null;

    const valor = Bus.leerDe_(origen, direccion, inmediato, tipoAcceso);
    Bus.escribirEn_(destino, valor, direccion);

    const evento = {
      origen: origen, destino: destino, valor: valor, direccion: direccion, acceso: tipoAcceso,
      palabra: palabra, buses: buses
    };
    Registros.escribirTexto('BUS_ULTIMO', Bus.describir(evento));
    Bus.oyentes_.forEach(fn => fn(evento));
    return evento;
  },

  /** Texto legible: "PC → MAR (06h)" o "RAM[06h] → MDR (23h)". */
  describir(evento) {
    const hex = v => UtilMemoria.aHex(v) + 'h';
    const nombre = n => n === 'RAM' ? 'RAM[' + hex(evento.direccion) + ']' : n;
    return nombre(evento.origen) + ' → ' + nombre(evento.destino) + ' (' + hex(evento.valor) + ')';
  },

  /** Registra una función que se llama después de cada transferencia. */
  suscribir(fn) {
    Bus.oyentes_.push(fn);
  },

  limpiarSuscriptores() {
    Bus.oyentes_ = [];
  },

  // ── Internos ────────────────────────────────────────────────────

  /** true si el nombre es un componente conectado al bus ('RESULTADO_ALU' cuenta como ALU). */
  tieneConexion_(nombre) {
    return nombre === 'RESULTADO_ALU' || nombre in CONEXIONES_BUS;
  },

  leerDe_(origen, direccion, inmediato, tipoAcceso) {
    if (origen === 'INM') {
      UtilMemoria.validarByte(inmediato);
      return inmediato;
    }
    if (origen === 'KBD') return Perifericos.teclado.desencolar();
    if (origen === 'RAM') return AccesoMemoria.leer(direccion, tipoAcceso).valor;
    if (Registros.esRegistro(origen)) return Registros.leer(origen);
    throw new Error('Origen de bus desconocido: ' + origen);
  },

  escribirEn_(destino, valor, direccion) {
    if (destino === 'LCD') {
      return Perifericos.lcd.escribir(direccion - Perifericos.lcd.BASE, valor);
    }
    if (destino === 'RAM') return AccesoMemoria.escribir(direccion, valor);
    if (Registros.esRegistro(destino)) return Registros.escribir(destino, valor);
    throw new Error('Destino de bus desconocido: ' + destino);
  }
};

// ======================================================================
// ARCHIVO: src/EnsambladorLexico.gs
// ======================================================================
/**
 * EnsambladorLexico.gs
 * Analizador léxico del ensamblador: convierte una línea de texto en tokens.
 *
 * Sintaxis aceptada (una instrucción por línea):
 *   .data / .code                  directivas de sección
 *   nombre DB 5                    variable en el segmento de datos
 *   bucle:                         definición de etiqueta
 *   MOV AX, 05h                    mnemónico + operandos separados por coma
 *   LOAD BX, [nombre]              corchetes = dirección de memoria
 *   ; comentario                   todo lo que sigue a ';' se ignora
 *
 * Números: decimal (15), hexadecimal con prefijo 0x (0x0F) o con sufijo h
 * empezando por dígito (0Fh, 0FFh). Se admiten negativos (-1 = FFh).
 */

const TIPO_TOKEN = {
  DIRECTIVA: 'DIRECTIVA',     // .data .code
  ETIQUETA: 'ETIQUETA',       // bucle:
  MNEMONICO: 'MNEMONICO',     // MOV ADD JZ ...
  REGISTRO: 'REGISTRO',       // AX BX CX DX
  DB: 'DB',                   // declaración de dato
  NUMERO: 'NUMERO',           // 15 0x0F 0Fh
  IDENTIFICADOR: 'IDENT',     // nombres de variables o etiquetas usadas
  CORCHETE_ABRE: '[',
  CORCHETE_CIERRA: ']',
  COMA: ','
};

const REGISTROS_ENSAMBLADOR = ['AX', 'BX', 'CX', 'DX'];

const LexerEnsamblador = {

  /**
   * Devuelve la lista de tokens de una línea: [{tipo, texto, valor?, linea}].
   * Lanza un error si encuentra un carácter que no reconoce.
   */
  tokenizar(texto, linea) {
    const codigo = String(texto === undefined || texto === null ? '' : texto).split(';')[0];
    const patron = /\s*(?:(\.[A-Za-z]+)|([A-Za-z_][A-Za-z0-9_]*):|(\[)|(\])|(,)|(-?0[xX][0-9A-Fa-f]+|-?[0-9][0-9A-Fa-f]*[hH]|-?[0-9]+)(?![A-Za-z0-9_])|([A-Za-z_][A-Za-z0-9_]*)|(\S))/y;
    const tokens = [];
    let m;
    while (patron.lastIndex < codigo.length && (m = patron.exec(codigo)) !== null) {
      if (m[0].trim() === '') break;
      if (m[1]) tokens.push({ tipo: TIPO_TOKEN.DIRECTIVA, texto: m[1].toLowerCase(), linea: linea });
      else if (m[2]) tokens.push({ tipo: TIPO_TOKEN.ETIQUETA, texto: m[2], linea: linea });
      else if (m[3]) tokens.push({ tipo: TIPO_TOKEN.CORCHETE_ABRE, texto: '[', linea: linea });
      else if (m[4]) tokens.push({ tipo: TIPO_TOKEN.CORCHETE_CIERRA, texto: ']', linea: linea });
      else if (m[5]) tokens.push({ tipo: TIPO_TOKEN.COMA, texto: ',', linea: linea });
      else if (m[6]) {
        const valor = LexerEnsamblador.parsearNumero(m[6]);
        if (valor === null) throw new Error('Número fuera de 8 bits: ' + m[6]);
        tokens.push({ tipo: TIPO_TOKEN.NUMERO, texto: m[6], valor: valor, linea: linea });
      }
      else if (m[7]) tokens.push(LexerEnsamblador.clasificarPalabra_(m[7], linea));
      else throw new Error('Carácter no reconocido: "' + m[8] + '"');
    }
    return tokens;
  },

  /** "15" -> 15, "0x0F" -> 15, "0Fh" -> 15, "-1" -> 255. Fuera de -128..255 -> null. */
  parsearNumero(texto) {
    let s = String(texto).trim().toUpperCase();
    let negativo = false;
    if (s.startsWith('-')) { negativo = true; s = s.slice(1); }
    let valor;
    if (s.startsWith('0X')) valor = parseInt(s.slice(2), 16);
    else if (s.endsWith('H')) valor = parseInt(s.slice(0, -1), 16);
    else valor = parseInt(s, 10);
    if (isNaN(valor)) return null;
    if (negativo) valor = -valor;
    if (valor < -128 || valor > 255) return null;
    return valor & 0xFF;
  },

  /** Conjunto de mnemónicos válidos, tomado de la tabla ISA. */
  mnemonicos() {
    const conjunto = {};
    TABLA_ISA.forEach(e => { conjunto[e.mnemonico] = true; });
    return conjunto;
  },

  clasificarPalabra_(palabra, linea) {
    const mayus = palabra.toUpperCase();
    if (REGISTROS_ENSAMBLADOR.indexOf(mayus) !== -1) return { tipo: TIPO_TOKEN.REGISTRO, texto: mayus, linea: linea };
    if (mayus === 'DB') return { tipo: TIPO_TOKEN.DB, texto: 'DB', linea: linea };
    if (LexerEnsamblador.mnemonicos()[mayus]) return { tipo: TIPO_TOKEN.MNEMONICO, texto: mayus, linea: linea };
    return { tipo: TIPO_TOKEN.IDENTIFICADOR, texto: palabra, linea: linea };
  }
};

// ======================================================================
// ARCHIVO: src/Ensamblador.gs
// ======================================================================
/**
 * Ensamblador.gs
 * Ensamblador de dos pasadas: texto en ensamblador -> bytes en memoria.
 *
 *   Primera pasada: recorre las líneas, calcula la dirección de cada
 *     instrucción (código desde 00h) y de cada variable (datos desde 80h)
 *     y arma la tabla de símbolos. Hace falta porque un salto puede usar
 *     una etiqueta que se define más abajo (JNZ bucle antes de "bucle:").
 *   Segunda pasada: con todas las direcciones conocidas, genera los bytes
 *     (opcode + operando) usando la tabla ISA.
 *
 * Ensamblador.ensamblar(lineas) devuelve:
 *   { ok, errores[{linea, mensaje}], simbolos[{nombre, tipo, direccion}],
 *     listado[{direccion, bytes[], fuente, linea}], memoria: number[256],
 *     tokens[{linea, tipo, texto}] }
 * No toca la hoja: es una función pura y se puede probar de forma aislada.
 */

const SALTOS = ['JMP', 'JZ', 'JNZ'];

const Ensamblador = {

  
  CLAVE_MODO_VIRTUAL: 'ENSAMBLADOR_DATOS_VIRTUALES',

  modoVirtualActivo() {
    return PropertiesService.getDocumentProperties()
      .getProperty(Ensamblador.CLAVE_MODO_VIRTUAL) === '1';
  },

  activarModoVirtual(activo) {
    PropertiesService.getDocumentProperties()
      .setProperty(
        Ensamblador.CLAVE_MODO_VIRTUAL,
        activo ? '1' : '0'
      );

    MMU.activarMemoriaVirtual(Boolean(activo));
  },


  ensamblar(lineas, opciones) {
  const virtual = Boolean(opciones && opciones.virtual);
    const res = {
      ok: false, errores: [], simbolos: [], listado: [], tokens: [],
      memoria: new Array(virtual ? 512 : MAPA_MEMORIA.TAMANO).fill(0),
      virtual: virtual
    };
    const error = (linea, mensaje) => res.errores.push({ linea: linea, mensaje: mensaje });

    // ── Análisis de cada línea ─────────────────────────────────────
    const sentencias = [];
    lineas.forEach((texto, i) => {
      const linea = i + 1;
      try {
        const tokens = LexerEnsamblador.tokenizar(texto, linea);
        tokens.forEach(t => res.tokens.push({ linea: linea, tipo: t.tipo, texto: t.texto }));
        const s = Ensamblador.analizarLinea_(tokens, linea);
        if (s) { s.fuente = String(texto).split(';')[0].trim(); sentencias.push(s); }
      } catch (e) {
        error(linea, e.message);
      }
    });

    // ── Primera pasada: direcciones y tabla de símbolos ────────────
    const tabla = {};
    let seccion = 'code';
    let dirCodigo = MAPA_MEMORIA.CODIGO_INICIO;
    let dirDatos = virtual ? 0x100 : MAPA_MEMORIA.DATOS_INICIO;

    const definir = (nombre, tipo, direccion, linea) => {
      if (tabla[nombre]) return error(linea, 'Símbolo duplicado: ' + nombre);
      tabla[nombre] = { nombre: nombre, tipo: tipo, direccion: direccion };
    };

    sentencias.forEach(s => {
      if (s.directiva) { seccion = s.directiva === '.data' ? 'data' : 'code'; return; }

      if (seccion === 'data') {
        if (s.mnemonico) return error(s.linea, 'Instrucción dentro de .data: ' + s.mnemonico);
        if (s.etiqueta && !s.dato) return error(s.linea, 'En .data se esperaba "nombre DB valor"');
        if (s.dato) {
          definir(s.dato.nombre, 'variable', dirDatos, s.linea);
          s.direccion = dirDatos;
          dirDatos += s.dato.valores.length;
          if (dirDatos - 1 > (virtual ? 0x1DF : MAPA_MEMORIA.DATOS_FIN)) {
             error(s.linea, virtual
                   ? 'El segmento de datos supera 1DFh (VPN 15 reservada para E/S)'
                   : 'El segmento de datos pasa de FFh');
}
        }
        return;
      }

      if (s.dato) return error(s.linea, 'DB solo se permite dentro de .data');
      if (s.etiqueta) definir(s.etiqueta, 'etiqueta', dirCodigo, s.linea);
      if (s.mnemonico) {
        s.entrada = ISA.porFirma(s.mnemonico, s.operandos.map(o => o.tipo));
        if (!s.entrada) {
          const firma = s.operandos.map(o => o.tipo).join(', ');
          return error(s.linea, 'Operandos no válidos para ' + s.mnemonico + (firma ? ' (' + firma + ')' : ' (sin operandos)'));
        }
        s.direccion = dirCodigo;
        dirCodigo += s.entrada.bytes;
        if (dirCodigo - 1 > (virtual ? 0xFF : MAPA_MEMORIA.CODIGO_FIN)) {
            error(s.linea, virtual
                  ? 'El programa supera 0FFh (paginas de codigo llenas)'
                  : 'El programa pasa de 7Fh (segmento de código lleno)');
}
      }
    });

    res.simbolos = Object.keys(tabla).map(k => tabla[k]);

    // ── Segunda pasada: generación de bytes ────────────────────────
    sentencias.forEach(s => {
      if (s.dato && s.direccion !== undefined) {
        s.dato.valores.forEach((v, i) => { res.memoria[s.direccion + i] = v; });
        res.listado.push({ direccion: s.direccion, bytes: s.dato.valores.slice(), fuente: s.fuente, linea: s.linea });
        return;
      }
      if (!s.entrada) return;
      const bytes = [s.entrada.opcode];
      if (s.entrada.bytes === 2) {
        const op = s.operandos.find(o => o.tipo === 'INM' || o.tipo === 'MEM' || o.tipo === 'DIR' || o.tipo === 'KBD' || o.tipo === 'LCD');
        const valor = Ensamblador.resolver_(op, tabla, s.linea, error);
        
        let valorCodificado = valor;

        if (valor !== null &&
            virtual &&
            op.tipo === 'MEM' &&
            valor >= 0x100 &&
            valor <= 0x1DF) {
          valorCodificado = valor - 0x100;
        }

        if (valorCodificado !== null &&
            (!Number.isInteger(valorCodificado) ||
             valorCodificado < 0 ||
             valorCodificado > 0xFF)) {
          error(
            s.linea,
            'Operando fuera de rango de 8 bits: ' + valor
          );
          bytes.push(0);
        } else {
          bytes.push(
            valorCodificado === null ? 0 : valorCodificado
          );
        }

      }
      bytes.forEach((b, i) => { res.memoria[s.direccion + i] = b; });
      res.listado.push({ direccion: s.direccion, bytes: bytes, fuente: s.fuente, linea: s.linea });
    });

    res.listado.sort((a, b) => a.direccion - b.direccion);
    res.errores.sort((a, b) => a.linea - b.linea);
    res.ok = res.errores.length === 0;
    return res;
  },

  /**
   * Una línea de tokens -> sentencia:
   *   {linea, directiva?, etiqueta?, mnemonico?, operandos[], dato?{nombre, valores[]}}
   * Devuelve null si la línea está vacía.
   */
  analizarLinea_(tokens, linea) {
    if (tokens.length === 0) return null;
    const s = { linea: linea, operandos: [] };
    let i = 0;

    if (tokens[0].tipo === TIPO_TOKEN.DIRECTIVA) {
      if (tokens[0].texto !== '.data' && tokens[0].texto !== '.code') {
        throw new Error('Directiva desconocida: ' + tokens[0].texto + ' (usa .data o .code)');
      }
      if (tokens.length > 1) throw new Error('Texto sobrante después de ' + tokens[0].texto);
      s.directiva = tokens[0].texto;
      return s;
    }

    // nombre DB v1, v2 ...   ó   nombre: DB v1
    const esDato = (tokens[0].tipo === TIPO_TOKEN.IDENTIFICADOR || tokens[0].tipo === TIPO_TOKEN.ETIQUETA) &&
      tokens[1] && tokens[1].tipo === TIPO_TOKEN.DB;
    if (esDato) {
      const valores = [];
      let j = 2;
      while (j < tokens.length) {
        if (tokens[j].tipo !== TIPO_TOKEN.NUMERO) throw new Error('DB espera números, se encontró "' + tokens[j].texto + '"');
        valores.push(tokens[j].valor);
        j++;
        if (j < tokens.length) {
          if (tokens[j].tipo !== TIPO_TOKEN.COMA) throw new Error('Se esperaba una coma entre valores de DB');
          j++;
        }
      }
      if (valores.length === 0) throw new Error('DB sin valor');
      s.dato = { nombre: tokens[0].texto, valores: valores };
      return s;
    }

    if (tokens[i].tipo === TIPO_TOKEN.ETIQUETA) { s.etiqueta = tokens[i].texto; i++; }
    if (i >= tokens.length) return s;

    if (tokens[i].tipo !== TIPO_TOKEN.MNEMONICO) {
      throw new Error('Instrucción desconocida: "' + tokens[i].texto + '"');
    }
    s.mnemonico = tokens[i].texto;
    i++;

    // Operandos separados por coma
    while (i < tokens.length) {
      const inicio = i;
      let operando;
      const t = tokens[i];
      if (t.tipo === TIPO_TOKEN.REGISTRO) {
        operando = { tipo: t.texto };
        i++;
      } else if (t.tipo === TIPO_TOKEN.CORCHETE_ABRE) {
        const dentro = tokens[i + 1];
        if (!dentro || (dentro.tipo !== TIPO_TOKEN.NUMERO && dentro.tipo !== TIPO_TOKEN.IDENTIFICADOR)) {
          throw new Error('Se esperaba una dirección o variable dentro de [ ]');
        }
        if (!tokens[i + 2] || tokens[i + 2].tipo !== TIPO_TOKEN.CORCHETE_CIERRA) throw new Error('Falta "]"');
        const puerto = dentro.texto.toUpperCase();
        const esPuerto = (s.mnemonico === 'IN' && puerto === 'KBD') ||
          (s.mnemonico === 'OUT' && puerto === 'LCD');
        operando = { tipo: esPuerto ? puerto : 'MEM', token: dentro };
        i += 3;
      } else if (t.tipo === TIPO_TOKEN.NUMERO || t.tipo === TIPO_TOKEN.IDENTIFICADOR) {
        operando = { tipo: SALTOS.indexOf(s.mnemonico) !== -1 ? 'DIR' : 'INM', token: t };
        i++;
      } else {
        throw new Error('Operando no válido: "' + t.texto + '"');
      }
      s.operandos.push(operando);
      if (i < tokens.length) {
        if (tokens[i].tipo !== TIPO_TOKEN.COMA) throw new Error('Se esperaba una coma después de "' + tokens[inicio].texto + '"');
        i++;
        if (i >= tokens.length) throw new Error('Falta un operando después de la coma');
      }
    }
    return s;
  },

  /** Valor numérico de un operando: número literal o dirección de un símbolo. */
  resolver_(operando, tabla, linea, error) {
    if (operando.tipo === 'KBD') return Perifericos.teclado.BASE;
    if (operando.tipo === 'LCD') return Perifericos.lcd.BASE;
    const t = operando.token;
    if (t.tipo === TIPO_TOKEN.NUMERO) return t.valor;
    const simbolo = tabla[t.texto];
    if (!simbolo) { error(linea, 'Símbolo no definido: ' + t.texto); return null; }
    return simbolo.direccion;
  },

  // ── Integración con la hoja ─────────────────────────────────────

  /** Lee el programa en ensamblador de la hoja Código (columna E). */
  leerFuente() {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
    return hoja.getRange(4, 5, 100, 1).getDisplayValues().map(f => f[0]);
  },

  
  /**
   * Carga el programa en memoria.
   * Los programas antiguos mantienen el modo RAM plana.
   */
  cargarEnMemoria(resultado) {
    if (!resultado.ok) {
      throw new Error('No se puede cargar un programa con errores');
    }

    if (!resultado.virtual) {
      Ensamblador.activarModoVirtual(false);
      Memoria.cargar(0, resultado.memoria);
      Cache.invalidarTodo();
      return;
    }

    return Ensamblador.cargarVirtual_(resultado);
  },

  /**
   * Guarda 512 bytes en Swap y precarga en RAM
   * las paginas mas utiles para iniciar el programa.
   */
  cargarVirtual_(resultado) {
    const imagen = resultado.memoria;

    if (!Array.isArray(imagen) || imagen.length !== 512) {
      throw new Error('La imagen virtual debe tener 512 bytes');
    }

    // Guardar las paginas 0 a 14 en Swap.
    // VPN 15 queda reservada para entrada/salida.
    for (let vpn = 0; vpn < 15; vpn++) {
      const inicio = vpn * 32;
      Swap.escribirPagina(
        vpn,
        imagen.slice(inicio, inicio + 32)
      );
    }

    // Invalidar cache y restablecer tabla de paginas.
    Cache.invalidarTodo();

    const filas = [];

    for (let vpn = 0; vpn < 16; vpn++) {
      filas.push([
        vpn,
        vpn === 15 ? 1 : 0,
        vpn === 15 ? 7 : '',
        0,
        0
      ]);
    }

    TablaMarcos.rango_().setValues(filas);
    ManejadorFallos.reiniciar();

    // Limpiar PFN 0 a 6 sin tocar el PFN 7 de E/S.
    Memoria.cargar(0, new Array(224).fill(0));

    // Identificar las paginas utilizadas por el programa.
    const usadas = new Set([0]);

    resultado.listado.forEach(entrada => {
      for (let i = 0; i < entrada.bytes.length; i++) {
        const vpn = Math.floor(
          (entrada.direccion + i) / 32
        );

        if (vpn >= 0 && vpn < 15) {
          usadas.add(vpn);
        }
      }
    });

    // Priorizar el inicio del codigo y los datos.
    const prioridad = vpn => {
      if (vpn === 0) return -1;
      if (vpn >= 8) return vpn - 8;
      return vpn + 20;
    };

    const paginas = Array.from(usadas)
      .sort((a, b) => prioridad(a) - prioridad(b));

    let marco = 0;

    paginas.forEach(vpn => {
      if (marco >= 7) return;

      const inicio = vpn * 32;
      const bytes = imagen.slice(inicio, inicio + 32);

      Memoria.cargar(marco * 32, bytes);

      TablaMarcos.actualizar(vpn, {
        presente: 1,
        pfn: marco,
        dirty: 0,
        ref: 0
      });

      // Registrar carga inicial sin generar Page Fault.
      ManejadorFallos.registrarCarga(vpn);

      marco++;
    });

    Ensamblador.activarModoVirtual(true);

    return {
      paginasPrecargadas: paginas.slice(0, marco),
      marcosUtilizados: marco
    };
  }
};

// ======================================================================
// ARCHIVO: src/Compilador.gs
// ======================================================================
/**
 * Compilador.gs
 * Compilador de un lenguaje de alto nivel sencillo a ensamblador del simulador.
 *
 *   fuente (hoja Código, col. B) → tokens → AST → ensamblador → (Ensamblador.gs) → RAM
 *
 * Gramática (una sentencia por línea; comentarios con //):
 *   programa    := sentencia*
 *   sentencia   := 'var' ID '=' NUM                      declaración (segmento de datos)
 *                | ID '=' expresion                      asignación
 *                | 'mientras' condicion '{' sentencia* '}'
 *                | 'si' condicion '{' sentencia* '}'
 *   expresion   := termino (('+' | '-') termino)*
 *   condicion   := expresion ('==' | '!=') termino
 *   termino     := NUM | ID
 *
 * Por qué solo == y !=: la ISA tiene JZ y JNZ, que dependen únicamente de ZF.
 *
 * Generación de código (AX = acumulador, BX = temporal):
 *   número  → MOV AX, n          variable  → LOAD AX, [v]
 *   a + n   → ADD AX, n          a + v     → LOAD BX, [v] · ADD AX, BX
 *   x = e   → (e en AX) · STORE [x], AX
 *   mientras c { … } → _mN: (c) · JZ/JNZ _fN · … · JMP _mN · _fN:
 *   si c { … }       → (c) · JZ/JNZ _sN · … · _sN:
 */

const PALABRAS_CLAVE = ['var', 'mientras', 'si'];

const Compilador = {

  /**
   * lineas: texto fuente (una entrada por línea).
   * Devuelve { ok, errores[{linea, mensaje}], tokens[], ast, astTexto[],
   *            ensamblador[{texto, lineaAlto}] }.
   */
  compilar(lineas) {
    const res = { ok: false, errores: [], tokens: [], ast: null, astTexto: [], ensamblador: [] };
    try {
      res.tokens = LexerAlto.tokenizar(lineas);
      res.ast = ParserAlto.analizar(res.tokens);
      res.astTexto = Compilador.astATexto(res.ast);
      res.ensamblador = GeneradorCodigo.generar(res.ast);
      res.ok = true;
    } catch (e) {
      res.errores.push({ linea: e.linea || 0, mensaje: e.message });
    }
    return res;
  },

  /** Árbol sintáctico como líneas de texto indentadas (para la hoja Compilador). */
  astATexto(nodo, nivel, salida) {
    nivel = nivel || 0;
    salida = salida || [];
    const sangria = '  '.repeat(nivel);
    const lin = n => (n.linea ? '  (L' + n.linea + ')' : '');
    switch (nodo.tipo) {
      case 'Programa':
        salida.push(sangria + 'Programa');
        nodo.cuerpo.forEach(s => Compilador.astATexto(s, nivel + 1, salida));
        break;
      case 'Declaracion':
        salida.push(sangria + 'Declaración ' + nodo.nombre + ' = ' + nodo.valor + lin(nodo));
        break;
      case 'Asignacion':
        salida.push(sangria + 'Asignación ' + nodo.nombre + lin(nodo));
        Compilador.astATexto(nodo.expresion, nivel + 1, salida);
        break;
      case 'Mientras':
      case 'Si':
        salida.push(sangria + (nodo.tipo === 'Si' ? 'Si' : 'Mientras') + lin(nodo));
        Compilador.astATexto(nodo.condicion, nivel + 1, salida);
        salida.push(sangria + '  Cuerpo');
        nodo.cuerpo.forEach(s => Compilador.astATexto(s, nivel + 2, salida));
        break;
      case 'Comparacion':
      case 'Binaria':
        salida.push(sangria + (nodo.tipo === 'Comparacion' ? 'Comparación ' : 'Operación ') + nodo.op);
        Compilador.astATexto(nodo.izq, nivel + 1, salida);
        Compilador.astATexto(nodo.der, nivel + 1, salida);
        break;
      case 'Numero':
        salida.push(sangria + 'Número ' + nodo.valor);
        break;
      case 'Variable':
        salida.push(sangria + 'Variable ' + nodo.nombre);
        break;
    }
    return salida;
  },

  /** Lee el programa de alto nivel de la hoja Código (columna B). */
  leerFuente() {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
    return hoja.getRange(4, 2, 100, 1).getDisplayValues().map(f => f[0]);
  }
};

/** Error con número de línea. */
function errorCompilacion_(mensaje, linea) {
  const e = new Error('Línea ' + linea + ': ' + mensaje);
  e.linea = linea;
  return e;
}

// ── Análisis léxico ─────────────────────────────────────────────────

const LexerAlto = {

  tokenizar(lineas) {
    const tokens = [];
    const patron = /\s*(?:([0-9]+)(?![A-Za-z_])|([A-Za-z_][A-Za-z0-9_]*)|(==|!=|[=+\-{}])|(\S))/y;
    lineas.forEach((texto, i) => {
      const linea = i + 1;
      const codigo = String(texto === undefined || texto === null ? '' : texto).split('//')[0];
      patron.lastIndex = 0;
      let m;
      while (patron.lastIndex < codigo.length && (m = patron.exec(codigo)) !== null) {
        if (m[0].trim() === '') break;
        if (m[1] !== undefined) {
          const valor = parseInt(m[1], 10);
          if (valor > 255) throw errorCompilacion_('el número ' + valor + ' no cabe en 8 bits (máximo 255)', linea);
          tokens.push({ tipo: 'NUM', texto: m[1], valor: valor, linea: linea });
        } else if (m[2] !== undefined) {
          const palabra = m[2];
          tokens.push({ tipo: PALABRAS_CLAVE.indexOf(palabra) !== -1 ? 'CLAVE' : 'ID', texto: palabra, linea: linea });
        } else if (m[3] !== undefined) {
          tokens.push({ tipo: 'SIMBOLO', texto: m[3], linea: linea });
        } else {
          throw errorCompilacion_('carácter no reconocido "' + m[4] + '"', linea);
        }
      }
    });
    return tokens;
  }
};

// ── Análisis sintáctico (descenso recursivo) ────────────────────────

const ParserAlto = {

  analizar(tokens) {
    const p = { tokens: tokens, i: 0 };
    const cuerpo = [];
    while (p.i < tokens.length) cuerpo.push(ParserAlto.sentencia_(p));
    return { tipo: 'Programa', cuerpo: cuerpo };
  },

  actual_(p) { return p.tokens[p.i]; },

  ultimaLinea_(p) {
    const t = p.tokens[p.i] || p.tokens[p.tokens.length - 1];
    return t ? t.linea : 1;
  },

  esperar_(p, tipo, texto, descripcion) {
    const t = p.tokens[p.i];
    if (!t || t.tipo !== tipo || (texto && t.texto !== texto)) {
      const hallado = t ? '"' + t.texto + '"' : 'el final del programa';
      throw errorCompilacion_('se esperaba ' + descripcion + ' y se encontró ' + hallado, ParserAlto.ultimaLinea_(p));
    }
    p.i++;
    return t;
  },

  sentencia_(p) {
    const t = ParserAlto.actual_(p);
    if (t.tipo === 'CLAVE' && t.texto === 'var') {
      p.i++;
      const nombre = ParserAlto.esperar_(p, 'ID', null, 'un nombre de variable');
      ParserAlto.esperar_(p, 'SIMBOLO', '=', '"="');
      const valor = ParserAlto.esperar_(p, 'NUM', null, 'un número (valor inicial)');
      return { tipo: 'Declaracion', nombre: nombre.texto, valor: valor.valor, linea: t.linea };
    }
    if (t.tipo === 'CLAVE' && (t.texto === 'mientras' || t.texto === 'si')) {
      p.i++;
      const condicion = ParserAlto.condicion_(p);
      ParserAlto.esperar_(p, 'SIMBOLO', '{', '"{"');
      const cuerpo = [];
      while (ParserAlto.actual_(p) && !(ParserAlto.actual_(p).tipo === 'SIMBOLO' && ParserAlto.actual_(p).texto === '}')) {
        cuerpo.push(ParserAlto.sentencia_(p));
      }
      ParserAlto.esperar_(p, 'SIMBOLO', '}', '"}" para cerrar el bloque de la línea ' + t.linea);
      return { tipo: t.texto === 'si' ? 'Si' : 'Mientras', condicion: condicion, cuerpo: cuerpo, linea: t.linea };
    }
    if (t.tipo === 'ID') {
      p.i++;
      ParserAlto.esperar_(p, 'SIMBOLO', '=', '"=" después de ' + t.texto);
      return { tipo: 'Asignacion', nombre: t.texto, expresion: ParserAlto.expresion_(p), linea: t.linea };
    }
    throw errorCompilacion_('sentencia no válida: "' + t.texto + '"', t.linea);
  },

  expresion_(p) {
    let nodo = ParserAlto.termino_(p);
    let t = ParserAlto.actual_(p);
    while (t && t.tipo === 'SIMBOLO' && (t.texto === '+' || t.texto === '-')) {
      p.i++;
      nodo = { tipo: 'Binaria', op: t.texto, izq: nodo, der: ParserAlto.termino_(p) };
      t = ParserAlto.actual_(p);
    }
    return nodo;
  },

  condicion_(p) {
    const izq = ParserAlto.expresion_(p);
    const t = ParserAlto.actual_(p);
    if (!t || t.tipo !== 'SIMBOLO' || (t.texto !== '==' && t.texto !== '!=')) {
      throw errorCompilacion_('se esperaba "==" o "!=" en la condición', ParserAlto.ultimaLinea_(p));
    }
    p.i++;
    return { tipo: 'Comparacion', op: t.texto, izq: izq, der: ParserAlto.termino_(p) };
  },

  termino_(p) {
    const t = ParserAlto.actual_(p);
    if (t && t.tipo === 'NUM') { p.i++; return { tipo: 'Numero', valor: t.valor }; }
    if (t && t.tipo === 'ID') { p.i++; return { tipo: 'Variable', nombre: t.texto, linea: t.linea }; }
    const hallado = t ? '"' + t.texto + '"' : 'el final del programa';
    throw errorCompilacion_('se esperaba un número o una variable y se encontró ' + hallado, ParserAlto.ultimaLinea_(p));
  }
};

// ── Generación de código ────────────────────────────────────────────

const GeneradorCodigo = {

  /** AST → [{texto, lineaAlto}] con secciones .data y .code, terminando en HLT. */
  generar(ast) {
    const g = { salida: [], variables: {}, contador: 0 };
    const reservadas = GeneradorCodigo.reservadas_();

    // Declaraciones: se recorren primero para permitir usar variables en cualquier orden
    const declarar = sentencias => sentencias.forEach(s => {
      if (s.tipo === 'Declaracion') {
        if (reservadas[s.nombre.toUpperCase()] || s.nombre.charAt(0) === '_') {
          throw errorCompilacion_('"' + s.nombre + '" es un nombre reservado', s.linea);
        }
        if (g.variables[s.nombre]) throw errorCompilacion_('la variable ' + s.nombre + ' ya fue declarada', s.linea);
        g.variables[s.nombre] = s;
      }
      if (s.cuerpo) declarar(s.cuerpo);
    });
    declarar(ast.cuerpo);

    const emitir = (texto, lineaAlto) => g.salida.push({ texto: texto, lineaAlto: lineaAlto || null });
    emitir('.data');
    Object.keys(g.variables).forEach(n => emitir(n + ' DB ' + g.variables[n].valor, g.variables[n].linea));
    emitir('.code');
    GeneradorCodigo.bloque_(ast.cuerpo, g, emitir);
    emitir('HLT');
    return g.salida;
  },

  bloque_(sentencias, g, emitir) {
    sentencias.forEach(s => GeneradorCodigo.sentencia_(s, g, emitir));
  },

  sentencia_(s, g, emitir) {
    const L = s.linea;
    switch (s.tipo) {
      case 'Declaracion':
        return; // ya está en .data
      case 'Asignacion':
        GeneradorCodigo.variable_(s.nombre, g, L);
        GeneradorCodigo.expresion_(s.expresion, g, emitir, L);
        emitir('STORE [' + s.nombre + '], AX', L);
        return;
      case 'Mientras': {
        const n = ++g.contador;
        const inicio = g.salida.length;
        GeneradorCodigo.condicion_(s.condicion, g, emitir, L);
        g.salida[inicio].texto = '_m' + n + ': ' + g.salida[inicio].texto;
        emitir(GeneradorCodigo.saltoSalida_(s.condicion) + ' _f' + n, L);
        GeneradorCodigo.bloque_(s.cuerpo, g, emitir);
        emitir('JMP _m' + n, L);
        GeneradorCodigo.pegarEtiqueta_(g, emitir, '_f' + n);
        return;
      }
      case 'Si': {
        const n = ++g.contador;
        GeneradorCodigo.condicion_(s.condicion, g, emitir, L);
        emitir(GeneradorCodigo.saltoSalida_(s.condicion) + ' _s' + n, L);
        GeneradorCodigo.bloque_(s.cuerpo, g, emitir);
        GeneradorCodigo.pegarEtiqueta_(g, emitir, '_s' + n);
        return;
      }
    }
  },

  /** Salto que abandona el bloque cuando la condición es FALSA. */
  saltoSalida_(condicion) {
    return condicion.op === '!=' ? 'JZ' : 'JNZ';
  },

  /**
   * Coloca una etiqueta en la siguiente instrucción que se emita. Se usa
   * una línea propia "etiqueta:" (el ensamblador la asigna a la dirección
   * de la instrucción siguiente, que puede ser otra sentencia o el HLT final).
   */
  pegarEtiqueta_(g, emitir, etiqueta) {
    emitir(etiqueta + ':', null);
  },

  expresion_(e, g, emitir, L) {
    if (e.tipo === 'Numero') return emitir('MOV AX, ' + e.valor, L);
    if (e.tipo === 'Variable') {
      GeneradorCodigo.variable_(e.nombre, g, L);
      return emitir('LOAD AX, [' + e.nombre + ']', L);
    }
    // Binaria (asociativa a la izquierda: der siempre es un término)
    GeneradorCodigo.expresion_(e.izq, g, emitir, L);
    const op = e.op === '+' ? 'ADD' : 'SUB';
    GeneradorCodigo.operarConTermino_(op, e.der, g, emitir, L);
  },

  condicion_(c, g, emitir, L) {
    GeneradorCodigo.expresion_(c.izq, g, emitir, L);
    GeneradorCodigo.operarConTermino_('CMP', c.der, g, emitir, L);
  },

  operarConTermino_(op, t, g, emitir, L) {
    if (t.tipo === 'Numero') return emitir(op + ' AX, ' + t.valor, L);
    GeneradorCodigo.variable_(t.nombre, g, L);
    emitir('LOAD BX, [' + t.nombre + ']', L);
    emitir(op + ' AX, BX', L);
  },

  variable_(nombre, g, L) {
    if (!g.variables[nombre]) throw errorCompilacion_('la variable ' + nombre + ' no está declarada (usa: var ' + nombre + ' = 0)', L);
  },

  reservadas_() {
    const r = { AX: true, BX: true, CX: true, DX: true, DB: true, VAR: true, MIENTRAS: true, SI: true };
    TABLA_ISA.forEach(e => { r[e.mnemonico] = true; });
    return r;
  }
};

// ======================================================================
// ARCHIVO: src/VistaRam.gs
// ======================================================================
/**
 * VistaRam.gs
 * Construye la hoja RAM: matriz 16x16 (00h–FFh) con segmentación de código y
 * datos, el inspector de celdas y la leyenda de colores. También normaliza las
 * ediciones manuales para que cada celda tenga siempre un byte hex de 2 dígitos.
 */

const VistaRam = {

  construir(hoja) {
    Diseno.reiniciar(hoja);

    hoja.getRange('B1').setValue('RAM FÍSICA — 256 bytes · 8 marcos de 32 bytes')
      .setFontSize(14).setFontWeight('bold').setFontColor(COLORES.TITULO);

    VistaRam.construirMatriz(hoja);
    VistaRam.construirInspector(hoja);
    VistaRam.construirLeyenda(hoja);
    hoja.setFrozenRows(0);
  },

  construirMatriz(hoja) {
    const tamano = MATRIZ_RAM.TAMANO;

    // Esquina + encabezados de columna (+0 .. +F = nibble bajo)
    const encabezadosCol = [];
    for (let c = 0; c < tamano; c++) encabezadosCol.push('+' + c.toString(16).toUpperCase());
    hoja.getRange(MATRIZ_RAM.FILA_ENCABEZADO, MATRIZ_RAM.COL_ENCABEZADO).setValue('Dir');
    hoja.getRange(MATRIZ_RAM.FILA_ENCABEZADO, MATRIZ_RAM.PRIMERA_COL, 1, tamano).setValues([encabezadosCol]);

    // Encabezados de fila (00h .. F0h = dirección base de cada fila)
    const encabezadosFila = [];
    for (let r = 0; r < tamano; r++) encabezadosFila.push([UtilMemoria.aHex(r * 16) + 'h']);
    hoja.getRange(MATRIZ_RAM.PRIMERA_FILA, MATRIZ_RAM.COL_ENCABEZADO, tamano, 1).setValues(encabezadosFila);

    hoja.getRange(MATRIZ_RAM.FILA_ENCABEZADO, MATRIZ_RAM.COL_ENCABEZADO, 1, tamano + 1)
      .setBackground(COLORES.ENCABEZADO_FONDO).setFontColor(COLORES.ENCABEZADO_TEXTO).setFontWeight('bold')
      .setHorizontalAlignment('center');
    hoja.getRange(MATRIZ_RAM.PRIMERA_FILA, MATRIZ_RAM.COL_ENCABEZADO, tamano, 1)
      .setBackground(COLORES.ENCABEZADO_FONDO).setFontColor(COLORES.ENCABEZADO_TEXTO).setFontWeight('bold')
      .setHorizontalAlignment('center');

    // Celdas de datos: texto plano para que "05" conserve el cero inicial
    const matriz = UtilMemoria.rangoMatriz();
    matriz.setNumberFormat('@')
      .setFontFamily('Roboto Mono').setHorizontalAlignment('center')
      .setBorder(true, true, true, true, true, true, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
    Memoria.limpiar();
    VistaRam.pintarSegmentos();


    // Cada marco contiene 32 bytes: 2 filas de 16.
    // Conservamos la matriz física original de 16x16.
    for (let marco = 0; marco < 8; marco++) {
      const fila = MATRIZ_RAM.PRIMERA_FILA + marco * 2;
      const inicio = marco * 32;
      const fin = inicio + 31;

      const color = marco % 2 === 0
        ? COLORES.SEG_CODIGO
        : COLORES.SEG_DATOS;

      // Etiqueta del marco físico.
      hoja.getRange(fila, 1, 2, 1)
        .merge()
        .setValue(
          'MARCO ' + marco + '\n' +
          UtilMemoria.aHex(inicio) + 'h–' +
          UtilMemoria.aHex(fin) + 'h'
        )
        .setBackground(color)
        .setVerticalAlignment('middle')
        .setHorizontalAlignment('center')
        .setFontWeight('bold')
        .setWrap(true);

      // Separador entre marcos.
      if (marco > 0) {
        hoja.getRange(
          fila,
          MATRIZ_RAM.COL_ENCABEZADO,
          1,
          tamano + 1
        ).setBorder(
          true, null, null, null, null, null,
          COLORES.ENCABEZADO_FONDO,
          SpreadsheetApp.BorderStyle.SOLID_THICK
        );
      }
    }

    hoja.setColumnWidth(1, 95);

    hoja.setColumnWidths(MATRIZ_RAM.PRIMERA_COL, tamano, 34);
  },

 
  /** Colorea los 8 marcos físicos sin modificar sus bytes. */
  pintarSegmentos() {
    const hoja = UtilMemoria.hoja();

    for (let marco = 0; marco < 8; marco++) {
      const color = marco % 2 === 0
        ? COLORES.SEG_CODIGO
        : COLORES.SEG_DATOS;

      hoja.getRange(
        MATRIZ_RAM.PRIMERA_FILA + marco * 2,
        MATRIZ_RAM.PRIMERA_COL,
        2,
        MATRIZ_RAM.TAMANO
      ).setBackground(color);
    }
  },


  /**
   * Inspector hecho con fórmulas de la hoja, así se actualiza solo cuando
   * cambia la dirección o la celda de memoria. El mnemónico se busca en la
   * hoja ISA (se llena en la tarea 9).
   */
  construirInspector(hoja) {
    const L = INSPECTOR.COL_ETIQUETA, V = INSPECTOR.COL_VALOR;
    const matrizA1 = UtilMemoria.rangoMatriz().getA1Notation().replace(/([A-Z]+)(\d+)/g, '$$$1$$$2');
    const dir = '$U$4';

    hoja.getRange(3, L, 1, 2).merge().setValue('INSPECTOR DE MEMORIA')
      .setBackground(COLORES.ENCABEZADO_FONDO).setFontColor(COLORES.ENCABEZADO_TEXTO)
      .setFontWeight('bold').setHorizontalAlignment('center');

    const filas = [
      ['Dirección (hex) ✎', null],
      ['Dirección (dec)', '=IFERROR(HEX2DEC(' + dir + '),"inválida")'],
      ['Valor (hex)', '=IFERROR(INDEX(' + matrizA1 + ',INT(HEX2DEC(' + dir + ')/16)+1,MOD(HEX2DEC(' + dir + '),16)+1),"—")'],
      ['Valor (binario)', '=IFERROR(HEX2BIN(U6,8),"—")'],
      ['Valor (dec, sin signo)', '=IFERROR(HEX2DEC(U6),"—")'],
      ['Valor (dec, con signo C2)', '=IFERROR(IF(U8>127,U8-256,U8),"—")'],
      ['Segmento', '=IFERROR(IF(HEX2DEC(' + dir + ')<=' + MAPA_MEMORIA.CODIGO_FIN + ',"CÓDIGO","DATOS"),"—")'],
      ['Mnemónico (si es opcode)', '=IFERROR(IF(U10="CÓDIGO",IFERROR(VLOOKUP(U6,' + HOJAS.ISA + '!$A$3:$B,2,FALSE),"— no es opcode"),"— byte de datos"),"—")']
    ];
    filas.forEach((fila, i) => {
      hoja.getRange(4 + i, L).setValue(fila[0]).setFontWeight('bold');
      if (fila[1]) hoja.getRange(4 + i, V).setFormula(fila[1]);
    });

    const campoEntrada = hoja.getRange(INSPECTOR.ENTRADA);
    // La dirección se valida en alEditar (no con una regla de validación de datos:
    // esas fórmulas dependen de la configuración regional de la hoja).
    campoEntrada.setNumberFormat('@').setValue('00').setBackground(COLORES.ENTRADA)
      .setNote('Escribe una dirección en hex: 00 a FF');

    hoja.getRange(4, L, filas.length, 2)
      .setBorder(true, true, true, true, true, true, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
    hoja.getRange(4, V, filas.length, 1).setFontFamily('Roboto Mono').setHorizontalAlignment('center');
    hoja.setColumnWidth(L, 170);
    hoja.setColumnWidth(V, 140);
  },

  construirLeyenda(hoja) {
    const L = INSPECTOR.COL_ETIQUETA;
    hoja.getRange(14, L, 1, 2).merge().setValue('LEYENDA')
      .setBackground(COLORES.ENCABEZADO_FONDO).setFontColor(COLORES.ENCABEZADO_TEXTO)
      .setFontWeight('bold').setHorizontalAlignment('center');
    const elementos = [
      ['Marco físico par', COLORES.SEG_CODIGO],
      ['Marco físico impar', COLORES.SEG_DATOS],
      ['Celda activa (acceso actual)', COLORES.ACTIVO],
      ['Campo editable', COLORES.ENTRADA]
    ];
    elementos.forEach((it, i) => {
      hoja.getRange(15 + i, L).setValue(it[0]);
      hoja.getRange(15 + i, L + 1).setBackground(it[1]);
    });
  },

  /**
   * Se llama desde onEdit. Normaliza cualquier valor escrito en la matriz a
   * un byte hex de 2 dígitos en mayúsculas ("5" -> "05", "0x1f" -> "1F",
   * "ffh" -> "FF"). Los valores inválidos se revierten (una celda) o quedan
   * en 00 (al pegar un bloque).
   */
  alEditar(e) {
    const rango = e.range;
    if (rango.getSheet().getName() !== HOJAS.RAM) return;
    if (rango.getA1Notation() === INSPECTOR.ENTRADA) return VistaRam.validarDireccionInspector_(rango, e.oldValue);

    const r0 = rango.getRow(), c0 = rango.getColumn();
    const valores = rango.getDisplayValues();
    const invalidos = [];
    let cambio = false;

    for (let i = 0; i < valores.length; i++) {
      for (let j = 0; j < valores[i].length; j++) {
        const direccion = UtilMemoria.direccionEn(r0 + i, c0 + j);
        if (direccion < 0) continue;
        const parseado = UtilMemoria.parsearByte(valores[i][j]);
        let normalizado;
        if (parseado === null) {
          invalidos.push(UtilMemoria.aHex(direccion) + 'h');
          const anterior = valores.length === 1 && valores[0].length === 1
            ? UtilMemoria.parsearByte(e.oldValue) : null;
          normalizado = UtilMemoria.aHex(anterior === null ? 0 : anterior);
        } else {
          normalizado = UtilMemoria.aHex(parseado);
        }
        if (normalizado !== valores[i][j]) {
          rango.getCell(i + 1, j + 1).setNumberFormat('@').setValue(normalizado);
          cambio = true;
        }
      }
    }

    if (invalidos.length) {
      SpreadsheetApp.getActive().toast('Byte inválido en ' + invalidos.join(', ') +
        '. Usa hex 00–FF.', 'RAM', 5);
    } else if (cambio) {
      SpreadsheetApp.getActive().toast('Valor normalizado a hex.', 'RAM', 2);
    }
  },

  /** Normaliza la dirección del inspector a 2 dígitos hex, o restaura la anterior si no es válida. */
  validarDireccionInspector_(celda, anterior) {
    const valor = UtilMemoria.parsearByte(celda.getDisplayValue());
    if (valor === null) {
      const previo = UtilMemoria.parsearByte(anterior);
      celda.setValue(UtilMemoria.aHex(previo === null ? 0 : previo));
      SpreadsheetApp.getActive().toast('Dirección inválida. Usa hex de 00 a FF.', 'Inspector', 4);
      return;
    }
    const normal = UtilMemoria.aHex(valor);
    if (normal !== celda.getDisplayValue()) celda.setValue(normal);
  }
};

// ======================================================================
// ARCHIVO: src/VistaCompilador.gs
// ======================================================================
/**
 * VistaCompilador.gs
 * Muestra en la hoja Compilador el resultado del ensamblador (tokens, tabla
 * de símbolos y listado de código máquina) y marca en la hoja Código las
 * líneas que tienen errores.
 */

const COLOR_ERROR = '#FFCDD2';
const FILA_INICIO_COMPILADOR = 5;
const MAX_FILAS_COMPILADOR = 296;

const VistaCompilador = {

  mostrarEnsamblado(resultado) {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.COMPILADOR);

    VistaCompilador.escribirTabla_(hoja, 1, 3,
      resultado.tokens.map(t => [t.linea, t.tipo, t.texto]));

    VistaCompilador.escribirTabla_(hoja, 10, 3,
      resultado.simbolos.map(s => [s.nombre, s.tipo, s.direccion.toString(16).toUpperCase()
  .padStart(resultado.virtual ? 3 : 2, '0') + 'h']));

    VistaCompilador.escribirTabla_(hoja, 14, 4,
      resultado.listado.map(l => [
        l.direccion.toString(16).toUpperCase()
  .padStart(resultado.virtual ? 3 : 2, '0') + 'h',
        l.bytes.map(UtilMemoria.aHex).join(' '),
        l.bytes.map(UtilMemoria.aBin).join(' '),
        l.fuente
      ]));

    VistaCompilador.marcarErrores(resultado.errores);
  },

  /** Pinta en rojo las líneas con error en la hoja Código y escribe el mensaje al lado. */
  marcarErrores(errores) {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
    hoja.getRange(4, 5, 100, 1).setBackground(COLORES.ENTRADA);
    const mensajes = [];
    for (let i = 0; i < 100; i++) mensajes.push(['']);
    errores.forEach(e => {
      if (e.linea >= 1 && e.linea <= 100) {
        hoja.getRange(3 + e.linea, 5).setBackground(COLOR_ERROR);
        mensajes[e.linea - 1] = ['⚠ ' + e.mensaje];
      }
    });
    hoja.getRange(4, 6, 100, 1).setValues(mensajes).setFontColor('#C62828');
  },

  /**
   * Etapas del compilador de alto nivel: tokens (A–C), AST (E) y ensamblador
   * generado (G–H). La tabla de símbolos y el listado los escribe el ensamblador.
   */
  mostrarEtapasAlto(comp, lineasAsm) {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.COMPILADOR);
    VistaCompilador.escribirTabla_(hoja, 1, 3, comp.tokens.map(t => [t.linea, t.tipo, t.texto]));
    VistaCompilador.escribirTabla_(hoja, 5, 1, comp.astTexto.map(l => [l]));
    VistaCompilador.escribirTabla_(hoja, 7, 2,
      lineasAsm.map((texto, i) => [comp.ensamblador[i] && comp.ensamblador[i].lineaAlto ? 'L' + comp.ensamblador[i].lineaAlto : '', texto]));
  },

  /** Marca en rojo las líneas con error en la columna de alto nivel (B) de la hoja Código. */
  marcarErroresAlto(errores) {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
    hoja.getRange(4, 2, 100, 1).setBackground(COLORES.ENTRADA);
    errores.forEach(e => {
      if (e.linea >= 1 && e.linea <= 100) hoja.getRange(3 + e.linea, 2).setBackground(COLOR_ERROR);
    });
  },

  /** Limpia el bloque de columnas y escribe las filas a partir de la fila 5. */
  escribirTabla_(hoja, columna, ancho, filas) {
    hoja.getRange(FILA_INICIO_COMPILADOR, columna, MAX_FILAS_COMPILADOR, ancho).clearContent();
    if (filas.length === 0) return;
    const recorte = filas.slice(0, MAX_FILAS_COMPILADOR);
    hoja.getRange(FILA_INICIO_COMPILADOR, columna, recorte.length, ancho).setValues(recorte);
  }
};

// ======================================================================
// ARCHIVO: src/Libro.gs
// ======================================================================
/**
 * Libro.gs
 * Construye la estructura completa del libro: hojas CPU, RAM, Código,
 * Compilador, Log e ISA, con rangos fijos y rangos con nombre para cada registro.
 * Volver a ejecutar prepararLibro() reconstruye todo desde cero.
 */

/** Rangos con nombre que usa el resto del código (celda de valor de cada registro). */
const NOMBRES = {
  PC: 'REG_PC', IR: 'REG_IR', MAR: 'REG_MAR', MDR: 'REG_MDR',
  AX: 'REG_AX', BX: 'REG_BX', CX: 'REG_CX', DX: 'REG_DX', REN1: 'REG_REN1', REN2: 'REG_REN2',
  OP_ALU: 'ALU_OPERACION', RESULTADO_ALU: 'ALU_RESULTADO',
  ZF: 'BANDERA_ZF', CF: 'BANDERA_CF', SF: 'BANDERA_SF',
  RELOJ: 'CPU_RELOJ', FASE: 'CPU_FASE', MICROPASO: 'CPU_MICROPASO',
  ESTADO: 'CPU_ESTADO', DECODIFICADO: 'CPU_DECODIFICADO', BUS_ULTIMO: 'BUS_ULTIMO',
  FASE_BUSQUEDA: 'FASE_BUSQUEDA', FASE_DECODIF: 'FASE_DECODIF',
  FASE_EJECUCION: 'FASE_EJECUCION', FASE_ALMACEN: 'FASE_ALMACEN',
  PANEL_LOG: 'CPU_PANEL_LOG',
  RETARDO: 'CPU_RETARDO', MENSAJE_CONTROL: 'CPU_MENSAJE_CONTROL'
};

function prepararLibro() {
  const ss = SpreadsheetApp.getActive();
  const ui = SpreadsheetApp.getUi();
  const existe = Object.values(HOJAS).some(n => ss.getSheetByName(n));
  if (existe) {
    const respuesta = ui.alert('Reconstruir libro',
      'Esto reconstruye todas las hojas del simulador y borra la RAM, los registros y el log. ¿Continuar?',
      ui.ButtonSet.YES_NO);
    if (respuesta !== ui.Button.YES) return;
  }

  const orden = [
  HOJAS.INICIO,
  HOJAS.CPU,
  HOJAS.BUSES,
  HOJAS.RAM,
  HOJAS.CODIGO,
  HOJAS.COMPILADOR,
  HOJAS.LOG,
  HOJAS.ISA,
  HOJAS.CACHE_IO,
  HOJAS.SWAP,
  HOJAS.TABLA_MARCOS
];
  orden.forEach((nombre, i) => {
    let sh = ss.getSheetByName(nombre);
    if (!sh) sh = ss.insertSheet(nombre);
    ss.setActiveSheet(sh);
    ss.moveActiveSheet(i + 1);
  });
  eliminarHojasPorDefecto_(ss);

  ss.getNamedRanges().forEach(nr => nr.remove());

  Identidad.construirPortada(ss.getSheetByName(HOJAS.INICIO));
  VistaCpu.construir(ss.getSheetByName(HOJAS.CPU));
  Identidad.agregarAHojaCpu(ss.getSheetByName(HOJAS.CPU));
  VistaBuses.construir(ss.getSheetByName(HOJAS.BUSES));
  VistaRam.construir(ss.getSheetByName(HOJAS.RAM));
  Diseno.construirCodigo(ss.getSheetByName(HOJAS.CODIGO));
  Diseno.construirCompilador(ss.getSheetByName(HOJAS.COMPILADOR));
  Diseno.construirLog(ss.getSheetByName(HOJAS.LOG));
  Diseno.construirIsa(ss.getSheetByName(HOJAS.ISA));
  VistaCache.construir(ss.getSheetByName(HOJAS.CACHE_IO));
  Swap.construir(ss.getSheetByName(HOJAS.SWAP));
  TablaMarcos.construir(
    ss.getSheetByName(HOJAS.TABLA_MARCOS)
  );
  ManejadorFallos.reiniciar();
  Perifericos.teclado.reiniciar();
  ISA.escribirEnHoja();
  ProgramasCatalogo.construir();
  Editor.construir();

  try {
    Controles.instalarActivador();
    CentroControl.instalarApertura();
  } catch (e) {
    ss.toast('No se pudo crear el activador de los controles: ' + e.message, 'Simulador CPU', 8);
  }

  ss.setActiveSheet(ss.getSheetByName(HOJAS.CPU));
  Diseno.aplicarEstiloGeneral(ss);
  ss.toast('Libro listo.', 'Simulador CPU', 3);
}

function eliminarHojasPorDefecto_(ss) {
  const nuestras = Object.values(HOJAS);
  ss.getSheets().forEach(sh => {
    if (nuestras.indexOf(sh.getName()) === -1 && sh.getLastRow() === 0 && ss.getSheets().length > 1) {
      ss.deleteSheet(sh);
    }
  });
}

/** Funciones de dibujo compartidas. */
const Diseno = {

  /** Limpia una hoja por completo: combinaciones, valores, formatos y validaciones. */
  reiniciar(hoja) {
    const all = hoja.getRange(1, 1, hoja.getMaxRows(), hoja.getMaxColumns());
    all.breakApart();
    all.clearDataValidations();
    hoja.clear();
    hoja.clearConditionalFormatRules();
    all.setFontFamily(ESTILO.FUENTE).setFontColor(ESTILO.MARCA.TEXTO);
  },

  /**
   * Guía de estilo para todo el libro (ESTILO): sin líneas de cuadrícula,
   * pestañas de color por tema y hojas técnicas ocultas. Se llama al final de
   * prepararLibro, con la hoja CPU ya activa (una hoja activa no se puede ocultar).
   */
  aplicarEstiloGeneral(ss) {
    ss.getSheets().forEach(hoja => {
      const nombre = hoja.getName();
      hoja.setHiddenGridlines(true);
      if (ESTILO.PESTANAS[nombre]) hoja.setTabColor(ESTILO.PESTANAS[nombre]);
      if (ESTILO.HOJAS_OCULTAS.indexOf(nombre) !== -1) hoja.hideSheet();
      else hoja.showSheet();
    });
  },

  /** Banda de título de una hoja: fondo oscuro, texto blanco y línea de acento abajo. */
  banda(hoja, a1, texto) {
    const r = hoja.getRange(a1);
    r.merge().setValue(texto)
      .setBackground(ESTILO.MARCA.OSCURO).setFontColor(ESTILO.MARCA.TEXTO_CLARO)
      .setFontSize(ESTILO.TAMANOS.BANDA).setFontWeight('bold')
      .setHorizontalAlignment('left').setVerticalAlignment('middle')
      .setBorder(null, null, true, null, null, null, ESTILO.MARCA.ACENTO, SpreadsheetApp.BorderStyle.SOLID_THICK);
    hoja.setRowHeight(r.getRow(), ESTILO.ALTO_BANDA);
    return r;
  },

  titulo(hoja, a1, texto) {
    hoja.getRange(a1).setValue(texto).setFontSize(14).setFontWeight('bold')
      .setFontColor(COLORES.TITULO);
  },

  encabezado(rango) {
    rango.setBackground(COLORES.ENCABEZADO_FONDO).setFontColor(COLORES.ENCABEZADO_TEXTO)
      .setFontWeight('bold').setHorizontalAlignment('center');
  },

  /** Bloque de color (unidad) con barra de título. */
  bloque(hoja, a1, texto, color) {
    const r = hoja.getRange(a1);
    r.setBackground(color)
      .setBorder(true, true, true, true, null, null, COLORES.ENCABEZADO_FONDO, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
    const barra = hoja.getRange(r.getRow(), r.getColumn(), 1, r.getNumColumns());
    barra.merge().setValue(texto);
    Diseno.encabezado(barra);
    barra.setBorder(null, null, true, null, null, null, ESTILO.MARCA.ACENTO, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  },

  /**
   * Caja de registro: etiqueta arriba (2 celdas combinadas), valor hex y
   * binario abajo. El rango con nombre apunta a la celda del valor hex.
   */
  registro(hoja, fila, col, etiqueta, nombre) {
    const ss = hoja.getParent();
    hoja.getRange(fila, col, 1, 2).merge().setValue(etiqueta)
      .setFontWeight('bold').setHorizontalAlignment('center').setFontSize(9);
    const valor = hoja.getRange(fila + 1, col);
    valor.setNumberFormat('@').setValue('00')
      .setFontFamily('Roboto Mono').setFontSize(13).setFontWeight('bold')
      .setHorizontalAlignment('center').setBackground(COLORES.REGISTRO);
    const bin = hoja.getRange(fila + 1, col + 1);
    bin.setFormula('=IFERROR(HEX2BIN(' + valor.getA1Notation() + ',8),"--------")')
      .setFontFamily('Roboto Mono').setFontSize(9).setHorizontalAlignment('center')
      .setBackground(COLORES.REGISTRO).setFontColor('#546E7A');
    hoja.getRange(fila, col, 2, 2)
      .setBorder(true, true, true, true, null, null, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
    ss.setNamedRange(nombre, valor);
  },

  /** Etiqueta + una celda de valor (texto) con nombre. */
  campo(hoja, fila, col, etiqueta, nombre, inicial, ancho) {
    const ss = hoja.getParent();
    hoja.getRange(fila, col, 1, ancho || 2).merge().setValue(etiqueta)
      .setFontWeight('bold').setFontSize(9).setHorizontalAlignment('center');
    const valor = hoja.getRange(fila + 1, col, 1, ancho || 2).merge();
    valor.setNumberFormat('@').setValue(inicial)
      .setFontFamily('Roboto Mono').setFontWeight('bold').setHorizontalAlignment('center')
      .setBackground(COLORES.REGISTRO);
    hoja.getRange(fila, col, 2, ancho || 2)
      .setBorder(true, true, true, true, null, null, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
    ss.setNamedRange(nombre, valor);
  },

  construirCodigo(hoja) {
    Diseno.reiniciar(hoja);
    Diseno.titulo(hoja, 'A1', 'CÓDIGO FUENTE DEL PROGRAMA');
    hoja.getRange('A3:B3').setValues([['Línea', 'Código de alto nivel ✎']]);
    hoja.getRange('D3:E3').setValues([['Línea', 'Ensamblador (generado / manual) ✎']]);
    Diseno.encabezado(hoja.getRange('A3:B3'));
    Diseno.encabezado(hoja.getRange('D3:E3'));

    const lineas = [];
    for (let i = 1; i <= 100; i++) lineas.push([i]);
    hoja.getRange(4, 1, 100, 1).setValues(lineas).setFontColor('#90A4AE').setHorizontalAlignment('center');
    hoja.getRange(4, 4, 100, 1).setValues(lineas).setFontColor('#90A4AE').setHorizontalAlignment('center');
    hoja.getRange(4, 2, 100, 1).setNumberFormat('@').setBackground(COLORES.ENTRADA).setFontFamily('Roboto Mono');
    hoja.getRange(4, 5, 100, 1).setNumberFormat('@').setBackground(COLORES.ENTRADA).setFontFamily('Roboto Mono');

    hoja.setColumnWidth(1, 45); hoja.setColumnWidth(2, 340);
    hoja.setColumnWidth(3, 20);
    hoja.setColumnWidth(4, 45); hoja.setColumnWidth(5, 300);
    hoja.setFrozenRows(3);
  },

  construirCompilador(hoja) {
    Diseno.reiniciar(hoja);
    Diseno.titulo(hoja, 'A1', 'COMPILADOR — fuente → tokens → AST → ensamblador → símbolos → código máquina');
    const sections = [
      ['A3:C3', '1. TOKENS', 'A4:C4', ['Línea', 'Tipo', 'Valor']],
      ['E3:E3', '2. AST', 'E4:E4', ['Nodo']],
      ['G3:H3', '3. ENSAMBLADOR', 'G4:H4', ['Línea fuente', 'Instrucción']],
      ['J3:L3', '4. TABLA DE SÍMBOLOS', 'J4:L4', ['Nombre', 'Tipo', 'Dirección']],
      ['N3:Q3', '5. LISTADO DE CÓDIGO MÁQUINA', 'N4:Q4', ['Dirección', 'Bytes (hex)', 'Bytes (bin)', 'Fuente']]
    ];
    sections.forEach(s => {
      const barra = hoja.getRange(s[0]);
      if (barra.getNumColumns() > 1) barra.merge();
      barra.setValue(s[1]);
      Diseno.encabezado(barra);
      hoja.getRange(s[2]).setValues([s[3]]).setFontWeight('bold').setBackground(COLORES.REGISTRO);
    });
    hoja.getRange('A5:Q300').setFontFamily('Roboto Mono').setNumberFormat('@');
    [45, 90, 90, 12, 260, 12, 60, 180, 12, 90, 70, 70, 12, 70, 110, 190, 220]
      .forEach((w, i) => hoja.setColumnWidth(i + 1, w));
    hoja.setFrozenRows(4);
  },

  construirLog(hoja) {
    Diseno.reiniciar(hoja);
    Diseno.titulo(hoja, 'A1', 'LOG DE MICRO-OPERACIONES');
    hoja.getRange('A3:G3').setValues([['Paso', 'Instrucción', 'Fase', 'Micro-operación', 'Detalle', 'Micro-palabra', 'Bits (30)']]);
    Diseno.encabezado(hoja.getRange('A3:G3'));
    hoja.getRange('A4:G1000').setFontFamily('Roboto Mono').setNumberFormat('@');
    [80, 200, 120, 170, 320, 260, 290].forEach((w, i) => hoja.setColumnWidth(i + 1, w));
    hoja.setFrozenRows(3);
  },

  construirIsa(hoja) {
    Diseno.reiniciar(hoja);
    Diseno.titulo(hoja, 'A1', 'CONJUNTO DE INSTRUCCIONES (ISA)');
    hoja.getRange('A2:F2').setValues([['Opcode (hex)', 'Mnemónico', 'Operandos', 'Bytes', 'Modo', 'Descripción']]);
    Diseno.encabezado(hoja.getRange('A2:F2'));
    hoja.getRange('A3:A200').setNumberFormat('@');
    hoja.getRange('A3:F200').setFontFamily('Roboto Mono');
    [90, 110, 120, 60, 110, 380].forEach((w, i) => hoja.setColumnWidth(i + 1, w));
    hoja.setFrozenRows(2);
  }
};

/** Hoja CPU: diagrama del procesador (Unidad de Control, ALU, interfaz de memoria, bus). */
const VistaCpu = {

  construir(hoja) {
    Diseno.reiniciar(hoja);
    Diseno.banda(hoja, 'B1:N1', 'SIMULADOR DE CPU DE 8 BITS · Arquitectura Von Neumann');
    hoja.getRange('B2').setValue('Todo el sistema en una sola vista: CPU arriba, últimas micro-operaciones al medio y ' +
      'el tablero (micro-palabra, buses, caché, memoria virtual y E/S) abajo. Se maneja desde el Centro de Control.')
      .setFontSize(ESTILO.TAMANOS.PEQUENO).setFontStyle('italic').setFontColor(ESTILO.MARCA.TEXTO_SUAVE);
    hoja.setColumnWidth(1, 16);
    hoja.setColumnWidths(2, 13, 92);
    hoja.setColumnWidth(8, 24);

    // ── Unidad de Control ──────────────────────────────────────────────
    Diseno.bloque(hoja, 'B3:G15', 'UNIDAD DE CONTROL', COLORES.UNIDAD_CONTROL);
    Diseno.registro(hoja, 5, 2, 'C.P. · PC', NOMBRES.PC);
    Diseno.registro(hoja, 5, 5, 'R.I. · IR', NOMBRES.IR);
    Diseno.campo(hoja, 8, 2, 'Reloj (ciclos)', NOMBRES.RELOJ, '0');
    Diseno.campo(hoja, 8, 5, 'Decodificador', NOMBRES.DECODIFICADO, '—', 2);
    Diseno.campo(hoja, 11, 2, 'Estado', NOMBRES.ESTADO, 'LISTO');
    Diseno.campo(hoja, 11, 5, 'Secuenciador (micro-paso)', NOMBRES.MICROPASO, '—', 2);

    const fases = [['BÚSQUEDA', NOMBRES.FASE_BUSQUEDA], ['DECODIF.', NOMBRES.FASE_DECODIF],
                    ['EJECUCIÓN', NOMBRES.FASE_EJECUCION], ['ALMACEN.', NOMBRES.FASE_ALMACEN]];
    hoja.getRange(14, 2).setValue('Fase').setFontWeight('bold').setFontSize(9);
    fases.forEach((p, i) => {
      const celda = hoja.getRange(14, 3 + i);
      celda.setValue(p[0]).setHorizontalAlignment('center').setFontWeight('bold').setFontSize(9)
        .setBackground(COLORES.REGISTRO)
        .setBorder(true, true, true, true, null, null, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
      hoja.getParent().setNamedRange(p[1], celda);
    });
    const faseActual = hoja.getRange(15, 3, 1, 4).merge();
    faseActual.setValue('—').setHorizontalAlignment('center').setFontSize(9).setFontColor('#546E7A');
    hoja.getParent().setNamedRange(NOMBRES.FASE, faseActual);

    // ── ALU + registros generales ───────────────────────────────────
    Diseno.bloque(hoja, 'I3:N18', 'ALU Y REGISTROS · Unidad Aritmético-Lógica', COLORES.UNIDAD_ALU);
    Diseno.registro(hoja, 5, 9, 'Acumulador · AX', NOMBRES.AX);
    Diseno.registro(hoja, 5, 12, 'BX', NOMBRES.BX);
    Diseno.registro(hoja, 8, 9, 'Contador · CX', NOMBRES.CX);
    Diseno.registro(hoja, 8, 12, 'Datos · DX', NOMBRES.DX);
    Diseno.registro(hoja, 11, 9, 'REN1 · entrada A', NOMBRES.REN1);
    Diseno.registro(hoja, 11, 12, 'REN2 · entrada B', NOMBRES.REN2);
    Diseno.campo(hoja, 14, 9, 'C.OP · operación', NOMBRES.OP_ALU, '—');
    Diseno.registro(hoja, 14, 12, 'Resultado ALU', NOMBRES.RESULTADO_ALU);

    hoja.getRange(17, 9).setValue('R. Estado').setFontWeight('bold').setFontSize(9);
    [['ZF', NOMBRES.ZF], ['CF', NOMBRES.CF], ['SF', NOMBRES.SF]].forEach((f, i) => {
      const col = 10 + i;
      hoja.getRange(17, col).setValue(f[0]).setFontWeight('bold').setHorizontalAlignment('center').setFontSize(9);
      const v = hoja.getRange(18, col);
      v.setNumberFormat('@').setValue('0').setFontFamily('Roboto Mono').setFontWeight('bold')
        .setHorizontalAlignment('center').setBackground(COLORES.REGISTRO)
        .setBorder(true, true, true, true, null, null, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
      hoja.getParent().setNamedRange(f[1], v);
    });

    // ── Interfaz de memoria ──────────────────────────────────────────
    Diseno.bloque(hoja, 'B17:G21', 'INTERFAZ DE MEMORIA', COLORES.UNIDAD_MEMORIA);
    Diseno.registro(hoja, 19, 2, 'RDM · MAR', NOMBRES.MAR);
    Diseno.registro(hoja, 19, 5, 'RIM · MDR', NOMBRES.MDR);

    // ── Bus del sistema (se amplía en el Parcial 2) ────────────────────
    Diseno.bloque(hoja, 'I20:N24', 'BUS DEL SISTEMA · único camino CPU ↔ memoria', COLORES.REGISTRO);
    Diseno.campo(hoja, 22, 9, 'Última transferencia', NOMBRES.BUS_ULTIMO, '—', 6);

    // ── Últimas micro-operaciones (la más reciente arriba) ─────────────
    VistaCpu.construirPanelLog(hoja);

    // ── Tablero del sistema: micro-palabra, buses, caché, MMU y E/S ─────
    VistaTablero.construir(hoja);

    // ── Botones de control (casillas en la columna P) ──────────────────
    Controles.construir(hoja);

    hoja.setHiddenGridlines(true);
  },

  /**
   * Panel con las últimas micro-operaciones en la hoja CPU, para seguir la
   * ejecución sin cambiar de hoja. Filas 28–37; columnas combinadas:
   * B paso · C:D fase · E:G micro-operación · H:N detalle.
   */
  construirPanelLog(hoja) {
    Diseno.bloque(hoja, 'B26:N37', 'ÚLTIMAS MICRO-OPERACIONES · ámbar = destino · celeste = origen', COLORES.REGISTRO);
    const encabezado = hoja.getRange(27, 2, 1, 13);
    encabezado.setFontWeight('bold').setFontSize(9);
    hoja.getRange(27, 2).setValue('Paso');
    hoja.getRange(27, 3, 1, 2).merge().setValue('Fase');
    hoja.getRange(27, 5, 1, 3).merge().setValue('Micro-operación');
    hoja.getRange(27, 8, 1, 7).merge().setValue('Detalle');
    for (let f = 28; f <= 37; f++) {
      hoja.getRange(f, 3, 1, 2).merge();
      hoja.getRange(f, 5, 1, 3).merge();
      hoja.getRange(f, 8, 1, 7).merge();
    }
    const cuerpo = hoja.getRange(28, 2, 10, 13);
    cuerpo.setFontFamily('Roboto Mono').setFontSize(9).setBackground('#FFFFFF');
    hoja.getRange(28, 2, 1, 13).setFontWeight('bold');
    hoja.getParent().setNamedRange(NOMBRES.PANEL_LOG, cuerpo);
  }
};

// ======================================================================
// ARCHIVO: src/MicroOperaciones.gs
// ======================================================================
/**
 * MicroOperaciones.gs
 * Define qué micro-operaciones ejecuta cada instrucción, fase por fase.
 * Es el "secuenciador" del diagrama de clase: a partir de la instrucción
 * decodificada genera la lista de micro-órdenes que la Unidad de Control
 * ejecuta una por una.
 *
 * Cada micro-operación es un objeto simple (se puede guardar como JSON):
 *   { fase, tipo: 'bus',    origen, destino, acceso? }   ->  destino ← origen
 *       acceso: 'I' (instrucción) o 'D' (dato); solo en los accesos a RAM
 *   { fase, tipo: 'incPC' }                      ->  PC ← PC + 1
 *   { fase, tipo: 'decodificar' }                ->  interpreta el IR
 *   { fase, tipo: 'alu',    op }                 ->  ALU: REN1 op REN2
 *   { fase, tipo: 'salto',  bandera, valor }     ->  PC ← MDR (si se cumple)
 *   { fase, tipo: 'detener' }                    ->  HLT
 *   { fase, tipo: 'nada',   texto }              ->  la fase no hace nada
 *
 * Fases: BÚSQUEDA, DECODIFICACIÓN, EJECUCIÓN, ALMACENAMIENTO.
 *
 * Cada micro-operación tiene su palabra de control (tarea 1-6, ver
 * docs/microword.md): MicroOperaciones.palabraDeControl(op, banderas).
 */

const FASES = {
  BUSQUEDA: 'BÚSQUEDA',
  DECODIFICACION: 'DECODIFICACIÓN',
  EJECUCION: 'EJECUCIÓN',
  ALMACENAMIENTO: 'ALMACENAMIENTO'
};

const MicroOperaciones = {

  /**
   * Fase de búsqueda (pasos de la lámina de clase):
   *   1. RDM ← C.P.   (MAR ← PC)       3. R.I. ← RIM   (IR ← MDR)
   *   2. RIM ← M(RDM) (MDR ← RAM[MAR]) 5. C.P. ← C.P. + 1
   * y luego el paso 4, Sec ← Decod(RI), ya en la fase de decodificación.
   * Se incrementa el PC antes de decodificar, como indica el enunciado.
   */
  busqueda() {
    const F = FASES.BUSQUEDA;
    return [
      { fase: F, tipo: 'bus', origen: 'PC', destino: 'MAR' },
      { fase: F, tipo: 'bus', origen: 'RAM', destino: 'MDR', acceso: 'I' },
      { fase: F, tipo: 'bus', origen: 'MDR', destino: 'IR' },
      { fase: F, tipo: 'incPC' },
      { fase: FASES.DECODIFICACION, tipo: 'decodificar' }
    ];
  },

  /**
   * Micro-operaciones que siguen a la decodificación de una instrucción.
   * Si la instrucción ocupa 2 bytes, primero se busca el operando en memoria
   * (queda en MDR) y después se ejecuta.
   */
  planificar(entrada) {
    const D = FASES.DECODIFICACION, E = FASES.EJECUCION, A = FASES.ALMACENAMIENTO;
    const ops = [];

    if (entrada.bytes === 2) {
      ops.push({ fase: D, tipo: 'bus', origen: 'PC', destino: 'MAR' });
      ops.push({ fase: D, tipo: 'bus', origen: 'RAM', destino: 'MDR', operando: true, acceso: 'I' });
      ops.push({ fase: D, tipo: 'incPC' });
    }

    const m = entrada.mnemonico;

    // ── Control ──
    if (m === 'HLT') {
      ops.push({ fase: E, tipo: 'detener' });
      return ops;
    }
    if (m === 'NOP') {
      // NOP recorre las 4 fases pero no usa la ALU ni el bus: todos los buffers quedan en High-Z.
      ops.push({ fase: E, tipo: 'nada', texto: 'NOP: no ejecuta ninguna operación' });
      ops.push({ fase: A, tipo: 'nada', texto: 'NOP: no guarda resultados' });
      return ops;
    }

    // ── Transferencia de datos ──
    if (m === 'MOV') {
      const origen = entrada.origen === 'INM' ? 'MDR' : entrada.origen;
      ops.push({ fase: E, tipo: 'nada', texto: 'MOV no usa la ALU' });
      ops.push({ fase: A, tipo: 'bus', origen: origen, destino: entrada.destino });
      return ops;
    }
    if (m === 'IN' || m === 'OUT') {
      // El segundo byte de la instruccion ya esta en MDR.
      ops.push({ fase: E, tipo: 'bus', origen: 'MDR', destino: 'MAR' });
      ops.push({ fase: E, tipo: 'bus', origen: entrada.origen, destino: 'MDR' });
      ops.push({ fase: A, tipo: 'bus', origen: 'MDR', destino: entrada.destino });
      return ops;
    }
    if (m === 'LOAD') {
      ops.push({ fase: E, tipo: 'bus', origen: 'MDR', destino: 'MAR' });
      ops.push({ fase: E, tipo: 'bus', origen: 'RAM', destino: 'MDR', acceso: 'D' });
      ops.push({ fase: A, tipo: 'bus', origen: 'MDR', destino: entrada.destino });
      return ops;
    }
    if (m === 'STORE') {
      ops.push({ fase: E, tipo: 'bus', origen: 'MDR', destino: 'MAR' });
      ops.push({ fase: E, tipo: 'bus', origen: entrada.origen, destino: 'MDR' });
      ops.push({ fase: A, tipo: 'bus', origen: 'MDR', destino: 'RAM', acceso: 'D' });
      return ops;
    }

    // ── Aritmética y lógica ──
    if (entrada.alu) {
      ops.push({ fase: E, tipo: 'bus', origen: entrada.destino, destino: 'REN1' });
      if (entrada.origen === 'INM') ops.push({ fase: E, tipo: 'bus', origen: 'MDR', destino: 'REN2' });
      else if (entrada.origen) ops.push({ fase: E, tipo: 'bus', origen: entrada.origen, destino: 'REN2' });
      ops.push({ fase: E, tipo: 'alu', op: entrada.alu });
      if (OPERACIONES_ALU[entrada.alu].guardar) {
        ops.push({ fase: A, tipo: 'bus', origen: 'RESULTADO_ALU', destino: entrada.destino });
      } else {
        ops.push({ fase: A, tipo: 'nada', texto: entrada.alu + ' solo actualiza banderas (no guarda)' });
      }
      return ops;
    }

    // ── Saltos ──
    if (m === 'JMP') { ops.push({ fase: E, tipo: 'salto', bandera: null, valor: null }); return ops; }
    if (m === 'JZ')  { ops.push({ fase: E, tipo: 'salto', bandera: 'ZF', valor: 1 }); return ops; }
    if (m === 'JNZ') { ops.push({ fase: E, tipo: 'salto', bandera: 'ZF', valor: 0 }); return ops; }

    throw new Error('Instrucción sin micro-operaciones definidas: ' + m);
  },

  /**
   * Palabra de control (micro-palabra) que la Unidad de Control emite para
   * una micro-operación, en cualquiera de las 4 fases:
   *   MAR ← PC          -> En_PC · Ld_MAR
   *   MDR ← RAM[MAR]    -> Mem_R · En_RAM · Ld_MDR
   *   ALU: REN1 ADD REN2 -> Ld_FLAGS · ALU_op=ADD
   * Un salto condicional solo activa En_MDR y Ld_PC si la bandera cumple la
   * condición; si no salta, la palabra es vacía (todos los buffers en HIGH-Z).
   * `banderas` = {ZF, CF, SF}; solo se usa en los saltos condicionales.
   */
  palabraDeControl(op, banderas) {
    if (op.tipo === 'salto' && op.bandera && (!banderas || banderas[op.bandera] !== op.valor)) {
      return MicroPalabra.vacia();
    }
    return MicroPalabra.paraMicroOperacion(op);
  },

  /** Texto legible de una micro-operación, para el log y la hoja CPU. */
  describir(op) {
    const nombre = r => r === 'RAM' ? 'RAM[MAR]' : r;
    switch (op.tipo) {
      case 'bus': return nombre(op.destino) + ' ← ' + nombre(op.origen);
      case 'incPC': return 'PC ← PC + 1';
      case 'decodificar': return 'Decodificar IR';
      case 'alu': return 'ALU: RESULTADO ← REN1 ' + op.op + (OPERACIONES_ALU[op.op].aridad === 2 ? ' REN2' : '');
      case 'salto': return op.bandera ? 'Si ' + op.bandera + ' = ' + op.valor + ': PC ← MDR' : 'PC ← MDR';
      case 'detener': return 'HLT: detener el reloj';
      case 'nada': return op.texto;
    }
    return op.tipo;
  }
};

// ======================================================================
// ARCHIVO: src/UnidadControl.gs
// ======================================================================
/**
 * UnidadControl.gs
 * Unidad de Control: ejecuta el ciclo de instrucción una micro-operación a la vez.
 *
 *   BÚSQUEDA        MAR ← PC · MDR ← RAM[MAR] · IR ← MDR · PC ← PC + 1
 *   DECODIFICACIÓN  interpreta el IR y, si hace falta, busca el operando
 *   EJECUCIÓN       ALU, cálculo de direcciones o salto
 *   ALMACENAMIENTO  escribe el resultado en el registro o en RAM[MAR]
 *
 * Cada llamada a UnidadControl.paso() ejecuta UNA micro-operación y avanza
 * el reloj.
 *
 * Micro-palabra (tarea 1-6): antes de ejecutar cada micro-operación la UC
 * emite su palabra de control (MicroPalabra.paraMicroOperacion) y la valida
 * con Bus.estadoBuses: si dos buffers condujeran a la vez o la conexión no
 * existe, el CPU se detiene con ERROR sin ejecutar el paso. El evento de cada
 * paso trae la palabra, sus bits y el estado de los buses, y el log los muestra. Como Apps Script no guarda variables entre llamadas, la cola de
 * micro-operaciones pendientes se guarda en las propiedades del documento.
 *
 * API pública:
 *   paso()                  -> ejecuta una micro-operación y devuelve el evento
 *   ejecutarInstruccion()   -> termina la instrucción actual
 *   ejecutarHastaDetener()  -> corre hasta HLT (con límite de seguridad)
 *   reiniciar()             -> registros a cero y ciclo desde el principio
 *   suscribir(fn)           -> fn(evento) después de cada micro-operación
 */

const CLAVE_ESTADO_UC = 'UC_ESTADO';
const MAX_PASOS_EJECUCION = 5000;
const TAMANO_HISTORIAL = 10;
const MAX_PASOS_INSTRUCCION = 50; // ninguna instrucción, ni con Page Faults, necesita tantas micro-operaciones

const UnidadControl = {

  oyentes_: [],

  paso() {
    const estado = UnidadControl.cargarEstado_();
    try {
      return UnidadControl.avanzar_(estado);
    } finally {
      UnidadControl.guardarEstado_(estado);
    }
  },

  ejecutarInstruccion() {
    const estado = UnidadControl.cargarEstado_();
    try {
      let evento;
      let pasos = 0;
      do {
        evento = UnidadControl.avanzar_(estado);
        pasos++;
      } while (!evento.finInstruccion && !evento.detenido && pasos < MAX_PASOS_INSTRUCCION);
      if (!evento.finInstruccion && !evento.detenido) {
        throw new Error('La instrucción no terminó en ' + MAX_PASOS_INSTRUCCION + ' micro-operaciones');
      }
      return evento;
    } finally {
      UnidadControl.guardarEstado_(estado);
    }
  },

  ejecutarHastaDetener(maxPasos) {
    const limite = maxPasos || MAX_PASOS_EJECUCION;
    const estado = UnidadControl.cargarEstado_();
    try {
      let pasos = 0;
      let evento = { detenido: estado.detenido };
      while (!evento.detenido) {
        if (pasos >= limite) throw new Error('Se superaron ' + limite + ' micro-operaciones sin HLT (¿bucle infinito?)');
        evento = UnidadControl.avanzar_(estado);
        pasos++;
      }
      return pasos;
    } finally {
      UnidadControl.guardarEstado_(estado);
    }
  },

  /**
   * Ejecuta una micro-operación sobre el estado en memoria (sin leerlo ni
   * guardarlo): así ejecutar muchas seguidas no accede a las propiedades
   * del documento en cada paso.
   */
  avanzar_(estado) {
    if (estado.detenido) {
      return { detenido: true, finInstruccion: true, descripcion: 'CPU detenido. Usa "Reiniciar CPU".' };
    }
    if (estado.cola.length === 0) {
      estado.cola = MicroOperaciones.busqueda();
      estado.instrucciones++;
      estado.texto = '';
      estado.dirInstruccion = Registros.leer('PC');
    }

    const op = estado.cola.shift();
    estado.bus_ = null;
    let detalle, palabra, buses;
    try {
      palabra = UnidadControl.emitirPalabra_(op);
      buses = Bus.estadoBuses(palabra);
      detalle = UnidadControl.ejecutarMicroop_(op, estado);
} catch (e) {
  if (e.codigo === 'PAGE_FAULT') {
    return UnidadControl.atenderFalloPagina_(estado, op, e.vpn);
  }

  UnidadControl.registrarError_(estado, e);
  throw e;
}


    estado.paso++;
    const descripcion = MicroOperaciones.describir(op);
    Registros.escribirTexto('RELOJ', String(estado.paso));
    Registros.escribirTexto('FASE', op.fase);
    Registros.escribirTexto('MICROPASO', descripcion);
    if (!estado.detenido) Registros.escribirTexto('ESTADO', 'EJECUTANDO');

    const textoPalabra = MicroPalabra.describir(palabra);
    estado.historial.unshift({ paso: estado.paso, fase: op.fase, descripcion: descripcion, detalle: detalle, micropalabra: textoPalabra });
    if (estado.historial.length > TAMANO_HISTORIAL) estado.historial.length = TAMANO_HISTORIAL;

    const evento = {
      paso: estado.paso,
      numeroInstruccion: estado.instrucciones,
      direccionInstruccion: estado.dirInstruccion,
      fase: op.fase,
      microop: op,
      descripcion: descripcion,
      detalle: detalle,
      instruccion: estado.texto,
      bus: estado.bus_,
      palabra: palabra,
      micropalabra: textoPalabra,
      micropalabraBits: MicroPalabra.aBinario(palabra),
      buses: buses,
      descripcionBuses: Bus.describirBuses(buses),
      historial: estado.historial.slice(),
      finInstruccion: estado.cola.length === 0,
      detenido: estado.detenido
    };
    estado.bus_ = null;
    UnidadControl.oyentes_.forEach(fn => fn(evento));
    return evento;
  },

  reiniciar() {
    Registros.reiniciar();
    UnidadControl.borrarEstado_();
  },

  /**
   * Page Fault (D-7): la micro-operación que falló vuelve al inicio de la cola,
   * la MMU trae la página desde Swap y el paso se registra como un ciclo de
   * reloj más, sin avanzar el PC. Durante el fallo la UC no usa el bus de
   * datos: la micro-palabra es vacía y todos los buffers quedan en High-Z.
   */
  atenderFalloPagina_(estado, op, vpn) {
    estado.cola.unshift(op);
    let resultado;
    try {
      resultado = MMU.manejarFalloDePagina(vpn);
    } catch (error) {
  UnidadControl.registrarError_(estado, error);
  throw error;
}

    estado.paso++;
    const descripcion = 'PAGE FAULT VPN ' + vpn;
    const detalle = 'Swap -> PFN ' + resultado.pfnAsignado + ' | reintento pendiente';
    Registros.escribirTexto('RELOJ', String(estado.paso));
    Registros.escribirTexto('FASE', op.fase);
    Registros.escribirTexto('MICROPASO', descripcion);
    Registros.escribirTexto('ESTADO', 'EJECUTANDO');

    const palabra = MicroPalabra.vacia();
    const buses = Bus.estadoBuses(palabra);
    const textoPalabra = MicroPalabra.describir(palabra);
    estado.historial.unshift({ paso: estado.paso, fase: op.fase, descripcion: descripcion, detalle: detalle, micropalabra: textoPalabra });
    if (estado.historial.length > TAMANO_HISTORIAL) estado.historial.length = TAMANO_HISTORIAL;

    const evento = {
      paso: estado.paso,
      numeroInstruccion: estado.instrucciones,
      direccionInstruccion: estado.dirInstruccion,
      fase: op.fase,
      microop: { tipo: 'nada', texto: descripcion },
      descripcion: descripcion,
      detalle: detalle,
      instruccion: estado.texto,
      bus: null,
      palabra: palabra,
      micropalabra: textoPalabra,
      micropalabraBits: MicroPalabra.aBinario(palabra),
      buses: buses,
      descripcionBuses: 'Page Fault: la UC espera a la MMU · ' + Bus.describirBuses(buses),
      historial: estado.historial.slice(),
      finInstruccion: false,
      detenido: false,
      falloPagina: true
    };
    UnidadControl.oyentes_.forEach(fn => fn(evento));
    return evento;
  },

  estaDetenido() {
    return UnidadControl.cargarEstado_().detenido;
  },

  suscribir(fn) {
    UnidadControl.oyentes_.push(fn);
  },

  limpiarSuscriptores() {
    UnidadControl.oyentes_ = [];
  },

  registrarError_(estado, error) {
  const codigo = error && error.codigo
    ? String(error.codigo)
    : 'CPU_ERROR';

  const mensaje = error && error.message
    ? error.message
    : String(error);

  const esMemoria = [
    'INVALID_PAGE_TABLE',
    'MEMORY_ADDRESS_OUT_OF_RANGE'
  ].includes(codigo);

  estado.detenido = true;
  estado.cola = [];

  estado.ultimoError = {
    codigo: codigo,
    mensaje: mensaje,
    paso: estado.paso,
    vpn: error && Number.isInteger(error.vpn)
      ? error.vpn : null,
    campo: error && error.campo
      ? error.campo : null
  };

  try {
    Registros.escribirTexto(
      'ESTADO',
      esMemoria ? 'ERROR DE MEMORIA' : 'ERROR'
    );

    Registros.escribirTexto('FASE', 'ERROR');

    Registros.escribirTexto(
      'MICROPASO',
      'ERROR [' + codigo + ']: ' + mensaje
    );
  } catch (e) {
    Logger.log('No se pudo actualizar el estado visual: ' + e.message);
  }

  try {
    SpreadsheetApp.getActive().toast(
      mensaje,
      esMemoria ? 'ERROR DE MEMORIA' : 'ERROR DE CPU',
      8
    );
  } catch (e) {
    Logger.log(mensaje);
  }
},

  /**
   * Palabra de control que la UC emite para una micro-operación (la define
   * MicroOperaciones.palabraDeControl). Las banderas no cambian dentro del
   * paso, así que se leen antes de ejecutarlo para decidir si el salto se toma.
   */
  emitirPalabra_(op) {
    const banderas = op.tipo === 'salto' ? Registros.leerBanderas() : null;
    return MicroOperaciones.palabraDeControl(op, banderas);
  },

  // ── Ejecución de cada tipo de micro-operación ───────────────────

  ejecutarMicroop_(op, estado) {
    const hex = v => UtilMemoria.aHex(v) + 'h';

    switch (op.tipo) {
      case 'bus': {
        const evento = Bus.transferir(op.origen, op.destino, undefined, op.acceso);
        estado.bus_ = evento;
        if (op.operando) {
          estado.texto = ISA.formatear(ISA.porOpcode(estado.opcode), evento.valor);
          Registros.escribirTexto('DECODIFICADO', estado.texto);
        }
        return Bus.describir(evento);
      }

      case 'incPC': {
        const pc = (Registros.leer('PC') + 1) & 0xFF;
        Registros.escribir('PC', pc);
        return 'PC = ' + hex(pc);
      }

      case 'decodificar': {
        const ir = Registros.leer('IR');
        const entrada = ISA.porOpcode(ir);
        if (!entrada) {
          // El PC ya avanzó en la búsqueda: el opcode estaba en PC - 1.
          const dir = (Registros.leer('PC') - 1) & 0xFF;
          const error = new Error('Opcode inválido ' + hex(ir) + ' en la dirección ' + hex(dir) +
            ': ese valor no es ninguna instrucción de la ISA. Revisa el programa o esa celda de memoria.');
          error.codigo = 'OPCODE_INVALIDO';
          error.direccion = dir;
          error.valor = ir;
          throw error;
        }
        estado.opcode = ir;
        estado.texto = ISA.formatear(entrada);
        Registros.escribirTexto('DECODIFICADO', estado.texto);
        estado.cola = MicroOperaciones.planificar(entrada).concat(estado.cola);
        return 'IR = ' + hex(ir) + ' → ' + estado.texto + ' (' + entrada.bytes + ' byte' + (entrada.bytes > 1 ? 's' : '') + ')';
      }

      case 'alu': {
        const salida = ALU.ciclo(op.op);
        return 'resultado ' + hex(salida.resultado) + ' · ZF=' + salida.ZF + ' CF=' + salida.CF + ' SF=' + salida.SF;
      }

      case 'salto': {
        const banderas = Registros.leerBanderas();
        const cumple = !op.bandera || banderas[op.bandera] === op.valor;
        if (!cumple) return 'no salta (' + op.bandera + ' = ' + banderas[op.bandera] + ')';
        const evento = Bus.transferir('MDR', 'PC');
        estado.bus_ = evento;
        return 'salta a ' + hex(evento.valor);
      }

      case 'detener':
        estado.detenido = true;
        Registros.escribirTexto('ESTADO', 'DETENIDO');
        return 'CPU detenido por HLT';

      case 'nada':
        return op.texto;
    }
    throw new Error('Micro-operación desconocida: ' + op.tipo);
  },

  // ── Estado persistente entre llamadas ───────────────────────────

  cargarEstado_() {
    const texto = PropertiesService.getDocumentProperties().getProperty(CLAVE_ESTADO_UC);
    const vacio = { cola: [], detenido: false, paso: 0, instrucciones: 0, dirInstruccion: null, opcode: null, texto: '', historial: [] };
    if (!texto) return vacio;
    try { return Object.assign(vacio, JSON.parse(texto)); }
    catch (e) { return vacio; }
  },

  guardarEstado_(estado) {
    delete estado.bus_;
    PropertiesService.getDocumentProperties().setProperty(CLAVE_ESTADO_UC, JSON.stringify(estado));
  },

  borrarEstado_() {
    PropertiesService.getDocumentProperties().deleteProperty(CLAVE_ESTADO_UC);
  }
};

// ======================================================================
// ARCHIVO: src/LogMicroops.gs
// ======================================================================
/**
 * LogMicroops.gs
 * Log cronológico de micro-operaciones.
 *
 * Hoja Log: Paso, Instrucción, Fase, Micro-operación, Detalle,
 * Micro-palabra y Bits. La fila del paso N es la 3 + N.
 *
 * Las filas se acumulan con agregar() y se escriben juntas con volcar().
 * Para la tarea 17, el campo Detalle también incluye el resultado de caché
 * cuando la micro-operación realiza un acceso a memoria.
 */

const FILA_INICIO_LOG = 4;
const COLUMNAS_LOG = 7;

const LogMicroops = {
  pendientes_: [],

  /**
   * Acumula un evento de la Unidad de Control.
   * El panel y el Log usan el resultado del mismo acceso.
   */
  agregar(evento) {
    let detalle = evento.detalle || '';

    if (VistaCacheActividad.anteriores_ === null) {
      // La primera micro-operación de una ejecución puede ser ya una
      // lectura. La base se prepara en el paso público de simulación.
      // Para llamadas aisladas al log se conserva el detalle original.
    } else {
      const actividad = VistaCacheActividad.registrar(evento);

      if (actividad) {
        detalle = detalle ? detalle + ' | ' + actividad : actividad;
        evento.detalle = detalle;

        const ultimo = evento.historial && evento.historial[0];
        if (ultimo && ultimo.paso === evento.paso) {
          ultimo.detalle = detalle;
        }
      }
    }

    LogMicroops.pendientes_.push({
      paso: evento.paso,
      fila: [
        '[Paso ' + String(evento.paso).padStart(2, '0') + ']',
        '#' + evento.numeroInstruccion + ' ' + (evento.instruccion || ''),
        evento.fase,
        evento.descripcion,
        detalle,
        evento.micropalabra || '',
        evento.micropalabraBits || ''
      ]
    });
  },

  volcar() {
    const pendientes = LogMicroops.pendientes_;
    LogMicroops.pendientes_ = [];
    if (pendientes.length === 0) return;

    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.LOG);
    const filaInicial = FILA_INICIO_LOG - 1 + pendientes[0].paso;
    const filaFinal = filaInicial + pendientes.length - 1;

    if (filaFinal > hoja.getMaxRows()) {
      hoja.insertRowsAfter(
        hoja.getMaxRows(),
        filaFinal - hoja.getMaxRows() + 100
      );
    }

    hoja.getRange(filaInicial, 1, pendientes.length, COLUMNAS_LOG)
      .setValues(pendientes.map(p => p.fila));
  },

  escribirPanel(historial) {
    const panel = SpreadsheetApp.getActive().getRangeByName(NOMBRES.PANEL_LOG);
    if (!panel) return;

    const hoja = panel.getSheet();
    const fila0 = panel.getRow();
    const columnas = { paso: [], fase: [], descripcion: [], detalle: [] };

    for (let i = 0; i < TAMANO_HISTORIAL; i++) {
      const h = historial[i];
      columnas.paso.push([h ? h.paso : '']);
      columnas.fase.push([h ? h.fase : '']);
      columnas.descripcion.push([h ? h.descripcion : '']);
      columnas.detalle.push([h ? h.detalle : '']);
    }

    hoja.getRange(fila0, 2, TAMANO_HISTORIAL, 1).setValues(columnas.paso);
    hoja.getRange(fila0, 3, TAMANO_HISTORIAL, 1).setValues(columnas.fase);
    hoja.getRange(fila0, 5, TAMANO_HISTORIAL, 1).setValues(columnas.descripcion);
    hoja.getRange(fila0, 8, TAMANO_HISTORIAL, 1).setValues(columnas.detalle);
  },

  limpiar() {
    LogMicroops.pendientes_ = [];

    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.LOG);
    const filas = hoja.getMaxRows() - FILA_INICIO_LOG + 1;

    if (filas > 0) {
      hoja.getRange(FILA_INICIO_LOG, 1, filas, COLUMNAS_LOG).clearContent();
    }

    LogMicroops.escribirPanel([]);
    VistaCacheActividad.limpiar();
  },

  leerFila(paso) {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.LOG);
    return hoja.getRange(
      FILA_INICIO_LOG - 1 + paso, 1, 1, COLUMNAS_LOG
    ).getDisplayValues()[0];
  }
};

// ======================================================================
// ARCHIVO: src/Resaltado.gs
// ======================================================================
/**
 * Resaltado.gs
 * Pinta en la hoja CPU y en la hoja RAM los componentes que participan en la
 * micro-operación actual, para ver el flujo de datos en tiempo real:
 *
 *   ámbar   (COLORES.ACTIVO) -> destino: registro o celda que se escribe
 *   celeste (COLORES.ORIGEN) -> origen: de dónde sale el dato
 *
 * También se ilumina la fase actual (BÚSQUEDA, DECODIF., EJECUCIÓN, ALMACEN.).
 * Antes de pintar se restauran los colores normales del paso anterior.
 */

const Resaltado = {

  cache_: {},

  /**
   * Se calculan al usarse (no al cargar el archivo) porque dependen de
   * constantes de otros archivos y Apps Script no garantiza el orden de carga.
   */
  nombresFase_() {
    const m = {};
    m[FASES.BUSQUEDA] = 'FASE_BUSQUEDA';
    m[FASES.DECODIFICACION] = 'FASE_DECODIF';
    m[FASES.EJECUCION] = 'FASE_EJECUCION';
    m[FASES.ALMACENAMIENTO] = 'FASE_ALMACEN';
    return m;
  },

  componentes_() {
    return LISTA_REGISTROS.concat(LISTA_BANDERAS, ['DECODIFICADO', 'ESTADO']);
  },

  /** Restaura los colores normales de registros, fases y RAM. */
  limpiar() {
    Resaltado.componentes_().forEach(c => Registros.rango_(c).setBackground(COLORES.REGISTRO));
    Object.keys(Resaltado.nombresFase_()).forEach(f => Resaltado.fase_(f).setBackground(COLORES.REGISTRO));
    VistaRam.pintarSegmentos();
  },

  /** Resalta los componentes de un evento de la Unidad de Control. */
  aplicar(evento) {
    Resaltado.limpiar();
    if (!evento || !evento.microop) return;
    const op = evento.microop;
    const pintar = (componente, color) => Resaltado.pintar_(componente, color, evento.bus);

    switch (op.tipo) {
      case 'bus':
        pintar(op.origen, COLORES.ORIGEN);
        pintar(op.destino, COLORES.ACTIVO);
        break;
      case 'incPC':
        pintar('PC', COLORES.ACTIVO);
        break;
      case 'decodificar':
        pintar('IR', COLORES.ORIGEN);
        pintar('DECODIFICADO', COLORES.ACTIVO);
        break;
      case 'alu':
        pintar('REN1', COLORES.ORIGEN);
        pintar('REN2', COLORES.ORIGEN);
        pintar('RESULTADO_ALU', COLORES.ACTIVO);
        LISTA_BANDERAS.forEach(b => pintar(b, COLORES.ACTIVO));
        break;
      case 'salto':
        pintar(op.bandera || 'MDR', COLORES.ORIGEN);
        if (evento.bus) { pintar('MDR', COLORES.ORIGEN); pintar('PC', COLORES.ACTIVO); }
        break;
      case 'detener':
        pintar('ESTADO', COLORES.ACTIVO);
        break;
    }
    if (Resaltado.nombresFase_()[evento.fase]) Resaltado.fase_(evento.fase).setBackground(COLORES.ACTIVO);
  },

  pintar_(componente, color, bus) {
    if (componente === 'RAM') {
      if (bus && bus.direccion !== null) UtilMemoria.celdaDe(bus.direccion).setBackground(color);
      return;
    }
    if (Resaltado.componentes_().indexOf(componente) !== -1) Registros.rango_(componente).setBackground(color);
  },

  fase_(fase) {
    if (!Resaltado.cache_[fase]) {
      Resaltado.cache_[fase] = SpreadsheetApp.getActive().getRangeByName(NOMBRES[Resaltado.nombresFase_()[fase]]);
    }
    return Resaltado.cache_[fase];
  },

  /** Color de fondo actual de un componente (para las pruebas). */
  colorDe(componente) {
    return Registros.rango_(componente).getBackground();
  }
};

// ======================================================================
// ARCHIVO: src/Traza.gs
// ======================================================================
/**
 * Traza.gs
 * Marca en la hoja Código la línea que se está ejecutando:
 *   - columna E (Ensamblador): la instrucción en curso
 *   - columna B (Alto nivel): la sentencia que la generó, si el programa se compiló
 *
 * Mapas guardados en las propiedades del documento al cargar un programa:
 *   MAPA_FUENTE : dirección de memoria  -> línea de ensamblador
 *   MAPA_ALTO   : línea de ensamblador  -> línea de alto nivel
 * Al seguir la dirección de inicio de cada instrucción, la traza también
 * sigue los saltos (JMP, JZ, JNZ).
 */

const CLAVE_MAPA_FUENTE = 'MAPA_FUENTE';
const CLAVE_MAPA_ALTO = 'MAPA_ALTO';

const Traza = {

  cache_: null,

  /** Guarda dirección -> línea de ensamblador a partir del listado del ensamblador. */
  guardarMapaFuente(listado, virtual) {
    const mapa = {};
    
    const limiteCodigo = virtual
      ? 0xFF
      : MAPA_MEMORIA.CODIGO_FIN;

    listado.forEach(l => {
      if (l.direccion >= 0 &&
          l.direccion <= limiteCodigo) {
        mapa[l.direccion] = l.linea;
      }
    });

    PropertiesService.getDocumentProperties().setProperty(CLAVE_MAPA_FUENTE, JSON.stringify(mapa));
    Traza.cache_ = null;
  },

  /** Guarda línea de ensamblador -> línea de alto nivel (o lo borra si mapa es null). */
  guardarMapaAlto(mapa) {
    const props = PropertiesService.getDocumentProperties();
    if (mapa) props.setProperty(CLAVE_MAPA_ALTO, JSON.stringify(mapa));
    else props.deleteProperty(CLAVE_MAPA_ALTO);
    Traza.cache_ = null;
  },

  /** Líneas (ensamblador y alto nivel) de la instrucción que empieza en una dirección. */
  lineasDe(direccion) {
    const mapas = Traza.mapas_();
    const lineaEns = mapas.fuente[direccion] || null;
    const lineaAlto = lineaEns && mapas.alto ? (mapas.alto[lineaEns] || null) : null;
    return { ensamblador: lineaEns, alto: lineaAlto };
  },

  /** Resalta las líneas de la instrucción del evento. */
  aplicar(evento) {
    Traza.limpiar();
    if (!evento || evento.direccionInstruccion === null || evento.direccionInstruccion === undefined) return;
    const lineas = Traza.lineasDe(evento.direccionInstruccion);
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
    if (lineas.ensamblador) hoja.getRange(3 + lineas.ensamblador, 5).setBackground(COLORES.ACTIVO);
    if (lineas.alto) hoja.getRange(3 + lineas.alto, 2).setBackground(COLORES.ACTIVO);
  },

  /** Quita el resaltado de las columnas de código. */
  limpiar() {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
    hoja.getRange(4, 2, 100, 1).setBackground(COLORES.ENTRADA);
    hoja.getRange(4, 5, 100, 1).setBackground(COLORES.ENTRADA);
  },

  mapas_() {
    if (!Traza.cache_) {
      const props = PropertiesService.getDocumentProperties();
      const leer = clave => { try { return JSON.parse(props.getProperty(clave) || 'null'); } catch (e) { return null; } };
      Traza.cache_ = { fuente: leer(CLAVE_MAPA_FUENTE) || {}, alto: leer(CLAVE_MAPA_ALTO) };
    }
    return Traza.cache_;
  }
};

// ======================================================================
// ARCHIVO: src/Simulacion.gs
// ======================================================================
/**
 * Simulacion.gs
 * Punto de entrada de la simulación para el menú y el panel lateral.
 * Conecta la Unidad de Control con el log y con el resaltado visual:
 *
 *   Simulacion.paso()          una micro-operación
 *   Simulacion.instruccion()   termina la instrucción actual
 *   Simulacion.hastaDetener()  corre hasta HLT
 *   Simulacion.reiniciar()     CPU, log y colores desde cero
 *   Simulacion.cargar()        ensambla la hoja Código (col. E) y carga la RAM
 *   Simulacion.compilar()      compila el alto nivel (col. B), genera el ensamblador y lo carga
 *
 * Todas devuelven un resumen simple (se puede enviar al panel HTML).
 */

const Simulacion = {

  paso() {
    return Simulacion.ejecutar_(() => UnidadControl.paso());
  },

  instruccion() {
    return Simulacion.ejecutar_(() => UnidadControl.ejecutarInstruccion());
  },

  hastaDetener() {
    return Simulacion.ejecutar_(() => UnidadControl.ejecutarHastaDetener());
  },

  reiniciar() {
    Simulacion.olvidarCopias_();
    UnidadControl.reiniciar();
    LogMicroops.limpiar();
    Resaltado.limpiar();
    Traza.limpiar();
    VistaBuses.limpiar();
    VistaTablero.limpiar();
    return Simulacion.resumen_(null);
  },

  cargar() {
    return Simulacion.cargar_(null);
  },

  /**
   * Compila el programa de alto nivel de la columna B, escribe el ensamblador
   * generado en la columna E (con comentarios que indican de qué línea viene)
   * y lo ensambla y carga como cualquier otro programa.
   */
  compilar() {
    const fuente = Compilador.leerFuente();
    const comp = Compilador.compilar(fuente);
    VistaCompilador.marcarErroresAlto(comp.errores);
    if (!comp.ok) {
      VistaCompilador.mostrarEtapasAlto(comp, []);
      return {
        ok: false,
        errores: comp.errores.map(e => e.mensaje),
        mensaje: 'El programa de alto nivel tiene errores'
      };
    }
    const lineasAsm = Simulacion.ensambladorComentado_(comp, fuente);
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
    hoja.getRange(4, 5, 100, 1).clearContent();
    hoja.getRange(4, 5, lineasAsm.length, 1).setValues(lineasAsm.map(l => [l]));

    const mapaAlto = {};
    comp.ensamblador.forEach((l, i) => { if (l.lineaAlto) mapaAlto[i + 1] = l.lineaAlto; });
    const r = Simulacion.cargar_(mapaAlto);
    VistaCompilador.mostrarEtapasAlto(comp, lineasAsm);
    if (r.ok) r.mensaje = 'Compilado a ' + lineasAsm.length + ' líneas de ensamblador. ' + r.mensaje;
    return r;
  },

  /** Agrega "; Ln: sentencia" a la primera instrucción generada por cada línea de alto nivel. */
  ensambladorComentado_(comp, fuente) {
    const vistas = {};
    let enCodigo = false;
    return comp.ensamblador.map(l => {
      let texto = l.texto;
      if (texto === '.code') enCodigo = true;
      if (enCodigo && texto.charAt(0) !== '.') {
        // Etiqueta en su propia columna de 6 caracteres: "_m1:  LOAD AX, [b]"
        const m = texto.match(/^(\w+:)\s*(.*)$/);
        texto = m ? (m[1] + '      ').slice(0, 6) + m[2] : '      ' + texto;
      }
      if (!l.lineaAlto || vistas[l.lineaAlto] || texto.charAt(0) === '.') return texto;
      vistas[l.lineaAlto] = true;
      const relleno = texto.length < 24 ? ' '.repeat(24 - texto.length) : ' ';
      return texto + relleno + '; L' + l.lineaAlto + ': ' + String(fuente[l.lineaAlto - 1]).trim();
    });
  },

  cargar_(mapaAlto, virtual) {
    const resultado = Ensamblador.ensamblar(Ensamblador.leerFuente(), { virtual: Boolean(virtual) });
    VistaCompilador.mostrarEnsamblado(resultado);
    if (!resultado.ok) {
      return {
        ok: false,
        errores: resultado.errores.map(e => 'Línea ' + e.linea + ': ' + e.mensaje),
        mensaje: 'El programa tiene ' + resultado.errores.length + ' error(es)'
      };
    }
    Ensamblador.cargarEnMemoria(resultado);
    Traza.guardarMapaFuente(resultado.listado, resultado.virtual);
    Traza.guardarMapaAlto(mapaAlto);
    Simulacion.reiniciar();
    const codigo = resultado.listado.filter(l => l.direccion <= (virtual ? 0xFF : MAPA_MEMORIA.CODIGO_FIN));
    const ultimo = codigo[codigo.length - 1];
    const tamano = ultimo ? ultimo.direccion + ultimo.bytes.length : 0;
    return {
      ok: true,
      errores: [],
      mensaje: 'Programa cargado: ' + tamano + ' bytes de código, ' + resultado.simbolos.length + ' símbolos.'
    };
  },

  /**
   * Ejecuta una acción de la Unidad de Control escuchando sus eventos:
   * cada micro-operación va al log y la última se resalta en la hoja.
   */
  ejecutar_(accion) {
    Simulacion.olvidarCopias_();
    const eventos = [];
    UnidadControl.limpiarSuscriptores();
    UnidadControl.suscribir(e => { eventos.push(e); LogMicroops.agregar(e); });

    let retorno, error = null;
    try {
      retorno = accion();
    } catch (e) {
      error = e;
    } finally {
      UnidadControl.limpiarSuscriptores();
      LogMicroops.volcar();
    }

    const ultimo = eventos[eventos.length - 1];
    if (ultimo) {
      LogMicroops.escribirPanel(ultimo.historial);
      Resaltado.aplicar(ultimo);
      Traza.aplicar(ultimo);
      VistaBuses.actualizar(ultimo);
      VistaTablero.actualizar(ultimo);
    }
    if (error) {
      AlertasCpu.mostrar(error);
      throw error;
    }

    const resumen = Simulacion.resumen_(ultimo || retorno);
    if (typeof retorno === 'number') resumen.pasosEjecutados = retorno;
    return resumen;
  },

  /**
   * Al empezar cada acción se vuelven a leer de la hoja los registros y la
   * RAM, por si se editaron a mano (por ejemplo, en vivo durante EJECUTAR).
   */
  olvidarCopias_() {
    Registros.olvidar();
    UtilMemoria.olvidar();
  },

  /** Datos que muestra el Centro de Control: último paso, registros, banderas y micro-palabra. */
  resumen_(evento) {
    const hex = v => UtilMemoria.aHex(v) + 'h';
    const banderas = Registros.leerBanderas();
    return {
      micropalabra: evento && evento.micropalabra ? evento.micropalabra : '(ninguna)',
      falloPagina: Boolean(evento && evento.falloPagina),
      ir: hex(Registros.leer('IR')),
      mar: hex(Registros.leer('MAR')),
      mdr: hex(Registros.leer('MDR')),
      zf: banderas.ZF, cf: banderas.CF, sf: banderas.SF,
      paso: evento && evento.paso ? evento.paso : 0,
      fase: evento && evento.fase ? evento.fase : '—',
      descripcion: evento && evento.descripcion ? evento.descripcion : '—',
      detalle: evento && evento.detalle ? evento.detalle : '',
      instruccion: Registros.leerTexto('DECODIFICADO'),
      estado: Registros.leerTexto('ESTADO'),
      detenido: UnidadControl.estaDetenido(),
      pc: hex(Registros.leer('PC')),
      ax: hex(Registros.leer('AX')),
      bx: hex(Registros.leer('BX')),
      cx: hex(Registros.leer('CX')),
      dx: hex(Registros.leer('DX'))
    };
  }
};

// ── Funciones que llama el panel lateral (google.script.run) ─────────

function abrirPanel() {
  const html = HtmlService.createHtmlOutputFromFile('Panel').setTitle('Centro de Control');
  SpreadsheetApp.getUi().showSidebar(html);
}

function panelPaso(porInstruccion) {
  return porInstruccion ? Simulacion.instruccion() : Simulacion.paso();
}

function panelReiniciar() {
  return Simulacion.reiniciar();
}

function panelCargar() {
  return Simulacion.cargar();
}

function panelCompilar() {
  return Simulacion.compilar();
}

function panelEstado() {
  return Simulacion.resumen_(null);
}

// ======================================================================
// ARCHIVO: src/ProgramasDemo.gs
// ======================================================================
/**
 * ProgramasDemo.gs
 * Programa demostrativo obligatorio: multiplicación por sumas sucesivas.
 *
 *   res = a × b  sumando "a" tantas veces como indica "b".
 *   Usa un bucle (JMP), una bifurcación condicional (CMP + JZ), lectura y
 *   escritura en el segmento de datos (LOAD / STORE) y termina con HLT.
 *
 * Como la ISA no tiene ADD con operando en memoria y solo hay dos registros
 * (AX y BX), el acumulado "res" y el contador "b" viven en memoria y se leen
 * y escriben en cada vuelta: así se ve bien el uso de MAR y MDR.
 *
 * Con a = 5 y b = 3 el resultado es RAM[82h] = 0Fh (15).
 */

const PROGRAMA_DEMO = [
  '; Multiplicación por sumas sucesivas: res = a × b',
  '; Resultado esperado: RAM[82h] = 0Fh (15)',
  '.data',
  'a      DB 5           ; multiplicando          -> 80h',
  'b      DB 3           ; multiplicador/contador -> 81h',
  'res    DB 0           ; resultado              -> 82h',
  '.code',
  '       MOV AX, 0      ; res = 0',
  '       STORE [res], AX',
  'bucle: LOAD BX, [b]   ; ¿quedan vueltas?',
  '       CMP BX, 0',
  '       JZ fin         ; si b = 0 terminar',
  '       DEC BX         ; b = b - 1',
  '       STORE [b], BX',
  '       LOAD AX, [res] ; res = res + a',
  '       LOAD BX, [a]',
  '       ADD AX, BX',
  '       STORE [res], AX',
  '       JMP bucle',
  'fin:   HLT'
];

/** El mismo programa escrito en el lenguaje de alto nivel (hoja Código, columna B). */
const PROGRAMA_DEMO_ALTO = [
  '// Multiplicación por sumas sucesivas: res = a × b',
  'var a = 5',
  'var b = 3',
  'var res = 0',
  'mientras b != 0 {',
  '  res = res + a',
  '  b = b - 1',
  '}'
];

const ProgramasDemo = {

  /** Escribe el programa demo en la columna Ensamblador de la hoja Código. */
  escribirEnHoja() {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
    hoja.getRange(4, 5, 100, 1).clearContent();
    hoja.getRange(4, 5, PROGRAMA_DEMO.length, 1).setValues(PROGRAMA_DEMO.map(l => [l]));
  },

  /** Escribe el demo en la hoja, lo ensambla y lo carga en RAM. */
  cargar() {
    ProgramasDemo.escribirEnHoja();
    return Simulacion.cargar();
  },

  /** Escribe el demo de alto nivel en la columna B, lo compila y lo carga. */
  cargarAlto() {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
    hoja.getRange(4, 2, 100, 1).clearContent();
    hoja.getRange(4, 2, PROGRAMA_DEMO_ALTO.length, 1).setValues(PROGRAMA_DEMO_ALTO.map(l => [l]));
    return Simulacion.compilar();
  }
};

function menuCargarDemo() {
  const r = ProgramasDemo.cargar();
  SpreadsheetApp.getActive().toast(r.mensaje + ' Resultado esperado: RAM[82h] = 0Fh.', 'Programa demo', 5);
}

function panelDemo() {
  return ProgramasDemo.cargar();
}

function menuCargarDemoAlto() {
  const r = ProgramasDemo.cargarAlto();
  SpreadsheetApp.getActive().toast(r.mensaje + ' Resultado esperado: res = 0Fh.', 'Demo de alto nivel', 5);
}

function panelDemoAlto() {
  return ProgramasDemo.cargarAlto();
}

// ======================================================================
// ARCHIVO: src/Controles.gs
// ======================================================================
/**
 * Controles.gs
 * Botones de control dentro de la hoja CPU (columna P): cada control es una
 * casilla de verificación. Al marcarla se ejecuta la acción y la casilla se
 * desmarca sola.
 *
 *   CARGAR DEMO · COMPILAR · ENSAMBLAR · PASO · INSTRUCCIÓN · EJECUTAR · PAUSA · REINICIAR
 *
 * EJECUTAR corre instrucción por instrucción con el retardo de la celda
 * "Retardo (ms)" hasta HLT o hasta que se marque PAUSA. PAUSA funciona porque
 * cada acción corre en su propia ejecución: EJECUTAR revisa en cada vuelta una
 * propiedad del documento que PAUSA pone en 1.
 *
 * Las casillas se atienden con un activador instalable onEdit (se crea en
 * prepararLibro), porque un activador simple solo dura 30 segundos y no
 * alcanzaría para EJECUTAR.
 */

const FILA_PRIMER_CONTROL = 5;
const COL_CONTROLES = 16;          // columna P: casillas
const CLAVE_PAUSA = 'EJECUCION_PAUSADA';
const LIMITE_EJECUCION_MS = 270000; // 4,5 min: margen frente al límite de 6 min de Apps Script

const CONTROLES = [
  { etiqueta: '★ CARGAR DEMO', accion: () => ProgramasDemo.cargarAlto() },
  { etiqueta: '⚙ COMPILAR (col. B)', accion: () => Simulacion.compilar() },
  { etiqueta: '⤓ ENSAMBLAR (col. E)', accion: () => Simulacion.cargar() },
  { etiqueta: '▶| PASO', accion: () => Simulacion.paso() },
  { etiqueta: '⏭ INSTRUCCIÓN', accion: () => Simulacion.instruccion() },
  { etiqueta: '▶ EJECUTAR', accion: () => Controles.ejecutarContinuo() },
  { etiqueta: '❚❚ PAUSA', accion: () => Controles.pausar() },
  { etiqueta: '↺ REINICIAR', accion: () => Simulacion.reiniciar() }
];

const Controles = {

  /** Dibuja la columna de controles en la hoja CPU. */
  construir(hoja) {
    const n = CONTROLES.length;
    Diseno.bloque(hoja, 'P3:R' + (FILA_PRIMER_CONTROL + n + 6), 'CONTROLES', COLORES.REGISTRO);
    hoja.getRange(FILA_PRIMER_CONTROL - 1, COL_CONTROLES, 1, 3).merge()
      .setValue('Marca una casilla para ejecutar').setFontSize(8).setFontColor('#546E7A')
      .setHorizontalAlignment('center');

    const casillas = hoja.getRange(FILA_PRIMER_CONTROL, COL_CONTROLES, n, 1);
    casillas.insertCheckboxes().setHorizontalAlignment('center');
    CONTROLES.forEach((c, i) => {
      hoja.getRange(FILA_PRIMER_CONTROL + i, COL_CONTROLES + 1, 1, 2).merge()
        .setValue(c.etiqueta).setFontWeight('bold').setFontSize(10).setBackground('#FFFFFF')
        .setBorder(true, true, true, true, null, null, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
    });

    const filaRetardo = FILA_PRIMER_CONTROL + n + 1;
    hoja.getRange(filaRetardo, COL_CONTROLES, 1, 2).merge().setValue('Retardo (ms)').setFontSize(9).setFontWeight('bold');
    hoja.getRange(filaRetardo, COL_CONTROLES + 2).setValue(300).setBackground(COLORES.ENTRADA)
      .setHorizontalAlignment('center').setNote('Pausa entre pasos al EJECUTAR (0 a 3000 ms). Es la misma velocidad que la del Centro de Control.');
    hoja.getParent().setNamedRange(NOMBRES.RETARDO, hoja.getRange(filaRetardo, COL_CONTROLES + 2));

    const filaMensaje = filaRetardo + 2;
    const mensaje = hoja.getRange(filaMensaje, COL_CONTROLES, 3, 3).merge();
    mensaje.setValue('Listo.').setWrap(true).setFontSize(9).setVerticalAlignment('top').setBackground('#FFFFFF');
    hoja.getParent().setNamedRange(NOMBRES.MENSAJE_CONTROL, mensaje);

    hoja.setColumnWidth(COL_CONTROLES - 1, 16);
    hoja.setColumnWidth(COL_CONTROLES, 30);
    hoja.setColumnWidths(COL_CONTROLES + 1, 2, 90);
  },

  /** Crea (una sola vez) el activador instalable que atiende las casillas. */
  instalarActivador() {
    const ss = SpreadsheetApp.getActive();
    ScriptApp.getProjectTriggers()
      .filter(t => t.getHandlerFunction() === 'alEditarControles')
      .forEach(t => ScriptApp.deleteTrigger(t));
    ScriptApp.newTrigger('alEditarControles').forSpreadsheet(ss).onEdit().create();
  },

  /** Ejecuta la acción de la casilla marcada (si el evento es de un control). */
  atender(e) {
    const rango = e.range;
    if (rango.getSheet().getName() !== HOJAS.CPU) return;
    if (rango.getColumn() !== COL_CONTROLES || rango.getNumRows() !== 1) return;
    const indice = rango.getRow() - FILA_PRIMER_CONTROL;
    if (indice < 0 || indice >= CONTROLES.length) return;
    if (String(e.value).toUpperCase() !== 'TRUE') return;

    rango.setValue(false);               // la casilla vuelve a desmarcarse: se comporta como un botón
    SpreadsheetApp.flush();
    const control = CONTROLES[indice];
    try {
      Controles.mensaje(control.etiqueta + '…');
      const r = control.accion();
      Controles.mensaje(Controles.describir_(control, r));
    } catch (err) {
      Controles.mensaje('⚠ ' + err.message);
    }
  },

  /** EJECUTAR: instrucción por instrucción hasta HLT, PAUSA o el límite de tiempo. */
  ejecutarContinuo() {
    const props = PropertiesService.getDocumentProperties();
    props.setProperty(CLAVE_PAUSA, '0');
    const inicio = Date.now();
    let r = Simulacion.resumen_(null);
    while (!r.detenido) {
      if (props.getProperty(CLAVE_PAUSA) === '1') return Object.assign(r, { motivo: 'pausa' });
      if (Date.now() - inicio > LIMITE_EJECUCION_MS) return Object.assign(r, { motivo: 'tiempo' });
      r = Simulacion.instruccion();
      Controles.mensaje('▶ Ejecutando… ' + r.instruccion + ' (paso ' + r.paso + ')');
      SpreadsheetApp.flush();
      const retardo = Controles.retardo_();
      if (retardo > 0) Utilities.sleep(retardo);
    }
    return Object.assign(r, { motivo: 'hlt' });
  },

  pausar() {
    PropertiesService.getDocumentProperties().setProperty(CLAVE_PAUSA, '1');
    return { motivo: 'pausa-pedida' };
  },

  mensaje(texto) {
    const celda = SpreadsheetApp.getActive().getRangeByName(NOMBRES.MENSAJE_CONTROL);
    if (celda) celda.setValue(texto);
  },

  retardo_() {
    const celda = SpreadsheetApp.getActive().getRangeByName(NOMBRES.RETARDO);
    const valor = celda ? Number(celda.getValue()) : 0;
    if (isNaN(valor)) return 0;
    return Math.max(RETARDO_MIN_MS, Math.min(RETARDO_MAX_MS, valor));
  },

  describir_(control, r) {
    if (!r) return 'Listo.';
    if (r.ok === false) return '⚠ ' + r.mensaje + ':\n' + (r.errores || []).slice(0, 3).join('\n');
    if (r.motivo === 'pausa-pedida') return '❚❚ Pausa pedida: la ejecución se detiene al terminar la instrucción actual.';
    if (r.motivo === 'pausa') return '❚❚ En pausa en ' + r.instruccion + '. Marca EJECUTAR para seguir.';
    if (r.motivo === 'tiempo') return '⏱ Límite de tiempo de Apps Script. Marca EJECUTAR para continuar.';
    if (r.motivo === 'hlt' || r.detenido) return '■ Programa terminado (HLT) en ' + r.paso + ' micro-operaciones.';
    if (r.mensaje) return r.mensaje;
    return '[' + r.fase + '] ' + r.descripcion + (r.detalle ? ' · ' + r.detalle : '');
  }
};

/** Activador instalable onEdit (lo crea prepararLibro). */
function alEditarControles(e) {
  if (!e || !e.range) return;
  if (Editor.atender(e)) return;
  Controles.atender(e);
}

// ======================================================================
// ARCHIVO: src/Principal.gs
// ======================================================================
/**
 * Principal.gs
 * Puntos de entrada: menú personalizado y activadores simples.
 */

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  // Todo el uso diario está en el Centro de Control (panel lateral). El menú
  // deja a mano lo esencial y agrupa el resto en "Avanzado".
  ui.createMenu('Simulador CPU')
    .addItem('▶ Abrir Centro de Control', 'abrirPanel')
    .addSeparator()
    .addItem('Preparar libro', 'prepararLibro')
    .addItem('Abrir catalogo de programas', 'instalarCatalogo')
    .addItem('Abrir editor de ensamblador', 'instalarEditor')
    .addSeparator()
    .addSubMenu(ui.createMenu('Avanzado')
      .addItem('Validar sintaxis del editor', 'menuValidarEditor')
      .addItem('Cargar editor en memoria virtual', 'menuCargarEditor')
      .addItem('Cargar programa del catalogo', 'menuCargarCatalogo')
      .addItem('Verificar resultado del catalogo', 'menuVerificarCatalogo')
      .addSeparator()
      .addItem('Ensamblar y cargar programa', 'menuEnsamblar')
      .addItem('Ensamblar en memoria virtual', 'menuEnsamblarVirtual')
      .addItem('Paso (una micro-operación)', 'menuPaso')
      .addItem('Ejecutar instrucción completa', 'menuEjecutarInstruccion')
      .addItem('Ejecutar hasta HLT', 'menuEjecutarHastaDetener')
      .addItem('Reiniciar CPU', 'menuReiniciarCpu')
      .addSeparator()
      .addItem('Cargar programa demo del Parcial 1 (5 × 3)', 'menuCargarDemo')
      .addItem('Cargar demo de alto nivel (5 × 3)', 'menuCargarDemoAlto')
      .addItem('Compilar alto nivel y cargar', 'menuCompilar')
      .addSeparator()
      .addItem('Limpiar RAM', 'menuLimpiarRam')
      .addItem('Cargar patrón de prueba en RAM', 'menuCargarPatronPrueba')
      .addItem('Actualizar tabla ISA', 'menuActualizarIsa'))
    .addSeparator()
    .addSubMenu(ui.createMenu('Pruebas')
      .addItem('Ejecutar todas', 'probarTodo')
      .addSeparator()
      .addItem('Memoria', 'probarMemoria')
      .addItem('Acceso a memoria', 'probarAccesoMemoria')
      .addItem('Registros', 'probarRegistros')
      .addItem('Registros CX y DX', 'probarRegistrosGenerales')
      .addItem('ALU', 'probarALU')
      .addItem('ISA', 'probarISA')
      .addItem('Micro-palabra', 'probarMicroPalabra')
      .addItem('Bus', 'probarBus')
      .addItem('Vista de buses', 'probarVistaBuses')
      .addItem('Estilo y tablero', 'probarTablero')
      .addItem('Centro de Control', 'probarCentroControl')
      .addItem('Identidad y controles', 'probarIdentidad')
      .addItem('Ensamblador', 'probarEnsamblador')
      .addItem('Cargador virtual', 'probarCargaVirtual')
      .addItem('Memoria virtual final', 'probarMemoriaVirtualFinal')
      .addItem('Unidad de control', 'probarUnidadControl')
      .addItem('Simulación', 'probarSimulacion')
      .addItem('Casos borde', 'probarBorde')
      .addItem('Compilador', 'probarCompilador')
      .addItem('Integración final (caché, E/S, catálogo)', 'probarIntegracionFinal'))
    .addToUi();
}

function onEdit(e) {
  if (!e || !e.range) return;
  if (Perifericos.teclado.atenderEdicion(e)) return;
  VistaRam.alEditar(e);
}

/** Ensambla el programa de la hoja Código, lo muestra en Compilador y lo carga en RAM. */
function menuEnsamblar() {
  const resultado = Simulacion.cargar();
  if (!resultado.ok) {
    SpreadsheetApp.getUi().alert(resultado.mensaje, resultado.errores.slice(0, 10).join('\n'),
      SpreadsheetApp.getUi().ButtonSet.OK);
    return;
  }
  SpreadsheetApp.getActive().toast(resultado.mensaje, 'Ensamblador', 4);
}

/** Compila el alto nivel (columna B), escribe el ensamblador en la columna E y lo carga. */
function menuCompilar() {
  const resultado = Simulacion.compilar();
  if (!resultado.ok) {
    SpreadsheetApp.getUi().alert(resultado.mensaje, resultado.errores.slice(0, 10).join('\n'),
      SpreadsheetApp.getUi().ButtonSet.OK);
    return;
  }
  SpreadsheetApp.getActive().toast(resultado.mensaje, 'Compilador', 5);
}

function menuPaso() {
  const r = Simulacion.paso();
  SpreadsheetApp.getActive().toast(r.detenido && !r.paso
    ? 'CPU detenido. Usa "Reiniciar CPU".'
    : '[' + r.fase + '] ' + r.descripcion + ' · ' + r.detalle, 'Paso ' + r.paso, 3);
}

function menuEjecutarInstruccion() {
  const r = Simulacion.instruccion();
  SpreadsheetApp.getActive().toast(r.instruccion, 'Instrucción ejecutada', 3);
}

function menuEjecutarHastaDetener() {
  const r = Simulacion.hastaDetener();
  SpreadsheetApp.getActive().toast('Programa terminado en ' + r.pasosEjecutados + ' micro-operaciones.', 'HLT', 4);
}

function menuReiniciarCpu() {
  Simulacion.reiniciar();
  SpreadsheetApp.getActive().toast('Registros, banderas, log y ciclo reiniciados.', 'CPU', 3);
}

function menuLimpiarRam() {
  Memoria.limpiar();
  VistaRam.pintarSegmentos();
  SpreadsheetApp.getActive().toast('RAM limpia (todo en 00).', 'RAM', 3);
}

/** Escribe valor = dirección en cada celda (00, 01, ... FF) para verificar el mapeo de la matriz. */
function menuCargarPatronPrueba() {
  const bytes = [];
  for (let i = 0; i < MAPA_MEMORIA.TAMANO; i++) bytes.push(i);
  Memoria.cargar(0, bytes);
  SpreadsheetApp.getActive().toast('Patrón de prueba cargado: RAM[x] = x.', 'RAM', 3);
}

function menuActualizarIsa() {
  ISA.validar();
  ISA.escribirEnHoja();
  SpreadsheetApp.getActive().toast('Tabla ISA actualizada (' + TABLA_ISA.length + ' instrucciones).', 'ISA', 3);
}

/**
 * Ensambla y carga el programa de la hoja Codigo
 * utilizando las paginas virtuales y Swap.
 */
function menuEnsamblarVirtual() {
  const resultado = Simulacion.cargar_(null, true);

  if (!resultado.ok) {
    SpreadsheetApp.getUi().alert(
      'Errores de ensamblado',
      resultado.errores.join('\n'),
      SpreadsheetApp.getUi().ButtonSet.OK
    );
    return;
  }

  SpreadsheetApp.getActive().toast(
    'Programa cargado en memoria virtual y Swap.',
    'Cargador virtual',
    5
  );
}

// ======================================================================
// ARCHIVO: src/MicroPalabra.gs
// ======================================================================
/**
 * MicroPalabra.gs
 * Formato de la palabra de control (micro-palabra) y reglas tri-estado (D-8).
 *
 * Una micro-palabra dice qué señales de control están activas en UN micro-paso.
 * Cada señal es un bit (0 o 1); además hay un campo ALU_op de 4 bits.
 *
 *   En_X  (Enable) -> el buffer tri-estado de X CONDUCE: X pone su valor en el bus de datos.
 *                     Con En_X = 0 el buffer queda en alta impedancia (High-Z).
 *   Ld_X  (Load)   -> X carga (latch) el valor que hay en el bus de datos en este paso.
 *   Mem_R / Mem_W  -> líneas Read / Write del bus de control hacia memoria (o E/S si IO = 1).
 *   IO             -> el acceso va al espacio de E/S (teclado / LCD), no a la RAM.
 *   Inc_PC         -> PC ← PC + 1 (incrementador propio del PC, no usa el bus).
 *   Ld_FLAGS       -> ZF, CF y SF se actualizan con el resultado de la ALU.
 *   ALU_op         -> operación de la ALU (0000 = ninguna). Ver CODIGOS_ALU_OP.
 *
 * Regla D-8 (tri-estado): en cada micro-paso como MÁXIMO un En_* vale 1.
 * Si dos buffers condujeran a la vez habría un cortocircuito en el bus; por eso
 * MicroPalabra.validarUnSoloEmisor(palabra) lanza un error en ese caso.
 *
 * La palabra es un objeto { senales: {En_PC: 0|1, ...}, aluOp: 0..15 } y se puede
 * convertir a vector de bits (MicroPalabra.aBits) en el orden fijo de COLUMNAS_MICROPALABRA.
 * Especificación completa: docs/microword.md
 */

/** Señales de 1 bit, en el orden fijo en que se muestran (bit más significativo primero). */
const SENALES_MICROPALABRA = [
  // Contador de programa
  'En_PC', 'Ld_PC', 'Inc_PC',
  // Interfaz con memoria (bus de direcciones y bus de control)
  'Ld_MAR', 'Mem_R', 'Mem_W', 'Ld_MDR', 'En_MDR', 'En_RAM',
  // Registro de instrucción
  'Ld_IR', 'En_IR',
  // ALU
  'En_ALU', 'Ld_REN1', 'Ld_REN2', 'Ld_FLAGS',
  // Registros de propósito general
  'Ld_AX', 'En_AX', 'Ld_BX', 'En_BX', 'Ld_CX', 'En_CX', 'Ld_DX', 'En_DX',
  // Entrada / salida mapeada en memoria
  'En_KBD', 'Ld_LCD', 'IO'
];

/** Ancho del campo ALU_op en bits. */
const ANCHO_ALU_OP = 4;

/** Código binario de cada operación de la ALU (0 = la ALU no opera en este paso). */
const CODIGOS_ALU_OP = {
  NINGUNA: 0, ADD: 1, SUB: 2, INC: 3, DEC: 4, CMP: 5, AND: 6, OR: 7, XOR: 8, NOT: 9
};

/** Todas las columnas de la palabra: las 26 señales + ALU_op3..ALU_op0 = 30 bits. */
const COLUMNAS_MICROPALABRA = SENALES_MICROPALABRA.concat(
  Array.from({ length: ANCHO_ALU_OP }, (_, i) => 'ALU_op' + (ANCHO_ALU_OP - 1 - i)));

const MicroPalabra = {

  /**
   * Crea una micro-palabra con las señales indicadas en 1 y el resto en 0.
   * La operación de la ALU se pasa como 'ALU_op=ADD' dentro de la misma lista.
   *   MicroPalabra.crear(['En_PC', 'Ld_MAR'])
   *   MicroPalabra.crear(['Ld_FLAGS', 'ALU_op=SUB'])
   * Lanza error si una señal no existe o está repetida. NO valida la regla D-8:
   * eso lo hace validar() / validarUnSoloEmisor() antes de ejecutar el paso.
   */
  crear(nombres) {
    if (!Array.isArray(nombres)) throw new Error('MicroPalabra.crear espera una lista de señales');
    const palabra = MicroPalabra.vacia();
    const vistos = new Set();
    let aluDefinida = false;

    nombres.forEach(nombre => {
      if (vistos.has(nombre)) throw new Error('Señal repetida en la micro-palabra: ' + nombre);
      vistos.add(nombre);

      const alu = /^ALU_op=(\w+)$/.exec(nombre);
      if (alu) {
        if (aluDefinida) throw new Error('ALU_op definido dos veces en la misma micro-palabra');
        if (!(alu[1] in CODIGOS_ALU_OP)) throw new Error('Operación de ALU desconocida: ' + alu[1]);
        palabra.aluOp = CODIGOS_ALU_OP[alu[1]];
        aluDefinida = true;
        return;
      }
      if (!(nombre in palabra.senales)) throw new Error('Señal de control desconocida: ' + nombre);
      palabra.senales[nombre] = 1;
    });
    return palabra;
  },

  /** Micro-palabra con todas las señales en 0 (todos los buffers en High-Z). */
  vacia() {
    const senales = {};
    SENALES_MICROPALABRA.forEach(s => { senales[s] = 0; });
    return { senales: senales, aluOp: CODIGOS_ALU_OP.NINGUNA };
  },

  /** Valor (0 o 1) de una señal. */
  leer(palabra, senal) {
    if (!(senal in palabra.senales)) throw new Error('Señal de control desconocida: ' + senal);
    return palabra.senales[senal];
  },

  /** Nombre de la operación de la ALU ('ADD', ..., o 'NINGUNA'). */
  operacionAlu(palabra) {
    const nombre = Object.keys(CODIGOS_ALU_OP).find(k => CODIGOS_ALU_OP[k] === palabra.aluOp);
    if (!nombre) throw new Error('Código ALU_op inválido: ' + palabra.aluOp);
    return nombre;
  },

  /** Lista de las señales de 1 bit que valen 1, en el orden de la tabla. */
  activas(palabra) {
    return SENALES_MICROPALABRA.filter(s => palabra.senales[s] === 1);
  },

  /** Señales En_* activas: son los componentes que CONDUCEN al bus de datos. */
  emisores(palabra) {
    return MicroPalabra.activas(palabra).filter(s => s.indexOf('En_') === 0);
  },

  /**
   * Regla D-8: como máximo un En_* activo. Devuelve el nombre del único emisor
   * (por ejemplo 'En_PC') o null si en este paso nadie conduce al bus.
   * Lanza error si hay dos o más emisores simultáneos.
   */
  validarUnSoloEmisor(palabra) {
    const emisores = MicroPalabra.emisores(palabra);
    if (emisores.length > 1) {
      throw new Error('Conflicto en el bus de datos: ' + emisores.length + ' emisores simultáneos (' +
        emisores.join(', ') + '). Regla D-8: solo un En_* por micro-paso.');
    }
    return emisores.length === 1 ? emisores[0] : null;
  },

  /**
   * Validación completa de una micro-palabra antes de ejecutarla:
   *   1. un solo emisor (D-8)
   *   2. Mem_R y Mem_W no pueden estar activas a la vez
   *   3. un registro no puede emitir y cargar en el mismo paso (En_X y Ld_X)
   *   4. ALU_op tiene un código válido
   * Devuelve true o lanza error con el motivo.
   */
  validar(palabra) {
    MicroPalabra.validarUnSoloEmisor(palabra);
    const s = palabra.senales;
    if (s.Mem_R && s.Mem_W) throw new Error('Mem_R y Mem_W activas a la vez: no se puede leer y escribir en el mismo paso');
    SENALES_MICROPALABRA
      .filter(n => n.indexOf('En_') === 0)
      .forEach(en => {
        const ld = 'Ld_' + en.slice(3);
        if (s[en] && s[ld]) throw new Error(en + ' y ' + ld + ' activas a la vez: el registro no puede emitir y cargar en el mismo paso');
      });
    MicroPalabra.operacionAlu(palabra);
    return true;
  },

  // ── Representación como bits ────────────────────────────────────

  /** Vector de 30 bits en el orden de COLUMNAS_MICROPALABRA. */
  aBits(palabra) {
    const bitsAlu = [];
    for (let i = ANCHO_ALU_OP - 1; i >= 0; i--) bitsAlu.push((palabra.aluOp >> i) & 1);
    return SENALES_MICROPALABRA.map(s => palabra.senales[s]).concat(bitsAlu);
  },

  /** Operación inversa de aBits. */
  desdeBits(bits) {
    if (!Array.isArray(bits) || bits.length !== COLUMNAS_MICROPALABRA.length) {
      throw new Error('Se esperaban ' + COLUMNAS_MICROPALABRA.length + ' bits');
    }
    bits.forEach(b => { if (b !== 0 && b !== 1) throw new Error('Bit inválido: ' + b); });
    const palabra = MicroPalabra.vacia();
    SENALES_MICROPALABRA.forEach((s, i) => { palabra.senales[s] = bits[i]; });
    palabra.aluOp = bits.slice(SENALES_MICROPALABRA.length).reduce((acc, b) => (acc << 1) | b, 0);
    return palabra;
  },

  /** Texto binario agrupado de a 4 bits, por ejemplo "1001 0000 ... 0000". */
  aBinario(palabra) {
    const bits = MicroPalabra.aBits(palabra).join('');
    return bits.replace(/(.{4})(?=.)/g, '$1 ').trim();
  },

  /** Texto legible para el log: "En_PC Ld_MAR" o "Ld_FLAGS · ALU_op=ADD" o "(ninguna)". */
  describir(palabra) {
    const partes = MicroPalabra.activas(palabra);
    if (palabra.aluOp !== CODIGOS_ALU_OP.NINGUNA) partes.push('ALU_op=' + MicroPalabra.operacionAlu(palabra));
    return partes.length ? partes.join(' · ') : '(ninguna)';
  },

  // ── Traducción desde las micro-operaciones actuales ─────────────

  /**
   * Micro-palabra que corresponde a una micro-operación de MicroOperaciones.gs.
   *   { tipo: 'bus', origen: 'PC', destino: 'MAR' }  -> En_PC · Ld_MAR
   *   { tipo: 'bus', origen: 'RAM', destino: 'MDR' } -> Mem_R · Ld_MDR · En_RAM
   *   { tipo: 'alu', op: 'ADD' }                     -> Ld_FLAGS · ALU_op=ADD
   * El salto condicional usa la misma palabra que el incondicional; la UC
   * solo la aplica si la bandera cumple la condición.
   */
  paraMicroOperacion(op) {
    switch (op.tipo) {
      case 'bus':
        return MicroPalabra.crear(MicroPalabra.senalesDeEmisor_(op.origen).concat(MicroPalabra.senalesDeReceptor_(op.destino)));
      case 'incPC': return MicroPalabra.crear(['Inc_PC']);
      case 'alu': return MicroPalabra.crear(['Ld_FLAGS', 'ALU_op=' + op.op]);
      case 'salto': return MicroPalabra.crear(['En_MDR', 'Ld_PC']);
      case 'decodificar':
      case 'detener':
      case 'nada':
        return MicroPalabra.vacia();
    }
    throw new Error('Micro-operación sin micro-palabra: ' + op.tipo);
  },

  senalesDeEmisor_(origen) {
    if (origen === 'RAM') return ['Mem_R', 'En_RAM'];
    if (origen === 'RESULTADO_ALU') return ['En_ALU'];
    if (origen === 'KBD') return ['IO', 'Mem_R', 'En_KBD'];
    const senal = 'En_' + origen;
    if (SENALES_MICROPALABRA.indexOf(senal) < 0) throw new Error('Componente sin buffer de salida al bus: ' + origen);
    return [senal];
  },

  senalesDeReceptor_(destino) {
    if (destino === 'RAM') return ['Mem_W'];
    if (destino === 'LCD') return ['IO', 'Mem_W', 'Ld_LCD'];
    const senal = 'Ld_' + destino;
    if (SENALES_MICROPALABRA.indexOf(senal) < 0) throw new Error('Componente sin entrada de carga desde el bus: ' + destino);
    return [senal];
  }
};

// ======================================================================
// ARCHIVO: src/TablaMarcos.gs
// ======================================================================

/**
 * TablaMarcos.gs
 * Tabla de paginas virtuales del simulador.
 *
 * 16 paginas virtuales, 8 marcos fisicos.
 * VPN 15 permanece fija en PFN 7 (E/S).
 */

const TablaMarcos = {
  TOTAL_PAGINAS: 16,
  TOTAL_MARCOS: 8,
  NOMBRE_RANGO: 'TABLA_MARCOS_DATOS',

  validarVPN_(vpn) {
    if (!Number.isInteger(vpn) || vpn < 0 || vpn >= 16) {
      throw new Error('VPN invalida: ' + vpn);
    }
  },

  validarBit_(valor, nombre) {
    if (valor === true) return 1;
    if (valor === false) return 0;

    if (valor !== 0 && valor !== 1) {
      throw new Error('Bit invalido en ' + nombre);
    }

    return valor;
  },

  /** Construye la tabla visible en Google Sheets. */
  construir(hoja) {
    Diseno.reiniciar(hoja);

    hoja.getRange('A1')
      .setValue('TABLA DE PAGINAS - MEMORIA VIRTUAL')
      .setFontSize(14)
      .setFontWeight('bold')
      .setFontColor(COLORES.TITULO);

    const encabezados = [
      'VPN', 'Present (P)', 'PFN', 'Dirty', 'Ref'
    ];

    hoja.getRange(3, 1, 1, 5)
      .setValues([encabezados]);

    Diseno.encabezado(hoja.getRange(3, 1, 1, 5));

    const filas = [];

    for (let vpn = 0; vpn < 16; vpn++) {
      const esIO = vpn === 15;

      filas.push([
        vpn,
        esIO ? 1 : 0,
        esIO ? 7 : '',
        0,
        0
      ]);
    }

    const rango = hoja.getRange(4, 1, 16, 5);

    rango.setValues(filas)
      .setHorizontalAlignment('center')
      .setFontFamily('Roboto Mono')
      .setBorder(
        true, true, true, true, true, true,
        COLORES.BORDE,
        SpreadsheetApp.BorderStyle.SOLID
      );

    // La pagina 15 esta reservada para E/S.
    hoja.getRange(19, 1, 1, 5)
      .setBackground('#FFF3E0')
      .setFontWeight('bold');

    hoja.getRange('G3')
      .setValue('VPN 15: E/S - fija en PFN 7')
      .setFontWeight('bold');

    hoja.getRange('G4')
      .setValue('P = 1: pagina cargada en RAM');
    hoja.getRange('G5')
      .setValue('Dirty = 1: pagina modificada');
    hoja.getRange('G6')
      .setValue('Ref = 1: pagina utilizada');

    
    // Selector visible de politica de reemplazo.
    hoja.getRange('G20')
      .setValue('Politica de reemplazo')
      .setFontWeight('bold');

    const selector = hoja.getRange('H20');

    selector.setValue('FIFO')
      .setBackground('#FFF8E1')
      .setFontWeight('bold');

    const validacion = SpreadsheetApp
      .newDataValidation()
      .requireValueInList(['FIFO', 'LRU'], true)
      .setAllowInvalid(false)
      .build();

    selector.setDataValidation(validacion);

    
    // Panel de contadores del Issue #17.
    hoja.getRange('G22:H22').setValues([[
      'ESTADISTICAS DE MEMORIA', 'VALOR'
    ]]);

    Diseno.encabezado(
      hoja.getRange('G22:H22')
    );

    hoja.getRange('G23:H25').setValues([
      ['Page Faults', 0],
      ['Desalojos', 0],
      ['Ultimo marco', '—']
    ]);

    hoja.getRange('H23:H24')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');

    hoja.getRange('G23:H25')
      .setBorder(
        true, true, true, true, true, true
      );



    hoja.setColumnWidths(1, 5, 110);
    hoja.setColumnWidth(7, 260);
    hoja.setFrozenRows(3);

    // Rango con nombre para acceso desde la MMU.
    hoja.getParent().setNamedRange(
      TablaMarcos.NOMBRE_RANGO,
      rango
    );
  },

  /** Obtiene las 16 entradas mediante un rango con nombre. */
  rango_() {
    const rango = SpreadsheetApp.getActive()
      .getRangeByName(TablaMarcos.NOMBRE_RANGO);

    if (!rango) {
      throw new Error('Primero ejecuta Preparar libro');
    }

    return rango;
  },

  /** Lee el estado actual de una pagina virtual. */
  obtener(vpn) {
    TablaMarcos.validarVPN_(vpn);

    const fila = TablaMarcos.rango_()
      .offset(vpn, 0, 1, 5)
      .getValues()[0];

    return {
      vpn: vpn,
      presente: Number(fila[1]),
      pfn: fila[2] === '' || fila[2] === null
        ? null : Number(fila[2]),
      dirty: Number(fila[3]),
      ref: Number(fila[4])
    };
  },

  /**
   * Actualiza los bits y el marco asignado.
   * No permite usar PFN 7 fuera de E/S.
   */
  actualizar(vpn, cambios) {
    TablaMarcos.validarVPN_(vpn);

    if (!cambios || typeof cambios !== 'object' ||
        Array.isArray(cambios)) {
      throw new Error('Cambios invalidos');
    }

    const permitidos = ['presente', 'pfn', 'dirty', 'ref'];

    Object.keys(cambios).forEach(campo => {
      if (!permitidos.includes(campo)) {
        throw new Error('Campo no permitido: ' + campo);
      }
    });

    const actual = TablaMarcos.obtener(vpn);
    const nuevo = Object.assign({}, actual, cambios);

    nuevo.presente = TablaMarcos.validarBit_(
      nuevo.presente, 'Present'
    );

    nuevo.dirty = TablaMarcos.validarBit_(
      nuevo.dirty, 'Dirty'
    );

    nuevo.ref = TablaMarcos.validarBit_(
      nuevo.ref, 'Ref'
    );

    if (nuevo.pfn === '' || nuevo.pfn === undefined) {
      nuevo.pfn = null;
    }

    if (nuevo.pfn !== null &&
        (!Number.isInteger(nuevo.pfn) ||
         nuevo.pfn < 0 || nuevo.pfn >= 8)) {
      throw new Error('PFN invalido');
    }

    if (vpn === 15) {
      if (nuevo.presente !== 1 || nuevo.pfn !== 7) {
        throw new Error('VPN 15 debe permanecer en PFN 7');
      }
    } else if (nuevo.pfn === 7) {
      throw new Error('PFN 7 esta reservado para E/S');
    }

    if (nuevo.presente === 1 && nuevo.pfn === null) {
      throw new Error('Pagina presente requiere PFN');
    }

    if (nuevo.presente === 0 && nuevo.pfn !== null) {
      throw new Error('Pagina ausente no debe tener PFN');
    }

    // Una pagina ausente no conserva bits de uso ni de modificacion.
    if (nuevo.presente === 0 &&
        (nuevo.dirty !== 0 || nuevo.ref !== 0)) {
      throw new Error('Pagina ausente no puede tener Dirty ni Ref');
    }

    // No se permite asignar un marco a dos paginas.
    if (nuevo.presente === 1) {
      const filas = TablaMarcos.rango_().getValues();

      for (let i = 0; i < filas.length; i++) {
        if (i !== vpn && Number(filas[i][1]) === 1 &&
            Number(filas[i][2]) === nuevo.pfn) {
          throw new Error('PFN ocupado por VPN ' + i);
        }
      }
    }

    TablaMarcos.rango_()
      .offset(vpn, 1, 1, 4)
      .setValues([[
        nuevo.presente,
        nuevo.pfn === null ? '' : nuevo.pfn,
        nuevo.dirty,
        nuevo.ref
      ]]);

    return TablaMarcos.obtener(vpn);
  }
};

// ======================================================================
// ARCHIVO: src/Swap.gs
// ======================================================================

/**
 * Swap.gs
 * Almacenamiento virtual de 512 bytes.
 * 16 paginas de 32 bytes cada una.
 * Los datos persisten en la hoja Swap.
 */
const Swap = {
  TOTAL_PAGINAS: 16,
  TAMANO_PAGINA: 32,
  PRIMERA_FILA: 4,

  validarPagina_(vpn) {
    if (!Number.isInteger(vpn) || vpn < 0 || vpn >= 16) {
      throw new Error('VPN invalida: ' + vpn);
    }
  },

  construir(hoja) {
    Diseno.reiniciar(hoja);

    hoja.getRange('B1')
      .setValue('SWAP - 512 BYTES / 16 PAGINAS DE 32 B')
      .setFontSize(14)
      .setFontWeight('bold');

    const encabezados = ['Pagina', 'Dir. virtual'];
    for (let i = 0; i < 16; i++) {
      encabezados.push('+' + i.toString(16).toUpperCase());
    }

    hoja.getRange(3, 1, 1, 18).setValues([encabezados]);
    Diseno.encabezado(hoja.getRange(3, 1, 1, 18));

    const direcciones = [];
    const datos = [];

    for (let fila = 0; fila < 32; fila++) {
      const direccion = fila * 16;
      direcciones.push([
        ('000' + direccion.toString(16).toUpperCase())
          .slice(-3) + 'h'
      ]);
      datos.push(new Array(16).fill('00'));
    }

    hoja.getRange(4, 2, 32, 1).setValues(direcciones);
    hoja.getRange(4, 3, 32, 16)
      .setNumberFormat('@')
      .setValues(datos);

    for (let vpn = 0; vpn < 16; vpn++) {
      const fila = this.PRIMERA_FILA + vpn * 2;
      const color = vpn % 2 === 0 ? '#E3F2FD' : '#E8F5E9';

      hoja.getRange(fila, 1, 2, 1)
        .merge()
        .setValue('VPN ' + vpn)
        .setVerticalAlignment('middle')
        .setHorizontalAlignment('center')
        .setFontWeight('bold');

      hoja.getRange(fila, 1, 2, 18).setBackground(color);
    }

    hoja.setColumnWidth(1, 85);
    hoja.setColumnWidth(2, 85);
    hoja.setColumnWidths(3, 16, 36);
    hoja.setFrozenRows(3);
  },

  asegurarHoja() {
    const ss = SpreadsheetApp.getActive();
    let hoja = ss.getSheetByName('Swap');

    if (!hoja) {
      hoja = ss.insertSheet('Swap');
      Swap.construir(hoja);
    }

    return hoja;
  },

  rangoPagina_(vpn) {
    Swap.validarPagina_(vpn);
    return Swap.asegurarHoja().getRange(
      Swap.PRIMERA_FILA + vpn * 2, 3, 2, 16
    );
  },

  leerPagina(vpn) {
    const matriz = Swap.rangoPagina_(vpn).getDisplayValues();
    const bytes = [];

    matriz.forEach(fila => {
      fila.forEach(texto => {
        const valor = UtilMemoria.parsearByte(texto);
        if (valor === null) {
          throw new Error('Byte invalido en Swap: ' + texto);
        }
        bytes.push(valor);
      });
    });

    return bytes;
  },

  escribirPagina(vpn, bytes) {
    Swap.validarPagina_(vpn);

    if (!Array.isArray(bytes) || bytes.length !== 32) {
      throw new Error('Una pagina debe contener 32 bytes');
    }

    bytes.forEach(valor => UtilMemoria.validarByte(valor));

    const valores = [
      bytes.slice(0, 16).map(UtilMemoria.aHex),
      bytes.slice(16, 32).map(UtilMemoria.aHex)
    ];

    Swap.rangoPagina_(vpn).setValues(valores);
  }
};

// ======================================================================
// ARCHIVO: src/MMU.gs
// ======================================================================

/**
 * MMU.gs
 * Traduccion de direcciones virtuales de 9 bits.
 *
 * VPN = dirVirtual >> 5
 * offset = dirVirtual & 31
 * dirFisica = PFN * 32 + offset
 *
 * La traduccion consulta TablaMarcos.
 * El Page Fault se resolvera en otra tarea.
 */

const MMU = {


  
  CLAVE_VIRTUAL: 'MMU_VIRTUAL_ACTIVA',

  // Copia en memoria del modo (tarea 1-10): estaActiva() se consulta en cada
  // acceso a memoria y leer PropertiesService cada vez es muy lento en Sheets.
  // Solo activarMemoriaVirtual() cambia el modo, así que la copia es exacta.
  activa_: null,

  activarMemoriaVirtual(activa) {
    PropertiesService.getDocumentProperties()
      .setProperty(
        MMU.CLAVE_VIRTUAL,
        activa ? '1' : '0'
      );
    MMU.activa_ = Boolean(activa);
  },

  estaActiva() {
    if (MMU.activa_ === null) {
      MMU.activa_ = PropertiesService.getDocumentProperties()
        .getProperty(MMU.CLAVE_VIRTUAL) === '1';
    }
    return MMU.activa_;
  },


  /** Traduce una direccion virtual usando la tabla. */

traducir(dirVirtual) {
  if (!Number.isInteger(dirVirtual) ||
      dirVirtual < 0 || dirVirtual > 0x1FF) {
    const error = new Error(
      'Direccion virtual fuera de rango: ' + dirVirtual +
      ' (rango valido: 000h-1FFh)'
    );
    error.codigo = 'MEMORY_ADDRESS_OUT_OF_RANGE';
    error.dirVirtual = dirVirtual;
    throw error;
  }

  const vpn = dirVirtual >> 5;
  const offset = dirVirtual & 31;

  let pagina;

  try {
    pagina = TablaMarcos.obtener(vpn);
  } catch (e) {
    const error = MMU.errorTabla_(
      vpn, 'presente',
      'No se pudo consultar la entrada: ' + e.message
    );
    throw error;
  }

  if (!pagina ||
      (pagina.presente !== 0 && pagina.presente !== 1)) {
    throw MMU.errorTabla_(
      vpn, 'presente',
      'Bit Present invalido'
    );
  }

  if (pagina.dirty !== 0 && pagina.dirty !== 1) {
    throw MMU.errorTabla_(
      vpn, 'dirty',
      'Bit Dirty invalido'
    );
  }

  if (pagina.ref !== 0 && pagina.ref !== 1) {
    throw MMU.errorTabla_(
      vpn, 'ref',
      'Bit Ref invalido'
    );
  }

  if (vpn === 15) {
    if (pagina.presente !== 1 || pagina.pfn !== 7) {
      throw MMU.errorTabla_(
        vpn, 'pfn',
        'La pagina de E/S debe permanecer presente en PFN 7'
      );
    }
  } else if (pagina.presente === 1) {
    if (!Number.isInteger(pagina.pfn) ||
        pagina.pfn < 0 || pagina.pfn > 6) {
      throw MMU.errorTabla_(
        vpn, 'pfn',
        'Marco fisico invalido o reservado'
      );
    }
  } else {
    if (pagina.pfn !== null) {
      throw MMU.errorTabla_(
        vpn, 'pfn',
        'Una pagina ausente no puede tener PFN'
      );
    }

    if (pagina.dirty !== 0 || pagina.ref !== 0) {
      throw MMU.errorTabla_(
        vpn, 'dirty',
        'Una pagina ausente no puede tener Dirty ni Ref'
      );
    }
  }

  // Comprobar que ningun otro proceso de pagina
  // este utilizando el mismo marco fisico.
  if (pagina.presente === 1 && vpn !== 15) {
    const filas = TablaMarcos.rango_().getValues();

    for (let i = 0; i < filas.length; i++) {
      if (i === vpn) continue;

      const presente = Number(filas[i][1]);
      const pfn = filas[i][2];

      if (presente === 1 &&
          pfn !== '' && pfn !== null &&
          Number(pfn) === pagina.pfn) {
        throw MMU.errorTabla_(
          vpn, 'pfn',
          'El PFN ' + pagina.pfn +
          ' tambien esta asignado a VPN ' + i
        );
      }
    }
  }

  MMU.limpiarResaltado_(vpn);

  const presente = pagina.presente === 1;
  const pfn = presente ? pagina.pfn : null;

  const dirFisica = presente
    ? pfn * 32 + offset
    : null;

  return {
    vpn: vpn,
    offset: offset,
    presente: presente,
    pfn: pfn,
    dirFisica: dirFisica
  };
},

// Genera un error identificable y resalta la celda
// de la tabla de paginas que contiene el problema.
errorTabla_(vpn, campo, mensaje) {
  const columnas = {
    presente: 2,
    pfn: 3,
    dirty: 4,
    ref: 5
  };

  try {
    const hoja = SpreadsheetApp.getActive()
      .getSheetByName(HOJAS.TABLA_MARCOS);

    if (hoja && Number.isInteger(vpn) && vpn >= 0 && vpn < 16) {
      hoja.getRange(
        vpn + 4,
        columnas[campo] || 1
      ).setBackground('#FFCDD2');
    }
  } catch (e) {
    // El error original debe conservarse.
  }

  const error = new Error(
    'Tabla de paginas invalida en VPN ' + vpn + ': ' + mensaje
  );

  error.codigo = 'INVALID_PAGE_TABLE';
  error.vpn = vpn;
  error.campo = campo;

  return error;
},

// Quita el resaltado anterior cuando la entrada
// vuelve a tener una configuracion valida.
limpiarResaltado_(vpn) {
  try {
    const hoja = SpreadsheetApp.getActive()
      .getSheetByName(HOJAS.TABLA_MARCOS);

    if (hoja) {
      hoja.getRange(vpn + 4, 1, 1, 5)
        .setBackground(vpn === 15 ? '#FFF3E0' : '#FFFFFF');
    }
  } catch (e) {
    // No interrumpir la traduccion.
  }
},


  /** Representa una direccion virtual en hex. */
  hexVirtual_(valor) {
    return valor.toString(16)
      .toUpperCase()
      .padStart(3, '0') + 'h';
  },

  /** Representa una direccion fisica en hex. */
  hexFisica_(valor) {
    return valor.toString(16)
      .toUpperCase()
      .padStart(2, '0') + 'h';
  },

  /**
   * Muestra una traduccion en TablaMarcos
   * y deja una traza en la hoja Log.
   *
   * Esta funcion es de diagnostico; traducir()
   * conserva su contrato para la CPU.
   */
  mostrarTraduccion(dirVirtual) {
    const r = MMU.traducir(dirVirtual);
    const ss = SpreadsheetApp.getActive();

    const hojaTabla = ss.getSheetByName(
      HOJAS.TABLA_MARCOS
    );

    const virtualHex = MMU.hexVirtual_(dirVirtual);
    const offsetHex = MMU.hexFisica_(r.offset);

    const fisicaHex = r.presente
      ? MMU.hexFisica_(r.dirFisica)
      : 'PAGE FAULT';

    // Panel de ultima traduccion.
    hojaTabla.getRange('G8:H8').setValues([[
      'MMU', 'ULTIMA TRADUCCION'
    ]]);

    Diseno.encabezado(
      hojaTabla.getRange('G8:H8')
    );

    hojaTabla.getRange('G9:H14').setValues([
      ['Dir. virtual', virtualHex],
      ['VPN', r.vpn],
      ['Offset', offsetHex],
      ['Present', r.presente ? 1 : 0],
      ['PFN', r.presente ? r.pfn : '—'],
      ['Dir. fisica', fisicaHex]
    ]);

    hojaTabla.getRange('H14').setBackground(
      r.presente ? '#E8F5E9' : '#FFCDD2'
    );

    // Log separado del registro de micro-operaciones
    // de CPU, que ocupa las columnas A:E.
    const hojaLog = ss.getSheetByName(HOJAS.LOG);

    hojaLog.getRange('G3:L3').setValues([[
      'Virtual', 'VPN', 'Offset',
      'P', 'PFN', 'Fisica'
    ]]);

    Diseno.encabezado(hojaLog.getRange('G3:L3'));

    const rangoLog = hojaLog.getRange('G4:L13');
    const historial = rangoLog.getValues();

    // Conserva las diez traducciones mas recientes.
    historial.pop();
    historial.unshift([
      virtualHex,
      r.vpn,
      offsetHex,
      r.presente ? 1 : 0,
      r.presente ? r.pfn : '—',
      fisicaHex
    ]);

    rangoLog.setValues(historial);

    Logger.log(
      'MMU: ' + virtualHex +
      ' VPN=' + r.vpn +
      ' offset=' + offsetHex +
      ' PFN=' + (r.presente ? r.pfn : '—') +
      ' fisica=' + fisicaHex
    );

    return r;
  },

  /**
   * Pendiente: manejador real de Page Fault.
   * Se implementara en la tarea siguiente.
   */

  manejarFalloDePagina(vpn) {
    return ManejadorFallos.resolver(vpn);
  }

};

// ======================================================================
// ARCHIVO: src/ManejadorFallos.gs
// ======================================================================

/**
 * ManejadorFallos.gs
 * Issue #16: reemplazo FIFO / LRU con Dirty Write-Back.
 *
 * FIFO: desaloja la pagina cargada mas antigua.
 * LRU: desaloja la pagina menos recientemente utilizada.
 * Nunca se desaloja VPN 15 / PFN 7 (entrada/salida).
 */

const ManejadorFallos = {
  CLAVE_ESTADO: 'SIM_REEMPLAZO_PAGINAS_V1',

  
  estadoInicial_() {
    return {
      reloj: 0,
      cargas: {},
      accesos: {},
      fallos: 0,
      desalojos: 0,
      ultimaVPN: null,
      ultimoMarco: null,
      ultimaVictima: null
    };
  },


  cargarEstado_() {
    const texto = PropertiesService.getDocumentProperties()
      .getProperty(ManejadorFallos.CLAVE_ESTADO);

    if (!texto) return ManejadorFallos.estadoInicial_();

    try {
      const estado = JSON.parse(texto);
      if (!estado.cargas || !estado.accesos ||
          !Number.isInteger(estado.reloj)) {
        return ManejadorFallos.estadoInicial_();
      }

      
      // Compatibilidad con estados guardados anteriormente.
      if (!Number.isInteger(estado.fallos)) {
        estado.fallos = 0;
      }

      if (!Number.isInteger(estado.desalojos)) {
        estado.desalojos = 0;
      }

      if (estado.ultimaVPN === undefined) {
        estado.ultimaVPN = null;
      }

      if (estado.ultimoMarco === undefined) {
        estado.ultimoMarco = null;
      }

      if (estado.ultimaVictima === undefined) {
        estado.ultimaVictima = null;
      }

      
      
      return estado;
    } catch (e) {
      return ManejadorFallos.estadoInicial_();
    }
  },

  guardarEstado_(estado) {
    PropertiesService.getDocumentProperties()
      .setProperty(
        ManejadorFallos.CLAVE_ESTADO,
        JSON.stringify(estado)
      );
  },

  /** Limpia el historial y vuelve a FIFO. */
  
  reiniciar() {
    ManejadorFallos.guardarEstado_(
      ManejadorFallos.estadoInicial_()
    );

    const ss = SpreadsheetApp.getActive();
    const tabla = ss.getSheetByName(HOJAS.TABLA_MARCOS);

    if (tabla) {
      tabla.getRange('H20').setValue('FIFO');

      // Limpiar los contadores.
      tabla.getRange('H23:H25').setValues([
        [0],
        [0],
        ['—']
      ]);

      // Quitar resaltados de fallos anteriores.
      tabla.getRange(4, 2, 15, 4)
        .setBackground('#FFFFFF');
    }

    // Restaurar los colores normales de la RAM.
    if (ss.getSheetByName(HOJAS.RAM)) {
      VistaRam.pintarSegmentos();
    }
  },

  mostrarContadores_(estado) {
    const tabla = SpreadsheetApp.getActive()
      .getSheetByName(HOJAS.TABLA_MARCOS);

    if (!tabla) return;

    tabla.getRange('H23:H25').setValues([
      [estado.fallos],
      [estado.desalojos],
      [
        estado.ultimoMarco === null
          ? '—'
          : 'PFN ' + estado.ultimoMarco
      ]
    ]);
  },


  /** Lee la politica seleccionada en la hoja. */
  politica() {
    const hoja = SpreadsheetApp.getActive()
      .getSheetByName(HOJAS.TABLA_MARCOS);

    if (!hoja) return 'FIFO';

    const valor = String(
      hoja.getRange('H20').getValue()
    ).trim().toUpperCase();

    return valor === 'LRU' ? 'LRU' : 'FIFO';
  },

  /** Permite seleccionar FIFO o LRU. */
  seleccionarPolitica(politica) {
    if (politica !== 'FIFO' && politica !== 'LRU') {
      throw new Error('Politica invalida: ' + politica);
    }

    const hoja = SpreadsheetApp.getActive()
      .getSheetByName(HOJAS.TABLA_MARCOS);

    if (!hoja) {
      throw new Error('Primero ejecuta Preparar libro');
    }

    hoja.getRange('H20').setValue(politica);
    return politica;
  },

  /** Registra el momento en que se cargo una pagina. */
  registrarCarga(vpn) {
    TablaMarcos.validarVPN_(vpn);

    if (TablaMarcos.obtener(vpn).presente !== 1) {
      throw new Error('No se puede registrar pagina ausente');
    }

    const estado = ManejadorFallos.cargarEstado_();
    estado.reloj++;

    estado.cargas[vpn] = estado.reloj;
    estado.accesos[vpn] = estado.reloj;

    ManejadorFallos.guardarEstado_(estado);
  },

  /**
   * Registra un acceso real.
   * Lectura: Ref = 1.
   * Escritura: Ref = 1 y Dirty = 1.
   */
  registrarAcceso(vpn, escritura) {
    TablaMarcos.validarVPN_(vpn);

    const pagina = TablaMarcos.obtener(vpn);

    if (pagina.presente !== 1) {
      throw new Error('Acceso a pagina ausente');
    }

    TablaMarcos.actualizar(vpn, {
      ref: 1,
      dirty: escritura ? 1 : pagina.dirty
    });

    const estado = ManejadorFallos.cargarEstado_();
    estado.reloj++;

    if (estado.cargas[vpn] === undefined) {
      estado.cargas[vpn] = 0;
    }

    estado.accesos[vpn] = estado.reloj;
    ManejadorFallos.guardarEstado_(estado);
  },

  /** Elige una pagina residente y reemplazable. */
  elegirVictima_(filas, estado) {
    const candidatas = [];

    filas.forEach((fila, vpn) => {
      const presente = Number(fila[1]) === 1;
      const pfn = Number(fila[2]);

      if (vpn !== 15 && presente &&
          Number.isInteger(pfn) &&
          pfn >= 0 && pfn < 7) {
        candidatas.push({ vpn, pfn });
      }
    });

    if (candidatas.length === 0) {
      throw new Error('No hay paginas reemplazables');
    }

    const usarLRU = ManejadorFallos.politica() === 'LRU';

    // Sin historial: se considera una pagina antigua.
    const antiguedad = (registro, vpn) =>
      registro[vpn] === undefined ? -1 : registro[vpn];

    candidatas.sort((a, b) => {
      const marcaA = usarLRU
        ? antiguedad(
            estado.accesos, a.vpn
          )
        : antiguedad(
            estado.cargas, a.vpn
          );

      const marcaB = usarLRU
        ? antiguedad(
            estado.accesos, b.vpn
          )
        : antiguedad(
            estado.cargas, b.vpn
          );

      return marcaA - marcaB || a.vpn - b.vpn;
    });

    return candidatas[0];
  },

  /** Resuelve un Page Fault y reemplaza si es necesario. */
  resolver(vpn) {
    TablaMarcos.validarVPN_(vpn);

    const pagina = TablaMarcos.obtener(vpn);

    if (pagina.presente === 1) {
      return {
        pfnAsignado: pagina.pfn,
        victima: null,
        escribioSwap: false
      };
    }

    
    // Visualizacion por etapas del Page Fault.
    const ssVisual = SpreadsheetApp.getActive();
    const tablaVisual = ssVisual.getSheetByName(
      HOJAS.TABLA_MARCOS
    );
    const ramVisual = ssVisual.getSheetByName(
      HOJAS.RAM
    );

    const anterior = ManejadorFallos.cargarEstado_();

    // Restaurar los resaltados del fallo anterior.
    if (Number.isInteger(anterior.ultimaVPN)) {
      tablaVisual.getRange(
        4 + anterior.ultimaVPN, 2, 1, 4
      ).setBackground('#FFFFFF');
    }

    if (Number.isInteger(anterior.ultimaVictima)) {
      tablaVisual.getRange(
        4 + anterior.ultimaVictima, 2, 1, 4
      ).setBackground('#FFFFFF');
    }

    if (Number.isInteger(anterior.ultimoMarco)) {
      const pfnAnterior = anterior.ultimoMarco;

      const colorNormal = pfnAnterior % 2 === 0
        ? COLORES.SEG_CODIGO
        : COLORES.SEG_DATOS;

      ramVisual.getRange(
        MATRIZ_RAM.PRIMERA_FILA + pfnAnterior * 2,
        MATRIZ_RAM.PRIMERA_COL,
        2,
        16
      ).setBackground(colorNormal);
    }

    // Etapa 1: mostrar la pagina que falta.
    tablaVisual.getRange(
      4 + vpn, 2, 1, 4
    ).setBackground('#FFCDD2');

    SpreadsheetApp.flush();
    Utilities.sleep(160);

    // Leer la pagina solicitada antes de desalojar.
    const bytes = Swap.leerPagina(vpn);

    if (bytes.length !== 32) {
      throw new Error('Pagina Swap incompleta');
    }

    const filas = TablaMarcos.rango_().getValues();
    const ocupados = new Set();

    filas.forEach(fila => {
      if (Number(fila[1]) === 1) {
        ocupados.add(Number(fila[2]));
      }
    });

    let marco = null;

    for (let pfn = 0; pfn < 7; pfn++) {
      if (!ocupados.has(pfn)) {
        marco = pfn;
        break;
      }
    }

    let victima = null;
    let escribioSwap = false;

    // RAM llena: buscar victima con FIFO o LRU.
    if (marco === null) {
      const estado = ManejadorFallos.cargarEstado_();
      const elegida = ManejadorFallos.elegirVictima_(
        filas, estado
      );

      marco = elegida.pfn;
      victima = elegida.vpn;

      const paginaVictima = TablaMarcos.obtener(victima);

      // Dirty Write-Back: conservar los cambios.
      if (paginaVictima.dirty === 1) {
        // Leer byte por byte para no convertir silenciosamente un dato
        // corrupto en 00h durante el Write-Back.
        const inicio = marco * 32;
        const contenido = [];

        for (let offset = 0; offset < 32; offset++) {
          contenido.push(Memoria.leer(inicio + offset));
        }

        Swap.escribirPagina(victima, contenido);
        escribioSwap = true;
      }

      // Invalidar la cache antes de reutilizar el marco.
      Cache.invalidarPagina(marco);

      TablaMarcos.actualizar(victima, {
        presente: 0,
        pfn: null,
        dirty: 0,
        ref: 0
      });

      delete estado.cargas[victima];
      delete estado.accesos[victima];

      ManejadorFallos.guardarEstado_(estado);
    } else {
      // Un marco libre tambien podria tener cache antigua.
      Cache.invalidarPagina(marco);
    }

    // Cargar los 32 bytes de la nueva pagina.
    Memoria.cargar(marco * 32, bytes);

    TablaMarcos.actualizar(vpn, {
      presente: 1,
      pfn: marco,
      dirty: 0,
      ref: 0
    });

    
    ManejadorFallos.registrarCarga(vpn);

    // Un Page Fault se cuenta cuando la carga termina.
    const estadoFinal = ManejadorFallos.cargarEstado_();

    estadoFinal.fallos++;

    if (victima !== null) {
      estadoFinal.desalojos++;
    }

    estadoFinal.ultimaVPN = vpn;
    estadoFinal.ultimoMarco = marco;
    estadoFinal.ultimaVictima = victima;

    ManejadorFallos.guardarEstado_(estadoFinal);
    ManejadorFallos.mostrarContadores_(estadoFinal);

    // Etapa 2: resaltar el marco donde llego la pagina.
    ramVisual.getRange(
      MATRIZ_RAM.PRIMERA_FILA + marco * 2,
      MATRIZ_RAM.PRIMERA_COL,
      2,
      16
    ).setBackground(COLORES.ACTIVO);

    // La victima queda identificada en naranja.
    const tabla = tablaVisual;

    if (victima !== null) {
      tabla.getRange(
        4 + victima, 2, 1, 4
      ).setBackground('#FFE0B2');
    }

    SpreadsheetApp.flush();



    tabla.getRange('G16:H18').setValues([
      ['PAGE FAULT', 'VPN ' + vpn],
      ['Marco asignado', 'PFN ' + marco],
      ['Victima', victima === null
        ? 'Ninguna'
        : 'VPN ' + victima]
    ]);

    // Registro del reemplazo.
    const log = ssVisual.getSheetByName(HOJAS.LOG);

    log.getRange('G16:J16').setValues([[
      'Evento', 'VPN', 'PFN', 'Resultado'
    ]]);

    log.getRange('G17:J17').setValues([[
      'PAGE FAULT',
      vpn,
      marco,
      victima === null
        ? 'CARGADA'
        : 'REEMPLAZA VPN ' + victima
    ]]);

    Logger.log(
      'PAGE FAULT VPN=' + vpn +
      ' -> PFN=' + marco +
      ' | politica=' + ManejadorFallos.politica() +
      ' | victima=' + victima +
      ' | write-back=' + escribioSwap
    );

    return {
      pfnAsignado: marco,
      victima: victima,
      escribioSwap: escribioSwap
    };
  }
};

// ======================================================================
// ARCHIVO: src/Cache.gs
// ======================================================================
/**
 * Caché física: L1I de 8 B, L1D de 8 B y L2 compartida de 32 B.
 * L2 carga un bloque completo, representado como cuatro filas de 8 B.
 * Las escrituras actualizan RAM y todas las copias residentes.
 */
const Cache = {
  CLAVE_ESTADO: 'SIM_CPU_CACHE_V2',
  TAM_LINEA: 8,
  LINEAS_L2: 4,
  TAM_PAGINA: 32,

  estadoInicial_() {
    return {
      L1I: null,
      L1D: null,
      L2: [null, null, null, null],
      estadisticas: {
        L1I: { h: 0, m: 0 },
        L1D: { h: 0, m: 0 },
        L2: { h: 0, m: 0 }
      }
    };
  },

  // Copia en memoria del estado guardado (tarea 1-10): se lee de
  // PropertiesService una sola vez por ejecución. Cada carga devuelve un
  // objeto nuevo, igual que antes, y cada guardado sigue escribiendo la propiedad.
  texto_: null,

  cargarEstado_() {
    if (Cache.texto_ === null) {
      Cache.texto_ = PropertiesService
        .getDocumentProperties()
        .getProperty(Cache.CLAVE_ESTADO) || '';
    }
    return Cache.texto_ ? JSON.parse(Cache.texto_) : Cache.estadoInicial_();
  },

  guardarEstado_(estado) {
    Cache.texto_ = JSON.stringify(estado);
    PropertiesService
      .getDocumentProperties()
      .setProperty(Cache.CLAVE_ESTADO, Cache.texto_);
  },

  reiniciar() {
    const estado = Cache.estadoInicial_();
    Cache.guardarEstado_(estado);
    VistaCache.actualizarContadores(estado.estadisticas);
  },

  acceder(tipo, dirFisica, esEscritura, valor) {
    if (tipo !== 'I' && tipo !== 'D') {
      throw new Error('Tipo de acceso inválido: ' + tipo);
    }

    UtilMemoria.validarDireccion(dirFisica);
    if (esEscritura) {
      UtilMemoria.validarByte(valor);
    }

    const estado = Cache.cargarEstado_();
    const nivelL1 = tipo === 'I' ? 'L1I' : 'L1D';
    const base = Math.floor(dirFisica / Cache.TAM_LINEA) * Cache.TAM_LINEA;
    const desplazamiento = dirFisica % Cache.TAM_LINEA;
    const indiceL2 = Math.floor(base / Cache.TAM_LINEA) % Cache.LINEAS_L2;
    const lineaL1 = estado[nivelL1];

    // Hit en L1. El acceso termina aquí y L2 no suma un hit ni un miss.
    if (lineaL1 && lineaL1.base === base) {
      estado.estadisticas[nivelL1].h++;

      if (esEscritura) {
        Cache.escribirCoherente_(estado, base, desplazamiento, indiceL2, valor);
      }

      const resultado = esEscritura ? valor : lineaL1.bytes[desplazamiento];

      Cache.guardarEstado_(estado);
      VistaCache.actualizarContadores(estado.estadisticas);

      return { hit: true, nivel: 'L1', valor: resultado };
    }

    // Miss en L1. Buscar la línea en el bloque compartido de L2.
    estado.estadisticas[nivelL1].m++;

    let linea = estado.L2[indiceL2];
    let nivel = 'L2';
    let hit = true;

    if (linea && linea.base === base) {
      estado.estadisticas.L2.h++;
    } else {
      // Miss en L2. Reemplazar el bloque completo de 32 bytes.
      estado.estadisticas.L2.m++;

      const ram = Memoria.volcar();
      const baseBloque = dirFisica - (dirFisica % Cache.TAM_PAGINA);

      for (let i = 0; i < Cache.LINEAS_L2; i++) {
        const inicio = baseBloque + i * Cache.TAM_LINEA;
        estado.L2[i] = {
          base: inicio,
          bytes: ram.slice(inicio, inicio + Cache.TAM_LINEA)
        };
      }

      linea = estado.L2[indiceL2];
      nivel = 'RAM';
      hit = false;
    }

    // Solo los 8 bytes solicitados pasan a L1.
    estado[nivelL1] = {
      base: base,
      bytes: linea.bytes.slice()
    };

    if (esEscritura) {
      Cache.escribirCoherente_(estado, base, desplazamiento, indiceL2, valor);
    }

    const resultado = esEscritura ? valor : estado[nivelL1].bytes[desplazamiento];

    Cache.guardarEstado_(estado);
    VistaCache.actualizarContadores(estado.estadisticas);

    return { hit: hit, nivel: nivel, valor: resultado };
  },

  escribirCoherente_(estado, base, offset, indiceL2, valor) {
    // Write-through: la escritura siempre llega a RAM.
    Memoria.escribirFisica_(base + offset, valor);

    ['L1I', 'L1D'].forEach(nombre => {
      const linea = estado[nombre];
      if (linea && linea.base === base) {
        linea.bytes[offset] = valor;
      }
    });

    const lineaL2 = estado.L2[indiceL2];
    if (lineaL2 && lineaL2.base === base) {
      lineaL2.bytes[offset] = valor;
    }
  },

  contadores() {
    const estado = Cache.cargarEstado_();
    return {
      L1I: { h: estado.estadisticas.L1I.h, m: estado.estadisticas.L1I.m },
      L1D: { h: estado.estadisticas.L1D.h, m: estado.estadisticas.L1D.m },
      L2: { h: estado.estadisticas.L2.h, m: estado.estadisticas.L2.m }
    };
  },

  invalidarTodo() {
    const estado = Cache.cargarEstado_();
    estado.L1I = null;
    estado.L1D = null;
    estado.L2 = [null, null, null, null];
    Cache.guardarEstado_(estado);
  },

  invalidarPagina(pfn) {
    if (!Number.isInteger(pfn) || pfn < 0 || pfn >= 8) {
      throw new Error('PFN inválido: ' + pfn);
    }

    const estado = Cache.cargarEstado_();
    const pertenece = linea =>
      linea !== null && Math.floor(linea.base / Cache.TAM_PAGINA) === pfn;

    if (pertenece(estado.L1I)) estado.L1I = null;
    if (pertenece(estado.L1D)) estado.L1D = null;

    estado.L2 = estado.L2.map(linea => pertenece(linea) ? null : linea);
    Cache.guardarEstado_(estado);
  }
};

// ======================================================================
// ARCHIVO: src/Perifericos.gs
// ======================================================================
/**
 * Teclado FIFO de 8 bytes.
 *
 * Direcciones virtuales: 1F0h–1F7h.
 * Direcciones físicas:   F0h–F7h (página 15 fija en marco 7).
 *
 * Los bytes viven en RAM. Entre ejecuciones de Apps Script solo se
 * guardan dos números: la cabeza de la cola y su longitud.
 */
const Perifericos = {
  teclado: {
    CAPACIDAD: 8,
    BASE: 0xF0,
    CLAVE: 'TECLADO_FIFO_V1',

    indices_() {
      const texto = PropertiesService.getDocumentProperties()
        .getProperty(Perifericos.teclado.CLAVE);

      return texto ? JSON.parse(texto) : { cabeza: 0, longitud: 0 };
    },

    guardar_(indices) {
      PropertiesService.getDocumentProperties()
        .setProperty(Perifericos.teclado.CLAVE, JSON.stringify(indices));
    },

    // En Sheets evita que dos ediciones simultáneas ocupen el mismo lugar.
    // El simulador local de Node ejecuta las operaciones en secuencia.
    conBloqueo_(accion) {
      if (typeof LockService === 'undefined') return accion();

      const bloqueo = LockService.getDocumentLock();
      bloqueo.waitLock(5000);
      try {
        return accion();
      } finally {
        SpreadsheetApp.flush();
        bloqueo.releaseLock();
      }
    },

    encolar(caracter) {
      if (typeof caracter !== 'string' ||
          caracter.length !== 1 ||
          caracter.charCodeAt(0) > 127) {
        throw new Error('Ingresá un solo carácter ASCII. Ejemplos: A, b, 7.');
      }

      const k = Perifericos.teclado;
      return k.conBloqueo_(() => {
        const indices = k.indices_();
        if (indices.longitud === k.CAPACIDAD) return false;

        const cola = (indices.cabeza + indices.longitud) % k.CAPACIDAD;
        Memoria.escribir(k.BASE + cola, caracter.charCodeAt(0));

        indices.longitud++;
        k.guardar_(indices);
        k.mostrar_(indices);
        return true;
      });
    },

    desencolar() {
      const k = Perifericos.teclado;
      return k.conBloqueo_(() => {
        const indices = k.indices_();
        if (indices.longitud === 0) return 0;

        const direccion = k.BASE + indices.cabeza;
        const byte = Memoria.leer(direccion);
        Memoria.escribir(direccion, 0);

        indices.cabeza = (indices.cabeza + 1) % k.CAPACIDAD;
        indices.longitud--;
        k.guardar_(indices);
        k.mostrar_(indices);
        return byte;
      });
    },

    contenido_(indices) {
      const k = Perifericos.teclado;
      const bytes = [];

      for (let i = 0; i < indices.longitud; i++) {
        const posicion = (indices.cabeza + i) % k.CAPACIDAD;
        bytes.push(Memoria.leer(k.BASE + posicion));
      }

      return bytes;
    },

    estado() {
      const k = Perifericos.teclado;
      const indices = k.indices_();
      return {
        capacidad: k.CAPACIDAD,
        longitud: indices.longitud,
        contenido: k.contenido_(indices)
      };
    },

    mostrar_(indices) {
      const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CACHE_IO);
      if (!hoja) return;

      const bytes = Perifericos.teclado.contenido_(indices);
      const fila = bytes.map(UtilMemoria.aHex);
      while (fila.length < 8) fila.push('—');

      // El panel muestra el orden de salida. La RAM conserva el anillo físico.
      hoja.getRange('B31:I31').setNumberFormat('@').setValues([fila]);
      const n = Perifericos.teclado.CAPACIDAD;
      const cabeza = indices.cabeza;
      const cola = (cabeza + bytes.length) % n;
      const anillo = Array(n).fill('-');
      const marcas = Array(n).fill('');

      bytes.forEach((byte, i) => {
        anillo[(cabeza + i) % n] = UtilMemoria.aHex(byte);
      });

      marcas[cabeza] = 'C';
      marcas[cola] = cabeza === cola ? 'C/T' : 'T';

      hoja.getRange('B40:I41')
        .setNumberFormat('@')
        .setValues([anillo, marcas]);
      hoja.getRange('B32').setValue('FIFO: ' + bytes.length + '/8');
    },

    reiniciar() {
      const k = Perifericos.teclado;
      return k.conBloqueo_(() => {
        const indices = { cabeza: 0, longitud: 0 };

        for (let i = 0; i < k.CAPACIDAD; i++) {
          Memoria.escribir(k.BASE + i, 0);
        }

        k.guardar_(indices);
        k.mostrar_(indices);
      });
    },

    atenderEdicion(e) {
      if (!e || !e.range) return false;

      const rango = e.range;
      const hoja = rango.getSheet();

      // C33 es la esquina superior izquierda de la entrada combinada C33:I33.
      if (hoja.getName() !== HOJAS.CACHE_IO ||
          rango.getRow() !== 33 || rango.getColumn() !== 3) {
        return false;
      }

      if (e.value === undefined || e.value === '') return true;

      try {
        const guardado = Perifericos.teclado.encolar(String(e.value));

        if (guardado) {
          hoja.getRange('C33').clearContent();
        } else {
          e.source.toast('Cola llena (8/8). Leé un byte antes de ingresar otro.', 'Teclado', 4);
        }
      } catch (error) {
        e.source.toast(error.message, 'Teclado', 5);
      }

      return true;
    }
  },

  // Video: pagina virtual 15, marco fisico 7, ultimos ocho bytes.
  lcd: {
    BASE: 0xF8,
    TAMANO: 8,

    escribir(posicion, byte) {
      const lcd = Perifericos.lcd;
      if (!Number.isInteger(posicion) || posicion < 0 || posicion >= lcd.TAMANO) {
        throw new Error('Posicion de LCD fuera de rango: ' + posicion);
      }
      Memoria.escribir(lcd.BASE + posicion, byte);
    },

    caracter_(byte) {
      return byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : ' ';
    },

    texto() {
      const lcd = Perifericos.lcd;
      return Array.from({ length: lcd.TAMANO }, (_, i) =>
        lcd.caracter_(Memoria.leer(lcd.BASE + i))
      ).join('');
    },

    mostrar_(posicion, bytes) {
      const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CACHE_IO);
      if (!hoja || !bytes.length) return;
      const caracteres = bytes.map(Perifericos.lcd.caracter_);
      hoja.getRange(31, 11 + posicion, 1, bytes.length)
        .setNumberFormat('@')
        .setValues([caracteres]);
    }
  }
};

// ======================================================================
// ARCHIVO: src/AccesoMemoria.gs
// ======================================================================

/**
 * Punto de acceso de la CPU a memoria.
 * Integra MMU + Cache + FIFO/LRU.
 * Conserva el contrato de lectura y escritura.
 */
const AccesoMemoria = {

  
  leer(dirVirtual, tipo) {
    AccesoMemoria.validarTipo_(tipo);

    const direccion =
      MMU.estaActiva() &&
      Ensamblador.modoVirtualActivo() &&
      tipo === 'D' &&
      Number.isInteger(dirVirtual) &&
      dirVirtual >= 0 &&
      dirVirtual < 0x100
        ? 0x100 + dirVirtual
        : dirVirtual;

    AccesoMemoria.validarDireccion_(direccion);

    return AccesoMemoria.acceder_(
      direccion, tipo, false
    );
  },


  
  escribir(dirVirtual, valor) {
    const direccion =
      MMU.estaActiva() &&
      Ensamblador.modoVirtualActivo() &&
      Number.isInteger(dirVirtual) &&
      dirVirtual >= 0 &&
      dirVirtual < 0x100
        ? 0x100 + dirVirtual
        : dirVirtual;

    AccesoMemoria.validarDireccion_(direccion);
    UtilMemoria.validarByte(valor);

    const acceso = AccesoMemoria.acceder_(
      direccion, 'D', true, valor
    );

    return { info: acceso.info };
  },


  acceder_(dirVirtual, tipo, escritura, valor) {
    // La MMU traduce antes de consultar la cache.
    // Una pagina ausente lanza PAGE_FAULT.
    const r = AccesoMemoria.resolver_(dirVirtual);

    const info = {
      vpn: r.vpn,
      pfn: r.pfn,
      dirFisica: r.dirFisica,
      fallo: false,
      hitL1: null,
      hitL2: null
    };

    // VPN 15 esta reservada para entrada/salida.
    if (r.vpn === 15) {
      if (escritura) {
        Memoria.escribir(r.dirFisica, valor);
      } else {
        valor = Memoria.leer(r.dirFisica);
      }

      return { valor: valor, info: info };
    }

    // Integracion de cache de Diego.
    const acceso = Cache.acceder(
      tipo, r.dirFisica, escritura, valor
    );

    info.hitL1 = acceso.nivel === 'L1';

    if (!info.hitL1) {
      info.hitL2 = acceso.nivel === 'L2';
    }

    // Integracion FIFO/LRU:
    // registrar los accesos despues de completarlos.
    if (MMU.estaActiva()) {
      ManejadorFallos.registrarAcceso(
        r.vpn, escritura
      );
    }

    return {
      valor: acceso.valor,
      info: info
    };
  },

  resolver_(dirVirtual) {
    if (!MMU.estaActiva()) {
      return {
        vpn: dirVirtual >> 5,
        pfn: dirVirtual >> 5,
        dirFisica: dirVirtual,
        presente: true
      };
    }

    const r = MMU.traducir(dirVirtual);

    if (!r.presente) {
      const error = new Error(
        'PAGE FAULT: VPN ' + r.vpn
      );

      error.codigo = 'PAGE_FAULT';
      error.vpn = r.vpn;

      throw error;
    }

    return r;
  },

  validarTipo_(tipo) {
    if (tipo !== 'I' && tipo !== 'D') {
      throw new Error(
        'Tipo de acceso invalido: "' +
        tipo + '" (usa I o D)'
      );
    }
  },

  validarDireccion_(dirVirtual) {
    const maximo = MMU.estaActiva()
      ? 0x1FF
      : MAPA_MEMORIA.DATOS_FIN;

    if (!Number.isInteger(dirVirtual) ||
        dirVirtual < 0 ||
        dirVirtual > maximo) {
      throw new Error(
        'Direccion fuera de rango: ' + dirVirtual
      );
    }
  }
};

// ======================================================================
// ARCHIVO: src/VistaCache.gs
// ======================================================================
/**
 * Panel Cache_IO: L1I, L1D, L2, estadísticas, teclado y LCD.
 */
const VistaCache = {
  construir(hoja) {
    Diseno.reiniciar(hoja);

    hoja.setHiddenGridlines(true);
    hoja.setFrozenRows(2);
    hoja.setColumnWidths(1, 16, 85);
    hoja.setColumnWidth(1, 20);

    Diseno.titulo(hoja, 'B1', 'JERARQUÍA DE CACHÉ Y PERIFÉRICOS');

    hoja.getRange('B2')
      .setValue('CPU de 8 bits | L1I + L1D + L2 | Keyboard FIFO | LCD 8x1')
      .setFontColor('#546E7A')
      .setFontSize(9);

    VistaCache.panelCache_(
      hoja, 'B4:I4', 'L1I · INSTRUCCIONES', 5, 2, 'CACHE_L1I'
    );
    VistaCache.panelCache_(
      hoja, 'K4:R4', 'L1D · DATOS', 5, 11, 'CACHE_L1D'
    );

    Diseno.bloque(
      hoja, 'B10:R10', 'L2 · CACHÉ COMPARTIDA · 32 BYTES',
      COLORES.UNIDAD_MEMORIA
    );

    const etiquetasL2 = [
      ['Línea 0', '00–07'],
      ['Línea 1', '08–0F'],
      ['Línea 2', '10–17'],
      ['Línea 3', '18–1F']
    ];

    etiquetasL2.forEach((item, i) => {
      const fila = 12 + i * 2;
      hoja.getRange(fila, 2).setValue(item[0]).setFontWeight('bold');
      hoja.getRange(fila, 3).setValue(item[1]).setFontColor('#546E7A');

      const datos = hoja.getRange(fila, 5, 1, 8);
      datos.setValues([Array(8).fill('00')]);
      VistaCache.formatoBytes_(datos);

      hoja.getParent().setNamedRange('CACHE_L2_LINEA_' + i, datos);
    });

    Diseno.bloque(
      hoja, 'B21:R21', 'ESTADÍSTICAS · HIT / MISS', COLORES.UNIDAD_CONTROL
    );

    hoja.getRange('B23:E23')
      .setValues([['Nivel', 'Hits', 'Misses', 'Hit Rate']]);
    Diseno.encabezado(hoja.getRange('B23:E23'));

    const niveles = ['L1I', 'L1D', 'L2'];

    niveles.forEach((nivel, i) => {
      const fila = 24 + i;

      hoja.getRange(fila, 2).setValue(nivel);
      hoja.getRange(fila, 3, 1, 3).setValues([[0, 0, 0]]);

      hoja.getParent().setNamedRange(
        'CACHE_' + nivel + '_HITS', hoja.getRange(fila, 3)
      );
      hoja.getParent().setNamedRange(
        'CACHE_' + nivel + '_MISSES', hoja.getRange(fila, 4)
      );
    });

    hoja.getRange('E24:E26').setNumberFormat('0.0%');

    Diseno.bloque(
      hoja, 'B29:I29', 'KEYBOARD · FIFO 8 BYTES', COLORES.UNIDAD_ALU
    );

    const teclado = hoja.getRange('B31:I31');
    teclado.setValues([Array(8).fill('00')]);
    VistaCache.formatoBytes_(teclado);

    hoja.getRange('B33').setValue('Entrada:');
    hoja.getRange('C33:I33').merge()
      .setBackground(COLORES.ENTRADA)
      .setNumberFormat('@');

    hoja.getParent().setNamedRange('TECLADO_FIFO', teclado);
    hoja.getParent().setNamedRange('TECLADO_ENTRADA', hoja.getRange('C33'));

    Diseno.bloque(
      hoja, 'K29:R29', 'LCD · DISPLAY 8x1', COLORES.UNIDAD_CONTROL
    );

    const posiciones = Array.from({ length: 8 }, (_, i) => i);

    hoja.getRange('K30:R30')
      .setValues([posiciones])
      .setHorizontalAlignment('center');

    hoja.getRange('K31:R31').setBorder(
      true, true, true, true, true, true,
      ESTILO.MARCA.BORDE, SpreadsheetApp.BorderStyle.SOLID
    );

    hoja.getRange('B38:I38').merge()
      .setValue('Teclado circular - posiciones fisicas')
      .setBackground(ESTILO.MARCA.OSCURO)
      .setFontColor(ESTILO.MARCA.TEXTO_CLARO);

    hoja.getRange('B39:I39')
      .setValues([posiciones])
      .setHorizontalAlignment('center');

    VistaCache.formatoBytes_(hoja.getRange('B40:I40'));

    hoja.getRange('B41:I41')
      .setHorizontalAlignment('center')
      .setFontWeight('bold');

    hoja.getRange('B42:I42').merge()
      .setValue('C = cabeza (lectura)    T = cola (insercion)');

    hoja.getRange('C24:C26').setBackground(ESTILO.SEMANTICA.HIT);
    hoja.getRange('D24:D26').setBackground(ESTILO.SEMANTICA.MISS);

    const lcd = hoja.getRange('K31:R31');
    lcd.setValues([Array(8).fill(' ')]);
    lcd.setBackground('#263238')
      .setFontColor('#80FF80')
      .setFontFamily('Roboto Mono')
      .setFontWeight('bold')
      .setFontSize(14)
      .setHorizontalAlignment('center');

    hoja.getParent().setNamedRange('LCD_DISPLAY', lcd);

    hoja.getRange('B36')
      .setValue('Estado inicial · esperando ejecución del simulador')
      .setFontColor('#607D8B');
    hoja.getParent().setNamedRange('CACHE_IO_ESTADO', hoja.getRange('B36'));
  },

  actualizarContadores(c) {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CACHE_IO);
    if (!hoja) return;

    const filas = [c.L1I, c.L1D, c.L2].map(nivel => {
      const accesos = nivel.h + nivel.m;
      const tasa = accesos === 0 ? 0 : nivel.h / accesos;
      return [nivel.h, nivel.m, tasa];
    });

    // C = hits, D = misses, E = tasa numérica entre 0 y 1.
    // También reemplaza las fórmulas antiguas en las copias existentes.
    hoja.getRange('C24:E26').setValues(filas);
  },

  panelCache_(hoja, cabecera, titulo, fila, col, nombre) {
    Diseno.bloque(hoja, cabecera, titulo, COLORES.UNIDAD_CONTROL);

    const datos = hoja.getRange(fila + 1, col, 1, 8);
    datos.setValues([Array(8).fill('00')]);
    VistaCache.formatoBytes_(datos);

    hoja.getRange(fila, col, 1, 8)
      .setValues([['0', '1', '2', '3', '4', '5', '6', '7']])
      .setHorizontalAlignment('center')
      .setFontWeight('bold');

    hoja.getParent().setNamedRange(nombre, datos);
  },

  formatoBytes_(rango) {
    rango.setNumberFormat('@')
      .setFontFamily('Roboto Mono')
      .setFontWeight('bold')
      .setHorizontalAlignment('center')
      .setBackground(COLORES.REGISTRO)
      .setBorder(
        true, true, true, true, true, true,
        COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID
      );
  }
};

function verificarCacheConLog() {
  const libro = SpreadsheetApp.getActive();
  const log = libro.getSheetByName(HOJAS.LOG);
  const panel = libro.getSheetByName(HOJAS.CACHE_IO);
  const n = log.getLastRow() - FILA_INICIO_LOG + 1;
  const detalles = n > 0
    ? log.getRange(FILA_INICIO_LOG, 5, n, 1).getValues()
    : [];

  const niveles = ['L1I', 'L1D', 'L2'];
  const filas = panel.getRange('C24:D26').getValues();
  let coincide = true;
  let total = 0;

  const resumen = niveles.map((nivel, i) => {
    const hits = detalles.filter(([s]) => String(s).includes(nivel + ' HIT')).length;
    const misses = detalles.filter(([s]) => String(s).includes(nivel + ' MISS')).length;
    total += hits + misses;

    if (hits !== filas[i][0] || misses !== filas[i][1]) coincide = false;
    return [nivel, filas[i][0], hits, filas[i][1], misses];
  });

  const estado = total === 0 ? 'SIN ACCESOS' : coincide ? 'PASS' : 'REVISAR';

  panel.getRange('K38:O41').setValues([
    ['Nivel', 'Hits panel', 'Hits Log', 'Miss panel', 'Miss Log'],
    ...resumen
  ]);

  panel.getRange('K38:O38')
    .setBackground(ESTILO.MARCA.OSCURO)
    .setFontColor(ESTILO.MARCA.TEXTO_CLARO);

  panel.getRange('K42').setValue(estado);
  libro.setActiveSheet(panel);
  libro.toast(estado, 'Panel y Log', 5);
  return estado;
}

// ======================================================================
// ARCHIVO: src/VistaCacheActividad.gs
// ======================================================================
/**
 * Tarea 17: visualización del último acceso de caché de la CPU.
 *
 * Al comenzar cada ejecución se guardan los contadores iniciales.
 * Después de cada micro-operación se comparan con los actuales.
 * El mismo texto se usa en Cache_IO y en la fila del Log.
 */
const VistaCacheActividad = {
  HIT: ESTILO.SEMANTICA.HIT,
  MISS: ESTILO.SEMANTICA.MISS,
  NEUTRO: ESTILO.SEMANTICA.REPOSO,

  anteriores_: null,

  iniciar() {
    VistaCacheActividad.anteriores_ = Cache.contadores();
  },

  finalizar() {
    VistaCacheActividad.anteriores_ = null;
  },

  registrar(evento) {
    const bus = evento.bus;

    if (!bus || (bus.origen !== 'RAM' && bus.destino !== 'RAM')) {
      return '';
    }

    const estado = Cache.cargarEstado_();
    const actuales = estado.estadisticas;
    const anteriores = VistaCacheActividad.anteriores_;
    VistaCacheActividad.anteriores_ = actuales;

    if (!anteriores) return '';

    const escritura = bus.destino === 'RAM';
    const nivel = escritura || bus.acceso !== 'I' ? 'L1D' : 'L1I';

    const hitL1 = actuales[nivel].h > anteriores[nivel].h;
    const missL1 = actuales[nivel].m > anteriores[nivel].m;

    // Un acceso de E/S evita la caché y no cambia sus contadores.
    if (!hitL1 && !missL1) return '';

    const hitL2 = actuales.L2.h > anteriores.L2.h;
    const missL2 = actuales.L2.m > anteriores.L2.m;
    const lineaL1 = estado[nivel];

    // Tras un acceso normal, L1 contiene la línea usada.
    if (!lineaL1) return '';

    const offset = bus.direccion & 7;
    const dirFisica = lineaL1.base + offset;
    const indiceL2 = Math.floor(dirFisica / Cache.TAM_LINEA) % Cache.LINEAS_L2;
    const hex = valor => UtilMemoria.aHex(valor) + 'h';

    const partes = [
      (escritura ? 'Escritura' : 'Lectura') + ' física ' + hex(dirFisica),
      nivel + (hitL1 ? ' HIT' : ' MISS')
    ];

    if (missL1) {
      partes.push('Línea ' + nivel + ' cargada ' +
        hex(lineaL1.base) + '–' + hex(lineaL1.base + 7));
    }

    if (hitL2) partes.push('L2 HIT');

    if (missL2) {
      const baseBloque = dirFisica - (dirFisica % Cache.TAM_PAGINA);
      partes.push('L2 MISS');
      partes.push('RAM → L2 ' + hex(baseBloque) + '–' + hex(baseBloque + 31));
    }

    if (escritura) partes.push('write-through a RAM');

    const texto = partes.join(' | ');
    VistaCacheActividad.pintar_(estado, nivel, hitL1, hitL2, missL2, indiceL2, texto);
    return texto;
  },

  pintar_(estado, nivel, hitL1, hitL2, missL2, indiceL2, texto) {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CACHE_IO);
    if (!hoja) return;

    const vista = VistaCacheActividad;

    vista.pintarLinea_(
      hoja.getRange('B6:I6'),
      estado.L1I,
      nivel === 'L1I' ? (hitL1 ? vista.HIT : vista.MISS) : vista.NEUTRO
    );

    vista.pintarLinea_(
      hoja.getRange('K6:R6'),
      estado.L1D,
      nivel === 'L1D' ? (hitL1 ? vista.HIT : vista.MISS) : vista.NEUTRO
    );

    for (let i = 0; i < Cache.LINEAS_L2; i++) {
      let color = vista.NEUTRO;

      // Un miss en L2 carga las cuatro filas del bloque de 32 bytes.
      if (missL2) color = vista.MISS;
      else if (hitL2 && i === indiceL2) color = vista.HIT;

      vista.pintarLinea_(
        hoja.getRange(12 + i * 2, 5, 1, 8),
        estado.L2[i],
        color
      );
    }

    hoja.getRange('B36').setValue(texto);
  },

  pintarLinea_(rango, linea, color) {
    const valores = linea
      ? linea.bytes.map(UtilMemoria.aHex)
      : Array(8).fill('—');

    rango.setValues([valores]).setBackground(color);
  },

  limpiar() {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CACHE_IO);
    if (!hoja) return;

    // Reiniciar la CPU limpia el último resaltado. Las líneas que sigan
    // residentes en el motor conservan su contenido en el panel.
    const estado = Cache.cargarEstado_();
    const vista = VistaCacheActividad;

    vista.pintarLinea_(hoja.getRange('B6:I6'), estado.L1I, vista.NEUTRO);
    vista.pintarLinea_(hoja.getRange('K6:R6'), estado.L1D, vista.NEUTRO);

    for (let i = 0; i < Cache.LINEAS_L2; i++) {
      vista.pintarLinea_(
        hoja.getRange(12 + i * 2, 5, 1, 8),
        estado.L2[i],
        vista.NEUTRO
      );
    }

    hoja.getRange('B36').setValue('Esperando el siguiente acceso de la CPU');
  }
};
// Punto común de Paso, Ejecutar instrucción y Ejecutar hasta HLT.
// Se captura la base antes de que la CPU ejecute el primer acceso.
const ejecutarConLogOriginal_ = Simulacion.ejecutar_;

Simulacion.ejecutar_ = function (accion) {
  VistaCacheActividad.iniciar();
  try {
    return ejecutarConLogOriginal_(accion);
  } finally {
    VistaCacheActividad.finalizar();
  }
};

// ======================================================================
// ARCHIVO: src/VistaBuses.gs
// ======================================================================
/**
 * VistaBuses.gs
 * Panel de buses y buffers tri-estado (tarea 1-7), en la hoja "Buses".
 *
 * En cada micro-paso muestra:
 *   - Bus de datos INTERNO (registros y ALU) y EXTERNO (MDR, RAM, teclado, LCD):
 *     emisores con su buffer en verde (CONDUCE) o gris (HIGH-Z), la línea del bus
 *     y los receptores que cargan el dato (Ld_*) en ámbar.
 *   - Bus de DIRECCIONES (buffer del MAR) y bus de CONTROL (Read, Write, IO, Clock).
 *   - La MICRO-PALABRA: los 30 bits con los que valen 1 resaltados.
 *
 * Se alimenta del evento que emite la Unidad de Control en cada paso
 * (evento.palabra y evento.buses, tarea 1-6). Simulacion llama a
 * VistaBuses.actualizar(evento) después de cada acción y VistaBuses.limpiar()
 * al reiniciar. Si el libro no tiene la hoja Buses, no hace nada.
 */

const COLORES_BUSES = {
  CONDUCE: ESTILO.SEMANTICA.CONDUCE,   // verde -> buffer conduciendo / bus activo
  HIGH_Z: ESTILO.SEMANTICA.HIGH_Z,     // gris  -> buffer en alta impedancia / bus en reposo
  CARGA: ESTILO.SEMANTICA.ACTIVO,      // ámbar -> receptor que carga el dato (Ld_*)
  BIT_1: ESTILO.SEMANTICA.ACTIVO,      // ámbar -> bit de la micro-palabra en 1 (Ld_*, Mem_*, ALU_op...)
  BIT_EN: ESTILO.SEMANTICA.CONDUCE,    // verde -> bit En_* en 1: ese buffer tri-estado CONDUCE al bus
  BIT_0: ESTILO.SEMANTICA.REPOSO,      // gris claro -> bit en 0
  TEXTO_1: ESTILO.MARCA.TEXTO,
  TEXTO_0: ESTILO.MARCA.TEXTO_TENUE,
  PASO_ACTIVO: ESTILO.SEMANTICA.ACTIVO,
  NOMBRE: ESTILO.SEMANTICA.REPOSO
};

/** Posiciones del panel. Cada componente ocupa un grupo de 3 columnas desde la C. */
const DISENO_BUSES = {
  COL_ETIQUETA: 2,
  COL_INICIO: 3,
  ANCHO_GRUPO: 3,
  COLUMNAS: 30,           // C..AF: también son las 30 columnas de la micro-palabra
  FILA_PASO: 4,
  FILA_RESUMEN: 5,
  INTERNO: {
    titulo: 7, nombres: 8, estados: 9, bus: 10, receptores: 11,
    texto: 'BUS DE DATOS INTERNO · registros y ALU',
    emisores: ['PC', 'IR', 'MDR', 'AX', 'BX', 'CX', 'DX', 'ALU'],
    cargan: ['PC', 'IR', 'MAR', 'MDR', 'REN1', 'REN2', 'AX', 'BX', 'CX', 'DX']
  },
  EXTERNO: {
    titulo: 13, nombres: 14, estados: 15, bus: 16, receptores: 17,
    texto: 'BUS DE DATOS EXTERNO · MDR ↔ RAM / teclado / LCD',
    emisores: ['MDR', 'RAM', 'KBD'],
    cargan: ['MDR', 'RAM', 'LCD']
  },
  DIRECCIONES: {
    titulo: 19, nombres: 20, estados: 21, bus: 22,
    texto: 'BUS DE DIRECCIONES · MAR → MMU / memoria o E/S',
    emisores: ['MAR']
  },
  CONTROL: {
    titulo: 24, nombres: 25, valores: 26,
    texto: 'BUS DE CONTROL · Unidad de Control → memoria y E/S',
    lineas: ['Read', 'Write', 'IO', 'Clock']
  },
  PALABRA: {
    titulo: 28, senales: 29, bits: 30, binario: 31, activas: 32,
    texto: 'MICRO-PALABRA · 30 bits · verde = En_* en 1 (ese buffer conduce) · ámbar = otra señal en 1 · gris = 0'
  }
};

const VistaBuses = {

  // ── Construcción de la hoja ─────────────────────────────────────

  construir(hoja) {
    Diseno.reiniciar(hoja);
    const D = DISENO_BUSES;
    const ultimaCol = D.COL_INICIO + D.COLUMNAS - 1;
    if (hoja.getMaxColumns() < ultimaCol) hoja.insertColumnsAfter(hoja.getMaxColumns(), ultimaCol - hoja.getMaxColumns());

    Diseno.banda(hoja, 'B1:AF1', 'BUSES Y BUFFERS TRI-ESTADO');
    hoja.getRange('B2').setValue('Verde = el buffer CONDUCE · Gris = HIGH-Z (desconectado) · Ámbar = el componente carga el dato (Ld_*) o el bit vale 1')
      .setFontSize(9).setFontColor('#546E7A');

    hoja.setColumnWidth(1, 12);
    hoja.setColumnWidth(D.COL_ETIQUETA, 150);
    for (let c = 0; c < D.COLUMNAS; c++) hoja.setColumnWidth(D.COL_INICIO + c, 34);

    VistaBuses.etiqueta_(hoja, D.FILA_PASO, 'Micro-paso');
    VistaBuses.franja_(hoja, D.FILA_PASO).setFontWeight('bold');
    VistaBuses.etiqueta_(hoja, D.FILA_RESUMEN, 'Estado de los buses');
    VistaBuses.franja_(hoja, D.FILA_RESUMEN);

    [['INTERNO', 'Emisores (En_*)'], ['EXTERNO', 'Emisores (En_*)'], ['DIRECCIONES', 'Buffer de salida']].forEach(p => {
      const s = D[p[0]];
      VistaBuses.barra_(hoja, s.titulo, s.texto);
      VistaBuses.etiqueta_(hoja, s.nombres, p[1]);
      VistaBuses.grupos_(hoja, s.nombres, s.emisores, COLORES_BUSES.NOMBRE).setFontWeight('bold');
      VistaBuses.etiqueta_(hoja, s.estados, 'Buffer tri-estado');
      VistaBuses.grupos_(hoja, s.estados, s.emisores, COLORES_BUSES.HIGH_Z);
      VistaBuses.etiqueta_(hoja, s.bus, 'Línea del bus');
      VistaBuses.franja_(hoja, s.bus).setHorizontalAlignment('center').setFontWeight('bold');
      if (s.cargan) {
        VistaBuses.etiqueta_(hoja, s.receptores, 'Receptores (Ld_*)');
        VistaBuses.grupos_(hoja, s.receptores, s.cargan, COLORES_BUSES.NOMBRE);
      }
    });

    const C = D.CONTROL;
    VistaBuses.barra_(hoja, C.titulo, C.texto);
    VistaBuses.etiqueta_(hoja, C.nombres, 'Línea');
    VistaBuses.grupos_(hoja, C.nombres, C.lineas, COLORES_BUSES.NOMBRE).setFontWeight('bold');
    VistaBuses.etiqueta_(hoja, C.valores, 'Valor');
    VistaBuses.grupos_(hoja, C.valores, C.lineas, COLORES_BUSES.BIT_0);
    hoja.getRange(C.valores, D.COL_INICIO, 1, C.lineas.length * D.ANCHO_GRUPO).setNumberFormat('@');

    const P = D.PALABRA;
    VistaBuses.barra_(hoja, P.titulo, P.texto);
    VistaBuses.etiqueta_(hoja, P.senales, 'Señal');
    hoja.getRange(P.senales, D.COL_INICIO, 1, D.COLUMNAS).setValues([COLUMNAS_MICROPALABRA])
      .setTextRotation(90).setFontSize(8).setFontWeight('bold').setHorizontalAlignment('center')
      .setBackground(COLORES_BUSES.NOMBRE);
    hoja.setRowHeight(P.senales, 70);
    VistaBuses.etiqueta_(hoja, P.bits, 'Bit');
    hoja.getRange(P.bits, D.COL_INICIO, 1, D.COLUMNAS).setNumberFormat('@').setHorizontalAlignment('center')
      .setFontFamily('Roboto Mono').setFontWeight('bold');
    VistaBuses.etiqueta_(hoja, P.binario, 'Binario');
    VistaBuses.franja_(hoja, P.binario);
    VistaBuses.etiqueta_(hoja, P.activas, 'Señales activas');
    VistaBuses.franja_(hoja, P.activas);

    hoja.getRange(D.FILA_PASO, D.COL_ETIQUETA, P.activas - D.FILA_PASO + 1, D.COLUMNAS + 1)
      .setFontFamily('Roboto Mono').setFontSize(9).setVerticalAlignment('middle');
    hoja.setFrozenRows(2);
    hoja.setHiddenGridlines(true);
    VistaBuses.limpiar();
  },

  // ── Actualización por micro-paso ────────────────────────────────

  /**
   * Pinta el estado de los buses del evento de la Unidad de Control.
   * Un evento sin micro-palabra (CPU detenido) deja el panel en reposo.
   */
  actualizar(evento) {
    const hoja = VistaBuses.hoja_();
    if (!hoja) return;
    if (!evento || !evento.palabra || !evento.buses) {
      VistaBuses.limpiar();
      return;
    }
    const D = DISENO_BUSES;
    const buses = evento.buses;
    const palabra = evento.palabra;

    const encabezado = '[Paso ' + String(evento.paso).padStart(2, '0') + '] ' + evento.fase + ' · ' + evento.descripcion +
      (evento.instruccion ? '   (' + evento.instruccion + ')' : '');
    hoja.getRange(D.FILA_PASO, D.COL_INICIO).setValue(encabezado).setBackground(COLORES_BUSES.PASO_ACTIVO);
    hoja.getRange(D.FILA_RESUMEN, D.COL_INICIO).setValue(evento.descripcionBuses || Bus.describirBuses(buses));

    VistaBuses.pintarBusDatos_(hoja, D.INTERNO, buses.datosInterno);
    VistaBuses.pintarBusDatos_(hoja, D.EXTERNO, buses.datosExterno);

    const dir = buses.direcciones;
    const conduceMar = buses.buffers.MAR === CONDUCE;
    VistaBuses.pintarEstados_(hoja, D.DIRECCIONES, conduceMar ? 'MAR' : null);
    VistaBuses.pintarLinea_(hoja, D.DIRECCIONES.bus, dir.activo,
      dir.activo ? 'MAR (' + UtilMemoria.aHex(Registros.leer('MAR')) + 'h) → ' + dir.destino : 'HIGH-Z');

    VistaBuses.pintarControl_(hoja, buses.control);
    VistaBuses.pintarPalabra_(hoja, palabra);
  },

  /** Deja todo en reposo: buffers en HIGH-Z, buses grises y bits en 0. */
  limpiar() {
    const hoja = VistaBuses.hoja_();
    if (!hoja) return;
    const D = DISENO_BUSES;
    hoja.getRange(D.FILA_PASO, D.COL_INICIO).setValue('—').setBackground(COLORES_BUSES.BIT_0);
    hoja.getRange(D.FILA_RESUMEN, D.COL_INICIO).setValue('CPU en reposo: todos los buffers en HIGH-Z');
    const reposo = { activo: false, emisor: null, receptores: [] };
    VistaBuses.pintarBusDatos_(hoja, D.INTERNO, reposo);
    VistaBuses.pintarBusDatos_(hoja, D.EXTERNO, reposo);
    VistaBuses.pintarEstados_(hoja, D.DIRECCIONES, null);
    VistaBuses.pintarLinea_(hoja, D.DIRECCIONES.bus, false, 'HIGH-Z');
    VistaBuses.pintarControl_(hoja, { Read: 0, Write: 0, IO: 0, Clock: 0 });
    VistaBuses.pintarPalabra_(hoja, MicroPalabra.vacia());
  },

  /**
   * Celda (primera del grupo) de un componente en una fila del panel, para
   * leer su valor o su color: VistaBuses.celda('INTERNO', 'estados', 'PC').
   */
  celda(seccion, fila, nombre) {
    const s = DISENO_BUSES[seccion];
    const lista = fila === 'receptores' ? s.cargan : (s.emisores || s.lineas);
    const i = lista.indexOf(nombre);
    if (i < 0) throw new Error(nombre + ' no está en la fila ' + fila + ' de ' + seccion);
    return VistaBuses.hoja_().getRange(s[fila], DISENO_BUSES.COL_INICIO + i * DISENO_BUSES.ANCHO_GRUPO);
  },

  /** Color de fondo de cada uno de los 30 bits, en el orden de COLUMNAS_MICROPALABRA. */
  coloresBits(palabra) {
    const bits = MicroPalabra.aBits(palabra);
    return COLUMNAS_MICROPALABRA.map((senal, i) => {
      if (!bits[i]) return COLORES_BUSES.BIT_0;
      return senal.indexOf('En_') === 0 ? COLORES_BUSES.BIT_EN : COLORES_BUSES.BIT_1;
    });
  },

  /** Celda del nombre de una señal en la fila de señales de la micro-palabra. */
  celdaSenal(senal) {
    const i = COLUMNAS_MICROPALABRA.indexOf(senal);
    if (i < 0) throw new Error('Señal desconocida: ' + senal);
    return VistaBuses.hoja_().getRange(DISENO_BUSES.PALABRA.senales, DISENO_BUSES.COL_INICIO + i);
  },

  /** Celda del bit de una señal de la micro-palabra ('En_PC', 'ALU_op0', ...). */
  celdaBit(senal) {
    const i = COLUMNAS_MICROPALABRA.indexOf(senal);
    if (i < 0) throw new Error('Señal desconocida: ' + senal);
    return VistaBuses.hoja_().getRange(DISENO_BUSES.PALABRA.bits, DISENO_BUSES.COL_INICIO + i);
  },

  /** Celda (inicio de la franja) de la línea de un bus: 'INTERNO', 'EXTERNO' o 'DIRECCIONES'. */
  celdaLinea(seccion) {
    return VistaBuses.hoja_().getRange(DISENO_BUSES[seccion].bus, DISENO_BUSES.COL_INICIO);
  },

  // ── Internos ────────────────────────────────────────────────────

  hoja_() {
    return SpreadsheetApp.getActive().getSheetByName(HOJAS.BUSES);
  },

  pintarBusDatos_(hoja, s, bus) {
    VistaBuses.pintarEstados_(hoja, s, bus.emisor);
    VistaBuses.pintarLinea_(hoja, s.bus, bus.activo,
      bus.activo ? bus.emisor + ' → ' + bus.receptores.join(', ') : 'HIGH-Z');
    const fondos = s.cargan.map(n => bus.receptores.indexOf(n) >= 0 ? COLORES_BUSES.CARGA : COLORES_BUSES.NOMBRE);
    VistaBuses.pintarGrupos_(hoja, s.receptores, s.cargan.map(n => n), fondos);
  },

  /** Fila de estados: el emisor en verde con CONDUCE, el resto en gris con HIGH-Z. */
  pintarEstados_(hoja, s, emisor) {
    const textos = s.emisores.map(n => n === emisor ? CONDUCE : HIGH_Z);
    const fondos = s.emisores.map(n => n === emisor ? COLORES_BUSES.CONDUCE : COLORES_BUSES.HIGH_Z);
    VistaBuses.pintarGrupos_(hoja, s.estados, textos, fondos);
    // El nombre del emisor también se pinta, para que se vea de lejos.
    VistaBuses.pintarGrupos_(hoja, s.nombres, s.emisores.slice(),
      s.emisores.map(n => n === emisor ? COLORES_BUSES.CONDUCE : COLORES_BUSES.NOMBRE));
  },

  pintarLinea_(hoja, fila, activa, texto) {
    const D = DISENO_BUSES;
    hoja.getRange(fila, D.COL_INICIO, 1, D.COLUMNAS)
      .setBackground(activa ? COLORES_BUSES.CONDUCE : COLORES_BUSES.HIGH_Z);
    hoja.getRange(fila, D.COL_INICIO).setValue(texto);
  },

  pintarControl_(hoja, control) {
    const C = DISENO_BUSES.CONTROL;
    const valores = C.lineas.map(l => String(control[l] || 0));
    const fondos = C.lineas.map(l => control[l] ? COLORES_BUSES.BIT_1 : COLORES_BUSES.BIT_0);
    VistaBuses.pintarGrupos_(hoja, C.valores, valores, fondos);
  },

  /**
   * Bits de la micro-palabra del paso. Un bit En_* en 1 se pinta en verde
   * (ese buffer tri-estado conduce al bus); cualquier otra señal en 1, en
   * ámbar; los bits en 0 quedan en gris con el texto apagado. La fila de los
   * nombres de las señales se ilumina igual, para leerla de lejos.
   */
  pintarPalabra_(hoja, palabra) {
    const D = DISENO_BUSES, P = D.PALABRA;
    const bits = MicroPalabra.aBits(palabra);
    const colores = VistaBuses.coloresBits(palabra);
    hoja.getRange(P.bits, D.COL_INICIO, 1, D.COLUMNAS)
      .setValues([bits.map(String)])
      .setBackgrounds([colores])
      .setFontColors([bits.map(b => b ? COLORES_BUSES.TEXTO_1 : COLORES_BUSES.TEXTO_0)]);
    hoja.getRange(P.senales, D.COL_INICIO, 1, D.COLUMNAS)
      .setBackgrounds([colores.map(c => c === COLORES_BUSES.BIT_0 ? COLORES_BUSES.NOMBRE : c)])
      .setFontColors([bits.map(b => b ? COLORES_BUSES.TEXTO_1 : COLORES_BUSES.TEXTO_0)]);
    hoja.getRange(P.binario, D.COL_INICIO).setValue(MicroPalabra.aBinario(palabra));
    hoja.getRange(P.activas, D.COL_INICIO).setValue(MicroPalabra.describir(palabra));
  },

  /**
   * Escribe una fila de grupos (3 columnas por componente): el texto va en
   * la primera celda de cada grupo y el color en las 3. Una sola escritura
   * de valores y una de colores por fila.
   */
  pintarGrupos_(hoja, fila, textos, fondos) {
    const D = DISENO_BUSES;
    const ancho = textos.length * D.ANCHO_GRUPO;
    const valores = [], colores = [];
    textos.forEach((t, i) => {
      for (let k = 0; k < D.ANCHO_GRUPO; k++) {
        valores.push(k === 0 ? t : '');
        colores.push(fondos[i]);
      }
    });
    hoja.getRange(fila, D.COL_INICIO, 1, ancho).setValues([valores]).setBackgrounds([colores]);
  },

  /** Construye una fila de grupos combinados con los nombres dados. */
  grupos_(hoja, fila, nombres, fondo) {
    const D = DISENO_BUSES;
    nombres.forEach((n, i) => {
      hoja.getRange(fila, D.COL_INICIO + i * D.ANCHO_GRUPO, 1, D.ANCHO_GRUPO).merge()
        .setBorder(true, true, true, true, null, null, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
    });
    const rango = hoja.getRange(fila, D.COL_INICIO, 1, nombres.length * D.ANCHO_GRUPO);
    rango.setHorizontalAlignment('center').setBackground(fondo);
    VistaBuses.pintarGrupos_(hoja, fila, nombres, nombres.map(() => fondo));
    return rango;
  },

  etiqueta_(hoja, fila, texto) {
    hoja.getRange(fila, DISENO_BUSES.COL_ETIQUETA).setValue(texto).setFontWeight('bold').setFontSize(9);
  },

  franja_(hoja, fila) {
    const D = DISENO_BUSES;
    return hoja.getRange(fila, D.COL_INICIO, 1, D.COLUMNAS).merge()
      .setBorder(true, true, true, true, null, null, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
  },

  barra_(hoja, fila, texto) {
    const D = DISENO_BUSES;
    const barra = hoja.getRange(fila, D.COL_ETIQUETA, 1, D.COLUMNAS + 1).merge().setValue(texto);
    Diseno.encabezado(barra);
  }
};

// ======================================================================
// ARCHIVO: src/VistaTablero.gs
// ======================================================================
/**
 * VistaTablero.gs
 * Tablero del sistema en la hoja CPU (Examen Final, tarea AD-02, observaciones O-1 y O-2).
 *
 * Reúne en una sola vista, debajo de la CPU, lo que antes había que ir a
 * buscar en otras hojas:
 *
 *   MICRO-PALABRA   señales activas y los 30 bits del paso actual
 *   BUSES           quién conduce, quién carga y qué hace el bus de direcciones
 *   CACHÉ           hits, misses y hit rate de L1I, L1D y L2
 *   MEMORIA VIRTUAL Page Faults y desalojos
 *   E/S             texto del LCD 8x1 y ocupación de la cola del teclado
 *
 * Las hojas Buses, Cache_IO y TablaMarcos siguen teniendo el detalle completo;
 * el tablero es el resumen que se mira mientras se ejecuta.
 *
 * Simulacion llama a VistaTablero.actualizar(evento) después de cada acción y
 * VistaTablero.limpiar() al reiniciar. Si un módulo todavía no tiene datos
 * (por ejemplo, la caché sin accesos), el tablero muestra "—" y no detiene la
 * simulación.
 */

/** Rangos con nombre del tablero (celda de valor de cada campo). */
const NOMBRES_TABLERO = {
  MICRO: 'TABLERO_MICROPALABRA',
  BITS: 'TABLERO_BITS',
  BUSES: 'TABLERO_BUSES',
  CACHE: 'TABLERO_CACHE',
  FALLOS: 'TABLERO_PAGE_FAULTS',
  DESALOJOS: 'TABLERO_DESALOJOS',
  LCD: 'TABLERO_LCD',
  TECLADO: 'TABLERO_TECLADO'
};

/** Posición del tablero en la hoja CPU (debajo del panel de micro-operaciones, filas 26–37). */
const DISENO_TABLERO = {
  RANGO: 'B39:N51',
  FILA_NOTA: 40,
  FILA_CACHE: 41,          // encabezado de la tabla de caché; L1I, L1D y L2 en las 3 filas siguientes
  NIVELES_CACHE: ['L1I', 'L1D', 'L2'],
  SIN_PALABRA: '(ninguna)',
  NOTA: 'Se actualiza en cada paso. El detalle completo está en las hojas Buses, Cache_IO y TablaMarcos.',
  BITS_EN_CERO: '0000 0000 0000 0000 0000 0000 0000 00',
  BUS_EN_REPOSO: 'Bus de datos en HIGH-Z · todos los buffers desconectados'
};

const VistaTablero = {

  // ── Construcción ────────────────────────────────────────────────

  construir(hoja) {
    const D = DISENO_TABLERO;
    const N = NOMBRES_TABLERO;
    Diseno.bloque(hoja, D.RANGO, 'TABLERO DEL SISTEMA · todo lo que pasa en el paso actual', ESTILO.UNIDADES.TABLERO);
    hoja.getRange(D.FILA_NOTA, 2, 1, 13).merge()
      .setValue(D.NOTA)
      .setFontSize(ESTILO.TAMANOS.NOTA).setFontStyle('italic').setFontColor(ESTILO.MARCA.TEXTO_SUAVE);

    // Columna izquierda (B:G): micro-palabra y buses
    Diseno.campo(hoja, 42, 2, 'Micro-palabra · señales activas', N.MICRO, D.SIN_PALABRA, 6);
    Diseno.campo(hoja, 45, 2, 'Micro-palabra · 30 bits', N.BITS, D.BITS_EN_CERO, 6);
    Diseno.campo(hoja, 48, 2, 'Buses en este paso', N.BUSES, D.BUS_EN_REPOSO, 6);
    hoja.getRange(49, 2, 1, 6).setWrap(true).setFontSize(ESTILO.TAMANOS.PEQUENO);
    hoja.setRowHeight(49, 36);

    // Columna derecha (I:N): tabla de caché
    const encabezado = hoja.getRange(D.FILA_CACHE, 9, 1, 6);
    hoja.getRange(D.FILA_CACHE, 9, 1, 2).merge().setValue('Caché');
    hoja.getRange(D.FILA_CACHE, 11).setValue('Hits');
    hoja.getRange(D.FILA_CACHE, 12).setValue('Misses');
    hoja.getRange(D.FILA_CACHE, 13, 1, 2).merge().setValue('Hit rate');
    Diseno.encabezado(encabezado);
    encabezado.setFontSize(ESTILO.TAMANOS.PEQUENO);
    D.NIVELES_CACHE.forEach((nivel, i) => {
      const fila = D.FILA_CACHE + 1 + i;
      hoja.getRange(fila, 9, 1, 2).merge().setValue(nivel).setFontWeight('bold').setHorizontalAlignment('center');
      hoja.getRange(fila, 13, 1, 2).merge();
    });
    const valores = hoja.getRange(D.FILA_CACHE + 1, 11, 3, 4);
    valores.setFontFamily(ESTILO.FUENTE_MONO).setHorizontalAlignment('center').setBackground(ESTILO.SEMANTICA.REPOSO);
    hoja.getRange(D.FILA_CACHE, 9, 4, 6)
      .setBorder(true, true, true, true, true, true, ESTILO.MARCA.BORDE, SpreadsheetApp.BorderStyle.SOLID);
    hoja.getParent().setNamedRange(N.CACHE, valores);

    // Memoria virtual y E/S
    Diseno.campo(hoja, 46, 9, 'Page Faults', N.FALLOS, '0', 3);
    Diseno.campo(hoja, 46, 12, 'Desalojos', N.DESALOJOS, '0', 3);
    Diseno.campo(hoja, 49, 9, 'LCD 8x1', N.LCD, '', 3);
    Diseno.campo(hoja, 49, 12, 'Cola del teclado', N.TECLADO, '0 / 8', 3);
    hoja.getRange(50, 9, 1, 3).setBackground(ESTILO.MARCA.OSCURO).setFontColor(ESTILO.SEMANTICA.CONDUCE)
      .setFontSize(ESTILO.TAMANOS.VALOR);
    // Valores iniciales sin leer otros módulos: al construir, la RAM y la caché todavía no existen.
    valores.setValues(D.NIVELES_CACHE.map(() => ['0', '0', '—', '']));
  },

  // ── Actualización ───────────────────────────────────────────────

  /**
   * Pinta el tablero con el evento de la Unidad de Control (o con null para
   * dejar la micro-palabra en reposo) y los contadores actuales de caché,
   * memoria virtual y E/S.
   */
  actualizar(evento) {
    const ss = SpreadsheetApp.getActive();
    const N = NOMBRES_TABLERO;
    const D = DISENO_TABLERO;
    if (!ss.getRangeByName(N.MICRO)) return;           // libro sin tablero: no hace nada
    VistaTablero.nota_(D.NOTA, ESTILO.UNIDADES.TABLERO, false);

    const hayPalabra = Boolean(evento && evento.palabra);
    const activas = hayPalabra ? evento.micropalabra : D.SIN_PALABRA;
    VistaTablero.escribir_(N.MICRO, activas,
      hayPalabra && activas !== D.SIN_PALABRA ? ESTILO.SEMANTICA.ACTIVO : ESTILO.SEMANTICA.REPOSO);
    VistaTablero.escribir_(N.BITS, hayPalabra ? evento.micropalabraBits : D.BITS_EN_CERO);
    const conduce = hayPalabra && evento.buses && evento.buses.emisor;
    VistaTablero.escribir_(N.BUSES, hayPalabra ? (evento.descripcionBuses || D.BUS_EN_REPOSO) : D.BUS_EN_REPOSO,
      conduce ? ESTILO.SEMANTICA.CONDUCE : ESTILO.SEMANTICA.HIGH_Z);

    ss.getRangeByName(N.CACHE).setValues(VistaTablero.filasCache_());

    const fallos = VistaTablero.contadoresFallos_();
    VistaTablero.escribir_(N.FALLOS, fallos.fallos,
      evento && evento.falloPagina ? ESTILO.SEMANTICA.MISS : ESTILO.SEMANTICA.REPOSO);
    VistaTablero.escribir_(N.DESALOJOS, fallos.desalojos);

    VistaTablero.escribir_(N.LCD, VistaTablero.intentar_(() => Perifericos.lcd.texto(), ''));
    VistaTablero.escribir_(N.TECLADO, VistaTablero.intentar_(() => {
      const k = Perifericos.teclado.estado();
      return k.longitud + ' / ' + k.capacidad;
    }, '—'));
  },

  /** Muestra una alerta en rojo en la línea de nota del tablero (la borra el siguiente paso o REINICIAR). */
  mostrarAlerta(texto) {
    VistaTablero.nota_(texto, ESTILO.SEMANTICA.MISS, true);
  },

  /** Texto de la línea de nota del tablero (fila 40). */
  textoNota() {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CPU);
    return hoja ? hoja.getRange(DISENO_TABLERO.FILA_NOTA, 2).getDisplayValue() : '';
  },

  nota_(texto, fondo, negrita) {
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CPU);
    if (!hoja) return;
    hoja.getRange(DISENO_TABLERO.FILA_NOTA, 2, 1, 13).setValue(texto).setBackground(fondo)
      .setFontWeight(negrita ? 'bold' : 'normal').setFontStyle(negrita ? 'normal' : 'italic');
  },

  /** Micro-palabra y buses en reposo; los contadores se vuelven a leer. */
  limpiar() {
    VistaTablero.actualizar(null);
  },

  // ── Internos ────────────────────────────────────────────────────

  escribir_(nombre, valor, fondo) {
    const rango = SpreadsheetApp.getActive().getRangeByName(nombre);
    if (!rango) return;
    rango.setValue(valor === null || valor === undefined ? '—' : valor);
    if (fondo) rango.setBackground(fondo);
  },

  /** [[hits, misses, hit rate, ''], ...] para L1I, L1D y L2. */
  filasCache_() {
    const c = VistaTablero.intentar_(() => Cache.contadores(), null);
    return DISENO_TABLERO.NIVELES_CACHE.map(nivel => {
      if (!c || !c[nivel]) return ['—', '—', '—', ''];
      const h = c[nivel].h, m = c[nivel].m;
      return [h, m, VistaTablero.hitRate(h, m), ''];
    });
  },

  /** "75 %" o "—" si todavía no hubo accesos. */
  hitRate(hits, misses) {
    const total = hits + misses;
    return total > 0 ? Math.round(hits * 100 / total) + ' %' : '—';
  },

  contadoresFallos_() {
    return VistaTablero.intentar_(() => {
      const e = ManejadorFallos.cargarEstado_();
      return { fallos: e.fallos || 0, desalojos: e.desalojos || 0 };
    }, { fallos: '—', desalojos: '—' });
  },

  /** El tablero nunca detiene la simulación: si un módulo falla, muestra el valor por defecto. */
  intentar_(fn, porDefecto) {
    try { return fn(); } catch (e) { return porDefecto; }
  }
};

// ======================================================================
// ARCHIVO: src/AlertasCpu.gs
// ======================================================================
/**
 * AlertasCpu.gs
 * Alertas visibles cuando la CPU se detiene por un error del programa
 * (Examen Final, tarea AD-04; punto 2.7.3 del enunciado: "alertas visuales
 * claras ante [...] instrucciones desconocidas").
 *
 * Opcode inválido (error.codigo = 'OPCODE_INVALIDO', lo lanza la Unidad de
 * Control al decodificar):
 *   - el IR, el estado y el decodificador de la hoja CPU se pintan en rojo;
 *   - la celda de la RAM con el byte inválido se pinta en rojo (en memoria
 *     virtual se traduce la dirección con la MMU);
 *   - el secuenciador y el tablero muestran el mensaje, y aparece un aviso.
 *
 * Los colores vuelven a la normalidad con REINICIAR (Resaltado.limpiar y
 * VistaTablero.limpiar).
 */

const AlertasCpu = {

  /** Muestra la alerta del error en la hoja. Devuelve true si el error tenía alerta propia. */
  mostrar(error) {
    if (!error || error.codigo !== 'OPCODE_INVALIDO') return false;
    const hex = v => UtilMemoria.aHex(v) + 'h';
    const texto = '⚠ OPCODE INVÁLIDO ' + hex(error.valor) + ' en la dirección ' + hex(error.direccion);
    const rojo = ESTILO.SEMANTICA.MISS;

    AlertasCpu.intentar_(() => {
      Registros.escribirTexto('MICROPASO', texto);
      Registros.escribirTexto('DECODIFICADO', '¿' + hex(error.valor) + '?');
      ['IR', 'ESTADO', 'DECODIFICADO'].forEach(c => Registros.rango_(c).setBackground(rojo));
    });
    AlertasCpu.intentar_(() => {
      const fisica = AlertasCpu.direccionFisica_(error.direccion);
      if (fisica !== null) UtilMemoria.celdaDe(fisica).setBackground(rojo);
    });
    AlertasCpu.intentar_(() => VistaTablero.mostrarAlerta(texto + ' · la CPU se detuvo. Corrige el programa y usa REINICIAR.'));
    AlertasCpu.intentar_(() => SpreadsheetApp.getActive().toast(error.message, 'CPU detenida', 8));
    return true;
  },

  /** Dirección de la celda de RAM: la misma, o la traducida por la MMU si hay memoria virtual. */
  direccionFisica_(direccion) {
    if (!MMU.estaActiva()) return direccion;
    const t = MMU.traducir(direccion);
    return t.presente ? t.dirFisica : null;
  },

  /** Una alerta nunca debe tapar el error original: si algo falla al pintarla, se sigue. */
  intentar_(fn) {
    try { fn(); } catch (e) { /* la alerta es un extra: el error original igual llega al usuario */ }
  }
};

// ======================================================================
// ARCHIVO: src/Identidad.gs
// ======================================================================
/**
 * Identidad.gs
 * Identidad del equipo "Los Tigris" y leyenda de colores (tarea 1-8).
 *
 *   - Hoja "Inicio" (portada): logo, nombre del equipo, integrantes, cómo usar
 *     los controles y la leyenda de colores del simulador.
 *   - Hoja CPU: nombre del equipo en el encabezado y una leyenda compacta
 *     debajo de los controles (Identidad.agregarAHojaCpu).
 *
 * El logo va embebido en base64 (JPEG de 220 px) porque Apps Script no puede
 * leer archivos del repositorio; la versión grande para el README y la
 * presentación está en assets/logo-los-tigris.jpg.
 */

const EQUIPO = {
  NOMBRE: 'Los Tigris',
  INTEGRANTES: ['Adrian Rada', 'Diego Andrade', 'Daniel Roca'],
  MATERIA: 'Arquitectura de Computadoras (SIS-131) · UCB "San Pablo", Santa Cruz',
  DOCENTE: 'Ing. Paulo César Loayza Carrasco',
  PROYECTO: 'Simulador de CPU de 8 bits · Examen Final'
};

/**
 * Leyenda de colores usada en todas las hojas: [color, nombre, significado].
 * Los colores salen de la guía de estilo (ESTILO.SEMANTICA, Configuracion.gs),
 * la misma que usan la CPU, los buses, la caché y la memoria virtual.
 */
const LEYENDA_COLORES = [
  [ESTILO.SEMANTICA.ACTIVO, 'Ámbar', 'Destino de la transferencia · componente que carga (Ld_*) · bit en 1'],
  [ESTILO.SEMANTICA.ORIGEN, 'Celeste', 'Origen de la transferencia'],
  [ESTILO.SEMANTICA.CONDUCE, 'Verde', 'Buffer tri-estado que CONDUCE · bus activo'],
  [ESTILO.SEMANTICA.HIGH_Z, 'Gris', 'Buffer en HIGH-Z · bus o componente en reposo'],
  [ESTILO.SEMANTICA.HIT, 'Verde claro', 'Hit de caché'],
  [ESTILO.SEMANTICA.MISS, 'Rojo claro', 'Miss de caché · Page Fault'],
  [ESTILO.SEMANTICA.SEG_CODIGO, 'Azul claro', 'Segmento de código en RAM'],
  [ESTILO.SEMANTICA.SEG_DATOS, 'Verde menta', 'Segmento de datos en RAM'],
  [ESTILO.SEMANTICA.ENTRADA, 'Crema', 'Celda editable (entrada del usuario)']
];

/** Controles del simulador que se explican en la portada. */
const GUIA_CONTROLES = [
  ['▶| PASO', 'Ejecuta una micro-operación'],
  ['⏭ INSTRUCCIÓN', 'Termina la instrucción actual'],
  ['▶ EJECUTAR', 'Corre instrucción por instrucción hasta HLT (usa el retardo en ms)'],
  ['❚❚ PAUSA', 'Detiene EJECUTAR al terminar la instrucción en curso'],
  ['↺ REINICIAR', 'Registros, log, colores y buses desde cero (la RAM se conserva)']
];

const LOGO_BASE64 = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCADCANwDASIAAhEBAxEB/8QAHAAAAgIDAQEAAAAAAAAAAAAABQYDBAECBwAI/8QANhAAAQQCAQMCBAQFBAIDAAAAAQACAwQFESEGEjETQRQiUWEHFTKxIzNDUnFCc4HBJFNiY5H/xAAZAQADAQEBAAAAAAAAAAAAAAABAgMABAX/xAAiEQACAwACAwEBAQEBAAAAAAAAAQIDERIhBBMxIhQyUQX/2gAMAwEAAhEDEQA/AOtsqN7GjS2+DaDyFNHeqOOhK1RWr1Zn9ULnV6On0mzaTXeAsmoGeyrx5unED/E2VBY6kpDYc5N7geksSvgh/mOAWIZa07+2N4JSvlr1K4SY53A/RB2vnryepWe4kLe4HqOjOqM34WhqRn2Snj+r7DT6MtZziON6TfirrLzAS3scfZFXIzqZH8HH/as/CM+iK/Dk8gKndeIInFzg3SvG+OB9JWNSIfQKKWo3W28pFz/VLqt0t7yWg+yr1esiTw/YQdsRHUwznnTwvIjaePslyZstr9W9orJ1bHMwsLWnagr5Gu+Tue0AKbtj/wBCqgO7Bzyn5TwtHdLT64fwnaHM4tkWngA/VYZYgnk3XkBB9lCUkVjShCPTTmPDj3EhSx4qzGT6QcAfPC6zj6Ec8Ac9rSVdOLrhvEY2jGQXUhT6QxrmVZJJyXOJ1pMDqkf9iv1arIWkMaACpyz7Lrrkc04YB/hY/wCxZ+Fj/tRX0x7hZ9Nv0T80hVAFfBs+ix8Gz3ar92VlWs+Vzd9o8Lnt/rKzLYkhrRaaONo80HiMWZMFaq/+5c3vXbEsx9LuI+wRtrr194dKCWnyr0ONmjIfHX3/AMJLLcXQOIkPnmc7tlDgfuFDk6hMsRO9+mP3Ke79dkrdOrNEgHkBLGVgeyaJrvPp/wDZXHCbchnHoen0vTBc3aEW7rW72SSPZG8hO6OLTQfCXG1xLKS7fJXiK89iUCj+bxPlMfaQ5XarmFm5Gd20Tp4Ko94eWbcUS/Ko2DTW6CP9APUK04Z3/wAGPSvY/wBQkNc3QRh2ODTw0KSOsI/Plb+hh9JrBWjad9o2fsiVKb4eUOA4VF8gibs+AoPzas09pd8yC8hm9aGh2WeW6adJey0di8TuYhv+Vr6nqgOYeCo5GT+x4VV5LwCqAFnpmCy4+rJsqrN0THEzuhnATMIn78FYswyPjDeeEj8hmdIljpqWObudL8v2V2PFNbIB3uKYYYJN6c06RGCqwEEt2lfksCoQEbgIpYhvnas1MUyrICw60jj9NZprdKm/uLvBQ/pZWNKC+PkMbAAVaff7OPdBIZXM0OVOdvG0V5UkB0ov/mjt/pWfzN30QztO1kBUXnyic8qNYS/Mne4WPzI/RDHbXgiv/Qb+m/mL8t0zRuY9oLT52gseHpGw6TsAJVixN6MLnAbI9kmTZ+/NafHDE5rQdeFVeab0YOnqV60npsaNq7DZHp6CQI8lbEwM0Zcf8Jhq5Frox3NIKL8w3oRatN3I4/VJfUny32D/AOsfuU3utxu+qXc/6T7cbiP6Y/co0+SnIldTkehtkYCNEAqJtaIn9IVx7NrDI+V4DtPRaMRtbF+lSiTY5WHR7UT2loS+1mwmcQq8xVaeyIwdu0FRkycTfLwn5tjJF9wDxo+FXdiasjw9zOfsoIsnE/3RCvYY/wDS4Fb2GwlhrMY0NbwArTYwF6NzXDhZ7htB2s2GexvsFgsB8hZ7gvdwQ9rMeDG/QKZjBrwotqRruPKKnoDV8YK1ETR5IWs8gYNlwCE3soyF2u4FU0dIKPjb5BCw06CWZM/2n5St6/UDSdSJXIzQxkhbgAhD69yOcDR0rsZ48pNbF4m5aD5C1LB7Lcva3yQFRvZGCo3uc4E/QFMkZlkwg+eQtBThHIiZv66QcdTQb+gRCnloLOu0hNzaEwmNOInmNv8A+LHwMIHDVdDmuGx4XuEPcBIGvrMb4YhOYrgzxEsH8sfuUzkD6Kjlo2mWE6H8sfuVfxrP2TvX5LXcsgqBh58qUleeX1GznABDb1oMaeVYnf2tO0n5W/6lkxsd4RigckZvXHPe4A8IdI5xUg5GyvMhdIeFbSsVpTbI9h4JRLG3ZI38lSDGv1tebRc08BI2UVbD1TIgkAlFo5A8bCUI2ubIBoggphqvIhCTRZV4ggVqX691XEp91o+QkpiLZa9Q/VRW7YhhLtqB0haEvZa+Xyek0pooGklzJSzb04oVM+ST9Tjtbg6byot7crfDorWlOTuaeVgE/VEPhjKdaWTQcPCnJjygb46++Mhrjwj9fJHt1tAYqgb+rypWNIfoHhLpvWXchk5dlrSl+5Ymfsl5RS0z5d6Qh7XSSFoCtDsnKGA/vdvkohj7T4R8rvdY/L3OXm1XxlCeC8BpxeYeS1rzwmKvOHsJ2kGqC14Tfj/5YO/Kg0BxCJmIVPKzH1If9v8A7Kmch+W2ZYdH+mP3Kv4q/ZzX/wCQZUzzZPsjEGSjeB8wSDCx0Y3sKds72+CQqeg5Fa0O9y5H8O/kb0uUZbJ+llT2nju5R21ekbXeXO40kWVs127/AA2F3c5OqcRWEnJnR6B+Irse3kEI7j6oA2Qh/TVB8NSJko5ATE4NgaN8BQsxdHr0x/JLDAx3Glv8PG08hVHZGCo0yTu7WD3VhlmK7UbYruDmHwQpcdL6Vp6TO/uZpSxgdulaleyCp6jxv7Ks4h0YkYNAoceyFzxGS0fVeDW/VVDIQVn1SE6iebKb03uabC4/Zczy2RNfKHuPykroF6UiF3+FyzqJrX3CXH3VYwDGWjhUeLEDXt5BCt163dIOEG6Pe59csPLR4TdUiAdvSSbw9GmPRNFWY0DgbU4pscN6XgiFYj0m7Ckuy2FFlCMtcONofPTEcnCMzuMco14K3fA2Rm3aA+pW4jACdgMWtKnTqAyEkItYrua7QILfqF6KERN2U6eEmtZ6ClGfIW8mNiPkKSKZjHDucGj6lW/Ujnic6J7XAe4K2NmzALNj2xHbRsIjjv5WvorbGN+HLpPCjrNZ290fLSgxJrolVDL7EsOv/WP3Kvqnlj/Fh1r+WP3Kr4v+zzb/APJz69bbVj73nX0Qex1C2IbLQqnVdl3xAiDgWt+iTrthx2F6qhrOKKHCXPR3KsjG8OTH0bBC2qHvALzzyuRUJXtn8nkrrvQ8Zkib6ngBayvEdVSQ/UXbAJWcy4iAFvssRaaAArRjbYruaf1aXi2p8j2an+SvSFHIY58Fxo5HlC4Yzh5xDVeXVCeGn2RCjCyIOY7yqt6MPlAHsmgZjBFJHIxvggjwVi52+gdADX0VHFBsh7Gv+cDxtXrcbhVkJHAHlPwbIWvoD94JWdjXkJDz/UzqsrmQnZBS43rq2yTThsbV40tnmS+nSs3ZEFdzifZIdehJmr+wSGb8qvf6mOSrdreHHymfo4MZXaR+oqnrxFKvowYnFRUYWsZyfdGxGGwkjyoIYidFWnDcfauG76evTmAuCw6aZ0bTzvSH9RTZ7GTRvrQmStwTr6LzmyVsiXN9ymZuTkkq+m9ocCNchCpGl9KVDJRZGCItOpAPmafYopYh+JqGEOLd+4So9gr5ESQjtBPICZq1jvDVRxNpoKfw8LWBxcB7lU8gS2s4jyEXlO2Ia9gka9rvdRaemRTxsVfKVnw2HlhI13A+FUp1ZOnHuhZKbFaR2y4nwpsfCIpnN2QVjI9ziGA7VoroRsPxvZPA3R21wWxa2NumDQCG4zvLQ0HYHsr8nd28grSrJSl0QumPfoKplT/Eh/2x+5Uob8+1Xyrj6sPH9MfuVTxIfs8zyJdHBsnd9axI8nyUGncHFaPmLzytSeF7kIpIhFdGGu7HghdP6Lyjfhmu8a4K5TPJ2EJg6cyHZGWg+6S1aisHjO+UZxNE1w90Srv7f+Uq4C419KE7HhMUMgc3YK8S+t6etTYsB+RtCvYPttT49ouOBadoX1WCKpmaNlvPCWumOqHQZERdrtE65U4JlXJDv1B0dk7LfjMHcdBOBst35Q/pmPqC3QuuysvZFXBaf/kuhYua1apcARhzeHJS68sSdM9MWIhMHyWTvg8hehWk0cFs3pwbNzOfesHex3lAZT8xRGzJ3FxJ2SdlDJf1FdkYHHN9l3FvAkA+q6l0m4gM344XHK8/pWG8+66Z07kA2GM7+iS2HRSqXZ1uM/KD9luHcobjLQswNJPOleYeV416w9WqRWyMG3iQey2jkaYPbantuAgcT7BLTb4ExYTobSVMeTLsre+Xu+iKYyxXe7sMjWyD2JUVGs2bTmne0M6p6DvZAfFYa0+Kcc9oPldcY6Tk8Q2emXN4c3X+UPlHY4pM6NxvUc2bdSyE7miH9R9inW6BHO6MO328bWnWkTVgGyVkVngg6KzQ/wDM05p2VQ6oYDWc/u0QEs9M9TtqZFsHLg465SxRnMds3hc5EwXMHICWjbmFZ6PuZnLQzPyUQiZEe0/cp6xE01vHuDIwwuHBQ6aF2IpOrvc1zpHd2wrP4c9kwbKA0nSF5WT+LFzr+GP3KuySbKFZcbmi/wBsfuU/ir9nn3vo+eHAewWHRyNaC5rtH7Jm6IxMeSuj1uWt9l0S/wBN1JqhjEQDtaBXoqZvhwS9ta0rToHDR42ivU+MfjslLA4HW+ELbUIYHnhUX6RtOjdM9QhtXtLztq6J01lxajJLvZfPtWZ8RIj2nXpPNmu4NlOgeFx3UpnXTNnaHBllna4dzT7IZJ03TfN6kTQx+9hD8dmGjQc7/lX/AM4jL9NeCf8AK4HXh2KWh5luerWbEZ3ANGuCuUfiVnX2p/hzI5wb9SmvNZf0qz5N+AuM5i6bl2SQnyeF00RZz24VXzElQyO2FntP0WkvAXoQRwy7KE7/AOKnDD3Q2rGO7lJU53IrdS05j2DfAKeyGxGg8O/9O29VoNnym2CQOG1x3pzNtkiY0u0WeU+4DMstEta7ejpeL5FJ6NcxnmAfGWnwVzrqKwynccC7tT6ZgeN8oDnMBDlB3u/WFyQhxZZy0g6P6kjOonOJdvhdWxlx0sAMTD3EcLitPpyTH2Wywg8FdIx+atQ1WBoAIC6ISSYGm0Tirk8XcvZKz2GF7Tr7JPx+dbcMznO+fuKtdedVWYsLKyR+g7jQ91xvE5w1rLi5xAcfC6nBSIb/ANOwTenbaRJy08IDP0tCbInrHteDsKhi89FJHp0gBRWrmWyEhjwVN14FMbaORuV6jIzMQWjXCHZDMSSv3I8uIQ4XHkHZ2qM7i7ZWwhZJBD82O/Kq5TLEyxf7Y/coeQqeRI9SPZ/0f9lVoj+jhu+C9+GMrhkZTr5AuoyWgVyrpuR2Ijc5zdOcmaDqSB41IQqOffQRa/FBgdfryNb+s6Vy7gIK+DjkcB3mMO2s9aWK+Rx8b4S0yRO2qsvUhuYhtcwOdI1nbsK8J9AYNw+MhuMcGAdwWl/DWapJY08KPpq7LQvFz43FpPhOVvP1XtAfDyfslnLS0JYJUGTuQODHvcB90x9MSTXbR+YkLN/DHJxCStEWbTD0rhBjK+3u+c+VBrSysJc5X7cPMXc6auYYTGPymR9No+XfK631KB+TWNH/AEJF/Dh7XZBzR5BVIrF0SlPRitdGVpKLWxcSgLmWexs+OsPjladA8FfQDeUs9c4WC7jJJSA17R5CrCRI4HMHF3AWY2vY7bgQi+OoG1lmVmjZ2j2c6dlqRhwZsaXSnqMnjFupcfCfkcQm/pLMOr2R83BPKXIsLYkj72t4WII5qcu3AjS5boJo662d0p5Fkrmkv8ox64DRzwuQYnPMDAyR2iPdHIupCGNj7tj67XmTqZ0xsR0AW2HYJCjdcawH5kqstvnDSw+VtM6RrCS4pYVPTTuz4V+omPy7nMaSWNSPkenLMe3sBOkyfmc1N7+wbb91UZmrWQselHHx4XfDo5ZWCa2Was/teXAhOvR8cssXrO32k8Kd/S4tuEljQP2RanCylAIIhw1O0mDn0E+8BulvBEXO27wq1eF80gARmGDtGnKbiiK1lOekHDcY5S1me6O0xrmnYYP3Ke42DjSH5qlE6zG5zRsxj9ynoX6Etj+Qfa6fgnYWgeUGf0axjie86Ka2WAO0lWmzMkHsoYZM5tb6Zng7gxxcw+ypY2rLQmc1zO4H6hdVkEevmAKHWKcEp4YAmTaMxJtTQ1WCaSFoP+FJjqYykosdoEY50iObwr7R7WD5ArFOJ9KoImR+2k+6b4G6bmMrhjQNAaQPI5d1Zz4zsAeFrhrU4syxzscG+21Lepx3XAvbrSAWwBmc66bGyRgnZaqf4Xxhth8rvqiF/DMcHMYPI0qmPrS4kERb/wCFRSxE9OmsmZ/cq2ac2fHSxt5cQkyPNzAcbJW35/O4HTCUFIZC10fDHU6tkNsgaJ1tOHV9qIUQQWlI+YZJNaNhgLH/AFCmr421kq2jO4kDwVaM+gNdhbpvJV7INdwHdvSLXOmY7DC4a5+iU6GCt0ZfkB73c7RaxksjUa2N7ztLMvCWA3JdNvrBzmHgKhjIpZbTYdHQPKeMTRtZCHvsu00opjsDWpzGTQLioMLmYpwtirNaBzpVMpYMNZziOAmAugLu0a2gXULYzWcw/VDAOWinQbZyc7gQRGT5R2SpDiq7ZW9vcPPK3w+Ku2oOyhGWj+5FqvQk0ju7JWTo/wCnadE2yozIS2KjPh2lz3cI1jMXuES2ge8+yL1sdjcRXA74w1o8koDmes8ZVa9sb+94HGlSMdCmHo4I427aAAEPu5SvWHzytH/K5Fnuv8lZc+KufSZvW0Dp2cjkp2tMkjyT9VV09DRZ3zGX47h3E4EKxmGn14uP6Y/cpV6SrSY+uz1ncpnymSpGSHczNiMb5+5S1wyQtz/IDcHf3FbQzPjfyeFtoO4C1dH9VzuIhadb35K1FrlD3u7Sq8llrHacVuJg8ZmuYfG1T+IDHaPKHMuMJ0H8rDpSSiomDcMrZB3Mi2fsF4ujedEco1+GEbJspZEjQ4CFx5/wgUNOzkMnYjptOhIdu18rf8qir0VyIJ68bSTyoIK0MrnggHY1yjVnp3IRQSPbYhsdnlkTu4oLjsZfvTuZWa5oafmcfDf8o+tg1FNmFbWnL/1MKnbVrj+mEZlwOUhhdILEEzW+Q14Qh1gN3367h5S+tozkiObF152n5QEMFA1JNQ7JPsF1PpHpqDI4WzanmjJ7fl0f0/5SvDTkqdTwQVnRWZd8a5BTxgzcxLytizBWL2B3qD2Plb9O1n5cerbbpzfqmPN1bNjqKeKSsDZ3zGwI5iumZXY98omghm0T6RcAU0othUyhE6OuwRtGgPopPVDmn7rTIY+/jREbkPYJTph+qLV+nr7ZY22THCHt7mucfIU/UzOYjRMuuy5YA7tLuFS6jfcrXCws7g5dGx9G3BnZYqUcc9hreSeRpUqmGmyeVkD4g54d859moepm5melr74cTEDH2v1zwr81x8m3PcURd0zIyJ3oWa7y0b7Q4Jfl7g5zSP0nSVxaMnoo5jE3L1iRzrEgjceAChY6Sa3lwLj77T92hbsZzwAtGWMfTl+Q6dgDddgDlRx9KfHzd8IBC6pfxHrgvY0FxQCXCStcSQAulW6bQXLmbPwb29pDyOCFzfJXckbbtyyfZdZ/KnjyAVQvYNplYTC3lu/H3KMJaxZvoOw2Gh3lTOsN+qVm2HMdyVYZb2OSpcQcgtK8OcUNvROk/SeVE+6N6DuVltppOi4bQ4m5FOOrO2Zru7gIvG49o35Vd0zRySoX2AD5Rw3I6X+FMgGUubP9B37Kx0FZikxHUdZsjBake4Rs38zj9lzCjmrmNme+lKWOeNE/ZQVcnYo3fjK73Nsb7u7furQeInLs6h+HlG7i86J78T4IWsIkdL42tauWsVMrlPhK4sULEh9RrfJ/wkK91rmshGYbVkmJ3kD3WKWctVXbrSFqbkT7OiU8XjsnWten8Tj3Nbvb3aB+y55PGfUkYHcNcRv6qW/1Fkb8PozygM3v5eEPEx9ylk0zHSfw2cDhMxU9X+PKzUbO7k/4QPpOpYodcUY7cb2P7/8AV7pao5SXH2BPWeWzN/SdreXP5Gxk2Xp5u6y3w76IKQToeNtRQfitefPI1jfmHc/wEs5ahlZc5YlY2X03Sktk38utoJDZF/NwvvSuHrO+eQHx9ynaxjXvb6LOpYW1xrTe72VE9ME/xOL4MT06JX9zwW7O9qD8UbkjfyxschAEDToH7Jc/EDqCC9BQoVT3/BaBkHIcfqlq/l7V8tNmUv7B2t37BM2go6J+FFsy5yUyOLn+k7ZJ+yqdP5jI0M7k214fia75HCRo86SJjs1axj3SUpCyVw0T9lihnblKzLPWlIlkOyp6Y6xSo0cs6VrWWcfL2lxe46CVDOIJJYi/vDHFod9Uv2ercxcgMM8wDD/aNFV2XCGgOJ391OfYYvBidZHdwrlawxzdHylxlppaDtebkRG/yuVxZXkNTbAj8HhV7kglI0UHF4PG9rR1wf3LJM2oIhoBVfJSdkkQH/rH7lQNs8b2quSsgyRc/wCj/sq1X+hLH0LU3sq7ydeSvLyoIVg49/kqWMnuHJXl5YJance1vJXtns8ry8gY1aeApJP0heXkwGQO8KaE8ry8sAnBOlhxP1Xl5AxECe/ypXngry8gY1BPpP5PhBTLJ6h/iP8AP1Xl5VgYNMJNVp3zpYYT2ry8jIxHKo6/8xeXlMJfb4C0lJ35Xl5BgNoSdeSsPJ7/ACvLymxi2wn0/JUbnHuHJXl5AJaaT2eSql4nvj5P6P8Asry8qV/RJfD/2Q==';

const Identidad = {

  /** Construye la portada (hoja Inicio). */
  construirPortada(hoja) {
    Diseno.reiniciar(hoja);
    hoja.setHiddenGridlines(true);
    hoja.setColumnWidth(1, 16);
    hoja.setColumnWidths(2, 3, 80);      // B:D -> logo
    hoja.setColumnWidth(5, 24);
    hoja.setColumnWidths(6, 1, 230);     // F   -> color / control
    hoja.setColumnWidths(7, 1, 460);     // G   -> descripción

    Identidad.insertarLogo_(hoja, 2, 2, 220);

    hoja.getRange('F2').setValue(EQUIPO.NOMBRE.toUpperCase())
      .setFontSize(28).setFontWeight('bold').setFontColor(COLORES.TITULO);
    hoja.getRange('F3').setValue(EQUIPO.PROYECTO).setFontSize(13).setFontWeight('bold');
    hoja.getRange('F4').setValue(EQUIPO.MATERIA + ' · Docente: ' + EQUIPO.DOCENTE)
      .setFontSize(10).setFontColor(ESTILO.MARCA.TEXTO_SUAVE);
    hoja.getRange('F6').setValue('Integrantes').setFontWeight('bold');
    hoja.getRange(7, 6, EQUIPO.INTEGRANTES.length, 1)
      .setValues(EQUIPO.INTEGRANTES.map(n => ['• ' + n]));

    // Controles
    const filaControles = 12;
    const encabezadoControles = hoja.getRange(filaControles, 6, 1, 2);
    encabezadoControles.setValues([['Control (hoja CPU, columna P)', 'Qué hace']]);
    Diseno.encabezado(encabezadoControles);
    hoja.getRange(filaControles + 1, 6, GUIA_CONTROLES.length, 2).setValues(GUIA_CONTROLES)
      .setBorder(true, true, true, true, true, true, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
    hoja.getRange(filaControles + 1, 6, GUIA_CONTROLES.length, 1).setFontWeight('bold');
    hoja.getRange(filaControles + GUIA_CONTROLES.length + 1, 6)
      .setValue('Lo más cómodo: el Centro de Control, que se abre solo al abrir la hoja (o desde Simulador CPU → ▶ Abrir Centro de Control).')
      .setFontSize(ESTILO.TAMANOS.PEQUENO).setFontColor(ESTILO.MARCA.TEXTO_SUAVE);

    // Leyenda
    const filaLeyenda = filaControles + GUIA_CONTROLES.length + 3;
    Identidad.escribirLeyenda_(hoja, filaLeyenda, 6, 'Leyenda de colores', 'Significado');

    hoja.getRange('B2:G40').setVerticalAlignment('middle');
    return hoja;
  },

  /**
   * Agrega a la hoja CPU el nombre del equipo (encima de los controles) y
   * una leyenda compacta debajo de ellos (columnas P:R).
   */
  agregarAHojaCpu(hoja) {
    hoja.getRange('P1:R1').merge().setValue('🐯 ' + EQUIPO.NOMBRE.toUpperCase())
      .setFontSize(ESTILO.TAMANOS.TITULO).setFontWeight('bold').setHorizontalAlignment('center')
      .setVerticalAlignment('middle').setBackground(ESTILO.MARCA.ACENTO).setFontColor(ESTILO.MARCA.TEXTO_CLARO);
    hoja.getRange('P2:R2').merge().setValue(EQUIPO.INTEGRANTES.join(' · '))
      .setFontSize(ESTILO.TAMANOS.NOTA).setHorizontalAlignment('center').setFontColor(ESTILO.MARCA.TEXTO_SUAVE);

    const fila = FILA_PRIMER_CONTROL + CONTROLES.length + 7;     // debajo del bloque CONTROLES
    const n = LEYENDA_COLORES.length;
    Diseno.bloque(hoja, 'P' + fila + ':R' + (fila + n), 'LEYENDA DE COLORES', COLORES.REGISTRO);
    LEYENDA_COLORES.forEach((l, i) => {
      hoja.getRange(fila + 1 + i, COL_CONTROLES).setBackground(l[0])
        .setBorder(true, true, true, true, null, null, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
      hoja.getRange(fila + 1 + i, COL_CONTROLES + 1, 1, 2).merge().setValue(l[2])
        .setFontSize(8).setWrap(true).setBackground('#FFFFFF');
    });
    return fila;
  },

  // ── Internos ────────────────────────────────────────────────────

  escribirLeyenda_(hoja, fila, col, titulo, subtitulo) {
    const encabezado = hoja.getRange(fila, col, 1, 2);
    encabezado.setValues([[titulo, subtitulo]]);
    Diseno.encabezado(encabezado);
    const cuerpo = hoja.getRange(fila + 1, col, LEYENDA_COLORES.length, 2);
    cuerpo.setValues(LEYENDA_COLORES.map(l => [l[1], l[2]]))
      .setBorder(true, true, true, true, true, true, COLORES.BORDE, SpreadsheetApp.BorderStyle.SOLID);
    hoja.getRange(fila + 1, col, LEYENDA_COLORES.length, 1)
      .setBackgrounds(LEYENDA_COLORES.map(l => [l[0]])).setFontWeight('bold');
  },

  /** Inserta el logo flotante sobre la celda (fila, col) con el ancho dado en px. */
  insertarLogo_(hoja, fila, col, ancho) {
    try {
      const blob = Utilities.newBlob(Utilities.base64Decode(LOGO_BASE64), 'image/jpeg', 'logo-los-tigris.jpg');
      const imagen = hoja.insertImage(blob, col, fila);
      if (imagen && imagen.setWidth) {
        const alto = Math.round(ancho * 1177 / 1337);
        imagen.setWidth(ancho).setHeight(alto);
      }
    } catch (e) {
      // Sin logo la portada sigue funcionando: se deja el nombre en texto.
      hoja.getRange(fila, col).setValue('🐯 ' + EQUIPO.NOMBRE);
    }
  }
};

// ======================================================================
// ARCHIVO: src/ProgramasCatalogo.gs
// ======================================================================
/**
 * Catalogo de los tres programas del parcial.
 * Cargar reemplaza el programa activo y reinicia sus dispositivos.
 */
const ProgramasCatalogo = {
  HOJA: 'Programas',
  CLAVE: 'CATALOGO_PROGRAMA_ACTIVO',

  lista() {
    const datos = [];
    for (let i = 0; i < 7; i++) {
      datos.push(
        'p' + i + ' DB ' +
        [i + 1].concat(Array(31).fill(0)).join(', ')
      );
    }

    return [
      {
        nombre: 'Bucle aritmetico AX-DX',
        descripcion:
          'Suma 4 tres veces. AX acumula, BX contiene 4, ' +
          'CX cuenta y DX conserva el resultado.',
        esperado: 'HLT. AX=12, BX=4, CX=0, DX=12.',
        fuente: [
          '.code',
          'MOV AX, 0',
          'MOV BX, 4',
          'MOV CX, 3 ; Contador de las tres sumas',
          'bucle: ADD AX, BX',
          'DEC CX',
          'JNZ bucle ; Repetir mientras CX sea distinto de cero',
          'MOV DX, AX',
          'HLT'
        ]
      },
      {
        nombre: 'Eco teclado-LCD',
        descripcion:
          'Carga el programa, ingresa una letra en Cache_IO!C33 ' +
          'y ejecuta. IN consume un byte; OUT lo muestra ' +
          'en la primera posicion del LCD.',
        esperado:
          'HLT. AX contiene el codigo ASCII y K31 muestra la letra ingresada.',
        fuente: [
          '.code',
          'IN AX, [KBD] ; Leer un byte de la cola del teclado',
          'OUT [LCD], AX ; Mostrar el caracter en el LCD',
          'HLT'
        ]
      },
      {
        nombre: 'Accesos dispersos',
        descripcion:
          'Usa siete paginas de datos y una de codigo. ' +
          'El cargador precarga siete paginas; p6 queda ausente ' +
          'y provoca fallos de pagina durante la ejecucion.',
        esperado:
          'HLT. AX=28, al menos 2 fallos de pagina y misses L1D/L2>0.',
        fuente: ['.data'].concat(datos, [
          '.code',
          'MOV AX, 0',
          'LOAD BX, [p6] ; Primer acceso a la pagina ausente',
          'ADD AX, BX',
          'LOAD BX, [p0] ; Volver a otra pagina y continuar la suma',
          'ADD AX, BX',
          'LOAD BX, [p4]',
          'ADD AX, BX',
          'LOAD BX, [p1]',
          'ADD AX, BX',
          'LOAD BX, [p5]',
          'ADD AX, BX',
          'LOAD BX, [p2]',
          'ADD AX, BX',
          'LOAD BX, [p3]',
          'ADD AX, BX',
          'HLT'
        ])
      }
    ];
  },

  hoja_() {
    const hoja = SpreadsheetApp.getActive()
      .getSheetByName(ProgramasCatalogo.HOJA);

    if (!hoja) {
      throw new Error('Ejecuta instalarCatalogo primero.');
    }
    return hoja;
  },

  construir() {
    const ss = SpreadsheetApp.getActive();
    const hoja = ss.getSheetByName(ProgramasCatalogo.HOJA) ||
      ss.insertSheet(ProgramasCatalogo.HOJA);

    const lista = ProgramasCatalogo.lista();

    hoja.getRange('A1:D1')
      .setValues([['Catalogo de programas', '', '', '']])
      .setFontSize(16)
      .setFontWeight('bold');

    hoja.getRange('A3').setValue('Seleccion');

    const selector = hoja.getRange('B3');
    const nombres = lista.map(p => p.nombre);

    if (!nombres.includes(selector.getValue())) {
      selector.setValue(nombres[0]);
    }

    selector.setDataValidation(
      SpreadsheetApp.newDataValidation()
        .requireValueInList(nombres, true)
        .setAllowInvalid(false)
        .build()
    );

    hoja.getRange('A5:D8').setValues([
      ['Programa', 'Funcion', 'Resultado esperado', 'Memoria'],
      ...lista.map(p => [
        p.nombre,
        p.descripcion,
        p.esperado,
        'Virtual / Swap'
      ])
    ]).setWrap(true);

    hoja.getRange('A5:D5')
      .setBackground('#263238')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');

    hoja.setColumnWidth(1, 230);
    hoja.setColumnWidth(2, 360);
    hoja.setColumnWidth(3, 320);
    hoja.setColumnWidth(4, 150);

    hoja.getRange('A10').setValue('Uso');
    hoja.getRange('B10').setValue(
      'Selecciona B3 y usa Simulador CPU > Cargar programa del catalogo. ' +
      'Luego ejecuta hasta HLT.'
    ).setWrap(true);

    hoja.getRange('A12').setValue('Programa cargado');
    hoja.getRange('A13').setValue('Estado de verificacion');
    hoja.getRange('A15').setValue('Fuente del ultimo programa cargado');
    hoja.setFrozenRows(5);

    return hoja;
  },

  cargar(nombre) {
    const hoja = ProgramasCatalogo.hoja_();
    const elegido = nombre || hoja.getRange('B3').getValue();
    const programa = ProgramasCatalogo.lista()
      .find(p => p.nombre === elegido);

    if (!programa) {
      throw new Error('Selecciona un programa valido en B3.');
    }

    // Comprobar la infraestructura antes de reemplazar el programa.
    const io = TablaMarcos.obtener(15);
    if (io.presente !== 1 || io.pfn !== 7) {
      throw new Error(
        'TablaMarcos debe tener VPN 15 presente en PFN 7.'
      );
    }

    const resultado = Ensamblador.ensamblar(
      programa.fuente,
      { virtual: true }
    );

    if (!resultado.ok) {
      throw new Error(resultado.errores.map(e =>
        'Linea ' + e.linea + ': ' + e.mensaje
      ).join('\n'));
    }

    PropertiesService.getDocumentProperties()
      .deleteProperty(ProgramasCatalogo.CLAVE);

    hoja.getRange('B13').setValue('Cargando...');

    const codigo = SpreadsheetApp.getActive()
      .getSheetByName(HOJAS.CODIGO);

    codigo.getRange('E4:E103').clearContent();
    codigo.getRange(4, 5, programa.fuente.length, 1)
      .setValues(programa.fuente.map(linea => [linea]));

    const carga = Simulacion.cargar_(null, true);
    if (!carga.ok) {
      throw new Error(carga.errores.join('\n'));
    }

    Perifericos.teclado.reiniciar();
    for (let i = 0; i < 8; i++) {
      Perifericos.lcd.escribir(i, 0);
    }
    Cache.reiniciar();

    hoja.getRange('B3').setValue(elegido);
    hoja.getRange('B12').setValue(elegido);
    hoja.getRange('B13')
      .setValue('Cargado. ' + programa.esperado);

    hoja.getRange('A16:A115').clearContent();
    hoja.getRange(16, 1, programa.fuente.length, 1)
      .setValues(programa.fuente.map(linea => [linea]));

    PropertiesService.getDocumentProperties()
      .setProperty(ProgramasCatalogo.CLAVE, elegido);

    return programa;
  },

  verificar() {
    const nombre = PropertiesService.getDocumentProperties()
      .getProperty(ProgramasCatalogo.CLAVE);

    if (!nombre) {
      throw new Error('Carga un programa del catalogo primero.');
    }

    if (!UnidadControl.estaDetenido() ||
        Registros.leerTexto('ESTADO') !== 'DETENIDO') {
      throw new Error('El programa debe terminar mediante HLT.');
    }

    const ax = Registros.leer('AX');
    const cache = Cache.contadores();
    const fallos = ManejadorFallos.cargarEstado_().fallos;

    if (nombre === 'Bucle aritmetico AX-DX') {
      if (ax !== 12 ||
          Registros.leer('BX') !== 4 ||
          Registros.leer('CX') !== 0 ||
          Registros.leer('DX') !== 12) {
        throw new Error('Resultado aritmetico incorrecto.');
      }
    } else if (nombre === 'Eco teclado-LCD') {
      const panel = SpreadsheetApp.getActive()
        .getSheetByName(HOJAS.CACHE_IO);

      if (ax < 32 || ax > 126 ||
          Memoria.leer(0xF8) !== ax ||
          panel.getRange('K31').getDisplayValue() !==
            String.fromCharCode(ax)) {
        throw new Error(
          'El eco requiere una letra ASCII imprimible ' +
          'en la cola antes de ejecutar.'
        );
      }
    } else if (nombre === 'Accesos dispersos') {
      if (ax !== 28 || fallos < 2 ||
          cache.L1D.m < 1 || cache.L2.m < 1) {
        throw new Error(
          'Accesos dispersos: AX=' + ax +
          ', fallos=' + fallos +
          ', L1D misses=' + cache.L1D.m +
          ', L2 misses=' + cache.L2.m
        );
      }
    } else {
      throw new Error('Programa activo desconocido.');
    }

    const mensaje =
      'PASS: ' + nombre +
      ' | HLT | AX=' + ax +
      ' | Page Faults=' + fallos +
      ' | L1D misses=' + cache.L1D.m +
      ' | L2 misses=' + cache.L2.m;

    ProgramasCatalogo.hoja_().getRange('B13')
      .setValue(mensaje)
      .setWrap(true);

    Logger.log(mensaje);
    return mensaje;
  },

  probar(indice) {
    ProgramasCatalogo.construir();
    ProgramasCatalogo.cargar(
      ProgramasCatalogo.lista()[indice].nombre
    );

    if (indice === 1) {
      Perifericos.teclado.encolar('A');
    }

    Simulacion.hastaDetener();
    return ProgramasCatalogo.verificar();
  }
};

function instalarCatalogo() {
  const hoja = ProgramasCatalogo.construir();
  onOpen();
  SpreadsheetApp.getActive().setActiveSheet(hoja);
}

function menuCargarCatalogo() {
  const programa = ProgramasCatalogo.cargar();
  SpreadsheetApp.getActive()
    .toast(programa.esperado, 'Catalogo', 8);
}

function menuVerificarCatalogo() {
  const mensaje = ProgramasCatalogo.verificar();
  SpreadsheetApp.getActive()
    .toast(mensaje, 'Catalogo', 8);
}

function probarCatalogoAritmetica() {
  return ProgramasCatalogo.probar(0);
}

function probarCatalogoEco() {
  return ProgramasCatalogo.probar(1);
}

function probarCatalogoDispersos() {
  return ProgramasCatalogo.probar(2);
}

// ======================================================================
// ARCHIVO: src/Editor.gs
// ======================================================================
/**
 * Editor sobre Codigo!E4:E103.
 * H4 valida y H5 carga mediante el activador instalable de Controles.
 */
const Editor = {
  hoja_() {
    return SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
  },

  construir() {
    Editor.listar(); // Inicializa el almacén sin borrar los programas guardados.
    const hoja = Editor.hoja_();

    hoja.getRange('H3:I3')
      .setValues([['Accion', 'Editor de ensamblador']])
      .setBackground('#263238')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');

    hoja.getRange('H4:H5').insertCheckboxes().setValue(false);
    hoja.getRange('I4:I5')
      .setValues([
        ['Validar sintaxis'],
        ['Cargar en memoria virtual']
      ])
      .setFontWeight('bold');

    hoja.getRange('H7').setValue('Estado');
    hoja.getRange('I7')
      .setValue('Edita E4:E103 y marca una casilla.')
      .setWrap(true);

    hoja.getRange('I9').setValue(
      'Una instruccion por celda. Los errores aparecen en F. ' +
      'Cargar valida, reemplaza el programa activo y reinicia la CPU. ' +
      'Para ejecutar usa Simulador CPU > Ejecutar hasta HLT.'
    ).setWrap(true);

    hoja.getRange('E4:E103').setNumberFormat('@');
    hoja.setColumnWidth(6, 360);
    hoja.setColumnWidth(8, 75);
    hoja.setColumnWidth(9, 380);
  },

  conAlmacen_(operacion) {
    const lock = LockService.getDocumentLock();
    lock.waitLock(10000);

    try {
      const libro = SpreadsheetApp.getActive();
      let hoja = libro.getSheetByName('ProgramasGuardados');

      if (!hoja) hoja = libro.insertSheet('ProgramasGuardados');

      if (!hoja.getLastRow()) {
        const fecha = new Date().toISOString();
        const filas = ProgramasCatalogo.lista().map(p =>
          [p.nombre, p.fuente.join('\n'), fecha, 'sistema']
        );
        filas.unshift(['nombre', 'codigo', 'fecha', 'tipo']);
        hoja.getRange(1, 1, filas.length, 4)
          .setNumberFormat('@')
          .setValues(filas);
      }

      hoja.hideSheet();
      const cantidad = hoja.getLastRow() - 1;
      const filas = cantidad ? hoja.getRange(2, 1, cantidad, 4).getValues() : [];
      return operacion(hoja, filas);
    } finally {
      try {
        SpreadsheetApp.flush();
      } finally {
        lock.releaseLock();
      }
    }
  },

  // Conserva como texto los valores que Sheets podría interpretar como fórmulas.
  guardarTexto_(texto) {
    return /^[=~']/.test(texto) ? '~' + texto : texto;
  },

  textoGuardado_(valor) {
    const texto = String(valor);
    return texto.startsWith('~') ? texto.slice(1) : texto;
  },

  registro_(fila) {
    return {
      nombre: Editor.textoGuardado_(fila[0]),
      codigo: Editor.textoGuardado_(fila[1]),
      fecha: String(fila[2]),
      tipo: fila[3]
    };
  },

  nombre_(nombre) {
    if (typeof nombre !== 'string' || !nombre.trim()) {
      throw new Error('Escribe un nombre.');
    }
    return nombre.trim();
  },

  indice_(filas, nombre) {
    const clave = Editor.nombre_(nombre).toLowerCase();
    return filas.findIndex(f => Editor.textoGuardado_(f[0]).toLowerCase() === clave);
  },

  existente_(filas, nombre) {
    const i = Editor.indice_(filas, nombre);
    if (i < 0) throw new Error('El programa no existe.');
    return i;
  },

  listar() {
    return Editor.conAlmacen_((hoja, filas) =>
      filas.filter(f => f[0] !== '').map(f => Editor.registro_(f))
    );
  },

  leer(nombre) {
    return Editor.conAlmacen_((hoja, filas) =>
      Editor.registro_(filas[Editor.existente_(filas, nombre)])
    );
  },

  escribir_(hoja, fila, nombre, codigo) {
    if (typeof codigo !== 'string') throw new Error('El código debe ser texto.');

    const valores = [
      Editor.guardarTexto_(nombre),
      Editor.guardarTexto_(codigo),
      new Date().toISOString(),
      'usuario'
    ];

    const maximo = hoja.getMaxRows();
    if (fila > maximo) hoja.insertRowsAfter(maximo, fila - maximo);

    hoja.getRange(fila, 1, 1, 4)
      .setNumberFormat('@')
      .setValues([valores]);

    return Editor.registro_(valores);
  },

  crear(nombre, codigo) {
    nombre = Editor.nombre_(nombre);

    return Editor.conAlmacen_((hoja, filas) => {
      if (Editor.indice_(filas, nombre) >= 0) {
        throw new Error('Ese nombre ya existe.');
      }

      const libre = filas.findIndex(f => f[0] === '');
      const fila = (libre < 0 ? filas.length : libre) + 2;
      return Editor.escribir_(hoja, fila, nombre, codigo);
    });
  },

  editable_(filas, nombre) {
    const i = Editor.existente_(filas, nombre);
    if (filas[i][3] !== 'usuario') {
      throw new Error('Duplica el programa del sistema para editarlo.');
    }
    return i;
  },

  actualizar(nombre, codigo) {
    return Editor.conAlmacen_((hoja, filas) => {
      const i = Editor.editable_(filas, nombre);
      return Editor.escribir_(hoja, i + 2, Editor.textoGuardado_(filas[i][0]), codigo);
    });
  },

  borrar(nombre) {
    return Editor.conAlmacen_((hoja, filas) => {
      const i = Editor.editable_(filas, nombre);
      hoja.getRange(i + 2, 1, 1, 4).clearContent();
      return true;
    });
  },

  analizar_() {
    const resultado = Ensamblador.ensamblar(
      Ensamblador.leerFuente(),
      { virtual: true }
    );

    const tieneCodigo = resultado.listado.some(
      linea => linea.direccion < 0x100
    );

    if (resultado.ok && !tieneCodigo) {
      resultado.ok = false;
      resultado.errores.push({
        linea: 1,
        mensaje: 'Escribe al menos una instruccion en .code.'
      });
    }

    VistaCompilador.mostrarEnsamblado(resultado);
    return resultado;
  },

  ejecutar(cargar) {
    const lock = LockService.getDocumentLock();

    if (!lock.tryLock(1000)) {
      throw new Error(
        'El editor esta ocupado. Espera y vuelve a intentarlo.'
      );
    }

    try {
      const resultado = Editor.analizar_();

      if (!resultado.ok) {
        const mensaje = resultado.errores.map(error =>
          'Linea ' + error.linea + ': ' + error.mensaje
        ).join('\n');

        Editor.hoja_().getRange('I7').setValue(mensaje);
        return { ok: false, errores: resultado.errores };
      }

      if (cargar) {
        const props = PropertiesService.getDocumentProperties();
        props.deleteProperty(ProgramasCatalogo.CLAVE);

        Editor.hoja_().getRange('I7')
          .setValue('Cargando memoria virtual...');

        Ensamblador.cargarEnMemoria(resultado);
        Traza.guardarMapaFuente(resultado.listado, true);
        Traza.guardarMapaAlto(null);
        Simulacion.reiniciar();
      }

      Editor.hoja_().getRange('I7').setValue(
        cargar
          ? 'Cargado en memoria virtual. CPU lista para ejecutar.'
          : 'Sintaxis valida. Puedes cargar el programa.'
      );

      return { ok: true, resultado: resultado };
    } catch (error) {
      Editor.hoja_().getRange('I7')
        .setValue('Error: ' + error.message);
      throw error;
    } finally {
      lock.releaseLock();
    }
  },

  atender(e) {
    if (!e || !e.range) return false;

    const rango = e.range;

    if (rango.getSheet().getName() !== HOJAS.CODIGO ||
        rango.getColumn() !== 8 ||
        rango.getNumRows() !== 1 ||
        rango.getNumColumns() !== 1 ||
        ![4, 5].includes(rango.getRow())) {
      return false;
    }

    if (String(e.value).toUpperCase() !== 'TRUE') return true;

    rango.setValue(false);
    SpreadsheetApp.flush();

    try {
      Editor.ejecutar(rango.getRow() === 5);
    } catch (error) {
      SpreadsheetApp.getActive()
        .toast(error.message, 'Editor', 6);
    }

    return true;
  }
};

function instalarEditor() {
  Editor.construir();
  Controles.instalarActivador();
  onOpen();
  SpreadsheetApp.getActive().setActiveSheet(Editor.hoja_());
}

function menuValidarEditor() {
  return Editor.ejecutar(false);
}

function menuCargarEditor() {
  return Editor.ejecutar(true);
}

// ======================================================================
// ARCHIVO: src/EditorDialogo.gs
// ======================================================================
function abrirEditorCrud() {
  const vista = HtmlService.createHtmlOutputFromFile('EditorDialogo')
    .setWidth(680)
    .setHeight(540);

  SpreadsheetApp.getUi().showModalDialog(vista, 'Editor de programas');
}

function dialogoListar() {
  return Editor.listar();
}

function dialogoGuardar(nombre, codigo, nuevo) {
  return nuevo
    ? Editor.crear(nombre, codigo)
    : Editor.actualizar(nombre, codigo);
}

function dialogoBorrar(nombre) {
  return Editor.borrar(nombre);
}

function dialogoEnsamblar(codigo) {
  const lineas = codigo.split(/\r?\n/);

  if (lineas.length > 100) {
    return {
      errores: [{ linea: 101, mensaje: 'La hoja Código admite 100 líneas.' }]
    };
  }

  const resultado = Ensamblador.ensamblar(lineas, { virtual: true });

  if (!resultado.ok) {
    return { errores: resultado.errores };
  }

  if (!resultado.listado.some(item => item.direccion < 0x100)) {
    return {
      errores: [{ linea: 1, mensaje: 'Escribí una instrucción en .code.' }]
    };
  }

  const lock = LockService.getDocumentLock();
  lock.waitLock(10000);

  try {
    const filas = Array.from({ length: 100 }, (_, i) => [lineas[i] || '']);

    Editor.hoja_().getRange(4, 5, 100, 1)
      .setNumberFormat('@')
      .setValues(filas);

    VistaCompilador.mostrarEnsamblado(resultado);
    Ensamblador.cargarEnMemoria(resultado);
    Traza.guardarMapaFuente(resultado.listado, true);
    Traza.guardarMapaAlto(null);

    PropertiesService.getDocumentProperties()
      .deleteProperty(ProgramasCatalogo.CLAVE);

    Simulacion.reiniciar();
    Editor.hoja_().getRange('I7')
      .setValue('Programa del editor cargado. CPU lista.');

    SpreadsheetApp.flush();
    return { errores: [] };
  } finally {
    lock.releaseLock();
  }
}

// ======================================================================
// ARCHIVO: src/CentroControl.gs
// ======================================================================
/**
 * CentroControl.gs
 * Funciones del servidor que usa el Centro de Control (Panel.html), el único
 * lugar desde el que se maneja el simulador (Examen Final, tarea AD-03,
 * observación O-2 del docente: "había que ir a demasiados lugares").
 *
 * Desde el panel se puede:
 *   - elegir y cargar un programa del catálogo o el de la hoja Código;
 *   - PASO (una micro-operación), INSTRUCCIÓN (las 4 fases), EJECUTAR hasta HLT,
 *     PAUSA y REINICIAR, con la velocidad (ms) guardada en la hoja CPU;
 *   - escribir en el teclado, verificar el resultado del programa, abrir el
 *     editor e ir a las hojas de detalle.
 *
 * EJECUTAR corre en el navegador: el panel llama a panelPaso una vez por paso
 * con un temporizador, así ninguna llamada se acerca al límite de 6 minutos
 * de Apps Script y PAUSA responde al instante.
 *
 * Al preparar el libro se instala un activador que abre el panel solo al
 * abrir la hoja (CentroControl.instalarApertura).
 */

/** Valor del selector para el programa escrito a mano en la hoja Código. */
const PROGRAMA_DE_LA_HOJA = '__HOJA_CODIGO__';

/** Límites de la velocidad de ejecución, compartidos con las casillas de la hoja CPU. */
const RETARDO_MIN_MS = 0;
const RETARDO_MAX_MS = 3000;

/** Hojas de detalle a las que se puede saltar desde el panel. */
const HOJAS_DETALLE = ['CPU', 'Buses', 'Cache_IO', 'TablaMarcos', 'RAM', 'Swap', 'Log', 'Código', 'Programas', 'ISA'];

const CentroControl = {

  /** Programas del catálogo, programa activo y velocidad guardada. */
  datosIniciales() {
    const programas = ProgramasCatalogo.lista().map(p => ({
      nombre: p.nombre, descripcion: p.descripcion, esperado: p.esperado
    }));
    return {
      programas: programas,
      activo: PropertiesService.getDocumentProperties().getProperty(ProgramasCatalogo.CLAVE) || '',
      retardo: Controles.retardo_(),
      hojas: HOJAS_DETALLE,
      estado: Simulacion.resumen_(null)
    };
  },

  /** Carga un programa del catálogo (o el de la hoja Código) y deja la CPU lista. */
  cargarPrograma(nombre) {
    if (!nombre) throw new Error('Elige un programa.');
    if (nombre === PROGRAMA_DE_LA_HOJA) {
      const r = Editor.ejecutar(true);
      if (r && r.ok === false) throw new Error('El programa de la hoja Código tiene errores.');
      return CentroControl.conMensaje_('Programa de la hoja Código cargado en memoria virtual.');
    }
    const programa = ProgramasCatalogo.cargar(nombre);
    return CentroControl.conMensaje_('Cargado: ' + programa.nombre + '. Esperado: ' + programa.esperado);
  },

  /** Comprueba el resultado del programa del catálogo que terminó con HLT. */
  verificar() {
    return CentroControl.conMensaje_(ProgramasCatalogo.verificar());
  },

  /** Guarda la velocidad en la celda "Retardo (ms)" de la hoja CPU y devuelve el valor aplicado. */
  guardarRetardo(ms) {
    const valor = Math.max(RETARDO_MIN_MS, Math.min(RETARDO_MAX_MS, Math.round(Number(ms) || 0)));
    const celda = SpreadsheetApp.getActive().getRangeByName(NOMBRES.RETARDO);
    if (celda) celda.setValue(valor);
    return valor;
  },

  /** Pone un carácter en la cola del teclado (para el programa de eco). */
  encolarTecla(caracter) {
    const texto = String(caracter || '');
    if (texto.length !== 1) throw new Error('Escribe un solo carácter.');
    Perifericos.teclado.encolar(texto);
    VistaTablero.actualizar(null);
    const k = Perifericos.teclado.estado();
    return CentroControl.conMensaje_('"' + texto + '" en la cola del teclado (' + k.longitud + ' / ' + k.capacidad + ').');
  },

  /** Activa una hoja de detalle. */
  irAHoja(nombre) {
    if (HOJAS_DETALLE.indexOf(nombre) === -1) throw new Error('Hoja desconocida: ' + nombre);
    const hoja = SpreadsheetApp.getActive().getSheetByName(nombre);
    if (!hoja) throw new Error('No existe la hoja ' + nombre + '. Usa "Preparar libro".');
    SpreadsheetApp.getActive().setActiveSheet(hoja);
    return nombre;
  },

  /**
   * Abre el editor de programas. Si ya existe la ventana del editor CRUD
   * (abrirEditorCrud, tarea de Diego) la usa; si no, lleva a la hoja Código.
   */
  abrirEditor() {
    if (typeof abrirEditorCrud === 'function') {
      abrirEditorCrud();
      return 'Editor de programas abierto.';
    }
    CentroControl.irAHoja(HOJAS.CODIGO);
    return 'Escribe el programa en la columna Ensamblador de la hoja Código y cárgalo con "Programa de la hoja Código".';
  },

  /** Crea (una sola vez) el activador que abre el Centro de Control al abrir la hoja. */
  instalarApertura() {
    const ss = SpreadsheetApp.getActive();
    ScriptApp.getProjectTriggers()
      .filter(t => t.getHandlerFunction() === 'alAbrirLibro')
      .forEach(t => ScriptApp.deleteTrigger(t));
    ScriptApp.newTrigger('alAbrirLibro').forSpreadsheet(ss).onOpen().create();
  },

  conMensaje_(mensaje) {
    return Object.assign(Simulacion.resumen_(null), { mensaje: mensaje });
  }
};

// ── Funciones que llama el panel (google.script.run) ─────────────────

function panelDatosIniciales() { return CentroControl.datosIniciales(); }
function panelCargarPrograma(nombre) { return CentroControl.cargarPrograma(nombre); }
function panelVerificar() { return CentroControl.verificar(); }
function panelGuardarRetardo(ms) { return CentroControl.guardarRetardo(ms); }
function panelEncolarTecla(caracter) { return CentroControl.encolarTecla(caracter); }
function panelIrAHoja(nombre) { return CentroControl.irAHoja(nombre); }
function panelAbrirEditor() { return CentroControl.abrirEditor(); }

/** Activador instalable onOpen (lo crea prepararLibro): abre el Centro de Control. */
function alAbrirLibro() {
  abrirPanel();
}

// ======================================================================
// ARCHIVO: src/pruebas/EjecutorPruebas.gs
// ======================================================================
/**
 * pruebas/EjecutorPruebas.gs
 * Mini framework de pruebas compartido por todos los módulos.
 *
 * Uso dentro de un archivo de pruebas:
 *   function testAlgo_() {
 *     const t = crearSuite_('Algo');
 *     t.prueba('descripción', () => { t.igual(1 + 1, 2); });
 *     return t;
 *   }
 * y luego mostrarReporte_([testAlgo_()]).
 */

function crearSuite_(nombre) {
  const resultados = [];
  return {
    nombre: nombre,
    resultados: resultados,

    prueba(descripcion, fn) {
      try { fn(); resultados.push({ ok: true, texto: descripcion }); }
      catch (err) { resultados.push({ ok: false, texto: descripcion + ' → ' + err.message }); }
    },

    igual(obtenido, esperado) {
      if (obtenido !== esperado) throw new Error('se esperaba ' + esperado + ', se obtuvo ' + obtenido);
    },

    lanzaError(fn) {
      let fallo = false;
      try { fn(); } catch (e) { fallo = true; }
      if (!fallo) throw new Error('se esperaba un error');
    },

    aprobados() { return resultados.filter(r => r.ok).length; }
  };
}

/** Muestra un resumen de una o varias suites en un cuadro de diálogo y en el Logger. */
function mostrarReporte_(suites) {
  let total = 0, aprobados = 0;
  const lineas = [];
  suites.forEach(s => {
    total += s.resultados.length;
    aprobados += s.aprobados();
    lineas.push('── ' + s.nombre + ' (' + s.aprobados() + '/' + s.resultados.length + ')');
    s.resultados.forEach(r => lineas.push((r.ok ? '✔ ' : '✘ ') + r.texto));
    lineas.push('');
  });
  const texto = lineas.join('\n');
  Logger.log(texto);
  SpreadsheetApp.getUi().alert('Pruebas: ' + aprobados + '/' + total + ' aprobados\n\n' + texto);
}

/** Suites de "Ejecutar todas", en orden. */
function suitesTodas_() {
  return [suiteMemoria_, suiteAccesoMemoria_, suiteRegistros_, suiteRegistrosGenerales_, suiteALU_, suiteISA_, suiteMicroPalabra_, suiteBus_, suiteVistaBuses_, suiteTablero_, suiteCentroControl_, suiteIdentidad_, suiteEnsamblador_, suiteCargaVirtual_, suiteUnidadControl_, suiteSimulacion_, suiteSwap_, suiteTablaMarcos_, suiteMMU_, suiteFallosPagina_, suiteReemplazoPaginas_, suiteVisualFallos_, suiteMemoriaVirtualFinal_, suiteBorde_, suiteCompilador_, suitePersistenciaEditor_, suitePuntaAPuntaBucle_, suitePuntaAPuntaEco_, suitePuntaAPuntaDispersos_];
}

const CLAVE_PROGRESO_PRUEBAS = 'PRUEBAS_PROGRESO';
const LIMITE_PRUEBAS_MS = 210000;        // 3,5 min: margen frente al límite de 6 min de Apps Script
const VIGENCIA_PROGRESO_MS = 1800000;    // un progreso guardado hace más de 30 min se descarta

/**
 * Ejecutar todas. Si se acerca al límite de 6 minutos de Apps Script, guarda
 * el resultado de las suites ya ejecutadas y avisa que hay que volver a
 * elegir "Ejecutar todas": la siguiente vez continúa donde quedó y al final
 * muestra el reporte completo.
 */
function probarTodo() {
  Registros.olvidar();
  UtilMemoria.olvidar();
  const props = PropertiesService.getDocumentProperties();
  const fabricas = suitesTodas_();
  const inicio = Date.now();

  let progreso = null;
  try { progreso = JSON.parse(props.getProperty(CLAVE_PROGRESO_PRUEBAS) || 'null'); } catch (e) { progreso = null; }
  if (!progreso || inicio - progreso.fecha > VIGENCIA_PROGRESO_MS) progreso = { siguiente: 0, resumen: [], fecha: inicio };

  const nuevas = [];
  for (let i = progreso.siguiente; i < fabricas.length; i++) {
    if (nuevas.length > 0 && Date.now() - inicio > LIMITE_PRUEBAS_MS) {
      progreso.resumen = progreso.resumen.concat(nuevas.map(resumirSuite_));
      progreso.siguiente = i;
      progreso.fecha = Date.now();
      props.setProperty(CLAVE_PROGRESO_PRUEBAS, JSON.stringify(progreso));
      const hechas = progreso.resumen.reduce((a, s) => a + s.total, 0);
      const ok = progreso.resumen.reduce((a, s) => a + s.aprobados, 0);
      SpreadsheetApp.getUi().alert('Pruebas: parte terminada',
        'Van ' + i + ' de ' + fabricas.length + ' suites (' + ok + '/' + hechas + ' pruebas aprobadas).\n\n' +
        'Apps Script corta cada ejecución a los 6 minutos. Vuelve a elegir\n' +
        'Simulador CPU → Pruebas → Ejecutar todas para continuar donde quedó.',
        SpreadsheetApp.getUi().ButtonSet.OK);
      return;
    }
    nuevas.push(fabricas[i]());
  }

  props.deleteProperty(CLAVE_PROGRESO_PRUEBAS);
  mostrarReporte_(progreso.resumen.map(rehidratarSuite_).concat(nuevas));
}

/** Resumen compacto de una suite para guardarlo entre ejecuciones. */
function resumirSuite_(s) {
  return {
    nombre: s.nombre,
    total: s.resultados.length,
    aprobados: s.aprobados(),
    fallos: s.resultados.filter(r => !r.ok).map(r => r.texto).slice(0, 10)
  };
}

/** Convierte un resumen guardado en una suite para mostrarReporte_. */
function rehidratarSuite_(r) {
  const resultados = [];
  for (let i = 0; i < r.aprobados; i++) resultados.push({ ok: true, texto: '(aprobada en la parte anterior)' });
  r.fallos.forEach(t => resultados.push({ ok: false, texto: t }));
  return { nombre: r.nombre, resultados: resultados, aprobados: () => r.aprobados };
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebaAnimacionCache.gs
// ======================================================================
function probarAnimacionCache() {
  const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CACHE_IO);
  const log = SpreadsheetApp.getActive().getSheetByName(HOJAS.LOG);

  if (!hoja || !log) {
    throw new Error('Faltan Cache_IO o Log en esta copia del simulador.');
  }

  const cacheAntes = Cache.cargarEstado_();
  const modoAntes = MMU.estaActiva();
  const rangoLog = log.getRange(FILA_INICIO_LOG, 1, 3, COLUMNAS_LOG);
  const logAntes = rangoLog.getValues();
  const pendientesAntes = LogMicroops.pendientes_;
  const baseAntes = VistaCacheActividad.anteriores_;
  const marAntes = Registros.leer('MAR');
  const mdrAntes = Registros.leer('MDR');

  const rangos = ['B6:I6', 'K6:R6', 'E12:L12', 'E14:L14',
    'E16:L16', 'E18:L18', 'B36'];

  const panelAntes = rangos.map(nombre => {
    const rango = hoja.getRange(nombre);
    return {
      rango: rango,
      valores: rango.getValues(),
      colores: rango.getBackgrounds()
    };
  });

  function igual(actual, esperado, mensaje) {
    if (actual !== esperado) {
      throw new Error(mensaje + ': esperado ' + esperado + ', obtenido ' + actual);
    }
  }

  function color(celda, esperado) {
    igual(
      hoja.getRange(celda).getBackground().toUpperCase(),
      esperado.toUpperCase(),
      'Color de ' + celda
    );
  }

  function lectura(paso, tipo) {
    const bus = Bus.transferir('RAM', 'MDR', undefined, tipo);

    LogMicroops.agregar({
      paso: paso,
      numeroInstruccion: 1,
      fase: 'PRUEBA',
      descripcion: 'RAM → MDR',
      detalle: Bus.describir(bus),
      bus: bus
    });

    LogMicroops.volcar();
    SpreadsheetApp.flush();

    const mensaje = hoja.getRange('B36').getDisplayValue();
    const detalle = LogMicroops.leerFila(paso)[4];
    if (!mensaje || !detalle.endsWith(mensaje)) {
      throw new Error('Panel y Log difieren en el paso ' + paso);
    }
    return mensaje;
  }

  try {
    LogMicroops.pendientes_ = [];
    MMU.activarMemoriaVirtual(false);
    Cache.reiniciar();
    Registros.escribir('MAR', 0);
    VistaCacheActividad.iniciar();

    const primero = lectura(1, 'I');
    igual(primero.includes('L1I MISS'), true, 'Primer acceso en L1I');
    igual(primero.includes('L2 MISS'), true, 'Primer acceso en L2');
    color('B6', VistaCacheActividad.MISS);
    color('E12', VistaCacheActividad.MISS);
    color('E18', VistaCacheActividad.MISS);

    const segundo = lectura(2, 'I');
    igual(segundo.includes('L1I HIT'), true, 'Segunda lectura en L1I');
    color('B6', VistaCacheActividad.HIT);
    color('E12', VistaCacheActividad.NEUTRO);

    const tercero = lectura(3, 'D');
    igual(tercero.includes('L1D MISS'), true, 'Primera lectura en L1D');
    igual(tercero.includes('L2 HIT'), true, 'Acierto en L2 compartida');
    color('K6', VistaCacheActividad.MISS);
    color('E12', VistaCacheActividad.HIT);
    color('E14', VistaCacheActividad.NEUTRO);

    const contadores = hoja.getRange('C24:D26').getValues();
    igual(JSON.stringify(contadores), '[[1,1],[0,1],[1,1]]', 'Contadores');

    Logger.log(primero);
    Logger.log(segundo);
    Logger.log(tercero);
    Logger.log('PASS: colores, líneas, contadores y Log sincronizados');
  } finally {
    LogMicroops.pendientes_ = pendientesAntes;
    VistaCacheActividad.anteriores_ = baseAntes;
    Cache.guardarEstado_(cacheAntes);
    VistaCache.actualizarContadores(cacheAntes.estadisticas);
    MMU.activarMemoriaVirtual(modoAntes);
    Registros.escribir('MAR', marAntes);
    Registros.escribir('MDR', mdrAntes);
    rangoLog.setValues(logAntes);

    panelAntes.forEach(item => {
      item.rango.setValues(item.valores);
      item.rango.setBackgrounds(item.colores);
    });
  }
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebaCacheMotor.gs
// ======================================================================
function probarJerarquiaCache() {
  const dirA = 0x00;
  const dirB = 0x20;
  const dirC = 0x08;

  Cache.reiniciar();

  try {
    // Primer acceso: RAM carga en L2 el bloque 00h–1Fh.
    const a1 = Cache.acceder('I', dirA, false);
    if (a1.nivel !== 'RAM') {
      throw new Error('Error: primer acceso L1I');
    }

    const a2 = Cache.acceder('I', dirA, false);
    if (a2.nivel !== 'L1' || !a2.hit) {
      throw new Error('Error: HIT en L1I');
    }

    // 08h está en otra línea de L1, dentro del bloque que ya trajo L2.
    const b1 = Cache.acceder('I', dirC, false);
    if (b1.nivel !== 'L2') {
      throw new Error('Error: carga de segunda línea');
    }

    const a3 = Cache.acceder('I', dirA, false);
    if (a3.nivel !== 'L2' || !a3.hit) {
      throw new Error('Error: HIT en L2');
    }

    // 20h inicia otro bloque de 32 bytes.
    const b2 = Cache.acceder('I', dirB, false);
    if (b2.nivel !== 'RAM') {
      throw new Error('Error: reemplazo de L2');
    }

    const a4 = Cache.acceder('I', dirA, false);
    if (a4.nivel !== 'RAM') {
      throw new Error('Error: MISS tras reemplazo');
    }

    Logger.log('PASS: L1I, L2 y reemplazo');
    Logger.log(JSON.stringify(Cache.contadores()));
  } finally {
    Cache.reiniciar();
  }
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebaEditor.gs
// ======================================================================
/**
 * Prueba del editor en la copia de trabajo.
 * Reemplaza el codigo fuente y el programa activo.
 */
function probarEditor() {
  const hoja = Editor.hoja_();
  Editor.construir();

  function igual(actual, esperado, mensaje) {
    if (JSON.stringify(actual) !== JSON.stringify(esperado)) {
      throw new Error(
        mensaje +
        ': esperado ' + JSON.stringify(esperado) +
        ', obtenido ' + JSON.stringify(actual)
      );
    }
  }

  function escribir(lineas) {
    hoja.getRange('E4:E103').clearContent();
    hoja.getRange(4, 5, lineas.length, 1)
      .setValues(lineas.map(linea => [linea]));
  }

  const ramAntes = Memoria.volcar();
  const estadoAntes = PropertiesService.getDocumentProperties()
    .getProperty(CLAVE_ESTADO_UC);

  escribir(['.code', 'MOV AX,', 'HLT']);

  const invalido = menuCargarEditor();
  igual(invalido.ok, false, 'Rechazo del programa invalido');
  igual(invalido.errores[0].linea, 2, 'Numero de linea');
  igual(
    hoja.getRange('E5').getBackground().toUpperCase(),
    COLOR_ERROR.toUpperCase(),
    'Color de error'
  );
  igual(Memoria.volcar(), ramAntes, 'RAM tras rechazar carga');
  igual(
    PropertiesService.getDocumentProperties()
      .getProperty(CLAVE_ESTADO_UC),
    estadoAntes,
    'CPU tras rechazar carga'
  );

  escribir(['; comentario']);
  igual(
    menuValidarEditor().ok,
    false,
    'Rechazo de fuente sin instrucciones'
  );

  escribir([
    '.data',
    'dato DB 9',
    '.code',
    'LOAD AX, [dato]',
    'ADD AX, 5',
    'STORE [dato], AX',
    'HLT'
  ]);

  igual(menuValidarEditor().ok, true, 'Sintaxis corregida');
  igual(
    hoja.getRange('E5').getBackground().toUpperCase(),
    COLORES.ENTRADA.toUpperCase(),
    'Retirar resaltado anterior'
  );
  igual(
    hoja.getRange('F5').getDisplayValue(),
    '',
    'Retirar mensaje anterior'
  );
  igual(Memoria.volcar(), ramAntes, 'Validacion conserva RAM');

  // Usa el mismo manejador que atiende la casilla de carga.
  const boton = hoja.getRange('H5');
  boton.setValue(true);

  igual(
    Editor.atender({ range: boton, value: 'TRUE' }),
    true,
    'Manejador de carga'
  );
  igual(boton.getValue(), false, 'Casilla desmarcada');
  igual(MMU.estaActiva(), true, 'MMU activada');
  igual(
    Ensamblador.modoVirtualActivo(),
    true,
    'Direccionamiento virtual'
  );
  igual(Registros.leer('PC'), 0, 'PC inicial');
  igual(
    AccesoMemoria.leer(0x100, 'D').valor,
    9,
    'Dato cargado'
  );

  Simulacion.hastaDetener();

  igual(UnidadControl.estaDetenido(), true, 'HLT');
  igual(
    Registros.leerTexto('ESTADO'),
    'DETENIDO',
    'Estado final'
  );
  igual(Registros.leer('AX'), 14, 'Resultado del codigo editado');
  igual(
    AccesoMemoria.leer(0x100, 'D').valor,
    14,
    'Resultado guardado en memoria'
  );

  Logger.log(
    'PASS: editor, error en linea 2, carga rechazada, ' +
    'correccion, boton virtual y HLT; AX=14'
  );
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebaInOut.gs
// ======================================================================
function probarInOut() {
  const programa = [
    '.code',
    'IN AX, [KBD]',
    'OUT [LCD], AX',
    'HLT'
  ];

  function igual(actual, esperado, detalle) {
    if (actual !== esperado) {
      throw new Error(detalle + ': esperado [' + esperado + '], obtenido [' + actual + ']');
    }
  }

  const resultado = Ensamblador.ensamblar(programa);
  if (!resultado.ok) throw new Error(JSON.stringify(resultado.errores));

  const modoAnterior = MMU.estaActiva();
  try {
    // Esta demo carga su programa en RAM fisica desde 00h.
    MMU.activarMemoriaVirtual(false);
    Memoria.cargar(0, resultado.memoria);
    UnidadControl.reiniciar();
    Perifericos.teclado.reiniciar();
    igual(Perifericos.teclado.encolar('A'), true, 'Ingreso de A al teclado');

    let lecturas = 0;
    let escrituras = 0;

    for (let paso = 0; paso < 50 && !UnidadControl.estaDetenido(); paso++) {
      const evento = UnidadControl.paso();
      if (!evento || !evento.bus) continue;

      const bus = evento.bus;
      const senales = evento.palabra.senales;

      if (bus.origen === 'KBD') {
        igual(bus.destino, 'MDR', 'Destino de IN');
        igual(bus.direccion, 0xF0, 'Puerto KBD en MAR');
        igual(bus.valor, 0x41, 'Byte recibido');
        igual(senales.IO, 1, 'IO durante IN');
        igual(senales.Mem_R, 1, 'Lectura durante IN');
        igual(senales.En_KBD, 1, 'Salida del teclado');
        igual(senales.Ld_MDR, 1, 'Carga del MDR');
        lecturas++;
        Logger.log('IN: KBD -> MDR | MAR=F0h | byte=41h | IO=1 | En_KBD=1');
      }

      if (bus.destino === 'LCD') {
        igual(bus.origen, 'MDR', 'Origen de OUT');
        igual(bus.direccion, 0xF8, 'Puerto LCD en MAR');
        igual(bus.valor, 0x41, 'Byte enviado');
        igual(senales.IO, 1, 'IO durante OUT');
        igual(senales.Mem_W, 1, 'Escritura durante OUT');
        igual(senales.Ld_LCD, 1, 'Carga del LCD');
        igual(senales.En_MDR, 1, 'Salida del MDR');
        escrituras++;
        Logger.log('OUT: MDR -> LCD | MAR=F8h | byte=41h | IO=1 | Ld_LCD=1');
      }
    }

    igual(UnidadControl.estaDetenido(), true, 'CPU detenida por HLT');
    igual(lecturas, 1, 'Lecturas del teclado');
    igual(escrituras, 1, 'Escrituras al LCD');
    igual(Registros.leer('AX'), 0x41, 'Registro AX');
    igual(Perifericos.teclado.estado().contenido.length, 0, 'Teclado vacio');
    igual(Memoria.leer(0xF8), 0x41, 'Buffer de video');

    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CACHE_IO);
    igual(hoja.getRange('K31').getDisplayValue(), 'A', 'Primera posicion del LCD');
    Logger.log('PASS: IN y OUT ejecutados por la CPU; AX=41h, LCD=A, HLT');
  } finally {
    MMU.activarMemoriaVirtual(modoAnterior);
  }
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebaIntegracionCache.gs
// ======================================================================
function probarIntegracionCache() {
  const tabla = TablaMarcos.rango_();
  const filas = tabla.getValues();
  const modoAnterior = MMU.estaActiva();
  const cacheAnterior = Cache.cargarEstado_();
  const byteAnterior = Memoria.leer(0x25);
  const panel = SpreadsheetApp.getActive().getSheetByName(HOJAS.CACHE_IO);

  if (!panel) {
    throw new Error('Falta la hoja Cache_IO. Prepará tu copia del libro.');
  }

  function verificar(obtenido, esperado, mensaje) {
    if (JSON.stringify(obtenido) !== JSON.stringify(esperado)) {
      throw new Error(
        mensaje + ': esperado ' + JSON.stringify(esperado) +
        ', obtenido ' + JSON.stringify(obtenido)
      );
    }
  }

  try {
    // VPN 8 → PFN 1. Así, la dirección virtual 105h se traduce a la física 25h.
    const mapa = filas.map((fila, vpn) => [vpn, 0, '', 0, 0]);
    mapa[8] = [8, 1, 1, 0, 0];
    mapa[15] = [15, 1, 7, 0, 0];

    tabla.setValues(mapa);
    MMU.activarMemoriaVirtual(true);
    Memoria.escribir(0x25, 0x31);
    Cache.reiniciar();

    const primero = AccesoMemoria.leer(0x105, 'D');
    verificar(
      [primero.valor, primero.info.dirFisica, primero.info.hitL1, primero.info.hitL2],
      [0x31, 0x25, false, false],
      'Traducción y lectura fría'
    );

    const segundo = AccesoMemoria.leer(0x105, 'D').info;
    verificar([segundo.hitL1, segundo.hitL2], [true, null], 'Hit en L1D');

    const instr = AccesoMemoria.leer(0x105, 'I').info;
    verificar([instr.hitL1, instr.hitL2], [false, true], 'Hit en L2 compartida');

    AccesoMemoria.escribir(0x105, 0xA7);
    verificar(Memoria.leer(0x25), 0xA7, 'Write-through');
    verificar(AccesoMemoria.leer(0x105, 'I').valor, 0xA7, 'Coherencia de L1I');
    verificar(TablaMarcos.obtener(8).dirty, 1, 'Dirty');

    const io = AccesoMemoria.leer(0x1F0, 'D').info;
    verificar([io.hitL1, io.hitL2], [null, null], 'E/S sin caché');

    let codigo = '';
    try {
      AccesoMemoria.leer(0x120, 'D');
    } catch (e) {
      codigo = e.codigo;
    }
    verificar(codigo, 'PAGE_FAULT', 'Página ausente');

    const c = Cache.contadores();
    const valores = [[1, 1], [2, 1], [1, 1]];

    verificar(
      [c.L1I, c.L1D, c.L2].map(n => [n.h, n.m]),
      valores,
      'Motor'
    );

    SpreadsheetApp.flush();
    verificar(panel.getRange('C24:D26').getValues(), valores, 'Panel Hit/Miss');
    Logger.log('Contadores L1I 1/1 | L1D 2/1 | L2 1/1');

    verificar(
      panel.getRange('E24:E26').getValues().map(f => Math.round(100 * f[0])),
      [50, 67, 50],
      'Hit Rate en la hoja'
    );

    Logger.log('PASS: integración MMU, caché y RAM');
  } finally {
    Memoria.escribir(0x25, byteAnterior);
    tabla.setValues(filas);
    MMU.activarMemoriaVirtual(modoAnterior);
    Cache.guardarEstado_(cacheAnterior);
    VistaCache.actualizarContadores(cacheAnterior.estadisticas);
  }
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebaLCD8x1.gs
// ======================================================================
function probarLCD8x1() {
  const lcd = Perifericos.lcd;
  const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CACHE_IO);
  const panel = hoja.getRange('K31:R31');
  const anterior = Array.from({ length: 8 }, (_, i) => Memoria.leer(lcd.BASE + i));
  const mar = Registros.leer('MAR');
  const mdr = Registros.leer('MDR');
  const ultimoBus = Registros.leerTexto('BUS_ULTIMO');
  const modoVirtual = MMU.estaActiva();

  function igual(actual, esperado, detalle) {
    if (actual !== esperado) {
      throw new Error(detalle + ': esperado [' + esperado + '], obtenido [' + actual + ']');
    }
  }

  try {
    MMU.activarMemoriaVirtual(true);
    const mensaje = 'HOLA CPU';

    for (let i = 0; i < mensaje.length; i++) {
      const byte = mensaje.charCodeAt(i);
      Registros.escribir('MAR', lcd.BASE + i);
      Registros.escribir('MDR', byte);

      const evento = Bus.transferir('MDR', 'LCD');
      igual(evento.palabra.senales.Ld_LCD, 1, 'Ld_LCD');
      igual(evento.buses.control.Write, 1, 'Write');
      igual(evento.buses.control.IO, 1, 'IO');
      igual(evento.buses.datosExterno.emisor, 'MDR', 'Emisor');
      igual(evento.buses.datosExterno.receptores.join(','), 'LCD', 'Destino');

      const lectura = AccesoMemoria.leer(0x1F8 + i, 'D');
      igual(lectura.info.dirFisica, lcd.BASE + i, 'Direccion fisica');
      igual(lectura.valor, byte, 'Byte de video en posicion ' + i);
    }

    igual(lcd.texto(), mensaje, 'Contenido del buffer');
    igual(panel.getDisplayValues()[0].join(''), mensaje, 'Ocho caracteres en el panel');
    Logger.log('MDR -> LCD: HOLA CPU | 1F8h-1FFh | Ld_LCD=1');

    // Una escritura virtual directa tambien debe refrescar solo su posicion.
    AccesoMemoria.escribir(0x1FF, 0x21);
    igual(lcd.texto(), 'HOLA CP!', 'Escritura en el ultimo byte');
    igual(panel.getDisplayValues()[0].join(''), 'HOLA CP!', 'Panel tras escritura virtual');
  } finally {
    anterior.forEach((byte, i) => lcd.escribir(i, byte));
    Registros.escribir('MAR', mar);
    Registros.escribir('MDR', mdr);
    Registros.escribirTexto('BUS_ULTIMO', ultimoBus);
    MMU.activarMemoriaVirtual(modoVirtual);
  }

  Logger.log('PASS: LCD 8x1, buffer de video, panel ASCII y bus Ld_LCD');
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebaPersistenciaEditor.gs
// ======================================================================
function suitePersistenciaEditor_() {
  const t = crearSuite_('Persistencia del editor');
  const nombre = '=DG-' + Date.now() + '-' + Math.random();
  const ejemplo = ProgramasCatalogo.lista()[0];
  const codigo = ejemplo.fuente.join('\n');
  let creado = false;

  try {
    t.prueba('Los programas del sistema conservan el código del catálogo', () => {
      ProgramasCatalogo.lista().forEach(p => {
        const registro = Editor.leer(p.nombre);
        t.igual(registro.tipo, 'sistema');
        t.igual(registro.codigo, p.fuente.join('\n'));
      });
    });

    t.prueba('Se puede duplicar un ejemplo y listar la copia', () => {
      Editor.crear(nombre, Editor.leer(ejemplo.nombre).codigo);
      creado = true;

      t.igual(Editor.leer(nombre).codigo, codigo);
      t.igual(
        Editor.listar().some(p => p.nombre === nombre && p.tipo === 'usuario'),
        true
      );
    });

    t.prueba('Rechaza nombres vacíos y duplicados', () => {
      t.lanzaError(() => Editor.crear(' ', codigo));
      t.lanzaError(() => Editor.crear(nombre.toLowerCase(), codigo));
    });

    t.prueba('La actualización conserva los saltos de línea y caracteres literales', () => {
      const nuevo = '=texto\nHLT';
      Editor.actualizar(nombre, nuevo);
      t.igual(Editor.leer(nombre).codigo, nuevo);
    });

    t.prueba('Los originales del sistema están protegidos', () => {
      t.lanzaError(() => Editor.actualizar(ejemplo.nombre, 'HLT'));
      t.lanzaError(() => Editor.borrar(ejemplo.nombre));
      t.igual(Editor.leer(ejemplo.nombre).codigo, codigo);
    });

    t.prueba('Borrar retira el programa del listado y de la lectura', () => {
      Editor.borrar(nombre);
      creado = false;

      t.igual(Editor.listar().some(p => p.nombre === nombre), false);
      t.lanzaError(() => Editor.leer(nombre));
    });
  } finally {
    if (creado) Editor.borrar(nombre);
  }

  return t;
}

function probarPersistenciaEditor() {
  mostrarReporte_([suitePersistenciaEditor_()]);
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebaTecladoFIFO.gs
// ======================================================================
function probarTecladoFIFO() {
  const k = Perifericos.teclado;
  const indicesAntes = k.indices_();
  const bytesAntes = Array.from({ length: 8 }, (_, i) => Memoria.leer(k.BASE + i));
  const mdrAntes = Registros.leer('MDR');
  const modoAntes = MMU.estaActiva();
  const cacheAntes = Cache.cargarEstado_();
  const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CACHE_IO);

  function igual(actual, esperado, mensaje) {
    if (JSON.stringify(actual) !== JSON.stringify(esperado)) {
      throw new Error(mensaje + ': esperado ' + JSON.stringify(esperado) +
        ', obtenido ' + JSON.stringify(actual));
    }
  }

  try {
    k.reiniciar();
    MMU.activarMemoriaVirtual(true);
    const contadoresAntes = Cache.contadores();

    for (const letra of 'ABCDEFGH') {
      igual(k.encolar(letra), true, 'Encolar ' + letra);
    }

    igual(k.encolar('X'), false, 'Rechazar el noveno carácter');
    igual(k.estado().longitud, 8, 'Longitud de la cola llena');

    // 1F0h virtual → F0h física. Inspeccionar RAM no consume la cola.
    const lectura = AccesoMemoria.leer(0x1F0, 'D');
    igual(lectura.valor, 65, 'ASCII de A en memoria mapeada');
    igual(lectura.info.dirFisica, 0xF0, 'Traducción del teclado');
    igual([lectura.info.hitL1, lectura.info.hitL2], [null, null], 'E/S sin caché');

    // Una transferencia del dispositivo sí consume el primer carácter.
    const evento = Bus.transferir('KBD', 'MDR');
    igual(evento.valor, 65, 'El bus transporta A');
    igual(Registros.leer('MDR'), 65, 'MDR recibe A');
    igual(evento.palabra.senales.En_KBD, 1, 'Señal En_KBD');
    igual(evento.buses.emisor, 'KBD', 'El teclado conduce el bus');
    igual(evento.buses.control.IO, 1, 'Señal IO');

    igual(k.encolar('I'), true, 'Reutilizar la posición liberada');
    igual(Memoria.leer(0xF0), 73, 'I ocupa físicamente el lugar de A');

    const esperado = Array.from('BCDEFGHI', letra => letra.charCodeAt(0));
    igual(k.estado().contenido, esperado, 'Orden lógico tras la vuelta circular');

    if (!hoja) throw new Error('Falta la hoja Cache_IO');
    igual(
      hoja.getRange('B31:I31').getDisplayValues()[0],
      esperado.map(UtilMemoria.aHex),
      'Panel FIFO'
    );

    const salida = [];
    for (let i = 0; i < 8; i++) salida.push(k.desencolar());
    igual(salida, esperado, 'Orden de salida');
    igual(k.desencolar(), 0, 'Lectura con cola vacía');
    igual(Cache.contadores(), contadoresAntes, 'Contadores de caché');

    Logger.log('FIFO: ABCDEFGH → sale A por KBD → entra I → sale BCDEFGHI');
    Logger.log('PASS: teclado FIFO de 8 bytes, RAM mapeada, panel y En_KBD');
  } finally {
    for (let i = 0; i < 8; i++) {
      Memoria.escribir(k.BASE + i, bytesAntes[i]);
    }
    k.guardar_(indicesAntes);
    k.mostrar_(indicesAntes);
    Registros.escribir('MDR', mdrAntes);
    MMU.activarMemoriaVirtual(modoAntes);
    Cache.guardarEstado_(cacheAntes);
    VistaCache.actualizarContadores(cacheAntes.estadisticas);
  }
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasALU.gs
// ======================================================================
/**
 * pruebas/PruebasALU.gs
 * Pruebas de la ALU. Casi todos usan ALU.calcular (función pura), así que no
 * dependen de la hoja. El último prueba ALU.ciclo sobre los registros.
 */

function probarALU() {
  mostrarReporte_([suiteALU_()]);
}

function suiteALU_() {
  const t = crearSuite_('ALU');
  const verificar = (salida, resultado, ZF, CF, SF) => {
    t.igual(salida.resultado, resultado); t.igual(salida.ZF, ZF); t.igual(salida.CF, CF); t.igual(salida.SF, SF);
  };

  // ── Aritmética ──
  t.prueba('ADD 5 + 3 = 8, sin banderas', () => verificar(ALU.calcular('ADD', 5, 3), 8, 0, 0, 0));
  t.prueba('ADD 200 + 100 = 44 con acarreo (CF=1)', () => verificar(ALU.calcular('ADD', 200, 100), 44, 0, 1, 0));
  t.prueba('ADD FFh + 01h = 00h (ZF=1, CF=1)', () => verificar(ALU.calcular('ADD', 0xFF, 1), 0, 1, 1, 0));
  t.prueba('ADD 7Fh + 01h = 80h (SF=1)', () => verificar(ALU.calcular('ADD', 0x7F, 1), 0x80, 0, 0, 1));
  t.prueba('SUB 5 − 5 = 0 (ZF=1)', () => verificar(ALU.calcular('SUB', 5, 5), 0, 1, 0, 0));
  t.prueba('SUB 3 − 5 = FEh (−2), SF=1 y CF=1 por préstamo', () => verificar(ALU.calcular('SUB', 3, 5), 0xFE, 0, 1, 1));
  t.prueba('INC FFh = 00h (ZF=1, CF=1)', () => verificar(ALU.calcular('INC', 0xFF), 0, 1, 1, 0));
  t.prueba('DEC 01h = 00h (ZF=1)', () => verificar(ALU.calcular('DEC', 1), 0, 1, 0, 0));
  t.prueba('DEC 00h = FFh (SF=1, CF=1)', () => verificar(ALU.calcular('DEC', 0), 0xFF, 0, 1, 1));
  t.prueba('conSigno: FEh = −2, 7Fh = 127', () => { t.igual(ALU.conSigno(0xFE), -2); t.igual(ALU.conSigno(0x7F), 127); });

  // ── Lógica y comparación ──
  t.prueba('AND F0h, 3Ch = 30h', () => verificar(ALU.calcular('AND', 0xF0, 0x3C), 0x30, 0, 0, 0));
  t.prueba('OR 0Fh, F0h = FFh (SF=1)', () => verificar(ALU.calcular('OR', 0x0F, 0xF0), 0xFF, 0, 0, 1));
  t.prueba('XOR AAh, AAh = 00h (ZF=1)', () => verificar(ALU.calcular('XOR', 0xAA, 0xAA), 0, 1, 0, 0));
  t.prueba('NOT 0Fh = F0h (SF=1)', () => verificar(ALU.calcular('NOT', 0x0F), 0xF0, 0, 0, 1));
  t.prueba('CMP 7, 7 → ZF=1 y no guarda el resultado', () => {
    const salida = ALU.calcular('CMP', 7, 7);
    t.igual(salida.ZF, 1); t.igual(salida.guardar, false);
  });
  t.prueba('CMP 2, 9 → CF=1 (2 < 9)', () => t.igual(ALU.calcular('CMP', 2, 9).CF, 1));

  // ── Errores ──
  t.prueba('rechaza operación desconocida y operandos fuera de 8 bits', () => {
    t.lanzaError(() => ALU.calcular('MUL', 1, 2));
    t.lanzaError(() => ALU.calcular('ADD', 256, 1));
  });

  // ── Integración con la hoja ──
  const respaldo = Registros.instantanea();
  try {
    t.prueba('ciclo: REN1=FFh, REN2=01h, ADD → resultado 00h y banderas en la hoja', () => {
      Registros.escribir('REN1', 0xFF);
      Registros.escribir('REN2', 0x01);
      ALU.ciclo('ADD');
      t.igual(Registros.leer('RESULTADO_ALU'), 0);
      t.igual(Registros.leerTexto('OP_ALU'), 'ADD');
      const f = Registros.leerBanderas();
      t.igual(f.ZF, 1); t.igual(f.CF, 1); t.igual(f.SF, 0);
    });
  } finally {
    LISTA_REGISTROS.forEach(r => Registros.escribir(r, respaldo[r]));
    Registros.escribirBanderas({ ZF: respaldo.ZF, CF: respaldo.CF, SF: respaldo.SF });
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasAccesoMemoria.gs
// ======================================================================
function probarAccesoMemoria() {
  mostrarReporte_([suiteAccesoMemoria_()]);
}

function suiteAccesoMemoria_() {
  const t = crearSuite_('Acceso a memoria');
  const respaldoRam = Memoria.volcar();
  const respaldoReg = Registros.instantanea();
  const leerOriginal = AccesoMemoria.leer;
  const escribirOriginal = AccesoMemoria.escribir;

  try {
    t.prueba('escribir y leer funcionan con direcciones físicas (00h, 7Fh, 80h, FFh)', () => {
      [[0x00, 0xA5], [0x7F, 0x01], [0x80, 0xFF], [0xFF, 0x00]].forEach(([a, v]) => {
        AccesoMemoria.escribir(a, v);
        t.igual(AccesoMemoria.leer(a, 'D').valor, v);
        t.igual(Memoria.leer(a), v);
      });
    });

    t.prueba('leer devuelve { valor, info } con los campos del contrato', () => {
      Memoria.escribir(0x45, 0x33);
      Cache.reiniciar();

      const r = AccesoMemoria.leer(0x45, 'I');
      t.igual(r.valor, 0x33);
      t.igual(r.info.dirFisica, 0x45);
      t.igual(r.info.vpn, 2);
      t.igual(r.info.pfn, 2);
      t.igual(r.info.fallo, false);
      t.igual(r.info.hitL1, false);
      t.igual(r.info.hitL2, false);
    });

    t.prueba('escribir devuelve { info }', () => {
      const r = AccesoMemoria.escribir(0x90, 7);
      t.igual(r.info.dirFisica, 0x90);
      t.igual(r.info.fallo, false);
    });

    t.prueba('leer exige el tipo de acceso: "I" o "D"', () => {
      t.lanzaError(() => AccesoMemoria.leer(0, undefined));
      t.lanzaError(() => AccesoMemoria.leer(0, 'X'));
      t.igual(AccesoMemoria.leer(0, 'I').valor, Memoria.leer(0));
      t.igual(AccesoMemoria.leer(0, 'D').valor, Memoria.leer(0));
    });

    t.prueba('rechaza direcciones 256, -1 y 1.5', () => {
      t.lanzaError(() => AccesoMemoria.leer(256, 'D'));
      t.lanzaError(() => AccesoMemoria.leer(-1, 'D'));
      t.lanzaError(() => AccesoMemoria.leer(1.5, 'D'));
      t.lanzaError(() => AccesoMemoria.escribir(256, 1));
    });

    t.prueba('rechaza valores 256 y 1.5', () => {
      t.lanzaError(() => AccesoMemoria.escribir(0, 256));
      t.lanzaError(() => AccesoMemoria.escribir(0, 1.5));
    });

    t.prueba('Bus: la lectura de RAM pasa por AccesoMemoria con el tipo pedido', () => {
      const llamadas = [];
      AccesoMemoria.leer = (d, tipo) => {
        llamadas.push(d + tipo);
        return leerOriginal(d, tipo);
      };

      Memoria.escribir(0x20, 0x5A);
      Registros.escribir('MAR', 0x20);

      Bus.transferir('RAM', 'MDR', undefined, 'I');
      Bus.transferir('RAM', 'MDR');
      AccesoMemoria.leer = leerOriginal;

      t.igual(llamadas.join(','), '32I,32D');
      t.igual(Registros.leer('MDR'), 0x5A);
    });

    t.prueba('Bus: la escritura en RAM pasa por AccesoMemoria', () => {
      let escrito = null;
      AccesoMemoria.escribir = (d, v) => {
        escrito = [d, v];
        return escribirOriginal(d, v);
      };

      Registros.escribir('MAR', 0x88);
      Registros.escribir('MDR', 0x3C);
      Bus.transferir('MDR', 'RAM');
      AccesoMemoria.escribir = escribirOriginal;

      t.igual(escrito.join(','), '136,60');
      t.igual(Memoria.leer(0x88), 0x3C);
    });

    t.prueba('micro-operaciones: la búsqueda y el operando son "I"; LOAD y STORE son "D"', () => {
      const accesos = ops => ops
        .filter(o => o.tipo === 'bus' && (o.origen === 'RAM' || o.destino === 'RAM'))
        .map(o => o.acceso);

      t.igual(accesos(MicroOperaciones.busqueda()).join(), 'I');
      t.igual(accesos(MicroOperaciones.planificar(ISA.porFirma('MOV', ['AX', 'INM']))).join(), 'I');
      t.igual(accesos(MicroOperaciones.planificar(ISA.porFirma('LOAD', ['AX', 'MEM']))).join(), 'I,D');
      t.igual(accesos(MicroOperaciones.planificar(ISA.porFirma('STORE', ['MEM', 'AX']))).join(), 'I,D');
    });

    t.prueba('un programa completo usa I y D y da 5 × 3 = 15', () => {
      const tipos = { I: 0, D: 0 };
      AccesoMemoria.leer = (d, tipo) => {
        tipos[tipo]++;
        return leerOriginal(d, tipo);
      };

      const r = Ensamblador.ensamblar(PROGRAMA_PRUEBA_MULTIPLICACION);
      if (!r.ok) throw new Error('no ensambla: ' + r.errores[0].mensaje);

      Memoria.cargar(0, r.memoria);
      UnidadControl.reiniciar();
      UnidadControl.ejecutarHastaDetener();
      AccesoMemoria.leer = leerOriginal;

      t.igual(Memoria.leer(0x82), 15);
      t.igual(tipos.I > 0, true);
      t.igual(tipos.D > 0, true);
    });

    t.prueba('MMU consulta la tabla de paginas real', () => {
      const ausente = MMU.traducir(0x85);

      t.igual(ausente.vpn, 4);
      t.igual(ausente.offset, 5);
      t.igual(ausente.presente, false);
      t.igual(ausente.pfn, null);
      t.igual(ausente.dirFisica, null);

      const io = MMU.traducir(0x1F0);
      t.igual(io.vpn, 15);
      t.igual(io.pfn, 7);
      t.igual(io.dirFisica, 0xF0);
    });

    t.prueba('MMU valida direcciones y VPN', () => {
      t.lanzaError(() => MMU.traducir(0x200));
      t.lanzaError(() => MMU.traducir(-1));
      t.lanzaError(() => MMU.traducir(1.5));
      t.lanzaError(() => MMU.manejarFalloDePagina(-1));
      t.lanzaError(() => MMU.manejarFalloDePagina(16));
    });

    t.prueba('Cache.acceder cumple el contrato con write-through', () => {
      Cache.reiniciar();
      const w = Cache.acceder('D', 0x30, true, 0x77);

      t.igual(typeof w.hit, 'boolean');
      t.igual(['L1', 'L2', 'RAM'].indexOf(w.nivel) >= 0, true);
      t.igual(Memoria.leer(0x30), 0x77);

      const r = Cache.acceder('I', 0x30, false);
      t.igual(r.valor, 0x77);
      t.lanzaError(() => Cache.acceder('X', 0, false));
      Cache.reiniciar();
    });

    t.prueba('Cache.contadores devuelve h/m por nivel e invalidarPagina valida el PFN', () => {
      Cache.reiniciar();
      const c = Cache.contadores();

      ['L1I', 'L1D', 'L2'].forEach(n => {
        t.igual(c[n].h, 0);
        t.igual(c[n].m, 0);
      });

      Cache.invalidarPagina(3);
      t.lanzaError(() => Cache.invalidarPagina(8));
    });

    t.prueba('Perifericos.teclado: FIFO, panel y bus En_KBD', () => {
      probarTecladoFIFO();
    });

    t.prueba('Perifericos.lcd: pantalla de 8 caracteres y posiciones 0–7', () => {
      t.igual(Perifericos.lcd.texto().length, 8);
      probarLCD8x1();
      t.lanzaError(() => Perifericos.lcd.escribir(8, 0x41));
      t.lanzaError(() => Perifericos.lcd.escribir(0, 256));
    });
  } finally {
    AccesoMemoria.leer = leerOriginal;
    AccesoMemoria.escribir = escribirOriginal;
    UnidadControl.reiniciar();
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    Perifericos.lcd.mostrar_(0, respaldoRam.slice(Perifericos.lcd.BASE));
    LISTA_REGISTROS.forEach(r => Registros.escribir(r, respaldoReg[r]));
    Registros.escribirBanderas({
      ZF: respaldoReg.ZF,
      CF: respaldoReg.CF,
      SF: respaldoReg.SF
    });
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasBorde.gs
// ======================================================================
/**
 * pruebas/PruebasBorde.gs
 * Casos borde ejecutados en el CPU completo (no solo en la ALU): desbordamiento,
 * cero, negativo en complemento a 2, ambas ramas de cada salto, HLT y el
 * programa demo (en ensamblador y en alto nivel). Restaura la RAM y la hoja Código al terminar.
 */

function probarBorde() {
  mostrarReporte_([suiteBorde_()]);
}

function suiteBorde_() {
  const t = crearSuite_('Casos borde');
  const correr = lineas => {
    const r = Ensamblador.ensamblar(lineas);
    if (!r.ok) throw new Error('no ensambla: ' + r.errores[0].mensaje);
    Memoria.cargar(0, r.memoria);
    UnidadControl.reiniciar();
    UnidadControl.ejecutarHastaDetener();
    return Registros.leerBanderas();
  };
  const hojaCodigo = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
  const respaldoRam = Memoria.volcar();
  const respaldoCodigo = hojaCodigo.getRange(4, 5, 100, 1).getDisplayValues();
  const respaldoAlto = hojaCodigo.getRange(4, 2, 100, 1).getDisplayValues();

  try {
    t.prueba('FFh + 1 = 00h con CF = 1 y ZF = 1 (desbordamiento sin signo)', () => {
      const f = correr(['MOV AX, 0FFh', 'ADD AX, 1', 'HLT']);
      t.igual(Registros.leer('AX'), 0);
      t.igual(f.CF, 1); t.igual(f.ZF, 1); t.igual(f.SF, 0);
    });
    t.prueba('7Fh + 1 = 80h con SF = 1 (−128 en complemento a 2)', () => {
      const f = correr(['MOV AX, 7Fh', 'INC AX', 'HLT']);
      t.igual(Registros.leer('AX'), 0x80);
      t.igual(f.SF, 1); t.igual(f.CF, 0);
    });
    t.prueba('3 − 5 = FEh (−2) con préstamo: CF = 1 y SF = 1', () => {
      const f = correr(['MOV AX, 3', 'SUB AX, 5', 'HLT']);
      t.igual(Registros.leer('AX'), 0xFE);
      t.igual(f.CF, 1); t.igual(f.SF, 1);
    });
    t.prueba('DEC de 00h da FFh', () => {
      correr(['MOV BX, 0', 'DEC BX', 'HLT']);
      t.igual(Registros.leer('BX'), 0xFF);
    });
    t.prueba('JZ no salta cuando ZF = 0', () => {
      correr(['MOV AX, 1', 'CMP AX, 2', 'JZ otro', 'MOV BX, 1', 'HLT', 'otro: MOV BX, 2', 'HLT']);
      t.igual(Registros.leer('BX'), 1);
    });
    t.prueba('JNZ repite un bucle hasta que el contador llega a 0', () => {
      correr(['MOV BX, 3', 'MOV AX, 0', 'vuelta: INC AX', 'DEC BX', 'JNZ vuelta', 'HLT']);
      t.igual(Registros.leer('AX'), 3);
      t.igual(Registros.leer('BX'), 0);
    });
    t.prueba('HLT detiene aunque haya instrucciones después', () => {
      correr(['HLT', 'MOV AX, 9']);
      t.igual(Registros.leer('AX'), 0);
      t.igual(UnidadControl.estaDetenido(), true);
    });
    t.prueba('multiplicación que desborda: 130 × 2 = 260 → 04h en 8 bits', () => {
      correr(PROGRAMA_DEMO.map(l => l.replace('DB 5 ', 'DB 130 ').replace('DB 3 ', 'DB 2 ')));
      t.igual(Memoria.leer(0x82), 4);
    });
    t.prueba('programa demo: 5 × 3 = 15 en RAM[82h]', () => {
      correr(PROGRAMA_DEMO);
      t.igual(Memoria.leer(0x82), 15);
      t.igual(Memoria.leer(0x81), 0);
    });
    t.prueba('el demo se escribe en la hoja Código y se carga en RAM', () => {
      const r = ProgramasDemo.cargar();
      t.igual(r.ok, true);
      t.igual(hojaCodigo.getRange(4, 5).getDisplayValue(), PROGRAMA_DEMO[0]);
      t.igual(Memoria.leer(0x80), 5);
      t.igual(Memoria.leer(0x81), 3);
    });
    t.prueba('el demo de alto nivel se compila y da el mismo resultado (15)', () => {
      const r = ProgramasDemo.cargarAlto();
      t.igual(r.ok, true);
      UnidadControl.ejecutarHastaDetener();
      t.igual(Memoria.leer(0x82), 15);
    });
  } finally {
    hojaCodigo.getRange(4, 2, 100, 1).setValues(respaldoAlto);
    Traza.guardarMapaAlto(null);
    hojaCodigo.getRange(4, 5, 100, 1).setValues(respaldoCodigo);
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    Simulacion.reiniciar();
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasBus.gs
// ======================================================================
/**
 * pruebas/PruebasBus.gs
 * Pruebas del bus: reproduce los pasos 1 a 3 de la fase de búsqueda del
 * diagrama de clase (PC → MAR, RAM[MAR] → MDR, MDR → IR), y los buses
 * con buffers tri-estado de la tarea 1-5 (CONDUCE / HIGH-Z por micro-paso).
 */

function probarBus() {
  mostrarReporte_([suiteBus_()]);
}

function suiteBus_() {
  const t = crearSuite_('Bus');
  const respaldoReg = Registros.instantanea();
  const respaldoRam = Memoria.volcar();

  try {
    t.prueba('búsqueda: PC → MAR, RAM[MAR] → MDR, MDR → IR', () => {
      Memoria.escribir(0x06, 0x23);
      Registros.escribir('PC', 0x06);
      Bus.transferir('PC', 'MAR');
      Bus.transferir('RAM', 'MDR');
      Bus.transferir('MDR', 'IR');
      t.igual(Registros.leer('MAR'), 0x06);
      t.igual(Registros.leer('MDR'), 0x23);
      t.igual(Registros.leer('IR'), 0x23);
    });
    t.prueba('escritura: MDR → RAM[MAR]', () => {
      Registros.escribir('MAR', 0x80);
      Registros.escribir('MDR', 0x0F);
      Bus.transferir('MDR', 'RAM');
      t.igual(Memoria.leer(0x80), 0x0F);
    });
    t.prueba('INM → REN2 carga una constante', () => {
      Bus.transferir('INM', 'REN2', 1);
      t.igual(Registros.leer('REN2'), 1);
    });
    t.prueba('guarda la última transferencia en la hoja CPU', () => {
      Registros.escribir('AX', 0x2A);
      Bus.transferir('AX', 'REN1');
      t.igual(Registros.leerTexto('BUS_ULTIMO'), 'AX → REN1 (2Ah)');
    });
    t.prueba('avisa a los suscriptores', () => {
      let visto = null;
      Bus.suscribir(e => { visto = e; });
      Bus.transferir('AX', 'BX');
      Bus.limpiarSuscriptores();
      t.igual(visto.origen, 'AX'); t.igual(visto.destino, 'BX'); t.igual(visto.valor, 0x2A);
    });
    t.prueba('rechaza orígenes/destinos inválidos', () => {
      t.lanzaError(() => Bus.transferir('AX', 'AX'));
      t.lanzaError(() => Bus.transferir('AX', 'INM'));
      t.lanzaError(() => Bus.transferir('EX', 'AX'));
    });

    // ── Buffers tri-estado (tarea 1-5) ──
    const palabra = senales => MicroPalabra.crear(senales);
    const conducen = buffers => BUFFERS_BUS.filter(c => buffers[c] === CONDUCE).join(',');

    t.prueba('buses representados: datos interno, datos externo, direcciones y control', () => {
      const e = Bus.estadoBuses(palabra(['En_PC', 'Ld_MAR']));
      ['datosInterno', 'datosExterno', 'direcciones', 'control'].forEach(b => t.igual(b in e, true));
      ['Read', 'Write', 'IO', 'Clock'].forEach(l => t.igual(l in e.control, true));
    });
    t.prueba('cada componente pertenece a un segmento; el MDR es el puente entre los dos', () => {
      t.igual(CONEXIONES_BUS.AX, SEGMENTO_INTERNO);
      t.igual(CONEXIONES_BUS.RAM, SEGMENTO_EXTERNO);
      t.igual(CONEXIONES_BUS.KBD, SEGMENTO_EXTERNO);
      t.igual(CONEXIONES_BUS.MDR, 'AMBOS');
    });
    t.prueba('MAR ← PC: solo PC conduce, bus interno, direcciones en reposo', () => {
      const e = Bus.estadoBuses(palabra(['En_PC', 'Ld_MAR']));
      t.igual(conducen(e.buffers), 'PC');
      t.igual(e.buffers.MDR, HIGH_Z); t.igual(e.buffers.RAM, HIGH_Z);
      t.igual(e.datosInterno.activo, true); t.igual(e.datosExterno.activo, false);
      t.igual(e.datosInterno.receptores.join(','), 'MAR');
      t.igual(e.direcciones.activo, false);
      t.igual(e.control.Read, 0); t.igual(e.control.Clock, 1);
    });
    t.prueba('MDR ← RAM[MAR]: conducen RAM (datos externo) y MAR (direcciones), Read = 1', () => {
      const e = Bus.estadoBuses(palabra(['Mem_R', 'En_RAM', 'Ld_MDR']));
      t.igual(conducen(e.buffers), 'RAM,MAR');
      t.igual(e.segmento, SEGMENTO_EXTERNO);
      t.igual(e.datosExterno.emisor, 'RAM');
      t.igual(e.datosExterno.receptores.join(','), 'MDR');
      t.igual(e.direcciones.origen, 'MAR'); t.igual(e.direcciones.destino, 'MEMORIA');
      t.igual(e.control.Read, 1); t.igual(e.control.Write, 0);
    });
    t.prueba('RAM[MAR] ← MDR: MDR conduce hacia el bus externo, Write = 1', () => {
      const e = Bus.estadoBuses(palabra(['En_MDR', 'Mem_W']));
      t.igual(conducen(e.buffers), 'MDR,MAR');
      t.igual(e.segmento, SEGMENTO_EXTERNO);
      t.igual(e.datosExterno.receptores.join(','), 'RAM');
      t.igual(e.control.Write, 1);
    });
    t.prueba('un emisor puede tener varios receptores (Ld_* múltiples)', () => {
      const e = Bus.estadoBuses(palabra(['En_MDR', 'Ld_IR', 'Ld_REN2']));
      t.igual(conducen(e.buffers), 'MDR');
      t.igual(e.receptores.join(','), 'IR,REN2');
    });
    t.prueba('paso sin emisor: todos los buffers en HIGH-Z', () => {
      const e = Bus.estadoBuses(palabra(['Inc_PC']));
      t.igual(conducen(e.buffers), '');
      t.igual(e.emisor, null);
      t.igual(e.datosInterno.activo, false); t.igual(e.datosExterno.activo, false);
    });
    t.prueba('estadoBuffers devuelve CONDUCE / HIGH-Z para cada componente', () => {
      const b = Bus.estadoBuffers(palabra(['En_ALU', 'Ld_CX']));
      t.igual(Object.keys(b).length, BUFFERS_BUS.length);
      t.igual(b.ALU, CONDUCE);
      t.igual(BUFFERS_BUS.every(c => b[c] === CONDUCE || b[c] === HIGH_Z), true);
    });
    t.prueba('E/S: MDR ← KBD y LCD ← MDR van por el bus externo con IO = 1', () => {
      const entrada = Bus.estadoBuses(palabra(['IO', 'Mem_R', 'En_KBD', 'Ld_MDR']));
      t.igual(conducen(entrada.buffers), 'KBD,MAR');
      t.igual(entrada.direcciones.destino, 'E/S');
      const salida = Bus.estadoBuses(palabra(['IO', 'Mem_W', 'En_MDR', 'Ld_LCD']));
      t.igual(salida.datosExterno.receptores.join(','), 'LCD');
      t.igual(salida.control.IO, 1);
    });
    t.prueba('error claro con dos emisores simultáneos', () => {
      let mensaje = '';
      try { Bus.estadoBuffers(palabra(['En_PC', 'En_AX', 'Ld_MAR'])); } catch (e) { mensaje = e.message; }
      t.igual(/En_PC, En_AX/.test(mensaje), true);
      t.igual(/D-8/.test(mensaje), true);
      t.lanzaError(() => Bus.estadoBuffers(palabra(['En_RAM', 'Mem_R', 'En_MDR', 'Ld_IR'])));
    });
    t.prueba('rechaza conexiones imposibles entre segmentos (hay que pasar por el MDR)', () => {
      t.lanzaError(() => Bus.estadoBuses(palabra(['Mem_R', 'En_RAM', 'Ld_AX'])));
      t.lanzaError(() => Bus.estadoBuses(palabra(['IO', 'Mem_R', 'En_KBD', 'Ld_AX'])));
      t.lanzaError(() => Bus.estadoBuses(palabra(['IO', 'Mem_W', 'En_DX', 'Ld_LCD'])));
    });
    t.prueba('rechaza señales de control incoherentes', () => {
      t.lanzaError(() => Bus.estadoBuses(palabra(['En_RAM', 'Ld_MDR'])));          // falta Mem_R
      t.lanzaError(() => Bus.estadoBuses(palabra(['Mem_R', 'Ld_MDR'])));           // nadie conduce
      t.lanzaError(() => Bus.estadoBuses(palabra(['Ld_AX'])));                     // carga de un bus en HIGH-Z
      t.lanzaError(() => Bus.estadoBuses(palabra(['En_AX'])));                     // nadie recibe
      t.lanzaError(() => Bus.estadoBuses(palabra(['IO', 'Mem_W', 'En_MDR'])));     // E/S sin destino
    });
    t.prueba('todas las micro-operaciones de las 92 instrucciones tienen un estado de buses válido', () => {
      let pasos = 0;
      TABLA_ISA.forEach(entrada => {
        MicroOperaciones.busqueda().concat(MicroOperaciones.planificar(entrada)).forEach(op => {
          try { Bus.estadoBuses(MicroPalabra.paraMicroOperacion(op)); }
          catch (e) { throw new Error(entrada.mnemonico + ' ' + entrada.operandos + ': ' + e.message); }
          pasos++;
        });
      });
      t.igual(pasos > TABLA_ISA.length * 5, true);
    });
    t.prueba('transferir calcula la micro-palabra y los buffers de cada paso', () => {
      Registros.escribir('PC', 0x10);
      const ev = Bus.transferir('PC', 'MAR');
      t.igual(MicroPalabra.describir(ev.palabra), 'En_PC · Ld_MAR');
      t.igual(ev.buses.buffers.PC, CONDUCE);
      t.igual(ev.buses.buffers.AX, HIGH_Z);
      t.igual(Bus.transferir('INM', 'REN2', 3).buses, null);
    });
    t.prueba('describirBuses da un texto para el log', () => {
      const texto = Bus.describirBuses(Bus.estadoBuses(palabra(['Mem_R', 'En_RAM', 'Ld_MDR'])));
      t.igual(texto, 'Bus externo: RAM → MDR · Direcciones: MAR → MEMORIA · Conducen: RAM, MAR · resto HIGH-Z');
    });
  } finally {
    Bus.limpiarSuscriptores();
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    LISTA_REGISTROS.forEach(r => Registros.escribir(r, respaldoReg[r]));
    Registros.escribirBanderas({ ZF: respaldoReg.ZF, CF: respaldoReg.CF, SF: respaldoReg.SF });
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasCargaVirtual.gs
// ======================================================================

/**
 * PruebasCargaVirtual.gs
 * Issue #23 - Ensamblador y cargador virtual.
 */

function probarCargaVirtual() {
  mostrarReporte_([suiteCargaVirtual_()]);
}

function suiteCargaVirtual_() {
  const t = crearSuite_('Carga virtual');

  const fuente = [
    '.data',
    'x DB 7',
    'y DB 8',
    '.code',
    'LOAD AX, [x]',
    'STORE [y], AX',
    'HLT'
  ];

  t.prueba('Conserva el ensamblador anterior', () => {
    const r = Ensamblador.ensamblar(fuente);

    t.igual(r.ok, true);
    t.igual(r.memoria.length, 256);
    t.igual(r.memoria[0x80], 7);
    t.igual(r.simbolos[0].direccion, 0x80);
  });

  t.prueba('Genera imagen virtual de 512 bytes', () => {
    const r = Ensamblador.ensamblar(
      fuente, { virtual: true }
    );

    t.igual(r.ok, true);
    t.igual(r.memoria.length, 512);
    t.igual(r.memoria[0x100], 7);
    t.igual(r.memoria[0x101], 8);
  });

  t.prueba('Datos desde 100h y operandos relativos', () => {
    const r = Ensamblador.ensamblar(
      fuente, { virtual: true }
    );

    t.igual(r.simbolos[0].direccion, 0x100);
    t.igual(r.simbolos[1].direccion, 0x101);
    t.igual(r.memoria[0], 0x14);
    t.igual(r.memoria[1], 0);
    t.igual(r.memoria[2], 0x16);
    t.igual(r.memoria[3], 1);
  });

  t.prueba('El codigo puede utilizar paginas 0 a 7', () => {
    const lineas = new Array(65).fill('MOV AX, 5');
    lineas.push('HLT');

    const r = Ensamblador.ensamblar(
      lineas, { virtual: true }
    );

    t.igual(r.ok, true);
    t.igual(r.memoria[0x80], 0x10);
    t.igual(r.memoria[0x81], 5);
  });

  t.prueba('Errores conservan numero de linea', () => {
    const r = Ensamblador.ensamblar(
      ['MOV AX, 1', 'FOO AX'],
      { virtual: true }
    );

    t.igual(r.ok, false);
    t.igual(r.errores[0].linea, 2);
  });

  
  t.prueba('Rechaza operandos mayores a 8 bits', () => {
    const r = Ensamblador.ensamblar([
      '.data',
      'x DB 7',
      '.code',
      'MOV AX, x',
      'HLT'
    ], { virtual: true });

    t.igual(r.ok, false);
    t.igual(r.errores[0].linea, 4);
    t.igual(
      r.errores[0].mensaje.includes('8 bits'),
      true
    );
  });

  t.prueba('Traza codigo virtual desde 80h', () => {
    const lineas = new Array(65).fill('MOV AX, 5');
    lineas.push('HLT');

    const r = Ensamblador.ensamblar(
      lineas, { virtual: true }
    );

    t.igual(r.ok, true);

    const propiedades =
      PropertiesService.getDocumentProperties();

    const mapaAnterior =
      propiedades.getProperty(CLAVE_MAPA_FUENTE);

    try {
      Traza.guardarMapaFuente(r.listado, true);

      t.igual(
        Traza.lineasDe(0x80).ensamblador,
        65
      );
    } finally {
      if (mapaAnterior === null) {
        propiedades.deleteProperty(CLAVE_MAPA_FUENTE);
      } else {
        propiedades.setProperty(
          CLAVE_MAPA_FUENTE,
          mapaAnterior
        );
      }

      Traza.cache_ = null;
    }
  });


  
  const ss = SpreadsheetApp.getActive();
  const tabla = TablaMarcos.rango_();
  const ram = UtilMemoria.rangoMatriz();
  const swap = Swap.asegurarHoja().getRange(4, 3, 32, 16);
  const hojaTabla = ss.getSheetByName(HOJAS.TABLA_MARCOS);

  const anteriorTabla = tabla.getValues();
  const anteriorRam = Memoria.volcar();
  const anteriorSwap = swap.getValues();

  const coloresRam = ram.getBackgrounds();
  const coloresTabla = hojaTabla.getRange('B4:E19')
    .getBackgrounds();
  const anteriorContadores = hojaTabla.getRange('H23:H25')
    .getValues();

  const politicaAnterior = ManejadorFallos.politica();
  const cacheAnterior = Cache.cargarEstado_();
  const estadoAnterior = PropertiesService
    .getDocumentProperties()
    .getProperty(ManejadorFallos.CLAVE_ESTADO);

  const modoAnterior = Ensamblador.modoVirtualActivo();
  const mmuAnterior = MMU.estaActiva();

  try {
    t.prueba('Precarga paginas sin generar Page Faults', () => {
      const r = Ensamblador.ensamblar(
        fuente, { virtual: true }
      );

      Ensamblador.cargarEnMemoria(r);

      t.igual(TablaMarcos.obtener(0).presente, 1);
      t.igual(TablaMarcos.obtener(8).presente, 1);
      t.igual(TablaMarcos.obtener(15).pfn, 7);

      t.igual(Memoria.leer(0), 0x14);
      t.igual(Memoria.leer(32), 7);

      t.igual(Swap.leerPagina(8)[0], 7);
      t.igual(ManejadorFallos.cargarEstado_().fallos, 0);
    });

    t.prueba('CPU accede al segmento virtual de datos', () => {
      const r = Ensamblador.ensamblar(
        fuente, { virtual: true }
      );

      Ensamblador.cargarEnMemoria(r);

      t.igual(AccesoMemoria.leer(0, 'D').valor, 7);
      t.igual(AccesoMemoria.leer(1, 'D').valor, 8);

      AccesoMemoria.escribir(1, 0x23);

      t.igual(AccesoMemoria.leer(1, 'D').valor, 0x23);
      t.igual(TablaMarcos.obtener(8).dirty, 1);
    });

  } finally {
    Ensamblador.activarModoVirtual(false);

    tabla.setValues(anteriorTabla);
    ram.setValues(UtilMemoria.aMatriz(anteriorRam));
    swap.setValues(anteriorSwap);

    ram.setBackgrounds(coloresRam);
    hojaTabla.getRange('B4:E19')
      .setBackgrounds(coloresTabla);

    hojaTabla.getRange('H23:H25')
      .setValues(anteriorContadores);

    Cache.guardarEstado_(cacheAnterior);
    ManejadorFallos.seleccionarPolitica(
      politicaAnterior
    );

    const propiedades = PropertiesService
      .getDocumentProperties();

    if (estadoAnterior === null) {
      propiedades.deleteProperty(
        ManejadorFallos.CLAVE_ESTADO
      );
    } else {
      propiedades.setProperty(
        ManejadorFallos.CLAVE_ESTADO,
        estadoAnterior
      );
    }

    Ensamblador.activarModoVirtual(modoAnterior);
    MMU.activarMemoriaVirtual(mmuAnterior);
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasCentroControl.gs
// ======================================================================
/**
 * pruebas/PruebasCentroControl.gs
 * Tarea AD-03: funciones del servidor del Centro de Control (Panel.html).
 * Recorre el flujo completo que hace un usuario desde el panel: elegir un
 * programa del catálogo, cargarlo, ejecutarlo paso a paso hasta HLT y verificarlo.
 */

function probarCentroControl() {
  mostrarReporte_([suiteCentroControl_()]);
}

function suiteCentroControl_() {
  const t = crearSuite_('Centro de Control');
  const ss = SpreadsheetApp.getActive();
  // Cargar un programa del catálogo usa la memoria virtual: se respalda todo como en PruebasIntegracionFinal.
  const props = PropertiesService.getDocumentProperties();
  const virtualAntes = MMU.estaActiva();
  const tablaAntes = TablaMarcos.rango_().offset(0, 0, 16, 5).getValues();
  const fallosAntes = ManejadorFallos.cargarEstado_();
  const swapAntes = [];
  for (let vpn = 0; vpn < 16; vpn++) swapAntes.push(Swap.leerPagina(vpn));
  const catalogoAntes = props.getProperty(ProgramasCatalogo.CLAVE);
  const respaldoRam = Memoria.volcar();
  const celdaRetardo = ss.getRangeByName(NOMBRES.RETARDO);
  const retardoOriginal = celdaRetardo.getValue();
  const hastaHlt = porInstruccion => {
    let r = null;
    for (let i = 0; i < 2000; i++) {
      r = panelPaso(porInstruccion);
      if (r.detenido) return r;
    }
    throw new Error('no llegó a HLT');
  };

  try {
    t.prueba('datos iniciales: los 3 programas del catálogo, la velocidad y las hojas de detalle', () => {
      const d = panelDatosIniciales();
      t.igual(d.programas.length, 3);
      d.programas.forEach(p => { if (!p.nombre || !p.esperado) throw new Error('programa incompleto'); });
      t.igual(typeof d.retardo, 'number');
      t.igual(d.hojas.indexOf(HOJAS.BUSES) >= 0, true);
      t.igual(d.estado.paso, 0);
    });
    t.prueba('la velocidad se guarda en la hoja CPU y se limita a 0–3000 ms', () => {
      t.igual(panelGuardarRetardo(450), 450);
      t.igual(Number(celdaRetardo.getValue()), 450);
      t.igual(Controles.retardo_(), 450);
      t.igual(panelGuardarRetardo(99999), RETARDO_MAX_MS);
      t.igual(panelGuardarRetardo(-5), RETARDO_MIN_MS);
    });
    t.prueba('el estado trae registros, banderas y micro-palabra del paso', () => {
      const r = panelEstado();
      ['pc', 'ir', 'mar', 'mdr', 'ax', 'bx', 'cx', 'dx'].forEach(k => {
        if (!/^[0-9A-F]{2}h$/.test(r[k])) throw new Error(k + ' = ' + r[k]);
      });
      ['zf', 'cf', 'sf'].forEach(k => { if (r[k] !== 0 && r[k] !== 1) throw new Error(k + ' = ' + r[k]); });
      t.igual(r.micropalabra, '(ninguna)');
    });
    t.prueba('flujo completo: cargar el bucle, PASO muestra la micro-palabra, EJECUTAR por instrucción hasta HLT y VERIFICAR', () => {
      const nombre = ProgramasCatalogo.lista()[0].nombre;
      const cargado = panelCargarPrograma(nombre);
      t.igual(/Cargado/.test(cargado.mensaje), true);
      const primero = panelPaso(false);
      t.igual(primero.fase, FASES.BUSQUEDA);
      t.igual(primero.micropalabra, 'En_PC · Ld_MAR');
      const fin = hastaHlt(true);
      t.igual(fin.ax, '0Ch');
      t.igual(/PASS/.test(panelVerificar().mensaje), true);
    });
    t.prueba('el teclado recibe un carácter y rechaza textos de más de uno', () => {
      Perifericos.teclado.reiniciar();
      t.igual(/cola del teclado \(1 \/ 8\)/.test(panelEncolarTecla('A').mensaje), true);
      t.lanzaError(() => panelEncolarTecla('AB'));
      Perifericos.teclado.reiniciar();
    });
    t.prueba('un programa inexistente o una hoja desconocida dan un error claro', () => {
      t.lanzaError(() => panelCargarPrograma('No existe'));
      t.lanzaError(() => panelCargarPrograma(''));
      t.lanzaError(() => panelIrAHoja('Hoja inventada'));
      t.igual(panelIrAHoja(HOJAS.CPU), HOJAS.CPU);
    });
    t.prueba('el editor abre la ventana CRUD si existe o lleva a la hoja Código', () => {
      // En la hoja real abrirEditorCrud muestra una ventana: durante la prueba se reemplaza por un doble.
      const original = globalThis.abrirEditorCrud;
      let abierta = false;
      globalThis.abrirEditorCrud = () => { abierta = true; };
      try {
        t.igual(typeof panelAbrirEditor(), 'string');
        t.igual(abierta, typeof original === 'function');
      } finally {
        globalThis.abrirEditorCrud = original;
      }
    });
  } finally {
    celdaRetardo.setValue(retardoOriginal);
    TablaMarcos.rango_().offset(0, 0, 16, 5).setValues(tablaAntes);
    ManejadorFallos.guardarEstado_(fallosAntes);
    swapAntes.forEach((bytes, vpn) => Swap.escribirPagina(vpn, bytes));
    if (catalogoAntes) props.setProperty(ProgramasCatalogo.CLAVE, catalogoAntes);
    else props.deleteProperty(ProgramasCatalogo.CLAVE);
    Cache.reiniciar();
    MMU.activarMemoriaVirtual(virtualAntes);
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    Perifericos.teclado.reiniciar();
    Simulacion.reiniciar();
  }
  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasCompilador.gs
// ======================================================================
/**
 * pruebas/PruebasCompilador.gs
 * Pruebas del compilador de alto nivel (léxico, sintaxis, generación de
 * código y errores) y de la traza de la línea en ejecución.
 * Restaura la RAM y las columnas de la hoja Código al terminar.
 */

function probarCompilador() {
  mostrarReporte_([suiteCompilador_()]);
}

/** Programa de prueba: multiplicación 5 × 3 en alto nivel. */
const PROGRAMA_PRUEBA_ALTO = [
  '// res = a × b',
  'var a = 5',
  'var b = 3',
  'var res = 0',
  'mientras b != 0 {',
  '  res = res + a',
  '  b = b - 1',
  '}'
];

function suiteCompilador_() {
  const t = crearSuite_('Compilador y traza');
  const codigo = lineas => GeneradorCodigo.generar(ParserAlto.analizar(LexerAlto.tokenizar(lineas)))
    .map(l => l.texto).filter(x => x.charAt(0) !== '.' && x.indexOf(' DB ') === -1);
  const color = c => String(c).toLowerCase();

  // ── Léxico y sintaxis ──
  t.prueba('léxico: palabras clave, identificadores, números y operadores', () => {
    const tk = LexerAlto.tokenizar(['mientras b != 0 { // comentario']);
    t.igual(tk.map(x => x.tipo + ':' + x.texto).join(' '), 'CLAVE:mientras ID:b SIMBOLO:!= NUM:0 SIMBOLO:{');
  });
  t.prueba('sintaxis: la multiplicación produce un AST con declaraciones y un bucle', () => {
    const ast = ParserAlto.analizar(LexerAlto.tokenizar(PROGRAMA_PRUEBA_ALTO));
    t.igual(ast.cuerpo.map(s => s.tipo).join(','), 'Declaracion,Declaracion,Declaracion,Mientras');
    t.igual(ast.cuerpo[3].cuerpo.length, 2);
    t.igual(ast.cuerpo[3].condicion.op, '!=');
  });

  // ── Generación de código ──
  t.prueba('x = a + 3 → LOAD, ADD inmediato, STORE', () => {
    t.igual(codigo(['var a = 1', 'var x = 0', 'x = a + 3']).join(' | '),
      'LOAD AX, [a] | ADD AX, 3 | STORE [x], AX | HLT');
  });
  t.prueba('x = a - b usa BX como temporal', () => {
    t.igual(codigo(['var a = 9', 'var b = 4', 'var x = 0', 'x = a - b']).join(' | '),
      'LOAD AX, [a] | LOAD BX, [b] | SUB AX, BX | STORE [x], AX | HLT');
  });
  t.prueba('mientras con != sale del bucle con JZ y vuelve con JMP', () => {
    const c = codigo(['var i = 2', 'mientras i != 0 {', 'i = i - 1', '}']);
    t.igual(c[0], '_m1: LOAD AX, [i]');
    t.igual(c[2], 'JZ _f1');
    t.igual(c[c.length - 3], 'JMP _m1');
    t.igual(c[c.length - 2], '_f1:');
  });
  t.prueba('si con == salta el bloque con JNZ', () => {
    const c = codigo(['var x = 1', 'si x == 1 {', 'x = 7', '}']);
    t.igual(c[2], 'JNZ _s1');
  });

  // ── Errores ──
  t.prueba('CX y DX son nombres reservados en el lenguaje de alto nivel', () => {
    ['cx', 'DX'].forEach(n => {
      const r = Compilador.compilar(['var ' + n + ' = 1']);
      t.igual(r.ok, false);
      t.igual(r.errores[0].mensaje.indexOf('reservado') !== -1, true);
    });
  });
  t.prueba('errores con número de línea: variable no declarada, falta "}", reservado y fuera de rango', () => {
    const e1 = Compilador.compilar(['var a = 1', 'b = a']);
    t.igual(e1.ok, false); t.igual(e1.errores[0].linea, 2);
    t.igual(Compilador.compilar(['var a = 1', 'mientras a != 0 {', 'a = a - 1']).ok, false);
    t.igual(Compilador.compilar(['var add = 1']).ok, false);
    t.igual(Compilador.compilar(['var a = 300']).errores[0].linea, 1);
  });

  // ── Integración: compilar, ejecutar y trazar ──
  const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
  const respaldoRam = Memoria.volcar();
  const respaldoB = hoja.getRange(4, 2, 100, 1).getDisplayValues();
  const respaldoE = hoja.getRange(4, 5, 100, 1).getDisplayValues();
  const compilarPrueba = () => {
    hoja.getRange(4, 2, 100, 1).clearContent();
    hoja.getRange(4, 2, PROGRAMA_PRUEBA_ALTO.length, 1).setValues(PROGRAMA_PRUEBA_ALTO.map(l => [l]));
    return Simulacion.compilar();
  };
  try {
    t.prueba('compilar escribe el ensamblador en la columna E y 5 × 3 da 15', () => {
      const r = compilarPrueba();
      t.igual(r.ok, true);
      t.igual(hoja.getRange(4, 5).getDisplayValue(), '.data');
      UnidadControl.ejecutarHastaDetener();
      t.igual(Memoria.leer(0x82), 15);
    });
    t.prueba('traza: se resaltan la línea de ensamblador y la de alto nivel en ejecución', () => {
      compilarPrueba();   // recarga: la prueba anterior dejó b = 0 en memoria
      // Instrucciones 1–3: LOAD, CMP, JZ (no salta). La 4.ª y la 5.ª vienen de "res = res + a" (línea 6)
      for (let i = 0; i < 4; i++) Simulacion.instruccion();
      Simulacion.paso();
      const lineas = Traza.lineasDe(UnidadControl.cargarEstado_().dirInstruccion);
      t.igual(lineas.alto, 6);
      t.igual(color(hoja.getRange(3 + lineas.alto, 2).getBackground()), color(COLORES.ACTIVO));
      t.igual(color(hoja.getRange(3 + lineas.ensamblador, 5).getBackground()), color(COLORES.ACTIVO));
    });
    t.prueba('compilar un programa con errores no lo carga y marca la línea en rojo', () => {
      hoja.getRange(4, 2, 100, 1).clearContent();
      hoja.getRange(4, 2, 2, 1).setValues([['var a = 1'], ['a = = 2']]);
      const r = Simulacion.compilar();
      t.igual(r.ok, false);
      t.igual(color(hoja.getRange(5, 2).getBackground()), color(COLOR_ERROR));
    });
  } finally {
    hoja.getRange(4, 2, 100, 1).setValues(respaldoB);
    hoja.getRange(4, 5, 100, 1).setValues(respaldoE);
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    Traza.guardarMapaAlto(null);
    Simulacion.reiniciar();
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasEnsamblador.gs
// ======================================================================
/**
 * pruebas/PruebasEnsamblador.gs
 * Pruebas del ensamblador. Casi todas son puras (Ensamblador.ensamblar no toca
 * la hoja); la última carga un programa en la RAM y la restaura al final.
 */

function probarEnsamblador() {
  mostrarReporte_([suiteEnsamblador_()]);
}

/** Multiplicación por sumas sucesivas: res = a × b (usada también en las pruebas del CPU). */
const PROGRAMA_PRUEBA_MULTIPLICACION = [
  '.data',
  'a    DB 5',
  'b    DB 3',
  'res  DB 0',
  '.code',
  '       MOV AX, 0',
  '       STORE [res], AX',
  'bucle: LOAD BX, [b]',
  '       CMP BX, 0',
  '       JZ fin',
  '       DEC BX',
  '       STORE [b], BX',
  '       LOAD AX, [res]',
  '       LOAD BX, [a]',
  '       ADD AX, BX',
  '       STORE [res], AX',
  '       JMP bucle',
  'fin:   HLT'
];

function suiteEnsamblador_() {
  const t = crearSuite_('Ensamblador');
  const bytes = (res, desde, n) => res.memoria.slice(desde, desde + n).map(UtilMemoria.aHex).join(' ');

  // ── Léxico ──
  t.prueba('números: 15, 0x0F, 0Fh y -1', () => {
    t.igual(LexerEnsamblador.parsearNumero('15'), 15);
    t.igual(LexerEnsamblador.parsearNumero('0x0F'), 15);
    t.igual(LexerEnsamblador.parsearNumero('0Fh'), 15);
    t.igual(LexerEnsamblador.parsearNumero('-1'), 255);
    t.igual(LexerEnsamblador.parsearNumero('300'), null);
  });
  t.prueba('tokenizar ignora comentarios y clasifica cada palabra', () => {
    const tk = LexerEnsamblador.tokenizar('bucle: ADD AX, [x] ; suma', 1);
    t.igual(tk.map(x => x.tipo).join(' '), 'ETIQUETA MNEMONICO REGISTRO , [ IDENT ]');
  });

  // ── Generación de código ──
  t.prueba('MOV AX, 5 / ADD AX, BX / HLT → 10 05 21 00', () => {
    const r = Ensamblador.ensamblar(['MOV AX, 5', 'ADD AX, BX', 'HLT']);
    t.igual(r.ok, true);
    t.igual(bytes(r, 0, 4), '10 05 21 00');
  });
  t.prueba('CX y DX: MOV CX, 5 / MOV DX, 7 / ADD CX, DX / HLT → 18 05 19 07 8B 00', () => {
    const r = Ensamblador.ensamblar(['MOV CX, 5', 'MOV DX, 7', 'ADD CX, DX', 'HLT']);
    t.igual(r.ok, true);
    t.igual(bytes(r, 0, 6), '18 05 19 07 8B 00');
  });
  t.prueba('CX y DX: INC, DEC, CMP, LOAD y STORE se ensamblan', () => {
    const r = Ensamblador.ensamblar(['.data', 'x DB 9', '.code', 'LOAD CX, [x]', 'INC CX', 'DEC DX', 'CMP CX, 3', 'STORE [x], DX', 'HLT']);
    t.igual(r.ok, true);
    t.igual(bytes(r, 0, 9), '1A 80 60 63 68 03 1D 80 00');
  });
  t.prueba('CX y DX se escriben en minúsculas y no se pueden usar como nombre de variable', () => {
    t.igual(Ensamblador.ensamblar(['mov cx, 1', 'HLT']).ok, true);
    t.igual(Ensamblador.ensamblar(['.data', 'cx DB 1', '.code', 'HLT']).ok, false);
  });
  t.prueba('instrucciones que no existen con CX/DX dan error con número de línea', () => {
    const r = Ensamblador.ensamblar(['HLT', 'AND CX, 1']);
    t.igual(r.ok, false);
    t.igual(r.errores[0].linea, 2);
  });
  t.prueba('salto hacia adelante: JMP fin se resuelve en la segunda pasada', () => {
    const r = Ensamblador.ensamblar(['JMP fin', 'MOV AX, 1', 'fin: HLT']);
    t.igual(r.ok, true);
    t.igual(bytes(r, 0, 5), '40 04 10 01 00');
  });
  t.prueba('variables en .data desde 80h y acceso con [ ]', () => {
    const r = Ensamblador.ensamblar(['.data', 'x DB 7', 'y DB 0x10', '.code', 'LOAD AX, [x]', 'STORE [y], BX', 'HLT']);
    t.igual(r.ok, true);
    t.igual(bytes(r, 0x80, 2), '07 10');
    t.igual(bytes(r, 0, 5), '14 80 17 81 00');
    t.igual(r.simbolos.length, 2);
  });
  t.prueba('el listado tiene dirección, bytes y fuente de cada instrucción', () => {
    const r = Ensamblador.ensamblar(['MOV AX, 5', 'HLT']);
    t.igual(r.listado.length, 2);
    t.igual(r.listado[1].direccion, 2);
    t.igual(r.listado[0].fuente, 'MOV AX, 5');
  });
  t.prueba('programa de multiplicación: 23 bytes sin errores', () => {
    const r = Ensamblador.ensamblar(PROGRAMA_PRUEBA_MULTIPLICACION);
    t.igual(r.ok, true);
    const codigo = r.listado.filter(l => l.direccion <= MAPA_MEMORIA.CODIGO_FIN);
    const ultimo = codigo[codigo.length - 1];
    t.igual(ultimo.direccion + ultimo.bytes.length, 23);
    t.igual(r.listado.length - codigo.length, 3);
  });

  // ── Errores ──
  t.prueba('mnemónico desconocido informa la línea', () => {
    const r = Ensamblador.ensamblar(['MOV AX, 1', 'FOO AX']);
    t.igual(r.ok, false);
    t.igual(r.errores[0].linea, 2);
  });
  t.prueba('operandos no válidos (MOV AX sin dato)', () => {
    t.igual(Ensamblador.ensamblar(['MOV AX']).ok, false);
  });
  t.prueba('símbolo no definido y etiqueta duplicada', () => {
    t.igual(Ensamblador.ensamblar(['JMP nada']).ok, false);
    t.igual(Ensamblador.ensamblar(['a: HLT', 'a: HLT']).ok, false);
  });
  t.prueba('número fuera de 8 bits', () => {
    t.igual(Ensamblador.ensamblar(['MOV AX, 300']).ok, false);
  });

  // ── Integración con la hoja ──
  const respaldo = Memoria.volcar();
  try {
    t.prueba('cargarEnMemoria escribe código y datos en la RAM', () => {
      const r = Ensamblador.ensamblar(PROGRAMA_PRUEBA_MULTIPLICACION);
      Ensamblador.cargarEnMemoria(r);
      t.igual(Memoria.leer(0x00), 0x10);
      t.igual(Memoria.leer(0x80), 5);
      t.igual(Memoria.leer(0x81), 3);
    });
  } finally {
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldo));
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasFallosPagina.gs
// ======================================================================

/**
 * PruebasFallosPagina.gs
 * Issue #13: Page Fault y reintento de microoperaciones.
 */

function probarFallosPagina() {
  mostrarReporte_([suiteFallosPagina_()]);
}

function suiteFallosPagina_() {
  const t = crearSuite_('Page Fault');

  const tabla = TablaMarcos.rango_();
  const respaldoTabla = tabla.getValues();
  const respaldoRam = Memoria.volcar();
  const respaldoSwap0 = Swap.leerPagina(0);
  const respaldoSwap2 = Swap.leerPagina(2);
  const modoAnterior = MMU.estaActiva();
  const propiedades = PropertiesService.getDocumentProperties();

const historialAnterior = propiedades.getProperty(
  ManejadorFallos.CLAVE_ESTADO
);

const politicaAnterior = ManejadorFallos.politica();

  const ss = SpreadsheetApp.getActive();
  const hojaTabla = ss.getSheetByName(HOJAS.TABLA_MARCOS);
  const hojaLog = ss.getSheetByName(HOJAS.LOG);

  const respaldoPanel = hojaTabla.getRange('G16:H18').getValues();
  const respaldoLog = hojaLog.getRange('G16:J17').getValues();
  const rangoColores = hojaTabla.getRange(4, 2, 16, 4);
  const respaldoColores = rangoColores.getBackgrounds();

  
  const contadores = hojaTabla.getRange('H23:H25');
  const respaldoContadores = contadores.getValues();
  const coloresRam = UtilMemoria.rangoMatriz();
  const respaldoColoresRam = coloresRam.getBackgrounds();


  function limpiarEscenario() {
    const filas = [];

    for (let vpn = 0; vpn < 16; vpn++) {
      filas.push([
        vpn,
        vpn === 15 ? 1 : 0,
        vpn === 15 ? 7 : '',
        0,
        0
      ]);
    }

    tabla.setValues(filas);
    ManejadorFallos.reiniciar();
    MMU.activarMemoriaVirtual(false);
    Cache.reiniciar();
  }

  try {
    t.prueba('Detecta una pagina ausente', () => {
      limpiarEscenario();

      const r = MMU.traducir(0x45);
      t.igual(r.vpn, 2);
      t.igual(r.presente, false);
      t.igual(r.dirFisica, null);
    });

    t.prueba('Carga 32 bytes desde Swap a RAM', () => {
      limpiarEscenario();

      const bytes = Array.from(
        { length: 32 },
        (_, i) => (i * 7) & 255
      );

      Swap.escribirPagina(2, bytes);

      const r = MMU.manejarFalloDePagina(2);

      t.igual(r.pfnAsignado, 0);
      t.igual(Memoria.leer(0), bytes[0]);
      t.igual(Memoria.leer(31), bytes[31]);
      t.igual(TablaMarcos.obtener(2).presente, 1);
      t.igual(TablaMarcos.obtener(2).pfn, 0);
    });

    t.prueba('No vuelve a cargar una pagina presente', () => {
      limpiarEscenario();

      Swap.escribirPagina(2, new Array(32).fill(34));
      MMU.manejarFalloDePagina(2);

      Memoria.escribir(0, 0xAA);
      MMU.manejarFalloDePagina(2);

      t.igual(Memoria.leer(0), 0xAA);
    });

    t.prueba('Asigna marcos libres diferentes', () => {
      limpiarEscenario();

      const a = MMU.manejarFalloDePagina(1);
      const b = MMU.manejarFalloDePagina(2);

      t.igual(a.pfnAsignado, 0);
      t.igual(b.pfnAsignado, 1);
      t.igual(TablaMarcos.obtener(15).pfn, 7);
    });

    
    t.prueba('Reemplaza una pagina cuando la RAM esta llena', () => {
      limpiarEscenario();

      for (let i = 0; i < 7; i++) {
        TablaMarcos.actualizar(i, {
          presente: 1,
          pfn: i
        });
      }

      const r = MMU.manejarFalloDePagina(10);

      t.igual(r.victima, 0);
      t.igual(r.pfnAsignado, 0);
      t.igual(TablaMarcos.obtener(0).presente, 0);
      t.igual(TablaMarcos.obtener(10).presente, 1);
      t.igual(TablaMarcos.obtener(10).pfn, 0);
      t.igual(TablaMarcos.obtener(15).pfn, 7);
    });


    t.prueba('Registra y resalta el Page Fault', () => {
      limpiarEscenario();

      MMU.manejarFalloDePagina(2);

      t.igual(
        hojaLog.getRange('G17').getValue(),
        'PAGE FAULT'
      );

      t.igual(
        hojaLog.getRange('H17').getValue(),
        2
      );

      t.igual(
        hojaTabla.getRange('B6').getBackground(),
        '#ffcdd2'
      );
    });

    t.prueba('Reintenta sin avanzar el PC', () => {
      limpiarEscenario();

      const programa = Ensamblador.ensamblar([
        'MOV AX, 7',
        'HLT'
      ]);

      if (!programa.ok) {
        throw new Error('No se pudo ensamblar');
      }

      Swap.escribirPagina(
        0,
        programa.memoria.slice(0, 32)
      );

      MMU.activarMemoriaVirtual(true);
      UnidadControl.reiniciar();

      // Primer paso: MAR <- PC.
      UnidadControl.paso();
      const pcAntes = Registros.leer('PC');

      // Segundo paso: Page Fault al leer RAM.
      const fallo = UnidadControl.paso();

      t.igual(fallo.falloPagina, true);
      t.igual(Registros.leer('PC'), pcAntes);
      t.igual(TablaMarcos.obtener(0).presente, 1);

      // Tercer paso: reintento de la misma lectura.
      const reintento = UnidadControl.paso();

      t.igual(reintento.microop.origen, 'RAM');
      t.igual(Registros.leer('PC'), pcAntes);
      t.igual(
        Registros.leer('MDR'),
        programa.memoria[0]
      );

      // Continuar hasta ejecutar HLT.
      UnidadControl.ejecutarHastaDetener();

      t.igual(Registros.leer('AX'), 7);
      t.igual(UnidadControl.estaDetenido(), true);
    });

  } finally {
    MMU.activarMemoriaVirtual(false);

    tabla.setValues(respaldoTabla);
    UtilMemoria.rangoMatriz().setValues(
      UtilMemoria.aMatriz(respaldoRam)
    );

    Swap.escribirPagina(0, respaldoSwap0);
    Swap.escribirPagina(2, respaldoSwap2);

    hojaTabla.getRange('G16:H18')
      .setValues(respaldoPanel);

    hojaLog.getRange('G16:J17')
      .setValues(respaldoLog);

    rangoColores.setBackgrounds(respaldoColores);

    contadores.setValues(respaldoContadores);
    coloresRam.setBackgrounds(respaldoColoresRam);

    Cache.reiniciar();
    UnidadControl.reiniciar();

    if (historialAnterior === null) {
  propiedades.deleteProperty(ManejadorFallos.CLAVE_ESTADO);
} else {
  propiedades.setProperty(
    ManejadorFallos.CLAVE_ESTADO,
    historialAnterior
  );
}

ManejadorFallos.seleccionarPolitica(politicaAnterior);
    MMU.activarMemoriaVirtual(modoAnterior);
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasISA.gs
// ======================================================================
/**
 * pruebas/PruebasISA.gs
 * Pruebas de la tabla de instrucciones: unicidad, búsquedas y formato.
 */

function probarISA() {
  mostrarReporte_([suiteISA_()]);
}

function suiteISA_() {
  const t = crearSuite_('ISA');

  t.prueba('no hay opcodes ni firmas repetidas', () => t.igual(ISA.validar(), true));
  t.prueba('incluye todas las instrucciones mínimas del enunciado', () => {
    ['MOV', 'LOAD', 'STORE', 'ADD', 'SUB', 'INC', 'DEC', 'CMP', 'JMP', 'JZ', 'JNZ', 'HLT'].forEach(m => {
      if (!TABLA_ISA.some(e => e.mnemonico === m)) throw new Error('falta ' + m);
    });
  });
  t.prueba('porOpcode(20h) es ADD AX, inm de 2 bytes', () => {
    const e = ISA.porOpcode(0x20);
    t.igual(e.mnemonico, 'ADD'); t.igual(e.operandos, 'AX, inm'); t.igual(e.bytes, 2);
  });
  t.prueba('porOpcode de un código inexistente devuelve null', () => t.igual(ISA.porOpcode(0xFF), null));
  t.prueba('porFirma encuentra cada modo', () => {
    t.igual(ISA.porFirma('MOV', ['AX', 'BX']).opcode, 0x12);
    t.igual(ISA.porFirma('LOAD', ['AX', 'MEM']).opcode, 0x14);
    t.igual(ISA.porFirma('STORE', ['MEM', 'BX']).opcode, 0x17);
    t.igual(ISA.porFirma('INC', ['BX']).opcode, 0x29);
    t.igual(ISA.porFirma('JNZ', ['DIR']).opcode, 0x42);
    t.igual(ISA.porFirma('HLT', []).opcode, 0x00);
  });
  t.prueba('formatear arma el texto con el operando', () => {
    t.igual(ISA.formatear(ISA.porOpcode(0x20), 5), 'ADD AX, 05h');
    t.igual(ISA.formatear(ISA.porOpcode(0x16), 0x80), 'STORE [80h], AX');
    t.igual(ISA.formatear(ISA.porOpcode(0x40), 0x06), 'JMP 06h');
    t.igual(ISA.formatear(ISA.porOpcode(0x00)), 'HLT');
  });
  t.prueba('la ISA tiene 101 variantes contando las ocho de E/S y NOP', () => {
    t.igual(TABLA_ISA_PARCIAL1_.length, 37);
    t.igual(TABLA_ISA.length, 101);
  });
  t.prueba('NOP existe (opcode 01h, 1 byte, sin operandos)', () => {
    const nop = ISA.porFirma('NOP', []);
    t.igual(nop.opcode, 0x01);
    t.igual(nop.bytes, 1);
    t.igual(ISA.formatear(nop), 'NOP');
  });
  t.prueba('la ISA cubre los 13 mnemónicos que exige el enunciado del Final', () => {
    ['MOV', 'ADD', 'SUB', 'INC', 'DEC', 'CMP', 'JMP', 'JZ', 'JNZ', 'IN', 'OUT', 'HLT', 'NOP'].forEach(m => {
      if (!TABLA_ISA.some(e => e.mnemonico === m)) throw new Error('falta ' + m);
    });
  });
  t.prueba('los opcodes del Parcial 1 no cambiaron', () => {
    TABLA_ISA_PARCIAL1_.forEach(e => t.igual(ISA.porOpcode(e.opcode), e));
    t.igual(ISA.porFirma('MOV', ['AX', 'BX']).opcode, 0x12);
    t.igual(ISA.porFirma('ADD', ['AX', 'BX']).opcode, 0x21);
    t.igual(ISA.porFirma('CMP', ['BX', 'AX']).opcode, 0x2F);
  });
  t.prueba('CX y DX tienen MOV, ADD, SUB, CMP, INC y DEC', () => {
    ['CX', 'DX'].forEach(r => {
      ['MOV', 'ADD', 'SUB', 'CMP'].forEach(m => {
        if (!ISA.porFirma(m, [r, 'INM'])) throw new Error('falta ' + m + ' ' + r + ', inm');
        ['AX', 'BX', 'CX', 'DX'].filter(o => o !== r).forEach(o => {
          if (!ISA.porFirma(m, [r, o])) throw new Error('falta ' + m + ' ' + r + ', ' + o);
          if (!ISA.porFirma(m, [o, r])) throw new Error('falta ' + m + ' ' + o + ', ' + r);
        });
      });
      ['INC', 'DEC'].forEach(m => { if (!ISA.porFirma(m, [r])) throw new Error('falta ' + m + ' ' + r); });
      if (!ISA.porFirma('LOAD', [r, 'MEM'])) throw new Error('falta LOAD ' + r);
      if (!ISA.porFirma('STORE', ['MEM', r])) throw new Error('falta STORE ' + r);
    });
  });
  t.prueba('opcodes nuevos: MOV CX,inm=18h · INC DX=61h · MOV CX,AX=78h · ADD DX,CX=8Eh · CMP AX,DX=A3h', () => {
    t.igual(ISA.porFirma('MOV', ['CX', 'INM']).opcode, 0x18);
    t.igual(ISA.porFirma('INC', ['DX']).opcode, 0x61);
    t.igual(ISA.porFirma('MOV', ['CX', 'AX']).opcode, 0x70 + 4 * 2 + 0);
    t.igual(ISA.porFirma('ADD', ['DX', 'CX']).opcode, 0x80 + 4 * 3 + 2);
    t.igual(ISA.porFirma('CMP', ['AX', 'DX']).opcode, 0xA0 + 4 * 0 + 3);
  });
  t.prueba('IN y OUT ensamblan para los cuatro registros en el rango de E/S', () => {
    ['AX', 'BX', 'CX', 'DX'].forEach((reg, i) => {
      const r = Ensamblador.ensamblar(['IN ' + reg + ', [KBD]', 'OUT [LCD], ' + reg, 'HLT']);
      t.igual(r.ok, true);
      t.igual(r.memoria.slice(0, 5).join(','), [0x50 + i, 0xF0, 0x54 + i, 0xF8, 0].join(','));
    });
    for (let op = 0x58; op <= 0x5F; op++) t.igual(ISA.porOpcode(op), null);
  });

  t.prueba('los puertos incorrectos se rechazan con numero de linea', () => {
    ['IN AX, [LCD]', 'OUT [KBD], AX', 'IN AX, KBD'].forEach(linea => {
      const r = Ensamblador.ensamblar(['.code', linea]);
      t.igual(r.ok, false);
      t.igual(r.errores[0].linea, 2);
    });
  });
  t.prueba('formatear con CX y DX', () => {
    t.igual(ISA.formatear(ISA.porFirma('MOV', ['CX', 'INM']), 5), 'MOV CX, 05h');
    t.igual(ISA.formatear(ISA.porFirma('STORE', ['MEM', 'DX']), 0x80), 'STORE [80h], DX');
    t.igual(ISA.formatear(ISA.porFirma('ADD', ['DX', 'CX'])), 'ADD DX, CX');
  });
  t.prueba('la tabla se escribe completa y ordenada por opcode en la hoja ISA', () => {
    ISA.escribirEnHoja();
    const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.ISA);
    t.igual(hoja.getRange(3, 1).getDisplayValue(), '00');
    t.igual(hoja.getRange(2 + TABLA_ISA.length, 1).getDisplayValue(), UtilMemoria.aHex(TABLA_ISA[TABLA_ISA.length - 1].opcode));
    t.igual(hoja.getRange(3 + TABLA_ISA.length, 1).getDisplayValue(), '');
    for (let i = 1; i < TABLA_ISA.length; i++) if (TABLA_ISA[i].opcode <= TABLA_ISA[i - 1].opcode) throw new Error('desordenada en ' + i);
  });
  t.prueba('toda operación de ALU usada en la ISA existe en la ALU', () => {
    TABLA_ISA.filter(e => e.alu).forEach(e => {
      if (!OPERACIONES_ALU[e.alu]) throw new Error(e.alu + ' no existe en ALU_OPS');
    });
  });

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasIdentidad.gs
// ======================================================================
/**
 * pruebas/PruebasIdentidad.gs
 * Tarea 1-8: identidad del equipo, leyenda de colores y controles
 * PASO / EJECUTAR / PAUSA / REINICIAR con todos los módulos (MMU, caché,
 * teclado, LCD, buses). Restaura RAM, CPU y periféricos al terminar.
 */

function probarIdentidad() {
  mostrarReporte_([suiteIdentidad_()]);
}

function suiteIdentidad_() {
  const t = crearSuite_('Identidad y controles');
  const ss = SpreadsheetApp.getActive();
  const minus = c => String(c).toLowerCase();
  const respaldoRam = Memoria.volcar();
  const instruccionOriginal = Simulacion.instruccion;

  // Programa que usa todos los módulos: teclado (IN), MMU + caché (LOAD/STORE
  // en el segmento de datos), ALU con los 4 registros, LCD (OUT) y saltos.
  const PROGRAMA = ['.data', 'n DB 3', 'r DB 0', '.code',
    'IN AX, [KBD]', 'LOAD CX, [n]', 'MOV DX, 0',
    'vuelta: ADD DX, 2', 'DEC CX', 'JNZ vuelta',
    'STORE [r], DX', 'MOV BX, AX', 'OUT [LCD], BX', 'HLT'];
  const cargar = () => {
    const r = Ensamblador.ensamblar(PROGRAMA);
    if (!r.ok) throw new Error('no ensambla: ' + r.errores[0].mensaje);
    Ensamblador.cargarEnMemoria(r);
    Simulacion.reiniciar();
    Perifericos.teclado.reiniciar();
    Perifericos.teclado.encolar('T');
  };
  const comprobarResultado = () => {
    t.igual(Registros.leer('DX'), 6);
    t.igual(Registros.leer('BX'), 0x54);                       // 'T'
    t.igual(AccesoMemoria.leer(0x81, 'D').valor, 6);
    t.igual(Perifericos.lcd.texto().charAt(0), 'T');
  };

  try {
    // ── Identidad ──
    t.prueba('la portada (hoja Inicio) muestra el nombre del equipo y sus integrantes', () => {
      const hoja = ss.getSheetByName(HOJAS.INICIO);
      t.igual(hoja !== null, true);
      t.igual(hoja.getRange('F2').getValue(), 'LOS TIGRIS');
      const integrantes = hoja.getRange(7, 6, 3, 1).getValues().map(f => f[0]).join(' ');
      EQUIPO.INTEGRANTES.forEach(n => t.igual(integrantes.indexOf(n) >= 0, true));
    });
    t.prueba('la hoja CPU muestra el nombre del equipo', () => {
      t.igual(/LOS TIGRIS/.test(ss.getSheetByName(HOJAS.CPU).getRange('P1').getValue()), true);
    });

    // ── Leyenda ──
    t.prueba('leyenda de colores en la portada: cada fila pintada con su color', () => {
      const hoja = ss.getSheetByName(HOJAS.INICIO);
      const fila0 = 12 + GUIA_CONTROLES.length + 4;
      LEYENDA_COLORES.forEach((l, i) => {
        t.igual(hoja.getRange(fila0 + i, 6).getValue(), l[1]);
        t.igual(minus(hoja.getRange(fila0 + i, 6).getBackground()), minus(l[0]));
      });
    });
    t.prueba('leyenda compacta en la hoja CPU, debajo de los controles', () => {
      const hoja = ss.getSheetByName(HOJAS.CPU);
      const fila = FILA_PRIMER_CONTROL + CONTROLES.length + 7;
      t.igual(hoja.getRange(fila, COL_CONTROLES).getValue(), 'LEYENDA DE COLORES');
      t.igual(minus(hoja.getRange(fila + 1, COL_CONTROLES).getBackground()), minus(LEYENDA_COLORES[0][0]));
    });
    t.prueba('la leyenda usa los mismos colores que el simulador', () => {
      const colores = LEYENDA_COLORES.map(l => minus(l[0]));
      [COLORES.ACTIVO, COLORES.ORIGEN, COLORES.SEG_CODIGO, COLORES.SEG_DATOS, COLORES.ENTRADA,
        COLORES_BUSES.CONDUCE, COLORES_BUSES.HIGH_Z].forEach(c => t.igual(colores.indexOf(minus(c)) >= 0, true));
    });

    // ── Controles con todos los módulos ──
    t.prueba('existen los controles PASO, INSTRUCCIÓN, EJECUTAR, PAUSA y REINICIAR', () => {
      const etiquetas = CONTROLES.map(c => c.etiqueta).join(' ');
      ['PASO', 'INSTRUCCIÓN', 'EJECUTAR', 'PAUSA', 'REINICIAR'].forEach(n => t.igual(etiquetas.indexOf(n) >= 0, true));
    });
    t.prueba('PASO: avanza una micro-operación y actualiza log y buses', () => {
      cargar();
      const r = Simulacion.paso();
      t.igual(r.paso, 1);
      t.igual(Registros.leerTexto('RELOJ'), '1');
      t.igual(LogMicroops.leerFila(1)[5], 'En_PC · Ld_MAR');
      t.igual(VistaBuses.celdaLinea('INTERNO').getValue(), 'PC → MAR');
    });
    t.prueba('EJECUTAR: corre hasta HLT pasando por teclado, MMU, caché, ALU y LCD', () => {
      cargar();
      const antes = Cache.contadores();
      const r = Controles.ejecutarContinuo();
      t.igual(r.motivo, 'hlt');
      t.igual(r.detenido, true);
      comprobarResultado();
      const despues = Cache.contadores();
      const accesos = c => c.L1I.h + c.L1I.m + c.L1D.h + c.L1D.m;
      t.igual(accesos(despues) > accesos(antes), true);
    });
    t.prueba('PAUSA: detiene EJECUTAR y EJECUTAR continúa hasta HLT', () => {
      cargar();
      let llamadas = 0;
      Simulacion.instruccion = function () {
        const r = instruccionOriginal.call(Simulacion);
        if (++llamadas === 2) Controles.pausar();               // el usuario marca PAUSA
        return r;
      };
      const r1 = Controles.ejecutarContinuo();
      t.igual(r1.motivo, 'pausa');
      t.igual(r1.detenido, false);
      t.igual(llamadas, 2);
      Simulacion.instruccion = instruccionOriginal;
      const r2 = Controles.ejecutarContinuo();
      t.igual(r2.motivo, 'hlt');
      comprobarResultado();
    });
    t.prueba('REINICIAR: CPU, log y buses en reposo; el programa se vuelve a ejecutar igual', () => {
      Simulacion.reiniciar();
      t.igual(Registros.leer('PC'), 0);
      t.igual(Registros.leer('DX'), 0);
      t.igual(UnidadControl.estaDetenido(), false);
      t.igual(LogMicroops.leerFila(1)[0], '');
      t.igual(VistaBuses.celdaBit('En_PC').getValue(), '0');
      Perifericos.teclado.encolar('T');
      t.igual(Controles.ejecutarContinuo().motivo, 'hlt');
      comprobarResultado();
    });
    t.prueba('las casillas de la hoja CPU disparan su control (PASO) y escriben el mensaje', () => {
      cargar();
      const hoja = ss.getSheetByName(HOJAS.CPU);
      const indicePaso = CONTROLES.findIndex(c => c.etiqueta.indexOf('PASO') >= 0);
      Controles.atender({ range: hoja.getRange(FILA_PRIMER_CONTROL + indicePaso, COL_CONTROLES), value: 'TRUE' });
      t.igual(Registros.leerTexto('RELOJ'), '1');
      t.igual(String(ss.getRangeByName(NOMBRES.MENSAJE_CONTROL).getValue()).length > 0, true);
    });
  } finally {
    Simulacion.instruccion = instruccionOriginal;
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    Simulacion.reiniciar();
    Perifericos.teclado.reiniciar();
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasIntegracionFinal.gs
// ======================================================================
/**
 * pruebas/PruebasIntegracionFinal.gs
 * Tarea 1-10: integración final. Reúne en "Ejecutar todas" las pruebas de
 * caché y E/S que eran funciones sueltas (Integrante 3) y corre los 3
 * programas del catálogo de principio a fin hasta HLT, con MMU, caché,
 * teclado y LCD funcionando juntos.
 *
 * Se ejecuta aparte de "Ejecutar todas" (menú Pruebas → Integración final)
 * para que ninguna de las dos ejecuciones se acerque al límite de 6 minutos
 * de Apps Script. El catálogo carga sus propios programas en memoria virtual. Antes guarda el estado de la memoria virtual (tabla de
 * marcos, Swap, contadores de fallos, RAM y modo de la MMU) y al terminar lo
 * restaura, así "Ejecutar todas" se puede correr varias veces seguidas.
 */

function probarIntegracionFinal() {
  mostrarReporte_([suiteIntegracionFinal_()]);
}

function suiteIntegracionFinal_() {
  const t = crearSuite_('Integración final');
  const virtualAntes = MMU.estaActiva();
  const tablaAntes = TablaMarcos.rango_().offset(0, 0, 16, 5).getValues();
  const fallosAntes = ManejadorFallos.cargarEstado_();
  const swapAntes = [];
  for (let vpn = 0; vpn < 16; vpn++) swapAntes.push(Swap.leerPagina(vpn));
  const ramAntes = Memoria.volcar();

  // Pruebas del Integrante 3: cada función lanza un error si algo falla.
  const sueltas = [
    ['Caché: jerarquía L1I / L1D / L2', 'probarJerarquiaCache'],
    ['Caché: integración con AccesoMemoria y contadores', 'probarIntegracionCache'],
    ['Caché: animación de hit / miss en Cache_IO y Log', 'probarAnimacionCache'],
    ['Teclado: cola FIFO de 8 bytes', 'probarTecladoFIFO'],
    ['LCD 8x1: buffer de video de 8 bytes', 'probarLCD8x1'],
    ['IN / OUT por el bus con IO = 1', 'probarInOut'],
    ['Editor: validación de sintaxis y carga virtual', 'probarEditor']
  ];

  try {
    sueltas.forEach(p => {
      t.prueba(p[0], () => {
        const fn = globalThis[p[1]];
        if (typeof fn !== 'function') throw new Error('no existe ' + p[1]);
        fn();
      });
    });

    // Programas del catálogo de punta a punta (verificar() lanza error si el resultado no es el esperado).
    ProgramasCatalogo.lista().forEach((programa, i) => {
      t.prueba('Catálogo ' + (i + 1) + ': ' + programa.nombre + ' corre hasta HLT con el resultado esperado', () => {
        const mensaje = ProgramasCatalogo.probar(i);
        t.igual(/^PASS/.test(mensaje), true);
        t.igual(Registros.leerTexto('ESTADO'), 'DETENIDO');
      });
    });

    t.prueba('Catálogo 3: provoca Page Faults y misses de caché', () => {
      ProgramasCatalogo.probar(2);
      t.igual(ManejadorFallos.cargarEstado_().fallos > 0, true);
      t.igual(Cache.contadores().L1D.m > 0, true);
    });

    t.prueba('ninguna micro-operación del catálogo usa dos emisores en el bus', () => {
      ProgramasCatalogo.construir();
      ProgramasCatalogo.cargar(ProgramasCatalogo.lista()[0].nombre);
      let pasos = 0, maxEmisores = 0;
      UnidadControl.suscribir(e => {
        pasos++;
        if (e.palabra) maxEmisores = Math.max(maxEmisores, MicroPalabra.emisores(e.palabra).length);
      });
      try { UnidadControl.ejecutarHastaDetener(); } finally { UnidadControl.limpiarSuscriptores(); }
      t.igual(pasos > 20, true);
      t.igual(maxEmisores, 1);
    });
  } finally {
    UnidadControl.limpiarSuscriptores();
    TablaMarcos.rango_().offset(0, 0, 16, 5).setValues(tablaAntes);
    ManejadorFallos.guardarEstado_(fallosAntes);
    swapAntes.forEach((bytes, vpn) => Swap.escribirPagina(vpn, bytes));
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(ramAntes));
    Cache.reiniciar();
    MMU.activarMemoriaVirtual(virtualAntes);
    Simulacion.reiniciar();
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasMMU.gs
// ======================================================================

/**
 * PruebasMMU.gs
 * Issue #12 - Traduccion de direcciones virtuales.
 */

function probarMMU() {
  mostrarReporte_([suiteMMU_()]);
}

function suiteMMU_() {
  const t = crearSuite_('MMU');
  const anterior = TablaMarcos.obtener(4);

  try {
    t.prueba('Calcula VPN y offset', () => {
      const r = MMU.traducir(0x01F);
      t.igual(r.vpn, 0);
      t.igual(r.offset, 31);
    });

    t.prueba('Reconoce paginas ausentes', () => {
      const r = MMU.traducir(0x085);
      t.igual(r.vpn, 4);
      t.igual(r.presente, false);
      t.igual(r.pfn, null);
      t.igual(r.dirFisica, null);
    });

    t.prueba('VPN 15 usa PFN 7', () => {
      const r = MMU.traducir(0x1F0);
      t.igual(r.vpn, 15);
      t.igual(r.offset, 16);
      t.igual(r.presente, true);
      t.igual(r.pfn, 7);
      t.igual(r.dirFisica, 0xF0);
    });

    t.prueba('Traduce VPN 4 hacia PFN 2', () => {
      TablaMarcos.actualizar(4, {
        presente: 1,
        pfn: 2
      });

      const r = MMU.traducir(0x085);
      t.igual(r.vpn, 4);
      t.igual(r.offset, 5);
      t.igual(r.pfn, 2);
      t.igual(r.dirFisica, 0x45);
    });

    t.prueba('Respeta el desplazamiento', () => {
      const r = MMU.traducir(0x09F);
      t.igual(r.offset, 31);
      t.igual(r.dirFisica, 0x5F);
    });

    t.prueba('Rechaza direcciones invalidas', () => {
      t.lanzaError(() => MMU.traducir(-1));
      t.lanzaError(() => MMU.traducir(512));
      t.lanzaError(() => MMU.traducir(1.5));
      t.lanzaError(() => MMU.traducir('085'));
    });

    t.prueba('Muestra traduccion en panel y log', () => {
      const r = MMU.mostrarTraduccion(0x1F0);

      const ss = SpreadsheetApp.getActive();
      const tabla = ss.getSheetByName(
        HOJAS.TABLA_MARCOS
      );
      const log = ss.getSheetByName(HOJAS.LOG);

      t.igual(r.dirFisica, 0xF0);
      t.igual(tabla.getRange('H14').getValue(), 'F0h');
      t.igual(log.getRange('G4').getValue(), '1F0h');
      t.igual(log.getRange('L4').getValue(), 'F0h');
    });

  } finally {
    // Restaurar el estado de la pagina usada.
    TablaMarcos.actualizar(4, {
      presente: anterior.presente,
      pfn: anterior.pfn,
      dirty: anterior.dirty,
      ref: anterior.ref
    });
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasMemoria.gs
// ======================================================================
/**
 * pruebas/PruebasMemoria.gs
 * Pruebas unitarias y de integración del módulo de memoria.
 * El contenido de la RAM se respalda antes y se restaura al final.
 */

function probarMemoria() {
  mostrarReporte_([suiteMemoria_()]);
}

function suiteMemoria_() {
  const t = crearSuite_('Memoria');

  // ── Funciones puras ──
  t.prueba('parsearByte acepta 1F / 1fh / 0x1F / 5', () => {
    t.igual(UtilMemoria.parsearByte('1F'), 31);
    t.igual(UtilMemoria.parsearByte('1fh'), 31);
    t.igual(UtilMemoria.parsearByte('0x1F'), 31);
    t.igual(UtilMemoria.parsearByte('5'), 5);
    t.igual(UtilMemoria.parsearByte(''), 0);
  });
  t.prueba('parsearByte rechaza texto inválido', () => {
    t.igual(UtilMemoria.parsearByte('G1'), null);
    t.igual(UtilMemoria.parsearByte('100'), null);
    t.igual(UtilMemoria.parsearByte('-1'), null);
  });
  t.prueba('aHex / aBin rellenan con ceros', () => {
    t.igual(UtilMemoria.aHex(5), '05');
    t.igual(UtilMemoria.aHex(255), 'FF');
    t.igual(UtilMemoria.aBin(5), '00000101');
  });
  t.prueba('dirección <-> posición en la matriz (ida y vuelta)', () => {
    [0x00, 0x0F, 0x10, 0x7F, 0x80, 0xFF].forEach(a => {
      const p = UtilMemoria.posicion(a);
      t.igual(UtilMemoria.direccionEn(p.fila, p.col), a);
    });
  });
  t.prueba('segmentos: 7Fh es CODIGO, 80h es DATOS', () => {
    t.igual(UtilMemoria.segmentoDe(0x7F), 'CODIGO');
    t.igual(UtilMemoria.segmentoDe(0x80), 'DATOS');
  });

  
  t.prueba('RAM muestra 8 marcos de 32 bytes', () => {
    const hoja = UtilMemoria.hoja();

    for (let marco = 0; marco < 8; marco++) {
      const inicio = marco * 32;
      const fin = inicio + 31;
      const fila = MATRIZ_RAM.PRIMERA_FILA + marco * 2;

      const etiqueta = hoja.getRange(fila, 1).getDisplayValue();

      t.igual(etiqueta.includes('MARCO ' + marco), true);
      t.igual(etiqueta.includes(UtilMemoria.aHex(inicio) + 'h'), true);
      t.igual(etiqueta.includes(UtilMemoria.aHex(fin) + 'h'), true);

      t.igual(UtilMemoria.posicion(inicio).fila, fila);
      t.igual(UtilMemoria.posicion(fin).fila, fila + 1);
    }
  });


  // ── Integración con la hoja RAM ──
  const respaldo = Memoria.volcar();
  try {
    t.prueba('escribir/leer en 00h, 7Fh, 80h y FFh', () => {
      [[0x00, 0xA5], [0x7F, 0x01], [0x80, 0xFF], [0xFF, 0x00]].forEach(([a, v]) => {
        Memoria.escribir(a, v);
        t.igual(Memoria.leer(a), v);
      });
    });
    t.prueba('escribir rechaza las direcciones 256 y -1', () => {
      t.lanzaError(() => Memoria.escribir(256, 1));
      t.lanzaError(() => Memoria.escribir(-1, 1));
    });
    t.prueba('escribir rechaza los valores 256 y 1.5', () => {
      t.lanzaError(() => Memoria.escribir(0, 256));
      t.lanzaError(() => Memoria.escribir(0, 1.5));
    });
    t.prueba('cargar escribe un bloque y volcar lo lee', () => {
      Memoria.cargar(0x10, [1, 2, 3]);
      const d = Memoria.volcar();
      t.igual(d[0x10], 1); t.igual(d[0x11], 2); t.igual(d[0x12], 3);
    });
    t.prueba('cargar rechaza un bloque que pasa de FFh', () => {
      t.lanzaError(() => Memoria.cargar(0xFE, [1, 2, 3]));
    });
  } finally {
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldo));
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasMemoriaVirtualFinal.gs
// ======================================================================
/**
 * PruebasMemoriaVirtualFinal.gs
 * Issue #27 / tarea 26: accesos dispersos, FIFO, LRU y Dirty Write-Back.
 * Conserva los datos y el estado previo de la hoja al finalizar.
 */
function probarMemoriaVirtualFinal() {
  mostrarReporte_([suiteMemoriaVirtualFinal_()]);
}

function suiteMemoriaVirtualFinal_() {
  const t = crearSuite_('Memoria virtual - verificacion final');
  const ss = SpreadsheetApp.getActive();
  const hojaTabla = ss.getSheetByName(HOJAS.TABLA_MARCOS);
  const hojaLog = ss.getSheetByName(HOJAS.LOG);
  const tabla = TablaMarcos.rango_();
  const ram = UtilMemoria.rangoMatriz();
  const swap = Swap.asegurarHoja().getRange(4, 3, 32, 16);
  const coloresTabla = hojaTabla.getRange('B4:E19');
  const panel = hojaTabla.getRange('G16:H18');
  const contadores = hojaTabla.getRange('H23:H25');
  const log = hojaLog.getRange('G16:J17');

  const respaldo = {
    tabla: tabla.getValues(),
    ram: Memoria.volcar(),
    swap: swap.getValues(),
    coloresRam: ram.getBackgrounds(),
    coloresTabla: coloresTabla.getBackgrounds(),
    panel: panel.getValues(),
    contadores: contadores.getValues(),
    log: log.getValues(),
    politica: ManejadorFallos.politica(),
    cache: Cache.cargarEstado_(),
    mmu: MMU.estaActiva(),
    ensambladorVirtual: Ensamblador.modoVirtualActivo()
  };
  const propiedades = PropertiesService.getDocumentProperties();
  respaldo.historial = propiedades.getProperty(ManejadorFallos.CLAVE_ESTADO);
  respaldo.modoEnsamblador = propiedades.getProperty(Ensamblador.CLAVE_MODO_VIRTUAL);

  // Deja siete marcos libres y mantiene VPN 15 fijada al PFN 7.
  function prepararEscenario() {
    Ensamblador.activarModoVirtual(false);
    const filas = [];
    for (let vpn = 0; vpn < 16; vpn++) {
      filas.push([
        vpn,
        vpn === 15 ? 1 : 0,
        vpn === 15 ? 7 : '',
        0,
        0
      ]);
    }
    tabla.setValues(filas);
    ManejadorFallos.reiniciar();
    Cache.reiniciar();
    MMU.activarMemoriaVirtual(true);
  }

  // Simula un acceso de CPU: detecta PAGE_FAULT, carga la pagina y reintenta.
  function leerConFallo(direccion) {
    try {
      return AccesoMemoria.leer(direccion, 'D').valor;
    } catch (error) {
      if (error.codigo !== 'PAGE_FAULT') throw error;
      MMU.manejarFalloDePagina(error.vpn);
      return AccesoMemoria.leer(direccion, 'D').valor;
    }
  }

  try {
    t.prueba('Accesos dispersos provocan 8 fallos y 1 desalojo', () => {
      prepararEscenario();
      const paginas = [0, 2, 4, 6, 8, 10, 12, 14];
      paginas.forEach(vpn => {
        const valor = leerConFallo(vpn * 32);
        t.igual(Number.isInteger(valor), true);
        t.igual(TablaMarcos.obtener(vpn).ref, 1);
      });
      const estado = ManejadorFallos.cargarEstado_();
      t.igual(estado.fallos, 8);
      t.igual(estado.desalojos, 1);
      t.igual(TablaMarcos.obtener(15).pfn, 7);
      t.igual(TablaMarcos.obtener(0).presente, 0);
    });

    t.prueba('FIFO desaloja la primera pagina cargada', () => {
      prepararEscenario();
      for (let vpn = 0; vpn < 7; vpn++) {
        ManejadorFallos.resolver(vpn);
      }
      // La pagina 0 sigue siendo la mas antigua aunque se vuelva a leer.
      AccesoMemoria.leer(0, 'D');
      const resultado = ManejadorFallos.resolver(8);
      t.igual(ManejadorFallos.politica(), 'FIFO');
      t.igual(resultado.victima, 0);
      t.igual(resultado.pfnAsignado, 0);
      t.igual(ManejadorFallos.cargarEstado_().desalojos, 1);
    });

    t.prueba('LRU conserva la pagina usada mas recientemente', () => {
      prepararEscenario();
      for (let vpn = 0; vpn < 7; vpn++) {
        ManejadorFallos.resolver(vpn);
      }
      ManejadorFallos.seleccionarPolitica('LRU');
      AccesoMemoria.leer(0, 'D');
      const resultado = ManejadorFallos.resolver(8);
      t.igual(resultado.victima, 1);
      t.igual(TablaMarcos.obtener(0).presente, 1);
      t.igual(TablaMarcos.obtener(0).ref, 1);
    });

    t.prueba('Dirty Write-Back persiste datos y permite recuperarlos', () => {
      prepararEscenario();
      Swap.escribirPagina(0, new Array(32).fill(0x11));
      for (let vpn = 0; vpn < 7; vpn++) {
        ManejadorFallos.resolver(vpn);
      }
      AccesoMemoria.escribir(3, 0xAB);
      t.igual(TablaMarcos.obtener(0).dirty, 1);
      const desalojo = ManejadorFallos.resolver(8);
      t.igual(desalojo.victima, 0);
      t.igual(desalojo.escribioSwap, true);
      t.igual(Swap.leerPagina(0)[3], 0xAB);
      // La pagina vuelve a cargarse desde su copia persistida.
      t.igual(leerConFallo(3), 0xAB);
      t.igual(TablaMarcos.obtener(0).presente, 1);
    });

    t.prueba('Pagina limpia no sobrescribe su contenido en Swap', () => {
      prepararEscenario();
      Swap.escribirPagina(0, new Array(32).fill(0x44));
      for (let vpn = 0; vpn < 7; vpn++) {
        ManejadorFallos.resolver(vpn);
      }
      // Cambio directo en RAM, sin marcar Dirty: NO debe guardarse.
      Memoria.escribir(3, 0x77);
      const resultado = ManejadorFallos.resolver(8);
      t.igual(resultado.victima, 0);
      t.igual(resultado.escribioSwap, false);
      t.igual(Swap.leerPagina(0)[3], 0x44);
    });

    t.prueba('Pagina residente no cuenta doble y VPN 15 permanece fija', () => {
      prepararEscenario();
      ManejadorFallos.resolver(2);
      ManejadorFallos.resolver(2);
      t.igual(ManejadorFallos.cargarEstado_().fallos, 1);
      t.igual(ManejadorFallos.cargarEstado_().desalojos, 0);
      t.igual(TablaMarcos.obtener(15).presente, 1);
      t.igual(TablaMarcos.obtener(15).pfn, 7);
      const io = MMU.traducir(0x1F0);
      t.igual(io.dirFisica, 0xF0);
    });
  } finally {
    // Restaurar incluso si alguna prueba falla.
    MMU.activarMemoriaVirtual(false);
    tabla.setValues(respaldo.tabla);
    ram.setValues(UtilMemoria.aMatriz(respaldo.ram));
    swap.setValues(respaldo.swap);
    coloresTabla.setBackgrounds(respaldo.coloresTabla);
    ram.setBackgrounds(respaldo.coloresRam);
    panel.setValues(respaldo.panel);
    contadores.setValues(respaldo.contadores);
    log.setValues(respaldo.log);
    
    Cache.guardarEstado_(respaldo.cache);
    VistaCache.actualizarContadores(respaldo.cache.estadisticas);


    if (respaldo.historial === null) {
      propiedades.deleteProperty(ManejadorFallos.CLAVE_ESTADO);
    } else {
      propiedades.setProperty(
        ManejadorFallos.CLAVE_ESTADO,
        respaldo.historial
      );
    }
    ManejadorFallos.seleccionarPolitica(respaldo.politica);

    if (respaldo.modoEnsamblador === null) {
      propiedades.deleteProperty(Ensamblador.CLAVE_MODO_VIRTUAL);
    } else {
      propiedades.setProperty(
        Ensamblador.CLAVE_MODO_VIRTUAL,
        respaldo.modoEnsamblador
      );
    }
    MMU.activarMemoriaVirtual(respaldo.mmu);
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasMicroPalabra.gs
// ======================================================================
/**
 * pruebas/PruebasMicroPalabra.gs
 * Pruebas del formato de la micro-palabra y de la regla tri-estado D-8
 * (como máximo un En_* activo por micro-paso). Son funciones puras: no tocan
 * la hoja, la RAM ni los registros.
 */

function probarMicroPalabra() {
  mostrarReporte_([suiteMicroPalabra_()]);
}

function suiteMicroPalabra_() {
  const t = crearSuite_('Micro-palabra');
  const cadena = p => MicroPalabra.describir(p);

  t.prueba('formato: 26 señales + ALU_op de 4 bits = 30 bits', () => {
    t.igual(SENALES_MICROPALABRA.length, 26);
    t.igual(COLUMNAS_MICROPALABRA.length, 30);
    t.igual(COLUMNAS_MICROPALABRA[0], 'En_PC');
    t.igual(COLUMNAS_MICROPALABRA[29], 'ALU_op0');
  });
  t.prueba('contiene las señales pedidas: En_*, Ld_*, Mem_R, Mem_W, IO', () => {
    ['En_PC', 'Ld_PC', 'Inc_PC', 'Ld_MAR', 'Mem_R', 'Mem_W', 'Ld_MDR', 'En_MDR', 'Ld_IR', 'En_IR',
      'En_ALU', 'Ld_REN1', 'Ld_REN2', 'Ld_AX', 'En_AX', 'Ld_BX', 'En_BX', 'Ld_CX', 'En_CX',
      'Ld_DX', 'En_DX', 'Ld_FLAGS', 'En_RAM', 'En_KBD', 'Ld_LCD', 'IO']
      .forEach(s => t.igual(SENALES_MICROPALABRA.indexOf(s) >= 0, true));
  });
  t.prueba('sin nombres repetidos en la tabla de señales', () => {
    t.igual(new Set(COLUMNAS_MICROPALABRA).size, COLUMNAS_MICROPALABRA.length);
  });
  t.prueba('vacia(): todas las señales en 0 y ALU sin operación', () => {
    const p = MicroPalabra.vacia();
    t.igual(MicroPalabra.aBits(p).every(b => b === 0), true);
    t.igual(MicroPalabra.operacionAlu(p), 'NINGUNA');
    t.igual(cadena(p), '(ninguna)');
  });
  t.prueba('crear() pone en 1 solo las señales indicadas', () => {
    const p = MicroPalabra.crear(['En_PC', 'Ld_MAR']);
    t.igual(MicroPalabra.leer(p, 'En_PC'), 1);
    t.igual(MicroPalabra.leer(p, 'Ld_MAR'), 1);
    t.igual(MicroPalabra.leer(p, 'Ld_MDR'), 0);
    t.igual(MicroPalabra.activas(p).length, 2);
    t.igual(cadena(p), 'En_PC · Ld_MAR');
  });
  t.prueba('las señales son bits: cada posición vale 0 o 1', () => {
    const bits = MicroPalabra.aBits(MicroPalabra.crear(['Mem_R', 'En_RAM', 'Ld_MDR', 'ALU_op=NOT']));
    t.igual(bits.every(b => b === 0 || b === 1), true);
    t.igual(bits.filter(b => b === 1).length, 5); // 3 señales + 1001 (NOT)
  });
  t.prueba('ALU_op se codifica en binario: ADD = 0001, NOT = 1001', () => {
    t.igual(MicroPalabra.aBits(MicroPalabra.crear(['ALU_op=ADD'])).slice(26).join(''), '0001');
    t.igual(MicroPalabra.aBits(MicroPalabra.crear(['ALU_op=NOT'])).slice(26).join(''), '1001');
    t.igual(MicroPalabra.operacionAlu(MicroPalabra.crear(['ALU_op=CMP'])), 'CMP');
  });
  t.prueba('todas las operaciones de la ALU tienen código ALU_op distinto', () => {
    Object.keys(OPERACIONES_ALU).forEach(op => t.igual(op in CODIGOS_ALU_OP, true));
    const codigos = Object.keys(CODIGOS_ALU_OP).map(k => CODIGOS_ALU_OP[k]);
    t.igual(new Set(codigos).size, codigos.length);
    t.igual(Math.max.apply(null, codigos) < (1 << ANCHO_ALU_OP), true);
  });
  t.prueba('aBits / desdeBits ida y vuelta', () => {
    const p = MicroPalabra.crear(['En_CX', 'Ld_REN1', 'Ld_FLAGS', 'ALU_op=XOR']);
    const q = MicroPalabra.desdeBits(MicroPalabra.aBits(p));
    t.igual(MicroPalabra.aBinario(q), MicroPalabra.aBinario(p));
    t.igual(cadena(q), 'Ld_REN1 · Ld_FLAGS · En_CX · ALU_op=XOR');
  });
  t.prueba('aBinario agrupa de a 4 bits', () => {
    t.igual(MicroPalabra.aBinario(MicroPalabra.crear(['En_PC', 'Ld_MAR'])),
      '1001 0000 0000 0000 0000 0000 0000 00');
  });
  t.prueba('crear() rechaza señales desconocidas, repetidas o ALU_op inválido', () => {
    t.lanzaError(() => MicroPalabra.crear(['En_EX']));
    t.lanzaError(() => MicroPalabra.crear(['En_PC', 'En_PC']));
    t.lanzaError(() => MicroPalabra.crear(['ALU_op=MUL']));
    t.lanzaError(() => MicroPalabra.crear(['ALU_op=ADD', 'ALU_op=SUB']));
    t.lanzaError(() => MicroPalabra.crear('En_PC'));
    t.lanzaError(() => MicroPalabra.desdeBits([1, 0, 1]));
  });

  // ── Regla D-8: un solo emisor ──
  t.prueba('validarUnSoloEmisor acepta un único En_* y devuelve su nombre', () => {
    t.igual(MicroPalabra.validarUnSoloEmisor(MicroPalabra.crear(['En_PC', 'Ld_MAR'])), 'En_PC');
  });
  t.prueba('validarUnSoloEmisor acepta un paso sin emisores (todo en High-Z)', () => {
    t.igual(MicroPalabra.validarUnSoloEmisor(MicroPalabra.crear(['Inc_PC'])), null);
  });
  t.prueba('validarUnSoloEmisor rechaza dos emisores simultáneos', () => {
    t.lanzaError(() => MicroPalabra.validarUnSoloEmisor(MicroPalabra.crear(['En_PC', 'En_MDR', 'Ld_MAR'])));
    t.lanzaError(() => MicroPalabra.validarUnSoloEmisor(MicroPalabra.crear(['En_AX', 'En_BX', 'Ld_REN1'])));
    t.lanzaError(() => MicroPalabra.validarUnSoloEmisor(MicroPalabra.crear(['En_RAM', 'En_KBD', 'Ld_MDR'])));
  });
  t.prueba('el mensaje de error nombra a los emisores en conflicto', () => {
    let mensaje = '';
    try { MicroPalabra.validarUnSoloEmisor(MicroPalabra.crear(['En_ALU', 'En_CX', 'En_DX'])); }
    catch (e) { mensaje = e.message; }
    t.igual(/En_ALU, En_CX, En_DX/.test(mensaje), true);
    t.igual(/D-8/.test(mensaje), true);
  });
  t.prueba('validarUnSoloEmisor también funciona sobre una palabra armada con bits', () => {
    const bits = COLUMNAS_MICROPALABRA.map(c => (c === 'En_AX' || c === 'En_DX') ? 1 : 0);
    t.lanzaError(() => MicroPalabra.validarUnSoloEmisor(MicroPalabra.desdeBits(bits)));
  });
  t.prueba('validar() rechaza Mem_R y Mem_W juntas', () => {
    t.lanzaError(() => MicroPalabra.validar(MicroPalabra.crear(['Mem_R', 'Mem_W'])));
  });
  t.prueba('validar() rechaza que un registro emita y cargue en el mismo paso', () => {
    t.lanzaError(() => MicroPalabra.validar(MicroPalabra.crear(['En_AX', 'Ld_AX'])));
  });

  // ── Micro-operaciones existentes ──
  t.prueba('búsqueda: las 4 micro-palabras de la guía', () => {
    const palabras = MicroOperaciones.busqueda().map(op => cadena(MicroPalabra.paraMicroOperacion(op)));
    t.igual(palabras[0], 'En_PC · Ld_MAR');
    t.igual(palabras[1], 'Mem_R · Ld_MDR · En_RAM');
    t.igual(palabras[2], 'En_MDR · Ld_IR');
    t.igual(palabras[3], 'Inc_PC');
    t.igual(palabras[4], '(ninguna)');
  });
  t.prueba('ALU, escritura en RAM y salto', () => {
    t.igual(cadena(MicroPalabra.paraMicroOperacion({ tipo: 'alu', op: 'ADD' })), 'Ld_FLAGS · ALU_op=ADD');
    t.igual(cadena(MicroPalabra.paraMicroOperacion({ tipo: 'bus', origen: 'RESULTADO_ALU', destino: 'CX' })), 'En_ALU · Ld_CX');
    t.igual(cadena(MicroPalabra.paraMicroOperacion({ tipo: 'bus', origen: 'MDR', destino: 'RAM' })), 'Mem_W · En_MDR');
    t.igual(cadena(MicroPalabra.paraMicroOperacion({ tipo: 'salto', bandera: 'ZF', valor: 1 })), 'Ld_PC · En_MDR');
  });
  t.prueba('E/S: MDR ← KBD (IN) y LCD ← MDR (OUT) usan IO', () => {
    const entrada = MicroPalabra.paraMicroOperacion({ tipo: 'bus', origen: 'KBD', destino: 'MDR' });
    const salida = MicroPalabra.paraMicroOperacion({ tipo: 'bus', origen: 'MDR', destino: 'LCD' });
    t.igual(cadena(entrada), 'Mem_R · Ld_MDR · En_KBD · IO');
    t.igual(cadena(salida), 'Mem_W · En_MDR · Ld_LCD · IO');
    t.igual(MicroPalabra.validar(entrada), true);
    t.igual(MicroPalabra.validar(salida), true);
  });
  t.prueba('ninguna micro-operación de las 92 instrucciones viola D-8', () => {
    let revisadas = 0;
    TABLA_ISA.forEach(entrada => {
      MicroOperaciones.busqueda().concat(MicroOperaciones.planificar(entrada)).forEach(op => {
        const p = MicroPalabra.paraMicroOperacion(op);
        try { MicroPalabra.validar(p); }
        catch (e) { throw new Error(entrada.mnemonico + ' ' + entrada.operandos + ': ' + e.message); }
        revisadas++;
      });
    });
    t.igual(revisadas > TABLA_ISA.length * 5, true);
  });
  t.prueba('rechaza micro-operaciones o componentes sin señal', () => {
    t.lanzaError(() => MicroPalabra.paraMicroOperacion({ tipo: 'teletransportar' }));
    t.lanzaError(() => MicroPalabra.paraMicroOperacion({ tipo: 'bus', origen: 'EX', destino: 'AX' }));
    t.lanzaError(() => MicroPalabra.paraMicroOperacion({ tipo: 'bus', origen: 'AX', destino: 'KBD' }));
  });

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasPuntaAPunta.gs
// ======================================================================
/**
 * PruebasPuntaAPunta.gs — DN-04 / Issue #14.
 *
 * Tres pruebas E2E independientes, una por programa del catalogo.
 * Cada prueba carga el programa, ejecuta todas sus micro-operaciones hasta
 * HLT y valida el estado final. Estan separadas en tres suites para evitar
 * que una sola ejecucion de Apps Script supere el limite de tiempo.
 *
 * IMPORTANTE: estas pruebas sustituyen el programa activo y reinician el
 * estado del simulador; ejecutarlas solo en una copia personal del libro.
 */

/** Validaciones comunes del ciclo completo y los contadores. */
function validarFinPuntaAPunta_(t, nombre) {
  const resultado = Registros.leerTexto('ESTADO');
  t.igual(UnidadControl.estaDetenido(), true);
  t.igual(resultado, 'DETENIDO');
  t.igual(
    PropertiesService.getDocumentProperties()
      .getProperty(ProgramasCatalogo.CLAVE),
    nombre
  );

  const c = Cache.contadores();
  ['L1I', 'L1D', 'L2'].forEach(nivel => {
    ['h', 'm'].forEach(tipo => {
      t.igual(Number.isInteger(c[nivel][tipo]) && c[nivel][tipo] >= 0, true);
    });
  });

  const pf = ManejadorFallos.cargarEstado_().fallos;
  t.igual(Number.isInteger(pf) && pf >= 0, true);
  return { cache: c, fallos: pf, flags: Registros.leerBanderas() };
}

/** E2E 1: bucle, registros, banderas, cache de instrucciones y HLT. */
function suitePuntaAPuntaBucle_() {
  const t = crearSuite_('Punta a punta 1 - Bucle aritmetico');

  t.prueba('Carga y ejecuta el bucle hasta HLT; AX=12, BX=4, CX=0, DX=12', () => {
    const programa = ProgramasCatalogo.lista()[0];
    const reporte = ProgramasCatalogo.probar(0);
    t.igual(reporte.indexOf('PASS:') === 0, true);

    const datos = validarFinPuntaAPunta_(t, programa.nombre);
    t.igual(Registros.leer('AX'), 12);
    t.igual(Registros.leer('BX'), 4);
    t.igual(Registros.leer('CX'), 0);
    t.igual(Registros.leer('DX'), 12);
    t.igual(datos.flags.ZF, 1); // DEC CX termina con CX=0.
    t.igual(datos.cache.L1I.m > 0, true);
    t.igual(datos.cache.L2.m > 0, true);
  });

  return t;
}

/** E2E 2: teclado FIFO -> IN AX -> OUT LCD -> HLT. */
function suitePuntaAPuntaEco_() {
  const t = crearSuite_('Punta a punta 2 - Eco teclado y LCD');

  t.prueba('Simula la tecla A, la consume y muestra A en el LCD hasta HLT', () => {
    const programa = ProgramasCatalogo.lista()[1];

    // ProgramaCatalogo.probar(1) encola una A antes de ejecutar IN y OUT.
    const reporte = ProgramasCatalogo.probar(1);
    t.igual(reporte.indexOf('PASS:') === 0, true);

    const datos = validarFinPuntaAPunta_(t, programa.nombre);
    t.igual(Registros.leer('AX'), 'A'.charCodeAt(0));
    t.igual(Memoria.leer(0xF8), 'A'.charCodeAt(0));
    t.igual(Perifericos.lcd.texto().trim(), 'A');
    t.igual(Perifericos.teclado.estado().longitud, 0);
    t.igual(datos.flags.ZF, 0);
    t.igual(datos.cache.L1I.m > 0, true);
  });

  return t;
}

/** E2E 3: accesos dispersos + MMU + FIFO/LRU + cache + HLT. */
function suitePuntaAPuntaDispersos_() {
  const t = crearSuite_('Punta a punta 3 - Memoria y cache');

  t.prueba('Carga paginas dispersas, produce Page Faults y termina con AX=28', () => {
    const programa = ProgramasCatalogo.lista()[2];
    const reporte = ProgramasCatalogo.probar(2);
    t.igual(reporte.indexOf('PASS:') === 0, true);

    const datos = validarFinPuntaAPunta_(t, programa.nombre);
    t.igual(Registros.leer('AX'), 28);
    t.igual(Registros.leer('BX'), 4);
    t.igual(datos.flags.ZF, 0);
    t.igual(datos.flags.CF, 0);
    t.igual(datos.flags.SF, 0);
    t.igual(datos.fallos >= 2, true);
    t.igual(datos.cache.L1D.m > 0, true);
    t.igual(datos.cache.L2.m > 0, true);
    t.igual(TablaMarcos.obtener(15).presente, 1);
    t.igual(TablaMarcos.obtener(15).pfn, 7);
  });

  return t;
}

/** Funciones individuales para ejecutar en Apps Script sin timeout global. */
function probarPuntaAPuntaBucle() {
  mostrarReporte_([suitePuntaAPuntaBucle_()]);
}

function probarPuntaAPuntaEco() {
  mostrarReporte_([suitePuntaAPuntaEco_()]);
}

function probarPuntaAPuntaDispersos() {
  mostrarReporte_([suitePuntaAPuntaDispersos_()]);
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasReemplazoPaginas.gs
// ======================================================================

/**
 * PruebasReemplazoPaginas.gs
 * Issue #16: FIFO, LRU, Dirty y cache.
 */

function probarReemplazoPaginas() {
  mostrarReporte_([suiteReemplazoPaginas_()]);
}

function suiteReemplazoPaginas_() {
  const t = crearSuite_('Reemplazo FIFO/LRU');

  const ss = SpreadsheetApp.getActive();
  const tabla = TablaMarcos.rango_();
  const respaldoTabla = tabla.getValues();
  const respaldoRam = Memoria.volcar();

  const rangoSwap = Swap.asegurarHoja()
    .getRange(4, 3, 32, 16);
  const respaldoSwap = rangoSwap.getValues();

  const hojaTabla = ss.getSheetByName(HOJAS.TABLA_MARCOS);
  const hojaLog = ss.getSheetByName(HOJAS.LOG);

  const panel = hojaTabla.getRange('G16:H18');
  const respaldoPanel = panel.getValues();
  const log = hojaLog.getRange('G16:J17');
  const respaldoLog = log.getValues();

  const colores = hojaTabla.getRange(4, 2, 16, 4);
  const respaldoColores = colores.getBackgrounds();

    const contadores = hojaTabla.getRange('H23:H25');
  const respaldoContadores = contadores.getValues();

  const coloresRam = UtilMemoria.rangoMatriz();
  const respaldoColoresRam = coloresRam.getBackgrounds();

  const politicaAnterior = ManejadorFallos.politica();
  const cacheAnterior = Cache.cargarEstado_();
  const modoAnterior = MMU.estaActiva();
  const modoEnsambladorAnterior = Ensamblador.modoVirtualActivo();

  const props = PropertiesService.getDocumentProperties();
  const estadoAnterior = props.getProperty(
    ManejadorFallos.CLAVE_ESTADO
  );

  // Prepara siete marcos ocupados (VPN 0-6).
  function escenarioLleno() {
    // Las pruebas usan direcciones fisicas; no deben heredar el modo virtual.
    Ensamblador.activarModoVirtual(false);

    const filas = [];

    for (let vpn = 0; vpn < 16; vpn++) {
      filas.push([
        vpn,
        vpn < 7 || vpn === 15 ? 1 : 0,
        vpn < 7 ? vpn : (vpn === 15 ? 7 : ''),
        0,
        0
      ]);
    }

    tabla.setValues(filas);
    ManejadorFallos.reiniciar();

    for (let vpn = 0; vpn < 7; vpn++) {
      ManejadorFallos.registrarCarga(vpn);
    }

    Cache.reiniciar();
  }

  try {
    t.prueba('FIFO es la politica predeterminada', () => {
      escenarioLleno();

      t.igual(ManejadorFallos.politica(), 'FIFO');

      const r = ManejadorFallos.resolver(8);

      t.igual(r.victima, 0);
      t.igual(r.pfnAsignado, 0);
      t.igual(r.escribioSwap, false);
      t.igual(TablaMarcos.obtener(0).presente, 0);
      t.igual(TablaMarcos.obtener(8).pfn, 0);
    });

    t.prueba('LRU conserva la pagina mas reciente', () => {
      escenarioLleno();

      ManejadorFallos.seleccionarPolitica('LRU');
      MMU.activarMemoriaVirtual(true);

      // VPN 0 era la mas antigua, pero la usamos.
      AccesoMemoria.leer(0, 'D');

      const r = ManejadorFallos.resolver(8);

      t.igual(r.victima, 1);
      t.igual(r.pfnAsignado, 1);
      t.igual(TablaMarcos.obtener(0).presente, 1);
      t.igual(TablaMarcos.obtener(0).ref, 1);
    });

    t.prueba('Dirty Write-Back guarda cambios en Swap', () => {
      escenarioLleno();

      MMU.activarMemoriaVirtual(true);

      // Modificar VPN 0 en el desplazamiento 3.
      AccesoMemoria.escribir(3, 0xAB);

      t.igual(TablaMarcos.obtener(0).dirty, 1);

      const r = ManejadorFallos.resolver(8);

      t.igual(r.victima, 0);
      t.igual(r.escribioSwap, true);
      t.igual(Swap.leerPagina(0)[3], 0xAB);

      const antigua = TablaMarcos.obtener(0);
      const nueva = TablaMarcos.obtener(8);

      t.igual(antigua.presente, 0);
      t.igual(antigua.dirty, 0);
      t.igual(antigua.ref, 0);
      t.igual(nueva.dirty, 0);
      t.igual(nueva.ref, 0);
    });

    t.prueba('Pagina limpia no se escribe en Swap', () => {
      escenarioLleno();

      Swap.escribirPagina(
        0, new Array(32).fill(0x44)
      );

      Memoria.escribir(2, 0x77);

      const r = ManejadorFallos.resolver(8);

      t.igual(r.escribioSwap, false);
      t.igual(Swap.leerPagina(0)[2], 0x44);
    });

    t.prueba('No escribe datos corruptos durante Dirty Write-Back', () => {
      escenarioLleno();
      MMU.activarMemoriaVirtual(true);

      AccesoMemoria.escribir(3, 0xAB);
      const swapAntes = Swap.leerPagina(0);

      // Simula un byte corrupto en la pagina que va a ser desalojada.
      UtilMemoria.celdaDe(3).setValue('ZZ');
      UtilMemoria.olvidar();

      t.lanzaError(() => ManejadorFallos.resolver(8));

      // El error debe ocurrir antes de invalidar la victima o escribir Swap.
      t.igual(TablaMarcos.obtener(0).presente, 1);
      t.igual(TablaMarcos.obtener(0).dirty, 1);
      t.igual(TablaMarcos.obtener(8).presente, 0);
      t.igual(Swap.leerPagina(0)[3], swapAntes[3]);
    });

    t.prueba('Invalida cache al reemplazar marco', () => {
      escenarioLleno();

      Cache.acceder('I', 0, false);
      Cache.acceder('D', 0, false);

      const antes = Cache.cargarEstado_();

      t.igual(antes.L1I !== null, true);
      t.igual(antes.L1D !== null, true);

      ManejadorFallos.resolver(8);

      const despues = Cache.cargarEstado_();

      t.igual(despues.L1I, null);
      t.igual(despues.L1D, null);

      t.igual(
        despues.L2.every(linea =>
          linea === null || linea.base >= 32
        ),
        true
      );
    });

    t.prueba('Lectura y escritura actualizan Ref y Dirty', () => {
      escenarioLleno();

      MMU.activarMemoriaVirtual(true);

      AccesoMemoria.leer(0x22, 'D');

      t.igual(TablaMarcos.obtener(1).ref, 1);
      t.igual(TablaMarcos.obtener(1).dirty, 0);

      AccesoMemoria.escribir(0x23, 0x66);

      t.igual(TablaMarcos.obtener(1).ref, 1);
      t.igual(TablaMarcos.obtener(1).dirty, 1);
    });

    t.prueba('Protege PFN 7 y valida las politicas', () => {
      escenarioLleno();

      t.lanzaError(() =>
        ManejadorFallos.seleccionarPolitica('RANDOM')
      );

      ManejadorFallos.seleccionarPolitica('LRU');
      t.igual(ManejadorFallos.politica(), 'LRU');

      const r = ManejadorFallos.resolver(8);

      t.igual(r.victima !== 15, true);
      t.igual(TablaMarcos.obtener(15).presente, 1);
      t.igual(TablaMarcos.obtener(15).pfn, 7);
    });

  } finally {
    MMU.activarMemoriaVirtual(false);

    tabla.setValues(respaldoTabla);

    UtilMemoria.rangoMatriz().setValues(
      UtilMemoria.aMatriz(respaldoRam)
    );

    rangoSwap.setValues(respaldoSwap);

    panel.setValues(respaldoPanel);
    log.setValues(respaldoLog);
    colores.setBackgrounds(respaldoColores);

    contadores.setValues(respaldoContadores);
    coloresRam.setBackgrounds(respaldoColoresRam);

    Cache.guardarEstado_(cacheAnterior);

    if (estadoAnterior === null) {
      props.deleteProperty(ManejadorFallos.CLAVE_ESTADO);
    } else {
      props.setProperty(
        ManejadorFallos.CLAVE_ESTADO,
        estadoAnterior
      );
    }

    ManejadorFallos.seleccionarPolitica(
      politicaAnterior
    );

    // Restaurar por separado el modo del ensamblador y el estado de la MMU.
    Ensamblador.activarModoVirtual(modoEnsambladorAnterior);
    MMU.activarMemoriaVirtual(modoAnterior);
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasRegistros.gs
// ======================================================================
/**
 * pruebas/PruebasRegistros.gs
 * Pruebas del banco de registros. Guarda el estado actual y lo restaura al final.
 */

function probarRegistros() {
  mostrarReporte_([suiteRegistros_()]);
}

function suiteRegistros_() {
  const t = crearSuite_('Registros');
  const respaldo = Registros.instantanea();

  try {
    t.prueba('escribir/leer en todos los registros de 8 bits', () => {
      LISTA_REGISTROS.forEach((r, i) => {
        Registros.escribir(r, 0x10 + i);
        t.igual(Registros.leer(r), 0x10 + i);
      });
    });
    t.prueba('escribir rechaza valores fuera de 8 bits', () => {
      t.lanzaError(() => Registros.escribir('AX', 256));
      t.lanzaError(() => Registros.escribir('AX', -1));
    });
    t.prueba('escribir rechaza registros que no existen', () => {
      t.lanzaError(() => Registros.escribir('EX', 1));
    });
    t.prueba('CX y DX son registros de 8 bits con rango propio en la hoja', () => {
      ['CX', 'DX'].forEach(r => {
        t.igual(Registros.esRegistro(r), true);
        Registros.escribir(r, 0xFF);
        t.igual(Registros.leer(r), 0xFF);
        Registros.escribir(r, 0);
        t.igual(Registros.leer(r), 0);
        t.lanzaError(() => Registros.escribir(r, 256));
        t.lanzaError(() => Registros.escribir(r, -1));
      });
    });
    t.prueba('AX, BX, CX y DX no se pisan entre sí', () => {
      ['AX', 'BX', 'CX', 'DX'].forEach((r, i) => Registros.escribir(r, 0xA0 + i));
      ['AX', 'BX', 'CX', 'DX'].forEach((r, i) => t.igual(Registros.leer(r), 0xA0 + i));
    });
    t.prueba('la instantánea incluye CX y DX', () => {
      Registros.escribir('CX', 0x12); Registros.escribir('DX', 0x34);
      const s = Registros.instantanea();
      t.igual(s.CX, 0x12); t.igual(s.DX, 0x34);
    });
    t.prueba('escribirBanderas actualiza solo las banderas indicadas', () => {
      Registros.escribirBanderas({ ZF: 1, CF: 0, SF: 1 });
      Registros.escribirBanderas({ CF: 1 });
      const f = Registros.leerBanderas();
      t.igual(f.ZF, 1); t.igual(f.CF, 1); t.igual(f.SF, 1);
    });
    t.prueba('reiniciar deja todo en cero y el estado en LISTO', () => {
      Registros.reiniciar();
      LISTA_REGISTROS.forEach(r => t.igual(Registros.leer(r), 0));
      const f = Registros.leerBanderas();
      t.igual(f.ZF + f.CF + f.SF, 0);
      t.igual(Registros.leerTexto('ESTADO'), 'LISTO');
    });
  } finally {
    LISTA_REGISTROS.forEach(r => Registros.escribir(r, respaldo[r]));
    Registros.escribirBanderas({ ZF: respaldo.ZF, CF: respaldo.CF, SF: respaldo.SF });
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasRegistrosGenerales.gs
// ======================================================================
/**
 * pruebas/PruebasRegistrosGenerales.gs
 * Pruebas de los 4 registros de propósito general (AX, BX, CX, DX) ejecutadas
 * en el CPU completo: MOV, LOAD, STORE, ADD, SUB, INC, DEC y CMP con CX y DX,
 * aritmética de 8 bits, banderas y resaltado. Restaura RAM y registros al terminar.
 */

function probarRegistrosGenerales() {
  mostrarReporte_([suiteRegistrosGenerales_()]);
}

function suiteRegistrosGenerales_() {
  const t = crearSuite_('Registros CX y DX');
  const respaldoRam = Memoria.volcar();
  const respaldoReg = Registros.instantanea();
  const color = c => String(c).toLowerCase();
  const reg = n => Registros.leer(n);
  const correr = lineas => {
    const r = Ensamblador.ensamblar(lineas);
    if (!r.ok) throw new Error('no ensambla: ' + r.errores[0].mensaje);
    Memoria.cargar(0, r.memoria);
    UnidadControl.reiniciar();
    UnidadControl.ejecutarHastaDetener();
    return Registros.leerBanderas();
  };

  try {
    t.prueba('MOV con dato inmediato: CX y DX', () => {
      correr(['MOV CX, 0A5h', 'MOV DX, 17', 'HLT']);
      t.igual(reg('CX'), 0xA5); t.igual(reg('DX'), 17);
    });
    t.prueba('MOV entre los cuatro registros (12 combinaciones, cada una con su opcode)', () => {
      const regs = ['AX', 'BX', 'CX', 'DX'];
      regs.forEach(d => regs.filter(s => s !== d).forEach(s => {
        correr(['MOV ' + s + ', 0x5B', 'MOV ' + d + ', 0', 'MOV ' + d + ', ' + s, 'HLT']);
        t.igual(reg(d), 0x5B);
        t.igual(reg(s), 0x5B);
      }));
    });
    t.prueba('ADD CX, DX y ADD DX, inm', () => {
      correr(['MOV CX, 10', 'MOV DX, 20', 'ADD CX, DX', 'ADD DX, 5', 'HLT']);
      t.igual(reg('CX'), 30); t.igual(reg('DX'), 25);
    });
    t.prueba('SUB entre registros y con inmediato', () => {
      correr(['MOV CX, 50', 'MOV AX, 8', 'SUB CX, AX', 'SUB DX, 0', 'HLT']);
      t.igual(reg('CX'), 42); t.igual(reg('DX'), 0);
    });
    t.prueba('INC y DEC sobre CX y DX', () => {
      correr(['MOV CX, 4', 'INC CX', 'INC CX', 'DEC DX', 'HLT']);
      t.igual(reg('CX'), 6); t.igual(reg('DX'), 0xFF);
    });
    t.prueba('8 bits: CX = FFh + 1 = 00h con CF = 1 y ZF = 1', () => {
      const f = correr(['MOV CX, 0FFh', 'INC CX', 'HLT']);
      t.igual(reg('CX'), 0); t.igual(f.CF, 1); t.igual(f.ZF, 1); t.igual(f.SF, 0);
    });
    t.prueba('8 bits: DX = 3 − 5 = FEh con préstamo (CF = 1) y SF = 1', () => {
      const f = correr(['MOV DX, 3', 'SUB DX, 5', 'HLT']);
      t.igual(reg('DX'), 0xFE); t.igual(f.CF, 1); t.igual(f.SF, 1);
    });
    t.prueba('8 bits: CX = 7Fh + 1 = 80h con SF = 1 (−128)', () => {
      const f = correr(['MOV CX, 7Fh', 'ADD CX, 1', 'HLT']);
      t.igual(reg('CX'), 0x80); t.igual(f.SF, 1); t.igual(f.CF, 0);
    });
    t.prueba('CMP no modifica el registro y actualiza las banderas', () => {
      let f = correr(['MOV CX, 9', 'CMP CX, 9', 'HLT']);
      t.igual(reg('CX'), 9); t.igual(f.ZF, 1);
      f = correr(['MOV CX, 2', 'MOV DX, 5', 'CMP CX, DX', 'HLT']);
      t.igual(reg('CX'), 2); t.igual(reg('DX'), 5); t.igual(f.ZF, 0); t.igual(f.CF, 1);
    });
    t.prueba('LOAD y STORE con CX y DX', () => {
      correr(['.data', 'a DB 33', 'b DB 0', '.code', 'LOAD CX, [a]', 'LOAD DX, [a]', 'INC DX', 'STORE [b], DX', 'HLT']);
      t.igual(reg('CX'), 33);
      t.igual(Memoria.leer(0x81), 34);
    });
    t.prueba('bucle con CX como contador: suma 5+4+3+2+1 = 15 en DX', () => {
      correr(['MOV CX, 5', 'MOV DX, 0', 'bucle: ADD DX, CX', 'DEC CX', 'JNZ bucle', 'HLT']);
      t.igual(reg('DX'), 15); t.igual(reg('CX'), 0);
    });
    t.prueba('los cuatro registros trabajan juntos sin pisarse', () => {
      correr(['MOV AX, 1', 'MOV BX, 2', 'MOV CX, 3', 'MOV DX, 4', 'ADD AX, DX', 'ADD BX, CX', 'HLT']);
      t.igual(reg('AX'), 5); t.igual(reg('BX'), 5); t.igual(reg('CX'), 3); t.igual(reg('DX'), 4);
    });
    t.prueba('resaltado: CX es destino (ámbar) y DX origen (celeste) en MOV CX, DX', () => {
      Resaltado.aplicar({ microop: { tipo: 'bus', origen: 'DX', destino: 'CX' }, fase: FASES.ALMACENAMIENTO, bus: null });
      t.igual(color(Resaltado.colorDe('CX')), color(COLORES.ACTIVO));
      t.igual(color(Resaltado.colorDe('DX')), color(COLORES.ORIGEN));
      Resaltado.limpiar();
      t.igual(color(Resaltado.colorDe('CX')), color(COLORES.REGISTRO));
    });
    t.prueba('el resumen del panel incluye cx y dx', () => {
      Registros.escribir('CX', 0x1C); Registros.escribir('DX', 0x2D);
      const r = Simulacion.resumen_(null);
      t.igual(r.cx, '1Ch'); t.igual(r.dx, '2Dh');
    });
    t.prueba('la hoja CPU tiene los rangos REG_CX y REG_DX', () => {
      const ss = SpreadsheetApp.getActive();
      t.igual(ss.getRangeByName(NOMBRES.CX) !== null, true);
      t.igual(ss.getRangeByName(NOMBRES.DX) !== null, true);
    });
  } finally {
    Resaltado.limpiar();
    UnidadControl.reiniciar();
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    LISTA_REGISTROS.forEach(r => Registros.escribir(r, respaldoReg[r]));
    Registros.escribirBanderas({ ZF: respaldoReg.ZF, CF: respaldoReg.CF, SF: respaldoReg.SF });
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasSimulacion.gs
// ======================================================================
/**
 * pruebas/PruebasSimulacion.gs
 * Pruebas de la interfaz de simulación: log de micro-operaciones, panel de la
 * hoja CPU, resaltado de componentes y funciones del panel lateral.
 * Restaura la RAM y la columna Ensamblador de la hoja Código al terminar.
 */

function probarSimulacion() {
  mostrarReporte_([suiteSimulacion_()]);
}

function suiteSimulacion_() {
  const t = crearSuite_('Simulación');
  const color = c => String(c).toLowerCase();
  const cargar = lineas => {
    const r = Ensamblador.ensamblar(lineas);
    if (!r.ok) throw new Error('el programa de prueba no ensambla');
    Memoria.cargar(0, r.memoria);
    Simulacion.reiniciar();
  };
  const hojaCodigo = SpreadsheetApp.getActive().getSheetByName(HOJAS.CODIGO);
  const respaldoRam = Memoria.volcar();
  const respaldoCodigo = hojaCodigo.getRange(4, 5, 100, 1).getDisplayValues();

  try {
    t.prueba('reiniciar limpia el log', () => {
      SpreadsheetApp.getActive().getSheetByName(HOJAS.LOG).getRange(4, 1).setValue('x');
      Simulacion.reiniciar();
      t.igual(LogMicroops.leerFila(1)[0], '');
    });
    t.prueba('cada paso agrega una fila al log con paso, instrucción, fase y micro-operación', () => {
      cargar(['MOV AX, 5', 'HLT']);
      Simulacion.paso();
      const fila = LogMicroops.leerFila(1);
      t.igual(fila[0], '[Paso 01]');
      t.igual(fila[1].indexOf('#1'), 0);
      t.igual(fila[2], FASES.BUSQUEDA);
      t.igual(fila[3], 'MAR ← PC');
    });
    t.prueba('el log muestra la micro-palabra y sus bits en cada paso', () => {
      const fila = LogMicroops.leerFila(1);
      t.igual(fila[5], 'En_PC · Ld_MAR');
      t.igual(fila[6], '1001 0000 0000 0000 0000 0000 0000 00');
    });
    t.prueba('resaltado: en MAR ← PC, MAR es destino y PC es origen', () => {
      t.igual(color(Resaltado.colorDe('MAR')), color(COLORES.ACTIVO));
      t.igual(color(Resaltado.colorDe('PC')), color(COLORES.ORIGEN));
      t.igual(color(Resaltado.fase_(FASES.BUSQUEDA).getBackground()), color(COLORES.ACTIVO));
    });
    t.prueba('resaltado: en MDR ← RAM[MAR] se pinta la celda de RAM y se limpia MAR', () => {
      Simulacion.paso();
      t.igual(color(Resaltado.colorDe('MDR')), color(COLORES.ACTIVO));
      t.igual(color(UtilMemoria.celdaDe(0x00).getBackground()), color(COLORES.ORIGEN));
      t.igual(color(Resaltado.colorDe('MAR')), color(COLORES.REGISTRO));
    });
    t.prueba('el panel de la hoja CPU muestra primero la micro-operación más reciente', () => {
      const panel = SpreadsheetApp.getActive().getRangeByName(NOMBRES.PANEL_LOG);
      t.igual(String(panel.getCell(1, 1).getDisplayValue()), '2');
      t.igual(String(panel.getCell(2, 1).getDisplayValue()), '1');
    });
    t.prueba('hasta HLT: el log tiene una fila por micro-operación y termina en HLT', () => {
      cargar(['MOV AX, 5', 'ADD AX, 3', 'HLT']);
      const r = Simulacion.hastaDetener();
      t.igual(r.detenido, true);
      t.igual(r.estado, 'DETENIDO');
      t.igual(r.ax, '08h');
      t.igual(LogMicroops.leerFila(r.pasosEjecutados)[3], 'HLT: detener el reloj');
      t.igual(LogMicroops.leerFila(r.pasosEjecutados + 1)[0], '');
    });
    t.prueba('panelPaso(true) ejecuta la instrucción completa', () => {
      cargar(['MOV BX, 7', 'HLT']);
      const r = panelPaso(true);
      t.igual(r.bx, '07h');
      t.igual(r.instruccion, 'MOV BX, 07h');
    });
    t.prueba('cargar informa los errores del programa sin cargarlo', () => {
      hojaCodigo.getRange(4, 5, 100, 1).clearContent();
      hojaCodigo.getRange(4, 5).setValue('MOV AX');
      const r = Simulacion.cargar();
      t.igual(r.ok, false);
      t.igual(r.errores.length, 1);
      t.igual(r.errores[0].indexOf('Línea 1'), 0);
    });
    t.prueba('cargar un programa válido reinicia el CPU', () => {
      hojaCodigo.getRange(4, 5, 2, 1).setValues([['MOV AX, 1'], ['HLT']]);
      const r = Simulacion.cargar();
      t.igual(r.ok, true);
      t.igual(Registros.leerTexto('ESTADO'), 'LISTO');
      t.igual(Memoria.leer(0x00), 0x10);
    });
    t.prueba('control PASO de la hoja CPU: ejecuta un paso y la casilla se desmarca', () => {
      cargar(['MOV AX, 5', 'HLT']);
      const hojaCpu = SpreadsheetApp.getActive().getSheetByName(HOJAS.CPU);
      const casilla = hojaCpu.getRange(FILA_PRIMER_CONTROL + 3, COL_CONTROLES);
      casilla.setValue(true);
      Controles.atender({ range: casilla, value: 'TRUE' });
      t.igual(String(casilla.getValue()), 'false');
      t.igual(Registros.leerTexto('MICROPASO'), 'MAR ← PC');
      t.igual(String(SpreadsheetApp.getActive().getRangeByName(NOMBRES.MENSAJE_CONTROL).getDisplayValue()).indexOf('MAR ← PC') !== -1, true);
    });
    t.prueba('control EJECUTAR corre hasta HLT', () => {
      cargar(['MOV AX, 2', 'ADD AX, 3', 'HLT']);
      SpreadsheetApp.getActive().getRangeByName(NOMBRES.RETARDO).setValue(0);
      const r = Controles.ejecutarContinuo();
      t.igual(r.motivo, 'hlt');
      t.igual(Registros.leer('AX'), 5);
    });
    t.prueba('control PAUSA detiene EJECUTAR antes de terminar', () => {
      cargar(['MOV AX, 1', 'MOV BX, 2', 'HLT']);
      const props = PropertiesService.getDocumentProperties();
      const original = Simulacion.instruccion;
      Simulacion.instruccion = () => { const r = original(); Controles.pausar(); return r; };
      try {
        const r = Controles.ejecutarContinuo();
        t.igual(r.motivo, 'pausa');
        t.igual(Registros.leer('BX'), 0);
      } finally {
        Simulacion.instruccion = original;
        props.setProperty(CLAVE_PAUSA, '0');
      }
    });
  } finally {
    hojaCodigo.getRange(4, 5, 100, 1).setValues(respaldoCodigo);
    VistaCompilador.marcarErrores([]);
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    Simulacion.reiniciar();
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasSwap.gs
// ======================================================================

/**
 * PruebasSwap.gs
 * Pruebas de las 16 paginas virtuales.
 */

function probarSwap() {
  mostrarReporte_([suiteSwap_()]);
}

function suiteSwap_() {
  const t = crearSuite_('Swap');
  const hoja = Swap.asegurarHoja();
  const rango = hoja.getRange(4, 3, 32, 16);
  const respaldo = rango.getDisplayValues();

  try {
    t.prueba('Swap contiene 16 paginas de 32 bytes', () => {
      for (let vpn = 0; vpn < 16; vpn++) {
        t.igual(Swap.leerPagina(vpn).length, 32);
      }
    });

    t.prueba('Escribir y leer pagina 0', () => {
      const bytes = Array.from({length: 32}, (_, i) => i);
      Swap.escribirPagina(0, bytes);

      const leidos = Swap.leerPagina(0);
      t.igual(leidos[0], 0);
      t.igual(leidos[31], 31);
    });

    t.prueba('Escribir y leer ultima pagina', () => {
      Swap.escribirPagina(15, new Array(32).fill(255));
      t.igual(Swap.leerPagina(15)[31], 255);
    });

    t.prueba('Las paginas son independientes', () => {
      Swap.escribirPagina(1, new Array(32).fill(10));
      Swap.escribirPagina(2, new Array(32).fill(20));

      t.igual(Swap.leerPagina(1)[0], 10);
      t.igual(Swap.leerPagina(2)[0], 20);
    });

    t.prueba('Los datos persisten al reabrir la hoja', () => {
      Swap.escribirPagina(3, new Array(32).fill(77));
      Swap.asegurarHoja();
      t.igual(Swap.leerPagina(3)[0], 77);
    });

    t.prueba('Rechaza paginas y bytes invalidos', () => {
      t.lanzaError(() => Swap.leerPagina(-1));
      t.lanzaError(() => Swap.leerPagina(16));
      t.lanzaError(() => Swap.leerPagina(1.5));
      t.lanzaError(() => Swap.escribirPagina(0, [1, 2]));
      t.lanzaError(() =>
        Swap.escribirPagina(0, new Array(32).fill(300))
      );
    });
  } finally {
    rango.setValues(respaldo);
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasTablaMarcos.gs
// ======================================================================

/**
 * PruebasTablaMarcos.gs
 * Issue #8: tabla de paginas virtuales.
 */

function probarTablaMarcos() {
  mostrarReporte_([suiteTablaMarcos_()]);
}

function suiteTablaMarcos_() {
  const t = crearSuite_('Tabla de marcos');
  const rango = TablaMarcos.rango_();
  const respaldo = rango.getValues();

  try {
    t.prueba('La tabla contiene 16 paginas', () => {
      const filas = rango.getValues();
      t.igual(filas.length, 16);

      for (let vpn = 0; vpn < 16; vpn++) {
        t.igual(TablaMarcos.obtener(vpn).vpn, vpn);
      }
    });

    t.prueba('Solo VPN 15 inicia presente', () => {
      for (let vpn = 0; vpn < 15; vpn++) {
        t.igual(TablaMarcos.obtener(vpn).presente, 0);
        t.igual(TablaMarcos.obtener(vpn).pfn, null);
      }

      const pagina15 = TablaMarcos.obtener(15);
      t.igual(pagina15.presente, 1);
      t.igual(pagina15.pfn, 7);
    });

    t.prueba('Actualiza P, PFN, Dirty y Ref', () => {
      TablaMarcos.actualizar(4, {
        presente: 1,
        pfn: 2,
        dirty: 1,
        ref: 1
      });

      const pagina = TablaMarcos.obtener(4);
      t.igual(pagina.presente, 1);
      t.igual(pagina.pfn, 2);
      t.igual(pagina.dirty, 1);
      t.igual(pagina.ref, 1);
    });

    t.prueba('Los cambios persisten en la hoja', () => {
      const pagina = TablaMarcos.obtener(4);
      t.igual(pagina.pfn, 2);
      t.igual(Number(rango.getCell(5, 3).getValue()), 2);
    });

    t.prueba('Puede liberar un marco', () => {
      TablaMarcos.actualizar(4, {
        presente: 0,
        pfn: null,
        dirty: 0,
        ref: 0
      });

      const pagina = TablaMarcos.obtener(4);
      t.igual(pagina.presente, 0);
      t.igual(pagina.pfn, null);
    });

    t.prueba('Una pagina ausente no puede conservar Dirty ni Ref', () => {
      t.lanzaError(() =>
        TablaMarcos.actualizar(2, { dirty: 1 })
      );
      t.lanzaError(() =>
        TablaMarcos.actualizar(2, { ref: 1 })
      );
    });

    t.prueba('No asigna el mismo marco a dos paginas', () => {
      TablaMarcos.actualizar(4, {
        presente: 1,
        pfn: 2
      });

      t.lanzaError(() =>
        TablaMarcos.actualizar(5, {
          presente: 1,
          pfn: 2
        })
      );
    });

    t.prueba('Rechaza direcciones y valores invalidos', () => {
      t.lanzaError(() => TablaMarcos.obtener(-1));
      t.lanzaError(() => TablaMarcos.obtener(16));
      t.lanzaError(() => TablaMarcos.obtener(1.5));
      t.lanzaError(() =>
        TablaMarcos.actualizar(2, { dirty: 3 })
      );
      t.lanzaError(() =>
        TablaMarcos.actualizar(2, { presente: 1, pfn: 7 })
      );
    });

    t.prueba('VPN 15 no puede desalojarse', () => {
      t.lanzaError(() =>
        TablaMarcos.actualizar(15, { presente: 0 })
      );

      t.lanzaError(() =>
        TablaMarcos.actualizar(15, { pfn: 6 })
      );

      t.igual(TablaMarcos.obtener(15).pfn, 7);
    });

  } finally {
    rango.setValues(respaldo);
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasTablero.gs
// ======================================================================
/**
 * pruebas/PruebasTablero.gs
 * Tarea AD-02: guía de estilo única (ESTILO) y tablero del sistema en la hoja CPU.
 * Restaura la RAM, la CPU y los periféricos al terminar.
 */

function probarTablero() {
  mostrarReporte_([suiteTablero_()]);
}

function suiteTablero_() {
  const t = crearSuite_('Estilo y tablero');
  const ss = SpreadsheetApp.getActive();
  const valor = nombre => ss.getRangeByName(nombre).getDisplayValue();
  const respaldoRam = Memoria.volcar();
  const cargar = lineas => {
    const r = Ensamblador.ensamblar(lineas);
    if (!r.ok) throw new Error('no ensambla: ' + r.errores[0].mensaje);
    Ensamblador.cargarEnMemoria(r);
    Simulacion.reiniciar();
  };

  try {
    // ── Guía de estilo ──
    t.prueba('ESTILO define fuentes, marca y colores semánticos', () => {
      t.igual(ESTILO.FUENTE_MONO, 'Roboto Mono');
      ['OSCURO', 'ACENTO', 'TEXTO', 'TEXTO_SUAVE', 'TEXTO_CLARO', 'BORDE'].forEach(k => {
        if (!/^#[0-9A-F]{6}$/i.test(ESTILO.MARCA[k])) throw new Error('MARCA.' + k + ' no es un color');
      });
      ['ACTIVO', 'ORIGEN', 'CONDUCE', 'HIGH_Z', 'HIT', 'MISS'].forEach(k => {
        if (!/^#[0-9A-F]{6}$/i.test(ESTILO.SEMANTICA[k])) throw new Error('SEMANTICA.' + k + ' no es un color');
      });
    });
    t.prueba('COLORES, COLORES_BUSES y la leyenda salen de ESTILO', () => {
      t.igual(COLORES.ACTIVO, ESTILO.SEMANTICA.ACTIVO);
      t.igual(COLORES.REGISTRO, ESTILO.SEMANTICA.REPOSO);
      t.igual(COLORES.ENCABEZADO_FONDO, ESTILO.MARCA.OSCURO);
      t.igual(COLORES_BUSES.CONDUCE, ESTILO.SEMANTICA.CONDUCE);
      t.igual(COLORES_BUSES.HIGH_Z, ESTILO.SEMANTICA.HIGH_Z);
      const semanticos = Object.values(ESTILO.SEMANTICA);
      LEYENDA_COLORES.forEach(l => t.igual(semanticos.indexOf(l[0]) >= 0, true));
    });
    t.prueba('cada hoja del simulador tiene color de pestaña y el compilador queda oculto', () => {
      Object.values(HOJAS).forEach(n => { if (!ESTILO.PESTANAS[n]) throw new Error('sin color de pestaña: ' + n); });
      t.igual(ESTILO.HOJAS_OCULTAS.indexOf(HOJAS.COMPILADOR) >= 0, true);
      t.igual(ESTILO.HOJAS_OCULTAS.indexOf(HOJAS.CPU), -1);
    });
    t.prueba('la hoja CPU tiene la banda de título y el tablero con todos sus campos', () => {
      const cpu = ss.getSheetByName(HOJAS.CPU);
      t.igual(/SIMULADOR DE CPU/.test(cpu.getRange('B1').getDisplayValue()), true);
      t.igual(/TABLERO DEL SISTEMA/.test(cpu.getRange('B39').getDisplayValue()), true);
      Object.values(NOMBRES_TABLERO).forEach(n => { if (!ss.getRangeByName(n)) throw new Error('falta el rango ' + n); });
    });
    t.prueba('hitRate: 3 hits y 1 miss = 75 %; sin accesos = —', () => {
      t.igual(VistaTablero.hitRate(3, 1), '75 %');
      t.igual(VistaTablero.hitRate(0, 0), '—');
    });

    // ── Tablero en ejecución ──
    t.prueba('después de un PASO muestra la micro-palabra y el bus del paso (MAR ← PC)', () => {
      cargar(['MOV AX, 5', 'HLT']);
      Simulacion.paso();
      t.igual(valor(NOMBRES_TABLERO.MICRO), 'En_PC · Ld_MAR');
      t.igual(valor(NOMBRES_TABLERO.BITS).replace(/ /g, '').length, COLUMNAS_MICROPALABRA.length);
      t.igual(/PC → MAR/.test(valor(NOMBRES_TABLERO.BUSES)), true);
    });
    t.prueba('REINICIAR deja la micro-palabra y los buses en reposo', () => {
      Simulacion.reiniciar();
      t.igual(valor(NOMBRES_TABLERO.MICRO), DISENO_TABLERO.SIN_PALABRA);
      t.igual(valor(NOMBRES_TABLERO.BUSES), DISENO_TABLERO.BUS_EN_REPOSO);
    });
    t.prueba('un programa con OUT muestra el texto del LCD y la cola del teclado', () => {
      cargar(['MOV BX, 41h', 'OUT [LCD], BX', 'HLT']);
      Perifericos.teclado.reiniciar();
      Simulacion.hastaDetener();
      t.igual(valor(NOMBRES_TABLERO.LCD).charAt(0), 'A');
      t.igual(valor(NOMBRES_TABLERO.TECLADO), '0 / 8');
    });
    t.prueba('opcode inválido: IR, estado y la celda de RAM en rojo y alerta en el tablero; REINICIAR la borra', () => {
      const rojo = ESTILO.SEMANTICA.MISS.toLowerCase();
      const fondo = r => String(r.getBackground()).toLowerCase();
      Memoria.cargar(0, [0xFE]);
      Simulacion.reiniciar();
      let mensaje = '';
      try { Simulacion.instruccion(); } catch (e) { mensaje = e.message; }
      t.igual(/Opcode inválido FEh/.test(mensaje), true);
      t.igual(fondo(Registros.rango_('IR')), rojo);
      t.igual(fondo(Registros.rango_('ESTADO')), rojo);
      t.igual(fondo(UtilMemoria.celdaDe(0x00)), rojo);
      t.igual(/OPCODE INVÁLIDO FEh/.test(VistaTablero.textoNota()), true);
      t.igual(/OPCODE INVÁLIDO/.test(Registros.leerTexto('MICROPASO')), true);
      Simulacion.reiniciar();
      t.igual(fondo(Registros.rango_('IR')), COLORES.REGISTRO.toLowerCase());
      t.igual(VistaTablero.textoNota(), DISENO_TABLERO.NOTA);
    });
    t.prueba('la tabla de caché tiene 3 niveles con hits, misses y hit rate', () => {
      const filas = ss.getRangeByName(NOMBRES_TABLERO.CACHE).getDisplayValues();
      t.igual(filas.length, 3);
      filas.forEach(f => { if (f[2] !== '—' && !/^\d+ %$/.test(f[2])) throw new Error('hit rate inválido: ' + f[2]); });
    });
  } finally {
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    Perifericos.teclado.reiniciar();
    Simulacion.reiniciar();
  }
  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasUnidadControl.gs
// ======================================================================
/**
 * pruebas/PruebasUnidadControl.gs
 * Pruebas del ciclo de instrucción completo sobre la hoja: cada prueba
 * ensambla un programa corto, lo carga en RAM y lo ejecuta con la Unidad
 * de Control. La RAM se respalda antes y se restaura al final.
 */

function probarUnidadControl() {
  mostrarReporte_([suiteUnidadControl_()]);
}

function suiteUnidadControl_() {
  const t = crearSuite_('Unidad de control');
  const cargar = lineas => {
    const r = Ensamblador.ensamblar(lineas);
    if (!r.ok) throw new Error('el programa de prueba no ensambla: ' + r.errores[0].mensaje);
    Memoria.cargar(0, r.memoria);
    UnidadControl.reiniciar();
  };
  const respaldoRam = Memoria.volcar();

  try {
    t.prueba('búsqueda: 4 micro-pasos (MAR ← PC, MDR ← RAM, IR ← MDR, PC + 1)', () => {
      cargar(['MOV AX, 5', 'HLT']);
      const fases = [];
      for (let i = 0; i < 4; i++) fases.push(UnidadControl.paso().fase);
      t.igual(fases.join(','), [FASES.BUSQUEDA, FASES.BUSQUEDA, FASES.BUSQUEDA, FASES.BUSQUEDA].join(','));
      t.igual(Registros.leer('MAR'), 0x00);
      t.igual(Registros.leer('MDR'), 0x10);
      t.igual(Registros.leer('IR'), 0x10);
      t.igual(Registros.leer('PC'), 0x01);
    });
    t.prueba('decodificación: identifica la instrucción y busca el operando', () => {
      const ev = UnidadControl.paso();
      t.igual(ev.fase, FASES.DECODIFICACION);
      t.igual(Registros.leerTexto('DECODIFICADO'), 'MOV AX, inm');
      UnidadControl.paso(); UnidadControl.paso(); UnidadControl.paso();
      t.igual(Registros.leerTexto('DECODIFICADO'), 'MOV AX, 05h');
      t.igual(Registros.leer('PC'), 0x02);
    });
    t.prueba('ejecución y almacenamiento: MOV AX, 5 deja AX = 05h', () => {
      UnidadControl.ejecutarInstruccion();
      t.igual(Registros.leer('AX'), 5);
    });
    t.prueba('HLT detiene el CPU y los pasos siguientes no hacen nada', () => {
      UnidadControl.ejecutarInstruccion();
      t.igual(UnidadControl.estaDetenido(), true);
      t.igual(Registros.leerTexto('ESTADO'), 'DETENIDO');
      t.igual(UnidadControl.paso().detenido, true);
    });
    t.prueba('LOAD y STORE pasan por MAR y MDR', () => {
      cargar(['.data', 'x DB 9', 'y DB 0', '.code', 'LOAD AX, [x]', 'STORE [y], AX', 'HLT']);
      UnidadControl.ejecutarHastaDetener();
      t.igual(Registros.leer('AX'), 9);
      t.igual(Memoria.leer(0x81), 9);
    });
    t.prueba('SUB AX, 5 con AX = 5 deja AX = 0 y ZF = 1', () => {
      cargar(['MOV AX, 5', 'SUB AX, 5', 'HLT']);
      UnidadControl.ejecutarHastaDetener();
      t.igual(Registros.leer('AX'), 0);
      t.igual(Registros.leerBanderas().ZF, 1);
    });
    t.prueba('CMP actualiza banderas sin cambiar AX', () => {
      cargar(['MOV AX, 7', 'CMP AX, 7', 'HLT']);
      UnidadControl.ejecutarHastaDetener();
      t.igual(Registros.leer('AX'), 7);
      t.igual(Registros.leerBanderas().ZF, 1);
    });
    t.prueba('JZ salta cuando ZF = 1', () => {
      cargar(['MOV AX, 1', 'CMP AX, 1', 'JZ si', 'MOV BX, 2', 'HLT', 'si: MOV BX, 9', 'HLT']);
      UnidadControl.ejecutarHastaDetener();
      t.igual(Registros.leer('BX'), 9);
    });
    t.prueba('JNZ no salta cuando ZF = 1', () => {
      cargar(['MOV AX, 1', 'CMP AX, 1', 'JNZ si', 'MOV BX, 2', 'HLT', 'si: MOV BX, 9', 'HLT']);
      UnidadControl.ejecutarHastaDetener();
      t.igual(Registros.leer('BX'), 2);
    });
    t.prueba('programa completo: 4 × 2 por sumas sucesivas = 8 en memoria', () => {
      const programa = PROGRAMA_PRUEBA_MULTIPLICACION
        .map(l => l.replace('a    DB 5', 'a    DB 4').replace('b    DB 3', 'b    DB 2'));
      cargar(programa);
      UnidadControl.ejecutarHastaDetener();
      t.igual(Memoria.leer(0x82), 8);
      t.igual(Memoria.leer(0x81), 0);
    });
    // ── Micro-palabra emitida por la UC (tarea 1-6) ──
    t.prueba('MicroOperaciones.palabraDeControl: una palabra por micro-operación en las 4 fases', () => {
      const ops = MicroOperaciones.busqueda().concat(MicroOperaciones.planificar(ISA.porOpcode(0x10)));
      const fases = new Set(ops.map(op => op.fase));
      t.igual(fases.size, 4);
      ops.forEach(op => t.igual(Array.isArray(MicroPalabra.aBits(MicroOperaciones.palabraDeControl(op))), true));
      const salto = { fase: FASES.EJECUCION, tipo: 'salto', bandera: 'ZF', valor: 1 };
      t.igual(MicroPalabra.describir(MicroOperaciones.palabraDeControl(salto, { ZF: 1 })), 'Ld_PC · En_MDR');
      t.igual(MicroPalabra.describir(MicroOperaciones.palabraDeControl(salto, { ZF: 0 })), '(ninguna)');
    });
    t.prueba('micro-palabra: la búsqueda emite las 4 palabras de la guía', () => {
      cargar(['MOV AX, 5', 'HLT']);
      const palabras = [];
      for (let i = 0; i < 5; i++) palabras.push(UnidadControl.paso().micropalabra);
      t.igual(palabras.join(' | '), 'En_PC · Ld_MAR | Mem_R · Ld_MDR · En_RAM | En_MDR · Ld_IR | Inc_PC | (ninguna)');
    });
    t.prueba('micro-palabra: cada evento trae palabra, bits y estado de los buses', () => {
      cargar(['MOV AX, 5', 'HLT']);
      const ev = UnidadControl.paso();
      t.igual(MicroPalabra.leer(ev.palabra, 'En_PC'), 1);
      t.igual(ev.micropalabraBits, '1001 0000 0000 0000 0000 0000 0000 00');
      t.igual(ev.buses.buffers.PC, CONDUCE);
      t.igual(ev.buses.buffers.MDR, HIGH_Z);
      t.igual(ev.descripcionBuses.indexOf('Bus interno: PC → MAR'), 0);
      t.igual(ev.historial[0].micropalabra, 'En_PC · Ld_MAR');
    });
    t.prueba('micro-palabra: la ALU emite ALU_op y Ld_FLAGS', () => {
      cargar(['MOV CX, 2', 'ADD CX, 3', 'HLT']);
      const vistas = [];
      UnidadControl.suscribir(e => vistas.push(e.micropalabra));
      UnidadControl.ejecutarHastaDetener();
      UnidadControl.limpiarSuscriptores();
      t.igual(vistas.indexOf('Ld_FLAGS · ALU_op=ADD') >= 0, true);
      t.igual(vistas.indexOf('En_ALU · Ld_CX') >= 0, true);
      t.igual(Registros.leer('CX'), 5);
    });
    t.prueba('micro-palabra: salto tomado activa Ld_PC; salto no tomado no activa nada', () => {
      const saltos = [];
      UnidadControl.suscribir(e => { if (e.microop.tipo === 'salto') saltos.push(e.micropalabra); });
      cargar(['MOV AX, 1', 'CMP AX, 1', 'JZ fin', 'MOV BX, 9', 'fin: HLT']);
      UnidadControl.ejecutarHastaDetener();
      cargar(['MOV AX, 1', 'CMP AX, 2', 'JZ fin', 'MOV BX, 9', 'fin: HLT']);
      UnidadControl.ejecutarHastaDetener();
      UnidadControl.limpiarSuscriptores();
      t.igual(saltos.join(' | '), 'Ld_PC · En_MDR | (ninguna)');
    });
    t.prueba('micro-palabra: un programa con los 4 registros nunca tiene dos emisores', () => {
      cargar(['.data', 'x DB 4', 'y DB 0', '.code', 'LOAD CX, [x]', 'MOV DX, 0', 'vuelta: ADD DX, 2',
        'MOV AX, DX', 'MOV BX, AX', 'DEC CX', 'JNZ vuelta', 'STORE [y], DX', 'HLT']);
      let pasos = 0, maxEmisores = 0;
      UnidadControl.suscribir(e => {
        pasos++;
        maxEmisores = Math.max(maxEmisores, MicroPalabra.emisores(e.palabra).length);
      });
      UnidadControl.ejecutarHastaDetener();
      UnidadControl.limpiarSuscriptores();
      t.igual(Memoria.leer(0x81), 8);
      t.igual(pasos > 50, true);
      t.igual(maxEmisores, 1);
    });
    t.prueba('micro-palabra inválida (AX ← RAM sin MDR) detiene el CPU con ERROR sin ejecutar el paso', () => {
      cargar(['HLT']);
      Registros.escribir('AX', 0x11);
      PropertiesService.getDocumentProperties().setProperty(CLAVE_ESTADO_UC, JSON.stringify({
        cola: [{ fase: FASES.EJECUCION, tipo: 'bus', origen: 'RAM', destino: 'AX', acceso: 'D' }]
      }));
      let mensaje = '';
      try { UnidadControl.paso(); } catch (e) { mensaje = e.message; }
      t.igual(/MDR/.test(mensaje), true);
      t.igual(Registros.leerTexto('ESTADO'), 'ERROR');
      t.igual(Registros.leer('AX'), 0x11);
    });
    t.prueba('NOP recorre el ciclo sin cambiar registros ni usar el bus', () => {
      cargar(['MOV AX, 3', 'NOP', 'HLT']);
      UnidadControl.ejecutarInstruccion();
      const palabras = [];
      UnidadControl.suscribir(e => { if (e.fase === FASES.EJECUCION || e.fase === FASES.ALMACENAMIENTO) palabras.push(e.micropalabra); });
      const evento = UnidadControl.ejecutarInstruccion();
      UnidadControl.limpiarSuscriptores();
      t.igual(evento.instruccion, 'NOP');
      t.igual(Registros.leer('AX'), 0x03);
      t.igual(Registros.leer('PC'), 0x03);
      t.igual(palabras.join(' | '), '(ninguna) | (ninguna)');
      UnidadControl.ejecutarHastaDetener();
      t.igual(UnidadControl.estaDetenido(), true);
    });
    t.prueba('opcode inválido detiene el CPU con estado ERROR', () => {
      Memoria.cargar(0, [0xFF]);
      UnidadControl.reiniciar();
      t.lanzaError(() => UnidadControl.ejecutarInstruccion());
      t.igual(Registros.leerTexto('ESTADO'), 'ERROR');
    });
    t.prueba('el error de opcode inválido trae código, dirección y valor para la alerta', () => {
      Memoria.cargar(0, [0x10, 0x05, 0xFE]);          // MOV AX, 5 y después un byte que no es instrucción
      UnidadControl.reiniciar();
      UnidadControl.ejecutarInstruccion();
      let error = null;
      try { UnidadControl.ejecutarInstruccion(); } catch (e) { error = e; }
      t.igual(error !== null, true);
      t.igual(error.codigo, 'OPCODE_INVALIDO');
      t.igual(error.direccion, 0x02);
      t.igual(error.valor, 0xFE);
      t.igual(/FEh.*02h/.test(error.message), true);
    });
  } finally {
    UnidadControl.limpiarSuscriptores();
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    UnidadControl.reiniciar();
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasVistaBuses.gs
// ======================================================================
/**
 * pruebas/PruebasVistaBuses.gs
 * Pruebas del panel de buses y buffers tri-estado (tarea 1-7, hoja "Buses"):
 * secciones visibles, colores por estado del buffer y actualización de la
 * micro-palabra en cada micro-paso. Restaura RAM y CPU al terminar.
 */

function probarVistaBuses() {
  mostrarReporte_([suiteVistaBuses_()]);
}

function suiteVistaBuses_() {
  const t = crearSuite_('Vista de buses');
  const color = r => String(r.getBackground()).toLowerCase();
  const verde = COLORES_BUSES.CONDUCE.toLowerCase();
  const gris = COLORES_BUSES.HIGH_Z.toLowerCase();
  const ambar = COLORES_BUSES.CARGA.toLowerCase();
  const evento = (senales, paso) => {
    const palabra = MicroPalabra.crear(senales);
    const buses = Bus.estadoBuses(palabra);
    return { paso: paso || 1, fase: FASES.BUSQUEDA, descripcion: 'prueba', palabra: palabra,
      buses: buses, descripcionBuses: Bus.describirBuses(buses) };
  };
  const respaldoRam = Memoria.volcar();

  try {
    t.prueba('la hoja Buses existe con las secciones de los buses interno, externo, direcciones y control', () => {
      const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.BUSES);
      t.igual(hoja !== null, true);
      const D = DISENO_BUSES;
      t.igual(/INTERNO/.test(hoja.getRange(D.INTERNO.titulo, D.COL_ETIQUETA).getValue()), true);
      t.igual(/EXTERNO/.test(hoja.getRange(D.EXTERNO.titulo, D.COL_ETIQUETA).getValue()), true);
      t.igual(/DIRECCIONES/.test(hoja.getRange(D.DIRECCIONES.titulo, D.COL_ETIQUETA).getValue()), true);
      t.igual(/CONTROL/.test(hoja.getRange(D.CONTROL.titulo, D.COL_ETIQUETA).getValue()), true);
    });
    t.prueba('cada buffer y cada señal de la micro-palabra tiene su celda', () => {
      BUFFERS_BUS.filter(c => c !== 'MAR').forEach(c => {
        const seccion = DISENO_BUSES.INTERNO.emisores.indexOf(c) >= 0 ? 'INTERNO' : 'EXTERNO';
        t.igual(VistaBuses.celda(seccion, 'nombres', c).getValue(), c);
      });
      t.igual(VistaBuses.celda('DIRECCIONES', 'nombres', 'MAR').getValue(), 'MAR');
      const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.BUSES);
      const senales = hoja.getRange(DISENO_BUSES.PALABRA.senales, DISENO_BUSES.COL_INICIO, 1, 30).getValues()[0];
      t.igual(senales.join(','), COLUMNAS_MICROPALABRA.join(','));
    });
    t.prueba('en reposo todos los buffers están en HIGH-Z (gris) y los bits en 0', () => {
      VistaBuses.limpiar();
      t.igual(VistaBuses.celda('INTERNO', 'estados', 'PC').getValue(), HIGH_Z);
      t.igual(color(VistaBuses.celda('EXTERNO', 'estados', 'RAM')), gris);
      t.igual(color(VistaBuses.celdaLinea('INTERNO')), gris);
      t.igual(VistaBuses.celdaBit('En_PC').getValue(), '0');
    });
    t.prueba('MAR ← PC: PC conduce en verde, el resto en gris, MAR carga en ámbar', () => {
      VistaBuses.actualizar(evento(['En_PC', 'Ld_MAR']));
      t.igual(VistaBuses.celda('INTERNO', 'estados', 'PC').getValue(), CONDUCE);
      t.igual(color(VistaBuses.celda('INTERNO', 'estados', 'PC')), verde);
      t.igual(VistaBuses.celda('INTERNO', 'estados', 'MDR').getValue(), HIGH_Z);
      t.igual(color(VistaBuses.celda('INTERNO', 'estados', 'MDR')), gris);
      t.igual(color(VistaBuses.celda('INTERNO', 'receptores', 'MAR')), ambar);
      t.igual(color(VistaBuses.celda('INTERNO', 'receptores', 'IR')) === ambar, false);
      t.igual(color(VistaBuses.celdaLinea('INTERNO')), verde);
      t.igual(VistaBuses.celdaLinea('INTERNO').getValue(), 'PC → MAR');
      t.igual(color(VistaBuses.celdaLinea('EXTERNO')), gris);
    });
    t.prueba('MDR ← RAM: el bus externo y el de direcciones se activan, Read = 1', () => {
      VistaBuses.actualizar(evento(['Mem_R', 'En_RAM', 'Ld_MDR'], 2));
      t.igual(color(VistaBuses.celda('EXTERNO', 'estados', 'RAM')), verde);
      t.igual(color(VistaBuses.celda('INTERNO', 'estados', 'PC')), gris);
      t.igual(color(VistaBuses.celdaLinea('INTERNO')), gris);
      t.igual(VistaBuses.celdaLinea('EXTERNO').getValue(), 'RAM → MDR');
      t.igual(color(VistaBuses.celda('DIRECCIONES', 'estados', 'MAR')), verde);
      t.igual(/MEMORIA/.test(VistaBuses.celdaLinea('DIRECCIONES').getValue()), true);
      t.igual(VistaBuses.celda('CONTROL', 'valores', 'Read').getValue(), '1');
      t.igual(VistaBuses.celda('CONTROL', 'valores', 'Write').getValue(), '0');
    });
    t.prueba('el MDR conduce en el bus que corresponde: interno (MDR → IR) o externo (MDR → RAM)', () => {
      VistaBuses.actualizar(evento(['En_MDR', 'Ld_IR']));
      t.igual(color(VistaBuses.celda('INTERNO', 'estados', 'MDR')), verde);
      t.igual(color(VistaBuses.celda('EXTERNO', 'estados', 'MDR')), gris);
      VistaBuses.actualizar(evento(['En_MDR', 'Mem_W']));
      t.igual(color(VistaBuses.celda('INTERNO', 'estados', 'MDR')), gris);
      t.igual(color(VistaBuses.celda('EXTERNO', 'estados', 'MDR')), verde);
      t.igual(color(VistaBuses.celda('EXTERNO', 'receptores', 'RAM')), ambar);
    });
    t.prueba('los bits de la micro-palabra en 1 se resaltan', () => {
      VistaBuses.actualizar(evento(['Ld_FLAGS', 'ALU_op=ADD']));
      t.igual(VistaBuses.celdaBit('Ld_FLAGS').getValue(), '1');
      t.igual(color(VistaBuses.celdaBit('Ld_FLAGS')), COLORES_BUSES.BIT_1.toLowerCase());
      t.igual(VistaBuses.celdaBit('ALU_op0').getValue(), '1');
      t.igual(VistaBuses.celdaBit('ALU_op1').getValue(), '0');
      t.igual(color(VistaBuses.celdaBit('En_PC')), COLORES_BUSES.BIT_0.toLowerCase());
      t.igual(color(VistaBuses.celdaLinea('INTERNO')), gris);
    });
    t.prueba('un bit En_* en 1 se pinta en verde (buffer que conduce) y otra señal en 1 en ámbar', () => {
      VistaBuses.actualizar(evento(['En_PC', 'Ld_MAR']));
      t.igual(color(VistaBuses.celdaBit('En_PC')), COLORES_BUSES.BIT_EN.toLowerCase());
      t.igual(color(VistaBuses.celdaBit('Ld_MAR')), COLORES_BUSES.BIT_1.toLowerCase());
      t.igual(color(VistaBuses.celdaBit('En_MDR')), COLORES_BUSES.BIT_0.toLowerCase());
      t.igual(color(VistaBuses.celdaSenal('En_PC')), COLORES_BUSES.BIT_EN.toLowerCase());
      t.igual(color(VistaBuses.celdaSenal('Ld_MAR')), COLORES_BUSES.BIT_1.toLowerCase());
      t.igual(color(VistaBuses.celdaSenal('Ld_IR')), COLORES_BUSES.NOMBRE.toLowerCase());
    });
    t.prueba('coloresBits: exactamente un bit verde por paso con emisor (regla D-8)', () => {
      const verdes = p => VistaBuses.coloresBits(p).filter(c => c === COLORES_BUSES.BIT_EN).length;
      t.igual(verdes(MicroPalabra.crear(['Mem_R', 'En_RAM', 'Ld_MDR'])), 1);
      t.igual(verdes(MicroPalabra.crear(['Inc_PC'])), 0);
      t.igual(VistaBuses.coloresBits(MicroPalabra.vacia()).every(c => c === COLORES_BUSES.BIT_0), true);
    });
    t.prueba('la micro-palabra se actualiza en cada micro-paso de la simulación', () => {
      const r = Ensamblador.ensamblar(['MOV AX, 5', 'HLT']);
      Memoria.cargar(0, r.memoria);
      UnidadControl.reiniciar();
      VistaBuses.limpiar();
      const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.BUSES);
      const activas = () => hoja.getRange(DISENO_BUSES.PALABRA.activas, DISENO_BUSES.COL_INICIO).getValue();
      const vistos = [];
      for (let i = 0; i < 4; i++) { Simulacion.paso(); vistos.push(activas()); }
      t.igual(vistos.join(' | '), 'En_PC · Ld_MAR | Mem_R · Ld_MDR · En_RAM | En_MDR · Ld_IR | Inc_PC');
      t.igual(/^\[Paso 04\]/.test(hoja.getRange(DISENO_BUSES.FILA_PASO, DISENO_BUSES.COL_INICIO).getValue()), true);
      t.igual(color(VistaBuses.celdaLinea('INTERNO')), gris);   // PC + 1 no usa el bus
    });
    t.prueba('reiniciar la simulación deja el panel en reposo', () => {
      Simulacion.reiniciar();
      t.igual(VistaBuses.celdaBit('Inc_PC').getValue(), '0');
      t.igual(VistaBuses.celda('INTERNO', 'estados', 'MDR').getValue(), HIGH_Z);
    });
    t.prueba('un evento sin micro-palabra no falla y deja el panel en reposo', () => {
      VistaBuses.actualizar({ detenido: true });
      VistaBuses.actualizar(null);
      t.igual(color(VistaBuses.celdaLinea('EXTERNO')), gris);
    });
  } finally {
    UtilMemoria.rangoMatriz().setValues(UtilMemoria.aMatriz(respaldoRam));
    UnidadControl.reiniciar();
    VistaBuses.limpiar();
  }

  return t;
}

// ======================================================================
// ARCHIVO: src/pruebas/PruebasVisualFallos.gs
// ======================================================================

/**
 * PruebasVisualFallos.gs
 * Issue #17 - Visualizacion y contadores Page Fault.
 */

function probarVisualFallos() {
  mostrarReporte_([suiteVisualFallos_()]);
}

function suiteVisualFallos_() {
  const t = crearSuite_('Visualizacion Page Fault');

  const ss = SpreadsheetApp.getActive();
  const tabla = TablaMarcos.rango_();
  const hojaTabla = ss.getSheetByName(HOJAS.TABLA_MARCOS);
  const hojaRam = ss.getSheetByName(HOJAS.RAM);
  const hojaLog = ss.getSheetByName(HOJAS.LOG);

  const respaldoTabla = tabla.getValues();
  const respaldoRam = Memoria.volcar();

  const coloresTabla = hojaTabla.getRange('B4:E19');
  const respaldoColoresTabla = coloresTabla.getBackgrounds();
  const coloresRam = UtilMemoria.rangoMatriz();
  const respaldoColoresRam = coloresRam.getBackgrounds();

  const panel = hojaTabla.getRange('G16:H18');
  const respaldoPanel = panel.getValues();
  const contadores = hojaTabla.getRange('H23:H25');
  const respaldoContadores = contadores.getValues();
  const log = hojaLog.getRange('G16:J17');
  const respaldoLog = log.getValues();

  const politicaAnterior = ManejadorFallos.politica();
  const modoAnterior = MMU.estaActiva();
  const cacheAnterior = Cache.cargarEstado_();

  const props = PropertiesService.getDocumentProperties();
  const historialAnterior = props.getProperty(
    ManejadorFallos.CLAVE_ESTADO
  );

  function escenario() {
    MMU.activarMemoriaVirtual(false);

    const filas = [];

    for (let vpn = 0; vpn < 16; vpn++) {
      filas.push([
        vpn,
        vpn === 15 ? 1 : 0,
        vpn === 15 ? 7 : '',
        0,
        0
      ]);
    }

    tabla.setValues(filas);
    ManejadorFallos.reiniciar();
    Cache.reiniciar();
  }

  try {
    t.prueba('Page Fault resalta VPN en rojo', () => {
      escenario();

      ManejadorFallos.resolver(3);

      t.igual(
        hojaTabla.getRange('B7').getBackground(),
        '#ffcdd2'
      );
    });

    t.prueba('Resalta el marco fisico de destino', () => {
      escenario();

      const r = ManejadorFallos.resolver(3);

      t.igual(r.pfnAsignado, 0);

      t.igual(
        hojaRam.getRange('C4').getBackground(),
        '#ffd54f'
      );

      t.igual(
        hojaTabla.getRange('H17').getValue(),
        'PFN 0'
      );
    });

    t.prueba('Cuenta fallos sin desalojos', () => {
      escenario();

      ManejadorFallos.resolver(2);
      ManejadorFallos.resolver(3);

      t.igual(hojaTabla.getRange('H23').getValue(), 2);
      t.igual(hojaTabla.getRange('H24').getValue(), 0);
    });

    t.prueba('Cuenta desalojos con RAM llena', () => {
      escenario();

      for (let vpn = 0; vpn < 7; vpn++) {
        ManejadorFallos.resolver(vpn);
      }

      const r = ManejadorFallos.resolver(8);

      t.igual(r.victima, 0);
      t.igual(hojaTabla.getRange('H23').getValue(), 8);
      t.igual(hojaTabla.getRange('H24').getValue(), 1);
      t.igual(TablaMarcos.obtener(15).pfn, 7);
    });

    t.prueba('Pagina presente no incrementa fallos', () => {
      escenario();

      ManejadorFallos.resolver(2);
      ManejadorFallos.resolver(2);

      t.igual(hojaTabla.getRange('H23').getValue(), 1);
      t.igual(hojaTabla.getRange('H24').getValue(), 0);
    });

    t.prueba('Reiniciar limpia los contadores', () => {
      escenario();

      ManejadorFallos.resolver(2);
      ManejadorFallos.reiniciar();

      t.igual(hojaTabla.getRange('H23').getValue(), 0);
      t.igual(hojaTabla.getRange('H24').getValue(), 0);
      t.igual(hojaTabla.getRange('H25').getValue(), '—');
    });

    t.prueba('Actualiza el ultimo resaltado', () => {
      escenario();

      ManejadorFallos.resolver(0);
      ManejadorFallos.resolver(1);

      t.igual(
        hojaTabla.getRange('B4').getBackground(),
        '#ffffff'
      );

      t.igual(
        hojaTabla.getRange('B5').getBackground(),
        '#ffcdd2'
      );

      t.igual(
        hojaRam.getRange('C4').getBackground(),
        '#e3f2fd'
      );

      t.igual(
        hojaRam.getRange('C6').getBackground(),
        '#ffd54f'
      );
    });

  } finally {
    MMU.activarMemoriaVirtual(false);

    tabla.setValues(respaldoTabla);
    UtilMemoria.rangoMatriz().setValues(
      UtilMemoria.aMatriz(respaldoRam)
    );

    coloresTabla.setBackgrounds(respaldoColoresTabla);
    coloresRam.setBackgrounds(respaldoColoresRam);

    panel.setValues(respaldoPanel);
    contadores.setValues(respaldoContadores);
    log.setValues(respaldoLog);

    Cache.guardarEstado_(cacheAnterior);

    ManejadorFallos.seleccionarPolitica(politicaAnterior);

    if (historialAnterior === null) {
      props.deleteProperty(ManejadorFallos.CLAVE_ESTADO);
    } else {
      props.setProperty(
        ManejadorFallos.CLAVE_ESTADO,
        historialAnterior
      );
    }

    MMU.activarMemoriaVirtual(modoAnterior);
  }

  return t;
}
