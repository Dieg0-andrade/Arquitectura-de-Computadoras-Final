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
