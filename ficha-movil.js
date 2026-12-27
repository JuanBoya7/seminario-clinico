/* Fichas que se llenan en el celular (clase «registro»). Una anotación a la vez, con el control
   que pide cada dato (ficha-controles.js), guardado automático en el teléfono y envío por el menú
   de compartir. ficha.html la llama con llenar(ficha, guía, código) y le presta BLOQUES, esc y $. */
let CAMPOS = [], F, GUIA, EST, CAJON, LLAVE, TU, DEFS = [], RUTAS = [], CAPA = null;
const usted = (u, t) => TU ? t : u;
const dos = n => String(n).padStart(2, "0");
const iso = d => d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate());
const deIso = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
const hoy = () => iso(new Date());
const diaMenos = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const ahora = () => dos(new Date().getHours()) + ":" + dos(new Date().getMinutes());
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
function diaLargo(s){
  const t = deIso(s).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
  return s === hoy() ? "Hoy, " + t : s === diaMenos(1) ? "Ayer, " + t : mayus(t);
}
const diaCorto = s => mayus(deIso(s).toLocaleDateString("es-CO", { weekday: "short", day: "numeric", month: "short" }).replace(/[.,]/g, ""));
function hora12(h){
  if (!/^\d\d:\d\d$/.test(h || "")) return h || "";
  const [a, b] = h.split(":").map(Number);
  return ((a % 12) || 12) + ":" + dos(b) + (a < 12 ? " a. m." : " p. m.");
}
const duracion = m => { m = Math.round(m); const h = Math.floor(m / 60); return h ? h + " h" + (m % 60 ? " " + (m % 60) + " min" : "") : m + " min"; };

/* ---- Guardado ---- */
function leerEstado(){
  let e = null;
  try { e = JSON.parse(CAJON.getItem(LLAVE)); } catch (x) {}
  return Object.assign({ v: 1, nombre: "", campos: {}, filas: {}, nombres: {}, otros: {}, dib: {} }, e || {});
}
function guardar(){
  document.querySelectorAll(".m-acc [data-hacer=enviar],.m-acc [data-hacer=hoja]").forEach(b => { b.disabled = !algoAnotado(); });
  try { CAJON.setItem(LLAVE, JSON.stringify(EST)); estadoGuardado(true); }
  catch (x) { estadoGuardado(false); }
}
let tGuardado;
function estadoGuardado(ok){
  const el = $("#guardado"); if (!el) return;
  el.textContent = ok ? "Guardado" : "No se pudo guardar en este teléfono";
  el.className = "m-guardado ver" + (ok ? "" : " mal");
  clearTimeout(tGuardado);
  if (ok) tGuardado = setTimeout(() => el.classList.remove("ver"), 1600);
}

