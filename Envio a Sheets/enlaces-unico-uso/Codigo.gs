/**
 * Enlaces de un solo uso para calificar.html (calificación en línea de instrumentos).
 *
 * Qué hace: el docente, desde el índice de calificar.html, crea un enlace para una
 * prueba; la página cifra la prueba en el navegador con una llave nueva, envía aquí solo
 * el texto cifrado y deja la llave en el enlace (después de #, que nunca sale del
 * navegador). Cuando el estudiante abre el enlace y pulsa «Comenzar», la página pide
 * aquí la prueba una sola vez: este script la entrega, marca el enlace como usado y a
 * partir de ahí responde «ya se usó». Este script nunca ve la prueba en claro.
 *
 * Instalación (ver INSTRUCCIONES.md de esta carpeta):
 *   1. Hoja de cálculo nueva → Extensiones → Apps Script → pegar este archivo.
 *   2. Configuración del proyecto → Propiedades de la secuencia de comandos →
 *      agregar SECRETO con una clave larga que solo conozca el docente.
 *   3. Implementar → Nueva implementación → Aplicación web → Ejecutar como: yo;
 *      Quién tiene acceso: cualquier persona → copiar la URL.
 *
 * Enlaces con cupo (QR de los planes exportados): se crean con tipo=cupo, la clave
 * de la prueba (a), el número de usos (cupo) y los días de vigencia (dias). No llevan
 * la prueba: abren la versión publicada de calificar.html hasta agotar el cupo o vencer.
 *
 * Planes compartidos (enlace de la guía de planes en lugar del PDF): se crean con
 * tipo=plan, el plan cifrado en el navegador (datos) y los días de vigencia (dias). Se
 * leen con accion=ver tantas veces como se quiera hasta que vencen; la llave o la
 * contraseña nunca llegan aquí. Para retirar uno antes de tiempo, borre su fila.
 *
 * Aplicaciones por grupos (grupos.html): un solo enlace con N cupos para responder a la
 * vez una o varias pruebas; las respuestas SÍ llegan aquí. Usan tres hojas propias, que
 * se crean solas: «Grupos», «Participantes» y «Resultados» (ver el final del archivo).
 *
 * Hoja «Enlaces»: token | prueba | creado | vence | usado (sí/no, o cuántas veces en los
 * de cupo) | usado_en (último uso) | datos (1..n; en los de cupo, {"tipo":"cupo",…})
 */

var HOJA = 'Enlaces';
var DIAS_VIGENCIA = 30;          // un enlace sin usar caduca a los 30 días
var TROZO = 45000;               // una celda admite 50 000 caracteres

function hoja_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var h = ss.getSheetByName(HOJA);
  if (!h) {
    h = ss.insertSheet(HOJA);
    h.appendRow(['token', 'prueba', 'creado', 'vence', 'usado', 'usado_en', 'datos']);
    h.setFrozenRows(1);
  }
  return h;
}

function secretoValido_(s) {
  var esperado = PropertiesService.getScriptProperties().getProperty('SECRETO');
  return !!esperado && s === esperado;
}

function buscar_(h, token) {
  var n = h.getLastRow();
  if (n < 2) return 0;
  var tokens = h.getRange(2, 1, n - 1, 1).getValues();
  for (var i = 0; i < tokens.length; i++) if (tokens[i][0] === token) return i + 2;
  return 0;
}

