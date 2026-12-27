# Conectar las valoraciones ACT

1. En el proyecto ya creado, sustituyan el contenido de `Código.gs` por el de `Codigo.gs` de esta carpeta y guarden.
2. En el selector de funciones, elijan **prepararHoja** y pulsen **Ejecutar**. Autoricen el acceso de su propio proyecto cuando Google lo solicite. Solo deben ejecutarla una vez; repetirla conserva la misma hoja.
3. Abran el **Registro de ejecución**: allí aparecerá el enlace de la hoja. Si el proyecto se creó desde una hoja (Extensiones → Apps Script), es esa misma hoja; solo un proyecto independiente crea una aparte. Mantengan su acceso privado. Se crearán pestañas independientes para 901, 902, 903 y Práctica II.
4. Elijan **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: **yo**. Acceso: **Cualquier usuario** (según las opciones habilitadas por la cuenta institucional). Esa opción permite recibir formularios, no hace pública la hoja. Google puede pedir que autoricen la ejecución.
5. Copien la URL final, terminada en **/exec**, y compártanla en este chat para conectarla y verificarla. Desde el 2026-12-27 el receptor está en la cuenta personal de Juan y la URL tiene la forma `https://script.google.com/macros/s/…/exec`; en una cuenta institucional sería `https://script.google.com/a/macros/areandina.edu.co/s/…/exec`.

Si el proyecto pertenece a otra cuenta, conserven el dominio que Google entregue. Si la cuenta restringe el acceso a miembros de la institución, los estudiantes necesitarán sesión de esa cuenta; indiquen esa restricción al compartir la URL.

La hoja registra una fila por observación: proceso, seis puntajes (5 / 2,5 / 0), promedio sobre 5 y comentario. Un reintento con el mismo identificador conserva una sola fila. El recurso confirma el registro antes de mostrar el envío como completado. La lectura pública solo informa si un identificador de envío quedó registrado.

Para corregir el receptor después: **Implementar → Administrar implementaciones → Editar → Nueva versión**, conservando la URL.

## Actualización a la versión 2 (valoración dentro de la práctica)

La valoración volvió como la vista «Observar y valorar» de `hexaflex-juegos-roles.html`, con la estructura de la hoja del observador de PAP: cada estudiante marca Sí / Parcial / No en seis criterios, las casillas de lo que fue en contra del proceso y una apreciación general. Envía por separado su grupo (1 a 6, para reunir las valoraciones por grupo), el grupo en escena y el proceso que este eligió.

1. Sustituyan el contenido de `Código.gs` por el de `Codigo.gs` de esta carpeta y guarden.
2. **Implementar → Administrar implementaciones → Editar → Versión: nueva → Implementar**. La URL no cambia.
3. No hace falta volver a ejecutar `prepararHoja`: el primer envío crea la pestaña `901 Valoración ACT` (y las de 902 y 903) con sus encabezados. Las pestañas `901 ACT`, etc., conservan las valoraciones anteriores.

Mientras no se actualice, el envío responde «Formato de valoración no reconocido»; guardar el PDF funciona igual.

Desde el resumen en la ventana de confirmación (Sí / Parcial / No por criterio, lo marcado en contra del proceso y la apreciación general), el receptor necesita esa misma actualización: pegar el `Codigo.gs` y publicar **Nueva versión** en la implementación existente.