/* ---- Controles ---- */
const vacio = v => v == null || (Array.isArray(v) ? v.every(vacio) : String(v).trim() === "");
const parteDe = (v, j, n) => n > 1 ? ((Array.isArray(v) ? v : [])[j] || "") : (v == null ? "" : String(v));
function control(partes, obj, clave, rotulo, usados){
  const r = RUTAS.push({ obj, clave, partes }) - 1;
  return partes.map((p, j) => '<div class="m-parte">' + (p.et ? '<div class="m-sub">' + esc(p.et) + '</div>' : '') +
    pieza(p, parteDe(obj[clave], j, partes.length), 'data-r="' + r + '" data-j="' + j + '"', p.et ? rotulo + ": " + p.et : rotulo, usados) + '</div>').join("");
}
const boton = (dat, val, txt, puesto) => '<button type="button" class="m-op" ' + dat + ' data-v="' + esc(val) + '" aria-pressed="' + !!puesto + '">' + esc(txt) + '</button>';
function pieza(p, v, dat, rot, usados){
  const al = ' aria-label="' + esc(rot) + '"', grupo = (cl, h) => '<div class="m-ops ' + cl + '" role="group"' + al + '>' + h + '</div>';
  if (p.k === "esc"){
    const n = p.max - p.min + 1;
    if (n > 11) return '<div class="m-barra' + (v === "" ? " sin" : "") + '"><output>' + (v === "" ? "–" : esc(v)) + '</output><input type="range" min="' + p.min + '" max="' + p.max + '" step="5" value="' +
      (v === "" ? (p.min + p.max) / 2 : esc(v)) + '" ' + dat + al + '><span>' + p.min + '</span><span>' + p.max + '</span></div>';
    const cols = n === 11 ? 6 : n === 10 ? 5 : n;
    return grupo("esc c" + cols, Array.from({ length: n }, (_, i) => { const x = String(p.min + i); return boton(dat, x, x.replace("-", "−"), v === x); }).join(""));
  }
  if (p.k === "sino") return grupo("c2", boton(dat, "Sí", "Sí", v === "Sí") + boton(dat, "No", "No", v === "No"));
  if (p.k === "opc") return grupo("libre", p.ops.map(o => boton(dat, o, o, v === o)).join(""));
  if (p.k === "varias"){ const s = v ? v.split(", ") : []; return grupo("libre", p.ops.map(o => boton(dat + ' data-varias', o, o, s.includes(o))).join("")); }
  if (p.k === "hora") return '<input type="time" value="' + esc(v) + '" ' + dat + al + '>';
  if (p.k === "fecha") return '<input type="date" value="' + esc(v) + '" ' + dat + al + '>';
  if (p.k === "num") return '<div class="m-num"><button type="button" ' + dat + ' data-paso="-1" aria-label="Uno menos">−</button><input type="text" inputmode="decimal" value="' + esc(v) + '" ' + dat + al +
    '><button type="button" ' + dat + ' data-paso="1" aria-label="Uno más">+</button></div>';
  if (p.k === "min") return '<div class="m-min"><input type="text" inputmode="numeric" value="' + esc(v) + '" ' + dat + al + '><span>min</span></div>' +
    grupo("c6", ["5", "10", "15", "30", "45", "60"].map(x => boton(dat, x, x, v === x)).join(""));
  if (p.k === "calc") return '<output class="m-calc" data-calc="' + p.de + '">' + (v === "" ? "Se calcula con las horas de arriba" : duracion(+v)) + '</output>';
  if (p.k === "corto") return '<input type="text" value="' + esc(v) + '" ' + dat + al + '>' +
    (usados && usados.length ? '<div class="m-usados">' + usados.map(u => '<button type="button" ' + dat + ' data-usar="' + esc(u) + '">' + esc(u) + '</button>').join("") + '</div>' : '');
  return '<textarea rows="2" ' + dat + al + '>' + esc(v) + '</textarea>';
}
// «Emoción e intensidad» sobra encima de «Emoción» e «Intensidad».
const sobra = (et, partes) => partes.length > 1 && !!partes[0].et && et.toLowerCase().startsWith(partes[0].et.toLowerCase());
const titulo = c => c.et in ALIAS ? ALIAS[c.et] : c.et;
const pista = et => { const p = ((F.celular || {}).pistas || {})[et]; return p ? '<p class="m-pista">' + esc(p) + '</p>' : ""; };
const campo = (et, partes, obj, clave, usados) => '<div class="m-campo">' + (sobra(et, partes) || !titulo({ et }) ? "" : '<div class="m-et">' + esc(titulo({ et })) + '</div>') + pista(et) + control(partes, obj, clave, et, usados) + '</div>';
function poner(el, v){
  const R = RUTAS[el.dataset.r], j = +el.dataset.j, n = R.partes.length;
  if (n > 1){ const a = Array.isArray(R.obj[R.clave]) ? R.obj[R.clave] : []; while (a.length < n) a.push(""); a[j] = v; R.obj[R.clave] = a; }
  else R.obj[R.clave] = v;
  if (CAPA && CAPA.alCambiar) CAPA.alCambiar();
  guardar();
}
const crecer = t => { t.style.height = "auto"; t.style.height = (t.scrollHeight + 2) + "px"; };
document.addEventListener("input", ev => {
  const el = ev.target;
  if (el.tagName === "TEXTAREA" && el.closest(".movil,.capa")) crecer(el);
  if (el.dataset.r === undefined){ const o = el.closest("[data-otros]"); if (o && F) guardarOtros(o); return; }
  poner(el, el.value);
  if (el.type === "range"){ const b = el.closest(".m-barra"); b.classList.remove("sin"); b.querySelector("output").textContent = el.value; }
  const g = el.closest(".m-parte");
  if (g) g.querySelectorAll(".m-op").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === el.value));
});
// La barra también cuenta si se toca sin moverla de su punto medio.
document.addEventListener("change", ev => { if (ev.target.type === "range" && ev.target.dataset.r !== undefined) ev.target.dispatchEvent(new Event("input", { bubbles: true })); });
document.addEventListener("click", ev => {
  const el = ev.target.closest ? ev.target.closest("button[data-r], input[type=range][data-r]") : null;
  if (!el) return;
  if (el.type === "range"){ if (el.closest(".m-barra").classList.contains("sin")) el.dispatchEvent(new Event("input", { bubbles: true })); return; }
  const g = el.closest(".m-parte"), tx = g.querySelector("input");
  if (el.dataset.paso){ const x = Math.max(0, (parseFloat(String(tx.value).replace(",", ".")) || 0) + +el.dataset.paso); tx.value = String(x).replace(".", ","); return poner(el, tx.value); }
  if (el.dataset.usar !== undefined){ tx.value = el.dataset.usar; return poner(el, tx.value); }
  const estaba = el.getAttribute("aria-pressed") === "true";
  if (el.dataset.varias !== undefined){
    el.setAttribute("aria-pressed", !estaba);
    return poner(el, [...g.querySelectorAll('[aria-pressed="true"]')].map(b => b.dataset.v).join(", "));
  }
  g.querySelectorAll(".m-op").forEach(b => b.setAttribute("aria-pressed", b === el && !estaba));
  if (tx) tx.value = estaba ? "" : el.dataset.v;
  poner(el, estaba ? "" : el.dataset.v);
});

