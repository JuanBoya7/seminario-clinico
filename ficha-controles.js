/* Fichas en el celular: qué control lleva cada campo.
   deducir() lo saca del rótulo («(0 a 10)» es una escala, «Hora de…» un reloj); ETQ corrige los
   rótulos que mezclan dos datos o tienen opciones propias, y ESTRUCTURA adapta las tablas que en
   papel son una cuadrícula. Un control se escribe tipo=argumentos@rótulo; varios se unen con « + ». */
const ETQ = {
  "Veces que desperté y tiempo despierto": "num@Veces que desperté + min@Tiempo despierto en total",
  "Me acosté a las": "hora", "Me levanté a las": "hora",
  "Tiempo en cama": "calc=cama", "Tiempo dormido": "calc=dormido",
  "Siestas, cafeína, alcohol, medicación": "varias=Siesta|Cafeína|Alcohol|Medicación + corto@Detalle",
  "Positivo, neutro o negativo": "opc=Positivo|Neutro|Negativo",
  "Horas de sueño": "num", "Hora de acostarme y de levantarme": "hora@Me acosté + hora@Me levanté",
  "C. Lo que sentí (una palabra) e intensidad (0 a 10)": "corto@Lo que sentí, en una palabra + esc=0~10@Intensidad",
  "Situación y emoción (0 a 10)": "texto@Situación y emoción + esc=0~10@Intensidad",
  "Lo que comí y bebí": "texto + opc=Comida|Refrigerio u otro",
  "*": "sino@En ese momento lo sentí excesivo", "V / L": "varias=V: vomité|L: laxantes",
  "¿Me acercó o me alejó de lo que me importa?": "opc=Me acercó|Me alejó",
  "Creencia de fondo y cuánto la creo (0 a 100)": "texto@Creencia de fondo + esc=0~100@Cuánto la creo",
  "Creencia nueva y cuánto la creo (0 a 100)": "texto@Creencia nueva + esc=0~100@Cuánto la creo",
  "Al final de la semana: cuánto creo cada una (0 a 100)": "esc=0~100@Creencia de fondo + esc=0~100@Creencia nueva",
  "Emoción (nombre) e intensidad (0 a 100)": "corto@Emoción + esc=0~100@Intensidad",
  "Emoción e intensidad (0 a 100)": "corto@Emoción + esc=0~100@Intensidad",
  "Emoción y cuánto (0 a 10)": "corto@Emoción + esc=0~10@Cuánto",
  "C / N": "opc=C: se puede cambiar|N: no se puede cambiar",
  "R o H": "opc=R: problema actual|H: situación hipotética",
  "¿Lo noté antes o después?": "opc=Antes|Después",
  "¿Usé la respuesta? ¿Cuántos minutos?": "sino@¿Usé la respuesta? + min@Minutos",
  "Veces en el día": "num", "Tiempo que me ocupó": "min", "Cuánto duró": "min", "Duración": "min",
  "Lo que hice o sentí": "texto + esc=0~100@Intensidad de la emoción",
  "Pensamiento (cuánto lo creo, 0 a 100)": "texto@Pensamiento + esc=0~100@Cuánto lo creo",
  "Orden: pensar, sentir, actuar (1, 2, 3)": "opc=Pensar, sentir, actuar|Pensar, actuar, sentir|Sentir, pensar, actuar|Sentir, actuar, pensar|Actuar, pensar, sentir|Actuar, sentir, pensar",
  "Pensamiento automático y credibilidad (0 a 100)": "texto@Pensamiento automático + esc=0~100@Cuánto lo creo",
  "Ahora: credibilidad del pensamiento y emoción (0 a 100)": "esc=0~100@Cuánto creo ahora el pensamiento + esc=0~100@Intensidad de la emoción ahora",
  "Práctica 1: atención en mí antes / después (−3 a +3)": "esc=-3~3@Antes + esc=-3~3@Después",
  "Práctica 2: atención en mí antes / después (−3 a +3)": "esc=-3~3@Antes + esc=-3~3@Después",
  "Práctica (escáner, sedente, movimiento, espacio de respiración)": "varias=Escáner|Sedente|Movimiento|Espacio de respiración",
  "Fecha y ejercicio": "texto@Ejercicio", "Fecha, hora y dónde": "corto@Dónde", "Día y lugar": "corto@Lugar",
  "Me hice daño (sí / no)": "sino + num@Cuántas veces",
  "Ánimo": "esc=0~10",
  "¿Cómo amaneció la cama?": "opc=Seca|Mojada",
  "Despertares": "num",
  "Siesta, cafeína o pantallas antes de dormir": "varias=Siesta|Cafeína|Pantallas + corto@Detalle",
  "Siesta (hora y duración)": "hora@Empezó + min@Duración",
  "Despertares: cuántos y qué hicimos": "num@Cuántos + texto@Qué hicimos",
  "Bocados que comí": "num", "¿Lo vuelvo a probar?": "opc=Sí|No|Tal vez",
  "¿Jugamos? ¿Cuánto tiempo?": "sino@¿Jugamos? + min@Cuánto tiempo",
  "¿Fue al colegio? Todo el día, parte o no": "opc=Todo el día|Parte del día|No fue",
  "Después del desayuno": "sino", "Después del almuerzo": "sino", "Después de la comida": "sino",
  "¿Hice popó en el baño?": "sino", "¿Ropa limpia todo el día?": "sino",
  "¿Cómo lo manejé? Bien, más o menos o mal": "opc=Bien|Más o menos|Mal",
  "Duración e intensidad (1 a 5)": "min@Duración + esc=1~5@Intensidad",
  "¿Me arranqué? ¿Cuántos?": "sino@¿Me arranqué? + num@¿Cuántos?",
  "¿Seco o mojado? Sol o nube": "opc=Seco (sol)|Mojado (nube)", "Vasos de agua": "num",
  "¿Lo hice? Sí, no o un poco": "opc=Sí|No|Un poco",
  "Dormí bien": "sino", "Comí equilibrado": "sino", "Me moví o hice ejercicio": "sino",
  "Sin alcohol ni otras sustancias": "sino", "Cuidé mi salud": "sino",
  "¿Consumí?": "sino", "Cuántos puntos cuesta": "num", "¿Lo usé? ¿Funcionó?": "sino@¿Lo usé? + opc=Sí|No|Un poco@¿Funcionó?",
  "¿Fue al colegio y a sus actividades?": "opc=Sí, a todo|A una parte|No", "Para cuándo": "corto",
  "¿Me recordó cómo murió o que ya no está?": "varias=Cómo murió|Que ya no está",
  "N o A": "opc=N: me nutre|A: me agota",
  "Tipo (emoción, presión social, lugar, otro)": "varias=Emoción|Presión social|Lugar|Otro",
  "¿Gran o pequeño problema?": "opc=Gran problema|Pequeño problema",
  "¿La cumplí? (lo marca mi profesor)": "sino", "¿Cuántas veces lo usamos?": "num",
  "¿Cuántas veces a la semana?": "num", "Orden": "num",
  "Ira en cada repetición (0 a 10)": "corto", "Tarea 1": "sino", "Tarea 2": "sino", "Tarea 3": "sino",
  "Emoción más fuerte (0 a 5)": "corto@Emoción más fuerte + esc=0~5@Intensidad", "¿Me ayudaron?": "opc=Sí|No|Un poco",
  "Mi ira ahora (0 a 10) y qué haría distinto": "esc=0~10@Mi ira ahora + texto@Qué haría distinto",
  "Pensamiento y cuánto lo creo (0 a 100)": "texto@Pensamiento + esc=0~100@Cuánto lo creo",
  "Pensamiento alternativo y cuánto lo creo (0 a 100)": "texto@Pensamiento alternativo + esc=0~100@Cuánto lo creo",
  "Ahora: cuánto creo el pensamiento original y cómo está la emoción (0 a 100)": "esc=0~100@Cuánto creo ahora el pensamiento original + esc=0~100@Intensidad de la emoción ahora",
  "La creencia o costumbre que voy a poner a prueba y cuánto la creo (0 a 100)": "texto@La creencia o costumbre + esc=0~100@Cuánto la creo",
  "Lo que aprendí y cuánto creo ahora la creencia (0 a 100)": "texto@Lo que aprendí + esc=0~100@Cuánto creo ahora la creencia",
  "La creencia que voy a examinar y cuánto la creo (0 a 100)": "texto@La creencia + esc=0~100@Cuánto la creo",
  "Cómo diría ahora la creencia y cuánto la creo (0 a 100)": "texto@Cómo la diría ahora + esc=0~100@Cuánto la creo",
  "Pensamientos automáticos y cuánto me los creo (0 a 100)": "texto@Pensamientos automáticos + esc=0~100@Cuánto me los creo",
  "Mi respuesta racional (una o dos frases) y cuánto me la creo (0 a 100)": "texto@Mi respuesta racional + esc=0~100@Cuánto me la creo",
  "Ahora creo en los pensamientos automáticos (0 a 100) y en mi respuesta racional (0 a 100)": "esc=0~100@En los pensamientos automáticos + esc=0~100@En mi respuesta racional",
  "Cuánto la he perdonado (0 a 10): antes ___  después ___": "esc=0~10@Antes + esc=0~10@Después",
  "La emoción y su intensidad (0 a 100)": "corto@La emoción + esc=0~100@Intensidad",
  "Problema 1: el riesgo de hacerme daño. Mi plan de estabilización o de seguridad está hecho (sí o no) y lo guardo en": "sino@Está hecho + corto@Lo guardo en"
};
/* t: por tabla (en orden). cols: columnas para el celular en lugar de las del papel.
   matriz: filas que se marcan cada vez. varios: más de una anotación por día.
   lista: filas sin fecha. orden: columna que ordena la lista de menor a mayor. omitir: campos que en el celular ya da la fecha de cada anotación. */
