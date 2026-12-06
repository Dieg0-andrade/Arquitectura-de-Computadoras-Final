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