/* ---- Lectura de lo guardado ---- */
function decirParte(p, v){
  if (vacio(v)) return "";
  if (p.k === "hora") return hora12(v);
  if (p.k === "fecha") return diaCorto(v);
  if (p.k === "min") return /^\d+([.,]\d+)?$/.test(v) ? v + " min" : v;
  if (p.k === "calc") return duracion(+v);
  return String(v).trim();
}
function decir(partes, v, sinPrimero){
  if (partes.length === 1) return decirParte(partes[0], parteDe(v, 0, 1));
  return partes.map((p, j) => { const t = decirParte(p, parteDe(v, j, partes.length)); return t && p.et && (j > 0 || (!sinPrimero && p.k !== "texto" && p.k !== "corto")) ? p.et + ": " + t : t; }).filter(Boolean).join(" · ");
}
const filasDe = id => EST.filas[id] || (EST.filas[id] = []);
const porFecha = (a, b) => (a.f + (a.h || "") + a.id).localeCompare(b.f + (b.h || "") + b.id);
const conDatos = e => Object.values(e.c).some(v => !vacio(v));
const nombresDe = d => { const n = EST.nombres[d.id] || []; return Array.from({ length: d.filas }, (_, i) => n[i] || d.dadas[i] || ""); };
const colsDe = d => d.modo === "matriz" ? nombresDe(d).map((n, i) => ({ et: n, clave: "r" + i, partes: d.partes })).filter(c => c.et.trim() && c.et.trim() !== "Otro criterio:") : d.cols;
function resumen(d, e){
  const t = [], cols = colsDe(d);
  if (d.modo === "matriz" && d.partes[0].k === "sino"){ const si = cols.filter(c => e.c[c.clave] === "Sí").length; return si + " de " + cols.length; }
  const deSueno = estructuraDe(F.clave, GUIA).sueno && cols.filter(c => /^(calc|esc)$/.test(c.partes[0].k));
  (deSueno || cols).forEach(c => { const v = decir(c.partes, e.c[c.clave]); if (v && t.length < 3) t.push(/^(texto|corto|varias|opc)$/.test(c.partes[0].k) ? v : sinParentesis(c.et) + ": " + v); });
  const s = t.join(" · "); return s.length > 130 ? s.slice(0, 128).trim() + "…" : s;
}
function usadosDe(d, clave){
  const s = [];
  filasDe(d.id).slice().reverse().forEach(e => { const v = [].concat(e.c[clave] || [])[0]; if (v && v.length < 32 && !s.includes(v)) s.push(v); });
  return s.slice(0, 4);
}

/* ---- Capas a pantalla completa: el botón «atrás» del teléfono las cierra ---- */
function abrirCapa(html, op){
  const nueva = !CAPA;
  if (CAPA) CAPA.el.remove();
  const el = document.createElement("div");
  el.className = "capa " + (op.clase || ""); el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", op.titulo);
  el.innerHTML = '<div class="capa-cab"><b>' + esc(op.titulo) + '</b><span id="guardado" class="m-guardado" role="status"></span><button type="button" class="capa-x" data-cerrar aria-label="Cerrar">✕</button></div>' +
    '<div class="capa-cuerpo">' + html + '</div>' + (op.pie ? '<div class="capa-pie">' + op.pie + '</div>' : '');
  CAPA = Object.assign({ el, foco: nueva ? document.activeElement : CAPA.foco, y: nueva ? scrollY : CAPA.y }, op);
  document.body.appendChild(el); document.body.classList.add("con-capa");
  app.inert = true;
  if (nueva) history.pushState({ capa: 1 }, "");
  el.querySelectorAll("textarea").forEach(crecer);
  el.querySelector(".capa-x").focus({ preventScroll: true });
}
function quitarCapa(){
  if (!CAPA) return;
  const c = CAPA; CAPA = null;
  c.el.remove(); document.body.classList.remove("con-capa"); app.inert = false;
  inicio(); scrollTo(0, c.y);
}
const cerrarCapa = () => history.back();
window.addEventListener("popstate", quitarCapa);
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && CAPA) cerrarCapa(); });

/* ---- Editor de una anotación ---- */
const nueva = f => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), f: f || hoy(), h: ahora(), c: {} });
function editar(d, e, fila){
  const lista = filasDe(d.id), conDia = d.modo === "fecha" || d.modo === "matriz";
  RUTAS.length = 0;
  RUTAS.push(...RUTAS_INICIO);
  const cols = colsDe(d);
  let h = "";
  if (conDia) h += '<div class="m-cuando"><label>Día<input type="date" id="ed-dia" max="' + hoy() + '" value="' + e.f + '"></label>' +
    (d.conHora ? '<label>Hora<input type="time" id="ed-hora" value="' + esc(e.h || "") + '"></label>' : '') + '</div>';
  h += cols.map(c => campo(c.et, c.partes, e.c, c.clave, c.partes[0].k === "corto" ? usadosDe(d, c.clave) : null)).join("");
  const poneSiFalta = () => { if (!lista.includes(e)) lista.push(e); };
  abrirCapa(h, {
    titulo: fila || (conDia ? diaLargo(e.f) : d.titulo || "Anotar"),
    pie: (lista.includes(e) && !fila ? '<button type="button" class="m-sec" id="ed-borrar">Eliminar</button>' : '') + '<button type="button" class="m-pri" data-cerrar>Listo</button>',
    alCambiar(){ poneSiFalta(); calcular(e, cols); }
  });
  const dia = $("#ed-dia"), hora = $("#ed-hora"), borrar = $("#ed-borrar");
  if (dia) dia.addEventListener("change", () => {
    if (!dia.value) return;
    if (d.unoPorDia) return editar(d, lista.find(x => x.f === dia.value) || nueva(dia.value));
    e.f = dia.value; $(".capa-cab b").textContent = diaLargo(e.f); if (lista.includes(e)) guardar();
  });
  if (hora) hora.addEventListener("change", () => { e.h = hora.value; if (lista.includes(e)) guardar(); });
  if (borrar) borrar.addEventListener("click", () => { if (confirm("¿Eliminar esta anotación?")){ lista.splice(lista.indexOf(e), 1); guardar(); cerrarCapa(); } });
}
const aMin = h => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
function calcular(e, cols){
  cols.forEach(c => { if (c.partes[0].k !== "calc") return;
    const a = e.c["Me acosté a las"], b = e.c["Me levanté a las"], lat = e.c["Tardé en dormirme (min)"], desp = e.c["Veces que desperté y tiempo despierto"] || [];
    const n = x => parseFloat(String(x || "0").replace(",", ".")) || 0;
    let v = "";
    if (a && b){ const cama = (aMin(b) - aMin(a) + 1440) % 1440; v = c.partes[0].de === "cama" ? cama : vacio(lat) ? "" : Math.max(0, cama - n(lat) - n(desp[1])); }
    e.c[c.clave] = v === "" ? "" : String(v);
    const o = document.querySelector('[data-calc="' + c.partes[0].de + '"]');
    if (o) o.textContent = v === "" ? "Se calcula con las horas de arriba" : duracion(v);
  });
}

