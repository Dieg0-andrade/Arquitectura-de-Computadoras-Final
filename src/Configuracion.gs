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
