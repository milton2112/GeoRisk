# Atlas histórico dinámico · piloto 11B

## Alcance y matriz

El inventario de 11A conserva seis entidades, catorce eventos, seis procesos y cuatro observaciones territoriales sin polígono. El piloto agrega cinco representaciones independientes, con una sola coincidencia de identidad directa en esas seis entidades. Ningún evento recibe coordenadas. Los cuatro registros territoriales originales permanecen sin geometría. Ejecutar `node scripts/data-tools/history-inventory.js --evolution --maps` para listar la cobertura, ausencias, pares, procedencia y límites.

|Sujeto representado|Año|Posición desde cero|Vértices con cierre|Bytes|Vínculo documental|
|---|---:|---:|---:|---:|---|
|Checoslovaquia|1930|78|164|6669|Ficha de Checoslovaquia|
|Checoslovaquia|1960|133|145|6237|Mismo sujeto en otro año|
|República Checa|1994|123|141|6082|Sucesor, identidad separada|
|Eslovaquia|1994|63|101|4521|Sucesor, identidad separada|
|Namibia|1994|43|111|5055|Posterior a UNTAG, sin equivalencia territorial con la misión|

Cortes anuales sin intervalo inferido. No hay modelo diario, continuidad ni cobertura mundial. Solo el par 1930–1960 comparte identidad y características para contraste visual. El extremo oriental difiere en ambos dibujos. Para estudiar el contexto consultar [documentos diplomáticos de 1945](https://history.state.gov/historicaldocuments/frus1945v04/ch6). La silueta por sí sola no prueba una causa. En Namibia el año tampoco resuelve la secuencia de [Walvis Bay](https://treaties.un.org/pages/showDetails.aspx?objid=0800000280209176). Los otros nueve pares son documentales. No se calculan intersecciones, ganancias, pérdidas ni soberanía. Sin asociación acreditada de conflicto o membresía no se proyectan relaciones actuales. El registro de Vinh y la operación bajo Siria siguen provisionales.

## Evaluación de fuentes

Consulta de 2027-01-02 UTC. Sin descargas de conjuntos excluidos para medir tamaño.

|Fuente y cobertura|Método, precisión y decisión|
|---|---|
|[Historical Basemaps, A. Ourednik](https://github.com/aourednik/historical-basemaps/tree/2bc211ee968eef5706857a171e68c199ae47c80f), mundial, 1930/1960/1994|Compilación generalizada continental con antecedentes heterogéneos, sin tolerancia métrica común. 1.453.675 / 1.369.762 / 1.804.469 bytes. Se conserva la [licencia GPL-3.0 del conjunto](data/history/maps/LICENSE.txt) en el agregado separado de datos fuente editables y sus transformaciones. No se cambia la licencia de la aplicación. No se certifican individualmente todos los antecedentes de la compilación.|
|[CShapes 2.0, ETH Zürich](https://icr.ethz.ch/data/cshapes/), 1886–2019, Europa desde 1816|Fronteras estatales vectoriales temporales. Restricción no comercial CC BY-NC-SA, excluida.|
|[OpenHistoricalMap](https://www.openhistoricalmap.org/copyright), mundial, edición continua|Detalle y fechas variables por objeto. Excepciones de atribución y compartir igual sobre CC0. Sin auditoría por objeto, excluida.|
|[World Historical Gazetteer](https://docs.whgazetteer.org/content/technical/apis.html), colecciones diversas|Nombres y ubicaciones, sin garantía de cobertura poligonal homogénea o licencia única. Sólo evaluación.|
|[Berlín](https://www.berlin.de/aufarbeitung/veroeffentlichungen/einzelpublikationen/bab_lzpb_berlin_questions_and_answers_screen.pdf) y [Library of Congress](https://tile.loc.gov/storage-services/master/frd/frdcstdy/ea/eastgermanycount00bura_0/eastgermanycount00bura_0.pdf)|Referencia documental, sin vector temporal validado. La RDA de 1960 en Historical Basemaps carece de hueco para Berlín Occidental. Excluida, sin dibujar el enclave a mano.|

También se descartó Namibia de 1960 por el nombre retrospectivo y coordenadas idénticas a 1994. No se encontraron en la selección cortes validados para UNTAET, UNTAG, el Río de la Plata ni la reunificación alemana. No se completan con fronteras contemporáneas.

## Reproducción

Node 22.21.0, sin dependencias nuevas. Usar la raíz del repositorio. El programa de 9A aporta control de archivos pequeños, comprobaciones y SHA-256. Los originales mayores tienen límite independiente de 5 MiB.

1. `node scripts/data-tools/historical-map.js --acquire` solicita únicamente los tres originales fijados, sin redirección y con SHA-256 previo a escritura exclusiva en `.cache/historical-basemaps`. En una copia con originales presentes usar `--replay` directamente. El índice y cada Feature registran las huellas originales. La licencia local también se comprueba.
2. Inventariar nombres, posición, CRS y cobertura. La lista de aceptación explícita en el script separa selección humana de transformación. La adquisición no aprueba nuevos registros. `--replay` transforma en memoria y compara byte por byte. `--build` escribe sólo los derivados aprobados y el índice. Usarlo en copia de trabajo aislada si se necesita regenerar archivos. Sin argumentos se reconstruyen metadatos e índice a partir de los polígonos versionados, sin red.
3. CRS84, longitud antes de latitud, sin reproyección. Conservar coordenadas y normalizar orientación, eliminar propiedades no seleccionadas y añadir atribución, cambios y enlace original. IDs de sujeto, corte y contexto separados. Revisar cualquier modificación del índice y de su ancla SHA-256 en el módulo. Los originales externos no participan en el arranque ni en el replay general.
4. `npm run test:historical-map` comprueba geometrías, identidad, límites, navegador y caché. `npm run audit:data-replay -- ruta-nueva.json` requiere entradas limpias. Las seis entradas JSON adicionales cambian la huella, sin modificar diferencias conocidas. La presencia de archivos en la rama no constituye despliegue.

## Validación y resolución

Perfil regional Polygon/MultiPolygon de 1.200 vértices como máximo. El validador de segmentos en el plano local rechaza cruces, partes solapadas, anillos degenerados, huecos externos y contactos ambiguos. No repara automáticamente. Rechaza saltos o anchos de 180° o más y latitudes absolutas desde 85°. Casos legítimos críticos como límites coincidentes, cruces del antimeridiano, proyecciones desconocidas y regiones polares requieren otro tratamiento.

`scripts/data-tools/map-experiment.js` elimina vértices alternos candidatos por distancia al segmento vecino. El diagnóstico integra trapecios esféricos sobre las mismas coordenadas para estimar deriva relativa, sin estimar superficies oficiales. Las tolerancias 0 / 0,005 / 0,05 grados dieron 662 / 633 / 453 vértices, 25.763 / 24.640 / 17.682 bytes de geometría, desplazamiento máximo 0 / 0,00419 / 0,04976 grados y deriva absoluta máxima 0 / 0,00548 / 0,37043 %. Incluso con tolerancia cero se eliminan dos vértices colineales. Se conservan los 664 originales en un solo nivel. Simplificar por separado podría abrir discontinuidades. Cinco muestras por variante y perfil de renderizado se conservan en el registro experimental. No hay garantía de topología entre distintas fuentes.

## Interacción, rendimiento y límites

Selector por año, década, siglo o intervalo mediante filtros del explorador. Una fecha de acontecimiento no autoriza atribuirle la silueta de un año completo. Navegación manual con saltos explícitos. Un visor alterna A/B, sin animar transiciones ni superponer dos globos. Etiqueta y advertencias en la leyenda, sin rotulación masiva. Recuperación basada en edición, ID y hash. Sólo CSV y JSON descriptivos, sin notas. Se difieren PNG, PDF y exportación directa de geometrías hasta resolver atribución contextual y alcance de informes. No se crean actividades nuevas ni se altera el progreso educativo.

En Chrome 159 con ahorro de datos y movimiento reducido, cinco muestras por condición, mediana en ms de apertura de tabla / primer dibujo / alternancia. Intel UHD a 1440 px 208 / 182 / 146 y a 390 px 205 / 218 / 182. SwiftShader 487 / 2268 / 835 y 601 / 1140 / 783. Medición de interacción desde automatización hasta confirmación del visor, con variabilidad de entorno. No representa coste GPU aislado ni implica ahorro energético. Diez recorridos mixtos a zoom 200 % terminaron con 154 listeners por muestra y sin solicitudes pendientes, con heap tras GC de 4,87 a 5,83 MB entre extremos temporales. No descarta retención.

El índice pesa 2.371 B. La caché compartida del service worker conserva hasta 80 entradas de ejecución y expulsa por orden de inserción. No hay precarga de la colección ni garantía de permanencia. La señal local de consulta previa no prueba la causa de la ausencia. Cesium y recursos nunca consultados pueden requerir conexión. La tabla sigue disponible sin el motor si se conservan sus recursos. Lector de pantalla y teclado virtual real requieren validación manual. Mantener las incidencias de rendimiento y accesibilidad. Para futuras ampliaciones exigir fuentes y comparabilidad por caso.