const ESTRUCTURA = {
  "registro-actividad-animo": { solo: "adultos", t: [{ cols: ["Día y hora", "Qué estuve haciendo", "Ánimo durante la actividad (0 a 10)", "Va con algo que me importa (S/N)"] }] },
  "registro-alimentacion": { omitir: ["Día y fecha"], t: [{ hora: "Hora" }] },
  "jerarquia-exposicion": { t: [{ orden: "Ansiedad esperada (0 a 100)" }] },
  "registro-consumo": { t: [{ hora: "Hora" }] },
  "registro-datos-positivos": { t: [{ varios: true }] },
  "registro-micciones": { t: [{ dia: true }] }, "registro-bano": { t: [{ dia: true }] }, "grafico-animo": { t: [{ dia: true }] },
  "registro-incidente-pareja": { entradaCampos: true },
  "diario-sueno": { omitir: ["Promedios de la semana (en la sesión): tiempo en cama, tiempo dormido y eficiencia del sueño"], sueno: true },
  "tres-cosas-buenas": { t: [{ cols: ["Día", "1. Lo que salió bien", "1. Por qué creo que sucedió", "2. Lo que salió bien", "2. Por qué creo que sucedió", "3. Lo que salió bien", "3. Por qué creo que sucedió"], dia: true }] },
  "sintomas-diana-peso": { t: [{ matriz: "corto", filas: 8, rotulo: "Síntoma diana", vez: "semana" }] },
  "calendario-noches-secas": { t: [{ cols: ["Día", "¿Cómo amaneció la cama?"], dia: true }] },
  "nota-casa-colegio": { t: [{ matriz: "sino", filas: 4, rotulo: "Meta", vez: "día" }] },
  "tabla-puntos": { t: [{ matriz: "num", filas: 4, rotulo: "Conducta y cuántos puntos da", vez: "día" }, { lista: true }] },
  "rutina-dormir": { t: [{ matriz: "sino", filas: 5, rotulo: "Mi paso", vez: "día" }] },
  "pautas-sueno": { t: [{ matriz: "sino", vez: "día" }] },
  "revision-organizacion": { t: [{ matriz: "sino", vez: "revisión" }, {}] },
  "sondeos-avance": { t: [{ lista: true }] },
  "rutina-externa": { t: [{ lista: true }] }
};
/* Rótulos que en papel son una sigla y en el celular se entienden mejor en palabras. */
const ALIAS = { "R o H": "¿Qué tipo de preocupación es?", "C / N": "¿La situación se puede cambiar?", "V / L": "Después de comer", "N o A": "¿Me nutre o me agota?", "*": "" };
const SEMANA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const sinParentesis = s => String(s).replace(/\s*\([^)]*\)/g, "").trim() || String(s);

