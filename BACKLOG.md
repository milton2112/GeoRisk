# GeoRisk · backlog

## 11B · Seguimiento

La [matriz del piloto](HISTORICAL_ATLAS_11B.md) cubre cinco cortes. Antes de ampliar la cobertura, verificar derechos, enclaves, límites compartidos y fecha de cada fuente. Mantener MAP-01 (SwiftShader), MAP-02 (expulsión offline), QA-01 (timeout intermitente), PERF-01 (retención), UX-01 (lector y teclado reales), DATA-01, CONFLICT-01 y RISK-01. Ninguna de estas incidencias queda cerrada por aprobar una muestra.

El backlog es el registro operativo de tareas abiertas. La visión está en la [directiva maestra](DEVELOPMENT_MASTER_PLAN.md), el orden general en la [hoja de ruta](ROADMAP.md) y el estado de cada objetivo en el [registro de progreso](DEVELOPMENT_PROGRESS.md#matriz-de-seguimiento).

## Tareas

**P0** corresponde a validación técnica prioritaria. **P1** corresponde a trabajo cercano o independiente. **P2** corresponde a expansión posterior o condicionada. Los identificadores de esta tabla se usan en la matriz. Al cerrar una tarea, registrar la revisión y la evidencia en el progreso.

| ID | Prioridad | Tarea | Dependencias y criterio de avance |
| --- | --- | --- | --- |
| MAP-01 | P0 | Medir costo de despliegue y atribuir tareas largas. | 7.6B midió resolución, geometría y etiquetas con cinco muestras por variante en SwiftShader de escritorio. El menor canvas mejoró las medianas y tuvo los peores extremos de FPS. Se conserva la calidad vigente. Quedan el control equivalente en móvil, la atribución de picos de arranque y las mediciones con cartografía base. [Diagnóstico](https://github.com/milton2112/GeoRisk/actions/runs/49043924881) · [Registro](DEVELOPMENT_PROGRESS.md#ciclo-76b--cartografía-memoria-y-offline). |
| MAP-02 | P1 | Mantener la consulta liviana cuando Cesium está desactivado o falla. | 7.6B verificó el shell y la recarga offline sin mapa tras preparar el caché en raíz y Pages. Los recursos diferidos dependen de la consulta anterior y el almacenamiento. Con Save-Data no hubo descargas adicionales; los módulos que faltaban al caché HTTP siguieron pendientes. Quedan medir teselas de distintos proveedores y más configuraciones de informe. [Inventario](TECHNICAL.md#disponibilidad-offline-por-recurso-en-76b) · [Registro](DEVELOPMENT_PROGRESS.md#ciclo-76b--cartografía-memoria-y-offline). |
| PERF-01 | P1 | Medir normalización y preparación de Militar en equipos modestos. | 7.6B completó 36 muestras con y sin Cesium en Windows sin solicitudes de datos pendientes tras el cierre. Los snapshots mantuvieron los mismos identificadores de nodos desconectados con mapa. Priorizar una repetición prolongada con teselas disponibles, seguimiento de las asignaciones de Cesium y medición de memoria GPU. [Mediciones](.cache/cycle76b/profile-summary.json) · [Snapshots](.cache/cycle76b/retention/snapshot-summary.json). |
| DATA-01 | P1 | Ampliar procedencia y reproducibilidad de fichas y series. | 7.6C pasó de 1.470 a 1.458 campos. 9A deja 1.418 en 22 archivos. Revisar las 622 diferencias de causas en el agregado frente a la jerarquía y la fuente. Revisar aparte el panel WDI y su impacto retrospectivo. [Referencia](reports/data-replay-baseline.json). |
| CONFLICT-01 | P1 | Investigar Batalla de Vinh, Operación Batalla por la Restauración de la Dignidad y los registros sin fecha. | Confirmar identidad y datos con fuentes suficientes. Mantener aliases, originales y casos ambiguos. Regenerar perfiles, cronología, índices y detalle sin mezclar episodios con guerras. |
| ATLAS-01 | P1 | Ampliar recorridos, entidades históricas, contexto y fechas del Atlas. | El primer bloque 5B incorpora cuatro entidades, búsqueda, precisión cronológica y tres recorridos. Priorizar más entidades y recorridos con fuentes verificadas, además de ampliar la curaduría de fechas. DATA-01 y CONFLICT-01 aportan evidencia. La cartografía histórica requiere validar licencias, cobertura y tamaño por período. |
| SEARCH-01 | P1 | Mejorar interpretación y relevancia de consultas. | Los filtros numéricos editables ya están integrados. Quedan tolerancia ortográfica, sinónimos, intervalos históricos y relevancia. Comprobar resultados con datos reales. |
| COMPARE-01 | P1 | Ampliar la cobertura bilateral y estadística. | 6A compara hasta cinco países con cuatro series WDI y CSV y pasó Chromium Linux. El primer bloque de 6B agrega mercancías WDI de 2015–2025 e INDEC para Argentina–Brasil 2024–2025. Pendientes el informante brasileño, más parejas y una vista de principales socios con evidencia y denominadores compatibles. La apertura comercial y la composición requieren definiciones y fuentes verificadas. [Fuentes](DATA_SOURCES.md#fuentes-evaluadas-para-comercio--6b). |
| UX-01 | P1 | Refinar accesibilidad, navegación y estados en vistas prioritarias. | 7.6C asocia el error del formulario del radar al campo y devuelve el foco por teclado. Queda observar anuncios de un lector de pantalla y verificar un teclado virtual real en formularios y orientación móvil. [Sistema visual](DESIGN_SYSTEM.md). |
| RISK-01 | P1 | Ampliar el observatorio y homologar indicadores y rankings. | El radar conserva 32/183 perfiles completos. Personal activo (33/183) es el principal limitante, seguido de estrés económico (166/183). Buscar fuentes de recuento de personas comparable y etiquetar año y calidad al incorporarlas. [Matriz de cobertura](reports/cycle76c-radar-coverage.json). |
| REL-01 | P1 | Incorporar vínculos con evidencia, alcance y vigencia verificables. | La UE cuenta con 27 membresías vigentes y el registro histórico británico. Reutilizar el catálogo por ISO3 para otras organizaciones cuando las fechas y el alcance se puedan verificar. DATA-01 conserva los acuerdos, alianzas y evidencia bilateral pendientes. |
| NEWS-01 | P2 | Profundizar el centro de noticias en el flujo GDELT existente. | Revisar límites, deduplicación, antigüedad, filtros temporales y agrupaciones. Fuentes nuevas requieren licencia, acceso y verificación. |
| EDU-01 | P2 | Revisar el uso docente y la cobertura educativa. | 8C aporta guías, dos itinerarios, cuadernos y dossiers. Pendientes revisión pedagógica, validación física de impresión y UX-01. El itinerario estadounidense requiere más paradas documentadas en el catálogo curado y respetar CONFLICT-01. |
| LOCAL-01 | P2 | Ampliar personalización e investigación local. | 7C reorganiza Biblioteca, constructor e impresión y añade enlaces públicos acotados. Queda evaluar ampliaciones cuando existan contextos verificables y un caso de uso comprobado. [Progreso](DEVELOPMENT_PROGRESS.md#ciclo-7c--investigación-apariencia-y-contexto-público). |
| DATA-02 | P2 | Evaluar una ingesta separada de UCDP GED. | Revisar licencia, procedencia y tamaño. Mantener separados eventos y conflictos canónicos. |
| INFRA-01 | P2 | Evaluar API, búsqueda externa, sincronización o cuentas si hay un caso comprobado. | Medir límites reales de la versión estática y estimar costos operativos, seguridad, privacidad y migración offline antes de decidir. |
| QA-01 | P0 | Mantener evidencia de la revisión exacta y ejecutar el protocolo de cierre. | 2.0.1 publicada y etiquetada en `f982e0d1`. Windows, Chromium Linux, replay y Pages aprobados. En la próxima migración registrar versión, cachés y controlador durante la activación para aislar el timeout observado en Pages. Al reabrir se confirmó la conservación de la biblioteca. [Registro](DEVELOPMENT_PROGRESS.md#publicación-verificada-de-201). |

Después del bloque 5C, `MAP-01` y `QA-01` conservan prioridad técnica. `DATA-01` habilita la mejora de cobertura y las próximas series. La vista bilateral (`COMPARE-01`) reutiliza el explorador y requiere evidencia por vínculo para ampliar acuerdos, disputas y comercio (`REL-01`). La expansión del Atlas depende de entidades, recorridos y geometrías documentados. Los resultados y presupuestos están en [DEVELOPMENT_PROGRESS.md](DEVELOPMENT_PROGRESS.md).

<details>
<summary>Archivo histórico anterior a la consolidación del ciclo 2</summary>

Las entradas siguientes se conservan como antecedente. Los estados vigentes y el trabajo pendiente se consultan en la tabla de tareas y en la matriz. La versión anterior también está en `78012381:BACKLOG.md`.

Esta lista se mantiene como tablero vivo del proyecto. La prioridad sale de las auditorias locales, pruebas de release, reportes de datos y problemas visibles reportados durante uso real.

## Estado auditado el 28 de noviembre de 2026

- `reports/project-audit.json` pasó sus controles estáticos. `reports/feature-health.json` confirmó los contratos de 10/10 áreas. El estado del gate se verifica por separado para la revisión exacta.
- El núcleo local pasa el presupuesto de 1 MiB. `script.js` ocupa 594.537 de 700.000 bytes y `countries_index.json` 144.226 de 240.000. Usar `reports/startup-assets.json` para separar núcleo, motor y recursos diferidos.
- La auditoría del 26 de noviembre registra 1.999 conflictos, 0 alertas estructurales, 2 jerarquías provisionales y 70 registros sin fecha. La auditoría del proyecto revisó 4.231 apariciones de conflictos de países o detalles sin activar sus alertas de consistencia semántica. Son conteos con alcances distintos.
- Las fichas iniciales de USA, GBR y FRA ocupan 24.266, 25.037 y 21.334 bytes. Los archivos bajo demanda de Militar ocupan 218.216, 81.276 y 51.921 bytes. Medir la primera apertura de Militar antes de decidir cómo dividir la lista.

## Próximos bloques priorizados

| Trabajo | Valor y prioridad | Complejidad y requisitos | Costo o riesgo por comprobar |
| --- | --- | --- | --- |
| Reducir la dependencia de workers remotos de Cesium | Alto para estabilidad | Media/alta. El bloqueo de workers reproduce el timeout en Windows. Evaluar empaquetado local mínimo y repetir en Chromium Linux | Conservar licencias, huellas, geometría y plazos. Medir bytes, startup, caché y recuperación sin red antes de integrar. |
| Resolver Batalla de Vinh y Operación Batalla por la Restauración de la Dignidad | Alto para trazabilidad | Media. Fechas y fuentes que acrediten identidad y jerarquía | Mantener entradas provisionales si la evidencia es insuficiente. Preservar originales, aliases y regeneraciones. |
| Medir y dividir la vista Militar de USA si hay beneficio | Alto para consultas en equipos modestos | Media. Capturar bytes, preparación y DOM y comparar una apertura equivalente | Más fragmentos implican red adicional y estados de recuperación. Verificar navegación, exportación y offline. |
| Consulta de fichas sin motor | Alto para disponibilidad offline | Media/alta. Prototipo con el índice actual y un punto de entrada accesible | Conservar mapa como vista principal y el precaché dentro del presupuesto. Evitar poblar dos árboles de UI al arranque. |
| Ampliar el atlas temporal y el observatorio explicable | Alto, sobre el atlas global del ciclo 2 | Alta. Agregar comparación de períodos, más detalle con fuentes y cobertura de metadatos | Evitar aplicar fronteras actuales al pasado o presentar proxies como predicciones. Cargar cada vista al abrirla. |
| Perfeccionar búsqueda y comparación | Alto para análisis de indicadores | Media. Filtros numéricos editables por separado, tolerancia ortográfica y CSV con procedencia por indicador | Validar unidades, fecha de observación y contratos de datos antes de exportar. |

En el ciclo 2 se midieron las tres fichas prioritarias. El mayor costo observado fue el procesamiento de conflictos y se redujo sin dividir archivos. Si Militar de EE. UU. sigue siendo lento en equipos modestos, perfilar la normalización y la preparación del árbol antes de reconsiderar la fragmentación.

## Cambios de tandas anteriores

- Audita funciones visibles, contratos `data-*`, helpers sin uso y sintaxis JS de modulos raiz/scripts.
- Elimina el instalador duplicado de teclado en `app-ui-polish.js` y conserva la contencion de foco en el runtime principal.
- Mejora el modal de conflictos con nivel jerarquico y bando del pais inferido.
- Normaliza una tanda de nombres visibles de conflictos que mezclaban ingles/espanol y corrige tildes de rebelion, expedicion, liberacion, operacion, ocupacion e insurreccion.
- Corrige la region del choque israelo-britanico de 1949 y agrega regresiones para traducciones/regiones sospechosas.
- Excluye de datos servidos una invasion china de Taiwan sin fecha consolidada, dejando `validate:data` sin advertencias.
- Elimina helpers muertos del runtime critico.
- Limpia fallbacks/stamps antiguos en modulos diferidos.

## Prioridad critica

- Mantener el arranque critico por debajo de 1 MB en cada release.
- Reducir el acoplamiento de `script.js` donde exista un límite de dominio comprobado.
- Mantener `countries_index.json` por debajo de 240 KB y revisar cada crecimiento.
- Evitar que `countries_full.json` y `conflict_details.generated.json` entren al arranque o al precache inicial.
- Medir las secciones de las fichas grandes y profundizar la fragmentación existente si se comprueba beneficio.
- Seguir midiendo congelamientos de inicio con long tasks y FPS real en PC y celular.
- Verificar interacciones criticas: click de pais, rankings que marcan paises, busqueda y ficha.
- Mantener en 0 la nueva consistencia semantica de conflictos: cerrados activos, `ongoing:false` activo, rangos invalidos, acciones historicas abiertas, textos `"null"` y regiones sospechosas.

## Datos

- Seguir curando batallas sin fecha consolidada fuera del indice publico.
- Revisar conflictos con detalle estructural pero sin bajas, tratados o cronologia fina.
- Profundizar jerarquia guerra > campana > batalla cuando haya fuente segura.
- Completar causas, consecuencias, resultado y participantes reales en conflictos prioritarios.
- Separar con claridad conflictos activos e historicos.
- Revisar conflictos activos reales con fuente externa antes de cerrar cada release de datos.
- Completar capitales multiples y ciudades destacadas con nombres docentes normalizados.
- Revisar idiomas por diversidad linguistica en paises grandes.
- Profundizar religiones por denominacion sin crear categorias redundantes.
- Mantener organizaciones internacionales normalizadas y sin traducciones parciales.
- Completar rivalidades, alianzas, bloques y disputas territoriales prioritarias.
- Mejorar trazabilidad por seccion: fuente, estado de curaduria y campos estimados.
- Mantener reportes internos fuera de produccion.

## Rendimiento y arquitectura

- Extraer mas logica de `script.js` hacia modulos de dominio.
- Separar render de ficha pais, timeline, conflictos, comparador, quiz y noticias.
- Seguir moviendo calculos pesados a workers.
- Cachear resultados de rankings, busquedas y comparaciones con invalidacion simple.
- Evitar recalculos si el panel correspondiente esta cerrado.
- Reducir `Object.values(countriesData)` repetido en UI.
- Mantener geometria simplificada por defecto en mobile.
- Diferir geometria detallada hasta zoom cercano.
- Aprovechar `requestRenderMode` y reducir trabajo visual mientras se arrastra el globo.
- Registrar degradaciones automaticas de calidad por FPS sostenido.

## UI y UX

- Pulir modales, hubs, toolbar y panel izquierdo.
- Mejorar navegacion mobile y controles compactos.
- Evitar cualquier desborde de texto en botones, tarjetas y paneles.
- Mejorar loading, skeletons y estados offline.
- Mejorar foco visible, navegacion por teclado y tooltips utiles.
- Agregar modo docente/presentacion mas claro.
- Hacer mas visibles vistas guardadas, favoritos y acciones de compartir/exportar.
- Mejorar consistencia visual, contraste y densidad informativa.

## Busqueda, rankings y comparador

- Mejorar busqueda natural para consultas por religion, continente, sistema politico, bloque y rivalidad.
- Mostrar sugerencias agrupadas por tipo.
- Mejorar ranking de resultados y cache de busquedas recientes.
- Revisar rankings de riesgo, calidad de datos, conflictos activos, presion militar, fragilidad y diplomacia.
- Explicar scores con fuentes/componentes y separar metricas reales de proxies.
- Profundizar las dimensiones históricas, económicas, militares y diplomáticas del comparador actual de hasta cinco países.

## Timeline y ficha pais

- Virtualizar listas largas de timeline.
- Mejorar filtros por siglo, intensidad, relevancia y categoria.
- Conectar eventos con conflictos relacionados.
- Agregar vista global por ano/siglo y comparacion temporal entre paises.
- Cargar secciones pesadas de ficha bajo demanda.
- Mejorar resumen ejecutivo, checklist de faltantes y modo compacto/docente.
- Mejorar exportacion y compartir ficha.

## Noticias y quiz

- Mantener noticias fuera del arranque.
- Mejorar fallback offline, cache temporal, filtros por tema y estado vacio.
- Evitar consultas externas demasiado amplias.
- Generar banco de preguntas desde datos confiables y evitar preguntas con campos faltantes.
- Profundizar el feedback y agregar revisión de errores sobre los modos de práctica y examen y las dificultades actuales.

## Testing y release

- Mantener `npm test` y `npm run release:check` como puerta de release.
- Agregar mas pruebas de interaccion real para rankings, busqueda y ficha pais.
- Seguir probando offline despues de una visita inicial.
- Automatizar medicion de startup y auditoria de proyecto en cada version.
- Mantener `reports/project-audit.json` como fuente principal de la lista de pendientes.
- Documentar cada version en `CHANGELOG.md`.
- Etiquetar releases semanticos y subir tags.

</details>

## Seguimiento 8.5

Comprobar el paso de 2.0.1 a 2.1.0 dentro de QA-01 y la recuperación selectiva dentro de MAP-02. Mantener DATA-01, MAP-01, PERF-01, RISK-01, CONFLICT-01 y UX-01. Pendientes educativos compartidos con 8C incluyen revisión profesional, cobertura histórica con fuentes y prueba en papel.

### 8.5 · Evidencia para QA-01 y PERF-01

QA-01 sigue abierto. Distinguir el worker en espera por URL y comparar las transiciones de actualización automática y explícita. El caso de subruta observado en 2.1.0 no permite inferir la causa del fallo en 2.0.1. Para PERF-01 se conserva el perfil móvil incompleto del primer gate y las advertencias del segundo. Mantener límites y registrar carga concurrente en mediciones comparables.

## Actualización de los ítems existentes en 9B

- MAP-01 y PERF-01 abiertos. Aislar el tramo de espera de cuadro y los costes nativos con trazas equivalentes. Repetir retención prolongada con contabilidad de proceso y GPU antes de atribuir fugas. Ver [evidencia](PERFORMANCE_9B.md).
- MAP-02 y QA-01 abiertos. Comprobar expulsión y recuperación con cuotas reales y conservar identidad del worker durante las transiciones. El éxito local no explica el timeout histórico.
- UX-01 abierto por Narrador y teclado virtual físico. DATA-01, RISK-01 y CONFLICT-01 conservan las referencias de 9A. Sin cambios en curaduría o metodología.

## Ciclo 9C

[Seguimiento 9C](SCIENCE_9C.md). DATA-01 conserva 22 archivos y 1.408 campos, incluidas 612 causas. Priorizar los 18 textos específicos y revisar las asociaciones por díada y año. CONFLICT-01 mantiene Vinh y Siria abiertos. RISK-01 requiere fuentes de los 32 recuentos sin año y metadatos comparables antes de ampliar la cobertura. UX-01 requiere Narrador y teclado táctil reales. Mantener pendientes las 30 propuestas WDI.

## Consolidación 2.2.0

Conservar DATA-01, CONFLICT-01, RISK-01, MAP-01, MAP-02, PERF-01, UX-01 y QA-01. Revalidar recuperación de detalles en la caché limitada y preservar evidencia de migración. Ver [limitaciones](RELEASE_NOTES_v2.2.0.md).

## Verificación posterior a v2.2.0

MAP-02 mejora para detalles de conflictos consultados, con caché compartida y disponibilidad condicionada. QA-01 conserva el antecedente sin causa demostrada pese a la migración pública correcta. PERF-01 y MAP-01 requieren atribución de memoria y mediciones equivalentes. UX-01 requiere pruebas reales. DATA-01, CONFLICT-01 y RISK-01 conservan el alcance de 9C. Ninguno de estos pendientes cerró por la publicación.

## Seguimiento 10A

- Relaciones · ampliar únicamente con fuentes fechadas, derechos de uso y controles de identidad. Faltan pares comerciales adicionales, observaciones espejo y cronologías completas de Mercosur. Revisar las menciones ambiguas antes de incorporarlas.
- DATA-01, RISK-01 y CONFLICT-01 conservan sus referencias. Sin cambios en radar ni en el piloto UCDP.
- PERF-01 y MAP-01/02 siguen abiertos para retención prolongada, SwiftShader y disponibilidad parcial. UX-01 requiere lector de pantalla y teclado virtual reales. QA-01 mantiene el timeout histórico de migración. Sin migración de versión en este ciclo.

## Seguimiento 10B

- RISK-01 conserva 32 radares completos. Resolver años y definiciones con fuentes de campo. Los pesos nulos tampoco habilitan perfiles incompletos.
- Revisar comparabilidad territorial y de ediciones antes de sumar cohortes, mapas analíticos o asociaciones interactivas. Mantener aparte las 30 propuestas WDI pendientes y el piloto bilateral.
- PERF-01 conserva seguimiento de memoria a largo plazo. MAP-01/02, UX-01, QA-01, DATA-01 y CONFLICT-01 siguen abiertos según sus criterios previos.

## Seguimiento de 10C

- Extender composiciones históricas únicamente tras verificar altas, bajas, cambios de categoría y suspensiones por fecha. Mantener separados los flujos internos y externos pendientes de evidencia bilateral.
- Revisar solapamientos territoriales por fuente y período. Conservar DATA-01, RISK-01 y CONFLICT-01 según sus comprobaciones de campo.
- PERF-01, MAP-01/02, UX-01 y QA-01 continúan abiertos. Investigar retención prolongada, tareas móviles y coste de grandes documentos. Pendientes lector de pantalla, teclado virtual real y migración de versión.

## Seguimiento de consolidación 10.5

- DATA-01 conserva las 22 divergencias de archivo conocidas. Conciliar por causa y edición. CONFLICT-01 mantiene 103 asociaciones por revisar. RISK-01 requiere más cobertura antes de revisar ponderaciones.
- PERF-01 sigue abierto por las tareas largas y la memoria tras navegación mixta. Comparar perfiles de retención y tiempos de preparación de CI en equipos equivalentes.
- MAP-01 requiere caracterizar el coste de renderizado por software. MAP-02 mantiene expulsiones y primera consulta sin red. La nueva prueba recupera una serie tras reconectar, sin garantizar retención permanente.
- UX-01 requiere lector de pantalla y teclado táctil reales. QA-01 conserva el timeout histórico hasta aislar su causa, incluso si pasan los escenarios de actualización actuales.

## 11A · Evolución de Estados y territorios

Mantener las ocho incidencias de 10.5. Para historia quedan pendientes la revisión de fuentes alternativas, fechas de retiro de misiones, calendarios no gregorianos, mayor cobertura fuera de los pilotos y control de crecimiento de la vista. No incorporar geometrías antes de verificar edición, licencia, vigencia y precisión. UX-01 requiere pruebas asistivas manuales. PERF-01 requiere estudios de retención con series más largas.
