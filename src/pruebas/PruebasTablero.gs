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