/* ---- Pantalla principal ---- */
let RUTAS_INICIO = [];
function describir(){
  const e = estructuraDe(F.clave, GUIA), vistas = {}; let k = 0;
  // Un mismo rótulo puede repetirse en varios grupos de campos: cada uno con su clave.
  CAMPOS = F.bloques.map(b => b.t === "campos" ? columnas(b.campos.map(c => c[0]), b.breves, vistas) : null);
  DEFS = F.bloques.map((b, i) => {
    if (b.t !== "tabla" && b.t !== "semana") return null;
    const d = describirTabla(b, (e.t || [])[k], F.tipo === "registro");
    d.id = "t" + k++; d.i = i;
    if (d.unoPorDia === undefined && d.modo === "matriz") d.unoPorDia = d.vez === "día";
    return d;
  });
  if (e.entradaCampos){
    const b = F.bloques.findIndex(x => x.t === "campos"), cs = F.bloques[b];
    DEFS[b] = { modo: "fecha", id: "t0", i: b, cols: columnas(cs.campos.map(c => c[0]), cs.breves), unoPorDia: false };
  }
}
const esPrincipal = d => d && (d.modo === "fecha" || d.modo === "matriz");
function llenar(ficha, guia, codigo){
  F = ficha; GUIA = guia; TU = ficha.publico === "nino" || ficha.publico === "adolescente";
  // En el navegador de Juan Boya la ficha pasa por varias personas: allí no queda nada al cerrar.
  CAJON = codigo ? localStorage : sessionStorage;
  LLAVE = "ficha-llenado:" + (codigo || guia + ":" + ficha.clave);
  F.tipo = tipoDe(ficha); describir(); EST = leerEstado();
  DEFS.filter(Boolean).forEach(d => filasDe(d.id));
  document.body.classList.add("llenado");
  const m = document.createElement("meta"); m.name = "apple-mobile-web-app-title"; m.content = F.titulo; document.head.appendChild(m);
  inicio();
  if (navigator.storage && navigator.storage.persist && codigo) navigator.storage.persist().catch(() => {});
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("ficha-sw.js", { scope: "ficha.html" }).catch(() => {});
}
/* registro: se anota por fechas; lo demás (hojas y planes) se llena una vez. */
const tipoDe = f => (window.FICHAS_REGISTRO || {})[GUIA] && window.FICHAS_REGISTRO[GUIA].includes(f.clave) ? "registro" : "hoja";
window.addEventListener("storage", ev => { if (F && ev.key === LLAVE && !CAPA){ EST = leerEstado(); DEFS.filter(Boolean).forEach(d => filasDe(d.id)); inicio(); } });

