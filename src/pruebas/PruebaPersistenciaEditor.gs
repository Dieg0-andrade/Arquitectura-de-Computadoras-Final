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