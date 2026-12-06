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
