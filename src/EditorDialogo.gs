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