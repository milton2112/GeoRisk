# GeoRisk · Infraestructura histórica 11A

## Uso y alcance

Atlas → Evolución de Estados y territorios. También se puede escribir `historia: RDA`, `history: UNTAET` o `historia: 1990` en la búsqueda general. Los resultados nacionales siguen su propia ruta. La consulta del atlas permite elegir dos fichas, categoría y período. Los nombres exactos se señalan por separado. Las coincidencias parciales se mantienen visibles, sin fusionarlas. Al pulsar una entidad se vuelve a su ficha completa. Los procesos agrupan hitos documentados. El orden de la tabla no indica causalidad.

La unidad de análisis de esta vista es el hito curado. El atlas general mantiene los demás acontecimientos y el acceso a conflictos, sin volver a contar campañas como guerras. Las fichas actuales aportan contexto. No se proyectan indicadores, membresías, áreas de control o límites modernos sobre el pasado.

## Inventario y cobertura

Ejecutar `node scripts/data-tools/history-inventory.js` para reproducir la base y agregar `--evolution` para el cotejo ampliado. Se leen los ficheros acotados y se calculan SHA-256 con inspect.js de 9A. El índice heredado contiene 3.294 filas, 2.981 de conflicto, una anterior a la era común y 2.254 entradas tras la agrupación del atlas con tres enlaces a registros previos. La ausencia de años desconocidos en esa vista no resuelve los 67 conflictos fuera del índice fechable. El país indexado no identifica por sí solo al participante histórico.

| Medida | Atlas 2.3.0 | Vista ampliada |
|---|---:|---:|
| Identidades con intervalo y fuentes | 4 | 6 |
| Hitos curados | 10 | 14 |
| Fuentes bibliográficas | 17 | 19 |
| Identidades con aristas salientes | 3 | 3 |
| Transiciones dirigidas | 4 | 4 con hito temporal |
| Itinerarios educativos existentes | 2 | 2 |
| Agrupaciones de investigación | 0 | 6 |
| Observaciones territoriales fechadas en el esquema nuevo | 0 | 4 |
| Geometrías históricas | 0 | 0 |
| Observaciones sin geometría / provisionales | — | 4 / 0 |

| Selección | Período de los hitos | Qué se puede afirmar |
|---|---|---|
| Río de la Plata | 1810–1816 | Cambio de gobierno, asamblea y declaración. Buenos Aires y Montevideo siguieron situaciones distintas. La fecha aproximada de extinción virreinal no equivale a la de la Junta. |
| París | 1783 | Firma documentada. No se extrapolan ratificación ni vigencia. |
| Alemania | 1949–1990 | Fundación, apertura, elección e incorporación. El proceso de unificación distingue el intervalo del hito de octubre. |
| Checoslovaquia | 1918–1992 | Dos sucesores documentados por la ONU. La disolución no fecha la admisión a la ONU. El intervalo no representa continuidad territorial sin interrupciones. |
| Namibia | 1989–1990 | Asistencia electoral. La ventana de estudio termina en la independencia, no certifica el retiro del personal. |
| Timor Oriental | 1999–2002 | Administración transitoria e independencia. La administración de la ONU no constituye un Estado predecesor. |

Cuatro fichas de América del Sur y Europa y dos instituciones vinculadas a África y Asia. Hay una firma vinculada a Norteamérica sin ficha histórica propia. Oceanía, la URSS y otros procesos requieren selección documental adicional. No se crearon equivalencias regionales ni una periodización universal.

## Datos y procedencia

Se conservan los identificadores y las fichas de `data/history/catalog.json`, sus fuentes, eventos, referencias educativas y las aristas dirigidas que consume 10A. `data/history/evolution.json` versión 1 añade dos instituciones, cuatro hitos y referencias a identificadores previos. La compilación de app-evolution.js enlaza registros dentro de una sesión. No modifica el catálogo de actividades. Las etiquetas bilingües y los alias son denominaciones de consulta. Las denominaciones documentales pueden tener uso, fuente y período propios. No se asigna ISO3 histórico. Los códigos en geography y los destinos actuales se resuelven contra los perfiles.

Se consultaron el 1 de enero de 2027 las reseñas institucionales de [UNTAET](https://peacekeeping.un.org/sites/default/files/past/etimor/etimor.htm) y [UNTAG](https://peacekeeping.un.org/sites/default/files/past/untagFT.htm) de Naciones Unidas. Se cotejó la sucesión con la [ficha de la ONU](https://www.un.org/en/node/123300). Para las transiciones anteriores se conservan los archivos y referencias del catálogo. Son perspectivas institucionales de alcance limitado. Inspección manual de fechas y competencias, propuesta acotada a hechos y redacción bilingüe propia, aceptación por referencias explícitas y pruebas de esquema. No se descargaron ni redistribuyeron textos, imágenes, mapas, bases ni documentos externos. No hay hash de un documento externo importado. Los enlaces no conceden una licencia de reutilización. Sin sincronización automática. La fecha de consulta no sustituye la fecha editorial, desconocida en las dos fichas nuevas.

## Convenciones y límites

- Puntos con año, mes o día y precisión conservada. El signo negativo indica antes de la era común. Se usa la validación gregoriana proléptica del atlas sin año cero de entrada. No hay conversión juliana ni de otros calendarios. Los rangos abiertos se distinguen de la fecha desconocida, que permanece visible. Las aproximaciones no agregan margen numérico inventado.
- El esquema conserva alternativas con interpretación, motivo, fecha, fuente y estado de revisión. No se ha incorporado una controversia nueva sin cotejo independiente. Los hitos fuera del período generan avisos. El validador rechaza vínculos huérfanos, tiempos incompatibles y ciclos de sucesión. Las relaciones políticas no se convierten en sucesiones jurídicas.
- Una observación territorial lleva entidad, lugar, hito, referencia temporal, interpretación y fuente. Se separan administración, control, ocupación, jurisdicción, soberanía, reclamación, disputa, incorporación y referencia geográfica. Geometría nula obligatoria en el piloto. El contrato futuro exige ID, fuente, autor, edición, fecha representada y de producción, licencia, CRS, escala, método, precisión, límites, transformaciones y revisión. No se dibujan polígonos.
- Guardar en Investigación conserva el contexto versión 1 con hasta dos IDs, búsqueda, período, categoría y destino opcional. No se guardan copias de la base. JSON y CSV exportan la selección aplicada con advertencias y referencias. El CSV utiliza el serializador de comparación. No se incluyen las notas privadas. Las exportaciones de la vista son independientes del dossier avanzado.
- Carga diferida del módulo, estilos, extensión y fichas. Se usa el AbortController del modal. En consulta sin mapa se recuperan las dos dependencias de interfaz ya utilizadas durante la primera visita, cuando el worker aún no controlaba la carga inicial. El shell no crece. La caché de ejecución puede expulsar entradas y las fuentes externas requieren red. Sin garantía para contenidos nunca visitados.

## Reproducción

`npm run test:evolution` comprueba modelo, casos negativos y ambos prefijos con Chrome sin Cesium. `node scripts/measureEvolution.js` mide cinco aperturas en perfiles independientes y muestras sintéticas exclusivas de prueba. El tiempo de creación de DOM no incluye una garantía de repintado. El peso servido se calcula en el servidor de prueba porque Resource Timing puede informar cero bajo el worker. El inventario de reconstrucción añade exactamente un JSON. El árbol de bibliotecas cambia por la lista de activos públicos. Se conservan las diferencias científicas admitidas, sin recalificar las causas históricas.
