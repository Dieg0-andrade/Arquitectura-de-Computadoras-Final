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