function inicio(){
  RUTAS.length = 0;
  // El registro va primero; en una hoja que además se anota por días, solo si nada se llena antes.
  let ppal = DEFS.findIndex(esPrincipal);
  if (F.tipo !== "registro" && F.bloques.slice(0, Math.max(0, ppal)).some((b, i) => DEFS[i] || b.t === "campos")) ppal = -1;
  const est = estructuraDe(F.clave, GUIA);
  const hayAlgo = algoAnotado();
  // «celular»: textos cortos de la ficha (celular.py). Lo que no hace falta para llenarla va al final, cerrado.
  const cel = F.celular, notas = (cel && cel.notas) || [];
  ordenar();
  const como = ((cel || F).como || []).map(c => '<li>' + esc(c) + '</li>').join("");
  let h = '<main class="movil"><header class="m-cab"><span class="chip"><span class="pto"></span>' + esc(PUBLICOS[F.publico] || PUBLICOS.adultos) + '</span><h1>' + esc(F.titulo) + '</h1></header>' + avisoNavegador();
  if (ppal > -1) h += '<section class="m-ppal">' + tablaInicio(DEFS[ppal], true) + '</section>';
  h += '<details class="m-ayuda"' + (hayAlgo ? "" : " open") + '><summary>Para qué sirve y cómo se llena</summary>' + (cel ? ilustraciones() : '') + '<p>' + esc((cel || F).para) + '</p>' + (como ? '<ul>' + como + '</ul>' : '') + (!cel && ppal > -1 && F.tipo === "registro" ? '<p>' + usted("Ponga", "Pon") + ' una alarma en el teléfono a la hora de llenarla: ayuda a no olvidarla.</p>' : '') + (cel ? '' : ilustraciones()) + '</details>';
  let nOtros = 0;
  F.bloques.forEach((b, i) => {
    if (i === ppal) return;
    if (DEFS[i]) h += '<section class="m-bloque">' + tablaInicio(DEFS[i]) + '</section>';
    else if (b.t === "campos"){
      const cs = CAMPOS[i];
      h += cs.map(c => (est.omitir || []).includes(c.et) ? "" : campo(c.et, c.partes, EST.campos, c.clave)).join("");
    }
    else if (CON_DATOS.includes(b.t)) h += '<div data-otros="' + b.t + (nOtros++) + '">' + BLOQUES[b.t](b) + '</div>';
    else h += (BLOQUES[b.t] || (() => ""))(b);
  });
  h += '<div class="m-acc"><button type="button" class="m-pri" data-hacer="enviar"' + (hayAlgo ? "" : " disabled") + '>Enviar</button>' +
    '<button type="button" class="m-sec" data-hacer="hoja"' + (hayAlgo ? "" : " disabled") + '>Ver completa o guardar en PDF</button>' +
    (hayAlgo ? '<button type="button" class="m-txt" data-hacer="borrar">Borrar todo lo anotado</button>' : '') + '</div>' +
    ponerIcono() + notas.map(n => '<details class="m-ayuda m-nota"><summary>' + esc(n[0]) + '</summary>' + n[1].map(p => '<p>' + esc(p) + '</p>').join("") + '</details>').join("") +
    '<div class="pie">Fuente: ' + esc(F.fuente || "") + '<br>Ficha elaborada por Juan Boya Guerra para ' + (GUIAS[GUIA] || GUIAS.adultos) + '.</div></main>' +
    (CAPA ? '' : '<span id="guardado" class="m-guardado flota" role="status"></span>');
  app.innerHTML = h;
  RUTAS_INICIO = RUTAS.slice();
  app.querySelectorAll("[data-otros]").forEach(o => llenarOtros(o, true));
  app.querySelectorAll(".movil textarea").forEach(crecer);
}
/* Las listas con «orden» (la jerarquía) quedan de menor a mayor; lo que no tiene puntaje, al final. */
function ordenar(){
  DEFS.filter(d => d && d.orden).forEach(d => { const n = e => vacio(e.c[d.orden]) ? Infinity : +e.c[d.orden]; filasDe(d.id).sort((a, b) => n(a) === n(b) ? 0 : n(a) - n(b)); });
}
function ilustraciones(){
  const il = (F.celular || {}).ilustracion || F.ilustracion_como || F.ilustracion;
  return il ? '<div class="franja"><img src="' + IMGDIR + esc(il.archivo) + '" alt=""><div class="rots" style="grid-template-columns:repeat(' + Math.max(1, (il.rotulos || []).length) + ',1fr)">' +
    (il.rotulos || []).map(r => '<span>' + esc(Array.isArray(r) ? r[0] : r) + '</span>').join("") + '</div></div>' : "";
}
function algoAnotado(){
  return Object.values(EST.filas).some(l => l.some(conDatos)) || Object.values(EST.campos).some(v => !vacio(v)) ||
    Object.values(EST.otros).some(l => l.some(v => v === true || (v && v !== false))) || Object.keys(EST.dib).length > 0;
}
function avisoNavegador(){
  if (CAJON !== localStorage) return '<p class="m-aviso">Vista previa: en este navegador, lo que escriba se borra al cerrar la pestaña.</p>';
  const ua = navigator.userAgent;
  if (/FBAN|FBAV|Instagram|; wv\)/.test(ua)) return '<p class="m-aviso">' + usted("Abra", "Abre") + ' esta página en el navegador del teléfono (menú de la esquina, «Abrir en el navegador») para que sus anotaciones queden siempre en el mismo sitio.</p>'.replace("sus", usted("sus", "tus"));
  return "";
}
/* Opcional, plegado al final: un ícono en la pantalla de inicio. En iPhone conviene ponerlo antes de la
   primera anotación, porque el sistema puede abrirlo con un guardado aparte del que usa el navegador. Sin nombrar Safari ni Chrome: vale para cualquiera (Juan, 2026-12-27). */
