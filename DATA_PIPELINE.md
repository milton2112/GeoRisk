# Datos de GeoRisk · auditoría de la base 2.1.0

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