function leerControl(txt){
  return txt.split(" + ").map(p => {
    const [izq, et] = p.split("@"), q = izq.indexOf("=");
    const k = q < 0 ? izq : izq.slice(0, q), arg = q < 0 ? "" : izq.slice(q + 1), o = { k };
    if (et) o.et = et;
    if (k === "esc") [o.min, o.max] = arg.split("~").map(Number);
    else if (k === "opc" || k === "varias") o.ops = arg.split("|");
    else if (k === "calc") o.de = arg;
    return o;
  });
}
function deducir(et, breve, previa){
  if (ETQ[et]) return leerControl(ETQ[et]);
  const l = String(et).toLowerCase().replace(/−/g, "-");
  const m = l.match(/\(([-+]?\d+) a ([-+]?\d+)\)/);
  if (m) return [{ k: "esc", min: +m[1], max: +m[2] }];
  if (/\(%\)|^porcentaje/.test(l)) return [{ k: "esc", min: 0, max: 100 }];
  if (/\(s\/n\)|\(sí \/ no\)|sí o no|¡listo!|¡hecho!|¿hecho\?|^¿lo hice\?$|\(✓\)/.test(l)) return [{ k: "sino" }];
  if (/^hora( de | en que |$)/.test(l)) return [{ k: "hora" }];
  if (/^minutos|\(min\)/.test(l)) return [{ k: "min" }];
  if (/^fecha( en que| para| de |$)/.test(l)) return [{ k: "fecha" }];
  // «Malestar más alto», «Ira al terminar»: la misma escala de la columna anterior.
  if (previa && /^(malestar|intensidad|ira|cuánto la creo)/.test(l)) return [previa];
  return [{ k: breve ? "corto" : "texto" }];
}
/* Cada columna con su clave (el rótulo, para que un cambio de orden no mueva lo guardado). */
function columnas(ets, breves, vistas){
  vistas = vistas || {}; let previa = null;
  return ets.map((et, i) => {
    const partes = deducir(et, (breves || [])[i], previa);
    if (partes.length === 1 && partes[0].k === "esc") previa = partes[0];
    vistas[et] = (vistas[et] || 0) + 1;
    return { et, clave: vistas[et] > 1 ? et + "#" + vistas[et] : et, partes };
  });
}
/* Describe una tabla (o el bloque «semana») para el celular.
   modo: fecha (anotaciones con su día), lista (filas que se agregan), filas (filas con nombre), campos
   (una sola fila) o matriz (las mismas filas, marcadas cada día, semana o revisión). */