function salida_(obj, callback) {
  var txt = JSON.stringify(obj);
  if (callback && /^[A-Za-z_$][\w$]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + txt + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(txt).setMimeType(ContentService.MimeType.JSON);
}

/** Crear un enlace (formulario oculto desde calificar.html). */
function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.accion === 'g-crear') return grupoCrear_(p);
  if (p.accion === 'g-resp') return grupoResponder_(p);
  if (p.accion !== 'crear') return salida_({ ok: false, motivo: 'accion' });
  if (!secretoValido_(p.secreto)) return salida_({ ok: false, motivo: 'secreto' });
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(p.token || '') || (p.tipo !== 'cupo' && !p.datos)) return salida_({ ok: false, motivo: 'datos' });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var h = hoja_();
    if (buscar_(h, p.token)) return salida_({ ok: true, repetido: true });
    var ahora = new Date();
    var fila;
    if (p.tipo === 'plan') {
      var diasP = Math.max(1, Math.min(365, parseInt(p.dias, 10) || DIAS_VIGENCIA));
      fila = [p.token, String(p.prueba || '').slice(0, 80), ahora, new Date(ahora.getTime() + diasP * 86400000), 0, ''];
      var dp = 'plan:' + p.datos;
      for (var j = 0; j < dp.length; j += TROZO) fila.push(dp.slice(j, j + TROZO));
    } else if (p.tipo === 'cupo') {
      var cupo = Math.max(1, Math.min(500, parseInt(p.cupo, 10) || 1));
      var dias = Math.max(1, Math.min(365, parseInt(p.dias, 10) || DIAS_VIGENCIA));
      // Una prueba de calificar.html («phq-9») o una ficha en línea («ficha:adultos:hoja-valores»).
      if (!/^[a-z0-9:-]{1,100}$/.test(p.a || '')) return salida_({ ok: false, motivo: 'datos' });
      // Una prueba comercial viaja cifrada (datos): la llave o la contraseña quedan en el navegador.
      var info0 = { tipo: 'cupo', a: p.a, cupo: cupo };
      if (p.datos) info0.cif = 1;
      fila = [p.token, String(p.prueba || '').slice(0, 80), ahora, new Date(ahora.getTime() + dias * 86400000), 0, '',
              JSON.stringify(info0)];
      if (p.datos) for (var q = 0; q < p.datos.length; q += TROZO) fila.push(p.datos.slice(q, q + TROZO));
    } else {
      fila = [p.token, String(p.prueba || '').slice(0, 80), ahora, new Date(ahora.getTime() + DIAS_VIGENCIA * 86400000), false, ''];
      for (var i = 0; i < p.datos.length; i += TROZO) fila.push(p.datos.slice(i, i + TROZO));
    }
    h.appendRow(fila);
    return salida_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Lecturas por JSONP (funcionan también desde la copia local, file://):
 *   ?accion=existe&token=…&secreto=…&callback=…  → el docente confirma que quedó guardado
 *   ?accion=usar&token=…&callback=…               → entrega la prueba una sola vez
 */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var cb = p.callback;
  var token = p.token || '';
  if (String(p.accion || '').indexOf('g-') === 0) return salida_(grupoGet_(p), cb);
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return salida_({ ok: false, motivo: 'token' }, cb);
  var h = hoja_();
  if (p.accion === 'existe') {
    if (!secretoValido_(p.secreto)) return salida_({ ok: false, motivo: 'secreto' }, cb);
    return salida_({ ok: buscar_(h, token) > 0 }, cb);
  }
  if (p.accion === 'ver') {
    var lk = LockService.getScriptLock();
    lk.waitLock(20000);
    try {
      var fp = buscar_(h, token);
      if (!fp) return salida_({ ok: false, motivo: 'no-existe' }, cb);
      var an = h.getLastColumn();
      var fl = h.getRange(fp, 1, 1, an).getValues()[0];
      var txt = fl.slice(6).join('');
      if (txt.indexOf('plan:') !== 0) return salida_({ ok: false, motivo: 'no-existe' }, cb);
      if (fl[3] && new Date() > new Date(fl[3])) return salida_({ ok: false, motivo: 'vencido' }, cb);
      h.getRange(fp, 5, 1, 2).setValues([[(Number(fl[4]) || 0) + 1, new Date()]]);
      return salida_({ ok: true, datos: txt.slice(5), vence: fl[3] }, cb);
    } finally {
      lk.releaseLock();
    }
  }
  if (p.accion !== 'usar') return salida_({ ok: false, motivo: 'accion' }, cb);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var f = buscar_(h, token);
    if (!f) return salida_({ ok: false, motivo: 'no-existe' }, cb);
    var ancho = h.getLastColumn();
    var fila = h.getRange(f, 1, 1, ancho).getValues()[0];
    if (String(fila[6]).indexOf('{"tipo":"cupo"') === 0) {
      var info = JSON.parse(fila[6]);
      var usos = Number(fila[4]) || 0;
      if (fila[3] && new Date() > new Date(fila[3])) return salida_({ ok: false, motivo: 'vencido' }, cb);
      if (usos >= info.cupo) return salida_({ ok: false, motivo: 'agotado' }, cb);
      h.getRange(f, 5, 1, 2).setValues([[usos + 1, new Date()]]);
      var resp = { ok: true, cupo: true, a: info.a, quedan: info.cupo - usos - 1 };
      if (info.cif) resp.datos = fila.slice(7).join('');
      return salida_(resp, cb);
    }
    if (String(fila[6]).indexOf('plan:') === 0) return salida_({ ok: false, motivo: 'no-existe' }, cb);
    if (fila[4] === true) return salida_({ ok: false, motivo: 'usado', usado_en: fila[5] }, cb);
    if (fila[3] && new Date() > new Date(fila[3])) return salida_({ ok: false, motivo: 'vencido' }, cb);
    var datos = fila.slice(6).join('');
    h.getRange(f, 5, 1, 2).setValues([[true, new Date()]]);
    // La prueba cifrada ya no hace falta: se borra para que la hoja no la guarde.
    if (ancho > 6) h.getRange(f, 7, 1, ancho - 6).clearContent();
    return salida_({ ok: true, prueba: fila[1], datos: datos }, cb);
  } finally {
    lock.releaseLock();
  }
}

