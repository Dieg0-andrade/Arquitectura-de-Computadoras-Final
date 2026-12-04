
/**
 * MMU.gs
 * Traduccion de direcciones virtuales de 9 bits.
 *
 * VPN = dirVirtual >> 5
 * offset = dirVirtual & 31
 * dirFisica = PFN * 32 + offset
 *
 * La traduccion consulta TablaMarcos.
 * El Page Fault se resolvera en otra tarea.
 */

const MMU = {


  
  CLAVE_VIRTUAL: 'MMU_VIRTUAL_ACTIVA',

  // Copia en memoria del modo (tarea 1-10): estaActiva() se consulta en cada
  // acceso a memoria y leer PropertiesService cada vez es muy lento en Sheets.
  // Solo activarMemoriaVirtual() cambia el modo, así que la copia es exacta.
  activa_: null,

  activarMemoriaVirtual(activa) {
    PropertiesService.getDocumentProperties()
      .setProperty(
        MMU.CLAVE_VIRTUAL,
        activa ? '1' : '0'
      );
    MMU.activa_ = Boolean(activa);
  },

  estaActiva() {
    if (MMU.activa_ === null) {
      MMU.activa_ = PropertiesService.getDocumentProperties()
        .getProperty(MMU.CLAVE_VIRTUAL) === '1';
    }
    return MMU.activa_;
  },


  /** Traduce una direccion virtual usando la tabla. */

traducir(dirVirtual) {
  if (!Number.isInteger(dirVirtual) ||
      dirVirtual < 0 || dirVirtual > 0x1FF) {
    const error = new Error(
      'Direccion virtual fuera de rango: ' + dirVirtual +
      ' (rango valido: 000h-1FFh)'
    );
    error.codigo = 'MEMORY_ADDRESS_OUT_OF_RANGE';
    error.dirVirtual = dirVirtual;
    throw error;
  }

  const vpn = dirVirtual >> 5;
  const offset = dirVirtual & 31;

  let pagina;

  try {
    pagina = TablaMarcos.obtener(vpn);
  } catch (e) {
    const error = MMU.errorTabla_(
      vpn, 'presente',
      'No se pudo consultar la entrada: ' + e.message
    );
    throw error;
  }

  if (!pagina ||
      (pagina.presente !== 0 && pagina.presente !== 1)) {
    throw MMU.errorTabla_(
      vpn, 'presente',
      'Bit Present invalido'
    );
  }

  if (pagina.dirty !== 0 && pagina.dirty !== 1) {
    throw MMU.errorTabla_(
      vpn, 'dirty',
      'Bit Dirty invalido'
    );
  }

  if (pagina.ref !== 0 && pagina.ref !== 1) {
    throw MMU.errorTabla_(
      vpn, 'ref',
      'Bit Ref invalido'
    );
  }

  if (vpn === 15) {
    if (pagina.presente !== 1 || pagina.pfn !== 7) {
      throw MMU.errorTabla_(
        vpn, 'pfn',
        'La pagina de E/S debe permanecer presente en PFN 7'
      );
    }
  } else if (pagina.presente === 1) {
    if (!Number.isInteger(pagina.pfn) ||
        pagina.pfn < 0 || pagina.pfn > 6) {
      throw MMU.errorTabla_(
        vpn, 'pfn',
        'Marco fisico invalido o reservado'
      );
    }
  } else {
    if (pagina.pfn !== null) {
      throw MMU.errorTabla_(
        vpn, 'pfn',
        'Una pagina ausente no puede tener PFN'
      );
    }

    if (pagina.dirty !== 0 || pagina.ref !== 0) {
      throw MMU.errorTabla_(
        vpn, 'dirty',
        'Una pagina ausente no puede tener Dirty ni Ref'
      );
    }
  }

  // Comprobar que ningun otro proceso de pagina
  // este utilizando el mismo marco fisico.
  if (pagina.presente === 1 && vpn !== 15) {
    const filas = TablaMarcos.rango_().getValues();

    for (let i = 0; i < filas.length; i++) {
      if (i === vpn) continue;

      const presente = Number(filas[i][1]);
      const pfn = filas[i][2];

      if (presente === 1 &&
          pfn !== '' && pfn !== null &&
          Number(pfn) === pagina.pfn) {
        throw MMU.errorTabla_(
          vpn, 'pfn',
          'El PFN ' + pagina.pfn +
          ' tambien esta asignado a VPN ' + i
        );
      }
    }
  }

  MMU.limpiarResaltado_(vpn);

  const presente = pagina.presente === 1;
  const pfn = presente ? pagina.pfn : null;

  const dirFisica = presente
    ? pfn * 32 + offset
    : null;

  return {
    vpn: vpn,
    offset: offset,
    presente: presente,
    pfn: pfn,
    dirFisica: dirFisica
  };
},

// Genera un error identificable y resalta la celda
// de la tabla de paginas que contiene el problema.
errorTabla_(vpn, campo, mensaje) {
  const columnas = {
    presente: 2,
    pfn: 3,
    dirty: 4,
    ref: 5
  };

  try {
    const hoja = SpreadsheetApp.getActive()
      .getSheetByName(HOJAS.TABLA_MARCOS);

    if (hoja && Number.isInteger(vpn) && vpn >= 0 && vpn < 16) {
      hoja.getRange(
        vpn + 4,
        columnas[campo] || 1
      ).setBackground('#FFCDD2');
    }
  } catch (e) {
    // El error original debe conservarse.
  }

  const error = new Error(
    'Tabla de paginas invalida en VPN ' + vpn + ': ' + mensaje
  );

  error.codigo = 'INVALID_PAGE_TABLE';
  error.vpn = vpn;
  error.campo = campo;

  return error;
},

// Quita el resaltado anterior cuando la entrada
// vuelve a tener una configuracion valida.
limpiarResaltado_(vpn) {
  try {
    const hoja = SpreadsheetApp.getActive()
      .getSheetByName(HOJAS.TABLA_MARCOS);

    if (hoja) {
      hoja.getRange(vpn + 4, 1, 1, 5)
        .setBackground(vpn === 15 ? '#FFF3E0' : '#FFFFFF');
    }
  } catch (e) {
    // No interrumpir la traduccion.
  }
},


  /** Representa una direccion virtual en hex. */
  hexVirtual_(valor) {
    return valor.toString(16)
      .toUpperCase()
      .padStart(3, '0') + 'h';
  },

  /** Representa una direccion fisica en hex. */
  hexFisica_(valor) {
    return valor.toString(16)
      .toUpperCase()
      .padStart(2, '0') + 'h';
  },

  /**
   * Muestra una traduccion en TablaMarcos
   * y deja una traza en la hoja Log.
   *
   * Esta funcion es de diagnostico; traducir()
   * conserva su contrato para la CPU.
   */
  mostrarTraduccion(dirVirtual) {
    const r = MMU.traducir(dirVirtual);
    const ss = SpreadsheetApp.getActive();

    const hojaTabla = ss.getSheetByName(
      HOJAS.TABLA_MARCOS
    );

    const virtualHex = MMU.hexVirtual_(dirVirtual);
    const offsetHex = MMU.hexFisica_(r.offset);

    const fisicaHex = r.presente
      ? MMU.hexFisica_(r.dirFisica)
      : 'PAGE FAULT';

    // Panel de ultima traduccion.
    hojaTabla.getRange('G8:H8').setValues([[
      'MMU', 'ULTIMA TRADUCCION'
    ]]);

    Diseno.encabezado(
      hojaTabla.getRange('G8:H8')
    );

    hojaTabla.getRange('G9:H14').setValues([
      ['Dir. virtual', virtualHex],
      ['VPN', r.vpn],
      ['Offset', offsetHex],
      ['Present', r.presente ? 1 : 0],
      ['PFN', r.presente ? r.pfn : '—'],
      ['Dir. fisica', fisicaHex]
    ]);

    hojaTabla.getRange('H14').setBackground(
      r.presente ? '#E8F5E9' : '#FFCDD2'
    );

    // Log separado del registro de micro-operaciones
    // de CPU, que ocupa las columnas A:E.
    const hojaLog = ss.getSheetByName(HOJAS.LOG);

    hojaLog.getRange('G3:L3').setValues([[
      'Virtual', 'VPN', 'Offset',
      'P', 'PFN', 'Fisica'
    ]]);

    Diseno.encabezado(hojaLog.getRange('G3:L3'));

    const rangoLog = hojaLog.getRange('G4:L13');
    const historial = rangoLog.getValues();

    // Conserva las diez traducciones mas recientes.
    historial.pop();
    historial.unshift([
      virtualHex,
      r.vpn,
      offsetHex,
      r.presente ? 1 : 0,
      r.presente ? r.pfn : '—',
      fisicaHex
    ]);

    rangoLog.setValues(historial);

    Logger.log(
      'MMU: ' + virtualHex +
      ' VPN=' + r.vpn +
      ' offset=' + offsetHex +
      ' PFN=' + (r.presente ? r.pfn : '—') +
      ' fisica=' + fisicaHex
    );

    return r;
  },

  /**
   * Pendiente: manejador real de Page Fault.
   * Se implementara en la tarea siguiente.
   */

  manejarFalloDePagina(vpn) {
    return ManejadorFallos.resolver(vpn);
  }

};
