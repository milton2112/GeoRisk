# GeoRisk 2.2.0

Esta versión reúne el trabajo de 9A, 9B y 9C. Mantiene los formatos de almacenamiento de 2.1.0 y las 38 actividades en español e inglés.

## Cambios para quienes usan GeoRisk

- La búsqueda reutiliza la consulta normalizada al ordenar sugerencias. Las fichas militares construyen índices temporales para agrupar conflictos sin recorrer cada lista repetidamente. El beneficio depende de la consulta y del equipo.
- Las condiciones numéricas tienen nombres distinguibles. Si un rango es inválido, el campo recibe el foco y queda vinculado al mensaje hasta editarlo.
- Se revisó el contexto de Joybar y Khaz Oruzgan. Pearl Harbor se sitúa el 7 de diciembre de 1941 en hora local. Se preservaron los textos específicos ante reconstrucciones ambiguas.
- Los índices de conflictos y los detalles individuales consultados comparten la caché de 80 entradas. Pueden desplazar recursos antiguos. No se descarga el catálogo completo. Una recarga con error HTTP conserva la copia válida.

## Cómo actualizar

Guardá tus cambios, mantené la conexión y aplicá el aviso de actualización. Recargá las demás pestañas y comprobá que usen la misma versión antes de seguir editando. Conservá el mismo navegador, perfil y origen. No borres los datos del sitio. Volvé a abrir los contenidos necesarios antes de desconectarte. La caché de la edición anterior se elimina al activar la nueva. El identificador de aplicación y service worker es `2026-12-26-release-1`.

## Datos y compatibilidad

Las herramientas de adquisición generan instantáneas y recibos con huellas para inspección y reproducción. Requieren revisión de procedencia, licencia y diferencias antes de aceptar cambios. Están fuera del arranque y no publican datos automáticamente. Se conservaron los controles de historial, dependencias, entradas no confiables y exportaciones.

La reconciliación reduce de 1.458 a 1.408 los campos divergentes conocidos desde 2.1.0. El piloto UCDP Dyadic 26.1 señala 103 de 145 asociaciones sin coincidencia anual. No confirma identidades históricas. No se incorporaron las seis altas ni las 24 revisiones WDI de Argentina y Brasil por incertidumbre de procedencia, licencias y comparabilidad. Se mantienen respuestas, distractores y explicaciones educativas.

## Limitaciones

- DATA-01 conserva 22 archivos divergentes. CONFLICT-01 mantiene pendientes Vinh y la operación de Siria.
- RISK-01 mantiene 32 radares completos de 183, presión militar en 33 y estrés económico en 166. Hay 32 recuentos sin año verificable. La referencia recuperada para 174 valores de PIB por habitante no fecha otros indicadores. El observatorio es descriptivo.
- MAP-01 y PERF-01 siguen abiertos por inicialización, tareas largas, baja fluidez con renderizado por software y límites de medición de memoria gráfica. MAP-02 sigue condicionado por red, cuota y consultas previas.
- UX-01 requiere lector de pantalla y teclado táctil reales. No se certifica conformidad integral. QA-01 conserva el timeout histórico sin causa confirmada.