/* ===================== Aplicaciones por grupos (grupos.html) =====================
 * Grupos:        token | nombre | creado | vence | cupo | estado | pruebas | mostrar | llave | datos (1..n)
 * Participantes: grupo | pid | cupo | codigo | inicio | ultimo
 * Resultados:    grupo | pid | codigo | prueba | fecha | faltan | resumen | respuestas | resultado
 *
 * Varias personas entran a la vez: cada escritura pasa por un candado y es repetible (el
 * navegador reintenta con el mismo pid y no gasta otro cupo ni duplica un resultado).
 * Solo quien tiene el SECRETO puede leer resultados. «datos» son las pruebas comerciales
 * cifradas; «llave», su llave cifrada con el SECRETO, para volver a mostrar el enlace.
 */
var TABLAS = {
  Grupos: ['token', 'nombre', 'creado', 'vence', 'cupo', 'estado', 'pruebas', 'mostrar', 'llave', 'datos'],
  Participantes: ['grupo', 'pid', 'cupo', 'codigo', 'inicio', 'ultimo'],
  Resultados: ['grupo', 'pid', 'codigo', 'prueba', 'fecha', 'faltan', 'resumen', 'respuestas', 'resultado']
};
var HORAS_GRACIA = 12;   // quien ya entró puede terminar aunque la aplicación se cierre o venza

function tabla_(nombre, crear) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var h = ss.getSheetByName(nombre);
  if (!h && crear) {
    h = ss.insertSheet(nombre);
    // Todo como texto: un código «007» o «1-2» no debe volverse número ni fecha.
    h.getRange(1, 1, h.getMaxRows(), TABLAS[nombre].length).setNumberFormat('@');
    h.appendRow(TABLAS[nombre]);
    h.setFrozenRows(1);
  }
  return h;
}
function filas_(nombre) {
  var h = tabla_(nombre);
  if (!h || h.getLastRow() < 2) return [];
  var ancho = nombre === 'Grupos' ? 9 : TABLAS[nombre].length;
  return h.getRange(2, 1, h.getLastRow() - 1, ancho).getValues().map(function (f, i) {
    var o = { fila: i + 2 };
    for (var c = 0; c < ancho; c++) o[TABLAS[nombre][c]] = f[c] instanceof Date ? iso_(f[c]) : String(f[c]);
    return o;
  });
}
function iso_(d) { return Utilities.formatDate(d, 'America/Bogota', "yyyy-MM-dd'T'HH:mm:ssXXX"); }
/** Texto que escribe una persona: sin saltos y sin que la hoja lo lea como fórmula. */
function limpio_(t, n) {
  return String(t || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, n);
}
function idValido_(t) { return /^[A-Za-z][A-Za-z0-9_-]{15,63}$/.test(t || ''); }
function grupo_(token) {
  if (!idValido_(token)) return null;
  return filas_('Grupos').filter(function (g) { return g.token === token; })[0] || null;
}
function conCandado_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, motivo: 'ocupado' };
  try {
    var r = fn();
    SpreadsheetApp.flush();   // el siguiente en la fila debe ver lo que se escribió
    return r;
  } finally {
    lock.releaseLock();
  }
}
function vencido_(g) { return new Date() > new Date(g.vence); }
function entero_(v, min, max, def) {
  var n = parseInt(v, 10);
  return Math.max(min, Math.min(max, isNaN(n) ? def : n));
}

