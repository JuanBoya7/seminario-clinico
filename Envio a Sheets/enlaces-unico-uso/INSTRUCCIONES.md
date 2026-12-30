# Enlaces de un solo uso para la calificación en línea

Con esto, en el índice de `calificar.html` aparece junto a cada prueba:

- **Copiar enlace**: la dirección normal de la prueba (se puede usar muchas veces).
- **Enlace de un solo uso**: un enlace que abre la prueba una sola vez. Si alguien lo
  abre de nuevo, ve «Este enlace ya se usó». Si no se usa, caduca a los 30 días.

La prueba viaja cifrada: la hoja de Google solo guarda texto ilegible, y la llave va en
el propio enlace. Cuando el estudiante la abre, la hoja borra ese texto y anota la fecha.

Desde el 27 de diciembre de 2026 vive en la cuenta personal: hoja «Enlaces y códigos -
planes de intervención», proyecto «Enlaces y códigos - planes».

## Instalación (una sola vez, unos 10 minutos)

1. En Google Drive, con la cuenta personal, cree una **hoja de cálculo nueva**
   (por ejemplo «Enlaces de un solo uso - calificación»).
2. En la hoja: **Extensiones → Apps Script**. Borre lo que aparece y pegue todo el
   contenido de `Codigo.gs` de esta carpeta. Guarde.
3. En Apps Script, el engranaje **Configuración del proyecto** → al final,
   **Propiedades de la secuencia de comandos → Agregar propiedad**:
   - Propiedad: `SECRETO`
   - Valor: una clave larga que solo usted conozca (no la contraseña de la versión
     completa; otra distinta).
   Guarde.
4. **Implementar → Nueva implementación** → tipo **Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
   Autorice cuando lo pida y copie la **URL de la aplicación web**.
5. Pásele esa URL al agente: la pone en `calificar.html` (constante `ENLACES.url`) y
   publica.

## Uso

1. Abra el índice de `calificar.html` (desde la guía de planes o desde su copia local).
2. La primera vez, al final del índice: **«Docente: activar los botones para
   compartir»** y escriba el valor de `SECRETO`. Queda guardado en ese dispositivo
   («Desactivar» lo borra).
3. Junto a cada prueba, **Copiar enlace** o **Enlace de un solo uso**. El enlace se
   copia solo; péguelo en el chat o el correo del estudiante.
4. Pruebas comerciales: el enlace de un solo uso necesita la versión completa abierta
   en ese dispositivo (abra cualquier prueba con contraseña y marque «Recordar»), o
   usar la copia local.

Lo que ve el estudiante: una portada con el botón **Comenzar**. La prueba se gasta al
pulsarlo, no al abrir el enlace (así la vista previa de WhatsApp no lo consume). Si
recarga la misma pestaña, la prueba sigue ahí; en otra pestaña o dispositivo, ya no.

En la hoja «Enlaces» puede ver qué enlaces se crearon y cuáles se usaron (columna
`usado_en`).

## Códigos en el PDF de un plan

Al exportar un plan en PDF, si en ese navegador ya activó los botones de compartir en
`calificar.html`, cada prueba, guía o guion en línea sale con un código nuevo. Hay tres casillas:
**Usos de las pruebas libres** (50 por defecto), **Usos de las comerciales, guías y guiones** (20)
y **Días** (30). El código se abre ese número de veces y hasta esa fecha; después muestra «Este
código ya alcanzó su número de usos» o «Este enlace venció». Los usos son por prueba y por cada
PDF exportado. Sin los botones activados, el PDF lleva los enlaces abiertos. En la hoja «Enlaces»
se ve cuántas veces se usó cada código (columna `usado`).

## Compartir el plan como enlace

En el mismo cuadro de exportación (solo con los botones activados), **Crear enlace del plan**
muestra este plan, con sus notas, durante los **Días** que indique (30 por defecto). Todas sus
pruebas —también las de uso libre—, las guías y los guiones se abren las veces que haga falta y
**vencen con el plan** (27 de diciembre de 2026); el tope es de 500 usos por prueba. Al vencer, el
plan muestra «Este plan ya no está disponible» y cada prueba, «Este enlace venció». Para retirarlo
antes, borre su fila en la hoja «Enlaces» (columna `prueba` empieza por «Plan:») y las de sus
pruebas. Las casillas de usos y «Días» del apartado PDF no cambian el enlace.

Ojo: el texto de los planes también está en la guía pública; lo que se controla es la
copia que usted comparte, con sus notas y sus códigos.

## Fichas y guías de un plan exportado

- **Las fichas que se llenan no llevan código** (27 de diciembre de 2026). El mismo enlace, o su
  QR, abre en el celular la ficha para llenar ahí mismo y en el computador su PDF rellenable. No
  vence y sale igual aunque el plan lo descargue el paciente. Debajo queda «En PDF, para imprimir».
- **Las guías, los guiones y la calificación** sí llevan código de cupo (Usos y Días) cuando está
  marcada la casilla «Guías, guiones y calificación solo en línea (sin PDF)». Las guías y los
  guiones en línea solo se leen: no se imprimen ni se copian.

## Pruebas comerciales con código

Las pruebas comerciales (BDI-II, BAI, CDI, AMAS…) de un plan exportado se abren
**completas** con su código de cupo, sin la contraseña general: al exportar, la página
toma la versión completa que usted ya abrió en ese navegador y guarda solo esa prueba,
cifrada, junto al código; la llave va en el propio enlace. Requisito: haber abierto antes
una prueba comercial en `calificar.html` con la contraseña, marcando «Recordar en este
dispositivo». Si no, la exportación avisa. El PDF y el enlace del plan ya no llevan
contraseña.

## Aplicación por grupos

`grupos.html` (botón **Aplicar pruebas a un grupo** en el índice de `calificar.html`, con los
botones de compartir activados) crea **un solo enlace, con su QR, para todo el grupo**:

1. **Nueva aplicación**: nombre, cupos (hasta 300), días y pruebas (hasta 12). Las comerciales
   piden haber abierto antes su versión completa en ese navegador.
2. Cada persona abre el enlace, escribe el código o nombre que usted le dio, acepta y responde.
   Si se cierra la página, retoma con el mismo enlace en el mismo equipo sin gastar otro cupo.
3. El panel muestra quién terminó, quién va en curso y los cupos sin usar; reúne los resultados por
   persona, avisa las respuestas de riesgo y grafica el grupo con lo que haya llegado (15 de 20, 20
   de 20). Los gráficos pueden ser barras, columnas, torta, anillo o
   puntos, en el color que elija, todos iguales o cada uno distinto; se bajan en PNG o JPG, y los puntajes y respuestas en CSV.
4. **Cerrar entradas** impide que entren más personas; quien ya entró tiene 12 horas para terminar.

A diferencia de los demás enlaces, aquí **las respuestas sí se guardan**, legibles, en tres pestañas
de la misma hoja de Google: «Grupos», «Participantes» y «Resultados». Son datos de salud: no
comparta esa hoja, use códigos en lugar de nombres y borre la aplicación desde el panel cuando ya
no la necesite. Las pruebas incompletas no entran en los gráficos, salvo que lo marque.

Necesita el `Codigo.gs` del 30 de diciembre de 2026 (ver el apartado siguiente).

## Si cambia el código

Pegue el `Codigo.gs` nuevo encima del anterior, guarde y vaya a «Implementar →
Administrar implementaciones → editar (lápiz) → Versión: nueva → Implementar». Así la
URL no cambia. (Los QR con cupo, los planes compartidos, las fichas en línea y las pruebas comerciales con código, del 2026-11-10, necesitan esta actualización.)