function ponerIcono(){
  const ua = navigator.userAgent, ios = /iPhone|iPad/.test(ua);
  if (CAJON !== localStorage || /FBAN|FBAV|Instagram|; wv\)/.test(ua) || !DEFS.some(esPrincipal) || navigator.standalone || matchMedia("(display-mode: standalone)").matches || !matchMedia("(pointer: coarse)").matches) return "";
  if (ios && algoAnotado()) return "";
  return '<details class="m-ayuda m-nota"><summary>Tenerla en la pantalla de inicio (opcional)</summary><p>' + (ios
    ? usted("Toque", "Toca") + ' el botón Compartir del navegador y luego «Agregar a inicio». ' + usted("Hágalo", "Hazlo") + ' antes de la primera anotación y ' + usted("ábrala", "ábrela") + ' siempre desde ese ícono.'
    : usted("Abra", "Abre") + ' el menú del navegador (⋮ o ☰) y ' + usted("elija", "elige") + ' «Agregar a la pantalla principal».') + '</p></details>';
}
function tarjeta(d, e, i){
  return '<button type="button" class="m-tar" data-abrir="' + d.id + '" data-id="' + e.id + '"><b>' + (esPrincipal(d) ? esc(diaCorto(e.f) + (d.conHora && e.h ? ", " + hora12(e.h) : "")) : (d.numerada ? (i + 1) + ". " : "") ) + '</b><span>' + esc(resumen(d, e)) + '</span></button>';
}
function tablaInicio(d, ppal){
  const lista = filasDe(d.id);
  if (d.modo === "campos") return d.cols.map(c => campo(c.et, c.partes, EST.campos, d.id + ":" + c.clave)).join("");
  if (d.modo === "filas"){
    if (d.cols.length === 1) return d.filas.map((f, i) => campo(f || d.cols[0].et, d.cols[0].partes, filaFija(d, i).c, d.cols[0].clave)).join("");
    return d.filas.map((f, i) => { const e = filaFija(d, i); return '<button type="button" class="m-tar" data-abrir="' + d.id + '" data-fila="' + i + '"><b>' + esc(f || "Otra") + '</b><span>' + (esc(resumen(d, e)) || "Sin llenar") + '</span></button>'; }).join("");
  }
  if (d.modo === "lista")
    return '<div class="m-et">' + esc(d.cols.map(c => sinParentesis(c.et)).slice(0, 3).join(" · ")) + '</div>' + lista.map((e, i) => tarjeta(d, e, i)).join("") +
      '<button type="button" class="m-mas" data-nueva="' + d.id + '">+ Agregar</button>';
  let h = "";
  const sinNombres = d.modo === "matriz" && !colsDe(d).length;
  if (!sinNombres) h += '<button type="button" class="m-grande" data-nueva="' + d.id + '">' + (d.unoPorDia ? (lista.some(e => e.f === hoy()) ? "Seguir con lo de hoy" : "Anotar hoy") : d.vez === "semana" ? "Anotar esta semana" : d.vez === "revisión" ? "Nueva revisión" : "Anotar") + '</button>';
  if (d.unoPorDia && !sinNombres) h += '<div class="m-semana" role="group" aria-label="Últimos siete días">' + [6, 5, 4, 3, 2, 1, 0].map(n => { const f = diaMenos(n), hay = lista.some(e => e.f === f && conDatos(e));
    return '<button type="button" data-dia="' + f + '" data-t="' + d.id + '" class="' + (hay ? "hay" : "") + (n ? "" : " hoy") + '" aria-label="' + esc(diaLargo(f) + (hay ? ", anotado" : ", sin anotar")) + '"><i>' + "DLMXJVS"[deIso(f).getDay()] + '</i>' + deIso(f).getDate() + '</button>'; }).join("") + '</div>';
  const orden = lista.filter(conDatos).sort(porFecha).reverse();
  if (orden.length) h += resumenSueno(orden) + '<div class="m-lista">' + orden.slice(0, 5).map(e => tarjeta(d, e)).join("") + (orden.length > 5 ? '<details><summary>Ver las ' + (orden.length - 5) + ' anteriores</summary>' + orden.slice(5).map(e => tarjeta(d, e)).join("") + '</details>' : '') + '</div>' + evolucion(d, orden);
  if (d.modo === "matriz"){
    const propias = d.dadas.length ? d.dadas.map((x, i) => i).filter(i => /:$/.test(d.dadas[i])) : Array.from({ length: d.filas }, (_, i) => i);
    if (propias.length){
      const n = EST.nombres[d.id] || (EST.nombres[d.id] = []);
      h += '<details class="m-ayuda"' + (sinNombres ? " open" : "") + '><summary>' + esc(d.dadas.length ? "Agregar otro criterio" : "Lo que se va a anotar: " + d.rotulo.charAt(0).toLowerCase() + d.rotulo.slice(1)) + '</summary>' +
        propias.map(i => control([{ k: "corto" }], n, i, d.rotulo + " " + (i + 1))).join("") + '<button type="button" class="m-sec" data-hacer="nombres">Listo</button></details>';
    }
  }
  return h;
}
function filaFija(d, i){ const l = filasDe(d.id); let e = l.find(x => x.id === "f" + i); if (!e){ e = { id: "f" + i, f: "", c: {} }; l.push(e); } return e; }