function grupoCrear_(p) {
  if (!secretoValido_(p.secreto)) return salida_({ ok: false, motivo: 'secreto' });
  var pruebas = String(p.pruebas || '');
  if (!idValido_(p.token) || !/^[a-z0-9-]{1,40}(,[a-z0-9-]{1,40}){0,11}$/.test(pruebas)) return salida_({ ok: false, motivo: 'datos' });
  return salida_(conCandado_(function () {
    var h = tabla_('Grupos', true);
    if (grupo_(p.token)) return { ok: true, repetido: true };
    var ahora = new Date();
    var fila = [p.token, limpio_(p.nombre, 80) || 'Aplicación', iso_(ahora),
      iso_(new Date(ahora.getTime() + entero_(p.dias, 1, 365, 7) * 86400000)),
      String(entero_(p.cupo, 1, 300, 20)), 'abierto', pruebas, p.mostrar === '1' ? '1' : '0', String(p.llave || '').slice(0, 200)];
    var datos = String(p.datos || '');
    for (var i = 0; i < datos.length; i += TROZO) fila.push(datos.slice(i, i + TROZO));
    h.appendRow(fila);
    return { ok: true };
  }));
}

/** Un participante envía una prueba. Si ya estaba guardada, se conserva la primera. */
function grupoResponder_(p) {
  var esJson = function (t) { try { JSON.parse(t); return true; } catch (e) { return false; } };
  if (!idValido_(p.pid) || String(p.r || '').length > 20000 || String(p.res || '').length > 45000 || !esJson(p.r) || !esJson(p.res)) {
    return salida_({ ok: false, motivo: 'datos' });
  }
  return salida_(conCandado_(function () {
    var g = grupo_(p.token);
    if (!g || g.pruebas.split(',').indexOf(p.a) < 0) return { ok: false, motivo: 'no-existe' };
    var yo = filas_('Participantes').filter(function (x) { return x.grupo === p.token && x.pid === p.pid; })[0];
    if (!yo) return { ok: false, motivo: 'no-existe' };
    var h = tabla_('Resultados', true);
    var ya = filas_('Resultados').some(function (x) { return x.grupo === p.token && x.pid === p.pid && x.prueba === p.a; });
    if (ya) return { ok: true, repetido: true };
    var ahora = iso_(new Date());
    h.appendRow([p.token, p.pid, yo.codigo, p.a, ahora, String(entero_(p.faltan, 0, 999, 0)), limpio_(p.resumen, 1000), p.r, p.res]);
    tabla_('Participantes').getRange(yo.fila, 6).setValue(ahora);
    return { ok: true };
  }));
}

function grupoGet_(p) {
  var a = p.accion;
  if (a === 'g-ver') {
    var g = grupo_(p.token);
    if (!g) return { ok: false, motivo: 'no-existe' };
    var n = filas_('Participantes').filter(function (x) { return x.grupo === g.token; }).length;
    return { ok: true, nombre: g.nombre, pruebas: g.pruebas.split(','),
      motivo: g.estado !== 'abierto' ? 'cerrado' : vencido_(g) ? 'vencido' : n >= Number(g.cupo) ? 'agotado' : '' };
  }
  if (a === 'g-entrar') return conCandado_(function () { return grupoEntrar_(p); });
  if (a === 'g-guardado') {
    return { ok: filas_('Resultados').some(function (x) { return x.grupo === p.token && x.pid === p.pid && x.prueba === p.a; }) };
  }
  if (!secretoValido_(p.secreto)) return { ok: false, motivo: 'secreto' };
  if (a === 'g-lista') {
    var par = filas_('Participantes'), res = filas_('Resultados');
    return { ok: true, grupos: filas_('Grupos').map(function (g) {
      var hechas = {};
      res.forEach(function (x) { if (x.grupo === g.token) hechas[x.pid] = (hechas[x.pid] || 0) + 1; });
      var total = g.pruebas.split(',').length;
      var o = resumenGrupo_(g);
      o.entraron = par.filter(function (x) { return x.grupo === g.token; }).length;
      o.terminaron = Object.keys(hechas).filter(function (k) { return hechas[k] >= total; }).length;
      return o;
    }) };
  }
  var gr = grupo_(p.token);
  if (!gr) return { ok: false, motivo: 'no-existe' };
  if (a === 'g-panel') {
    return { ok: true, grupo: resumenGrupo_(gr),
      participantes: filas_('Participantes').filter(function (x) { return x.grupo === gr.token; }).map(function (x) {
        return { pid: x.pid, n: Number(x.cupo), codigo: x.codigo, inicio: x.inicio, ultimo: x.ultimo };
      }),
      resultados: filas_('Resultados').filter(function (x) { return x.grupo === gr.token; }).map(function (x) {
        return { pid: x.pid, a: x.prueba, fecha: x.fecha, faltan: Number(x.faltan), r: x.respuestas, res: x.resultado };
      }) };
  }
  if (a === 'g-accion') return conCandado_(function () { return grupoAccion_(p, grupo_(p.token)); });
  return { ok: false, motivo: 'accion' };
}
function resumenGrupo_(g) {
  return { token: g.token, nombre: g.nombre, creado: g.creado, vence: g.vence, cupo: Number(g.cupo),
    estado: g.estado === 'abierto' && vencido_(g) ? 'vencido' : g.estado, pruebas: g.pruebas.split(','), mostrar: g.mostrar === '1', llave: g.llave };
}