function describirTabla(b, cfg, esRegistro){
  cfg = cfg || {};
  const ets = cfg.cols || (b.cols || []).map(c => Array.isArray(c) ? c[0] : c);
  const fijas = (cfg.cols ? [] : b.fijas || []).slice();
  if (cfg.matriz){
    const dadas = b.t === "semana" ? [] : (b.fijas || []);
    return { modo: "matriz", vez: cfg.vez, rotulo: cfg.rotulo || ets[0] || b.col1, dadas, filas: Math.max(cfg.filas || 0, dadas.length), partes: leerControl(cfg.matriz) };
  }
  const cols = columnas(ets, cfg.cols ? [] : b.breves);
  const semana = fijas.length && /^lunes$/i.test(fijas[0]);
  const numeros = fijas.length && fijas.every(x => /^\d+\.?$/.test(x));
  const iFecha = cols.findIndex((c, i) => /^(día|fecha)( |,|$)/i.test(c.et) && !/^fecha (en que|para)/i.test(c.et) && (i === 0 || numeros));
  const conFecha = !cfg.lista && (semana || (iFecha === 0 && !numeros) || (numeros && iFecha > -1 && cols.some(c => c.et === "Fecha")) || (esRegistro && !fijas.length));
  if (conFecha){
    const conHora = !!cfg.hora || (iFecha === 0 && /hora/i.test(cols[0].et));
    const quedan = cols.filter((c, i) => {
      if (cfg.hora && c.et === cfg.hora) return false;
      if (/^(Día|Fecha|Día y hora|Fecha y hora|Fecha de la revisión)$/.test(c.et)) return false;
      if (i === 0 && iFecha === 0){ if (c.partes[0].et) c.et = c.partes[0].et, delete c.partes[0].et; return !!ETQ[ets[0]]; }
      return true;
    });
    return { modo: "fecha", cols: quedan, conHora, unoPorDia: !!(semana || cfg.dia) && !cfg.varios };
  }
  if (!fijas.length && (b.filas || 1) === 1) return { modo: "campos", cols };
  if (numeros || !fijas.length){
    return { modo: "lista", cols: numeros ? cols.slice(1) : cols, numerada: !!numeros, orden: cfg.orden };
  }
  return { modo: "filas", cols: cols.slice(1), filas: fijas };
}
const estructuraDe = (clave, guia) => { const e = ESTRUCTURA[clave]; return e && (!e.solo || e.solo === guia) ? e : {}; };
if (typeof module !== "undefined") module.exports = { deducir, describirTabla, estructuraDe, leerControl, ETQ, ESTRUCTURA };
