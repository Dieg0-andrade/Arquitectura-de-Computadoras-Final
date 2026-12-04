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