/** Reserva un cupo. Con un pid que ya entró, devuelve el mismo cupo y lo que lleva hecho. */
function grupoEntrar_(p) {
  var g = grupo_(p.token);
  if (!g || !idValido_(p.pid)) return { ok: false, motivo: 'no-existe' };
  var todos = filas_('Participantes').filter(function (x) { return x.grupo === g.token; });
  var yo = todos.filter(function (x) { return x.pid === p.pid; })[0];
  var cerrado = g.estado !== 'abierto' ? 'cerrado' : vencido_(g) ? 'vencido' : '';
  var hechas = [];
  if (yo) {
    hechas = filas_('Resultados').filter(function (x) { return x.grupo === g.token && x.pid === p.pid; }).map(function (x) { return x.prueba; });
    if (cerrado && new Date() - new Date(yo.ultimo) > HORAS_GRACIA * 3600000) return { ok: false, motivo: cerrado };
  } else {
    // «solo»: el navegador retoma un cupo; si el docente lo liberó, no debe tomar otro sin avisar.
    if (p.solo === '1') return { ok: false, motivo: 'liberado' };
    if (cerrado) return { ok: false, motivo: cerrado };
    if (todos.length >= Number(g.cupo)) return { ok: false, motivo: 'agotado' };
    var codigo = limpio_(p.codigo, 60);
    if (!codigo) return { ok: false, motivo: 'codigo' };
    var usados = todos.map(function (x) { return Number(x.cupo); }), n = 1;
    while (usados.indexOf(n) >= 0) n++;
    var ahora = iso_(new Date());
    tabla_('Participantes', true).appendRow([g.token, p.pid, String(n), codigo, ahora, ahora]);
    yo = { cupo: n, codigo: codigo };
  }
  var pruebas = g.pruebas.split(',');
  var r = { ok: true, n: Number(yo.cupo), codigo: yo.codigo, nombre: g.nombre, pruebas: pruebas, hechas: hechas, mostrar: g.mostrar === '1' };
  if (g.llave && hechas.length < pruebas.length) {
    var h = tabla_('Grupos');
    if (h.getLastColumn() > 9) r.datos = h.getRange(g.fila, 10, 1, h.getLastColumn() - 9).getValues()[0].join('');
  }
  return r;
}

function grupoAccion_(p, g) {
  if (!g) return { ok: false, motivo: 'no-existe' };
  var h = tabla_('Grupos');
  if (p.op === 'cerrar') h.getRange(g.fila, 6).setValue('cerrado');
  else if (p.op === 'abrir') {
    h.getRange(g.fila, 6).setValue('abierto');
    if (vencido_(g)) h.getRange(g.fila, 4).setValue(iso_(new Date(new Date().getTime() + 7 * 86400000)));
  }
  else if (p.op === 'cupo') h.getRange(g.fila, 5).setValue(String(entero_(p.valor, 1, 300, Number(g.cupo))));
  else if (p.op === 'liberar') borrarDe_(g.token, p.pid || '-');
  else if (p.op === 'borrar') { borrarDe_(g.token, null); h.deleteRow(g.fila); }
  else return { ok: false, motivo: 'accion' };
  return { ok: true };
}
/** Borra un participante con sus resultados, o todos los del grupo (pid = null). */
function borrarDe_(token, pid) {
  ['Resultados', 'Participantes'].forEach(function (t) {
    var h = tabla_(t);
    filas_(t).filter(function (x) { return x.grupo === token && (pid === null || x.pid === pid); })
      .reverse().forEach(function (x) { h.deleteRow(x.fila); });
  });
}