/* ---- Lo que muestran los días juntos ---- */
function resumenSueno(l){
  if (!estructuraDe(F.clave, GUIA).sueno) return "";
  const p = promedioSueno(l.slice(0, 7), true); return p ? '<p class="m-prom">' + p + '</p>' : "";
}
// La eficiencia le sirve al terapeuta: va en lo que se envía y en la ficha completa, no en la pantalla principal.
function promedioSueno(l, corto){
  const ok = l.filter(e => +e.c["Tiempo en cama"] && !vacio(e.c["Tiempo dormido"])); if (!ok.length) return "";
  const s = k => ok.reduce((a, e) => a + +e.c[k], 0), cama = s("Tiempo en cama"), dorm = s("Tiempo dormido");
  return "Promedio de " + (ok.length === 1 ? "1 noche" : ok.length + " noches") + ": " + duracion(cama / ok.length) + " en cama" + (corto ? " y " : ", ") + duracion(dorm / ok.length) + " de sueño" + (corto ? "." : ", eficiencia del sueño de " + Math.round(dorm / cama * 100) + " %.");
}
function evolucion(d, orden){
  if (d.modo !== "fecha" || orden.length < 3) return "";
  const l = orden.slice(0, 14).reverse(); let h = "", n = 0;
  d.cols.forEach(c => c.partes.forEach((p, j) => {
    if (p.k !== "esc" || n >= 4) return;
    const v = l.map((e, i) => [i, parseFloat(parteDe(e.c[c.clave], j, c.partes.length))]).filter(x => !isNaN(x[1])); if (v.length < 3) return; n++;
    const x = i => 6 + i * (288 / (l.length - 1)), y = a => 44 - (a - p.min) / (p.max - p.min) * 38;
    h += '<figure><figcaption>' + esc(c.partes.length > 1 && p.et ? p.et : sinParentesis(c.et)) + ' <span>' + (p.min + " a " + p.max).replace("-", "−") + '</span></figcaption><svg viewBox="0 0 300 50" role="img" aria-label="' + esc(v.map(q => q[1]).join(", ")) + '"><path d="M6 6H294M6 44H294"/><polyline points="' +
      v.map(([i, a]) => x(i).toFixed(1) + "," + y(a).toFixed(1)).join(" ") + '"/>' + v.map(([i, a]) => '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(a).toFixed(1) + '" r="3"/>').join("") + '</svg></figure>';
  }));
  return h ? '<details class="m-ayuda m-evo"><summary>Ver cómo ha cambiado</summary>' + h + '</details>' : "";
}

/* ---- Bloques que conservan su forma: casillas, termómetro, escalera, dibujo, gráfico ---- */
const CON_DATOS = ["casillas", "termometro", "escalera", "dibujo", "grafico"];
const entradasDe = o => [...o.querySelectorAll("textarea,input")];
function guardarOtros(o){ EST.otros[o.dataset.otros] = entradasDe(o).map(x => x.type === "checkbox" ? x.checked : x.value); guardar(); }
function llenarOtros(o, activo){
  const v = EST.otros[o.dataset.otros] || [];
  entradasDe(o).forEach((x, i) => { if (x.type === "checkbox") x.checked = !!v[i]; else x.value = v[i] || ""; });
  o.querySelectorAll(".grafico").forEach(g => { graficar(g); if (activo) g.addEventListener("input", () => graficar(g)); });
  o.querySelectorAll(".dibujo canvas").forEach(cv => {
    prepararDibujo(cv, activo ? () => { if (cv.closest(".dibujo").dataset.trazos) EST.dib[o.dataset.otros] = cv.toDataURL("image/png"); else delete EST.dib[o.dataset.otros]; guardar(); } : null);
    const im = EST.dib[o.dataset.otros];
    if (im){ const i = new Image(); i.onload = () => cv.getContext("2d").drawImage(i, 0, 0, cv.clientWidth, cv.clientHeight); i.src = im; cv.closest(".dibujo").dataset.trazos = "1"; }
  });
}

/* ---- Enviar y ver completa ---- */
const DESDE = { siete: () => diaMenos(6), todo: () => "" };
let PERIODO = "siete";
const hayFechas = () => DEFS.some(d => esPrincipal(d) && filasDe(d.id).some(conDatos));
const elegidas = d => filasDe(d.id).filter(conDatos).filter(e => !esPrincipal(d) || e.f >= DESDE[PERIODO]()).sort(esPrincipal(d) ? porFecha : () => 0);
function textoFicha(){
  const est = estructuraDe(F.clave, GUIA), t = ["*" + F.titulo + "*" + (EST.nombre.trim() ? "\n" + EST.nombre.trim() : "")]; let nOtros = 0;
  F.bloques.forEach((b, i) => {
    const d = DEFS[i];
    if (d && d.modo === "campos") d.cols.forEach(c => { const v = decir(c.partes, EST.campos[d.id + ":" + c.clave]); if (v) t.push("*" + c.et + "*\n" + v); });
    else if (d && d.modo === "filas") d.filas.forEach((f, k) => { const e = filaFija(d, k); if (conDatos(e)) t.push("*" + (f || "Otra") + "*\n" + lineas(d, e, d.cols.length === 1)); });
    else if (d) elegidas(d).forEach((e, k) => t.push("*" + (esPrincipal(d) ? diaCorto(e.f) + (d.conHora && e.h ? ", " + hora12(e.h) : "") : (d.numerada ? k + 1 + "." : "•")) + "*\n" + lineas(d, e)));
    else if (b.t === "campos") CAMPOS[i].forEach(c => { const v = decir(c.partes, EST.campos[c.clave]); if (v && !(est.omitir || []).includes(c.et)) t.push("*" + c.et + "*\n" + v); });
    else if (CON_DATOS.includes(b.t)){
      const v = EST.otros[b.t + nOtros++] || [], ps = [];
      if (b.t === "casillas") b.items.forEach((it, k) => { if (v[k]) ps.push("✓ " + it); });
      else if (b.t === "termometro") b.niveles.slice().reverse().forEach((n, k) => { if (v[k]) ps.push(n[0] + " a " + n[1] + ": " + v[k]); });
      else v.forEach((x, k) => { if (x) ps.push((b.t === "grafico" ? "Semana " + (k + 1) + ": " : b.t === "escalera" ? (k + 1) + ". " : "") + x); });
      if (ps.length) t.push(ps.join("\n"));
    }
  });
  const s = est.sueno && promedioSueno(elegidas(DEFS.find(esPrincipal))); if (s) t.push(s);
  return t.join("\n\n");
}
const lineas = (d, e, sola) => colsDe(d).map(c => {
  const s = sobra(c.et, c.partes) && !vacio(parteDe(e.c[c.clave], 0, 2)), v = decir(c.partes, e.c[c.clave], s), r = s ? c.partes[0].et : sinParentesis(titulo(c) || c.partes[0].et || "").replace(/[:.]$/, "");
  return v ? (sola || !r ? v : r + (/\?$/.test(r) ? " " : ": ") + v) : "";
}).filter(Boolean).join("\n");
function selectorPeriodo(){
  return hayFechas() ? '<div class="m-ops libre" role="group" aria-label="Días que se incluyen">' + [["siete", "Últimos 7 días"], ["todo", "Todo"]].map(([k, x]) => '<button type="button" class="m-op" data-periodo="' + k + '" aria-pressed="' + (PERIODO === k) + '">' + x + '</button>').join("") + '</div>' : "";
}
function verEnviar(){
  const puede = !!navigator.share;
  abrirCapa('<div class="m-campo"><label class="m-et" for="env-nombre">Nombre (opcional)</label><input type="text" id="env-nombre" value="' + esc(EST.nombre) + '" autocomplete="name"></div>' + selectorPeriodo() +
    '<pre class="m-previa" id="env-texto">' + esc(textoFicha()) + '</pre>', { titulo: "Enviar", vista: verEnviar,
    pie: '<button type="button" class="' + (puede ? "m-sec" : "m-pri") + '" data-hacer="copiar">Copiar</button>' + (puede ? '<button type="button" class="m-pri" data-hacer="compartir">Enviar por WhatsApp u otra aplicación</button>' : '') });
  $("#env-nombre").addEventListener("input", ev => { EST.nombre = ev.target.value; guardar(); $("#env-texto").textContent = textoFicha(); });
}
function verHoja(){
  const est = estructuraDe(F.clave, GUIA); let nOtros = 0;
  const dato = (et, v) => '<div class="h-dato"><b>' + esc(et) + '</b><p>' + (esc(v) || "&nbsp;") + '</p></div>';
  const cuadro = (cab, filas) => '<table class="h-tabla"><thead><tr>' + cab.map(c => '<th>' + esc(c) + '</th>').join("") + '</tr></thead><tbody>' + filas.map(f => '<tr>' + f.map((x, i) => '<td data-col="' + esc(cab[i]) + '">' + esc(x) + '</td>').join("") + '</tr>').join("") + '</tbody></table>';
  let h = '<h1>' + esc(F.titulo) + '</h1><div class="m-campo no-imp"><label class="m-et" for="hoja-nombre">Nombre</label><input type="text" id="hoja-nombre" value="' + esc(EST.nombre) + '" autocomplete="name"></div><div class="no-imp">' + selectorPeriodo() + '</div><p class="h-nombre">' + esc(EST.nombre) + '</p>';
  F.bloques.forEach((b, i) => {
    const d = DEFS[i];
    if (d && d.modo === "campos") h += d.cols.map(c => dato(c.et, decir(c.partes, EST.campos[d.id + ":" + c.clave]))).join("");
    else if (d && d.modo === "filas") h += cuadro([""].concat(d.cols.map(c => c.et)), d.filas.map((f, k) => [f].concat(d.cols.map(c => decir(c.partes, filaFija(d, k).c[c.clave])))));
    else if (d && d.modo === "matriz"){ const l = elegidas(d); if (l.length) for (let k = 0; k < l.length; k += 7) h += cuadro([d.rotulo].concat(l.slice(k, k + 7).map(e => diaCorto(e.f))), colsDe(d).map(c => [c.et].concat(l.slice(k, k + 7).map(e => decir(c.partes, e.c[c.clave]))))); }
    else if (d){ const l = elegidas(d), f = d.modo === "fecha"; if (l.length) h += cuadro((f ? ["Día"] : d.numerada ? ["N.º"] : []).concat(d.cols.map(c => titulo(c) ? c.et : c.partes[0].et)), l.map((e, k) => (f ? [diaCorto(e.f) + (d.conHora && e.h ? ", " + hora12(e.h) : "")] : d.numerada ? [String(k + 1)] : []).concat(d.cols.map(c => decir(c.partes, e.c[c.clave]))))); }
    else if (b.t === "campos") h += CAMPOS[i].map(c => est.sueno && est.omitir.includes(c.et) ? dato(c.et, promedioSueno(elegidas(DEFS.find(esPrincipal)))) : (est.omitir || []).includes(c.et) ? "" : dato(c.et, decir(c.partes, EST.campos[c.clave]))).join("");
    else if (CON_DATOS.includes(b.t)) h += '<div data-otros="' + b.t + (nOtros++) + '" inert>' + BLOQUES[b.t](b) + '</div>';
    else if (b.t === "titulo") h += BLOQUES.titulo(b);
  });
  h += '<div class="pie">Fuente: ' + esc(F.fuente || "") + '<br>Ficha elaborada por Juan Boya Guerra para ' + (GUIAS[GUIA] || GUIAS.adultos) + '.</div>';
  abrirCapa('<div class="hoja">' + h + '</div>', { titulo: "Ficha completa", clase: "ancha", vista: verHoja, pie: '<button type="button" class="m-pri" data-hacer="pdf">Imprimir o guardar en PDF</button>' });
  CAPA.el.querySelectorAll("[data-otros]").forEach(o => llenarOtros(o, false));
  $("#hoja-nombre").addEventListener("input", ev => { EST.nombre = ev.target.value; guardar(); $(".h-nombre").textContent = EST.nombre; });
}
const HACER = {
  enviar: verEnviar, hoja: verHoja,
  pdf(){ document.body.dataset.imprimir = "1"; window.print(); },
  compartir(){ navigator.share({ title: F.titulo, text: textoFicha() }).catch(() => {}); },
  async copiar(b){
    const t = textoFicha();
    try { await navigator.clipboard.writeText(t); }
    catch (x) { const a = document.createElement("textarea"); a.value = t; CAPA.el.appendChild(a); a.select(); document.execCommand("copy"); a.remove(); }
    b.textContent = "Copiado"; setTimeout(() => { b.textContent = "Copiar"; }, 1800);
  },
  nombres(){ guardar(); inicio(); },
  borrar(){ if (confirm("¿Borrar todo lo anotado en esta ficha? No se puede recuperar.")){ CAJON.removeItem(LLAVE); EST = leerEstado(); DEFS.filter(Boolean).forEach(d => filasDe(d.id)); inicio(); scrollTo(0, 0); } }
};
document.addEventListener("click", ev => {
  if (!F || !ev.target.closest) return;
  const b = ev.target.closest("button"); if (!b) return;
  const def = id => DEFS.find(d => d && d.id === id), s = b.dataset;
  if (s.cerrar !== undefined) return cerrarCapa();
  if (s.hacer) return HACER[s.hacer](b);
  if (s.periodo){ PERIODO = s.periodo; return CAPA.vista(); }
  if (s.nueva){ const d = def(s.nueva); return editar(d, d.unoPorDia && filasDe(d.id).find(e => e.f === hoy()) || nueva(d.modo === "lista" ? "" : hoy())); }
  if (s.dia){ const d = def(s.t); return editar(d, filasDe(d.id).find(e => e.f === s.dia) || nueva(s.dia)); }
  if (s.abrir){ const d = def(s.abrir); return s.fila !== undefined ? editar(d, filaFija(d, +s.fila), d.filas[+s.fila] || "Otra") : editar(d, filasDe(d.id).find(e => e.id === s.id)); }
});
