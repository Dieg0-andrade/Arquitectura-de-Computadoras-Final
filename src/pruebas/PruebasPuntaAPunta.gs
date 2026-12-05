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
