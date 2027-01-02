# Datos de GeoRisk · auditoría de la base 2.1.0

## 11B · Serie independiente

Seguir el [procedimiento cartográfico](HISTORICAL_ATLAS_11B.md). La verificación offline de derivados se ejecuta en `npm run test:historical-map`. El replay de datos generales compara también los seis JSON curados nuevos. No descarga los originales ni regenera sus geometrías. El control geométrico desde originales se realiza por separado.

Antes de 9A, la rama estable 253a5e77 ya reconstruía sin red desde Git. La adquisición de CSV WDI y los extractos editoriales se hacía por separado. Los importadores de Wikipedia y del suplemento diádico no forman parte de build:data. Que un archivo esté bajo raw no prueba que sea una descarga íntegra. Algunos insumos contienen decisiones editoriales y applyVisibleDataCorrections también normaliza copias de seis archivos raw.

| Capa | Dependencias y función | Conservación |
|---|---|---|
| Originales | Descargas WDI en data/raw/*.csv, tablas locales y geometrías | Conservar bytes, condiciones y versión |
| Instantáneas | Git fija data, data/raw y assets. INDEC es una transcripción parcial | No sustituir con datos en vivo |
| Normalización | buildDataset, scripts/lib/country-series y merchandise-trade cruzan códigos, años y campos | Repetir sobre copia |
| Derivados | Fichas, conflictos, series y comercio por país. El saldo requiere ambos flujos | Revisar cambios numéricos y vacíos |
| Curaduría | applyConflictAutofix, applyVisibleDataCorrections y reglas de scripts/lib, atlas y jerarquías con fuentes | Preservar decisiones y comprobar identidad. countries_full todavía difiere del replay |
| Índices | compactStartupIndex y buildDataIndexes alimentan búsqueda, rankings, cronología y mapas | Comparar con las fichas |
| Procedencia | data_manifest, metadata, catálogos de historia, informes de cobertura y data-replay-baseline | Las fuentes de sección no certifican cada valor |
| Distribución | build:prod selecciona activos. app-country-series, app-series-compare, app-trade-ui, atlas, radar, investigación, informes y aprendizaje consumen datos locales | Sin raw ni informes internos en Pages. Validar también identificadores guardados |

El orden real es buildDataset → applyConflictAutofix → applyVisibleDataCorrections → compactStartupIndex → buildDataIndexes. Ejecutar build:data en el árbol de trabajo puede sobrescribir curaduría. audit:data-replay usa git archive y directorio temporal, con Node 22.21.0. El workflow condicionado comprueba PR y la auditoría programada existente tiene otra finalidad. La publicación requiere el gate protegido.

La reconstrucción inicial aislada de v2.1.0 comparó 1.760 JSON, con 22 archivos y 1.458 campos diferentes, cero nuevos. SHA-256 de salida 6921deadfa91cc432f3fe8610ff9fa80c5632a51d285cde13709ac63fa52af66. Se conserva el criterio de 7.6A y 7.6C, incluido el registro de la hora válida de country_weights sin convertirla en cambio semántico. Sus bytes son diagnósticos independientes de las ponderaciones del radar.

## Procedimiento de 9A

Desde la raíz, con Node 22.21.0 y dependencias de npm ci, ejecutar según la tarea.

| Comando | Alcance |
|---|---|
| `node scripts/data-tools/audit.js local` | Sin red. Genera inventory.json, inspection.json y review.md en un directorio nuevo de .cache. Verifica los 20 archivos de raw, importa seis CSV con readWdiIndicator y compara las cuatro series con los fragmentos distribuidos. |
| `node scripts/data-tools/audit.js fetch` | Una llamada manual a la [API v2](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581-api-basic-call-structures), solo ARG y BRA en 2015–2026. Guarda snapshot.json y receipt.json. No acepta URL, ruta de salida ni credenciales. |
| `node scripts/data-tools/audit.js replay wdi-XXXXXX` | Usar el nombre de carpeta que imprimió fetch. Recalcula sin red, verificando ruta, URL, fecha y SHA-256 de la descarga. Conservar el recibo aparte para verificar integridad frente a alteraciones conjuntas. |
| `node scripts/tests/source-inspection.test.js` | Contratos, formato, seguridad, cobertura, revisión y cambios de metadatos con puntos de las series locales. |
| `node scripts/data-tools/divergences.js informe.json` | Exige un informe de replay coincidente con la referencia vigente. Produce differences.json por capa, entidad, campo, tipo, dependencia e hipótesis. Usar el informe de entrada para los valores originales y reconstruidos. |
| `node scripts/auditRadarCoverage.js .cache/radar.json 2020` | Destino nuevo, Chrome local. Matriz por país e indicador con el cálculo real de la aplicación. 2020 solo clasifica antigüedad. |

Se conserva el catálogo de indicadores de app-country-series.js y se amplía con scripts/data-tools/catalog.js. inventory.json relaciona 15 entradas con archivos, procedencia y consumidores. Las entradas agrupadas de historia, política, símbolos y conflictos remiten a curaduría de nivel inferior. Los campos null indican información no establecida. snapshots.json fija SHA-256 de los blobs de Git. Para comparar Windows y Linux se normalizan CRLF a LF en texto salvo los CSV de mercancías que ya tienen integridad binaria propia. El inventario registra también los bytes y huellas del disco. No regenerar las huellas como respuesta automática a una discrepancia.

### Adquisición, calidad y aceptación

1. Seleccionar el conjunto y comprobar titular, definiciones, versión, frecuencia, licencia, atribución y alcance de la redistribución. Las [condiciones del Banco Mundial](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) distinguen derechos de terceros. Las fichas enlazadas por indicador muestran CC BY 4.0. Verificar de nuevo al cambiar la edición.
2. Ejecutar local y después fetch solo si se justifica. Endpoint fijo HTTPS, sin redirecciones ni reintentos, 15 s y 1 MiB máximo. Sin descargas desde el navegador. Fallos de transporte, respuesta, esquema, unidad y alcance generan rechazo. Un error de integridad local detiene el proceso antes de acceder a la red. El código nunca evalúa datos ni genera fórmulas CSV. Las vistas previas son JSON aislado que no publica el build.
3. Revisar el recibo y comparar por indicador, código y año. El código de fuente nulo de una respuesta múltiple queda explícito. La unidad vacía se interpreta solo mediante el código y nombre exactos. Se exige revisión cuando la API no certifica licencia o método. La inspección detecta metadatos incompatibles si se declaran, pero no rastrea cambios en páginas de términos. El estado no informado no significa observado. Revisar también diferencias con el PBI por habitante calculado y la definición de dólares corrientes.
4. Verificar el dominio y los ausentes. No interpolar. La inspección distingue cero, negativo inválido, faltante, rango sujeto a revisión y cambio de estado. Los límites de alerta son heurísticos y no eliminan observaciones. El consumidor WDI exige valores positivos. Los ceros de comercio tienen otra semántica. Revisar cambios de cobertura y huecos incluso sin cambio de año de publicación.
5. La clave local CS-KM representa Kosovo y -99 Somalilandia. No se asimilan automáticamente a XKX ni a Somalia. Conservar PSE, TWN, ESH y FLK con su ámbito explícito. ATA no se considera comparable en este piloto. Los agregados conocidos se excluyen y los códigos sin correspondencia quedan sin unir. Las entidades históricas conservan los identificadores propios del catálogo. No resolver por similitud nominal.
6. Antes de aceptar una edición, comparar las vistas parciales con fichas, rankings, series, informes, preguntas y soluciones guardadas. Para actualizar la distribución se requiere la instantánea CSV completa obtenida del enlace de cada indicador, cotejo de unidades y licencia, revisión del diff de insumos y actualización explícita de los hashes por archivo. Trabajar en una copia separada. No convertir el panel reducido en una instantánea mundial. Ejecutar el importador existente, pruebas, replay y controles de los consumidores. Revisar por PR antes de aceptar. No se crea ningún commit desde las herramientas.
7. Para DATA-01 seguir TECHNICAL.md. Revisar el rechazo estricto, dos inventarios aislados con --inventory, procedencia, huellas retiradas, cambios de contenido y salida. Registrar el cambio de referencia por separado. Ejecutar al menos dos reconstrucciones estrictas en el head definitivo. El workflow de PR usa los CSV locales y conserva la inspección junto al replay. Sin temporizadores adicionales.

### Piloto medido el 25 de diciembre de 2026

Los cuatro CSV anotan versiones de fuente de 24 de febrero de 2026 para población y ambos PBI, y de 11 de noviembre para esperanza de vida. Las fechas originales de descarga no se infieren de ellas. Las series contienen 11.345, 9.813, 9.813 y 11.341 observaciones respectivamente en 175, 174, 174 y 175 perfiles. La inspección registra 0, 4, 4 y 3 huecos interiores. Los cuatro archivos en disco de Windows sumaron 1.034.597 bytes. La representación JSON intermedia sin comprimir mide 4.218.311 bytes, no es una medición de heap. Los 183 fragmentos distribuidos sumaron 874.686 bytes.

[Consulta reproducible](https://api.worldbank.org/v2/country/ARG;BRA/indicator/SP.POP.TOTL;NY.GDP.MKTP.CD;NY.GDP.PCAP.CD;SP.DYN.LE00.IN?source=2&date=2015:2026&format=json&per_page=200) del 25 de diciembre a las 21:41:52 UTC, respuesta actualizada el 16 de diciembre, SHA-256 4722ddbeec8b643bd8dc066ddc560aa2d9ab835edf16b5fcde0890801a3053cb. La URL es mutable. El primer análisis rechazó sourceid nulo. Se preservó el rechazo y se permitió inspeccionar ese caso bajo revisión obligatoria, manteniendo la exclusión de fuentes contradictorias. Los 88 registros incluyen dos valores faltantes de esperanza de vida para 2025. No hay observaciones de 2026. Respecto de 80 valores anteriores hay seis altas, 24 revisiones y cero retiros. Veinte cambios entran en 2015–2023. En 2023 cambia el PBI y el PBI por habitante de ambos países. La respuesta sobre cuál tiene mayor PBI por habitante conserva el orden, pero cambia la explicación numérica. No se adopta el lote. El indicador de PBI per cápita tampoco debe reemplazarse silenciosamente por una división local.

### Reconciliación histórica

Las reglas con fuentes de conflict-curation-visible-modern.js, conflict-curation-korea-modern.js y conflict-curation-1970-1991.js ya fijaban las fechas. Los marcadores genéricos de inicio y cierre en el agregado preservaban años anteriores al ajuste de jerarquía. Se extendió el precedente de 7.6C solo para coincidencias de nombre, guerra, región, fuente presente, año único verificado y texto sintético con año obsoleto.

| Registro | Año obsoleto → curado | Perfiles |
|---|---|---|
| Buenavista y El Manzano | 1838 → 1880 | CHL, PER |
| Cheonpyeong | 1951 → 1950 | KOR, PRK, USA |
| Borne 233 | 1973 → 1961 | FRA, TUN |
| Esmara-Tifariti | 1983 → 1984 | MAR |

Se normalizó una copia aislada de countries_full.json. La segunda pasada no produjo escrituras. Se verificaron los 40 campos en ambas listas de conflictos y se preservaron variantes editoriales, intervalos, regiones distintas y casos sin fuente. El tamaño del agregado permaneció en 13.369.563 bytes. La salida reconstruida ya tenía esos años. No se sustituyeron explicaciones de causas ni datos publicados. En 22 archivos quedan 1.418 campos, incluidos 1.150 del agregado, 68 de detalle, 22 de perfiles, 15 de índices y 163 de métricas con un timestamp. La clasificación por patrones orienta la revisión y no certifica causas individuales.

## Fuentes y límites de ampliación

Se comprobaron importadores de mercancías OMC vía WDI y el cuadro 3.1.6 de [INDEC](https://biblioteca.indec.gob.ar/bases/minde/indec_informa_02_26.pdf#page=39). Los dos CSV tienen 173 perfiles con algún dato en su historia y el corte operativo 2015–2025 conserva 171 completos. Mantener miles de USD en el cuadro original, FOB para exportaciones, CIF para importaciones, perspectiva argentina y banderas de provisionalidad. No sumarlo al agregado OMC. En relaciones se preservan fuentes de adhesión de la UE y salida británica, sin deducir alianzas de la membresía.

| Institución y utilidad | Cobertura y acceso | Reutilización y decisión | Automatización, coste y riesgo |
|---|---|---|---|
| [ONU, UNSD](https://unstats.un.org/unsd/api/) · indicadores sociales | ODS por país, período y desglose | Términos por API, revisar serie y atribución | API, coste medio por desgloses y agregados |
| [FMI](https://www.imf.org/en/about/copyright-and-terms) · inflación | Macroeconomía por país y edición | Comprobar condiciones específicas y permiso comercial | SDMX, coste medio-alto. Distinguir proyecciones, promedio y fin de período |
| [PNUD](https://hdr.undp.org/data-center) · desarrollo humano | Series nacionales y territoriales por edición | Sin permiso general de redistribución confirmado en esta auditoría | Descargas versionables, coste medio por revisiones y metodología compuesta |
| [SIPRI](https://www.sipri.org/databases/milex) · gasto militar | Series anuales de cobertura variable | Verificar derechos antes de redistribuir | Hojas, coste medio. Gasto y dotación miden conceptos diferentes |
| [UCDP](https://ucdp.uu.se/downloads/) · contraste de conflictos | Conjuntos versionados, cobertura según código y umbral | CC BY 4.0 con citas específicas de cada conjunto | Descargas, coste alto de vinculación entre eventos, actores y guerras. No reemplazar conteos del atlas |
| [UN Comtrade](https://comtrade.un.org/en/) · flujos por socio | Declarantes, socios, productos y períodos | Verificar licencia, cuotas y redistribución por resultado. Excluir servicios pagos | API acotada, coste alto por nomenclaturas, reexportaciones y asimetría FOB/CIF |

RISK-01 conserva 32 perfiles completos. Faltan 150 campos de personal activo y 32 de los 33 valores presentes carecen de año de campo. El umbral de 2020 no descarta registros. En economía faltan un valor de inflación y nueve de PBI per cápita. Se excluyen 16 estimaciones de inflación y los conjuntos se superponen. Los 166 componentes económicos utilizables no acreditan comparabilidad temporal. La matriz separa fuentes de sección de evidencia por indicador.

[WDI/IISS](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/MS.MIL.TOTL.P1) incluye ciertas fuerzas paramilitares y termina en 2020. La cifra global de [Defensa belga](https://www.mil.be/en/about-belgian-defence/) incluye personal no militar. El [informe irlandés](https://assets.gov.ie/static/documents/8b6cc2ec/Ministerial_Brief_redacted_for_publication_Redacted.pdf#page=68) distingue dotación y plantilla autorizada. No se acreditó en esta revisión una licencia aplicable al extracto y una fecha de corte inequívoca para automatizarlo. Se conserva la observación de NZL y se posponen incorporaciones. Ningún cambio de fórmula o ponderación.

## Ciclo 9C

Consultar [metodología 9C](SCIENCE_9C.md) antes de ejecutar los diagnósticos históricos, de díadas y temporales. Conservar las dos reconstrucciones y comparar por campo. La referencia se ajustó sólo por diez reconciliaciones y trece métricas de bytes verificadas. La revisión educativa usa una simulación en memoria.

## Consolidación 2.2.0

El alcance efectivo es de 1.761 JSON tras incorporar el detalle de Pearl Harbor. Mantener la referencia de 9C de 22 archivos, 1.408 campos y 612 causas. Comparar dos reconstrucciones, con el lockfile de la nueva versión.

## Inventario relacional 10A

`node scripts/data-tools/relations.js --full` emite menciones originales, entidades y aristas proyectadas. Sin argumentos adicionales entrega la matriz. Lee datos locales y el comparador del repositorio. No escribe las fichas. Contrastar las proyecciones de la UE y los totales de INDEC con `npm run test:relations`. Las altas institucionales curadas requieren revisar fuente, precisión y corte en app-relations.js. Data Replay conserva los 1.761 JSON y sus diferencias. El cambio en scripts/lib/public-assets.js requiere comprobar por separado la procedencia de la biblioteca.

## Registro analítico 10B

La inspección de scripts/data-tools/analytics.js abre las instantáneas locales de series y comercio usando los mismos validadores del navegador. Cuenta observaciones por año y economía informante. No escribe datos ni modifica ediciones. El saldo y el intercambio de mercancías se calculan solo para pares completos del mismo año. Las entradas de Data Replay conservan los datos de 10A. La lista de recursos públicos cambia la procedencia de bibliotecas y requiere comparación aislada antes de actualizar ese campo.

## Derivados regionales

El motor de agrupaciones opera en memoria. Los pilotos leen las series y el comercio de las fichas locales sin modificar el pipeline. La composición institucional se obtiene de registros 10A. Los agregados no se escriben en los JSON distribuidos. Al incorporar activos se controló por separado la procedencia de scripts/lib/public-assets.js frente a la reconstrucción de 10B.

## Procedencia de 10.5

El intercambio de recorridos modifica el objeto Git scripts/lib por critical-browser-plan.js, aunque no interviene en el cálculo científico. La preparación de versión también modifica el lockfile en sus dos campos de versión. Verificar ambos mediante inventarios aislados y comparación estructural antes de sincronizar la procedencia. Mantener fijos datos originales y curados, activos, etapas, comparador, ejecutor, huellas de diferencias y salida de 10C. No se adoptan propuestas de WDI o UCDP.

## 11A · Evolución de Estados y territorios

El inventario de 1.762 JSON añade solo data/history/evolution.json. Cambio de árbol de scripts/lib limitado a la lista pública del módulo y su CSS. No se editaron las huellas de discrepancias conocidas. La inspección local acotada y la matriz se reproducen con node scripts/data-tools/history-inventory.js --evolution. Ver [metodología](HISTORICAL_INFRASTRUCTURE_11A.md).

### Clasificación de la salida de 11A

El primer Replay remoto (53224306923) reconstruyó 1.762 JSON sin divergencias nuevas, pero falló el clasificador por conservar la huella de salida anterior. Con 1411ec50, dos reconstrucciones locales aisladas y la remota produjeron 08481b66e198f5a1daa79ab909e0f896e24fe2a71ac4b4a9f75649c09723b7b2. Antes de aceptar el cambio se compararon las huellas de diferencias con el informe integrado de v2.3.0. Siguen 22 archivos con 1.408 campos, 612 de causas, más un archivo con diferencia solo de formato. No se ajustaron reglas ni se incorporaron excepciones.
