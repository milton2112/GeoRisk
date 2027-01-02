# GeoRisk Changelog

Este proyecto usa versionado semantico:

- `MAJOR`: cambios grandes o incompatibles.
- `MINOR`: nuevas funciones importantes sin romper compatibilidad.
- `PATCH`: fixes, pulido y ajustes menores.

## Sin publicar

### 11B · Cartografía histórica

El explorador permite comparar años, alternar contornos y recuperar la selección desde Investigación. Cinco cortes regionales de Historical Basemaps (GPL-3.0) se consultan por separado. Índice de 2.371 B y una geometría de 4.521 a 6.669 B por selección, sin ampliar el precaché. Se comprobaron la comparación sin mapa y la recuperación offline tras consulta en ambos prefijos. No hay continuidad entre cortes, mediciones oficiales ni garantía de permanencia offline. El primer dibujo sigue siendo lento con renderizado por software.

- Atlas permite comparar hitos y guardar consultas históricas. Se verificaron seis fichas y catorce hechos en pruebas de modelo. El explorador carga módulo, estilos y datos al abrirlo. Conserva las dependencias necesarias para la reapertura sin conexión en la caché limitada. No hay cartografía histórica ni garantía tras expulsión. El service worker mantiene sus 6.282 bytes.

## v2.3.0 - 2027-01-01

- El service worker reutiliza rutas normalizadas y la caché abierta para escribir y limitar entradas. Baja de 6.910 a 6.282 B con el mismo shell. Las pruebas de navegador verifican la actualización y los fallos HTTP en ambas rutas. El estudio avisa cuando faltan recursos y permite recuperar la selección con conexión. Las pruebas reproducen la pérdida de una serie y cotejan la huella al recuperarla.
- Se intercambian las pruebas de Pages y primera activación entre los dos grupos de CI para repartir la carga. Se mantienen los 27 recorridos y los presupuestos. El resultado depende también del tiempo de preparación de cada runner.

- Estudios regionales. Comparación de agrupaciones, cohortes y dossiers con fuentes y exclusiones. Las pruebas cubren solapamientos, cocientes con la misma población, impresión y recuperación offline tras consulta. Los tres recursos propios suman 29.857 B diferidos. Los estudios amplios pueden solicitar dos archivos por perfil y el corte de miembros permanece fijo.

- Análisis multidimensional en Comparación y Herramientas. Ocho indicadores anuales, cobertura, percentiles de la selección y sensibilidad del radar con guardado y exportación. Las pruebas verifican fórmulas, exclusiones y uso offline tras consulta. Los tres archivos propios suman 19.023 B diferidos. Las series siguen sujetas a fechas y cobertura desiguales.

- Red de vínculos ES/EN con fuentes, comparación de hasta cinco países, consultas guardadas y exportación local. Las pruebas cubren teclado y recuperación offline en ambos prefijos. La lista paginada se carga a pedido con 26.310 B propios. La cobertura es parcial y los flujos comerciales proceden de un solo informante.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2027-01-01-release-1`.

## v2.2.0 - 2026-12-26

- Los índices y detalles de conflictos consultados pueden recuperarse sin conexión mientras permanezcan en las 80 entradas compartidas. La caché distingue versiones y conserva la copia válida ante recargas fallidas. No se añaden solicitudes al inicio. El service worker crece 134 bytes.
- La búsqueda reutiliza la consulta normalizada y sus palabras al puntuar sugerencias. En Chrome 159 con 641 entradas, cinco pares de nueve consultas dieron medianas de 18,0 a 12,2 ms en escritorio y de 17,7 a 12,9 ms a 390 px, incluyendo actualización del DOM y lectura de layout. Un extremo móvil llegó a 19 ms. El módulo diferido crece 16 bytes. No cambia la instalación, la calidad del mapa ni la cobertura de datos.
- Diagnósticos voluntarios de renderizado, retención y escalabilidad fuera del sitio. Las mediciones no certifican dispositivos físicos ni consumo energético.

- Las fichas militares agrupan conflictos por nombre normalizado con dos índices temporales por render. La comparación diferencial sobre 183 perfiles conservó la salida completa. En cinco pares para Estados Unidos la mediana de agrupamiento bajó de 207 a 71,5 ms. Persisten tareas largas. El script inicial crece 85 bytes y los índices usan memoria transitoria proporcional a la lista.

- 9C corrige el contexto de dos episodios en Afganistán, fecha Pearl Harbor y asocia los errores de filtros numéricos con su campo. Las reconstrucciones muestran diez diferencias menos y los fragmentos nacionales de conflictos crecen 142 bytes. Se conserva la carga diferida. Las revisiones estadísticas siguen fuera de la aplicación y falta comprobar los anuncios con lector real.

- 9A permite inspeccionar series del Banco Mundial sin publicar cambios. El piloto detectó seis altas y 24 revisiones en Argentina y Brasil, pendientes de revisión. Dos reconstrucciones redujeron las discrepancias internas de 1.458 a 1.418 campos sin modificar la salida reconstruida. El radar conserva 32 de 183 perfiles completos. La consulta opcional consume una solicitud acotada y guarda evidencia local. No se añadieron dependencias, solicitudes al arranque ni recursos de precaché.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-12-26-release-1`.

## v2.1.0 - 2026-12-23

- 8C permite crear y reutilizar guías, cuadernos, dossiers e itinerarios desde la biblioteca docente. Incorpora dos ejercicios históricos. Las pruebas de Chrome verificaron recuperación offline, separación de soluciones, importación y catorce PDF A4/Carta. El centro carga al abrirlo 33.848 bytes propios y hasta 96.895 de módulos compartidos, sin ampliar el worker. El acceso offline depende de recursos consultados. Las notas privadas quedan fuera del JSON.

- 8B permite preparar y compartir clases bilingües, evaluar, presentar y separar preguntas, soluciones y fuentes al imprimir. Suma tres actividades para cubrir niveles vacantes. La apertura docente carga 32.808 bytes propios en la versión consolidada y reutiliza el almacenamiento de investigación y la hoja de impresión. La descarga JSON funciona sin bibliotecas gráficas ni cambios en el worker. Chrome comprobó la recuperación offline y ocho documentos A4/Carta. Las clases se guardan en el navegador, sin protección frente a otros usuarios del dispositivo.

- 8A incorpora **Herramientas → Aprender**, con práctica bilingüe, evaluación y repaso en cuatro áreas. El centro carga bajo demanda tres módulos y una hoja de estilos, consulta siete recursos locales y reutiliza el visor opcional. La prueba de Chrome verificó la recuperación offline del contenido consultado, el retorno a una sesión y la selección en el mapa. La cobertura depende de las fuentes disponibles. Se conservan 20 sesiones completas y una activa. Siguen pendientes las comprobaciones con lector de pantalla y teclado virtual reales.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-12-23-release-1`.

## v2.0.1 - 2026-12-13

- Los avisos sintéticos de cierre de Joybar, Khaz Oruzgan y Junon–Fox usan el año del registro curado. La regla conserva el texto de curaduría pendiente y deja intactos los tratados documentados. Dos reconstrucciones de 1.760 JSON coinciden en su huella de salida y reducen de 1.470 a 1.458 diferencias en 22 archivos, con cero divergencias nuevas. La auditoría de reproducibilidad fija las entradas y la herramienta que las procesa. El comparador, su informe y el control de CI quedan fuera del sitio y del precaché. [Australian War Memorial](https://www.awm.gov.au/articles/blog/mark-donaldson) · [Royal Museums Greenwich](https://www.rmg.co.uk/collections/objects/rmgc-object-155981).
- El formulario de ponderaciones del observatorio marca el campo inválido y lo enfoca al intentar calcular, normalizar o guardar. Al corregir el valor se retira la marca. El mensaje del cálculo permanece en la región de estado existente. El cambio se carga junto con el observatorio y conserva el tamaño del núcleo de arranque.
- El service worker reutiliza el shell instalado si su origen responde HTTP 502, 503 o 504. Se conservan las respuestas 404, los errores de los fragmentos sin caché y la actualización explícita del worker. Al preparar la consulta sin mapa en `/` y `/GeoRisk/`, el worker precarga el módulo inicial de apariencia. Los textos y controles diferidos se conservan en el caché de recursos consultados si ya se usaron y el navegador puede guardarlos. Se reutiliza la respuesta HTTP cuando está disponible. Con ahorro de datos, esa preparación evita pedir los módulos a la red. El precaché suma 1.225 bytes de cuerpos por apariencia, el núcleo suma 1.098 bytes de lógica y el worker suma 257 bytes. Los dos módulos diferidos suman 30.069 bytes de cuerpos si todavía faltan en el runtime. Se conservan los límites de caché y la carga bajo demanda de fichas, series, comercio y cartografía.
- El HTML inicial usa sangría compacta y caracteres UTF-8. Recupera 2.283 bytes del presupuesto estático y conserva los controles, sus nombres accesibles y las referencias a los mismos recursos. En la comprobación focalizada ambas variantes pidieron los mismos 24 recursos y el mismo árbol de elementos. La primera apertura se midió en el modo de consulta sin mapa.
- La reconstrucción de datos conserva la cronología de Joybar y utiliza 1778 en la entrada de inicio del combate Junon–Fox, según su identificación histórica. Se corrigieron ocho representaciones del agregado en dos acontecimientos. El control reproducible registra 22 archivos con 1.470 diferencias, separa el timestamp de pesos y señala cualquier divergencia nueva frente a la referencia. [Royal Museums Greenwich](https://www.rmg.co.uk/collections/objects/rmgc-object-155981).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-12-13-release-1`.

## v2.0.0 - 2026-12-11

- 7C reorganiza la biblioteca local y el constructor de informes. Identifica el proyecto activo, permite ordenar los accesos fijados y separa configuración, vista previa y exportación. La impresión nativa agrega una cabecera editorial y conserva texto seleccionable. Cada vista previa pide una decisión nueva para incluir notas privadas.
- La apariencia clara, oscura o del sistema se elige en Herramientas y cambia por CSS sin recrear el visor. Los enlaces públicos recuperan capas, países, comparaciones, series y filtros del Atlas bajo un esquema acotado. Las preferencias de apariencia y la biblioteca conservan sus almacenamientos independientes. Las herramientas usan las hojas y módulos existentes.
- La cronología interna de Khaz Oruzgan alinea su año de inicio con el registro de 2008 en cuatro representaciones del mismo acontecimiento. El control aislado reduce cuatro diferencias frente al replay comparable. [Australian War Memorial](https://www.awm.gov.au/visit/exhibitions/against-all-odds/troy-simmonds).
- 7B agrupa la cámara y la información de capas del mapa. Las capas de PBI distinguen un dato faltante del cero. Si el renderizado falla después del arranque, podés seguir consultando datos en la misma sesión.
- Las fichas ponen la identificación, las acciones y el índice antes de los detalles. Series y comercio comparten gráficos con ejes, unidades, trazos identificables y tablas. El Atlas indica la precisión cronológica y el observatorio separa el índice de referencia de los componentes calculables. Los informes muestran los años calendario sin separador de miles en español e inglés.
- El rediseño consolida la navegación, las fichas y las herramientas de investigación en GeoRisk 2.0.0. Reutiliza la hoja diferida y los módulos existentes. Los proyectos, notas, preferencias y configuraciones conservan sus formatos. La disponibilidad offline depende de la caché consultada y MAP-01 mantiene pendiente la investigación bajo SwiftShader.

- El bloque 7A incorpora una navegación compartida con accesos directos a Atlas e Investigación y un menú para las herramientas de consulta. Se mantienen los paneles existentes y el área del mapa. La opción **Iniciar sin mapa** permite usar el buscador, las fichas, los rankings, el comparador y la biblioteca local sin importar Cesium. El fallo de arranque ofrece el mismo acceso de consulta y conserva el reintento. Los recursos de datos siguen sujetos a la conexión o a su disponibilidad en caché.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-12-11-release-1`.

## v1.9.0 - 2026-12-08

- 6C.2 incorpora informes de investigación con vista previa, impresión PDF del navegador, CSV y configuraciones intercambiables en JSON. Reutiliza los cálculos existentes de series, comercio y radar y abre cada recurso al generar la vista previa. Las notas requieren una selección explícita por generación. El espacio local agrega filtros guardados del Atlas, accesos configurables y lectura de proyectos del esquema anterior. Cada vista previa admite hasta cinco países, doce contextos y 25 años consecutivos. Para recalcular sin conexión se necesitan los recursos previamente consultados.

- El ciclo 6C.1 incorpora un espacio de investigación local. Permite organizar referencias, vincular notas y recuperar comparaciones o escenarios del radar. El intercambio JSON valida el esquema y permite revisar el archivo antes de crear o reemplazar una investigación. Las notas quedan fuera del archivo salvo selección expresa. Los módulos se solicitan al abrir el espacio de trabajo, reutilizan el caché existente y tienen límites de almacenamiento y cantidad. La reapertura sin conexión depende de los recursos consultados previamente.

- El ciclo 6B incorpora comercio de mercancías en Economía y en el comparador histórico de hasta cinco países. El importador conserva 3.796 observaciones WDI de 2015–2025. Los fragmentos, gráficos estáticos y tablas se cargan al consultar. El saldo requiere ambos flujos y admite valores absolutos y brechas. La vista bilateral Argentina–Brasil incorpora dos años desde la perspectiva argentina de INDEC. El núcleo local pasa de 908.557 a 911.964 bytes. Se reutiliza el gráfico del comparador y se mantiene el motor cartográfico existente.
- Se curan 27 membresías vigentes de la Unión Europea por código de país y se distingue la pertenencia histórica del Reino Unido. La reconstrucción protege la campaña sudamericana de la batalla del Alto de la Alianza frente a la asignación homónima de la Segunda Guerra Mundial.

- El ciclo 6A incorpora la comparación de hasta cinco series históricas con un gráfico de líneas y tabla, valores absolutos, variación interanual, crecimiento acumulado, índice base 100 y brechas con el primer país. Cada vista pide únicamente los fragmentos elegidos. Se cancelan las solicitudes pendientes al cerrar el panel. La descarga CSV incluye unidades y fuentes y reutiliza la exportación liviana existente.
- Se incorpora esperanza de vida al nacer de World Development Indicators en 175 perfiles. Los valores se agregan a fragmentos bajo demanda. Se conservan los años faltantes y la procedencia original. El shell incorpora el acceso al comparador y el estilo de tabla, sin cargar el módulo, las series ni un motor gráfico al inicio.
- El generador reproduce seis rótulos de conflictos ya presentes en la base curada. Una herramienta interna identifica diferencias del replay por país, identidad y campo. El replay queda aislado para revisar las 24 diferencias por archivo restantes sin sustituir la base curada.
- Al cierre del ciclo 6, DATA-01 conserva 22 archivos divergentes y 1.482 diferencias. La regla experimental de Joybar se probó sobre copias y queda pendiente de incorporación al generador. Siguen abiertos el rendimiento de SwiftShader y la atribución de tareas largas, el modo liviano integral, la cartografía histórica, los enlaces públicos de contexto y el ajuste de años en las tablas inglesas. El radar completo cubre 32 de 183 perfiles y la evidencia bilateral directa sigue siendo parcial.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-12-08-release-1`.

## v1.8.0 - 2026-12-03

- Se actualiza DOMPurify a 3.5.1 y se regenera el motor local de Cesium por el aviso CVE-2026-144292. El motor aumenta 2.214 bytes y conserva sus 24 exportaciones y el conjunto de workers. [Aviso de seguridad](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j).
- GeoRisk 1.8.0 reúne los bloques 5A, 5B y 5C. El editor numérico, las fichas de entidades históricas, el comparador bilateral y el radar reutilizan índices y módulos diferidos. La corrección de series conserva el trabajo de una consulta al refrescar la ficha, sin iniciar una descarga adicional desde el refresco. Se mantiene el motor cartográfico y sus criterios de calidad adaptativa.
- Los refrescos de una ficha abierta conservan la serie histórica en curso o ya cargada. Se mantienen el indicador, el período, la tabla abierta y su foco dentro de la misma ficha e idioma.
- El comparador y el explorador abren una vista bilateral con brechas económicas y demográficas, organizaciones compartidas y exclusivas según las fichas, y evidencia directa por categoría. La primera curaduría directa cubre Argentina–Brasil. Las fichas se solicitan al consultar una pareja y se reutilizan al volver.
- El radar permite ensayar ponderaciones, normalizarlas y restablecerlas. Conserva el total de referencia y exige los cinco componentes para ambos resultados. Nueva Zelanda incorpora un recuento oficial de personal regular con fecha y procedencia. La cobertura del radar completo pasa de 31 a 32 de 183 perfiles.
- El Atlas incorpora cuatro fichas de entidades históricas, búsqueda bilingüe por nombre y alias, dos recorridos nuevos y la firma del Tratado de París en el recorrido estadounidense. Los registros curados muestran la precisión sustentada por sus fuentes, desde el año hasta la fecha completa, y permiten distinguir procesos y fechas inciertas. El catálogo se pide al abrir el Atlas y cada ficha al consultarla. El caché de runtime reutiliza los recursos visitados.
- El desglose del radar identifica cada componente calculable y muestra los datos requeridos, su año documentado, calidad declarada y procedencia por sección. El total de referencia conserva su fórmula y sus cinco requisitos. La interfaz usa la ficha disponible y su información de calidad sin consultas adicionales.
- Los resultados de búsquedas semánticas permiten agregar, editar, quitar y restablecer condiciones numéricas sin perder las facetas interpretadas. El editor se carga con el buscador diferido, distingue cero de dato ausente y vuelve a filtrar solo cuando se aplica un cambio.
- El Atlas permite avanzar y retroceder por años, décadas o siglos y recorrer los detalles de resultados consecutivos. Distingue intervalos de registros con un solo año. El primer recorrido reúne tres registros sobre la independencia de Estados Unidos, con contexto y enlaces de referencia. Carga el índice existente bajo demanda y mantiene la paginación. La casilla de comparación conserva su ancho nativo para evitar desborde en móvil.
- El generador conserva el alias curado de Goląb con su país y su vínculo con El Diluvio. El replay aún difiere de la base curada en 29 archivos. El radar completo cubre 32 de 183 perfiles y su componente económico, 166. La evidencia bilateral directa es inicial y la cartografía histórica sigue pendiente.
- Las mediciones del ciclo 5C registraron FPS bajos y tareas largas en Chromium Linux con SwiftShader. La demora intermitente de inicialización observada en Windows se localizó en el arranque síncrono del visor Cesium. Su atribución interna sigue abierta. La nueva estampa de caché activa el ciclo habitual de actualización del service worker. La actualización de documentación suma texto al build; el rendimiento se verifica nuevamente sobre las entradas congeladas de 1.8.0.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-12-03-release-1`.

## v1.7.0 - 2026-11-30

- GeoRisk 1.7.0 consolida los ciclos 1 a 4. El buscador y los rankings procesan consultas combinadas sobre índices locales. El Atlas compara períodos del catálogo y enlaza sus fuentes. Las fichas consultan series WDI y relaciones bajo demanda. El comparador exporta población y PBI per cápita en CSV. El Observatorio muestra dimensiones descriptivas y explica la cobertura del radar.
- La sección Relaciones de la ficha incorpora categorías, selección de país, navegación con resaltado en el mapa, coincidencias de organizaciones entre dos fichas y acceso a la procedencia. Distingue registros de bloques, socios, rivalidades, disputas y vínculos militares pendientes de verificación. Los nombres se contrastan solo entre registros de organizaciones. La consulta de coincidencias carga una ficha a pedido y reutiliza la caché existente. No hay solicitudes nuevas al inicio, grafo animado ni nuevas dependencias.
- El Observatorio geopolítico presenta cinco dimensiones descriptivas y muestra la fórmula, ponderaciones, insumos y cobertura del radar. El radar usa el conteo de registros históricos del catálogo y ya no puntúa el sistema político. Los insumos ausentes o estimados declarados se señalan, y las capas del radar distinguen cobertura insuficiente del valor cero. Se retiran los escenarios ordenados por puntaje para no mezclar fichas abreviadas y completas. Los indicadores de este bloque tienen límites de cobertura y períodos de referencia heterogéneos.
- El Atlas histórico compara dos años, décadas, siglos o rangos con los mismos filtros. Muestra registros exclusivos y compartidos con conteos por período, detalle y navegación al mapa contemporáneo. Reutiliza el índice diferido y la paginación. El costo se acota al filtrado local al aplicar la consulta, sin descargas adicionales ni geometrías históricas nuevas.
- Cesium carga desde el mismo sitio los workers necesarios para las geometrías y el mapa elipsoidal. Se distribuyen 45 archivos de la versión fijada (1.213.027 bytes), verificados por SHA-256, con sus avisos de licencia. Arrancó con los workers del CDN bloqueados en escritorio y móvil emulado con Save-Data, bajo `/GeoRisk/` y con CSP. El service worker guarda archivos consultados en su caché de runtime acotada. No se incorporan al precaché, y la imaginería y otros activos externos conservan sus dependencias. En el control local con caché deshabilitada, el servidor de prueba entregó los workers sin compresión y hubo más bytes de cuerpo que desde el CDN comprimido. El costo debe volver a medirse en un despliegue equivalente. La causa del timeout histórico de Linux sigue pendiente de validación equivalente.
- Economía incorpora series anuales bajo demanda de población total, PBI nominal y PBI per cápita. Se regeneran desde los CSV World Development Indicators ya presentes. Hay 175 perfiles con población y 174 con cada serie de PBI. El gráfico y la tabla muestran años sin información y explican límites de la fuente. El informe de cobertura de 183 perfiles queda fuera del sitio. El cliente agrega un módulo diferido y un fragmento por perfil abierto, sin nuevas dependencias ni solicitudes de arranque para las series.
- El comparador descarga CSV UTF-8 con población y PBI per cápita, unidades, brechas, referencia, calidad y fuentes de sección. Las fechas de observación sin evidencia quedan vacías. Se neutralizan fórmulas en campos de texto. No se descargan las bibliotecas de captura para este formato.

- El Atlas histórico global filtra por año, década, siglo, continente, país y tipo, con 20 acontecimientos por página. Abre el detalle de catálogo, las fichas relacionadas y las fuentes disponibles en el modal de conflictos. El resaltado usa referencias geográficas actuales. Se carga únicamente al abrirlo y puede reutilizar el índice y el módulo guardados en el caché de runtime. El índice conserva los títulos y categorías existentes de 130 acontecimientos antes genéricos. Pasa de 424.859 a 427.930 bytes locales, con las mismas 3.293 filas. El módulo es diferido y no hay nuevas solicitudes de arranque.
- El buscador acepta condiciones numéricas combinadas en español e inglés para población, PBI, PBI per cápita y año de formación. Interpreta millones, miles de millones, rangos y comparaciones estrictas o exactas. Muestra lo que interpretó y una salida vacía editable. Los valores desconocidos se excluyen y la sigla UE se exige como palabra completa.
- La ficha Militar deduplica conflictos en una pasada con un conjunto temporal de claves. En la comparación local con Chrome, la mediana de agrupamiento bajó de 1.170 a 253 ms en EE. UU. y de 188 a 82 ms en Reino Unido. Francia pasó de 10 a 13 ms. Se conservaron los nodos observados y los bytes de los perfiles. El diagnóstico no mide ahorro energético, FPS, memoria retenida ni rendimiento de producción.
- El comparador muestra brechas absolutas y porcentuales de población y PBI per cápita frente a la referencia seleccionada. Calcula los promedios con los países que aportan datos y evita mostrar −100 % al faltar el valor del país. Se informa que los períodos de observación pueden diferir.

- Búsqueda: las consultas por PBI per cápita y por guerras activas seleccionan su indicador específico. Los umbrales de población reconocidos se aplican como filtros, incluido el de 20 millones en el selector. Si una combinación no devuelve países, se conservan las facetas interpretadas sin ampliar la consulta. Los encabezados muestran la consulta como texto. Una búsqueda explícita puede recuperar el índice de conflictos después de un fallo, compartiendo intentos simultáneos y reutilizando el resultado correcto.
- Ranking por consulta: calcula cada puntaje una vez y obtiene la membresía de la organización una sola vez. En un control con los 183 perfiles de arranque y una membresía común simulada, se conservaron los mismos 15 resultados en el mismo orden. Las evaluaciones bajaron de 2.449 a 183 y las búsquedas de membresía de 183 a 1. El costo adicional durante la consulta es un conjunto de miembros cuando se pide ese filtro y un par país/puntaje por candidato. No hay tareas de fondo, datos, cachés persistentes ni dependencias nuevos. El HTML crítico crece 58 bytes, el orquestador baja 30 y el índice de países conserva su tamaño. Son bytes locales y conteos de operaciones, sin medición de memoria, tiempos de usuario, energía o CO₂.
- Validación de datos: la suite de arranque reconcilia el código y el total de conflictos de cada uno de los 183 perfiles con el índice, el agregado interno y la lista pública completa. La prueba revisa archivos locales y no agrega solicitudes o bytes al cliente. Los informes internos renovados separan peso de la ficha inicial y de Militar, y mantienen visibles los casos históricos pendientes.

- Importación: las esperas de reintento por HTTP 429 responden a la cancelación externa y eliminan su timer/listener antes de terminar. Un `Retry-After` numérico superior a 15 segundos produce un error en lugar de dejar el proceso esperando indefinidamente o reintentar antes de lo solicitado; el lote registra esa ficha como fallida. Se mantienen hasta cuatro intentos y las esperas cortas existentes. La regresión reprodujo el timer que sobrevivía a la cancelación y ahora verifica su eliminación, ausencia de otra solicitud y rechazo de una espera de 24 horas; pasa `test:conflict-autofix`. Costo: un listener temporal cuando hay señal, sin dependencias ni recursos nuevos en el cliente. Esta nota pública crece; no se atribuye ahorro energético ni se modifica el tratamiento previo de cabeceras no numéricas.

- Importación: el timeout de Wikipedia permanece activo hasta terminar de leer el JSON. Antes se cancelaba al recibir las cabeceras, de modo que un cuerpo detenido podía dejar la operación sin límite de tiempo. Las respuestas HTTP de error liberan su stream antes del rechazo o reintento. La regresión sin red reproduce el fallo y comprueba timeout del cuerpo, cancelación externa, limpieza en éxito/JSON inválido y reintento 429. Se reutilizan el timer y AbortController existentes, sin dependencias, solicitudes adicionales ni cambios al cliente; el costo extra se limita a las pruebas finitas y esta nota pública. No cambia el límite por intento ni la política de espera entre reintentos; no se afirma ahorro energético.

- Seguridad: las copias de claves y credenciales con sufijos de editor o respaldo (`~`, `.bak`, `.old`, `.backup`, `.orig`, `.save`, `.swp`, `.swo`, incluso combinados) conservan el bloqueo del nombre original. Antes, `private.key~` no se clasificaba como sensible. La regresión reproduce ese fallo y verifica ocho archivos ficticios: rechazo del árbol publicable y HTTP 403 sin entregar contenido. La misma política protege el escaneo del repositorio. Costo: una normalización por componente de ruta en las herramientas existentes y estas comprobaciones finitas; sin dependencias, solicitudes, timers ni código de cliente nuevos. Crece esta nota pública; no se mide ahorro energético ni se afirma cubrir cualquier nombre arbitrario de respaldo.

- El servidor local y la validación del sitio público bloquean archivos de credenciales de Windows llamados `_netrc` y sus copias de respaldo. La política también reconoce copias de `.netrc`, `.npmrc`, `.pypirc` y `.envrc`. La prueba de seguridad verifica el rechazo de un archivo de muestra en el árbol publicable y la respuesta HTTP 403 del servidor. El cambio añade una comparación de nombre por componente de ruta en estas herramientas.
- La importación de Little Mountain y los títulos ya curados de Cedar Mountain y Mani-Mani se resuelven localmente. Antes, la suite dependía de búsquedas de Wikipedia que podían fallar por DNS. El diccionario solo acepta claves propias. Pasaron la suite de corrección automática con red restringida y las pruebas de seguridad. Ambos cambios afectan herramientas del proyecto, sin añadir dependencias ni bytes al cliente web.

- La ficha «Combate frente a la costa de Florida» ya se encuentra por su nombre anterior y por la fecha del combate entre el *Alliance* y el *Sybil*, el 10 de marzo de 1783. Aparece en las cronologías de Estados Unidos y Reino Unido bajo la Guerra de Independencia de Estados Unidos. El marcador estatal y la investigación de Molly Thomas discrepan sobre la ubicación exacta. La ficha conserva esa incertidumbre y atribuye los dos balances británicos a sus respectivos informes. [Florida Department of State](https://apps.flheritage.com/markers/markerDetail.cfm?city=&county=&id=664&keyword=), [Florida Historical Society](https://myfloridahistory.org/frontiers/article/185) y [Bob Ruppert](https://allthingsliberty.com/2018/11/the-sea-battle-that-paid-off-for-the-continental-army/).
- La auditoría de 1.999 conflictos pasa de 3 a 2 jerarquías provisionales y de 71 a 70 registros sin fecha, con cero alertas estructurales. Pasaron `test:conflict-audit` y `test:conflict-autofix`. Frente a `bdd8504`, el detalle que se descarga al abrir la ficha ocupa 4.305 bytes sin comprimir. Los archivos de conflictos de EE. UU. y Reino Unido crecen 39 y 287 bytes, los alias 431, el índice de detalles 214, el de conflictos 254 y la cronología 328. Los dos agregados internos de países y detalles crecen 14.002 y 4.298 bytes respectivamente. La carga inicial conserva su número de solicitudes y el tamaño del índice de países. CPU, GPU y memoria no se midieron.

- Datos de conflicto: la importación «Batalla de Z'Moul Niran» queda como **Combates del sector de Zag (13 de octubre de 1984)**, bajo la Guerra del Sahara Occidental y la ofensiva Grand Maghreb; se agrega al perfil territorial del Sahara Occidental sin resolver soberanía. [Olivier Verniot, Annuaire de l'Afrique du Nord](https://cinumedpub.mmsh.fr/aan/Pdf/AAN-1984-23_56.pdf) fecha la ofensiva en Zag y advierte que los resultados y bajas no permiten un vencedor claro; [Le Monde/AFP](https://www.lemonde.fr/archives/article/1984/10/17/violents-combats-dans-le-secteur-de-zag_3006196_1819218.html) y [El País/EFE](https://elpais.com/diario/1984/10/15/internacional/466642818_850215.html) registran las versiones enfrentadas y la línea entre Khachbyine y Z'Moul Niran. La ficha mantiene el 13 de octubre, conserva los nombres originales como aliases y no adjudica un saldo independiente ni cambio territorial duradero. Las jerarquías provisionales pasan de 4 a 3, los conflictos sin fecha de 72 a 71 y las alertas estructurales siguen en cero. Frente al HEAD previo `fdf83d3`, en bytes sin comprimir: perfil de Sahara Occidental +316, perfil compacto de Marruecos +72, shard marroquí +84, aliases diferidos +270, detalle bajo demanda +4.529, índice de detalles +197, índice de conflictos +259, timeline +310 y búsqueda +53; índice inicial de países y ponderaciones conservan tamaño. Los agregados `countries_full.json` y `conflict_details.generated.json` crecen 14.990 y 4.522. No se agregan dependencias ni solicitudes iniciales; la evidencia extensa queda diferida. Pasan `npm run fix:conflicts`, `node scripts/tests/zmoul-niran-curation.test.js` y `git diff --check`; no se infiere ahorro energético o de CO₂.
- Datos de conflicto: **Batalla de Siranaya (1904)** reemplaza el título mal capitalizado en Estados Unidos y se agrega al perfil territorial de Filipinas, dentro de la Rebelión moro. El [itinerario de la expedición de Edgar A. Mearns](https://www.biodiversitylibrary.org/bibliography/161543) cubre el 9–15 de marzo e incluye un relato del ataque, pero no fija su día; el [U.S. Army Center of Military History](https://history.army.mil/Portals/143/Images/Publications/Publication%20By%20Title%20Images/U%20Pdf/us-army-counterinsurgency-1.pdf) identifica el bombardeo del fuerte de Datu Ali en Siranaya y la [historia del 22.º de Infantería](https://www.1-22infantry.org/history3/ali.htm) recoge su destrucción en marzo de 1904 y la retirada de Ali. Se conservan las variantes Siranaya/Seranaya, sin inventar día, campaña formal ni bajas; Filipinas es una referencia territorial, no un beligerante independiente, y la resistencia de 1905 queda diferenciada. Las jerarquías provisionales bajan de 5 a 4, los conflictos sin fecha de 73 a 72 y las advertencias estructurales permanecen en cero. Frente al HEAD previo `2bbbf3f`, en bytes sin comprimir: perfil de Filipinas +250, shard estadounidense +15, alias diferidos +123, detalle bajo demanda +3.871, índice de detalles +149, índice de conflictos +249, timeline +262, índices iniciales de países/búsqueda +1 cada uno; los agregados `countries_full.json` y `conflict_details.generated.json` crecen 12.432 y 3.864. No se agregan dependencias ni solicitudes iniciales. La regeneración también conserva la campaña explícitamente vacía de Petaling; pasan `npm run fix:conflicts`, `npm run test:conflict-audit` y `git diff --check`. No se infiere ahorro de CPU/GPU, energía o CO₂.
- Datos de conflicto: la importación “Battle of Kasumi” queda como **Acciones navales frente a Kasumi (1945)** y aparece en los perfiles de Estados Unidos y Japón. [DANFS de USS Torsk](https://www.history.navy.mil/research/histories/ship-histories/danfs/t/torsk.html) y [NHHC H-Gram 051-1](https://www.history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-051/h-051-1.html) documentan los hundimientos de CD-47 y CD-13 el 14 de agosto de 1945, el escape del mercante y 28 tripulantes perdidos en CD-13. No se estima el total de pérdidas de CD-47. DANFS nombra Kasumi Ko y el H-Gram ubica la patrulla en el área de Maizuru; la ficha conserva una zona costera amplia sin coordenadas. La campaña es descriptiva, no un nombre formal acreditado por las fuentes. Las jerarquías provisionales bajan de 7 a 6, los conflictos sin fecha de 73 a 72 y las alertas estructurales siguen en cero. Costo frente a main: perfil de Japón +318 bytes, shard de conflictos de EE. UU. +89, detalle diferido +3.417, alias diferido +145, índice de detalles +175, índice de conflictos +236 y timeline +288; el índice inicial de países, el índice de búsqueda y las ponderaciones conservan tamaño. El agregado interno de países crece 10.604 bytes y el de detalles 3.410. No se agregan dependencias, cachés ni solicitudes iniciales; el detalle y los alias se consultan bajo demanda. La regeneración también conserva la campaña explícitamente vacía de Petaling en vez de reintroducir una etiqueta genérica. Pasan `npm run fix:conflicts`, `npm run test:conflict-audit`, las pruebas de Ramth al-Lbane y Steens Mountain, y `npm run prepush:check`; no se infiere ahorro energético o de CO₂.
- Datos de conflicto: “Batalla de Siracusa” queda como **Acción naval de Cassard frente a Siracusa**, con jerarquía de la Guerra de Sucesión Española y presencia en los perfiles de Francia y Reino Unido. [Grasset (2013)](https://www.ac-sciences-et-lettres-montpellier.fr/academie_edition/fichiers_conf/GRASSET-2013.pdf) vincula a Cassard con el convoy de Smyrna en 1710; [Statham (1910)](https://www.gutenberg.org/cache/epub/36475/pg36475-images.html) describe el combate y recoge la discrepancia entre noviembre de 1710 y testimonios británicos que lo fechan en diciembre de 1709. Por eso no se asigna año, día ni campaña formal; las pérdidas quedan sin consolidar. Las jerarquías provisionales pasan de 6 a 5 y las alertas estructurales se mantienen en cero; el total de conflictos sin fecha sigue en 73. Frente a main, el shard francés baja 5 bytes, el británico crece 220, el detalle diferido agrega 3.041 y el índice de detalles 182; los índices iniciales de países, conflictos, búsqueda y timeline no crecen. No se agregan dependencias ni solicitudes de arranque. La prueba de curaduría cubre la normalización del título sin tildes durante la unión y los dos perfiles; no se infiere ahorro energético o de CO₂.
- Seguridad de dependencias: se fija DOMPurify en 3.4.18 para las dependencias existentes de Cesium y jsPDF, tras detectar 3.4.16 con avisos de baja severidad ([GHSA-c6gr-qvv4-5v3f](https://github.com/advisories/GHSA-c6gr-qvv4-5v3f), [GHSA-cg2g-xh64-v4q7](https://github.com/advisories/GHSA-cg2g-xh64-v4q7), [GHSA-mrv2-3pqr-j5jr](https://github.com/advisories/GHSA-mrv2-3pqr-j5jr)). La auditoría cambia de 1 paquete vulnerable a 0, sin sumar dependencias ni binarios opcionales; el bundle existente de Cesium aumenta 655 bytes y queda en 3.431.269/3.500.000 bytes. No hay solicitudes nuevas; el efecto en CPU/GPU/RAM no se midió. La regeneración de mapa y el build de producción pasan.
- Datos de conflicto: normaliza “Batalla de Ramth-al-Lbane” como **Combates de Ramth al-Lbane (1979)**, bajo la Guerra del Sahara Occidental y las ofensivas del Frente Polisario de 1979; el episodio queda disponible desde Marruecos y Sahara Occidental. El [informe de la ONU](https://documents.un.org/doc/undoc/gen/n80/133/64/pdf/n8013364.pdf) registra el anuncio marroquí; la crónica contemporánea de [Le Monde](https://www.lemonde.fr/archives/article/1979/03/15/rabat-affirme-avoir-inflige-de-lourdes-pertes-au-front-polisario-a-120-kilometres-d-el-aioun_2769596_1819218.html) sitúa el combate el 12 de marzo y el comunicado el 13, mientras la ONU fecha el anuncio al 12. La ficha conserva la discrepancia y no asigna vencedor, bajas ni soberanía. Tras integrar Petaling, Ochamchira y Byeokpajin, las jerarquías provisionales bajan de 8 a 7, los conflictos sin fecha de 74 a 73 y las alertas estructurales siguen en cero. Coste: shard diferido de 3.803 bytes, alias diferidos +299, índice de detalles +163, índice de conflictos +210, timeline +276, perfil de Sahara Occidental +276, perfil compacto de Marruecos +8 y su shard de conflictos +42; el conjunto completo crece 12.150 bytes y el agregado interno de detalles 3.796. El índice de países conserva tamaño y actualiza el contador de Sahara Occidental; las ponderaciones no cambian. No hay dependencias ni solicitudes iniciales nuevas. Pasan la prueba focalizada, auditoría, idioma, presupuesto inicial, validación y \`prepush:check\`; la suite amplia de autofix queda incompleta porque su consulta incidental a Wikipedia para Little Mountain recibe \`ENOTFOUND\`.
- Byeokpajin: la ficha importada como “Battle of Hekihazu” se identifica como la batalla naval de Byeokpajin de 1597 y se enlaza con las invasiones japonesas de Corea y los perfiles de Japón y Corea del Sur. El [Instituto Nacional de Historia de Corea](https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_30&levelId=kc_i302300) fecha el encuentro en el séptimo día del noveno mes lunar; el [artículo del KAERI que reproduce el Nanjung Ilgi](https://www.kaeri.re.kr/cnews/vol294/sub06.html) describe 13 naves, frente a las 12 de la síntesis institucional. Se conserva solo el año, sin convertir la fecha lunar a un día gregoriano ni inventar bajas. Tras integrar Petaling y Ochamchira, el informe de conflicto reduce las jerarquías provisionales de 9 a 8 y los conflictos sin fecha de 75 a 74. Costo: un shard diferido de 3.388 bytes, módulo diferido de alias +139 bytes, índice de detalle +165, índice de conflictos +227, línea de tiempo +278 y perfiles de Japón/Corea +105/+324 al consultarlos; `countries_full.json` crece 10.564 bytes y el agregado interno de detalles 3.381. El índice de países de arranque conserva el mismo tamaño y esquema (0 bytes adicionales) mientras actualiza el conteo de conflictos de Corea; no se agregan dependencias ni solicitudes iniciales.
- Ochamchira: la entrada deja de atribuirse a un conflicto regional asiatico y se vincula a la Guerra de Abjasia, con la region y los participantes identificados. [Human Rights Watch](https://www.hrw.org/report/1995/03/01/georgia/abkhazia-violations-laws-war-and-russias-role-conflict) documenta ataques desde fines de octubre de 1992 y combates entre aldeas hasta el invierno de 1993–1994; [el informe S/26795 de la ONU](https://documents.un.org/api/symbol/access?l=en&s=S%2F26795&t=pdf) confirma el marco del conflicto y el lugar. La ficha conserva el rango como aproximado y no inventa un choque unico, bajas ni resultado tactico. Tras integrar Petaling, la auditoria pasa de 10 a 9 jerarquias provisionales y de 76 a 75 conflictos sin fecha. Coste sin comprimir: detalle bajo demanda +2.952 bytes; tres indices +446; ficha ligera de Georgia +59; agregado interno de detalles +2.945 y dataset completo +3.224. `country_weights.json` actualiza la metrica de Georgia en +3.224 bytes de datos completos, sin crecer en tamano; `script.js` y `countries_index.json` no cambian. No se agregan solicitudes de arranque, dependencias ni precalculos. No se infiere ahorro de energia/CO2.
- Petaling (Bangka): se fecha el combate al 14 de febrero de 1946 y se vincula a la Revolución indonesia existente. La auditoría de jerarquías provisionales baja de 11 a 10; los conflictos sin año bajan de 77 a 76. ANTARA cita la reconstrucción del historiador Akhmad Elvian y BabelPos publica su cronología local. Se eliminan la campaña genérica y las cifras no reconciliadas; las fuentes completas quedan en el detalle diferido. Coste sin comprimir: el detalle diferido añade 3.044 bytes, los índices 442 bytes y la ficha de Indonesia reduce 26 bytes; no aumenta la carga de arranque ni se agregan dependencias o precálculos.

- Prueba de calidad adaptativa: la comprobación del arrastre permite reducciones adicionales de caché/carga si el controlador las aplica, y sigue fallando si el gesto restaura una configuración menos conservadora o borra el modo/motivo adaptativo. Evidencia: CI 39150150315 observó 156/13 esperados frente a 126/11 durante el arrastre, con el mismo error máximo; era una reducción válida, pero la comparación exacta abortó el shard. La razón puede actualizarse si el monitor detecta FPS bajos, por eso se exige que siga presente y no que conserve el texto del fixture. Solo cambia aserciones de prueba, sin bytes, red, dependencias ni trabajo extra en la aplicación; conserva el recorrido y sus esperas y no afirma una mejora de rendimiento.

- Estado del compositor en el diagnostico: una consulta SystemInfo.getInfo posterior a CPU/traza conserva los estados exactos del navegador y la identidad GPU/driver, separados del renderer WebGL. Sirve para comprobar la ruta de composicion ante las esperas nativas ReadPixels observadas. Limites: ocho dispositivos, 64 features y 512 caracteres por string; datos ausentes o API no disponible dejan el estado desconocido, sin inferir aceleracion. Pruebas de limites, valores originales y cierre de sesion. Costo: una consulta CDP y metadatos internos acotados en el proceso optativo existente de 90 s; sin dependencias nuevas ni costo cliente. El estado global no es una pila C++, prueba de costo individual, mejora de FPS ni ahorro energetico/CO2. La calidad, flags de navegador y presupuestos se conservan.

- Diagnostico interno del mapa: un workflow separado permite perfilar el arranque y una observacion solicitada de ocho segundos, con movimiento de hasta seis, en Chromium Linux, conservando revision/run/intento/browser/hash y CPU original. Reutiliza el perfilador existente con ventanas antes/despues de disponibilidad, sin consultas GL durante las muestras. Solo corre al enviar una rama codex/diagnose-map/ o invocarlo manualmente; sus resultados nunca sustituyen al gate de release ni cambian el mapa, calidad, versiones o caches.
- Green coding y limites: proceso propio de 90 s, job de diez minutos, traza acotada a 50000 eventos / 20 MiB y CPU a 4096 nodos / 16000 muestras / 4 MiB; tres reportes internos con retencion de siete dias. Cuesta un runner, instalacion/escaneo y observacion por invocacion, sin nuevas dependencias ni costo del cliente. Busca identificar las tareas largas de SwiftShader en su entorno real; no demuestra ahorro de CPU/GPU, RAM, energia, CO2 ni mas FPS. El control local Chrome 155 Windows no reprodujo tareas largas durante movimiento, y Chromium 151 instalado fallo al iniciar; se conserva el intento parcial, sin inferir paridad con Linux o causa del fallo de arranque.
- Traza nativa: el modo acotado habilita cc/gpu/viz/toplevel y conserva eventos originales seleccionados con proceso/hilo, timestamps, argumentos, orden y fases begin/end/async/flow. El tercer JSON permite investigar el interior de Commit sin perder esa evidencia; tambien tiene limite de 20 MiB. El resumen muestra como maximo 20 hilos y ocho spans completos por hilo, con indices al original. Los spans inclusivos y su solapamiento no equivalen a tiempo ocupado de CPU/GPU ni prueban causalidad. Agrega observacion, memoria y almacenamiento solo al diagnostico optativo; no cambia runtime, calidad ni presupuestos. El desborde conserva la traza parcial y marca fallo, sin aprobar una release. El primer intento (38075571598) llego a 49985 eventos antes de conservar la marca de disponibilidad; su traza parcial de 11330896 bytes se conserva excluida. El filtro omite ahora spans nativos completos menores de 1 ms, manteniendo las otras fases sin umbral y los mismos limites. Las regresiones comprueban ese umbral, metadatos tardios, orden/argumentos originales, ventanas y limites del resumen.
- Evidencia Linux: [diagnostico 38069696161](https://github.com/milton2112/GeoRisk/actions/runs/38069696161), intento 1, checkout 55f11fcbc0b592ed50c8cca21aa55775525174ca, Chromium 151/SwiftShader y CPU x4. Tras disponibilidad, las seis entradas nativas `Commit` observadas duran 1606-1682 ms; no se registran eventos Layout y las muestras se concentran en `(program)`, con cada funcion JavaScript registrada por debajo de 10 ms acumulados. La ventana solicitada de ocho segundos dura 10095 ms por las esperas; no es el benchmark de FPS. Se conservan 765 eventos seleccionados y el CPU original de 1009 nodos/4156 muestras, incluidos 105 deltas negativos validos ordenados solo al resumir. Canvas 195x422, escala 0,50, MSAA 4, FXAA apagado, sin resize pendiente ni error GL. Acota el bloqueo al trabajo nativo del navegador, pero no distingue GPU, driver o compositor ni demuestra una correccion del producto. El gate normal debe validar por separado la revision final y sus notas.
- Espera nativa localizada: [diagnostico 38076216261](https://github.com/milton2112/GeoRisk/actions/runs/38076216261), intento 1, checkout 7cabfc2562b92bf6f252f1d6e1bab85e8b5e28c6, Chromium 151/SwiftShader y CPU x4. La captura completa conserva 32004 eventos seleccionados, CPU original y tres JSON de 5802280 bytes en total. Los doce Commit posteriores contienen `LayerTreeHost::DoUpdateLayers` y `GLES2::ReadPixels` de 539-832 ms, con espera al command buffer; solo hay un Layout de 0,63 ms. Esto identifica la espera de lectura nativa durante la actualizacion de capas. El [codigo de Chromium fijado](https://github.com/chromium/chromium/blob/151.0.7922.34/third_party/blink/renderer/platform/graphics/gpu/drawing_buffer.cc#L474-L529) muestra un readback del framebuffer al preparar recursos para el compositor por software, consistente con la traza; esa ruta concreta es una inferencia del codigo y los spans, no una pila C++ capturada. Canvas final 171x371, escala 0,44, MSAA 4, FXAA apagado, sin resize pendiente ni error GL. Los hosts y la instrumentacion difieren del primer run: no es un A/B, una mejora de FPS ni una correccion del producto. Se conservan calidad, flags de navegador y gates originales.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-11-30-release-1`.

## v1.6.303 - 2026-10-09

- Mapa: evita bloquear JavaScript al adaptar la resolucion con una GPU ocupada. El loop nativo de Cesium con reloj detenido conserva un solo fence WebGL2 y consulta con timeout cero en sus callbacks existentes; difiere resize y nuevos frames hasta que termine el anterior. La espera de GPU sigue existiendo y conserva el ultimo frame visible. Tras 1500 ms o 64 consultas vuelve al resize nativo; no cambia resolucion final, MSAA, FXAA, OIT ni los criterios de calidad adaptativa.
- Compatibilidad y limpieza: primer frame, WebGL1, animacion del reloj, cambios de layout/DPR y resize/render manuales conservan su camino nativo. Cancelar el cambio, reemplazar el contexto, parar el loop, un error o destruir el widget liberan el fence; varias escalas pendientes conservan la ultima. El build aplica el cambio solo al CesiumWidget fijado y rechaza una fuente incompatible. Las pruebas nativas cubren esos caminos y los controles existentes de calidad verifican dimensiones reales y ausencia de trabajo pendiente sin ampliar deadlines.
- Evidencia local: ABBA con el motor final, cuatro contextos nuevos de Chrome 155 Windows/SwiftShader y CPU x4. La escritura de ancho original bloqueo 596,9 y 623,6 ms; con la guarda tardo 1,3 y 1,0 ms, con consultas de como maximo 0,2 ms. La espera de GPU continuo durante 641,5 y 619,8 ms, mientras un callback pudo ejecutarse a los 54,6 y 55,2 ms. Las tareas contenedoras originales duraron 624/659 ms; ninguna supero 200 ms en las dos ventanas con guarda. Ambos caminos terminaron en escala 0,44, canvas 171x371, MSAA 4 y FXAA desactivado, sin errores de pagina/WebGL. Es un diagnostico de bloqueo concreto, no prueba de mas FPS generales, Linux, telefono fisico o ahorro energetico/CO2.
- Cuatro controles fallback/guarda/fallback de Intel/SwiftShader, escritorio 3D y mobile 2D, conservan dimensiones y cada byte RGBA en las doce capturas tras completar la restauracion de detalle. Se exige imagery full en escritorio y boot en mobile, conforme a su politica real. Una captura exploratoria anterior al estado estable y una espera incorrecta de full en mobile se conservan excluidas; no se acepta tolerancia de pixeles ni se modifican plazos del producto/gate. Los informes y prototipos quedan internos, fuera del sitio/precache; los perfiles CPU y capturas originales permanecen externos.
- Green coding y costos: el motor crece 847 bytes, a 3430614, con los mismos 24 exports, dependencias y licencias. Cada cambio elegible agrega un fence/flush, consultas acotadas y eliminacion; durante la espera evita enviar mas frames. No agrega loops, timers, listeners, red, caches o precalculos al producto. Los dos archivos de evidencia suman 107891 bytes internos. La mejora esperada es mantener disponibles los controles de la pagina mientras termina la GPU; no se cuantifica ahorro de CPU/GPU, RAM, energia ni CO2. Se conservan los 27 flujos y presupuestos originales; el cierre completo y la CI deben validar esta revision.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-09-release-4`.

## v1.6.302 - 2026-10-09

- Mapa: una coleccion nativa de billboards con todos sus elementos ocultos difiere buffers, shaders y comandos de dibujo hasta que alguno vuelve a mostrarse. Reutiliza el recorrido existente de readiness y conserva actualizaciones de imagen, atlas, errores y teardown. Marca cada imagen pendiente en la cola nativa para evitar entradas duplicadas durante los frames ocultos. El build aplica el cambio solo a BillboardCollection del motor fijado y rechaza una fuente incompatible; no se edita el vendor manualmente.
- Evidencia: seis controles on/off/on de Chrome 155 Windows, tres estados de etiquetas en Intel y SwiftShader, conservan cada byte RGBA y las dimensiones. Con 157 glifos ocultos, los dos comandos nativos pasan a cero; al restaurarlos reaparecen 20 etiquetas/157 glifos. Dos contextos frescos de SwiftShader confirman dos enlaces de programas al ocultar en la version original y cero con el cambio, sin errores de pagina/WebGL. El diagnostico y sus fuentes quedan en reports, fuera del sitio/precache. No demuestra mas FPS, equivalencia con Linux, memoria GPU ahorrada ni ahorro energetico o de CO2.
- Regresiones: el update nativo se prueba con elementos ocultos, visibles, mezclados, vacios, imagen pendiente, atlas ausente, reactivacion y coleccion destruida. La nueva assertion fallo antes del cambio. Las paginas existentes de etiquetas desktop/mobile comprueban cero comandos ocultos y conservan pixeles, horizonte, navegacion, resize y 2D; el flujo focalizado paso en 28549 ms. Green-coding tambien paso. El cierre renueva el gate completo y sus mediciones, sin cambiar cobertura, presupuestos o deadlines.
- Green coding y costos: evita preparar shaders y dibujar glifos que no aportan pixeles, especialmente durante navegacion por software. Agrega un booleano al recorrido existente y 97 bytes al motor distribuido (3429670 -> 3429767), incluidos los avisos de modificacion. No agrega dependencias, modulos de arranque, descargas, cache, polling, timers o listeners de producto; conserva geometria, calidad, seleccion, accesibilidad, offline, Save-Data y movimiento reducido. Las pruebas agregan dos frames a cada pagina de etiquetas existente; los probes internos son finitos y cierran navegador/servidor. La lentitud general de SwiftShader sigue pendiente y requiere evidencia remota propia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-09-release-3`.

## v1.6.301 - 2026-10-09

- Steens Mountain: la entrada sin fecha pasa a un unico episodio de 1867 dentro de la Guerra Snake (1864-1868), vinculado a Estados Unidos. Conserva el import original y aliases exactos, sin identificar otros nombres ambiguos. El timeline incorpora la fecha documentada y las fuentes profundas siguen cargandose al abrir el detalle.
- Evidencia y limites: [Wainwright, historia del 1.er Regimiento de Caballeria, p. 165, U.S. Army Center of Military History](https://history.army.mil/books/R%26H/R%26H-1CV.htm) registra la Compania M el 29 de enero de 1867. Los 60 muertos y 27 capturados son cifras militares retrospectivas atribuidas, sin balance estadounidense consolidado ni corroboracion independiente. La discrepancia entre su Stein's Mountain, I. T. y la localizacion enciclopedica en Oregon queda visible; no se fijan coordenadas ni presencia personal de Crook o Paulina. [Idaho State Historical Society, Reference Series 236 (1966)](https://history.idaho.gov/wp-content/uploads/0236.pdf) aporta contexto regional, sin equiparar su ataque de enero cerca de Owyhee Ferry con este encuentro. No se consultaron partes originales ni testimonios paiutes; se mantiene confianza parcial y no se inventa un tratado.
- Resultado: 1999 conflictos unicos conservados, jerarquias provisionales 12 -> 11, entradas sin fecha 78 -> 77 y pendientes fuera del indice fechable 77 -> 76. La regresion inicialmente fallo por fecha ausente; ahora comprueba jerarquia, atribucion de cifras, incertidumbres, aliases y consistencia entre fichas completas, fragmentos, detalle profundo, busqueda, timeline y contadores. Una comparacion estructural confirma que los otros datos de los 183 paises y el import original no cambian.
- Navegador: el flujo existente de curaduria paso en Chrome 155 Windows en 16352 ms, con escritorio y mobile emulado. Comprueba busqueda real, grupo territorial existente, fecha unica, notas visibles, enlaces de fuente, bajas desconocidas, ausencia de tratado y desborde, cero precarga y un solo request de detalle reutilizado. Capturas inspeccionadas. Costo de una busqueda y dos aperturas/cierres por cada pagina existente, sin flujos/paginas nuevos ni ampliacion de deadlines. El tiempo no es un A/B, Linux ni un telefono fisico.
- Green coding y costos: detalle profundo +4035 bytes bajo demanda, fragmento de conflictos estadounidense +126, conflicts_index +290 y timeline_index +138; script.js y countries_index no crecen antes del stamp. Reutiliza generadores y modal, sin dependencia, modulo del cliente, cache, polling, timer, listener o precalculo nuevos. Conserva accesibilidad, offline, Save-Data y calidad del mapa. El beneficio es una fecha util con evidencia e incertidumbres visibles; no se afirma ahorro de CPU/GPU, RAM, energia o CO2. Las mediciones completas se renuevan con estas entradas y notas congeladas; la lentitud del renderer por software sigue pendiente.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-09-release-2`.

## v1.6.300 - 2026-10-09

- Mapa: desactiva `useDepthPicking` antes del primer frame. La geografia plana sobre el elipsoide selecciona paises mediante pick/drillPick de objetos; los controles nativos conservan la interseccion del rayo con el globo para navegar y hacer zoom. Evita la copia de profundidad por frustum destinada a pickPosition, sin cambiar geometria, colores, etiquetas, MSAA/FXAA, resolucion o perfiles. Una futura funcion de alturas/modelos o pickPosition debe revisar esta decision.
- Evidencia visual: 18 controles on/off/on, nueve perfiles por renderer Intel/SwiftShader de Chrome 155 Windows, conservan cada byte RGBA y dimensiones con camara/imagenes finales asentadas. Dos arranques del codigo corregido, desktop y mobile emulado, tienen cero buffers de seleccion de profundidad. En ocho ventanas ABBA ABBA de tres segundos, cada frame habilitado copia profundidad una vez y los deshabilitados cero veces; medianas de redibujado 7,83 -> 7,98 FPS, diferencia pequena y variable que no acredita mas FPS activos. El diagnostico y sus fuentes quedan fuera del sitio/precache.
- Regresiones: el constructor real se prueba antes del primer frame en todas las calidades y ambas vistas; la assertion fallo antes del cambio y pasa con green-coding. Las paginas existentes comprueban el flag publico y agregan un zoom manual con rueda en escritorio/mobile, conservando seleccion real, transiciones y movimiento reducido. El flujo focalizado paso en 16522 ms; el gate completo renueva la evidencia. No se agregan flujos, paginas o plazos globales ni se relajan presupuestos.
- Green coding y limites: el beneficio esperado es evitar una copia de pantalla completa y la textura auxiliar para una capacidad que este mapa plano no necesita. Sin dependencias, red, precalculo, cache, polling o listeners nuevos para la app; solo una asignacion al crear el visor y su comentario. script.js crece de 594350 a 594567 bytes (+217). No se midieron bytes reales de memoria GPU, ahorro de CPU/GPU, energia o CO2, ni equivalencia con Linux o un telefono fisico. La sospecha inicial sobre redibujados por reloj se descarto: con el reloj detenido, ambas configuraciones producen cero frames en reposo tras asentarse; no se modifica ese ajuste.
- CI anterior: [run 37833663827](https://github.com/milton2112/GeoRisk/actions/runs/37833663827), revision 6e8696eb, aprobo los 27 flujos y el gate completo dentro de los limites originales. Persisten avisos de SwiftShader Linux: 3,3/1,0 FPS activos desktop/mobile emulado y tareas maximas de 518/1205 ms. Esta revision requiere su propia validacion; eliminar una copia no demuestra resolver esos avisos ni el timeout anterior de arranque.
- Diagnostico del gate: [run 37829481281](https://github.com/milton2112/GeoRisk/actions/runs/37829481281) fallo antes de etiquetas, durante el arranque de almacenamiento lleno: los paises estaban cargados pero `countryOverlayReady` agoto sus 20 segundos. El otro shard paso; la cobertura incompleta sigue bloqueando el gate. Un diagnostico acotado con Chrome 155 Windows, SwiftShader y CPU x4 paso las cuatro variantes de almacenamiento en 45747 ms; no reproduce ni explica el fallo de Chromium 151 Linux.
- La prueba de almacenamiento observa los updates y frames nativos durante esa espera, sin ejecutar updates extra. Retiene como maximo 32 registros de visualizadores de ocho fuentes mas la fuente por defecto, con contadores y resultados booleanos; restaura wrappers/listener al completar o fallar. Usa `_visualizers` solo en la pagina de diagnostico del motor fijado, nunca en la app. Ante fallo imprime una sola lectura con errores de boot, renderer y hasta 24 errores de recursos locales, sin consultas ni URLs externas. La regresion nativa verifica retorno/receiver/argumentos, limite, limpieza, rechazo intacto y respeto de cambios ajenos; almacenamiento focalizado paso en 17724 ms.
- El E2E reconoce un banner fatal al esperar el arranque y falla con su mensaje, sin consumir el resto de los 45 segundos de espera. La regresion cubre ese error incluso antes de existir visor/datos. Conserva timeout de paises, 27 flujos, plazos y cobertura; no es una correccion demostrada del timeout nativo. Costo: dos listeners de recursos por pagina de almacenamiento y hasta 33 wrappers de updates mas un listener de frame solo durante la espera, sin polling/timers, dependencias, precarga o recursos de producto. El beneficio esperado es obtener una causa comprobable y evitar esperas tras un fallo terminal, sin afirmar ahorro energetico o de CPU/GPU. Las notas cambian el fingerprint; las mediciones anteriores no aprueban estas entradas.
- Gate de etiquetas: el foco instantaneo de Brasil comprueba su callback de finalizacion, que el Cesium instalado ejecuta sincronicamente con duracion cero. La prueba deja de depender del posterior evento de frame `moveEnd`, que puede faltar al repetir la misma vista. Conserva nombres visibles, identidad de entidades, pixeles reales, lectura de glifos, navegacion animada, cambio de hemisferio, resize y apagado de etiquetas en escritorio/mobile; la espera de la etiqueta queda acotada a los mismos 15 segundos del foco original.
- Evidencia y limites: [CI v1.6.299, run 37824049095](https://github.com/milton2112/GeoRisk/actions/runs/37824049095) fallo en ese foco con `Resulting promise was garbage collected`; el otro shard paso y el gate conjunto rechazo la cobertura incompleta. Un diagnostico Chrome 155 Windows reprodujo la espera incorrecta al reenfocar Brasil en mobile, con timeout de 15 segundos; no reproduce ni demuestra el mecanismo interno de GC de Chromium Linux. La regresion nativa usa los helpers reales sin evento de movimiento y rechaza destino ausente, foco sin completar, doble callback y errores de camara. El flujo focalizado corregido paso en 28406 ms con las dos vistas y verificaciones de pixeles. No sustituye el gate completo ni mide un ahorro frente al diagnostico fallido. Cada revision sigue requiriendo su gate remoto completo.
- Green coding y costos: solo cambia la herramienta de prueba, sin modificar app, datos, cache, calidad o dependencias. Elimina un listener y un timer de espera por pagina; agrega un segundo foco al mismo destino en las dos paginas existentes para cubrir la regresion. No agrega flujos, paginas, monitores ni artefactos de produccion; conserva presupuestos y cobertura. El pequeno resumen diagnostico queda fuera de deploy/precache. El beneficio esperado es evitar fallos de sincronizacion y reintentos innecesarios, sin afirmar ahorro energetico, de RAM o de CPU/GPU a partir de esta evidencia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-09-release-1`.

## v1.6.299 - 2026-10-08

- Tizi Ouzou: la entrada europea sin fecha pasa a un unico episodio de comienzos de junio de 1845 en Boukhalfa, Cabilia, dentro de la conquista francesa de Argelia. Conserva el enlace con Francia y agrega Argelia como territorio historico, sin proyectar su Estado actual como beligerante. El import original permanece intacto; aliases exactos preservan su identificacion sin fusionar fechas distintas ni otras etiquetas ambiguas.
- Evidencia y limites: [Robin, Revue africaine 47, n. 248 (1903), cap. V, pp. 79-84](https://cinumedpub.mmsh.fr/RevueAfricaine/Pdf/1903_248_003.pdf), en el archivo de la MMSH, fecha el encuentro en los primeros dias de junio. La ficha distingue contingentes locales aliados de Francia de la columna cercana de Gentil; su presencia directa, la de Bugeaud y la de Ben-Salem en ese choque no se infieren del contexto regional. El relato colonial retrospectivo y la identificacion enciclopedica quedan etiquetados; sus documentos militares originales no se consultaron. Se mantienen confianza parcial, dia exacto y totales de bajas sin consolidar, sin tratado ni cierre ficticio de la resistencia regional.
- Resultado de datos: 1999 conflictos unicos conservados, jerarquias provisionales 13 -> 12, conflictos sin fecha 79 -> 78 y pendientes fuera del indice fechable 78 -> 77. No se consolidan los otros 12 casos por semejanza de nombre. La regresion inicialmente fallo por fecha ausente y ahora verifica jerarquia, fuerzas, fuentes, import conservado y consistencia de fichas completas, fragmentos, timeline, busqueda y contadores; pasan curaduria e idioma.
- Navegador: el flujo existente de curaduria paso en Chrome 155 Windows en 13963 ms, con escritorio y mobile emulado. Verifica fecha unica, lugar africano, notas visibles, enlaces de fuente, bajas desconocidas, ausencia de tratado y desborde, cero precarga y un solo request de detalle reutilizado al reabrir; capturas inspeccionadas. Cuesta una apertura/cierre y una descarga local de detalle por cada pagina existente, sin agregar flujos o paginas ni ampliar deadlines. El tiempo no es un A/B, Linux ni un telefono fisico.
- Green coding y costos: se reutilizan los generadores y el modal actuales, sin dependencia, modulo del cliente, precalculo, polling, timer, listener o cache nuevos. El detalle profundo agrega 3325 bytes bajo demanda, la ficha de Argelia 321 y el fragmento frances 94; conflicts_index crece 254 y timeline_index 266 bytes. script.js sigue en 594350 y countries_index en 144225 bytes antes del stamp de release; se conservan los presupuestos, Save-Data, accesibilidad, offline y calidad del mapa. El beneficio es corregir ubicacion, fecha y evidencia; no se afirma ahorro de CPU/GPU, RAM, energia o CO2. Las mediciones completas se renuevan con estas entradas y notas congeladas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-08-release-4`.

## v1.6.298 - 2026-10-08

- Canvas del mapa: WebGL2 deja de solicitar antialiasing nativo adicional, porque Cesium dibuja la geometria en framebuffers propios y copia el resultado final al canvas. Conserva MSAA/FXAA, resolucion, geometria, fuentes, colores y todos los perfiles del usuario; WebGL1 sigue solicitando AA nativo para su ruta de compatibilidad. No crea un contexto de prueba ni cambia el motor o sus dependencias.
- Evidencia de calidad: 18 casos de Chrome 155 Windows con Intel/SwiftShader comparan cada byte RGBA y dimensiones en cuatro calidades, 3D desktop con preferencia de nombres, 2D mobile y automatico desktop de equipo modesto. Los controles on/off/on aprobados son identicos, mientras las muestras del framebuffer final pasan de 4 a 0. Los controles automaticos iniciales variaron entre baselines por carga/asentamiento; se conservan como inconclusos y se corrigen exigiendo capa final y tres frames cargados. reports/native-canvas-aa-benchmark.json conserva muestras, controles y limites; el prototipo queda fuera del sitio/precache. No se compara calidad mediante FPS.
- Evidencia de costo: ocho ventanas de tres segundos, orden ABBA ABBA, una muestra de calentamiento excluida, camara/capa final/calidad fijas y mismo Chrome 155 SwiftShader Windows. La mediana de redibujado es 7,71 -> 7,95 FPS (+3,1%), una diferencia pequena con variabilidad, no evidencia de FPS globales, navegacion activa, Linux CI, RAM o ahorro energetico/CO2. El beneficio esperado es evitar solicitar buffers y trabajo multisample del canvas que no mejoran esos pixeles; no garantiza resolver los avisos de rendimiento de CI.
- Regresiones y costos: la prueba nativa ejecuta el constructor real con/sin API WebGL2 y todas las calidades, conservando MSAA antes de crear buffers; las assertions de AA se agregan a las paginas existentes del navegador, sin flujos, paginas, esperas ni deadlines nuevos. El diagnostico WebGL1 real conserva AA, render no vacio y cero errores. script.js crece de 594045 a 594350 bytes (+305); sin red, cache, precarga, polling, monitor o dependencia nuevos para la app. Respeta Save-Data, visibilidad, movimiento reducido, offline y accesibilidad.
- CI previo: el commit 6d8c0567 aprobo [37801421243](https://github.com/milton2112/GeoRisk/actions/runs/37801421243), incluidos 27/27 flujos y los presupuestos compartidos originales; persisten avisos de FPS/tareas largas de SwiftShader Linux. Esta revision requiere sus propias mediciones y gate remoto, sin reutilizar la aprobacion anterior.
- CI: v1.6.297 paso Noticias en Linux (17882 ms), pero el run [37780047732](https://github.com/milton2112/GeoRisk/actions/runs/37780047732) agoto los 20 minutos acumulados durante la prueba de trabajo diferido tras aprobar 23 flujos. Se reparten los mismos 27 flujos alternadamente entre dos runners Linux, cada uno con un navegador y ejecucion secuencial; el gate requerido exige ambos exitosos y conserva todos los demas controles. Localmente release:check sigue ejecutando la suite completa en un solo navegador.
- Evidencia y presupuestos: el gate acepta solo dos JSON acotados del mismo run, intento, revision, fuentes publicas y Chromium regular, con los 27 nombres exactos, estados aprobados y duraciones. Rechaza faltantes, duplicados, reportes viejos, otros modos y combinaciones parciales. Los 20 minutos incluyen el intervalo desde el primer shard hasta completar ambos (incluido desfase y teardown), mas el tiempo real del resto de npm test; cada paso tambien respeta el presupuesto global de 45 minutos desde la preparacion inicial. No se amplian deadlines, limites de assets ni se rebaja calidad del mapa, seguridad, offline o cobertura. Un shard fallido produce un release-gate fallido, aunque GitHub considere exitoso un job omitido.
- Green coding y limites: busca evitar intentos fallidos por tiempo acumulado, sin agregar recursos al sitio, dependencias npm, monitores o precalculos. Cuesta hasta dos runners simultaneos, instalaciones/escaneos repetidos y descarga de Chromium por runner; no demuestra menor CPU total, memoria en bytes, energia o CO2. Cada shard guarda un unico checkpoint por limites de ciclo de vida y sube un JSON de hasta 256 KiB, retenido siete dias. La agregacion requiere artifacts del intento actual y verificacion de digest; acciones fijadas por SHA completo.
- Diagnosticos descartados: en Windows Chrome 155 con SwiftShader/CPU x4, dos flujos existentes en orden ABBA dieron medianas de 98027 -> 88613,5 ms al compartir navegador con dos contextos (9,6% menos tiempo), pero con mayor concurrencia y beneficio insuficiente. Dos navegadores en el mismo equipo dieron 111985,5 -> 145021,5 ms (29,5% mas). No se aplica esa concurrencia local; reports/ui-flow-*-benchmark.json conserva muestras/metodo y reports/ui-flow-concurrency-prototype.txt conserva las fuentes del experimento fuera del sitio/precache. No son equivalencia con CI Linux ni mediciones de energia. Regresiones nativas comprueban cobertura exacta, identidad, intentos, timestamps, artifacts y presupuestos; el resultado remoto de esta revision sigue siendo necesario para publicacion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-08-release-3`.

## v1.6.297 - 2026-10-08

- Motor del mapa: el build aplica willReadFrequently al canvas temporal de Cesium que mide glifos y lee inmediatamente sus pixeles. La modificacion se acota a writeTextToCanvas.js instalado y falla ante cambios inesperados de fuente; el bundle y manifest se regeneran, sin editar minificado manualmente. Conserva escaneo, fuentes, espaciado, canvas final, colores, etiquetas visibles, geometria, configuracion WebGL y limites de calidad.
- Evidencia comparable: 36 casos de glifos/texto, tres estilos de relleno/borde y caracteres latinos/acentuados/no latinos conservan dimensiones y cada byte RGBA en Chrome 155 Windows con Intel y SwiftShader. Seis pares alternan orden por renderer; cada lote dibuja 108 canvases. Mediana Intel 86,6 -> 15,75 ms, SwiftShader 56,9 -> 15 ms. reports/text-readback-benchmark.json conserva metodo, muestras y limites fuera del sitio/precache. El perfil instrumentado previo mostro costo de medicion de texto; estos lotes no son FPS de la app, ahorro energetico/CO2 ni equivalencia con Chromium 151 Linux CI.
- Pruebas: regresion sobre la funcion upstream instalada conserva metricas/cantidad de canvases y rechaza fuente ausente/duplicada/cambiada; integrada en los checks del bundle y release. Las dos paginas existentes de etiquetas observan lecturas 2D reales con el hint y conservan assertions de pixeles del nombre, horizonte, navegacion, cambio de hemisferio, viewport y 2D. --map-labels-only aprobado en 28762 ms, capturas desktop/mobile inspeccionadas; test:green-coding y comprobacion del bundle aprobados. Sin flujos, paginas, esperas ni deadlines nuevos.
- Green coding y costos: marca para optimizar lecturas el raster temporal cuyos pixeles se leen hacia CPU. Motor 3429613 -> 3429670 bytes (+57, incluido aviso de distribucion modificada), script.js sigue en 594045 y countries_index en 144225. Sin dependencias, descargas, caches, monitores o canvases adicionales; un helper interno de build y un reporte pequeno. El navegador puede trasladar ese dibujo a CPU o ignorar el hint. La mejora de este lote no acredita resolver el timeout acumulado remoto; se conserva la puerta completa, cobertura, presupuestos y bloqueo de publicacion hasta CI aprobado.
- CI de Noticias: la v1.6.296 [37772626919](https://github.com/milton2112/GeoRisk/actions/runs/37772626919) fallo en una espera de 30 s por el titular de Brasil, antes del deadline global. El diagnostico local provoca el deadline nativo de 2500 ms de Argentina: su fallback agrega una peticion, Brasil muestra correctamente el titular numero 2 y el test antiguo espera el numero 1. Reproduce una carrera de la prueba compatible con esa espera, sin demostrar que sea la unica causa del runner Linux; no se modifica el deadline ni el comportamiento del proveedor en la app.
- Regresion de Noticias: el fixture captura pais/tema/modo al iniciar cada query y los titulares usan ese contexto, sin depender de un ordinal global o del modo futuro. Conserva el conteo de contextos explicitos y comprueba ademas cada query fisica: limite y orden nativos, ausencia de duplicados, abort de consultas previas y cancelacion de todos los transportes tardios. El escenario desktop provoca el callback de timeout real y espera el fallback, sin dormir 2500 ms ni ampliar presupuestos. Mantiene fallos de modulo, retry de teclado, cambio de pais/tema, caché, estados vacios, offline, Save-Data y ausencia de cache obsoleto; tambien verifica el titular del retry final. La prueba nativa confirma fallback tras timeout, reemplazo por Brasil, cuerpos tardios inertes y limpieza de timers.
- Evidencia/costos de CI: test:news aprobado; --news-only Chrome 155 aprobado en 6909 ms y diagnostico de las dos vistas con SwiftShader/CPU x4 en 24579 ms. No son entornos equivalentes a Linux CI. Solo cambia tooling: conteos/contextos y observacion de timers limitada a esas paginas, una espera de fallback adicional y un diagnostico puntual solo si falla. Sin flujos o paginas adicionales, dependencia, polling permanente o costo para el sitio. Busca evitar fallas falsas y conservar evidencia de errores reales; no acredita ahorro energetico ni autoriza publicacion sin su gate remoto.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-08-release-2`.

## v1.6.296 - 2026-10-08

- Fronteras por zoom: CesiumCountryLayer compara los componentes de su firma existente antes de escribir propiedades. Cambiar solo el grosor conserva los materiales de relleno/borde y el outline constante false; cambiar color de borde, color de relleno u opacidad actualiza solo el componente correspondiente. Los colores necesarios se convierten una vez por capa. Conserva geometria, limites de ancho 2D/3D, seleccion, temas, calidad y solicitudes de render; un borde ausente se reconstruye con sus posiciones y estilo final.
- Evidencia comparable: la regresion roja con seis poligonos de Cesium real produjo 24 avisos individuales por variar solo el grosor (relleno, outline, borde y ancho); ahora seis, exclusivamente de ancho, y una entrega final de coleccion. Comprueba identidad de ambos materiales, colores/opacidad, limites de ancho equivalentes, cero escrituras sin cambios y reconstruccion de borde. Una actualizacion parcial fallida invalida la firma hasta completar la reparacion; el retorno al estilo anterior no conserva colores parciales. Integrado en las pruebas existentes de green-coding/startup, sin dependencias o fixtures de geometria nuevas.
- Navegador: Chrome 155.0.8059.40 completo --green-only en 8156 ms. Las paginas existentes comprueban propiedades reales en 2D/3D: una escritura de ancho por borde y cero avisos/reemplazos de materiales, con observadores retirados y estilo restaurado mediante finally. Conserva colores, transiciones, capturas, clicks y assertions previas; no agrega paginas, esperas o deadlines. Este tiempo no es un A/B ni representa el runner Linux o un telefono fisico.
- Green coding y costos: evita asignaciones y avisos individuales que no cambian el resultado visible, sin nueva red, dependencia, cache retenido, precarga, timer, polling o listener permanente. Reutiliza la firma de estilo y la agrupacion de eventos existentes; costo de una lectura JSON transitoria por capa cuyo estilo cambia y guards por componente. script.js pasa de 593204 a 594045 bytes (+841), countries_index sigue en 144225. No acredita ahorro energetico/CO2, mejora de FPS ni solucion definitiva de los costos nativos de GPU o del timeout.
- Prioridad remota: el HEAD v1.6.295 [37651658982](https://github.com/milton2112/GeoRisk/actions/runs/37651658982) tambien agoto npm test a los 1201 s. Los logs registran 24 flujos completos, paneles en curso y ambos journeys pendientes; no registran una assertion fallida antes del corte. Los tiempos se acumulan en muchos recorridos y no prueban que paneles sea la causa. La prueba local diagnostica con SwiftShader conservo ambos recorridos seleccionados; no justifica reemplazar los sondeos por otra politica. Esta correccion evita trabajo concreto del mapa y requiere su propia puerta local/remota; se conserva el bloqueo de publicacion y todos los presupuestos, sin rerunnear el HEAD anterior hasta verde.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-08-release-1`.

## v1.6.295 - 2026-10-07

- Etiquetas del mapa: renderMapLabels, hideMapLabels y clearMapLabels agrupan cambios sincronos de viewer.entities con el helper publico existente de Cesium. Crear, actualizar texto/posicion/font, ocultar, restaurar y retirar una vista entregan un unico aviso final de coleccion; labelEntities/hiddenLabelEntities quedan asignados antes de reanudar. Conserva horizonte, distancia, limites por dispositivo/zoom, identidad al ocultar/restaurar, retirada de obsoletas, colores, calidad y solicitudes de render. Mobile sigue iniciando sin nombres salvo preferencia explicita; una vista identica no escribe propiedades ni emite eventos.
- Evidencia comparable: la regresion roja con EntityCollection real entrego tres eventos por tres etiquetas nuevas frente a uno esperado; ahora una entrega incluye las tres altas y referencias finales. Prueba cambios de texto/posicion/font, ocultacion/restauracion, limpieza, ausencia de acumulacion, cero eventos sin cambios y suspension externa. map-labels deja de simular la coleccion y reutiliza las clases instaladas; se integra tambien en test:green-coding con deduplicacion ESM en startup. Conserva las pruebas de horizonte, antimeridiano, nombres tardios, preferencias y guardas 2D/transicion. test:startup y la regresion focalizada pasaron.
- Navegador: Chrome 155.0.8059.40 completo --map-labels-only en 28553 ms, en las dos paginas existentes desktop/mobile. Un observador temporal retirado con finally comprueba una entrega y vista final por ocultar/mostrar/limpiar/crear, conservando identidad al mostrar. Mantiene pruebas de pixeles reales del texto, primer nombre antes del indice, traduccion tardia, navegacion, cambio de hemisferio, viewport y 2D; capturas inspeccionadas. Sin paginas, esperas ni deadlines nuevos. Mobile emulado no acredita un telefono fisico.
- Green coding y costos: reduce entregas repetidas a consumidores de la coleccion de etiquetas, sin dependencia, cache, red, timer, precarga, polling, monitor o listener permanente nuevos. Reutiliza app-map-styles sin modificarlo; script.js pasa de 592876 a 593204 bytes (+328), countries_index sigue en 144225. Costo: callbacks y pares de suspension/reanudacion por accion, con finally y ownership anidado. No suprime definitionChanged individuales ni evita todo trabajo de atlas/shaders; un error puede dejar cambios parciales y no ofrece rollback. No demuestra ahorro energetico/CO2, mejores FPS ni menos renders GPU.
- Diagnostico y limites: la muestra anterior de release registro una tarea desktop de 263 ms. Una traza breve instrumentada del build v1.6.294 muestra trabajo de frames del motor (maximo RunTask 182,465 ms en esa traza), no reproduce exactamente los 263 ms ni atribuye su causa definitiva. No se usa como benchmark ni como evidencia de que este cambio los resuelva. El gate remoto de v1.6.294 [37646389870](https://github.com/milton2112/GeoRisk/actions/runs/37646389870) seguia en Full release check al preparar esta tanda; no es aprobacion ni publicacion. La puerta completa renueva medidas/fingerprint de la nueva revision sin ampliar presupuestos, quitar cobertura ni rerunnear codigo sin cambios hasta verde.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-07-release-4`.

## v1.6.294 - 2026-10-07

- Estilos del mapa: seleccion, limpieza, seleccion religiosa nativa y refresco de tema agrupan sus cambios sincronos con EntityCollection.suspendEvents/resumeEvents de Cesium. withEntityEventsSuspended vive en app-map-styles, reutiliza la coleccion activa y libera solo su propia suspension con finally, incluso ante errores/anidamiento. Los observadores reciben el modo y paises finales en vez de varias entregas intermedias; una firma/estilo sin cambios sigue siendo inerte. Sin coleccion activa conserva el callback existente. No cambia paises, datos, colores, ancho de borde, camara, calidad, foco, cierre mobile ni solicitudes de render.
- Bordes iniciales: CesiumCountryLayer construye la polyline nueva con su material final (alpha 1) y ancho final, sin asignarlos otra vez inmediatamente. Alpha 0.92 era un valor transitorio que el mismo metodo reemplazaba antes de mostrar el borde. Las polylines ya existentes conservan su ruta de actualizacion y la geometria/cache de posiciones no cambia. Reduce creaciones/asignaciones y avisos individuales inutiles durante la preparacion, sin usar campos privados de Cesium.
- Evidencia comparable: la regresion roja con las clases instaladas de Cesium emitio 24 eventos de coleccion para seis poligonos, frente a uno esperado; ahora una entrega contiene los seis cambios y estado final, cero agregados/retirados y cero entregas para el mismo estilo/firma. Comprueba 2D/3D, limpieza real, religion nativa, refresco de tema, suspension externa, callback fallido y cambios posteriores aun observables. Un borde nuevo recibe un solo aviso de inicializacion y mantiene color opaco, ancho y anillo cerrado. map-style-events se integra en green-coding/startup/pre-push sin nuevas dependencias ni retirar cobertura. test:green-coding y test:startup pasaron.
- Navegador: Chrome 155.0.8059.40 paso --green-only (7383 ms) y los recorridos desktop/mobile --journeys-only (12498/9272 ms). Las paginas existentes observan cinco transiciones reales de coleccion por modo: pais/continente/religion y limpieza, con una entrega final cada una; conservan comparacion de colores reales, identidad de materiales, cero notificaciones de relleno redundantes, clicks, fichas, busqueda y rankings. No agrega paginas, flujos, esperas, listeners permanentes ni modifica deadlines/calidad. Un intento previo combino filtros incompatibles y fue rechazado antes de abrir navegador; no se cuenta como aprobado. Mobile emulado no acredita un telefono fisico.
- Green coding y limites: evita entregas repetidas a consumidores de Cesium y escrituras de borde descartadas, sin cache, precarga, polling, timer, telemetria o red adicionales. Costo necesario: helper sincrono, pares de suspension/reanudacion y callbacks por accion; script.js pasa de 592502 a 592876 bytes (+374), app-map-styles de 1458 a 1708 (+250); countries_index permanece en 144225. No difiere eventos entre frames ni retiene la coleccion despues del callback. Agrupa collectionChanged, no todos los definitionChanged individuales; la seleccion religiosa conserva su reset anterior, y un error puede dejar cambios parciales, no ofrece rollback atomico. No demuestra ahorro energetico/CO2, mejora de FPS ni menos renders GPU. La puerta completa renueva mediciones/fingerprint sin ampliar presupuestos.
- Validacion remota: se priorizo el deadline de npm test de v1.6.292, que vencio en testBackgroundPanels tras 1201 s. El run de v1.6.293 [37640964534](https://github.com/milton2112/GeoRisk/actions/runs/37640964534), aun pendiente al comenzar esta tanda, termino aprobado durante la validacion local de v1.6.294: release-gate completo, sin merge ni deploy desde el PR. Sus medidas de FPS/long tasks tienen advertencias y un entorno distinto al local; un gate aprobado no acredita resolver definitivamente el tiempo de CI ni un mapa fluido en todo equipo. Este cambio elimina trabajo probado, pero requiere su propio gate remoto y main sigue protegido. No se rerunnea el codigo anterior hasta verde ni se cambia el limite de 20 minutos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-07-release-3`.

## v1.6.293 - 2026-10-07

- Curaduria de Altun Kupri/Pirde: sustituye la batalla sin fecha y con padre generico de Asia por un unico episodio del 20 de octubre de 2017, ligado solo a Irak. Reuters y AP documentan las fuerzas federales, peshmerga y control de la localidad; el comunicado peshmerga archivado en FARA acredita el alias/fecha y se identifica como fuente de parte, sin adoptar sus cifras ni su alegacion de intervencion irani. Conflicto kurdo-iraqui y operaciones federales en Kirkuk son agrupaciones descriptivas, no una operacion formal inventada. Mantiene confianza parcial, bajas militares desconocidas y ningun tratado de cierre; los 6 civiles muertos/15 heridos observados por AP en el hospital no son un total de bajas de la batalla ni se suman a los bandos. Historico califica este episodio, no las relaciones actuales entre Bagdad y Erbil. Raw y fuentes originales se conservan.
- Consistencia: el batch interno actualiza full, perfil IRQ, fragmento profundo e indices de conflicto/timeline/peso; la comparacion semantica contra HEAD encuentra solo IRQ y un detalle nuevo, sin cambiar detalles anteriores. Alias exactos de Pirde y del titulo ingles resuelven el mismo episodio. Las jerarquias provisionales bajan de 14 a 13, conflictos sin fecha de 80 a 79; el indice fechado suma uno (1919) y timeline uno (3276), con 1999 conflictos unicos sin duplicados. No se inventan fechas para los 13 padres todavia pendientes.
- UX de nombres: cleanConflictName conserva el alias/lugar en sufijos del tipo (Pirde, 2017) o (Arkansas, 1863) al quitar el anio para el periodo separado. Mantiene la limpieza de sufijos exclusivamente cronologicos y fechas completas anteriores. Evita perder el alias visible sin repetir el anio. Una regresion roja del codigo real reprodujo esa perdida; ahora comprueba alias, localidad, fechas puras y titulo final.
- Evidencia focalizada: test:conflict-autofix, test:data-language, validate:data y conflict-modal-lifecycle pasaron. El nuevo caso comprueba unicidad, fecha, jerarquia, participantes no genericos, desconocido distinto de cero, cifras civiles calificadas, tres fuentes y consistencia full/lazy/ligera. Chrome 155.0.8059.40 completo --conflict-curation-only en 14043 ms usando las dos paginas existentes: submit nativo de Pirde, solo IRQ marcado, cero detalle al buscar, tres fuentes al abrir, una solicitud de fragmento al reabrir y notas sin desborde. Captura mobile inspeccionada; no acredita un telefono fisico. La primera fixture busco el nombre dentro de un boton generico; se corrigio su selector contra el renderer real. Despues expuso la perdida del alias, reparada con regresion, sin ampliar deadlines, eliminar assertions ni sumar paginas/flujos.
- Green coding y costos: usa los generadores/modulos existentes; no agrega dependencia, cache, monitor, timer, listener, telemetria ni precarga. script.js crece 131 bytes (592371 a 592502) por una comprobacion de sufijo por nombre mostrado; app-conflict-aliases diferido crece 220 bytes, IRQ 96, indice de conflictos 229 y timeline 141. countries_index queda en 144225 bytes. Un fragmento necesario de 3610 bytes contiene la evidencia bajo demanda; no se empaquetan ni consultan documentos fuente automaticamente. Sin ahorro energetico/CO2 o mejora de FPS inferidos. La puerta completa renueva medidas y fingerprint de esta revision con los umbrales vigentes.
- Limite remoto pendiente: el gate anterior de v1.6.292 fallo por el deadline global de npm test (1201 s), durante testBackgroundPanels, despues de completar los flujos anteriores; [run 37633515973](https://github.com/milton2112/GeoRisk/actions/runs/37633515973). Historial de secretos, dependencias, presupuestos y datos habian pasado. No es un gate aprobado ni demuestra una falla de datos; tampoco este caso focalizado resuelve el tiempo de CI. Conserva el bloqueo de publicacion, limite de 20 minutos y proteccion de main; no se reintenta el run fallido hasta verde ni se crea un tag en la rama de PR.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-07-release-2`.

## v1.6.292 - 2026-10-07

- Arranque suficiente: loadDeferredDataEnhancements conserva el suplemento publico de politica/historia/inflacion/poblacion, pero ya no prepara el indice avanzado ni pide aliases de conflictos sin uso. Retira scheduleConflictAliasesLoad, su callback idle/timeout y las llamadas duplicadas de estadisticas previas al suplemento. La primera consulta/sugerencia avanzada conserva ensureSearchIndexReady; paises exactos siguen usando el indice critico. Ficha militar y detalles de conflictos conservan sus esperas explicitas de aliases y guards de ownership. No cambia datos, fuentes, formulas, estilos, modo inicial, suavizado ni calidad del mapa.
- Rankings: refreshGlobalStats no programa un batch cuando el panel esta cerrado; invalida su marca de listo para que la proxima apertura muestre datos actuales. Un panel abierto sigue actualizandose al completar el suplemento. El cierre nativo mobile corregido en v1.6.291 sigue siendo el criterio de estado; no se agrega listener ni polling para observar CSS/visibilidad.
- Evidencia comparable de comportamiento: la regresion roja del codigo real construyo un indice no solicitado durante el refresco de fondo (1 frente a 0 esperado); ahora cero indices y cero solicitudes de aliases, tanto cerrado como abierto, manteniendo una carga del suplemento compartida por consumidores concurrentes y reutilizada al terminar. El refresco cerrado agenda cero batches nuevos y marca pendiente para reabrir; abierto conserva un refresco. Los callbacks ya programados conservan su guard de panel cerrado, no se cancelan sincronicamente por este cambio. startup-on-demand se integra en green-coding/startup/pre-push con ESM deduplicado, sin quitar cobertura ni ampliar limites. Las pruebas existentes de busqueda mantienen todos los aliases criticos y primera consulta de categorias.
- Navegador: Chrome 155.0.8059.40 local paso --panels-only (7898 ms) y --conflict-curation-only (13305 ms), reutilizando las paginas desktop/mobile existentes. El suplemento real se solicita una sola vez, sin import de busqueda/aliases ni construccion del indice/batches cerrados; despues las consultas de continente/religion construyen el indice al primer uso y reutilizan un unico import. La ficha militar, fallos/reintentos de curaduria, detalles por fragmento y respuestas tardias conservan todas sus assertions y fuentes. No agrega paginas, flujos o esperas largas; mobile emulado no es un telefono fisico.
- Green coding y limites: evita un precalculo, una solicitud potencial de app-conflict-aliases.js (30406 bytes sin comprimir) y callbacks/batches descartados; el archivo sigue disponible en repo/build bajo demanda. script.js baja de 592696 a 592371 bytes (-325), sin nuevas dependencias, globals, cache, listeners, timers o telemetria. Costo: la primera busqueda avanzada construye su indice al pedirlo y la primera seccion/conflicto descarga sus aliases; ambas vias ya tenian sus garantias explicitas. Se mantiene el suplemento de fondo para no alterar categorias/fallbacks existentes, por lo que no se afirma eliminar toda carga opcional. No demuestra ahorro energetico/CO2 ni mejora de FPS.
- Diagnostico y publicacion: v1.6.291 aprobo el gate remoto en [37515804113](https://github.com/milton2112/GeoRisk/actions/runs/37515804113), sin merge/deploy desde la rama. Una traza corta con CPU sampling del build anterior identifica el mayor bloqueo antes de disponibilidad en el getContext WebGL nativo (585,9 ms instrumentados) y otros costos del motor; no es benchmark ni prueba de que esta correccion los resuelva. Chrome local cambio de 155.0.8059.27 a .40, por lo que las muestras anteriores de 327 ms/15,2 FPS no son un A/B equivalente. La puerta completa renueva medidas/fingerprint de esta revision y conserva todos los umbrales, sin reintentos hasta verde.
- Verificacion interrumpida: la primera puerta completa paso npm test, offline, visual, validacion de datos, dependencias e historial, pero no termino performance:snapshot. Windows registro suspension/reanudacion durante esa muestra; el deadline vencio con 2656 s transcurridos y taskkill devolvio 128 sin poder confirmar la limpieza del arbol. La inspeccion posterior no encontro procesos propios de esa corrida. No se cuenta como gate aprobado ni como medicion completa. Se repite la puerta tras la reanudacion, sin ampliar deadlines, relajar presupuestos, modificar la politica de energia ni ocultar el error de limpieza.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-07-release-1`.

## v1.6.291 - 2026-10-06

- Busqueda: las consultas avanzadas comprueban el resultado del modulo antes de construir el indice. Fallar/vencer la espera conserva la vista anterior, sin falso mensaje de pais inexistente ni seleccion tardia. Un contador de solicitud, el texto capturado, el propietario de ficha y la visibilidad descartan continuaciones obsoletas despues de esperar el modulo o el indice publico de conflictos. Una consulta vacia invalida la anterior. Los paises exactos usan los aliases del indice critico existente antes de esperar al modulo avanzado; no agrega otro indice ni descarga para resolverlos. El autocomplete puede solicitar el modulo al escribir/enfocar, y abrir la ficha sigue requiriendo sus propios modulos/datos; no se promete offline completo.
- Noticias: false del cargador, incluso con una API global disponible tarde, corta la consulta externa y muestra el fallback existente con Reintentar/busqueda externa sin spinner activo. El callback de apertura tampoco vuelve a escanear el hub tras fallo. Conserva ownership, abort, cache acotado, offline/Save-Data y reintento explicito; no agrega consultas automaticas ni cambia proveedor/datos.
- Rankings: no pide el modulo con panel cerrado/pagina oculta y vuelve a comprobar esas condiciones despues de la espera. Un booleano distingue tablas avanzadas realmente renderizadas de batches generales completados; reabrir recupera las tablas pendientes y reutiliza un modulo tardio exitoso. En mobile, cerrar el contenedor ahora tambien cierra el details nativo de Rankings, igual que el toolbar: antes desaparecia visualmente pero seguia marcado abierto y calculando. No cambia formulas, filtros, calidad del mapa ni datasets.
- Evidencia: regresiones rojas del codigo real detectaron construccion de indice despues de fallo de busqueda, consulta de noticias despues de fallo del modulo y descarga de rankings estando cerrado. Ahora cero en esos escenarios; recuperacion explicita conserva seleccion/consulta/seis rankings. Pruebas de busqueda cubren todos los aliases criticos del dataset contra el resolver real, cero cargas/builds para paises exactos, ultimo submit, texto editado, ficha reemplazada, ocultacion, consulta vacia y conflicto tardio. Noticias conserva idiomas, abort/caches/deadlines y rechazo de respuestas obsoletas. Background panels prueba cierre nativo mobile sin afectar desktop. Integradas en las puertas existentes sin reducir assertions/presupuestos.
- Navegador: Chrome 155 local paso los recorridos existentes --deferred-only (8223 ms), --news-only (7409 ms) y --panels-only (8255 ms), en desktop y mobile emulado. Imports reales interrumpidos/retenidos, reintentos por teclado, pais basico mientras el modulo avanzado espera, rechazo de seleccion tardia, cero consulta externa tras fallos y cero renders avanzados al cerrar; reapertura completa seis tablas con una sola descarga. Mantiene los 27 flujos, paginas y deadlines, sin nuevas esperas largas. La prueba mobile primero expuso el cierre nativo incorrecto y paso tras corregirlo; un intento de noticias apunto al nombre equivocado del modulo y se reparo la ruta de la fixture. Captura de fallback mobile inspeccionada con controles visibles. Las noticias externas son fixtures de prueba; no verifican disponibilidad del proveedor real ni un telefono fisico.
- Green coding y limites: evita trabajo de indice, red externa, calculos y DOM descartados; sin nuevas dependencias, precarga, listener, timer, polling, persistencia o cache. Costo: dos escalares de estado, comprobaciones por accion y sincronizacion de un details al cerrar mobile; script.js pasa de 591560 a 592696 bytes (+1136). El propietario de ficha tambien puede invalidar una consulta avanzada por un refresco automatico; el texto queda para reintentar. Los guards observan visibilidad al iniciar/continuar, no todo ciclo oculto-visible intermedio. No se afirma ahorro energetico/CO2, mejora de FPS ni solucion completa del arranque. La puerta completa debe renovar medidas/fingerprint de esta revision sin ampliar limites.
- Primer gate local: critical-flows conservaba una assertion textual que exigia ensureSearchIndexReady dentro de 140 caracteres del inicio de searchMap; fallo antes de la E2E completa y no se cuenta como aprobacion. Startup y critical-flows ahora comprueban la funcion completa delimitada por searchByQuery y el guard literal inmediatamente anterior al indice. Conserva las pruebas de primera consulta de categorias/religiones y las nuevas regresiones de comportamiento; no amplia presupuestos/deadlines ni permite builds tras fallo/inactividad. La puerta completa vuelve a validar este codigo actualizado.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-06-release-7`.

## v1.6.290 - 2026-10-06

- Quiz contra reloj: reiniciar despeja el intervalo anterior antes de reemplazar quizState; cada tick comprueba identidad de partida e ID, por lo que un callback ya encolado no consume tiempo de una partida nueva o reanudada. Unicamente una pregunta actual no respondida en modo timed, con hub abierto y documento visible, mantiene un intervalo de 1 s. Cerrar/ocultar lo retira; al volver conserva pregunta, puntaje y segundos restantes, sin generar otra pregunta ni renovar el presupuesto. Preguntas respondidas/ausentes y los otros modos no crean contador. Cambiar explicitamente a timed inicia el presupuesto actual; salir de ese modo lo detiene.
- Arranque tardio del quiz: comprueba el resultado del modulo, captura los ajustes antes de esperar e invalida peticiones pendientes despues de reinicio, cambio de opciones, cierre, ocultacion o un arranque mas nuevo. No descarga el modulo ni genera preguntas ante un inicio ya cerrado/oculto, y no calcula/renderiza la siguiente pregunta en ese contexto. Un fallo conserva la partida anterior; un modulo que llega tarde se reutiliza al pedir una partida nueva, sin replay de la accion cancelada ni retry automatico.
- Estados y revision: elimina la invitacion a iniciar cuando ya hay pregunta activa; distingue partida inactiva de puntaje 0/0. Practica, examen y docente dejan de figurar como clasico en la metadata, en ambos idiomas. Conserva la respuesta elegida solo en la pregunta actual para reconstruir opciones deshabilitadas y colores correcto/seleccion incorrecta al reabrir o actualizar; mantiene feedback, siguiente y escaping de texto/atributos. No altera formulas de puntaje, seleccion/generacion de preguntas, datos, estilos o calidad del mapa, ni afirma completar las reglas de todos los modos educativos.
- Evidencia focalizada: la regresion roja del codigo real encontro dos intervalos tras dos inicios y ausencia de la respuesta elegida para el repaint. Ahora uno durante uso y cero al cerrar/ocultar/respondida/vacia/reiniciada. Fixtures prueban pausas y resume sin renovar tiempo, callbacks de estado/ID antiguos, 25/18/12 s por dificultad, todos los modos sin tiempo, cancelaciones durante carga, ultimo arranque vigente, fallo que conserva partida, un unico error por expiracion y cero trabajo inactivo. Regressiones de renderer cubren idiomas, puntaje activo, nombres de modos, opciones respondidas bloqueadas/coloreadas, modo heredado/prototipo y escaping. Integradas en green-coding/startup/pre-push y compare-quiz. Chrome 155 completo --deferred-only y --panels-only en 6719/8510 ms: desconexion/import retenido reales, inicio por teclado, cierre antes de respuesta con banco/timers en cero, reapertura explicita, intervalos nativos observados, callbacks/visibilidad simulados, reinicio, pausa, opciones bloqueadas, controles y capturas desktop/mobile. Conserva las paginas/27 flujos/deadlines; no agrega sleeps de 25 s ni acredita un telefono fisico.
- Green coding y limites: evita intervalos huerfanos, DOM periodico oculto y construccion de banco/preguntas canceladas. Costo: un contador escalar de ownership, un listener de visibilidad durante la vida de la pagina, dos comparaciones por tick activo y una respuesta en la pregunta actual; sin dependencias, red nueva inicial, observer, cache nuevo, polling de fondo ni persistencia. script.js agrega 1203 bytes (589550 a 590753) y app-quiz-ui diferido 904 (12766 a 13670), incluyendo la tabla fija de cuatro nombres que se reutiliza. Los timers pausables cuentan segundos enteros de uso, no tiempo de pared; el event loop/throttling puede retrasar ticks y no se detecta toda oclusion CSS/modal. No infiere ahorro energetico/CO2 ni mejora de FPS por estos contadores. La puerta completa renueva el fingerprint sin ampliar presupuestos o eliminar cobertura.
- Fichas fallidas: rerenderCurrentPanel ya no convierte un refresco automatico de un perfil de indice en otra descarga/reintento. Conserva el propietario de la solicitud pendiente y, en el mismo idioma, el DOM y foco del boton de reintento. Cambiar idioma reconstruye unicamente el skeleton/error local usando el mapa existente de promesas; no avanza el token ni solicita datos. Abrir/reintentar explicitamente conserva la recuperacion con cache reload y los perfiles completos siguen actualizandose y reutilizandose. Costo necesario: una marca de idioma en el estado actual y 807 bytes en script.js, que queda en 591560; sin timer, listener, dependencia, precarga o cache nuevos. Cambiar el idioma puede reemplazar el boton, pero el refresco automatico sin cambios no lo hace. No altera datos ni demuestra ahorro energetico/CO2.
- Evidencia de fichas: CI de v1.6.289 (fcafcf54) fallo una assertion real en testCountryDataRecovery: tres solicitudes ARG donde se exigian dos; no fue timeout y no aprobo ni publico esa version. La fixture del codigo real reprodujo una solicitud adicional por refresco automatico (2 frente a 1 esperado). Ahora ese refresco hace cero solicitudes y cero escrituras de DOM, conserva el token tanto pendiente como fallido y traduce sin red; un reintento explicito sigue dando dos solicitudes totales. Chrome 155 paso --country-data-only en 11977 ms con ambas paginas existentes: error 503, traduccion ES/EN, identidad/foco del boton, request pendiente, recuperacion por teclado, respuesta tardia al cerrar y conflictos/ownership previos conservados. Startup comprueba el setTimeout(0) sobre la funcion completa en vez de un corte textual de 1500 caracteres; prohibe requestAnimationFrame y conserva la prueba de comportamiento y todos los presupuestos. Se interrumpio la puerta local en curso para corregir este hallazgo; no se cuenta como aprobacion. La puerta completa y CI deben validar la nueva revision sin ampliar limites o reintentar el codigo anterior hasta verde. Referencia: [gate v1.6.289 fallido](https://github.com/milton2112/GeoRisk/actions/runs/37504292865).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-06-release-6`.

## v1.6.289 - 2026-10-06

- Modulos pendientes: la interfaz limita a 20 s la espera compartida de un modulo diferido y devuelve false con aviso/reintento explicito, sin cancelar import(), iniciar otra URL o consumir un intento de red. Un reintento se une a la misma descarga aun pendiente; un exito tardio actualiza/reutiliza la API sin repetir la accion vencida. Exito, fallo y vencimiento liberan el timer y el callback de espera; cargas exitosas reutilizadas no crean timers. Las URL de retry siguen limitadas a dos variantes despues de fallos reales y los fallos de codigo siguen requiriendo recarga.
- Corrige un ciclo de busqueda: renderSuggestions comprobo tarde el fallo de su modulo y se llamaba otra vez, incluso tras agotar las variantes permitidas. Ahora el resultado false corta esa continuacion y evita construir el indice o reintentar automaticamente. Exportar/compartir tambien comprueba false antes de leer globals que pudieron aparecer tarde, para no ejecutar una accion cuya espera ya vencio. No modifica datos, formulas, estilos, calidad del mapa ni los guards de ownership existentes.
- Evidencia focalizada: dos regresiones rojas del codigo real detectaron cero deadlines y reconstruccion/recursion de sugerencias tras fallo. El reloj simulado comprueba 19999/20000 ms, consumidores concurrentes, modulos independientes, reintentos explicitos repetidos sin acumular handlers, callbacks obsoletos, exito/fallo tardios, idiomas, arranque sin toast, limites de URL y cero timers finales. Export view context conserva todas sus pruebas de identidad/seleccion y rechaza el false aun con API presente. test:startup paso. Chrome 155 completo --deferred-only en 5666 ms: desconexion real inicial, callback de deadline real sobre la descarga retenida, recuperacion por teclado, mismo import pendiente, cero compartir tardio en desktop y una accion explicita valida en mobile. Reutiliza ambas paginas y no agrega sleeps, flujos o deadlines; simular ese callback no demuestra un timeout de red real ni valida un telefono fisico.
- Green coding y limites: evita el ciclo de CPU de busqueda, trabajo de exportacion obsoleto y esperas/handlers retenidos indefinidamente por la interfaz; sin polling, precarga, listeners, dependencias, persistencia o red adicional al inicio. Costo necesario: un timer por modulo con consumidores esperando y un mapa transitorio limitado a los 14 nombres registrados; cada descarga nativa mantiene un unico callback actual, no una lista de esperas vencidas. script.js agrega 1520 bytes (588030 a 589550). No se puede cancelar import() ni garantizar puntualidad con event loop bloqueado/timers limitados en background; una UI de arranque requerida vencida sigue necesitando recarga. No acredita ahorro energetico/CO2 ni resuelve todas las esperas de fetch/captura. La puerta completa renueva el fingerprint sin ampliar presupuestos o eliminar cobertura.
- Validacion remota anterior: el gate de 78aa960f completo tests, mediciones y reconstruccion/verificacion del artefacto Pages en [37496111686](https://github.com/milton2112/GeoRisk/actions/runs/37496111686), sin deploy por ser una rama de PR. Un run aprobado no demuestra resolver todos los timeouts ni equipara Chromium/SwiftShader Linux a Chrome local; cada nueva revision requiere su propia puerta remota.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-06-release-5`.

## v1.6.288 - 2026-10-06

- Ficha ante falla de modulos: renderCountry comprueba los resultados de carga de countryPanel y timelineConflicts antes de cambiar el store/propietario, crear skeletons o descargar el detalle del pais. Un fallo conserva HTML, estado y visibilidad de la vista anterior, sin publicar una ficha vacia ni llamar builders ausentes. Mantiene el guard de token y los avisos/reintentos explicitos existentes del cargador; no agrega retry automatico ni oculta fallos de codigo agotados.
- Evidencia de ficha: la regresion roja del codigo real registro una descarga de pais tras fallo de su modulo; ahora cero. Prueba cada hermano y ambos fallidos con modal abierto/cerrado, estado previo intacto, cero escrituras de store/timers y recuperacion explicita con una descarga valida. Los mocks exitosos devuelven true, igual que el cargador real; conserva las carreras de modulo/alias, cierre, sustitucion de pais/grupo y fallbacks anteriores. test:green-coding y test:startup pasaron. Chrome verifico en las dos paginas existentes una desconexion real de countryPanel en desktop y timelineConflicts en mobile: aviso visible, ningun detalle anticipado, vista anterior intacta, pais resaltado, retry por teclado con la unica variante retry=1, hermano exitoso reutilizado y toda la recuperacion de datos/secciones original (15354 ms). No agrega paginas, flujos o deadlines ni acredita un telefono fisico.
- Green coding de ficha: evita CPU de builders y red/datos retenidos de una ficha que no puede mostrarse, sin precarga, polling, timers, caches, dependencias, listeners o telemetria cliente nuevos. Costo: consultar los dos booleanos ya devueltos por Promise.all y 63 bytes de script.js (587967 a 588030); sin cambios visuales, formulas, fuentes o datasets. Las esperas ESM colgadas siguen pendientes de una politica propia y la medicion Linux/CI no se equipara a Chrome local. No se infiere ahorro energetico/CO2 ni solucion del timeout remoto a partir de esta correccion; se mantiene la puerta completa para el nuevo fingerprint.
- Prioridad de validacion: v1.6.287 (d83e74ad) volvio a agotar npm test a los 1201 s en [37477107212](https://github.com/milton2112/GeoRisk/actions/runs/37477107212). Las 25 rutas focalizadas finalizaron sin assertion fallida; desktop journey comenzo 18 s antes del corte y mobile journey no se ejecuto. No hay release remota aprobada ni deploy de esta revision. No se repite ese run, amplian plazos o elimina cobertura.
- Eficiencia de pruebas de clic: usa los limites ya guardados de la capa activa, sin recorrer todos sus poligonos en cada intento/foco. En 3D reutiliza la comprobacion de horizonte de las etiquetas para puntos tapados por el globo visible; en 2D no aplica ese descarte. Rechaza puntos fuera del canvas antes de pedir render/pick. Conserva verificacion real de entidad, clics de mouse, los mismos reintentos/esperas, calidad y 27 recorridos; reemplazar la capa consulta sus limites nuevos, sin otro cache. No modifica codigo cliente, datos, fuentes, seguridad ni stamp/version de la app por un cambio interno.
- Evidencia focalizada: la regresion roja del helper real registro un recorrido geometrico innecesario en un candidato valido; ahora cero. La VM usa matematica nativa de Cesium y prueba 2D/3D, limites reemplazados/ausentes, canvas vacio, margenes, NaN/infinito, puntos detras del globo, globo oculto y picks de otro pais. Los candidatos invalidos conservan los 20 intentos/250 ms pero generan cero picks/renders; los visibles siguen requiriendo pick. Chrome local completo los recorridos desktop/mobile en 13255/9477 ms; no es una comparacion antes/despues ni acredita un telefono real o el tiempo del runner Linux.
- Diagnostico y green coding: navigation y readiness wait informan tiempos en sus limites existentes, perfil por ancho y requisito de tiles, sin muestreo/polling adicional. Evita CPU geometrica y consultas GPU sin candidato visible, sin dependencias, red o almacenamiento cliente, cache persistente o cambios de assets iniciales. Costo de tooling: una regresion pequena en memoria y dos lineas de log por pagina lista, sin archivos nuevos de telemetria. Los contadores y tiempos no prueban ahorro energetico/CO2 ni que el timeout global este resuelto; la puerta completa y un nuevo HEAD remoto deben validarse antes de publicar.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-06-release-4`.

## v1.6.287 - 2026-10-06

- Bloqueo remoto previo: v1.6.286 (5a1e5394) agoto el limite de npm test a los 1201 s durante desktop journey en [37472689877](https://github.com/milton2112/GeoRisk/actions/runs/37472689877). El log muestra las rutas focalizadas completadas sin assertion fallida anterior, pero no los recorridos finales ni el gate completo; el deploy/artefacto publico se omitio. No se reintenta ese run, aumentan plazos ni omite cobertura. Este fix de espera de curaduria no demuestra resolver el tiempo global de CI; la publicacion requiere aprobar el nuevo HEAD.
- Cargas colgadas: loadScriptOnce limita a 20 s la espera de cada consumidor pendiente, usando la misma salida de error que ya ofrece reintento explicito. Exito, error, timeout y fallo sincrono de insercion limpian ambos listeners y el deadline; APIs/scripts listos no crean timers. Conserva una sola etiqueta por carga concurrente, datos parciales no aplicados y reutilizacion del hermano cargado. No reintenta automaticamente ni modifica datos, filtros, formulas, estilos o calidad del mapa. Las librerias de exportacion ya tienen su propio timeout de 15 s y no se modifican.
- Reintento seguro: quitar un script no garantiza impedir su ejecucion tardia; la curaduria dejaba constantes en el scope global. Una regresion roja al ejecutar dos veces el archivo real produjo SyntaxError por EXTRA_CONFLICT_DETAIL_OVERRIDES redeclarado. Curaduria, reglas y UI de rendimiento conservan sus APIs publicas en scopes privados con guarda de API existente: la segunda evaluacion no recrea tablas ni reemplaza las referencias ya publicadas. Fuente del limite de cancelacion: [modelo de procesamiento de scripts, WHATWG](https://html.spec.whatwg.org/multipage/scripting.html#script-processing-model).
- Evidencia focalizada: la regresion inicial roja no encontraba deadlines para dos consumidores de una descarga pendiente. El reloj simulado verifica 19999/20000 ms, dos rechazos, cero listeners/deadlines, ausencia de retry automatico, exito antes del limite, fallo parcial y recuperacion del hermano pendiente. Reevalua tambien los tres archivos reales y comprueba identidad de APIs/datos/funciones. test:startup paso. Chrome 155 completo el flujo de curaduria desktop/mobile en 18018 ms: conserva el fallo de red desktop y simula el callback real del deadline mobile sobre una descarga retenida, con aviso, foco/reintento por teclado y cero deadlines finales. No agrega paginas, flujos ni sleeps de 20 s al gate; el reloj simulado no acredita un timeout de red real ni un telefono fisico.
- Green coding y limites: evita espera indefinida y retencion de listeners por el cargador, sin polling, dependencias, caches, precargas ni red adicional al inicio. Costo necesario: un timer transitorio por consumidor pendiente, dos wrappers privados y tres guardas en assets diferidos; script.js agrega 73 bytes (587894 a 587967). Retirar la etiqueta no demuestra cancelar la transferencia/parseo; el event loop y la limitacion de timers en background pueden posponer el aviso. La traza mobile breve encontro trabajo de Cesium y layout antes de disponibilidad, sin layout posterior; no se atribuye su costo a este fix ni se afirma mejorar FPS, energia o CO2. Los imports ESM siguen su politica existente; este cambio no limita todos los cargadores. La puerta completa debe renovar la evidencia del fingerprint actual, sin elevar budgets/deadlines.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-06-release-3`.

## v1.6.286 - 2026-10-06

- Controles tematicos: getUniqueDisplayLabels reutiliza compareSpanishText del runtime con un unico Intl.Collator privado, locale es y opciones predeterminadas, creado solo al comparar dos etiquetas. Conserva reparacion de texto, preferencia de grafia, deduplicacion normalizada, orden estable y fallback nativo sin runtime/Collator; listas vacias o de una etiqueta no construyen nada. No cambia traducciones, valores de filtros, datos, formulas ni calidad visual. La reutilizacion de un Collator sigue la [recomendacion de MDN para ordenar listas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare).
- Evidencia: una traza movil emulada de cinco segundos posteriores a disponibilidad, con muestreo CPU, senalo el callback de ordenacion en script.js con 36 ms propios; el renderer y layout siguieron concentrando otras tareas. Es diagnostico instrumentado, no benchmark de release ni atribucion de todo el bloqueo a etiquetas. La regresion inicial roja del codigo real registro 2453 llamadas a localeCompare en la fixture; ahora cero llamadas a ese metodo y un Collator, manteniendo las comparaciones necesarias y la salida identica. Cubre grupos del indice real, tildes, mayusculas, caracteres combinados, duplicados, entradas vacias y fallback sin API. Reordenaciones posteriores no crean otra instancia; integrada en green-coding/startup/pre-push/npm test.
- Chrome 155 local verifico las seis listas tematicas renderizadas y su orden/deduplicacion, ademas de un solo constructor compartido con una ordenacion posterior, dentro del flujo green-coding existente (7846 ms). Los recorridos mobile verifican tambien esas listas; no se agregan paginas, flujos ni plazos. La puerta completa debe renovar auditorias, recorridos y muestra del fingerprint actual; esta comprobacion focalizada no la reemplaza ni acredita un telefono fisico.
- Green coding: evita configurar repetidamente la misma ordenacion localizada, sin dependencias, descargas, precarga, listeners, timers, polling o cache por valores/listas. Costo: una instancia nativa retenida al usarse y 351 bytes iniciales adicionales (script.js +47 a 587894; app-runtime.js +304 a 4339), conservando presupuestos. No demuestra resolver el congelamiento inicial, mejorar FPS/tiempo total ni ahorrar energia/CO2; permanecen otras ordenaciones no modificadas y los costos del renderer. Los colores, resolucion, suavizado y preferencias de ahorro/movimiento no cambian.
- Validacion remota previa: el HEAD 5f55f5e8 de v1.6.285 aprobo la puerta completa y el artefacto Pages en [37465274731](https://github.com/milton2112/GeoRisk/actions/runs/37465274731), sin aumentar deadlines ni reintentar hasta verde. Su benchmark CI independiente siguio mostrando 6,8/2,0 FPS activos y tareas maximas de 294/568 ms: aprobado no significa rendimiento resuelto. El deploy desde la rama se omitio; no se afirma que ese resultado apruebe esta siguiente revision ni que la URL publica ya la tenga.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-06-release-2`.

## v1.6.285 - 2026-10-06

- Cierre local: la primera puerta completa fallo por EPERM al renombrar el checkpoint dentro de OneDrive, antes de ejecutar el flujo de reposo; ocho rutas previas habian pasado. No se oculta ese intento ni se atribuye a una assertion del mapa. El guardado reutiliza retryFileOperation solo para el reemplazo atomico: tres intentos, esperas de 40/80 ms para errores reconocidos y cero esperas en el camino sano. No borra el reporte anterior, vuelve a escribir el cuerpo, repite pruebas ni eleva deadlines; errores persistentes/no recuperables siguen bloqueando. Regresiones deterministas verifican recuperacion EPERM/EBUSY, limites, un solo task, error original, archivo previo intacto y fallo al persistir el estado final sin publicar passed. Costo excepcional: hasta 120 ms de espera por checkpoint bloqueado, sin polling continuo, archivos acumulados, dependencias nuevas o cambios cliente. No garantiza recuperacion de todo bloqueo ni ahorro energetico; la nueva puerta debe ejecutar toda la cobertura sobre esta correccion.
- CI previa del diagnostico (7b46f6b3): la ejecucion 37460807084 termino por timeout global de npm test a los 1201 s durante test:country-matching, sin assertion fallida anterior. Sus 27 rutas de navegador y offline habian pasado; el checkpoint de esa suite no aprueba una release incompleta. Cache E2E: 1783 respuestas/19686571 bytes reutilizados, 194 entradas/2109513 bytes y cero lecturas pendientes. No se cancelo ni reintento esa ejecucion, ni se elevan limites; el margen del runner sigue siendo un bloqueo de publicacion, no un problema demostrado como resuelto por los cambios de materiales. Referencia: [gate fallido completo](https://github.com/milton2112/GeoRisk/actions/runs/37460807084).
- Corrige resaltados solapados del mapa: cambiar de continente/religion a un pais ya incluido (o de pais a grupo) podia conservar el estilo de seleccion anterior hasta un refresco posterior. updateLayerSelection aplica directamente el estilo final a cada capa seleccionada; setStyle ya evita escrituras si su firma no cambia. Conserva altas, bajas, territorios vinculados, seleccion vacia/duplicada y restauracion del tema al deseleccionar, sin cambiar colores, grosor, suavizado, resolucion, datos ni formulas.
- Evita el doble pintado de seleccionados en refreshCountryStyles: un Set temporal de las referencias seleccionadas excluye su estilo base no utilizado y mantiene el pase final existente de resaltados, incluido su contrato con referencias externas al mapa. Conserva la firma de invalidacion, el guard de navegacion 3D y el pedido explicito de render. Regresiones rojas del codigo real en VM reprodujeron el estilo heredado en 2D y 160 reemplazos de material en un refresco sin cambios con 80 paises seleccionados; ahora cero, con 40 calculos de tema para los otros 40 paises de la fixture. Cubren 2D/3D, los tres modos, misma firma, revision nueva, vacios, duplicados y cambios de estilo dentro del mismo modo. La E2E observa colores reales, identidad del material y notificaciones de PolygonGraphics en paginas ya existentes desktop/mobile emulado, sin sustituir clics reales ni aumentar deadlines.
- Verificacion focalizada: Chrome 155.0.8059.27 local paso green-only (7423 ms) y los recorridos existentes desktop/mobile (12864/9361 ms). Cesium real verifico colores de relleno/borde en ambos modos 2D/3D y cero notificaciones redundantes de PolygonGraphics, conservando la identidad del material tras un refresco ejecutado sin cambios. Capturas inspeccionadas en 1440 px/3D y 390 px/2D muestran mapa no vacio y el pais seleccionado visible. Son pruebas focalizadas y mobile emulado, no la puerta completa ni un telefono fisico.
- Green coding: corrige una indicacion visual incorrecta y elimina preparacion/asignaciones/notificaciones de materiales descartados; no demuestra por si sola una mejora de FPS, menos trabajo GPU o ahorro energetico/CO2. Retira el Set anterior de seleccion y usa uno temporal solo durante un refresco, acotado a las referencias ya seleccionadas. Costo necesario: las selecciones solapadas consultan la firma existente para conservar el estilo vigente; script.js pasa de 587835 a 587847 bytes (+12), sin dependencias, globals, timers, polling, caches, listeners o red nuevos en la app. Las regresiones son internas y las capturas temporales; mobile emulado no sustituye un telefono real. La puerta completa conserva presupuestos y registra una muestra fresca del fingerprint de esta release.
- Evidencia remota previa: el gate de 072970de termino correctamente en la ejecucion 37457255933, con npm test completo en unos 1027 s dentro del mismo limite de 1200 s y 1713 respuestas de teselas reales/18794919 bytes reutilizados. No es un A/B equivalente ni garantiza futuros plazos. Su benchmark separado del cache E2E siguio mostrando 4,6/1,3 FPS y tareas de 365/864 ms; el rendimiento del runner no se da por resuelto. La validacion de este cambio de runtime es independiente de aquel resultado. Referencia: [gate verificado](https://github.com/milton2112/GeoRisk/actions/runs/37457255933).
- Diagnostico de release: la E2E guarda un checkpoint JSON de la ejecucion actual con scope (completa, focalizada o solo recorridos), navegador efectivo, timestamps, run/SHA de GitHub, rutas pendientes/en curso/fallidas/aprobadas y duraciones monotonicamente medidas. Reemplaza el reporte anterior al iniciar, registra la ruta antes de ejecutarla y solo declara exito tras completar todo el plan y cerrar recursos. Un timeout/corte abrupto conserva el ultimo checkpoint running, no se convierte en una aprobacion ni se inventa una causa. El upload existente de reports lo incluye incluso tras un gate fallido; es diagnostico de esta suite, no reemplaza release:check ni certifica FPS/curaduria.
- Green coding del diagnostico: un unico archivo interno sobrescrito en los cambios de estado, sin polling, señales interceptadas, procesos, navegadores, pruebas de mapa ni descargas adicionales. Plan acotado a 64 rutas y errores a 1000 caracteres; no acumula snapshots y queda fuera de Git, build y precache. Conserva todas las assertions y deadlines. Costo: escrituras pequenas antes/despues de cada ruta, que entran en el tiempo total del gate. Regresiones deterministas cubren reemplazo de exito viejo, scope, orden, duraciones, error original, checkpoint interrumpido y fallo de teardown; falta validar su proxima ejecucion remota. No modifica APP_VERSION/CACHE_VERSION solo por tooling ni afirma ahorro energetico/CO2.
- Comprobacion focalizada del diagnostico: Chrome 155 local completo Pages y reposo/red lenta en 5646/18380 ms conservando la espera de 15 s. El archivo de 672 bytes identifica scope focused, ambas rutas pasadas y cierre completo; no se lo presenta como gate completo. Las regresiones del reporte y test:release-gates pasaron; la puerta completa debe renovar los reportes tras estas notas publicas bajo demanda.
- CI: PR32 volvio a agotar el deadline de npm test (1201 s) durante el recorrido desktop, sin assertion fallida anterior. Conserva el limite de 20 minutos, el job de 45, las 25 rutas focalizadas y ambos recorridos. No se omiten pruebas ni se reintenta hasta verde. El despliegue permanece condicionado al gate remoto.
- Reutilizacion acotada en E2E: solo las teselas JPEG/PNG publicas y anonimas del endpoint World_Imagery conocido pueden compartir respuestas reales entre contextos de la misma ejecucion. Primera solicitud, errores, respuestas privadas/no-store/no-cache, URLs con parametros, cookies, credenciales, rangos y formatos incompletos conservan la red real. Usa cabeceras completas de Playwright, frescura max-age menos Age, TTL maximo de 10 minutos, LRU de 256 entradas/8 MiB, teselas de hasta 256 KiB y cuatro lecturas simultaneas. No refresca TTL ni vuelve a leer las respuestas reproducidas; libera cache al terminar y listeners al cerrar cada contexto.
- Evidencia: regresiones deterministas de reutilizacion byte por byte, expiracion, cantidad/bytes, lecturas pendientes, cierre tardio, cabeceras sensibles, errores y retiro de listeners. Integradas en test:release-gates/npm test. La suite browser completa local paso en Chrome 155: todas las rutas, recorridos desktop/mobile y demora explicita de 15 s conservados; 2531 respuestas reutilizadas/25624481 bytes no descargados de nuevo, 256 entradas/2796254 bytes retenidos y cero lecturas pendientes al cerrar. El worker real/offline paso aparte en raiz y /GeoRisk/. Esto mide reutilizacion de cuerpos, no una mejora de tiempo/FPS demostrada; CI debe confirmar si el gate termina dentro del limite.
- Green coding y limites: elimina descargas duplicadas cuando hay respuestas elegibles, sin archivos persistentes, dependencias, precarga, polling, paginas o procesos nuevos. Costo: memoria acotada, consultas de cabeceras y copia de cuerpos ya solicitados; habilitar routing desactiva el cache HTTP del contexto, por lo que el beneficio neto debe contrastarse con los contadores y CI. Los handlers por pagina conservan precedencia; la fixture de red lenta sigue usando la red real despues de liberar la espera. El worker real/offline y el benchmark de 60 s no importan este helper. No altera script.js, CSS, datos, fuentes, APP_VERSION ni CACHE_VERSION solo por tooling; estas notas son texto publico bajo demanda. No demuestra ahorro energetico/CO2 ni resuelve por si solo el costo GPU de SwiftShader. Referencia: [Playwright BrowserContext.route y precedencia/cache](https://playwright.dev/docs/api/class-browsercontext#browser-context-route).
- Diagnostico descartado: muestras locales A/B/A de seis segundos con Chromium 151 headless-shell/SwiftShader no justificaron quitar suavizado nativo (29/32/31 frames) ni blur (28/31/31). OIT dio 31/35/31, sin probar equivalencia visual ni resolver el bloqueo. Forzar 2D en un perfil emulado de cuatro nucleos produjo 54/13/53 frames frente al 3D de control: no se cambia el modo inicial por una suposicion de eficiencia. Son diagnosticos instrumentados de escenarios especificos, no benchmark de release, Linux equivalente ni telefono fisico; no se modifican esos ajustes visuales.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-06-release-1`.

## v1.6.284 - 2026-10-05

- Mapa: el hover desactivado deja de pedir un frame por cada movimiento del puntero. Restaurar un resaltado limpia tambien el objetivo pendiente y solo pide render si cambia el estilo de un pais no seleccionado. El callback ya programado vuelve a comprobar la elegibilidad antes de pintar; no aplica resaltados tardios al iniciar navegacion o desactivar hover. Conserva estilos de seleccion, reactivacion, control de handler retirado, calidad visual y las politicas actuales de mobile/2D/ahorro de datos.
- Evidencia: regresion roja del handler real en VM con 100 movimientos desactivados y 100 pedidos de render; ahora cero pedidos, picks, estilos ni frames programados. Tests cubren cancelacion antes del callback, restauracion unica, pais seleccionado, salida al vacio, mismo pais, reactivacion y handler reemplazado. El flujo green-coding existente verifica ademas el handler real de Cesium en 2D, sin nuevas paginas/contextos. La E2E focalizada paso en Chrome 155 local; un primer intento de sandbox fallo al iniciar con spawn EPERM, no por una assertion. La puerta completa debe renovar la evidencia del fingerprint actual.
- Pruebas del mapa: la localizacion de puntos clickeables reutiliza el helper de picking de la app. Antes siempre ejecutaba pick y drillPick de hasta ocho resultados; ahora el resultado directo suficiente evita el segundo trabajo GPU y conserva el fallback acotado tras objetos no nacionales. Se mantienen clics reales 2D/3D, espera de seleccion y comprobacion del pais esperado; no se sustituyen clics por apertura programatica. Regresiones del helper verifican uno o dos picks segun necesidad y entradas ausentes.
- Diagnostico y limites: el gate posterior a integrar PR31 excedio el deadline existente de npm test (1201 s) durante el recorrido mobile y no publico Pages. El snapshot de su PR previo, leido del artifact con SHA-256 verificado, muestra Chromium 151/SwiftShader Vulkan en Linux, 4.5 FPS desktop y 1.4 mobile emulado; cambiar canal no garantiza aceleracion de hardware ni evita el timeout. Una comprobacion local de reposo dio cero frames en 3 s tanto con el umbral configurado como con Infinity y reloj detenido; no se modifica ese umbral por una hipotesis no confirmada. Estos fixes eliminan trabajo concreto pero no prueban resolver el timeout total ni las tareas largas/FPS activos. No se aumentan el limite de 20 minutos ni el job de 45, ni se omiten pruebas ni se reintenta hasta verde.
- Green coding: evita trabajo de picking/render/restauracion no solicitado y un picking redundante en las pruebas, sin dependencias, listeners, timers, polling, caches, precarga ni red nueva en la app. Costo: una comprobacion booleana por callback pendiente y script.js de 587632 a 587835 bytes (+203); las comprobaciones de lifecycle son pequenas y las E2E reutilizan paginas existentes. No reduce MSAA, resolucion ni exactitud de datos; no afirma ahorro energetico/CO2 o validacion en un telefono fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-05-release-8`.

## v1.6.283 - 2026-10-05

- Navegacion: las vistas de continente, religion, grupo y ficha vacia invalidan las fichas de pais aun pendientes con el token existente. El render militar verifica ese token al terminar la espera de aliases; una falla tardia tambien sale antes de pintar el fallback. Evita que una ficha antigua sobrescriba la seleccion actual o se reabra despues de cerrarla. Conserva aperturas iniciales validas, fallback de errores actuales, cargas compartidas y datos cacheados; no modifica formulas, datos, fuentes, mapas, estilos ni preferencias.
- Evidencia: regresiones rojas del codigo real por continente reemplazado despues de cargar modulos y aliases. Fixtures controladas verifican continente, religion, grupo, vacio, otro pais y cierre en ambas esperas, resolucion/rechazo de aliases, cero efectos/render/fallback de acciones obsoletas y render/fallback de la accion aun actual incluso con modal inicialmente oculto. Integradas en test:startup/npm test. Las paginas E2E de country-data existentes comprueban busqueda de Europa durante una espera de modulos y cierre real durante aliases, conservando mapa/panel y sin registrar enlaces de timeline/conflictos descartados; reutilizan datos ya cargados, sin paginas ni contextos nuevos. La puerta completa debe registrar el fingerprint actual.
- Green coding: descarta trabajo de construccion/registro/DOM que ya no corresponde a una accion vigente, con cuatro incrementos de un contador existente y dos comparaciones por las rutas correspondientes. Sin nuevos globals de estado, dependencias, listeners, timers, polling, caches, precargas, red adicional ni telemetria en la app. Costo: script.js pasa de 587390 a 587632 bytes (+242), comprobaciones de ownership y dos recorridos breves dentro de cada pagina E2E ya existente; no se amplian deadlines ni presupuestos. No cancela downloads compartidos ya iniciados ni resuelve todas las carreras del mapa o la retencion de registros. Contadores/tiempos no prueban ahorro energetico/CO2; mobile emulado no sustituye un telefono fisico.

- CI/navegador: unifica E2E critica, offline y performance en un launcher interno. GitHub solicita Chromium regular en modo headless nuevo en lugar de elegir implicitamente headless-shell; la instalacion conserva Chromium y dependencias del sistema pero omite el shell no usado. CI y PLAYWRIGHT_CHANNEL explicito fallan si el canal no inicia, sin aprobar en otro modo. En local conserva Chrome y el fallback finito previo; cada inicio registra canal solicitado, efectivo y version, sin rutas ni credenciales.
- Evidencia y limites: el gate de PR30 termino por el deadline de npm test (1201 s), sin una asercion fallida previa, tras recorridos de navegador lentos. El launcher anterior elegia shell en CI pero la metadata declaraba chromium. En Windows el shell observado usa SwiftShader; el Chromium regular instalado fallo al iniciar con spawn UNKNOWN, por lo que no hay A/B local equivalente ni se demuestra que el modo sea la unica causa del timeout Linux. Se conserva Chrome local y hace falta validar el efecto en GitHub; no se aumenta el limite de 20 minutos, el job de 45 minutos ni se omiten pruebas.
- Trazabilidad de performance: el snapshot guarda la seleccion efectiva y el launcher entra en el fingerprint. No reutiliza muestras sin identidad, de un fallback, con canal discordante o version discordante entre los metadatos de la misma muestra. Regresiones sin navegador real verifican defaults, canales explicitos, errores con causa, fallback local acotado, logs, consumidores y la invalidacion; las tres suites siguen usando las mismas paginas y assertions. No detecta una actualizacion posterior del ejecutable externo solo por fingerprint: la version efectiva se registra cuando se mide de nuevo.
- Green coding del ajuste CI previo: evita descargar/almacenar el shell no usado en CI y elimina tres politicas duplicadas; sin dependencias nuevas, cambios de datos, JS/CSS cliente, precarga, polling, caches persistentes ni telemetria. Costo: un objeto pequeno por navegador y una linea de diagnostico; tras cambiar launcher se exige una medicion nueva. Un fallback local no reutiliza la muestra, para no equipararla al navegador solicitado. Se mantuvo bajo Sin publicar tras v1.6.282 sin renovar el cache solo por esa politica; v1.6.283 cambia el stamp por la correccion de navegacion descrita arriba. Bytes, tiempos o GPU no prueban ahorro energetico/CO2 y mobile emulado no sustituye un telefono fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-05-release-7`.

## v1.6.282 - 2026-10-05

- Timeline bajo demanda: registrar enlaces conserva el evento y su contexto, sin construir ni retener fichas que el usuario no abre. Abrir/reabrir usa el idioma y la curaduria actuales; conserva modelos directos legacy. DOM o claves inexistentes no preparan modelos. Mantiene estructura, cierre, foco, HTML escapado, referencias registradas y enlaces relacionados.
- Corrige dos desconexiones de curaduria: los eventos adicionales por pais y los detalles historicos seguian leyendo tablas copiadas antes de cargar app-curation.js. Ahora consultan las tablas diferidas actuales, con fallback base y sin nuevas copias globales. Una lista curada reemplaza los extras base de ese pais, no los concatena; una lista explicitamente vacia permanece vacia. No modifica datasets, fechas, fuentes ni formulas/clasificaciones.
- Corrige detalle perdido por tildes en referencias/textos, por ejemplo Revolucion de Mayo frente a su variante acentuada. Busca primero la referencia, despues el texto; cada candidato prioriza su clave exacta y admite su variante sin tildes solo si no hay coincidencia. No crea aliases globales, recorre tablas ni traduce/inventa texto historico.
- Evidencia: tests rojos por 1000 modelos no abiertos, detalle y eventos curados ignorados tras carga, y referencia acentuada sin detalle. Regresiones del codigo real cubren cero construcciones al registrar, una por apertura, reapertura/idioma, tablas reemplazadas, prioridad de claves, legacy, contexto, escaping y guards. Chrome desktop/mobile reutiliza las paginas existentes: 33 enlaces visibles por perfil, cero modelos preparados; muestra el evento adicional de Mayo y su detalle/significado registrado, mantiene el ajuste horizontal y foco del modal, y reabre en ingles con una nueva construccion. Se conservan pruebas de inyeccion, conflictos, seguridad, offline y presupuestos; sin nuevas paginas E2E ni limites relajados.
- Green coding: evita CPU y snapshots retenidos especulativamente y dos copias de tablas; sin dependencias, precargas, red adicional, polling, timers, listeners ni telemetria. Costo: un modelo por apertura, hasta dos normalizaciones de clave cuando falta coincidencia exacta, y procesar los eventos curados existentes al construir el timeline solicitado, dentro del limite visual anterior. script.js pasa de 587085 a 587390 bytes (+305) para recuperar datos omitidos y evitar trabajo no solicitado; no hay cambios CSS ni de datasets. La vida del registro, los posibles eventos redundantes entre categorias, los textos fuente y las heuristicas de impacto/relevancia siguen requiriendo revision; no se afirma que toda la memoria o calidad historica este resuelta. La puerta completa registra el fingerprint actual. Bytes/FPS no prueban ahorro energetico ni CO2; mobile emulado no sustituye un telefono fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-05-release-6`.

## v1.6.281 - 2026-10-05

- Evita preparar fichas de conflictos que el usuario no abre. Registrar enlaces conserva solo la referencia al registro original y el pais de contexto; construye causas, bandos, cronologia y metadata del modal al abrir/refrescar una ficha valida. No duplica el modelo de visualizacion en cada enlace ni cambia textos, campos fuente, jerarquias, clasificaciones o datos.
- Corrige snapshots viejos: reabrir consulta los detalles cargados y el idioma actuales, aunque el enlace se haya registrado antes. Conserva compatibilidad con modelos directos/anidados antiguos. La respuesta lazy valida propietario, visibilidad y token, y pide el render sin preparar otro modelo primero. Un DOM o enlace inexistente no inicia preparacion ni invalida otra ficha; las respuestas tardias no construyen modelos descartados.
- Evidencia: regresion roja con 1000 registros que antes construian 1000 fichas sin abrirlas; ahora cero y una por lectura solicitada. Tests del codigo real verifican reapertura con revision/idioma nuevos, modelos legacy, guards y carreras de carga/cierre/reemplazo. El recorrido de Chrome existente muestra 21 enlaces militares desktop y 19 mobile con cero modelos preparados; abrir Gata prepara uno, abrir/cargar Halifax suma dos renders sin duplicar preparacion, y la respuesta tardia de Gata no agrega trabajo ni reemplaza la ficha. Conserva datos documentados, estados pendientes, fuentes, HTML escapado, foco y ajuste mobile; sin paginas de navegador nuevas ni timeouts/presupuestos relajados.
- Green coding: elimina trabajo CPU y objetos/arrays de detalle retenidos para enlaces no usados; no crea otro cache ni precalculo. Costo: cada apertura/refresco prepara un modelo pequeno con evidencia actual, en lugar de reutilizar un snapshot viejo. script.js pasa de 587151 a 587085 bytes (-66); sin dependencias, red, precarga, polling, timers, listeners, telemetria, CSS ni cambios de datasets. Las identidades y vida del registro de enlaces siguen iguales; no se afirma que toda su retencion este resuelta ni que desaparezcan todos los tirones. La puerta completa registra la medicion del fingerprint actual. Conteos/bytes/FPS no prueban ahorro energetico o CO2 y mobile emulado no sustituye un celular fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-05-release-5`.

## v1.6.280 - 2026-10-05

- Corrige afirmaciones fabricadas al abrir conflictos sin detalle: elimina causas, consecuencias, resultados, bandos y fases internas generados por tipo, pais seleccionado o ano intermedio. Muestra "Sin detalle documentado en esta ficha" en cinco secciones, localizado tambien en ingles. Conserva fechas registradas y detalles fuente; no asigna participacion militar por abrir desde un pais.
- Corrige coaliciones inferidas solo por miembros (por ejemplo Estados Unidos -> Corea del Sur y ONU o Alemania -> Eje en cualquier epoca). Respeta el nombre registrado; un bando generico usa sus integrantes reales sin inferir alianzas. No fusiona dos bandos sin integrantes pero con nombres distintos ni oculta cifras de un bando incompleto; conserva un cero expresamente registrado, no lo interpreta como dato ausente.
- Filtra en la ficha los patrones de relleno identificados de la tanda estructural de junio, campo por campo, sin borrar datos/imports/fuentes ni descartar toda una ficha por su metadata. Batalla de Francia conserva causa, resultado y bandos registrados, pero ya no presenta su consecuencia generica como evidencia historica. Usa campos registrados del episodio cuando el detalle lazy no contiene ese campo; valores cargados explicitamente vacios/invalidos no reviven datos previos. Las fechas internas ausentes o en blanco no se convierten en ano cero.
- Evidencia: regresion roja por causa inventada; pruebas de campos parciales, vacios/invalidos, coaliciones, bandos incompletos, cero, cronologia a. C. y metadata estructural con evidencia especifica. Chrome escritorio/mobile emulado reutiliza el recorrido de curaduria para avisos bilingues, detalle registrado, texto HTML escapado, ano ausente, evidencia parcial real, ausencia de desbordes y preservacion de fichas/fuentes lazy existentes. La puerta completa conserva presupuestos, tests de seguridad, offline, mapas y medicion actual; sin ampliar timeouts ni omitir cobertura.
- Green coding: elimina cinco generadores y busquedas de coaliciones especulativas; script.js pasa de 595037 a 587151 bytes. Costo: validacion y reconocimiento de patrones al registrar las filas visibles y actualizar la ficha abierta; sin nuevas pasadas globales por datos, nuevas dependencias, descargas, caches, listeners, polling ni telemetria. Reutiliza estilos y paginas de prueba. Fuentes/datasets y auditorias de fechas/jerarquias no cambian: sigue haciendo falta curaduria y las clasificaciones/enlaces relacionados mantienen sus heuristicas existentes. Bytes/FPS no prueban ahorro energetico o CO2; mobile emulado no sustituye un celular fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-05-release-4`.

## v1.6.279 - 2026-10-05

- Corrige Batalla del cabo de la Roca como un unico combate naval del 22 de mayo de 1703, dentro de la Guerra de Sucesion Espanola y frente a Portugal en el Atlantico nororiental. Identifica la escuadra francesa de Coetlogon y la escolta de la republica neerlandesa de Roemer Vlacq; agrega el enlace contemporaneo a Paises Bajos y sincroniza fichas, timeline, busqueda y conteos. No convierte mercantes ingleses o ubicacion portuguesa en beligerantes, ni el Estado neerlandes moderno en participante de 1703.
- La reproduccion de un parte frances en el estudio SHAB de 1929, pp. 137 y 139-141, respalda contexto, fecha y secuencia. Distingue cinco rendiciones de cinco presas conservadas: el relato describe un incendio posterior. Conserva bajas humanas no consolidadas, sin transformar efectivos de buques en bajas/prisioneros, coordenadas exactas o tratado propio inventado. Explicita el sesgo y alcance del parte, el manuscrito no consultado y el uso solo de la noticia indexada del catalogo SHD; mantiene confianza parcial. Fuentes: [estudio SHAB y parte reproducido](https://m.shabretagne.com/scripts/files/669a4e7b24acc4.27558973/1929_07.pdf), [catalogo SHD, GR 1 A 1706](https://www.servicehistorique.sga.defense.gouv.fr/ark/1146999), [contraste enciclopedico del episodio](https://en.wikipedia.org/wiki/Battle_of_Cap_de_la_Roque).
- Evidencia: regresion roja por fecha ausente; pruebas de aliases exactos, exclusion de nombres/fechas ajenos, jerarquia, participantes historicos y consistencia full/liviana/lazy/timeline/metricas. Una comparacion estructurada con el commit anterior confirma que solo cambia este episodio y su enlace neerlandes, sin alterar otros campos o conflictos. El recorrido existente de Chrome escritorio/mobile emulado verifica fecha, fuentes, reservas historicas, ano unico en titulo, ausencia de desbordes y un unico request del detalle tras abrir/reabrir. No agrega paginas de prueba ni relaja timeouts o presupuestos. Auditoria: 1999 episodios unicos, fechas pendientes 81 -> 80 y jerarquias provisionales 15 -> 14; quedan datos pendientes, no es una certificacion de exactitud de todo el dataset.
- Green coding: curaduria y aliases solo en build, sin nuevas dependencias, codigo UI, polling, listeners, telemetria ni precarga. Un detalle adicional de 3764 bytes se descarga solo al abrirlo; los documentos fuente se enlazan, nunca se empaquetan. script.js conserva 595037 bytes, app-map-interactions 14180 y countries_index 144225; el nucleo inicial no crece salvo la actualizacion de cache de igual longitud. Aumentan los indices diferidos, las notas publicas y el build por datos utiles. Pruebas, informes y fuentes internas permanecen fuera del deploy. La puerta completa registra pesos/mediciones del fingerprint actual; bytes/FPS no demuestran ahorro energetico o CO2 y mobile emulado no sustituye un celular fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-05-release-3`.

## v1.6.278 - 2026-10-05

- Corrige la perdida de calidad adaptativa al arrastrar: empezar y soltar el globo reponia limites del preset y podia aumentar detalle, cache y carga despues de una reduccion por FPS. Ahora conserva tres limites estables durante la navegacion, aplica una relajacion temporal sin superar sus recursos y adapta/recupera sobre los valores estables. No cambia las formulas, resolucion, suavizado, datos ni geometria; el aviso de recuperacion comprueba todos los limites estables y la resolucion, no el ajuste temporal.
- Las restauraciones mantienen propietario de timer/viewer y se invalidan al aplicar un perfil o modo explicito. Un callback cancelado no termina otro gesto ni dibuja en un renderer retirado. Elegir calidad manual limpia el aviso adaptativo anterior. Corrige tambien el cierre inesperado de controles mobile: los cambios internos de frustum de Cesium no se tratan como gestos; pointerdown, rueda y teclado del canvas reutilizan los listeners existentes para cerrar el panel al interactuar realmente con el mapa.
- Evidencia: regresion roja por aumentar detalle al comenzar el arrastre; tests reales de logica para 2D/3D, reduccion/recuperacion durante movimiento, gestos repetidos, limites del preset, cambio manual, callbacks viejos y viewer destruido/reemplazado. Chrome escritorio/mobile emulado verifica arrastres nativos conservando tres ajustes reducidos, con y sin requestIdleCallback, seleccion alta/auto y busqueda/ficha posterior. Un evento interno de camara reproducido de forma controlada cerraba el panel mobile antes del arreglo y ya no lo cierra; un pointerdown real si lo cierra. La comprobacion manual espera el ajuste asincrono existente del render, sin ampliar timeouts ni omitir controles. Se reutilizan los recorridos/paginas de navegador, sin una suite pesada nueva.
- Green coding: evita restablecer trabajo visual/carga no solicitado en equipos degradados. Costo: un objeto de tres limites y referencias al perfil por globo navegando, liberado al terminar o resetear, y unas operaciones aritmeticas por ajuste; WeakMap no retiene un globo retirado. Sin dependencias, red, precarga, telemetria, listeners, polling o timers nuevos; conserva el restore de 120/180 ms y los presupuestos existentes. Agrega algunos bytes al modulo inicial y notas publicas bajo demanda; tests y arquitectura permanecen fuera del deploy. No demuestra ahorro energetico/CO2, elimina todos los tirones ni sustituye la prueba en celular fisico. La puerta completa registra pesos y mediciones del fingerprint actual.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-05-release-2`.

## v1.6.277 - 2026-10-05

- Prepara el indice de entidades y los bordes/estilos de paises en tandas cooperativas de hasta 24 entradas, con presupuesto de 8 ms en mobile y 12 ms en escritorio. Usa el scheduler user-visible existente y vuelve a comprobar modo, token, zoom y navegacion al ceder. No publica capas parciales: conserva la geometria anterior y sus clics hasta completar el reemplazo, y respeta cambios de seleccion hechos durante la preparacion. No cambia resolucion, suavizado, datos, precision geografica ni controles.
- Evidencia y limites: la ultima medicion completa anterior registro geoJsonEntityIndex en 281 ms en mobile emulado (CPU x4), con 14.8 FPS activos; una traza diagnostica posterior del mismo codigo dio 130 frames/6.006 s, con costo tambien en layout y shaders. Esa variacion no permite atribuir todos los tirones al indice ni prometer FPS/tiempo de arranque mejores. Tests de presupuesto temporal simulado, reloj grueso, orden y procesamiento unico, listas/Map, cancelacion antes/despues de ceder, fallo del scheduler y conservacion de mapa/seleccion. La regresion de cancelacion entre tandas falla contra el codigo sin cesion y pasa con este cambio. La puerta completa vuelve a medir 60 s por perfil y verifica canvas no vacio/en movimiento; mobile emulado no sustituye un telefono real.
- Green coding: distribuye trabajo necesario para dejar oportunidades de atender entrada/render, sin duplicar listas, precalcular otro modo, bajar calidad ni agregar red/dependencias/polling. Costo: comprobaciones temporales, tareas puntuales y unos bytes de JS; el trabajo total no desaparece y el tiempo total de preparacion puede subir al ceder. Cada callback individual sigue siendo sincrono y puede exceder el presupuesto antes de devolver control; no es una garantia universal de tareas <200 ms ni ahorro energetico/CO2 medido.
- Corrige el cierre de automatizaciones vencidas o interrumpidas: antes se terminaba el padre de npm y podia quedar ejecutandose un descendiente separado, como ocurrio durante el snapshot. En Windows usa taskkill por el PID propio con /t /f, ejecutable del directorio del sistema, argumentos separados y ventana oculta; en Linux/macOS el comando lidera un grupo propio y se termina ese grupo. No busca por nombre ni cierra procesos ajenos o el preview. Tambien cubre SIGINT/SIGTERM para conservar cancelacion al separar el grupo POSIX. Una salida tardia con code 0 no convierte el timeout en exito.
- Evidencia: fixture roja real en Node 22/Windows con descendiente separado todavia vivo; despues del arreglo padre e hijo terminan y un proceso independiente sigue vivo. Tests de success/error/spawn, carreras, helper ausente o fallido, deadline de limpieza, PID invalido/raiz terminada, senales repetidas y retiro de listeners/timers. Verifican POSIX con dobles controlados; la fixture real se ejecuta en la plataforma del gate, sin afirmar una prueba local Linux/macOS. Quedan integrados en test:release-gates/npm test. Los procesos de fixture tienen tambien un cierre de seguridad finito y solo esperan eventos; no lanzan navegador, GPU ni red.
- Green coding: evita trabajo residual de CPU, red, memoria y archivos tras abortar una tarea, sin afirmar ahorro energetico/CO2 medido. Sin dependencias, cambios cliente/datasets, cache de app nuevo, polling ni monitores permanentes. Costo: un grupo POSIX y dos listeners solo mientras el paso esta activo; en Windows, un unico helper solo al cancelar, con deadline de limpieza de 3 s. Este plazo no amplia el presupuesto de la tarea ni permite aprobarla: cualquier timeout sigue fallando y una limpieza no confirmada tiene diagnostico explicito. Los listeners ajenos permanecen intactos y el camino exitoso no crea helper. Pruebas, tooling y docs internas fuera del deploy; estas notas agregan texto publico bajo demanda. Este arreglo interno se valido con APP_VERSION/CACHE_VERSION en 2026-10-04-release-7; el nuevo stamp de esta release corresponde al cambio cliente del mapa, no al tooling.
- Limites: no garantiza cerrar sesiones POSIX independientes, huerfanos cuya raiz ya termino en Windows, procesos restringidos por permisos ni una terminacion no interceptable con SIGKILL. No reemplaza el aislamiento del job de CI. Referencias: [Node.js, detached y limites de subprocess.kill](https://nodejs.org/api/child_process.html#optionsdetached) y [Microsoft, taskkill por PID y arbol](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/taskkill).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-05-release-1`.

## v1.6.276 - 2026-10-04

- Cura la Incursion sobre Santorini (1944), antes sin fecha y bajo un padre europeo generico: Segunda Guerra Mundial, operaciones del Egeo y localizacion en Grecia. Reino Unido conserva 339 conflictos; Alemania pasa de 31 a 32 y Grecia de 5 a 6 por el vinculo territorial, no por una unidad griega confirmada. Alias exactos de build conservan un episodio global y los imports originales; no fusionan incursiones de otro ano o isla.
- Conserva incertidumbre: abril de 1944, sin arbitrar el dia 22/24 entre la tesis NPS y la referencia enciclopedica. La tesis se consulto en una transcripcion de terceros; el PDF institucional no pudo descargarse. Se enlaza tambien su repositorio original y la copia no cuenta como fuente independiente. Las bajas de varias operaciones no se atribuyen a Santorini, no se agrega Italia sin corroborar su guarnicion ni se inventa un tratado. Contexto britanico/aleman y Segunda Guerra Mundial contrastado con el National Army Museum; confianza general parcial y campana descriptiva.
- Evidencia: regresion roja por fecha ausente; tests de fecha, jerarquia, aliases locales, notas, limites de fuentes, participantes, unicidad y coherencia entre datos completos, perfiles, indices/metricas, timeline y detalle. Comparacion estructurada contra Git limita cambios a Alemania/Grecia/Reino Unido y un detalle; el resto de sus conflictos permanece intacto. Reaplicacion conserva el hash SHA-256 del arbol data. Sin fecha 82 a 81, jerarquias provisionales 16 a 15 y 1999 conflictos unicos. Chrome escritorio/mobile emulado verifica las notas, fuentes, titulo sin repetir ano, ausencia de desborde y una sola solicitud al abrir/reabrir, reutilizando el recorrido existente sin ampliar timeouts ni paginas.
- Green coding: sin logica cliente nueva, dependencias, polling, precalculos, precarga ni cache adicional. script.js conserva 595295 bytes; countries_index 144225 y search_index 190923 actualizan metricas sin aumentar peso. Costo necesario: detalle bajo demanda de 3158 bytes, indice de conflictos +252, timeline +411, indice de detalles +161, perfiles aleman/griego +302 cada uno y fragmento britanico +71. Build +4657 bytes antes de estas notas; tooling, datasets completos y pruebas fuera del deploy/precache. Fuentes enlazadas, no empaquetadas; el changelog agrega texto publico bajo demanda. No afirma curaduria completa, celular fisico verificado ni ahorro energetico/CO2. La puerta completa conserva presupuestos y cobertura y registra mediciones del fingerprint actual.
- Fuentes: [National Army Museum, SBS y contexto de Santorini](https://www.nam.ac.uk/whats-on/special-boat-squadron-second-world-war-band-renegade-cut-throats), [NPS, repositorio de la tesis de Gartzonikas (2003)](https://hdl.handle.net/10945/6200), [transcripcion consultada de terceros, pp. 47-48](https://studyres.com/doc/14560623/amphibious-and-special-operations-in-the-aegean-sea) y [referencia enciclopedica para contrastar el dia](https://en.wikipedia.org/wiki/Raid_on_Santorini).
- Corrige un fallo reproducido de release:prepare: antes, una constante CACHE_VERSION ausente actualizaba package.json, su lock y script.js antes de fallar; repetir el mismo stamp tambien podia fallar tras escribir. Ahora valida argumentos, fecha real, version estable, stamp y todos los archivos antes de la primera escritura. Rechaza opciones desconocidas, JSON invalido, constantes ausentes/duplicadas y reutilizar el cache actual para una version nueva. El reintento con version/fecha/stamp explicitos conserva archivos identicos y sus mtimes, y puede reparar una preparacion parcial legible sin perder notas ni campos ajenos.
- Evidencia: regresion roja del CLI real en carpeta temporal aislada; comprobaciones de contenido y mtime para errores sin escrituras, reintento idempotente, formatos JSON conservados, recuperacion parcial, lock opcional, fechas bisiestas y ausencia de mediciones ante rechazo. Se integran en test:release-gates/npm test; las cuatro mediciones opcionales se verifican con un runner stub, sin lanzar navegador, builds ni red desde estas fixtures. Limitacion: no es una transaccion atomica entre archivos; un corte de luz o error de disco durante la escritura todavia puede dejar archivos parciales o truncados, que requieren inspeccion antes de reintentar.
- Green coding: cambio interno bajo Sin publicar, sin renovar APP_VERSION/CACHE_VERSION ni descargar otra vez assets por este tooling. Sin nuevas dependencias, codigo cliente, polling, caches, telemetria ni cambios de datos. Lee los seis textos de release como maximo para un plan acotado en memoria y evita escrituras identicas; costo adicional: validaciones y subprocesos breves de pruebas, sin copias persistentes del proyecto. No se infiere ahorro energetico o de CO2 de estos indicadores.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-04-release-7`.

## v1.6.275 - 2026-10-04

- Corrige una redundancia no detectada por la auditoria de nombres identicos: Batalla del 27 de agosto y Batalla de Ambos Nogales (1918) figuraban como episodios diferentes en Estados Unidos, el primero sin fecha y con jerarquia generica. Alias exactos verificados los unifican en build, sin fusionar por proximidad de fecha o lugar; conserva los imports originales. La ficha estadounidense, indice inicial y metrica de busqueda/rankings pasan de 923 a 922 conflictos; Mexico conserva 29. No altera otros paises, eventos ni formulas.
- Agrega precision del 27 de agosto de 1918 y referencia municipal mexicana al detalle existente; su naturaleza conmemorativa queda explicita, no se presenta como parte de combate. La discrepancia antes booleana sobre asesores alemanes ahora tiene texto visible: la cronologia estadounidense los menciona y las referencias mexicanas consultadas no permiten corroborarlos. No los incorpora como bando confirmado, no inventa totales de bajas ni tratado, y mantiene confianza general parcial y campana descriptiva.
- Evidencia: la regresion roja reprodujo el conteo doble. Pruebas comprueban una sola entrada en las fichas completas/publicas, detalle bajo demanda e indices; fechas, participantes reales sin bandos genericos adicionales, aliases locales y rechazo de nombres con otro ano. La comparacion estructural con Git limita cambios a Mexico/Estados Unidos y un detalle; reaplicar la tanda conserva el hash del arbol data. Conflictos unicos 2000 a 1999, sin fecha 83 a 82 y jerarquias provisionales 17 a 16; esto no certifica el resto del dataset. Se extiende el recorrido de Chrome existente para notas, fuentes, fecha, ajuste mobile y una sola solicitud al reabrir; sin paginas nuevas ni timeouts ampliados.
- Green coding: sin codigo de navegador nuevo, dependencia, precarga, polling, cache ni telemetria. countries_index conserva 144225 bytes y search_index 190923; perfil USA conserva 24266. Fragmento de conflictos USA -236 bytes, detalle existente +776 (2457 a 3233), build antes del changelog +540. Dataset interno completo +322 por evidencia en ambos paises, siempre fuera del deploy/precache; codigo de curaduria y pruebas tampoco se publican. Fuentes enlazadas, no empaquetadas ni descargadas al arranque. Medidas de bytes no prueban ahorro energetico/CO2; mobile es emulado y quedan datos pendientes de curaduria.
- Fuentes contrastadas: [Gobierno Municipal de Nogales, conmemoracion del episodio de 1918](https://heroicanogales.gob.mx/acciones/encabeza-alcalde-juan-gim-conmemoracion-del-104-aniversario-de-la-gesta-heroica-del-27-de-agosto), [NPS, cronologia del 10.o de Caballeria](https://home.nps.gov/fols/learn/historyculture/10th-cavalry-timeline.htm) y [Centro de Historia Militar del Ejercito estadounidense, incidentes fronterizos de 1917-1919](https://history.army.mil/Research/Reference-Topics/Army-Campaigns/Brief-Summaries/Mexican-Expedition/).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-04-release-6`.

## v1.6.274 - 2026-10-04

- Evita repetir la preparacion de formatos numericos en el arranque y las fichas: runtime comparte hasta cuatro Intl.NumberFormat de es-AR (normal, uno/dos decimales y compacto), creados al primer uso. script.js y app-text reutilizan las mismas instancias; inflacion comparte un decimal con porcentajes. Mantiene coerciones, separadores, redondeos, negativos, BigInt, valores ausentes y validaciones distintas de cada consumidor, incluido el fallback nativo para receptores no numericos o runtime ausente. No agrega un cache por valor/opciones, dependencia, asset inicial, precarga, listener, polling ni telemetria.
- Evidencia: una traza diagnostica mobile CPU x4 de v1.6.273 encontro 109,631 ms de tiempo propio en formatNumber, pero no reprodujo el pico previo de 562 ms. No atribuye ese pico a los formatos ni usa tiempos instrumentados como benchmark. La regresion roja exigia el formato compartido ausente; tests del runtime y consumidores reales comprueban cero construcciones al cargar y cuatro instancias tras miles de llamadas, con equivalencia nativa y fallbacks. El recorrido existente de Chrome desktop/mobile emulado compara los cuatro resultados con la API nativa del mismo navegador, sin nuevas paginas.
- Corrige foco de navegacion en la ficha: actualizar el contenido reemplazaba el boton enfocado y dejaba al teclado sin destino. Solo al actualizar la misma ficha ya abierta, conserva la seccion enfocada y enfoca su nuevo boton habilitado sin desplazar la vista; no inventa un foco si desaparecio ni lo roba fuera de la ficha o al cambiar pais. Compara dataset como texto, nunca como selector interpolado. No agrega estado persistente, listeners ni timers; no modifica datos, fuentes, notas o indices.
- El release-gate remoto de v1.6.273 fallo esperando la curaduria despues de Enter; esa secuencia no fallo en el recorrido local original. Una regresion nueva y determinista reemplazo el boton Historia enfocado y reprodujo la perdida de foco; ahora permite Enter y un unico reintento explicito en escritorio/mobile emulado, sin ampliar timeouts, repetir automaticamente ni reducir cobertura. Se agrega diagnostico acotado solo ante fallo. No se presenta la version anterior como integrada/publicada ni la causa exacta del timeout remoto como demostrada; la PR permanece sujeta al gate protegido.
- Green coding: costo acotado de cuatro objetos Intl por pagina, solo si sus formatos se utilizan, y una busqueda entre los ocho botones de navegacion cuando hay foco que conservar. CPU evita preparacion repetida; GPU, datasets y descargas permanecen sin cambios. script.js pasa de 594904 a 595295 bytes (+391), app-runtime de 3051 a 4035 (+984), nucleo inicial de 894708 a 896083 (+1375). app-text +181 y ficha +528 bytes bajo demanda; countries_index conserva 144225 y motor 3429613. Pruebas/documentacion interna fuera del deploy; changelog publico bajo demanda. Los reportes de release registran pesos y mediciones del fingerprint actual; no promete eliminar todas las long tasks, validar un celular fisico ni ahorrar energia/CO2. Referencia: [MDN, reutilizacion de Intl.NumberFormat con argumentos repetidos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toLocaleString).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-04-release-5`.

## v1.6.273 - 2026-10-04

- Corrige Caleta Foca: el episodio importado carecia de fecha, figuraba en Europa y solo vinculaba al Reino Unido. La cronologia naval de la COAC (1983), pagina 114 del PDF/31 interna, fecha la accion el 23 de mayo de 1982. Se normaliza dentro de la Guerra de las Malvinas, Atlantico Sur, y se agrega Argentina; no se confunde el combate con la captura posterior del Monsunen el 29 de mayo. La campana es descriptiva y los nombres geograficos no adjudican soberania.
- Conserva limites de fuentes: el texto parlamentario de 2026 es un proyecto de resolucion, no una norma aprobada. La COAC describe heridos leves sin total y no confirma el derribo de un helicoptero; el proyecto aporta afirmaciones distintas. No se inventan bajas bilaterales, coordenadas, tratado ni victoria decisiva. La confianza general sigue siendo parcial y no se presenta una verificacion bilateral completa.
- Corrige una omision funcional descubierta en Chrome: getConflictModalContent descartaba sourceDispute y el modal no lo renderizaba. Ahora muestra discrepancias textuales escapadas, con etiqueta localizada, solo al abrir el detalle. No imprime flags booleanos/objetos, no revive texto original ante un false explicito del detalle y no repite una nota identica. La correccion alcanza 91 detalles con advertencias textuales, no convierte el resto en conflictos verificados.
- Evidencia: regresiones rojas por fecha ausente y advertencia no visible; tests de modelo/render real, escaping, flags, deduplicacion y fallback. Pruebas de aliases locales, unicidad, jerarquia y consistencia entre datos completos, fichas, metricas iniciales/busqueda, timeline y detalle. Chrome escritorio/mobile emulado muestra fecha, notas, discrepancias y fuentes sin desborde, con una sola descarga al abrir/reabrir; reutiliza las paginas existentes y agrega un recorte pequeno por viewport. Comparacion estructurada: solo Argentina/Reino Unido cambian en countries_full y un detalle nuevo; reaplicacion comprobada por SHA-256 sin cambios en ambos datasets fuente. Sin fecha: 84 a 83; jerarquias provisionales: 18 a 17; 2000 conflictos unicos.
- Green coding: sin dependencias, precarga, polling, listeners, cache ni precalculos nuevos. Costo necesario: script.js 594559 a 594904 bytes (+345), nucleo de app 894363 a 894708; countries_index (144225) y search_index (190923) conservan peso. Detalle nuevo de 3698 bytes bajo demanda; indices de conflictos +254, timeline +268 y detalles +155; perfil argentino +321 y fragmento britanico +93. Una comparacion de dos textos y su escaping por modal, sin recorrer el dataset. Tooling, pruebas y PDF de investigacion temporal fuera del deploy/precache; fuentes enlazadas, no empaquetadas. No afirma curaduria completa, validacion en celular fisico ni ahorro de energia/CO2. La puerta de release mantiene presupuestos y cobertura; los reportes contienen la evidencia asociada al fingerprint actual.
- Fuentes: [COAC, componente naval (1983), cronologia del 23 de mayo](https://www.argentina.gob.ar/sites/default/files/ar-ara-coac-7b5.pdf) y [Diputados, expediente 1111-D-2026, fundamentos del proyecto](https://rest.hcdn.gob.ar/web/tramites-parlamentarios/render/adjunto/69d3b9b78c1e4.pdf).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-04-release-4`.

## v1.6.272 - 2026-10-04

- Evita recrear todas las etiquetas de pais/contexto en cada actualizacion. Reconcilia por ID con la ultima vista y solo actualiza nombre, posicion o fuente tipografica cuando cambian; actualizaciones identicas no eliminan/agregan entidades, no reescriben propiedades ni piden un nuevo frame.
- Durante el arrastre conserva oculto solo el grupo anterior; al terminar reutiliza la interseccion y libera nombres obsoletos. Desactivar etiquetas, pasar a 2D o preparar una transicion libera tambien ese grupo oculto. Mantiene limites por vista, horizonte, distancia, texto traducido tardio, estilos, calidad, preferencias mobile y movimiento reducido; no acumula paises visitados ni cambia los datos.
- Evidencia: regresion roja con 2 creaciones donde debia conservarse 1; tests con Entity real de Cesium cubren identidad, cero eventos de propiedades/requests sin cambios, texto/posicion/fuente actualizados, ocultamiento repetido y limpieza en 2D/none. El flujo existente de Chrome desktop/mobile emulado verifica identidad sin reescrituras, nombres tras datos tardios, pixeles de texto, horizonte, cambios de hemisferio, resize y controles. Traces diagnosticas siguen ubicando trabajo en shaders de Cesium; sus tiempos instrumentados no se usan como comparacion ni reemplazan el benchmark de release.
- Corrige `release:prepare`: conserva evidencia/costos/limites ya escritos al preparar una version existente, combina borradores LF/CRLF, evita repetir la misma version si cambia su fecha y actualiza solo su linea de cache administrada. Regresion roja por version duplicada; test puro cubre tambien notas conservadas con fecha identica, versiones anteriores intactas, borradores, actualizacion de stamp y segunda preparacion identica. Tooling/pruebas internas fuera del deploy; sin dependencias ni mediciones adicionales.
- Una primera puerta completa fallo por espera de estabilidad al pulsar el cambio 2D/3D en movimiento reducido. No se reprodujo en el flujo aislado ni en la secuencia green-coding/movimiento reducido. Agrega estado de visibilidad, boton y renderer al diagnostico de ese flujo; no altera clics, timeouts, reintentos ni cobertura. No se presenta el primer intento como aprobado ni se atribuye una causa no comprobada.
- Green coding: beneficio comprobado en trabajo evitable, sin precarga, dependencias, listeners, polling ni nuevos shaders/exportaciones. Costo: script.js pasa de 592928 a 594559 bytes (+1631), igual aumento del nucleo de app: 892732 a 894363; countries_index conserva 144225 bytes y el motor 3429613. La memoria retiene temporalmente las entidades de la ultima vista mientras se navega, dentro del limite existente; Map/arrays de reconciliacion son locales y se descartan. Las notas de version siguen siendo una descarga bajo demanda, no precache. No promete eliminar todas las tareas largas, ahorro energetico/CO2 ni validacion en celular fisico. Referencia de la API conservada: [Cesium LabelGraphics](https://cesium.com/learn/cesiumjs/ref-doc/LabelGraphics.html).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-04-release-3`.

## v1.6.271 - 2026-10-04

- Cura el episodio importado como Batalla del rio Malalag: era una accion sin fecha, localizada en America y con padre regional generico. Lo identifica como Combate contra Datu Ali (1905), fecha el encuentro el 22 de octubre y lo vincula con la rebelion moro en Mindanao, Filipinas. Conserva aliases exactos y agrega el vinculo territorial filipino, sin representar al gobierno actual como beligerante en 1905.
- Mantiene limites historicos visibles: la documentacion regimental usa Malala/Malola, sin identificar coordenadas ni equipararlo automaticamente al municipio moderno de Malalag, Davao del Sur. Las bajas estadounidenses se atribuyen al relato regimental: un muerto inmediato y dos heridos, uno fallecido despues, no tres muertos. No fabrica totales de seguidores/civiles, tratado ni final de la rebelion; no adopta las calificaciones coloniales de las fuentes. La campana es descriptiva, la confianza general sigue siendo parcial y los partes escaneados no se presentan como verificados independientemente.
- Evidencia: regresion roja por fecha ausente; pruebas de jerarquia, aliases sin busqueda remota, unicidad y consistencia entre datos completos, metricas iniciales/busqueda, perfiles, timeline y detalle bajo demanda. Chrome desktop/mobile emulado verifica el titulo sin duplicar el ano, notas, fuentes, texto dentro del modal y una sola descarga al abrir/reabrir; reutiliza paginas existentes con un recorte pequeno de notas por viewport. Comparacion estructurada: solo Estados Unidos/Filipinas cambian en countries_full y un detalle nuevo. Una segunda aplicacion conserva los hashes SHA-256 de ambos datasets fuente. Conflictos sin fecha: 85 a 84; jerarquias provisionales: 19 a 18; 2000 conflictos unicos.
- Green coding: sin codigo de navegador nuevo, dependencias, polling, precalculos ni solicitudes iniciales adicionales. script.js (592928 bytes), countries_index (144225) y search_index (190923) conservan su peso; la metrica de conflictos de Filipinas se sincroniza. Costo necesario: detalle nuevo de 2974 bytes bajo demanda; indices de conflictos +259, timeline +270 y detalles +157 bytes; perfil de Filipinas +304 y fragmento de conflictos estadounidense +68 bytes. Tanda, pruebas y documentacion interna fuera del deploy; fuentes enlazadas sin empaquetar documentos. No afirma curaduria completa, validacion en celular fisico ni ahorro energetico/CO2.
- Fuentes: [archivo regimental del 22.o de Infanteria, transcripciones de 1906 y 1922](https://www.1-22infantry.org/history3/ali.htm) y [U.S. Army Heritage and Education Center, continuidad de la rebelion moro tras 1902](https://www.army.mil/article/47711/battle_of_san_jacinto).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-04-release-2`.

## v1.6.270 - 2026-10-04

- Corrige afirmaciones enganosas en las fichas: elimina el mensaje fijo de validacion exitosa que no consultaba evidencia, las fechas de respaldo inventadas y las fuentes genericas atribuidas a cualquier seccion sin metadata. Conserva las fechas registradas (incluido lastUpdated antiguo), distingue ausencia de evaluacion de listas vacias/cero explicitos y muestra la falta de fuentes sin inventarlas ni trasladarlas desde otra seccion.
- Traduce los estados de revision/procedencia en espanol e ingles y presenta el score como indicador de curaduria, limitado a 0-100 solo para su visualizacion. Explica que resume cobertura, estimaciones y revision interna, no exactitud certificada ni vigencia; los archivos/rutas son trazabilidad interna, no verificacion externa. Deduplica referencias identicas tras quitar espacios dentro de cada seccion y conserva sus textos escapados, sin convertirlos en enlaces ni descargar fuentes.
- Evidencia: la regresion roja reprodujo una fecha fabricada con metadata ausente. Pruebas VM cubren ausencia frente a cero/lista vacia, fechas registradas, fuentes aisladas/deduplicadas, estados bilingues, score invalido y HTML no confiable. El recorrido de entradas existente en Chrome desktop/mobile emulado prueba el selector real de idioma, metadata incompleta, restauracion de datos originales y ajuste de texto. Agrega un recorte pequeno de la lista de fuentes por viewport, sin paginas adicionales, cambios de presupuesto ni relajacion de casos.
- Green coding: app-country-panel.js pasa de 45701 a 47039 bytes (+1338), solo bajo demanda; script.js conserva 592928 bytes. Sin dependencias, solicitudes iniciales, polling, listeners, caches, precalculos ni telemetria nuevos. La deduplicacion recorre ocho listas al renderizar fuentes, no el dataset entero. Tooling/documentacion interna quedan fuera del deploy; changelog publico bajo demanda. La muestra de 183 perfiles tiene listas de fuentes y fecha registradas: las protecciones de ausencia cubren metadata incompleta/antigua, no implican que esos 183 perfiles carezcan de metadata. No cambia datasets, formulas ni rankings, no incorpora citas primarias nuevas ni resuelve toda la deuda de curaduria; mobile es emulado, sin afirmacion de ahorro energetico/CO2.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-04-release-1`.

## v1.6.269 - 2026-10-03

- Protege la automatizacion release:tag: antes podia etiquetar HEAD sin integrar ni comprobar evidencia y dar por correcta una etiqueta existente en otro commit. Ahora exige arbol limpio, conserva un SHA inmutable, ejecuta release:status, actualiza solo origin/main sin traer etiquetas y exige coincidencia exacta con ese main remoto. Recomprueba arbol/HEAD despues de validar y traer referencias. Una etiqueta en otro commit se rechaza sin moverla; una ya correcta es un no-op verificado. Sugiere subir exclusivamente refs/tags/vVERSION, nunca main ni todas las etiquetas, y no hace push automatico.
- Evidencia: la regresion roja creo una etiqueta en una rama temporal sin integrar. La prueba del CLI real verifica ramas pendientes, arbol sucio, etiqueta equivocada intacta, validacion fallida, cambio de archivo/HEAD durante validacion, remoto inaccesible, referencia local vieja, creacion anotada en el commit integrado, reintento sin validacion/fetch adicional y ausencia de push. Usa Git temporal y un validador pequeno simulado; las pruebas existentes de release-status cubren evidencia real vigente/ausente/obsoleta. No toca las etiquetas del proyecto en esas pruebas.
- Green coding: cambio interno, sin dependencias, bytes de codigo inicial, trabajo de navegador, polling, telemetria ni cache nuevo. Una lectura de evidencia y un fetch acotado solo al pedir crear una etiqueta; verificacion de un tag ya correcto no repite esos pasos. Costo: requiere conexion/permisos para comprobar main y puede obligar a regenerar evidencia antes de etiquetar. Pruebas finitas sin navegador ni red externa, con limpieza de temporales. No sustituye la proteccion/checks de GitHub, no garantiza que el remoto no cambie despues del fetch y no afirma ahorro energetico/CO2. Se integro como tooling sin invalidar el cache solo por politica de Git; esta release cambia la version por la correccion del mapa.
- Corrige una carrera al restaurar vistas/favoritos entre 2D y 3D: la pausa fija de 120 ms podia abrir/enfocar el pais antes de completar la geometria, y el reenfoque mundial posterior lo desplazaba. applyMapMode devuelve una promesa que espera morph, capa y preparacion de render; la restauracion espera tambien cuando el modo pedido ya es el pendiente. Una transicion cancelada/fallida no aplica su pais; entre restauraciones pendientes solo continua la ultima. Fallos de morph/capa/render liberan espera y recursos para un reintento explicito, sin rechazos no manejados de botones. Comprueba escena y modo de geometria activa para que volver a elegir una vista fallida repita el cambio necesario, aunque currentMapMode ya tenga el valor solicitado.
- El cambio de modo asume el unico reenfoque mundial final: loadMap recibe resetView: false en ese caso, conservando el reset por defecto y preserveView de las mejoras detalladas. Evita un reenfoque duplicado por capa nueva, cargas repetidas por eventos de fin y el timer especulativo de 120 ms. No evita la geometria necesaria del modo elegido ni cancela fisicamente una descarga que ya comenzo.
- Evidencia: las regresiones rojas aplicaban filtros/pais con la capa retenida y aceptaban un reintento sin cargar el mapa fallido. Pruebas aisladas cubren espera real, modo pendiente igual, ultima restauracion, cancelacion durante morph/capa, fallos/reintento y preferencias de movimiento reducido. Amplia las paginas ya existentes de entradas en Chrome desktop/mobile emulado: los selectores reales de vista y favorito cambian en ambas direcciones con carga retenida, no abren pais tras un fallo simulado, repiten el mismo favorito explicitamente y conservan ficha/resaltado con el renderer activo. Sin paginas ni capturas adicionales, cambios de presupuesto o relajacion de pruebas; no equivale a un celular fisico.
- Green coding: sin dependencias, descargas iniciales, precalculos, caches, polling, listeners ni timers permanentes nuevos. Reutiliza el listener/timer de la transicion, los retira antes de cargar y conserva solo una promesa pendiente mas un contador de restauracion. Costo necesario: script.js pasa de 591706 a 592928 bytes (+1222) y agrega comprobaciones pequenas por accion; pruebas/documentacion interna fuera del deploy, changelog bajo demanda. La correccion sincroniza vistas guardadas, no todos los clics manuales durante cargas; un morph o descarga que nunca termine puede requerir recarga. No afirma ahorro energetico/CO2 ni mejora causal de FPS.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-03-release-5`.

## v1.6.268 - 2026-10-03

- Corrige los selectores de vistas, favoritos y filtros guardados: la opcion vacia ya no aplica el primer elemento por Number("") === 0. Un helper puro en app-store valida indices decimales canonicos dentro de la lista; rechaza blancos, negativos, fracciones, notacion exponencial y valores fuera de rango sin cambiar filtros, pais, tema o modo. Las opciones reales 0/1 conservan su funcionamiento.
- Las nuevas vistas/favoritos guardan solo nombre, fecha, tema, modo, filtros y codigo de pais. Elimina panelState, que copiaba fichas completas de grupos pero applySavedView nunca utilizaba. Medicion local equivalente con los 48 paises de Asia del dataset completo: JSON UTF-8 de una configuracion pasa de 1950669 a 254 bytes al omitir ese campo; no representa toda la memoria pico ni un ahorro energetico/CO2. Evita serializar, escribir y retener esa copia por guardado; no descarga datos ni agrega precalculos.
- Evidencia: la prueba roja reprodujo que la opcion vacia llamaba a la restauracion. Pruebas aisladas verifican los tres handlers reales, limites de indices, configuracion pequena con grupos grandes/circulares, codigo de pais, deduplicacion y compatibilidad con vistas antiguas dentro del limite. Chrome desktop/mobile emulado verifica el cableado de las tres opciones vacias/reales y los botones reales de guardar vista/favorito contra localStorage y readPreferences. Reutiliza las paginas existentes de seguridad de entradas, sin paginas ni capturas exitosas adicionales.
- Green coding: helper compartido pequeno, sin dependencias, red, listeners, timers, polling ni caches nuevos. Conserva los limites de 10 vistas/8 favoritos y de 131072 caracteres al leer cada entrada, accesibilidad y avisos existentes ante falta de espacio. No borra ni migra automaticamente almacenamiento anterior; entradas antiguas que ya excedian ese limite siguen requiriendo recuperacion separada. No cambia la semantica de restauracion de grupos ni afirma prueba en celular fisico. Las pruebas y documentacion interna quedan fuera del deploy; el changelog publico agrega texto bajo demanda.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-03-release-4`.

## v1.6.267 - 2026-10-03

- Cura Paye (31 de julio de 1900): sustituye fecha ausente, region America y padre regional generico por Boac/Marinduque/Filipinas y la guerra filipino-estadounidense. Conserva un episodio global, vincula Estados Unidos y Filipinas y actualiza la metrica filipina de 7 a 8 en los indices de paises/busqueda y su timeline.
- Usa el registro del NHCP para fecha, lugar, unidades, mandos y cautivos; la Proclamacion 340 de 2000 para el centenario y Office of the Historian para el contexto colonial/guerrillero. Conserva la discrepancia primer/segundo encuentro de Marinduque, distingue 1900 del marcador instalado en 2000 y no confunde Paye con San Mateo de 1899. Separa los 2 militares estadounidenses capturados del civil ingles; no agrega al Reino Unido como bando, no inventa muertos/heridos o tratados ni presenta el episodio como cierre de la guerra. Confianza parcial y campana descriptiva.
- Evidencia: la regresion previa fallo por startYear ausente. Pruebas de curaduria/modal cubren fecha, jerarquia no provisional, alias local, titulo sin duplicar el ano, notas visibles, participantes, fuentes, unicidad y coherencia entre datos completos, perfiles, detalle bajo demanda, indices y timeline. Comparacion estructurada contra v1.6.266: solo Filipinas/Estados Unidos y un detalle nuevo. Los conflictos sin fecha bajan de 86 a 85 y las jerarquias provisionales de 20 a 19; se conservan 2000 conflictos unicos. La segunda aplicacion conserva los hashes SHA-256 de datos completos y detalles.
- Green coding: sin dependencias, codigo de navegador, polling, precalculos ni solicitudes iniciales adicionales. script.js, countries_index y search_index mantienen su peso; se actualiza la metrica filipina. Costo necesario: detalle bajo demanda de 3252 bytes, indice de conflictos +223, timeline +254, indice de detalles +141, perfil filipino +282 y fragmento estadounidense +55. El lote, sus pruebas y reportes quedan fuera del deploy; se enlazan las fuentes sin empaquetarlas. No se infiere ahorro de energia/CO2 ni se afirma curaduria completa o prueba en celular fisico.
- Corrige tambien el proceso de datos: build:data y fix:conflicts ejecutan compactStartupIndex despues de corregir conflictos/datos visibles y antes de construir los demas indices. Antes podian dejar la metrica de paises vieja hasta measure:startup. Una regresion roja de orden de etapas pasa a formar parte de las puertas de release; Paye verifica ademas los contadores reales de pais/busqueda contra la ficha completa. Costo interno: una lectura adicional del dataset completo, construccion del indice y comparacion de sus bytes por comando; no hay trabajo ni descarga adicional en el navegador, ni se reducen las verificaciones de release.
- compactStartupIndex reutiliza los helpers existentes con reintentos acotados y solo escribe si faltan/cambian los bytes compactos; sigue compactando JSON equivalente pero indentado. La prueba real en un dataset temporal pequeno reprodujo la escritura innecesaria antes del arreglo y verifica creacion, actualizacion del contador, bytes/mtime intactos al repetir y eliminacion de formato voluminoso. Cuatro procesos Node finitos de prueba, sin navegador, sleeps ni dependencias nuevas, con limpieza del temporal. Costo: leer tambien el indice liviano; evita una escritura de 144225 bytes en este proyecto cuando no cambia, pero no evita releer/reconstruir el dataset ni prueba ahorro energetico/CO2.
- Fuentes: [NHCP, Labanan sa Paye](https://philhistoricsites.nhcp.gov.ph/registry_database/labanan-sa-paye/), [Proclamacion 340, transcripcion de Lawphil](https://lawphil.net/executive/proc/proc2000/proc_340_2000.html) y [Office of the Historian, contexto de la guerra](https://history.state.gov/milestones/1899-1913/war).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-03-release-3`.

## v1.6.266 - 2026-10-03

- Cura el ataque a la estacion ferroviaria de Kramatorsk del 8 de abril de 2022: reemplaza un registro sin fecha, vinculado solo a Rusia y con textos genericos de cambio territorial. Lo enlaza tambien con Ucrania, precisa Donetsk y lo vincula con la invasion de 2022, sin tratar a los civiles como un segundo bando militar ni marcar cerrada la guerra madre por haber terminado ese episodio.
- Conserva fuentes y limites: OHCHR (informe publicado en septiembre de 2022, parrafo 24) registra 60 civiles muertos y 111 heridos; HRW/SITU (investigacion de febrero de 2023) documenta al menos 58 muertos y mas de 100 heridos. No suma ni homologa ambos recuentos. La atribucion a fuerzas rusas se identifica como conclusion de HRW/SITU, con su registro de la negacion rusa; no se presenta como sentencia judicial, no fija una unidad lanzadora ni confunde la estacion con ataques de 2023 a otros lugares de la ciudad. La campana es descriptiva y la confianza general sigue siendo parcial.
- Evidencia: regresion roja antes del arreglo; consistencia entre datos completos, indice de conflictos, timeline, perfiles publicos y detalle bajo demanda. Prueba aliases locales sin consultar Wikipedia, unicidad, notas visibles y titulo sin duplicar el ano. La comparacion estructurada con el commit anterior detecta cambios de pais solo en Rusia/Ucrania y un unico detalle nuevo. Una segunda aplicacion conserva exactamente los hashes SHA-256 de countries_full y detalles generados. Los conflictos sin fecha pasan de 87 a 86, conservando 2000 conflictos unicos y 20 jerarquias provisionales.
- Green coding: sin codigo de navegador nuevo, dependencias, polling, precalculos ni solicitudes iniciales adicionales. script.js, countries_index y search_index conservan su peso; search_index actualiza la metrica de conflictos de Ucrania. Costo necesario: detalle bajo demanda de 3395 bytes; indices de conflictos +266, timeline +294 y detalles +180 bytes; perfil de Ucrania +327 y fragmento de conflictos de Rusia +202 bytes. El lote y sus pruebas quedan fuera del deploy. Las fuentes se enlazan sin empaquetar documentos; no se infiere ahorro energetico/CO2 ni se afirma curaduria completa.
- Fuentes: [OHCHR, informe de 2022, parrafo 24](https://ukraine.un.org/sites/default/files/2022-09/ReportUkraine-1Feb-31Jul2022-en.pdf) y [HRW/SITU, investigacion de 2023](https://www.hrw.org/video-photos/interactive/2023/02/21/death-at-the-station/russian-cluster-munition-attack-in-kramatorsk).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-03-release-2`.

## v1.6.265 - 2026-10-03

- Limita las capturas PNG/PDF a 4000000 pixeles y 8192 px por lado. Reduce la escala preferida solo hasta 1; si el informe no cabe a esa resolucion, avisa en espanol/ingles que hay que reducir la seleccion o cerrar secciones y volver a exportar. No recorta contenido ni crea paginas adicionales. Es un presupuesto del proyecto, no una garantia universal de capacidad del navegador.
- Comprueba dimensiones antes de html2canvas, vuelve a calcular escala sobre el clon despues de fuentes/layout y valida el canvas antes de codificar. Rechaza data:, y salidas PNG vacias en lugar de entregar una descarga invalida. Retira el iframe propio obtenido en onclone, tambien cuando ese callback rechaza un informe que crecio; conserva limpieza de informe/canvas, bloqueo entre formatos y reintento explicito. Un fallo anterior a onclone no permite obtener ese iframe; una captura que nunca resuelva sigue requiriendo recarga.
- Evidencia: la regresion de informe de 24000 px fallo antes del arreglo. Un constructor del jsPDF instalado mostro que una pagina pedida de 1200x24000 px quedaba en 1200x10800, sin crear un archivo ni un canvas gigante. Pruebas aisladas cubren ambos formatos, limites, layout clonado, escala, salida vacia, errores y recuperacion. Chrome desktop/mobile emulado verifica rechazo antes de capturar, crecimiento del clon con la libreria real, cero descargas/DOM residual y exportaciones normales PNG/PDF con dimensiones dentro del presupuesto y pixeles no vacios. Agrega dos recortes pequenos de aviso y un intento de clon rechazado por viewport a los recorridos existentes; no agrega paginas ni capturas exitosas adicionales, y no sustituye un celular fisico.
- Green coding: app-export-share.js pasa de 10972 a 12762 bytes (+1790), solo bajo demanda; no agrega dependencias, solicitudes iniciales, polling, timers, caches ni telemetria. Evita asignar el canvas de salida y codificar imagenes que exceden el presupuesto conocido; agrega comprobaciones aritmeticas y lecturas de layout solo al exportar. 4 millones de pixeles RGBA representan unos 16 MB de un buffer de salida, no la memoria pico: clon del documento/mapa, fuentes, base64 y PDF tienen costos adicionales. El informe DOM todavia se construye antes de medir, y la comprobacion final no deshace una asignacion inesperada ya realizada por la libreria. Los informes demasiado largos ahora requieren una seleccion mas chica; no se promete paginacion ni ahorro de energia/CO2.
- Seguimiento de publicacion: el PR #11 de v1.6.264 paso la puerta completa de GitHub sin aumentar el plazo de npm test ni quitar casos. Se integro en main y se etiqueto el commit integrado con el mismo contenido validado. Su despliegue conserva su propia puerta; esta nueva correccion requiere validacion independiente.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-03-release-1`.

## v1.6.264 - 2026-10-02

- Corrige la consistencia de exportaciones PNG/PDF: toma el contexto al solicitar el informe, antes de esperar el modulo. Valida seleccion, idioma, tema, modo, pais/contexto, comparador, benchmark y filtros/seleccion de rankings antes de cargar librerias y antes de clonar. Si ya no coinciden, o el nodo fue retirado/ocultado mediante hidden, termina con false y un aviso accesible para exportar la vista actual, sin captura, descarga ni reintento automatico.
- Conserva el informe separado del DOM vivo una vez iniciada la captura: cambiar la interfaz durante html2canvas no invalida ese snapshot ya coherente. No agrega un snapshot temprano que clone informes cuando las herramientas no estan disponibles. Los cambios que vuelven exactamente al mismo contexto antes de capturar siguen siendo validos; no observa todas las mutaciones transitorias ni congela revisiones de datos que mantengan la misma seleccion.
- La regresion aislada reprodujo una exportacion que seguia adelante tras cambiar la vista. Agrega pruebas de espera de modulo/librerias, ambos formatos, cambio de pais/idioma/tema/modo/filtros/comparador, nodo retirado/oculto, reintento explicito y snapshot iniciado. Compartir texto conserva su contrato y no adquiere guardas de DOM. Amplia el recorrido de exportaciones existente en Chrome desktop/mobile emulado, sin paginas adicionales: retiene modulo y libreria, cambia filtros reales, comprueba cero informes/descargas obsoletos, aviso role=status que cabe en mobile y PNG/PDF reales del nuevo intento. Conserva SRI alterado, limpieza, doble clic y comprobacion de pixeles; no sustituye un celular fisico.
- Green coding: script.js pasa de 591149 a 591660 bytes (+511) y app-export-share.js de 10636 a 10972 (+336), este ultimo solo bajo demanda. Compara una clave pequena de estado y consulta conexion/ancestros del nodo, sin recorrer paises, forzar layout, copiar informes, observar DOM, agregar dependencias, polling, temporizadores, caches ni solicitudes iniciales nuevas. Si la vista cambio durante el import, evita iniciar las librerias de captura; si ya cargaron, reutiliza las existentes para el nuevo intento.
- Diagnostico de rendimiento separado de la release: una traza desktop de arranque/movimiento con el profiler existente apunta principalmente a compilacion de shaders de Cesium y no reproduce exactamente los dos picos de 201/202 ms anteriores. Los tiempos incluyen instrumentacion y no son comparables al benchmark de 60 s; no se cambia calidad visual ni se afirma una mejora de FPS, energia o CO2 atribuible a esta correccion.
- Seguimiento de publicacion: la puerta de main de v1.6.263 fallo al capturar el aviso de recuperacion de curaduria. El locator esperaba estabilidad/visibilidad hasta que el aviso transitorio desaparecia; no fallo una comprobacion de datos ni se publico esa version. Un helper exclusivo de pruebas verifica role=status, estado visible y limites del viewport en una consulta, y captura un recorte acotado de la pagina con transiciones desactivadas para esa imagen. Se usa en cinco capturas existentes; no alarga avisos, aumenta timeouts, reintenta flujos ni oculta errores de captura. Agrega regresiones de limites, aviso expirado/oculto, rol incorrecto y propagacion del error; conserva las pruebas de reemplazo de nodos. Costo: recortes temporales con un pequeno margen para la transicion, sin paginas, imagenes adicionales, dependencias ni cambios al runtime. No garantiza capturas frente a cualquier demora de fuentes/GPU; un aviso ya expirado sigue haciendo fallar la prueba. Referencia: [page.screenshot, Playwright](https://playwright.dev/docs/api/class-page#page-screenshot).
- Seguimiento de CI (2026-10-03): los avisos ya pasaron en el PR #11, pero npm test agoto su limite global de 20 minutos durante el recorrido desktop. Reduce el sobremuestreo del test de arrastre: 120 pasos interpolados pasan a 28 movimientos nativos en sus cuatro variantes desktop/mobile, con y sin requestIdleCallback. Conserva las seis posiciones por variante, contacto sostenido, pausas de 1500/70 ms, verificacion de cero trabajo durante el gesto y ejecucion unica despues de soltar; agrega una comprobacion de desplazamiento de camara tras la pausa. No elimina casos ni cambia timeouts, presupuestos, navegador, calidad del mapa o runtime. Registra tiempos por recorrido con lecturas puntuales, sin monitor ni polling nuevos. La prueba focalizada local con CI=true paso antes y despues: 93.99 s frente a 44.74 s, una ejecucion por revision en el mismo equipo; no equivale al runner Linux ni garantiza su duracion. Green coding: evita eventos sinteticos/interpolaciones y su trabajo visual innecesario, sin dependencias, paginas, procesos, descargas ni capturas adicionales; costo acotado de una comprobacion de camara y logs por recorrido. No es un stress test de todos los ritmos de entrada ni una medicion de energia/CO2; GitHub debe validar el cambio antes de publicar.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-02-release-7`.

## v1.6.263 - 2026-10-02

- Corrige la recuperacion de datos historicos adicionales: loadRuntimeCuration guardaba una promesa resuelta con {} despues de fallar, y loadScriptOnce dejaba el script fallido en el DOM. Una nueva apertura de Historia o Fuerzas armadas ahora puede reintentar sin recargar la pagina; conserva el otro script si ya cargo. No cambia ni inventa datos historicos.
- Retira los listeners de load/error al terminar, tambien con consumidores simultaneos o fallos sincronos al insertar el script. Un evento load sin la API global esperada ya no se considera una carga valida. Solo marca/aplica la curaduria cuando estan disponibles ambos scripts; reutiliza cargas exitosas y no agrega reintentos automaticos, polling, temporizadores ni cache nuevo.
- Un fallo de curaduria muestra un aviso accesible en espanol/ingles que pide comprobar la conexion y volver a abrir la seccion, sin mover el foco. La regresion aislada reprodujo la promesa fallida retenida antes del arreglo; prueba reintento, carga parcial, concurrencia, listeners, API ausente e insercion fallida. Amplia el recorrido existente de conflictos en Chrome desktop/mobile emulado, sin paginas adicionales: corte de app-curation, aviso role=status que cabe en mobile, recuperacion por teclado y exactamente dos solicitudes de curaduria/una de reglas. Conserva las pruebas de notas, fuentes y respuestas tardias; no sustituye un celular fisico.
- Green coding: script.js pasa de 590397 a 591149 bytes (+752), costo acotado para recuperar una funcion. Mantiene los scripts historicos fuera del arranque y evita descargar de nuevo el que ya cargo; retira nodos fallidos y listeners sin dependencias, caches persistentes ni descargas especulativas nuevas. Una solicitud que no termine ni emita error sigue pendiente: no se agrega un timeout que permita reevaluaciones concurrentes de scripts clasicos. No mide energia/CO2 ni garantiza recuperacion de fallos de ejecucion interna con efectos parciales.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-02-release-6`.

## v1.6.262 - 2026-10-02

- Evita exportaciones PNG/PDF simultaneas por clics repetidos, que podian clonar el informe y capturar varios canvas a la vez. Un indicador privado, compartido entre formatos, se activa antes de cargar librerias y se libera en finally. Una accion posterior puede volver a exportar; no encola ni repite automaticamente el formato rechazado y muestra un aviso accesible de exportacion en curso.
- Comparte el flujo de captura/generacion entre PNG y PDF conservando escala, fondo, orientacion, nombres, SRI y carga bajo demanda. Incluye la construccion del informe dentro del manejo de errores: un fallo al clonar ahora se anuncia y termina sin rechazo no manejado. Errores de librerias, captura, codificacion y guardado tambien liberan el bloqueo y retiran el informe temporal.
- Pone ancho/alto del canvas transitorio a cero despues de generar el archivo, tambien si falla la codificacion o el PDF. La prueba de navegador conserva un PNG no vacio y un PDF valido y comprueba dimensiones cero tras finalizar. No se mide memoria pico ni se garantiza cuando el navegador devuelve la RAM al sistema.
- La regresion reprodujo dos llamadas simultaneas al cargador para distintos formatos antes del arreglo, no dos descargas de la misma libreria. Pruebas aisladas verifican una sola captura/descarga, bloqueo durante carga/captura, reintento explicito, limpieza, fallos e idioma. Amplia el recorrido de exportacion existente en Chrome desktop/mobile emulado, sin nuevas paginas: PDF retenido, segundo clic en PNG, aviso role=status que cabe en mobile, una sola captura, dimensiones finales y archivos reales. Mantiene la prueba de SRI alterado; no sustituye un celular fisico.
- Green coding: app-export-share.js pasa de 10536 a 10636 bytes (+100), solo bajo demanda; script.js y el nucleo inicial conservan 590397 y 889879 bytes. Unifica trabajo duplicado y limita a una exportacion pendiente, sin dependencias, precargas, polling, cache ni temporizadores nuevos de exportacion. Reutiliza el aviso y su temporizador existentes. No cambia datos ni infiere ahorro energetico o de CO2.
- Limites: una captura que nunca resuelva sigue pendiente hasta recargar; no se agrega un timeout que deje capturas simultaneas en segundo plano. No establece un limite de dimensiones para informes largos ni confirma que el usuario haya guardado el archivo en disco: true indica entrega al mecanismo de descarga.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-02-release-5`.

## v1.6.261 - 2026-10-02

- Corrige la recuperacion de modulos diferidos: una descarga fallida quedaba guardada como false durante toda la sesion, por lo que volver a pulsar Compartir u otra funcion no la recuperaba. Retira la promesa fallida, comparte intentos simultaneos y conserva las cargas exitosas.
- Chromium tambien retiene la URL de un import fallido. Permite hasta tres intentos por modulo/sesion, con dos variantes de URL acotadas y solo ante errores reconocidos de descarga. No crea bucles, temporizadores, precargas ni un reintento al reconectar; hace falta una nueva solicitud de la funcion. Al agotar intentos pide recargar. Los errores de codigo o no reconocidos piden recarga sin volver a evaluar posibles efectos parciales; solo admite nombres propios del registro de modulos.
- Reutiliza el aviso accesible existente, en espanol/ingles, en vez de dejar el boton sin respuesta visible. Las regresiones reprodujeron tanto la promesa retenida como el import fallido de Chromium; verifican concurrencia, reutilizacion, aislamiento entre modulos, limite de intentos, errores de codigo y arranque sin el modulo de avisos.
- Chrome verifica corte/restauracion de la descarga del modulo, boton real de Compartir en Rankings, reintento con teclado, aviso role=status y ancho mobile, sin recargar la pagina. Las solicitudes se interceptan y el portapapeles se simula; no sustituye un celular fisico ni prueba todos los modulos/navegadores. Un fallo transitivo de una dependencia con URL retenida puede requerir recarga aunque el modulo principal se reintente.
- Green coding: script.js pasa de 588985 a 590397 bytes (+1412), necesarios para recuperacion y feedback; agrega un mapa limitado a los 14 nombres registrados y como maximo dos URL adicionales por modulo fallido. Sin dependencias, polling, descargas de inicio adicionales ni cambios de datos. La cache offline existente conserva su limite de 80 entradas; no se crea almacenamiento nuevo ni se infiere ahorro energetico o de CO2.
- Referencia y limites del cache de modulos: [import(), MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-02-release-4`.

## v1.6.260 - 2026-10-02

- Corrige Compartir: cancelar el dialogo nativo provocaba igualmente una copia al portapapeles. AbortError termina la accion sin copiar, mostrar exito ni registrar un error; la API tambien usa ese error cuando no hay destinos, y no permite distinguir ambos casos. Una entrega al mecanismo nativo tampoco se anuncia como envio confirmado.
- Maneja rechazos y errores sincronos del portapapeles, asi como navegadores sin APIs de compartir/copiar. Confirma copia solo despues de que writeText termine y muestra un aviso accesible de fallo si no hay un destino disponible. Conserva el fallback de copia para otros errores de compartir; no agrega reintentos automaticos ni solicita permisos de antemano.
- Un indicador privado del modulo evita compartir/copiar dos veces por toques repetidos mientras la primera accion esta pendiente, y se libera al terminar o fallar. La prueba reprodujo la copia no deseada antes del arreglo; las regresiones cubren cancelacion, entrega nativa, permisos rechazados, APIs ausentes, fallback, idioma, concurrencia y recuperacion.
- Chrome verifica el boton real de Rankings, teclado, aviso con role=status y ancho mobile, cancelacion sin sobrescribir el portapapeles, copia fallida/recuperada y doble toque. Las APIs nativas/permisos se simulan: no valida el dialogo de un sistema operativo ni un celular fisico.
- Green coding: app-export-share.js pasa de 9965 a 10536 bytes (+571), solo bajo demanda. script.js y el nucleo inicial conservan su peso. Reutiliza el aviso existente, sin dependencias, red, cache, DOM, polling o temporizadores nuevos para compartir. El import del manifest compartido de 674 bytes ya existente se mantiene; compartir texto no descarga html2canvas ni jsPDF. No se infiere ahorro energetico o de CO2.
- Referencias de comportamiento: [Navigator.share, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) y [Clipboard.writeText, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText).
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-02-release-3`.

## v1.6.259 - 2026-10-02

- Corrige Noticias: una respuesta tardia de Argentina reemplazaba la seleccion de Brasil. Captura pais/tema/idioma, cancela la consulta anterior y valida la accion despues de cargar el modulo y los titulares. Un render de fondo del mapa/ficha conserva la seleccion explicita y el resultado de Noticias.
- El plazo de 2500 ms por intento incluye cabeceras y cuerpo JSON; antes terminaba al llegar las cabeceras y podia quedar esperando indefinidamente. Cierre, pagina oculta, offline y Save-Data cancelan la solicitud, retiran temporizadores/listeners y no reinician descargas al volver. Cerrar/reabrir limpia el indicador de carga; los estados permiten reintento explicito y conservan busqueda externa.
- Limita la cache de sesion a 16 entradas pais/tema, 4 titulares con campos acotados por entrada y TTL de 20 minutos. Reutiliza resultados al cambiar de tema o idioma, incluidos offline/Save-Data, sin guardar fallos ni entradas canceladas. No es una cache persistente offline ni un limite de bytes de respuesta: la memoria transitoria del JSON completo sigue dependiendo del proveedor.
- Evita recorrer y ordenar los 183 paises cuando Noticias esta cerrado u oculto. Respeta movimiento reducido al desplazar el panel y anuncia estados con role=status, sin mover el foco. Sin dependencias, polling, precargas ni reintentos automaticos nuevos; agrega listeners de disponibilidad durante la vida de la pagina y comprobaciones acotadas a acciones del usuario.
- La regresion unitaria reprodujo el reemplazo tardio antes del arreglo. Prueba demoras de modulo/cabeceras/cuerpo, cancelacion, cambios de seleccion/idioma, deduplicacion, expiracion/LRU, limites de campos y errores HTTP/datos invalidos. Chrome verifica controles reales, cache por tema, respuestas tardias, reapertura, teclado, offline/Save-Data y ancho del panel en escritorio y movil emulado; no sustituye un telefono fisico. Los titulares de prueba se simulan sin consultar al proveedor externo.
- Green coding: script.js pasa de 582532 a 588985 bytes (+6453), necesario para el control de solicitudes/cache/estados; app-news-ui.js agrega 14 bytes de accesibilidad. No modifica datasets ni afirma ahorro energetico o de CO2 a partir de estas pruebas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-02-release-2`.

## v1.6.258 - 2026-10-02

- Corrige el reintento de conflictos que dejaba visible el aviso de error aunque los datos ya se hubieran descargado. La publicacion de v1.6.257 en main detecto esa carrera y bloqueo Pages: un render de la misma ficha invalidaba la accion pendiente por usar un token de render como token de seleccion.
- Valida pais, tipo de ficha, seccion activa y modal abierto al terminar la descarga y la curaduria, y antes del desplazamiento diferido. Un redibujado del mismo pais/seccion permite actualizar la lista; cerrar, cambiar de pais o navegar a otra seccion impide acciones tardias. Conserva los tokens de carga/render de fichas y la deduplicacion de solicitudes.
- La regresion unitaria fallo antes del arreglo. Agrega pruebas de redibujado, cierre, cambio de pais/seccion/tipo y espera de curaduria. La E2E retiene la respuesta valida del reintento y reemplaza la ficha antes de liberarla, en escritorio y movil emulado; exige lista visible, aviso retirado y exactamente dos solicitudes (fallo y reintento explicito), sin datasets masivos.
- Green coding: reutiliza el render coalescido existente y agrega comprobaciones acotadas a la accion y su temporizador de 80 ms. Sin polling, cache, dependencias, precarga ni reintentos automaticos nuevos; no modifica datos historicos. script.js pasa de 582397 a 582532 bytes (+135), dentro del presupuesto. No se infiere ahorro energetico ni de CO2; movil emulado no sustituye un telefono fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-10-02-release-1`.

## v1.6.257 - 2026-09-28

- Corrige interrupciones de busqueda, fichas, bienvenida, ayuda, controles de mapa y quiz cuando el navegador bloquea localStorage o se agota su cuota. Una regresion de navegador reprodujo que buscar Argentina no abria la ficha con escrituras bloqueadas; el historial opcional ya no interrumpe la seleccion.
- Centraliza las lecturas/escrituras del runtime en accesos protegidos. Las acciones siguen funcionando en la pestana actual aunque no persistan; los guardados explicitos avisan del fallo sin borrar datos previos. Los favoritos de pais ya no muestran una confirmacion de exito si el guardado falla. El quiz conserva la mejor racha de la sesion aunque el registro persistido sea anterior o invalido.
- Las notas indican si no se pudieron leer o guardar. Un borrador no persistido conserva su texto al renderizar otra seccion del mismo pais y puede volver a guardarse con la siguiente edicion si se recupera el almacenamiento. El aviso pide copiar el texto antes de cerrar la ficha o cambiar de pais; una recarga tampoco conserva ese borrador. No se crea un backup ni un cache silencioso.
- Agrega regresiones deterministas de acceso denegado, cuota agotada, recuperacion y confirmaciones de favoritos. La E2E prueba arranque, busqueda/ficha, controles, quiz, notas y recuperacion en escritorio y movil emulado; comprueba que el aviso se ajuste al ancho disponible.
- Seguimiento de CI (2026-09-29): la captura de notas encontro un nodo reemplazado por un render diferido. Permite una sola recaptura, exclusivamente ante ese error; no repite el flujo ni omite fallos, y vuelve a verificar borrador, aviso y ancho despues de capturar. Pruebas deterministas cubren exito, reemplazo, limite de intentos, pagina cerrada y otros errores. Costo limitado al test: hasta una captura adicional en esa carrera, sin cambios al runtime, cache o dependencias.
- Separa la concurrencia de la auditoria semanal y la publicacion: la auditoria del 28/09 cancelo la release de main por compartir grupo. Conserva la cancelacion de ejecuciones obsoletas dentro de cada grupo y todos los controles de publicacion. Agrega regresion YAML; no agrega frecuencia ni jobs, aunque una auditoria y una release ahora pueden completar sus trabajos en paralelo sin desperdiciar una publicacion interrumpida.
- Seguridad (2026-10-02): la auditoria de release detecto DOMPurify 3.4.15 afectado por [GHSA-p98j-92pf-mc4p](https://github.com/cure53/DOMPurify/security/advisories/GHSA-p98j-92pf-mc4p). Actualiza solamente esa dependencia compartida por Cesium y jsPDF a 3.4.16 y regenera el motor, manifest y licencias. La auditoria vuelve a cero paquetes vulnerables conocidos. Cesium sanitiza cadenas HTML de creditos y el PDF usa imagenes; no se demostro explotacion del caso IN_PLACE con hooks descrito en el aviso dentro de esos flujos.
- Costo de la correccion de seguridad: motor de 3428249 a 3429613 bytes (+1364), dentro de 3500000; script.js y countries_index conservan su peso. Las distribuciones de exportacion no cambian, y no se agregan paquetes, solicitudes ni precache. Conserva version/cache de v1.6.257 porque esta release sigue sin publicarse; requiere volver a medir el bundle y validar mapa, exportaciones y offline. No se infieren ahorros energeticos.
- Green coding: sin dependencias, red, polling, borrado ni reintentos automaticos nuevos. Reutiliza el texto de la ficha abierta, sin coleccion adicional de borradores; intenta persistir solo en las acciones existentes. script.js pasa de 580896 a 582397 bytes (+1501) y el modulo diferido de ficha de 45446 a 45701 (+255). No se infiere ahorro energetico o de CO2.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-28-release-1`.

## v1.6.256 - 2026-09-27

- Seguridad de publicacion: activa y verifica proteccion de `main` con PR obligatorio y `release-gate` de GitHub Actions requerido, tambien para administradores; bloquea force push y borrado. No exige un segundo revisor, para conservar el trabajo del mantenedor unico.
- Fija por SHA oficial las ocho referencias restantes a Actions con tags modificables y agrega regresiones YAML para todos los workflows. Dependabot propone actualizaciones agrupadas semanales, con hasta dos PRs abiertas, sin fusion automatica ni permisos adicionales.
- Corrige enlaces de fuentes y noticias: URL ausente, vacia o relativa ya no se resuelve contra GeoRisk. Las referencias sin direccion quedan como texto y las noticias invalidas usan la busqueda externa existente.
- Rechaza protocolos distintos de HTTP(S), valores no textuales y credenciales incrustadas en enlaces externos. Conserva las direcciones absolutas validas, sus parametros y referencias, sin descargarlas ni comprobarlas en red. El escape HTML sigue siendo independiente de la validacion de URL.
- La regresion reprodujo el enlace incorrecto a la app antes del arreglo. Agrega casos deterministas de esquemas, rutas, vacios, credenciales y escape, ademas de render real de enlaces de fuentes/noticias en escritorio y movil emulado dentro de la E2E de entradas no confiables. No se afirma una auditoria integral de XSS ni de reputacion de destinos externos.
- Green coding: sin dependencias, precargas ni solicitudes nuevas; dos validaciones acotadas al renderizado. script.js pasa de 580753 a 580896 bytes (+143); countries_index y search_index mantienen su peso. La tanda de infraestructura agrega una prueba YAML pequena y CI sobre propuestas de actualizacion, no codigo de navegador. No se atribuye ahorro energetico a estos cambios. Esta release actualiza la cache por la correccion de runtime, no solo por la configuracion de GitHub.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-27-release-3`.

## v1.6.255 - 2026-09-27

- Cura los combates del rio Pecos (1864) y Sunset Pass (1874): reemplaza fechas ausentes y padres regionales genericos por sus guerras navajo/apaches, precisa ubicacion, participantes, cronologia y limites documentales. Normaliza el nombre de Pecos al espanol y conserva aliases de importacion.
- Pecos usa el 5 de enero documentado en el parte de Wallen del dia 6, no el 4 de algunas sintesis. Separa 40 muertos reportados de una estimacion adicional de 25 muertos o heridos no localizados; no los convierte en 65 muertos confirmados. Incluye los 2 apaches heridos reportados y distingue lesiones por congelacion sin total conocido.
- Sunset Pass conserva el 1 de noviembre de 1874, la herida grave de King y el rescate de Taylor, sin inventar bajas totales o un vencedor territorial. No confunde el combate con la condecoracion de abril de 1875 ni usa una novela como parte militar. Ambas fichas declaran confianza parcial y la perspectiva estadounidense de sus fuentes.
- La auditoria pasa de 22 a 20 jerarquias provisionales y de 89 a 87 conflictos sin fecha, conservando 2000 conflictos unicos. Los cambios historicos se limitan a estos dos registros de Estados Unidos, sin modificar datos brutos ni otras guerras.
- Agrega regresiones de fechas, limites de bajas, aliases locales sin red, unicidad y consistencia entre datos completos, perfiles publicos, timeline, indices y detalles bajo demanda. El lote se verifica tambien por reaplicacion sin cambios de datos.
- Green coding: sin modulos de navegador, dependencias, precalculos ni solicitudes iniciales nuevas; script.js, countries_index.json y search_index.json conservan su peso. Costo necesario: dos detalles bajo demanda de 3933 y 3345 bytes; indices de conflictos +437, timeline +268 y detalles +308 bytes; fragmento de conflictos de Estados Unidos +96 bytes. Las fuentes se enlazan sin empaquetar documentos. No se atribuye ahorro energetico ni de CO2 a estos indicadores.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-27-release-2`.

## v1.6.254 - 2026-09-27

- Cura la expedicion de Taraca (2-11 de abril de 1904) con el parte de Leonard Wood y contexto del U.S. Army Center of Military History: corrige America por Mindanao, enlaza Filipinas y reemplaza el padre regional generico por la rebelion moro. Agrega participantes, cronologia, resultado y consecuencias sin inventar un tratado de cierre.
- Atribuye las bajas al parte estadounidense y separa muertos en combate, ahogamiento y heridos de la expedicion principal. No presenta los recuentos parciales de defensores como un total ni suma combates posteriores. La ficha declara confianza parcial y el vinculo territorial de Filipinas, no un gobierno independiente beligerante en 1904.
- La auditoria pasa de 23 a 22 jerarquias provisionales y de 90 a 89 conflictos sin fecha; conserva 2000 conflictos unicos. Paye sigue pendiente: hay episodios distintos con ese nombre y el registro importado no permite identificarlos con seguridad.
- Agrega regresiones de aliases, fechas, fuentes, unicidad y coherencia entre datos completos, indices, perfiles publicos y detalle fragmentado. Una segunda aplicacion del lote no modifica paises ni detalles; la comparacion con la version anterior confirma cambios historicos solo en Taraca, para Estados Unidos y Filipinas.
- Green coding: sin codigo de ejecucion, dependencias, precalculos ni descargas iniciales nuevas. script.js (580753 bytes), countries_index.json (144225 bytes) y search_index.json conservan su peso. Costo necesario de datos: detalle bajo demanda de 3890 bytes; indices de conflictos +221, timeline +266 y detalles +152 bytes; perfiles de Filipinas +276 y conflictos de Estados Unidos +47 bytes. Las fuentes se enlazan, no se incluyen sus documentos; no se afirma ahorro energetico o de CO2.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-27-release-1`.

## v1.6.253 - 2026-09-26

- El mapa respeta movimiento reducido del sistema: enfocar paises y pasar entre 2D/3D usa duracion cero; cambiar la preferencia durante un vuelo/transicion completa el destino sin perder callbacks ni seleccion.
- Una rotacion guardada no arranca con movimiento reducido y un cambio del sistema detiene la activa. Conserva el valor guardado y permite activacion explicita desde el boton; quitar la preferencia no reinicia la rotacion por sorpresa.
- Green coding: evita interpolaciones de camara no deseadas mediante un unico listener de pagina, sin polling, descargas ni dependencias adicionales. Costo de codigo: script.js pasa de 580241 a 580753 bytes (+512); conserva los presupuestos. No cambia el arrastre manual y no se atribuyen ahorros de energia/CO2 sin medicion.
- Agrega regresiones de preferencia inicial/en vivo, modos 2D/3D, fallback, callbacks, persistencia y control de rotacion. Chrome verifica fichas y canvas interactivo en escritorio y movil emulado; no sustituye una prueba en telefono fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-26-release-2`.

## v1.6.252 - 2026-09-26

- Establece green coding como criterio permanente en AGENTS.md, GREEN_CODING.md, guia de contribucion y plantilla de PR: suficiencia, uso eficiente de recursos, longevidad, accesibilidad y evidencia sin afirmaciones ambientales no medidas.
- Elimina el precalculo especulativo de geometria del modo alternativo; su primera apertura prepara bajo demanda y las siguientes reutilizan cache. Respeta Save-Data evitando geometria detallada automatica, con el costo explicito de bordes menos precisos a zoom cercano.
- Cancela sondeos de FPS en reposo/segundo plano y del watchdog de render al ocultar la pagina. Conserva deteccion de cero frames, recuperacion de errores y cierre del monitor inicial a los 60 s; pruebas verifican reanudacion sin duplicados y liberacion de listeners.
- Agrega test:green-coding a las pruebas de arranque existentes, pre-push y release, sin dependencias nuevas. Los indicadores de bytes, tareas y frames no se presentan como mediciones de energia o CO2.
- Verificacion focal en Chrome: cero intervalos FPS en reposo, cero watchdogs de render con visibilidad oculta simulada, una sola reanudacion y fichas/2D/3D operativos. Save-Data evita la solicitud adicional del GeoJSON detallado (256950 bytes locales sin comprimir); no se estima ahorro de CO2.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-26-release-1`.

## v1.6.251 - 2026-09-25

- Cura Notch (2 de agosto de 1950) y Punk Hill (8 de marzo de 1777) con fuentes historicas identificadas: fecha, guerra, campana, bandos, secuencia y resultado. Notch deja de situarse en America y se enlaza a ambas Coreas; Punk Hill tambien se enlaza al bando britanico.
- Conserva las limitaciones de las fuentes: las bajas aproximadas de Notch no se presentan como muertos ni se mezclan con combates cercanos; la falta de cifras en Punk Hill no se convierte en cero. Mantiene fuentes profundas bajo demanda.
- Agrega pruebas de coherencia entre datos completos, indices, fichas publicas y detalles fragmentados, unicidad de nombres y resolucion de aliases. No modifica las otras entradas ambiguas sin evidencia suficiente.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-25-release-3`.

## v1.6.250 - 2026-09-25

- Corrige un falso exito de `release:status`: ahora devuelve codigo de error y motivos accionables cuando encuentra bloqueos, deteniendo los procesos que lo invocan.
- Rechaza auditorias ausentes o danadas y reportes de otra version de paquete/app/cache. Conserva las advertencias de rendimiento separadas de los bloqueos.
- Vincula las mediciones a una huella SHA-256 de las fuentes publicas, dependencias y medidor. Detecta cambios de contenido del mismo tamano, assets nuevos o eliminados y evita confiar en un manifest viejo de dist. Comparte con el build la lista de archivos publicos, sin ampliar lo publicado.
- Agrega regresiones ejecutables para los casos anteriores, sin modificar datasets, presupuestos ni comportamiento del mapa. La comprobacion local de reposo en escritorio/3D y movil emulado/2D no reprodujo renders periodicos (0 cuadros en 5 segundos por perfil); no se atribuye una mejora de FPS a este cambio.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-25-release-2`.

## v1.6.249 - 2026-09-25

- La E2E del scheduler verifica desplazamiento real, sin depender de consultar un evento transitorio de movimiento. Agrega un filtro para diagnosticar recorridos finales y ajusta el plazo total de la bateria a 20 minutos segun tiempos de CI, sin ampliar limites individuales de la app ni omitir pruebas.
- Corrige trabajo diferido durante contactos sostenidos sobre el mapa: una pausa de la camara ya no cuenta como quietud mientras quede un puntero presionado. Reutiliza el registro de contactos, respeta multitouch/cancelacion y agrega regresiones con y sin requestIdleCallback.
- Acota las esperas y agrega tiempos por fase a la E2E de datos iniciales demorados. Libera la respuesta despues de comprobar controles bloqueados y arrastre real, antes de capturar WebGL; conserva el caso independiente del timeout de 20 segundos, las respuestas tardias y la recuperacion por recarga.
- Ajusta las E2E de rotacion y etiquetas para no confundir el fallback automatico o los perfiles limitados de CI con fallos de dibujo. Conserva las verificaciones de movimiento por frame, pixeles de texto y calidad adaptativa, y prueba los valores iniciales de etiquetas por dispositivo/preferencia.
- El gate remoto bloqueo el primer intento de publicacion por timeout de arranque. Corrige la hidratacion critica de paises: conserva batches chicos pero usa prioridad `user-visible`, sin depender de una cola `background` que puede quedar postergada. Agrega regresiones con esa cola retenida y diagnostico de pasos de arranque en CI.
- Publicacion de GitHub Pages desde `dist/public`, condicionada al release gate: las PR y auditorias programadas no despliegan, y solo el job de publicacion recibe permisos Pages/OIDC.
- Valida hashes, archivos faltantes, archivos extra, rutas internas y enlaces en el artefacto antes de subirlo. Verifica despues el HTML de la version, assets esenciales y respuestas 404 para scripts, reportes y datasets internos.
- Corrige el limite insuficiente del scanner de historial en CI (150 segundos): dispone de 600 segundos, con limite externo compatible y bloqueo si no termina. Mantiene el escaneo completo y las reglas de deteccion.
- Evita repetir las E2E y mediciones ya incluidas en `release:check`; reconstruye el artefacto despues de la limpieza final. La auditoria programada instala Chromium para sus mediciones.
- Agrega pruebas estructurales del workflow y regresiones para artefactos alterados, rutas de Pages con subdirectorio y despliegues incompletos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-25-release-1`.

## v1.6.248 - 2026-09-22

- Corrige interpolacion HTML de datos de historia, organizaciones y religion en la ficha pais. Los textos, abreviaturas y fechas se escapan al renderizar, conservando los componentes interactivos.
- La prueba de navegador reprodujo 10 elementos inyectados mediante datos manipulados; ahora verifica que no se creen elementos ni haya infracciones CSP. No se identifico una interfaz publica de escritura del dataset ni evidencia de explotacion real.
- Corrige doble escape en nombres y roles de capitales: signos como & y comillas dejan de mostrarse como entidades HTML. Los renderizadores de ficha/fuentes usan un escape seguro por defecto y tratan las salidas de formateadores como texto.
- Agrega regresiones a test:security y a la E2E de escritorio/movil emulado, incluidas la recuperacion de una ficha normal y la apertura de eventos del timeline. No cambia datasets ni debilita la CSP.
- Verifica el sitio publico de GitHub Pages: HTTPS/HSTS y CSP en HTML presentes; faltan las cabeceras adicionales y siguen publicandose scripts/reportes/dataset completo fuera del build previsto. Registra las comprobaciones y deja la configuracion remota de publicacion pendiente, sin cambiar el hosting.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-22-release-2`.

## v1.6.247 - 2026-09-22

- Agrega CSP al HTML y al servidor local: bloquea scripts inline, manejadores HTML, eval de JavaScript y origenes no autorizados, conservando mapa 2D/3D, workers, noticias y exportaciones bajo demanda.
- Extrae el arranque a app-bootstrap.js y reemplaza onerror inline de banderas/escudos por eventos externos. El build comprueba la politica y genera _headers para hostings estaticos compatibles; las cabeceras del sitio publico quedan pendientes de verificar en el proveedor real.
- Ajusta la consulta global de Knockout dentro del bundle de Cesium para usar globalThis, con un reemplazo exacto y verificado durante el build. Permite WebAssembly sin habilitar eval de JavaScript y conserva estilos inline requeridos por el render/captura.
- Agrega regresiones unitarias y de navegador para bloqueo CSP y compatibilidad, incluida una prueba movil emulada con solo la politica del HTML. Documenta alcances, dependencias externas permitidas y limites del hosting en SECURITY.md. No modifica datasets.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-22-release-1`.

## v1.6.246 - 2026-09-21

- Corrige inyeccion de HTML en el encabezado del comparador: los nombres del dataset se muestran como texto, tambien al abrir el modal.
- Bloquea contaminacion de prototipos en la mezcla de curaduria, protege objetos heredados y filtra claves especiales en arrays anidados e importacion de conflictos. Los fallos se reprodujeron con datos de prueba; no se afirma que hubiera explotacion real ni una interfaz publica de escritura del dataset.
- Valida preferencias guardadas por tipo, opciones y tamano antes de usarlas; vistas/historial invalidos dejan de romper el arranque y un registro corrupto no descarta favoritos validos. No borra las preferencias originales ni cambia datasets.
- Agrega regresiones unitarias a seguridad y pruebas reales de navegador para noticias, notas, historial, favoritos y comparador con entradas maliciosas, en escritorio y movil emulado. Documenta alcance y limites de esta primera revision XSS en SECURITY.md.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-21-release-1`.

## v1.6.245 - 2026-09-15

- Reemplaza jsPDF 2.5.1 cargado desde CDN por jsPDF 4.2.1 local y fija html2canvas 1.4.1 en npm. Las exportaciones entran en la auditoria de dependencias; no se afirma que el flujo PNG/PDF existente explotara los overloads HTML afectados por el aviso de jsPDF.
- Genera distribuciones locales, licencias y hashes; el build rechaza cambios o versiones incoherentes y el navegador verifica SRI SHA-384 al cargarlas. Conserva carga bajo demanda, fuera del arranque y precache, con timeout y reintento tras fallos.
- Agrega auditoria npm de dependencias de produccion, desarrollo y opcionales a release y ambos jobs de CI. Los errores de consulta no equivalen a un resultado limpio y los reportes quedan fuera del build publico.
- Corrige PNG/PDF recortados por posiciones fijas y limites de scroll del panel, especialmente en movil. La captura conserva secciones abiertas y filtros, retira los botones de exportacion y muestra errores recuperables al fallar la generacion.
- Agrega pruebas de distribuciones alteradas, version/SRI, timeout/reintento, auditoria incompleta y descargas reales PNG/PDF en escritorio y movil emulado. No modifica datasets ni sustituye una prueba en telefono fisico.
- Corrige la reanudacion del giro en movil: eventos de movimiento de Cesium sin nuevos gestos reiniciaban continuamente la espera. La pausa observa cambios reales de posicion/orientacion con tolerancia a variaciones minimas, conserva prioridad para contactos/vuelos y agrega regresiones y diagnosticos sin ampliar los plazos de la E2E.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-15-release-3`.

## v1.6.244 - 2026-09-15

- Agrega Gitleaks 8.30.1 con descarga oficial y SHA-256 fijado. Revisa archivos actuales, commits locales antes del push, historial completo en release/CI y contenido final del build; falla si falta el scanner o no termina el analisis.
- El escaneo inicial de 305 commits detecto hashes de medicion y el token publico de evaluacion de Cesium, sin credenciales privadas propias entre los hallazgos. Retira ese token del motor publicado y documenta excepciones estrechas para el hash y su aparicion historica, sin excluir archivos o commits completos.
- Bloquea archivos sensibles, ocultos y enlaces simbolicos dentro de directorios publicos. Amplia las exclusiones de Git para evitar incorporar archivos de credenciales habituales.
- Endurece el servidor local: bloquea rutas internas, dotfiles, claves, rutas codificadas sensibles y escapes mediante enlaces; admite solo GET/HEAD y agrega headers de MIME/referrer. Esto no configura automaticamente la seguridad del hosting publico.
- Integra pruebas con claves ficticias a npm test y usa permisos de lectura sin credenciales persistidas en GitHub Actions. Los diagnosticos del scanner no publican valores de secretos.
- Documenta comandos, limites del escaneo y respuesta ante exposiciones en SECURITY.md. CSP, auditoria de dependencias y configuracion del hosting quedan para tandas posteriores.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-15-release-2`.

## v1.6.243 - 2026-09-15

- Filtra las etiquetas 3D antes de crearlas segun hemisferio visible, distancia y posicion en pantalla. Evita nombres del lado oculto del globo y reduce de 88 a 20 las entidades en la vista inicial de escritorio observada, sin atribuir esa reduccion a una mejora equivalente de FPS o tiempo de arranque.
- Evita reconstruir etiquetas durante movimiento y transiciones; actualiza los nombres al terminar, redimensionar y recibir datos de paises tardios. Conserva limites, estilos y el inicio movil sin etiquetas.
- Corrige la prioridad por superficie de paises que cruzan el meridiano 180, usando el ancho geografico de Cesium en vez de la resta absoluta de longitudes.
- Agrega pruebas unitarias de horizonte, distancia, limites y geometria envuelta, y pruebas de navegador en escritorio/movil emulado con indice retenido, pixeles reales de texto, cambio de hemisferio, resize y modos 2D/3D.
- No modifica los datos historicos ni sustituye la verificacion en un telefono fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-15-release-1`.

## v1.6.242 - 2026-09-14

- Corrige la rotacion automatica del globo: los eventos de su propia camara ya no la interrumpen ni reinician la espera de interaccion. Antes de la correccion, una muestra de seis segundos solo registro dos avances.
- Calcula el giro por tiempo real, independiente de los FPS, y limita cada paso para evitar saltos tras una pausa. Conserva prioridad para arrastre, rueda, teclado, contactos multiples y contactos sostenidos; limpia contactos al cancelar, perder foco o cambiar de visibilidad.
- Pausa el giro durante carga, transiciones, modales y pestañas ocultas. Activar la rotacion desde 2D cambia a 3D, y detenerla conserva quieta la camara.
- Agrega pruebas unitarias al gate de arranque y E2E de movimiento continuo, pixeles del canvas, entrada nativa de raton/tactil, pausa, reanudacion y boton de detener en escritorio y movil emulado.
- Conserva las opciones graficas: la traza ubica costos de arranque en shaders y la medicion en reposo no detecta frames extras. Esta version no atribuye al arreglo del giro una reduccion de las tareas largas iniciales ni modifica los datos historicos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-14-release-4`.

## v1.6.241 - 2026-09-14

- Completa con fuentes la batalla del cabo de Gata (1815) y el combate naval frente a Halifax (1782): fecha, guerra padre, participantes, region, cronologia y resultado. Conserva discrepancias entre fuentes y no inventa bajas; los enlaces a Espana y Canada son geograficos, no nuevos bandos.
- Reduce las jerarquias provisionales de 27 a 25 y los conflictos sin fecha de 94 a 92. Regenera las fichas e indices, incorpora los detalles bajo demanda y mantiene los 2000 conflictos sin duplicados nuevos.
- Muestra en las fichas de conflictos las notas de curaduria, precision de fechas y tratados que ya existian en los datos pero quedaban ocultos. Los integrantes de un bando dejan de etiquetarse todos como paises.
- Impide que una descarga tardia cambie el conflicto abierto o reabra una sesion cerrada. Verifica identidad de entrada y token de apertura antes de refrescar.
- Evita fechas repetidas en titulos y que una fecha nula se muestre como ano cero. Conserva el orden editorial de eventos del mismo ano, respeta tipo, escala y region explicitos y no interpreta "frente a" Halifax como un frente militar de nivel campana.
- Agrega regresiones sobre fuentes y propagacion a los datos publicos, seguridad del texto, estados del modal, metadatos y navegador de escritorio/movil emulado con descarga retenida.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-14-release-3`.

## v1.6.240 - 2026-09-14

- Corrige la activacion prematura de controles cuando el globo ya tenia un frame pero los paises seguian preparando su geometria. Espera un frame posterior a la disponibilidad real de las entidades antes de habilitar fichas, busqueda, rankings y bienvenida.
- Agrega la etapa `countryOverlayReady`, con limite de 20 segundos y recarga ante fallo. Comparte esperas concurrentes, conserva el update original de Cesium y limpia listeners y temporizadores al terminar; las respuestas tardias no reactivan un arranque fallido.
- Agrega pruebas unitarias de estados, concurrencia y limpieza, y E2E de primer clic real sin preseleccion ni reintentos en escritorio y movil emulado, incluida recuperacion despues de timeout.
- Amplia el perfilador con movimiento de seis segundos, diagnostico WebGL opcional y comparacion explicita de antialias nativo. La prueba exploratoria no justifico desactivarlo y se conserva la calidad actual.
- El hito de disponibilidad ahora incluye el dibujo de paises; no comparar su duracion con versiones anteriores como una mejora de velocidad. La medicion independiente de 60 segundos conserva los costos de render y tareas largas desde la navegacion. No modifica datos ni sustituye pruebas en un telefono fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-14-release-2`.

## v1.6.239 - 2026-09-14

- Evita que el navegador calcule el layout de los contenidos cerrados de Capas, Comparador, Quiz y Noticias. Mantiene los encabezados accesibles y la apertura nativa de los paneles; no reduce funciones ni calidad del mapa.
- En seis trazas alternadas, la mediana del mayor layout posterior a la disponibilidad baja de 288,2 a 0,4 ms, con CPU x4 y movil emulado. El reporte conserva otros picos observados: es una mejora puntual, no una promesa de eliminar todas las tareas largas ni de reducir igual el arranque total.
- Impide que una actualizacion diferida reabra fichas cerradas de continente, religion o grupo. Comprueba visibilidad al programar y al ejecutar, agrupa refrescos y conserva la seleccion actual.
- Muestra la poblacion mundial al abrir Rankings, sin esperar al trabajo diferido del arranque. No modifica ese contenido con el panel cerrado ni reinserta valores identicos; deja de actualizar el aviso de inicio una vez retirado.
- Agrega regresiones unitarias y E2E en escritorio/movil emulado de apertura, cierre, refrescos tardios, seleccion y contenidos sin layout. Incorpora una comparacion reproducible de CSS en seis trazas alternadas y diagnostico opcional de mutaciones/ancestros de layout; no sustituye las mediciones de 60 segundos ni la prueba en un telefono fisico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-14-release-1`.

## v1.6.238 - 2026-09-13

- Reduce el pico inicial del motor del mapa con un subconjunto ESM de Cesium 1.127: 24 exports usados por GeoRisk, mismo Viewer y funciones 2D/3D, sin reducir calidad grafica ni geometria.
- Reduce el motor de 4.023.157 a 3.428.390 bytes (14,8 %). En seis trazas alternadas con CPU x4 y movil emulado, la mediana de la mayor evaluacion de modulo antes de disponibilidad baja de 439,8 a 111,0 ms. Es diagnostico instrumentado, no una promesa sobre el tiempo total de carga ni una prueba en celular fisico.
- Incorpora build reproducible con versiones fijadas, compatibilidad de zip, licencias de dependencias y manifest de hashes. El build publico rechaza un motor desactualizado y las pruebas controlan su API, archivos y exclusiones offline.
- Versiona la importacion local junto al cargador y conserva subcarpetas, aviso de descarga lenta, timeout, errores tempranos y respuestas tardias. Workers/assets siguen en el CDN 1.127; el motor pesado queda fuera del precache.
- Explicita en reportes el nucleo de app, el motor y su suma: el presupuesto anterior de 1 MiB no incluia Cesium. Agrega limites separados de 3,5 MB para el motor y 4,5 MB para nucleo mas motor, sin ocultarlo como recurso diferido.
- Agrega comparacion reproducible de motores con hashes y seis muestras, y mantiene el snapshot de 60 segundos y las pruebas funcionales/visuales como validacion separada.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-13-release-2`.

## v1.6.237 - 2026-09-13

- Corrige el scheduler que forzaba tareas opcionales al vencer su plazo aunque el usuario siguiera arrastrando el mapa o la pestana estuviera oculta. La quietud y la visibilidad se comprueban tambien al recibir el callback, con o sin requestIdleCallback.
- Pausa temporizadores y callbacks pendientes al ocultar la pestana. Al regresar conserva la demora inicial y espera un nuevo intervalo de quietud; limpia listeners al ejecutar o cancelar y gestiona errores sin rechazos sueltos.
- Impide que las mejoras opcionales compitan con la activacion de controles. Si falta el scheduler, omite ese trabajo en lugar de ejecutarlo mediante un temporizador sin guardas. Las funciones solicitadas directamente por el usuario siguen disponibles.
- Agrega regresiones de deadlines, arrastre, cambio de visibilidad, cancelacion, callbacks tardios y errores, mas arrastres reales en Chromium de escritorio y movil emulado. La prueba unitaria reproduce el fallo en la version anterior.
- Mantiene pendiente el pico de evaluacion de Cesium: la traza previa instrumentada registro aproximadamente 464 ms. Esta correccion protege la ejecucion de tareas diferidas, no reduce por si misma la evaluacion inicial del SDK.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-13-release-1`.

## v1.6.236 - 2026-09-12

- Corrige fichas que quedaban cargando para siempre despues de un fallo de red. Ofrece Reintentar sin recargar la app ni perder la seleccion y permite volver a abrir un pais cuyo intento anterior fallo.
- Limita a 20 segundos cada descarga de ficha o lista de conflictos, incluida la lectura del JSON. Cancela solicitudes vencidas, comparte intentos concurrentes y libera las promesas completadas; las respuestas tardias no pisan un reintento ni reabren fichas cerradas.
- Valida identidad y estructura de las fichas antes de publicarlas. Rechaza listas de conflictos vacias, truncadas o invalidas sin borrar la vista previa, y permite reintentar desde Militar. No inventa fechas ni modifica el contenido historico.
- Permite que un reintento evite y reemplace una respuesta corrupta del cache offline. Conserva el acceso bajo demanda y las fichas validas ya guardadas.
- Agrega regresiones de carga, timeout, concurrencia, cierre, JSON invalido y recuperacion en escritorio/movil emulado, ademas de cache real bajo raiz y subcarpeta. Comprueba el contrato con las 183 fichas publicas y sus shards de conflictos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-12-release-3`.

## v1.6.235 - 2026-09-12

- Evita calcular el layout de buscador, rankings, capas y hubs mientras el arranque mantiene sus controles inactivos. Conserva el mapa y el aviso de carga, y restituye la interfaz al completar su inicializacion.
- Agrega una regresion real que exige ausencia de cajas de layout antes del runtime, con el motor pendiente y durante la preparacion de controles. Los flujos completos siguen comprobando apertura de fichas, busqueda y seleccion desde rankings.
- Amplia el diagnostico de arranque con comparacion de style.css contra un commit y totales de layout antes/despues de habilitar la app. Rechaza trazas incompletas para no informar ceros falsos.
- Documenta seis muestras alternadas de movil emulado: la mediana de layout previo baja de 403.723 a 180.513 ms, sin layout posterior en las muestras candidatas durante el segundo observado. Es un diagnostico instrumentado; no sustituye el snapshot de 60 segundos ni resuelve el pico de evaluacion del SDK.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-12-release-2`.

## v1.6.234 - 2026-09-12

- Limita a 30 segundos la espera del motor remoto del mapa. Una descarga lenta muestra un aviso de carga a los 7 segundos, sin presentarse como error fatal; un fallo o timeout ofrece Recargar incluso si script.js todavia no termino de cargar.
- Extrae el cargador a app-map-engine.js, incluido en el build, el shell offline y la medicion de arranque. Comparte un unico intento, valida el motor recibido y no inicia el mapa si la descarga termina despues del timeout.
- Evita dar por listo un mapa que no dibujo ningun frame o cuyo bucle de render esta detenido. Conserva la salida rapida cuando ya hay una imagen valida, aunque sigan descargandose tiles.
- Agrega regresiones unitarias y de navegador para descarga lenta, fallo temprano, timeout, respuesta tardia, cargador ausente, mapa sin render y recuperacion con Recargar. Estos cambios no eliminan el pico de evaluacion inicial del SDK ni garantizan iniciar el mapa offline.
- Corrige el timeout de la puerta de release: la suite completa dispone de 10 minutos en lugar de 3. Mantiene los limites de cada paso restante y el corte ante cualquier test fallido, con regresiones del orquestador.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-12-release-1`.

## v1.6.233 - 2026-09-10

- Corrige el arranque que habilitaba buscador, rankings y fichas antes de disponer del indice de paises y la geografia. Mantiene los controles ocultos mientras se preparan los recursos esenciales y permite mover el mapa durante la espera.
- Elimina la descarga de countries_full.json como respaldo de un indice fallido: era pesada en desarrollo e inexistente en produccion. Rechaza indices vacios o invalidos, aliases mal formados y mapas sin limites, conservando los codigos propios de Kosovo y Somalilandia.
- Muestra errores comprensibles con Recargar y limita a 20 segundos la espera de recursos iniciales despues de crear el visor. No marca el arranque como completado ante fallos ni deja rechazos tardios sin gestionar.
- Agrega regresiones de recursos lentos, fallos HTTP, datos vacios, recarga funcional y geografia detallada vacia que no debe reemplazar el mapa existente.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-10-release-3`.

## v1.6.232 - 2026-09-10

- Evita recargas inesperadas al instalar el cache o recibir una version nueva. Agrega aviso accesible con Actualizar y Mas tarde; solo la confirmacion solicita activacion y recarga.
- Deja de enumerar y desregistrar otros service workers del mismo servidor. La limpieza retira solo el registro del scope y script de esta app, sin actualizar aplicaciones ajenas.
- Rechaza versiones con descargas esenciales incompletas y conserva el cache anterior. Elimina la comprobacion duplicada de actualizaciones y limpia listeners/reintentos al vaciar el cache.
- Agrega pruebas de ciclo de vida, worker real bajo raiz/subcarpeta y primera activacion con una ficha abierta. Aclara que el cache local no garantiza arrancar el motor remoto sin internet.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-10-release-2`.

## v1.6.231 - 2026-09-10

- Corrige la recuperacion del mapa despues de errores de render: reactiva el bucle de Cesium una sola vez y confirma un frame posterior sin error antes de darlo por recuperado.
- Retira el ajuste de emergencia que podia aumentar la resolucion y el trabajo de detalle en moviles. El reintento conserva perfil, modo, camara y seleccion.
- Ofrece una recarga accesible si el error persiste, no llega un frame recuperado o se pierde el contexto WebGL. Detecta tambien el bucle detenido fuera del evento de escena y evita reintentos infinitos.
- Agrega pruebas de recuperacion, errores persistentes, pestaña oculta y limpieza de listeners, mas fallos inyectados en Chromium 2D/3D. El pico inicial de evaluacion del SDK sigue pendiente.
- El snapshot registra el estado del bucle y los intentos de recuperacion. La puerta de release rechaza errores de render incluso si el reintento consigue recuperar la pantalla.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-10-release-1`.

## v1.6.230 - 2026-09-09

- Muestra el estado de carga desde el HTML inicial y mantiene ocultos los controles hasta conectar sus acciones. El mapa puede seguir moviendose mientras se prepara la interfaz.
- Abre la bienvenida y completa la medicion de arranque despues de activar buscador, capas y paneles, no antes. La preparacion del cache offline ya no bloquea esta disponibilidad.
- Detecta modulos de interfaz ausentes y errores de inicializacion: muestra un aviso accesible con enlace para recargar en lugar de dejar botones inactivos o promesas sin gestionar.
- Corrige los contenedores de bienvenida y producto: ocupan el viewport y se apilan sobre el mapa, como los demas modales.
- Incluye los estilos basicos de bienvenida en la hoja inicial para evitar texto claro sobre botones blancos mientras se descarga el pulido visual diferido.
- Agrega regresiones de carga lenta, fallos de modulos/controles y preparacion offline pendiente. El pico de evaluacion inicial del SDK Cesium sigue pendiente; esta correccion no lo elimina.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-09-release-2`.

## v1.6.229 - 2026-09-09

- Evita combinar MSAA con FXAA en los perfiles automaticos que ya usan FXAA y en Balanceado. Mantiene resolucion, geometria y limites de FPS; el movil automatico sin FXAA conserva MSAA y Alta calidad conserva su configuracion completa.
- Configura el suavizado desde la creacion de Cesium y lo sincroniza al cambiar perfil o modo 2D/3D. Rendimiento desactiva ambos suavizados de forma explicita.
- Registra configuracion grafica inicial/final y GPU en el snapshot, consultando el driver despues de terminar las mediciones para no contaminarlas.
- Agrega regresiones por dispositivo, perfil, modo, fallback, controles reales del navegador y restricciones de acceso a informacion GPU.
- Conserva una comparacion diagnostica de las alternativas de suavizado; no la presenta como sustituto de la medicion completa ni como solucion definitiva del pico inicial intermitente.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-09-release-1`.

## v1.6.228 - 2026-09-08

- Corrige las decisiones automaticas de calidad: mide solo movimiento continuo visible, sin confundir teselas pendientes, contactos recientes o inactividad del mapa con FPS bajos.
- Reinicia las rachas al interrumpir el movimiento, ocultar la pestaña o cambiar modo/perfil; exige tres ventanas criticas consecutivas para pasar de 3D a 2D y respeta perfiles manuales.
- Permite recuperar calidad al alcanzar el 90% del limite configurado, incluidos los perfiles moviles de 20/22 FPS, sin modificar los umbrales de la medicion de release.
- Evita aumentar cache, resolucion o trabajo de detalle al reducir calidad; corrige el aumento de cache al arrastrar en 3D movil.
- Cierra el monitor inicial a los 60 segundos aunque no haya movimiento, retira sus listeners y no inventa muestras para un mapa quieto.
- Agrega pruebas deterministas del monitor y una regresion Chromium con imagenes reales retenidas durante 15 segundos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-08-release-3`.

## v1.6.227 - 2026-09-08

- Reutiliza las etiquetas normalizadas al deduplicar sugerencias de busqueda, evitando procesar otra vez todo el indice por cada entrada.
- Fusiona aliases nuevos de sugerencias equivalentes sin duplicar resultados ni perder variantes anteriores; conserva separados tipos y destinos distintos.
- Reemplaza solo la imagen base propia del mapa, libera la capa anterior y conserva overlays ajenos. Si no puede crear o instalar el reemplazo ni su alternativa, mantiene la imagen vigente y permite reintentar.
- Agrega pruebas de complejidad de normalizacion, aliases acumulados, reconstruccion de indice, cambios repetidos 2D/3D y liberacion real de imagenes en escritorio y movil emulado.
- Amplia `performance:profile` con `--observe-ms=35000` para investigar tareas tardias, incluyendo tiempos relativos al mapa listo y lineas de las llamadas de la traza. El diagnostico no reemplaza la medicion de release.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-08-release-2`.

## v1.6.226 - 2026-09-08

- Corrige un ciclo de movimiento permanente: cambiar la resolucion al arrastrar/restaurar redimensionaba el frustum de Cesium y disparaba nuevos movimientos. Mantiene estable el canvas y reduce detalle durante el arrastre sin sobrescribir la resolucion adaptativa.
- Corrige la deteccion de zoom cercano: el detalle geografico de escritorio se activa bajo demanda; 2D, movil y arranque conservan la geometria simplificada.
- Mantiene la capa anterior y los clics durante una recarga; conserva seleccion de pais, religion o continente y el encuadre al aplicar detalle.
- Descarta respuestas obsoletas al cambiar de vista o alejarse, permite reintentar tras errores y reutiliza una capa que ya esta activa.
- Retira las fuentes reemplazadas, evita callbacks de hover sobre capas retiradas y elimina la precarga de geometria detallada al explorar en 2D.
- Agrega regresiones de red lenta, errores en preparacion/carga/indexado, carreras de solicitudes, resaltados y continuidad de clics en navegador real.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-08-release-1`.

## v1.6.225 - 2026-09-06

- Sustituye el paquete IIFE bloqueante de Cesium por la distribución ESM oficial de la misma versión 1.127, sin reducir funciones ni calidad del mapa.
- Descarga el motor de forma asíncrona y espera su disponibilidad antes de crear la escena; conserva el estado de carga en conexiones lentas y presenta errores controlados si falla el CDN.
- Agrega pruebas reales de motor demorado, fallo de descarga, inicialización única y continuidad de los flujos de países, búsqueda, rankings y transiciones 2D/3D.
- Registra la espera del motor en `bootMetrics.steps.mapEngine`, actualiza el inventario de dependencias externas y añade diagnóstico `performance:profile -- --trace-only` sin muestreo de CPU.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-06-release-2`.

## v1.6.224 - 2026-09-06

- Reparte la activación de buscador, capas, rankings y controles en tareas separadas, cediendo el hilo entre grupos y conservando el aislamiento de errores.
- Corrige la instrumentación de rendimiento: la lectura síncrona de píxeles agregaba bloqueos a la propia prueba. La verificación visual ocurre después de cerrar los 60 segundos y la muestra de FPS, con tiempos de verificación separados.
- Conserva las comprobaciones de canvas visible y en movimiento, falla ante muestras contaminadas y agrega regresiones de canvas vacío, congelado o sin render y continuidad de la inicialización de UI.
- Invalida la reutilización de mediciones anteriores al cambio de metodología; los FPS y long tasks previos no son directamente comparables con la nueva serie.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-06-release-1`.

## v1.6.223 - 2026-09-05

- Corrige el arranque móvil: el modo declarado era 2D pero Cesium construía una escena 3D. Selecciona modo, cámara, imágenes y perfil antes de crear el motor.
- Corrige el encuadre 2D vertical para aprovechar el ancho disponible y permite pintar el estado de carga antes de construir WebGL.
- Sincroniza el ajuste de cámara con la finalización real de la transición de Cesium; cancela transiciones pendientes para evitar errores y trabajo obsoleto ante cambios rápidos.
- Refuerza las pruebas reales con escena inicial, selección de países en móvil, transición 2D/3D y capturas en escritorio y celular emulado.
- El snapshot registra el modo real de Cesium y el objetivo de FPS; detecta discrepancias de escena y evita marcar como caída el límite móvil intencional de 22 FPS.
- Agrega `npm run performance:profile` para diagnosticar tareas de arranque con traza y muestreo de CPU; el reporte efímero no se mezcla con la medición de release.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-05-release-3`.

## v1.6.222 - 2026-09-05

- Corrige cuatro descargas 404 de fuentes internas en producción: genera un suplemento público compacto con política, inflación curada, aliases y crecimiento poblacional con años de referencia.
- Traslada el procesamiento del CSV poblacional al build y elimina ese parser de `script.js`; evita interpretar intervalos no consecutivos como crecimiento anual y conserva el suplemento offline solo después de consultarlo.
- Sustituye los FPS y long tasks simulados del snapshot por mediciones reales de Chromium sobre `dist/public`: 60 segundos en escritorio y móvil emulado con CPU limitada.
- Comprueba renderizado y movimiento del canvas, registra tareas mayores de 200 ms y separa los FPS durante movimiento de la inactividad intencional del mapa.
- Impide aprobar una medición incompleta, con errores JavaScript, recursos locales ausentes o carga inicial de monolitos pesados; conserva avisos de rendimiento dependientes del equipo y de la red.
- Corrige la raíz configurable del servidor de pruebas e incluye la ayuda diferida en el build público; agrega regresiones para rutas y presencia de todos los módulos diferidos.
- Documenta metodología, límites y reutilización explícita de mediciones recientes del mismo build, medidor y equipo.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-05-release-2`.

## v1.6.221 - 2026-09-05

- Corrige la caché offline bajo subcarpetas como `/GeoRisk/`: módulos diferidos, fichas y recursos consultados se guardan con rutas relativas al despliegue.
- Evita que las variantes de URL con parámetros dupliquen o expulsen archivos esenciales de la caché inicial.
- Conserva las respuestas de red cuando falla una escritura por falta de almacenamiento y controla los fallos de recursos ausentes sin conexión.
- Agrega `npm run test:offline` a la puerta de release: prueba Chromium con service worker real en raíz y subcarpeta, recarga offline, cuota agotada simulada y exclusión de datos pesados.
- Aclara la documentación sobre caché bajo demanda, almacenamiento insuficiente y dependencias remotas del mapa.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-05-release-1`.

## v1.6.220 - 2026-09-04

- Añade **Batalla de Vĩnh Yên (13-17 de enero de 1951)** dentro de la Primera Guerra de Indochina, con campaña, participantes, fuentes y navegación desde Francia y Vietnam.
- Conserva **Batalla de Vinh** como entrada pendiente de identificación; impide fusionarla automáticamente con Vĩnh Yên sin documentación que confirme esa equivalencia.
- Documenta el intervalo histórico 13-17 de enero y el expediente operativo 14-17, sin inventar bajas; identifica al autor de la fuente académica y evita una referencia administrativa actual desactualizada.
- Corrige escapes Unicode visibles en las notas de versión y agrega regresiones para proteger la desambiguación.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-12`.

## v1.6.219 - 2026-09-04

- Normaliza **Batalla de Sobota** como **Combate de Sobota (1655)** dentro de la Segunda Guerra Nórdica, con una ficha cautelosa que conserva las fechas sueca y polaca sin fabricar una equivalencia diaria.
- Agrega guerra padre, campaña, participantes, fuentes, resultado operativo, consecuencias, aliases y navegación desde Suecia y Polonia.
- Incorpora regresiones para impedir que Sobota vuelva a quedar sin fecha, guerra padre, fuentes o trazabilidad de calendario.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-11`.

## v1.6.218 - 2026-09-04

- Normaliza **Batalla de Prużany** como **Combate de Prużany (29 de julio / 10 de agosto de 1812)** dentro de las Guerras napoleónicas, con fecha doble explícita para no mezclar calendarios juliano y gregoriano.
- Añade guerra padre, campaña, participantes, fuentes, resultado cauteloso y navegación desde Rusia, Austria, Alemania y Bielorrusia; mantiene la acción separada de la batalla posterior de Gorodechno/Podubnie.
- Agrega regresiones para aliases, calendario, jerarquía, participantes, fuentes y la desambiguación histórica.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-10`.

## v1.6.217 - 2026-09-04

- Fusiona **Batalla naval de St. John** con **Combate naval de la bahía de Fundy (1696)**: ambas etiquetas describen la captura de la fragata inglesa *Newport* por la expedición de Iberville el 14 de julio de 1696, cerca de la desembocadura del río Saint John.
- Elimina una jerarquía provisional, conserva la ficha con fecha, participantes y fuentes ya verificadas, y agrega una regresión para evitar que el alias vuelva a aparecer como una segunda batalla.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-9`.

## v1.6.216 - 2026-09-04

- Normaliza **Batalla de Pine Creek** como **Batalla de Tohotonimme (Pine Creek, 17 de mayo de 1858)**, con fecha, jerarquía, contexto territorial, participantes, resultado, cronología y fuentes trazables.
- Conserva Pine Creek, Tohotonimme, Batalla de Steptoe y Steptoe's Defeat como aliases, incorpora la perspectiva y denominación de la tribu Coeur d'Alene y evita reducir a sus pueblos aliados a un Estado moderno único.
- Distingue explícitamente el hecho de la escaramuza de Terre Noire Creek de 1864, aclara las variantes historiográficas de su guerra padre y no consolida bajas indígenas ni estimaciones divergentes como cifras definitivas.
- Agrega regresiones para aliases, fecha, jerarquía, participantes, fuentes, perspectiva indígena y la separación de acciones homónimas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-8`.

## v1.6.215 - 2026-09-04

- Normaliza **Batalla de Texel** como **Batalla naval de Texel (29 de junio de 1694)** dentro de la **Guerra de los Nueve Años (1688-1697)**, con fecha, jerarquía, participantes, resultado, cronología y fuentes trazables.
- Corrige la asociación previa con un conflicto europeo genérico y agrega Reino de los Países Bajos como referencia de navegación contemporánea de la escuadra neerlandesa, sin presentar al Estado moderno como beligerante de 1694.
- Distingue expresamente este combate de la batalla homónima de 1673 y evita cerrar cifras de bajas que proceden de partes de uno de los mandos participantes.
- Agrega regresiones para aliases, fecha, jerarquía, participantes, fuentes, navegación neerlandesa y la desambiguación histórica.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-7`.

## v1.6.214 - 2026-09-04

- Normaliza **Batalla de Sambre** como **Batalla del Sabis (tradicionalmente Sambre, 57 a. C.)**, corrigiendo una asociacion erronea con Estados Unidos y America, su fecha, jerarquia, participantes y region.
- Distingue la batalla de 57 a. C. del asedio de 54 a. C. al campamento de Quinto Tulio Ciceron, conserva Sambre como alias de busqueda y enlaza Francia solo como ubicacion geografica contemporanea.
- Incorpora fuentes del Australian War Memorial, el texto de *La guerra de las Galias* en University of Chicago y Livius; no publica cifras de bajas como totales cerrados cuando dependen de la narracion vencedora.
- Muestra fechas anteriores a nuestra era como `57 a. C.` o `57 BCE` en periodos de conflicto, cronologias y vistas temporales, en vez de exponer anos negativos al usuario.
- Agrega regresiones para aliases, fecha antigua estructurada, jerarquia, paises relacionados, exclusion de Estados Unidos y formato visual de anos historicos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-6`.

## v1.6.213 - 2026-09-04

- Normaliza **Batalla de Shewan** como **Batalla de Shewan (8 de agosto de 2008)** dentro de la **Guerra de Afganistan**, corrigiendo su ubicacion errada en America, la fecha, la jerarquia, la region y la tipologia.
- Incorpora participacion de la Policia Nacional Afgana, navegacion desde Afganistan, fuentes institucionales del Cuerpo de Marines y cautela explicita sobre estimaciones estadounidenses de fuerza y bajas talibanes.
- Agrega regresiones de aliases, fecha, jerarquia, paises relacionados, participantes y limites de procedencia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-5`.

## v1.6.212 - 2026-09-04

- Normaliza **Batalla de Monday's Hollow** como **Combate de Wet Glaze (Monday's Hollow, 13 de octubre de 1861)** dentro de la **Guerra Civil estadounidense**.
- Conserva Wet Glaze, Wet Auglaize, West Glaze, Henrytown y Shanghai como aliases historicos de la misma accion; corrige la guerra padre, fecha, geografia, tipo y participantes sin convertirla en un conflicto interestatal generico.
- Incorpora trazabilidad desde los registros oficiales digitalizados por Ohio State University, Ozarks Civil War, un indice historico contemporaneo y el Miller County Museum; no publica coordenadas ni totales de bajas cuando los relatos no los concilian.
- Agrega regresiones de nombre, aliases, fecha, jerarquia, tipologia, procedencia y cautela historica.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-4`.

## v1.6.211 - 2026-09-04

- Normaliza **Batalla de la linea Bullet** como **Batalla de la linea Bullet (26 de febrero de 1991)**, corrigiendo su ubicacion erronea en America hacia el sur de Irak durante la Guerra del Golfo.
- Incorpora fecha, jerarquia, aliases, geografia, participantes y navegacion directa entre Estados Unidos e Irak, manteniendo la accion separada de 73 Easting, Objective Norfolk y Medina Ridge.
- Agrega fuentes del U.S. Army NCO Journal, U.S. Army Armor Magazine y U.S. Government Publishing Office; evita inventar coordenadas, bajas totales o atribuir la destruccion completa de la Division Tawakalna a un unico combate.
- Suma regresiones para nombres, pais, fecha, jerarquia, lenguaje visible y la separacion historica de las acciones acorazadas del 26 de febrero de 1991.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-3`.

## v1.6.210 - 2026-09-04

- Separa la entrada ambigua de **Wenden** en la serie **Batallas de Wenden (1577-1578)** y la **Batalla de Wenden (21-22 de octubre de 1578)**, ambas dentro de la **Guerra de Livonia (1558-1583)**.
- Corrige fechas, jerarquia, geografia, aliases y navegacion desde Letonia, Polonia, Rusia y Suecia; conserva las entidades historicas de la Mancomunidad Polaco-Lituana, el Reino de Suecia y el Zarato ruso, y no presenta a la Letonia moderna como beligerante.
- Incorpora trazabilidad desde la Universidad Palacky de Olomouc y fuentes institucionales de Cesis; deja abiertas fuerzas y bajas que las fuentes no concilian, y agrega regresiones para separar la serie del combate de octubre.
- Evita que la normalizacion de texto visible altere URLs HTTP(S) de las fuentes. La regeneracion repara tambien cuatro fichas anteriores afectadas por ese patron y suma una prueba de regresion para enlaces de procedencia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-2`.

## v1.6.209 - 2026-09-04

- Normaliza **Batalla de Ty-ho Bay** como **Batalla de Ty-ho Bay (4 de agosto de 1855)**, corrigiendo fecha, jerarquía, tipología y geografía desde un conflicto regional de América hacia Lantau, actual Hong Kong.
- La clasifica como acción naval antipiratería de fuerzas británicas y estadounidenses contra una flota pirata, sin convertir al Estado Qing ni a la población china en un bando estatal homogéneo.
- Incorpora fuentes institucionales de Naval History and Heritage Command y el U.S. Marine Corps, aliases, bajas aproximadas con cautela y navegación hacia Reino Unido y China.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-04-release-1`.

## v1.6.208 - 2026-09-03

- Normaliza **Batalla de Wild Cat Creek** como **Combate de Wildcat Creek (Spur's Defeat, 22 de noviembre de 1812)**, con fecha, aliases y jerarquia dentro de la **Guerra de 1812**.
- Corrige su clasificacion generica por un combate de frontera colonial, documenta la retirada del destacamento de Hopkins y no atribuye una unidad britanica directa sin fuente.
- Incorpora fuentes de la Guardia Nacional de Kentucky, el U.S. Army Center of Military History, el U.S. Government Publishing Office y la Kentucky Historical Society; mantiene abiertas las bajas, el lugar fino y la composicion exacta de los combatientes indigenas.
- Agrega regresiones de alias, fecha, jerarquia, tipo, procedencia y cautela sobre participantes y resultado.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-03-release-2`.

## v1.6.207 - 2026-09-03

- Normaliza **Batalla de Toldos Viejos** como **Combate de Toldos Viejos (11 de septiembre de 1826)**, con fecha, región, jerarquía de frontera y aliases en español e inglés.
- Reemplaza la clasificación genérica e interestatal por un combate de frontera entre fuerzas provinciales/entrerrianas y redes indígenas y pincheirinas, sin proyectar Estados contemporáneos sobre los bandos de 1826.
- Incorpora trazabilidad desde Argentina.gob.ar, SEDICI-UNLP, FADARA y un estudio histórico digitalizado; deja sin cerrar las bajas, el tamaño total de las fuerzas y la ubicación fina cuando las fuentes no los concilian.
- Agrega regresiones automatizadas de nombre, fecha, jerarquía, tipología, procedencia, aliases y lenguaje histórico cauteloso.
- Sincroniza `fix:conflicts` con la auditoría de datos para que el doctor del producto no publique conteos de curaduría desactualizados.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-03-release-1`.

## v1.6.206 - 2026-09-02

- Normaliza **Batalla de Romanovka** como **Batalla de Romanovka (25 de junio de 1919)**, con jerarquia dentro de la **Guerra civil rusa** y la **Intervencion aliada en Siberia**.
- Corrige su fecha, region, tipologia y navegacion desde Rusia, sin atribuir el combate a la Rusia contemporanea como beligerante.
- Documenta fuentes institucionales estadounidenses, conserva aliases y explica la divergencia entre las series de efectivos y bajas en vez de inventar una cifra cerrada.
- Agrega regresion automatica de aliases, jerarquia, tipologia, procedencia y enlazado territorial.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-11`.

## v1.6.205 - 2026-09-02

- Normaliza **Batalla de Sideling Hill** como **Batalla de Sideling Hill (abril de 1756)**, corrigiendo jerarquia, idioma, tipo y contexto dentro de la **Guerra franco-india (1754-1763)**.
- Conserva las variantes Sideling/Sidling Hill como aliases y deja visible que la fecha diaria, el emplazamiento preciso, los mandos y las bajas siguen siendo materia de fuentes divergentes.
- Agrega fuentes de Library of Congress, Oxford Text Archive, Susquehanna River Basin Commission y Pennsylvania Archives, con regresion para aliases, jerarquia, tipologia y cautela de datos.
- Reduce las jerarquias provisionales de conflictos de 42 a 41 y los conflictos sin fecha del indice de 109 a 108.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-10`.

## v1.6.204 - 2026-09-02

- Normaliza **Batalla de Waddams Grove** como **Combate de Yellow Creek (Waddams Grove, 18 de junio de 1832)**, corrigiendo fecha, lugar, idioma, tipo y jerarquia dentro de la **Guerra de Black Hawk**.
- Conserva Waddams Grove, Yellow Creek y los nombres historicos de James W. Stephenson como aliases, y explica que Waddams Grove es una referencia geografica posterior al combate, no una denominacion contemporanea precisa.
- Agrega trazabilidad desde Illinois Department of Natural Resources, University of Illinois Library y Wisconsin Historical Society; mantiene bajas y resultado tactico como no consolidados cuando los relatos no coinciden.
- Reduce las jerarquias provisionales de conflictos de 43 a 42 y los conflictos sin fecha del indice de 110 a 109, con regresion de aliases, jerarquia, tipologia y desambiguacion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-9`.

## v1.6.203 - 2026-09-02

- Normaliza **Batalla del Convoy de Malta** como **Batalla del convoy de Malta (18 de febrero de 1800)**, corrigiendo fecha, lugar, idioma, tipo, actores y jerarquía dentro de la **Guerra de la Segunda Coalición (1798-1802)**.
- La vincula con el sitio de Malta de 1798-1800 y habilita su navegación desde Francia, Reino Unido y Malta sin confundir el lugar con un beligerante estatal.
- Separa de forma explícita esta acción naval de 1800 de la Operación Pedestal, de los convoyes de Malta de la Segunda Guerra Mundial y de la acción distinta del 31 de marzo de 1800.
- Incorpora fuentes de Heritage Malta y University of Malta; conserva como no consolidadas las bajas, efectivos y composición exacta del convoy cuando los registros no coinciden.
- Reduce las jerarquías provisionales de conflictos de 44 a 43 y los conflictos sin fecha del índice de 111 a 110, con regresión para aliases, países relacionados, jerarquía y desambiguación.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-8`.

## v1.6.202 - 2026-09-02

- Normaliza **Batalla de Rio Grande City** como **Batalla de Río Grande City (27 de diciembre de 1859)**, corrigiendo su fecha, ubicación, idioma, tipo, actores y jerarquía dentro de la **Primera guerra de Cortina (1859-1860)**.
- La separa de la guerra entre México y Estados Unidos de 1846-1848, de La Bolsa de 1860 y de los incidentes fronterizos de la Guerra Civil estadounidense; conserva una categoría organizativa local para las operaciones del bajo Río Grande de diciembre de 1859.
- Incorpora fuentes de University of Texas Rio Grande Valley, Texas Historical Commission, Texas State Historical Association y Texas History for Teachers, con trazabilidad directa de fecha, sitio y participantes.
- Mantiene las bajas como no conciliadas: una fuente registra sesenta bajas cortinistas, mientras que el marcador estatal no ofrece un total comparable, por lo que no se publica un balance cerrado.
- Reduce las jerarquías provisionales de conflictos de 45 a 44 y los conflictos sin fecha del índice de 112 a 111, con regresión para aliases, alcance, guerra padre y desambiguación.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-7`.

## v1.6.201 - 2026-09-02

- Normaliza **batalla de Re'im** como **Batalla por la base de Re'im (7 de octubre de 2023)**, corrigiendo fecha, ubicación, idioma, actores y jerarquía dentro de la **Guerra de Gaza**.
- La ubica dentro de los ataques del 7 de octubre de 2023 en Israel y documenta la toma temporal y posterior recuperación de la sede de la División de Gaza.
- Separa de forma explícita el combate militar de los ataques contra el kibutz Re'im, el festival Nova, los refugios y las rutas cercanas; no agrega al combate cifras civiles de esos otros sitios.
- Incorpora fuentes del Ministerio de Relaciones Exteriores de Israel, The Times of Israel, la Comisión de Investigación de la ONU y Amnesty International, y conserva las bajas como no consolidadas.
- Reduce las jerarquías provisionales de conflictos de 46 a 45 y los conflictos sin fecha del índice de 113 a 112, con regresión de aliases, alcance geográfico y trazabilidad de fuentes.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-6`.

## v1.6.200 - 2026-09-02

- Normaliza **batalla de Kumbo** como **Batalla de Kumbo (10 de abril de 2024)**, corrigiendo fecha, ubicación, idioma, actores y jerarquía dentro de la **Crisis anglófona de Camerún**.
- La vincula con las operaciones de Bui de 2024 como categoría organizativa interna, sin confundirla con la Operación Bui Clean de 2021 ni con otros incidentes de Kumbo.
- Incorpora ficha diferida para Camerún con causas, cronología, participantes, fuentes locales y contexto de International Crisis Group.
- Conserva las discrepancias entre fuentes sobre bajas, daños civiles y resultado táctico; no presenta reclamaciones de autoridades o separatistas como cifras verificadas.
- Reduce las jerarquías provisionales de conflictos de 47 a 46 y los conflictos sin fecha del índice de 114 a 113, con regresión de aliases, jerarquía y cautela de fuentes.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-5`.

## v1.6.199 - 2026-09-02

- Endurece la auditoria de candidatos con jerarquia provisional: una sugerencia de Wikipedia solo puede avanzar si comparte todos los terminos identificadores del titulo, no un unico lugar o palabra comun.
- Muestra las sugerencias insuficientes como `coincidencia_debil` con su pagina de origen para revision humana, en lugar de tratarlas como fichas candidatas validas.
- Agrega regresion para impedir que **Batalla de Pine Creek** vuelva a asociarse automaticamente con la escaramuza distinta de Terre Noire Creek, sin romper aliases que ya fueron aprobados de forma explicita.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-4`.

## v1.6.198 - 2026-09-02

- Normaliza **Batalla de Springfield** como **Segunda batalla de Springfield (Misuri, 8 de enero de 1863)**, corrigiendo fecha, ubicación, tipo, bandos y jerarquía dentro de la Guerra Civil estadounidense.
- La vincula con la **Incursión de Marmaduke en Misuri (1862-1863)**, incorpora aliases de búsqueda y agrega la ficha diferida para Estados Unidos con causas, consecuencias, cronología y participantes históricos.
- Documenta el episodio con los registros oficiales de la Guerra de Secesión, el Departamento de Recursos Naturales de Misuri, Missouri State University y la historia municipal de Springfield.
- Separa expresamente la batalla de la acción distinta de Springfield de 1861, Wilson’s Creek y Springfield, Nueva Jersey, de 1780; conserva la incertidumbre de las bajas en lugar de fijar un total no homologado.
- Reduce las jerarquías provisionales de conflictos de 48 a 47 y los conflictos sin fecha de 115 a 114, con regresión de integridad para aliases, campaña, fuentes y desambiguación.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-3`.

## v1.6.197 - 2026-09-02

- Normaliza **Batalla de jackson** como **Batalla de Jackson (Misisipi, 14 de mayo de 1863)**, corrigiendo mayúsculas, fecha, ubicación, tipo, bandos y jerarquía dentro de la Guerra Civil estadounidense.
- La vincula con la **Campaña de Vicksburg de 1863**, incorpora aliases de búsqueda en español e inglés, y agrega la ficha diferida para Estados Unidos con cronología, causas, consecuencias y participantes históricos.
- Documenta la toma de Jackson con fuentes del National Park Service, el Centro de Historia Militar del Ejército de EE. UU. y la Biblioteca del Congreso.
- Conserva la discrepancia entre los recuentos oficiales de bajas y la etiqueta de fecha de una estampa de época, en lugar de publicar una cifra o fecha secundaria como definitivas.
- Reduce las jerarquías provisionales de conflictos de 49 a 48 y los conflictos sin fecha de 116 a 115, con regresión de integridad para aliases, campaña, fuentes y navegación.
- Estabiliza la prueba crítica de clic 2D: solicita un render, recalcula el punto de selección y reintenta una vez, sin aprobar el flujo si el país no queda realmente seleccionado.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-2`.

## v1.6.196 - 2026-09-02

- Normaliza **Battle of Putziger Wiek** como **Combate naval en Putziger Wiek (23 de agosto de 1870)**, corrigiendo idioma, fecha, lugar, bandos y jerarquia dentro de la Guerra franco-prusiana.
- Vincula el episodio con Francia, Alemania y Polonia, conserva las entidades historicas de los bandos y agrega aliases de busqueda en ingles, espanol y aleman.
- Documenta la salida nocturna de SMS Nymphe ante la escuadra francesa con fuentes de la Bayerische Staatsbibliothek, Darmstadt y Hamburg; conserva la diferencia entre la fecha editorial del informe y la accion de madrugada.
- Evita adjudicar una victoria decisiva o bajas cerradas: las fuentes no concilian todos los buques franceses ni la noticia posterior de dieciocho muertos.
- Reduce las jerarquias provisionales de conflictos de 50 a 49 y los conflictos sin fecha de 117 a 116, con una regresion de integridad y detalle bajo demanda.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-02-release-1`.

## v1.6.195 - 2026-09-01

- Normaliza **Batalla de Nur Shams** como **Batalla de Anabta (Nur Shams, 21 de junio de 1936)**, corrigiendo fecha, lugar, tipo, bandos y jerarquia dentro de la Revuelta arabe en Palestina.
- Conserva los nombres Anabta, Nur Shams y Nur-el-Shems como aliases, y agrega la navegacion geografica desde Cisjordania sin sustituir el Mandato britanico de Palestina ni los bandos historicos.
- Documenta el episodio con un parte contemporaneo, archivo palestino, archivo de la British Library y un estudio academico; mantiene las discrepancias de bajas y separa este combate del tiroteo distinto de Anabta del 15 de abril de 1936.
- Reduce las jerarquias provisionales de conflictos de 51 a 50, agrega una regresion de integridad y genera la ficha diferida e indices de busqueda correspondientes.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-12`.

## v1.6.194 - 2026-09-01

- Normaliza **Battle of the Procida Canal** como **Batalla naval del canal de Procida (26 de junio de 1809)**, corrigiendo idioma, fecha, lugar, bandos y jerarquia dentro de la Guerra de la Quinta Coalicion.
- Vincula la ficha desde Francia, Reino Unido e Italia, separa los estados historicos reales de los paises actuales de navegacion y agrega fuentes navales sobre la expedicion anglo-siciliana.
- Distingue el intento de paso del 26 de junio de las acciones navales vecinas del 25 al 27 de junio de 1809 y de la batalla distinta de 1799, sin mezclar mandos ni bajas.
- Reduce las jerarquias provisionales de conflictos de 52 a 51 y los conflictos sin fecha de 120 a 119, con una regresion de integridad para los aliases y la desambiguacion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-11`.

## v1.6.193 - 2026-09-01

- Consolida **Battle of Westtief** y **Naval battles in the Greifswalder Bodden** como **Combates navales de Westtief y el Greifswalder Bodden (julio-agosto de 1712)**.
- Corrige idioma, fecha, lugar, bandos, guerra y campana; la ficha queda dentro de la Gran Guerra del Norte con fuentes navales danesas y navegacion desde Dinamarca, Suecia y Alemania.
- Mantiene separada la posible accion distinta **Naval battle off Rugen** hasta contar con una curaduria historica independiente, en lugar de fusionar eventos solo por cercania geografica.
- Elimina el duplicado de Westtief/Bodden y reduce las jerarquias provisionales de conflictos de 53 a 52, con prueba de regresion para aliases, fuentes y consolidacion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-10`.

## v1.6.192 - 2026-09-01

- Normaliza **Batalla de Tellicherry** como **Combate naval de Tellicherry (1791)**, corrigiendo idioma, ano, ubicacion y jerarquia dentro de la Tercera guerra anglo-mysore.
- Corrige la clasificacion desde un conflicto regional de Europa hacia la costa de Malabar, con navegacion desde Francia, Reino Unido e India.
- Agrega fuentes navales tempranas y contemporaneas, aliases de busqueda, detalle bajo demanda e indices para el combate.
- Conserva las diferencias de las fuentes sobre el dia de noviembre y las bajas francesas; no trata la sospecha britanica de contrabando como prueba ni a Mysore como beligerante directo.
- Reduce las jerarquias provisionales de conflictos de 54 a 53 y agrega una regresion de integridad para la ficha curada.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-9`.

## v1.6.191 - 2026-09-01

- Normaliza **Battle of Treiden** como **Batalla de Treiden (1628)**, corrigiendo idioma, ano, frente de Livonia, jerarquia dentro de la guerra polaco-sueca de 1626-1629 y tipo de conflicto.
- Vincula la ficha desde Suecia, Polonia y Letonia, conserva los bandos historicos y agrega aliases de Treiden/Turaida para busqueda, detalle bajo demanda e indices.
- Documenta el combate con un estudio de la Universidad de Bialystok, una coleccion de la Biblioteca Nacional de Letonia y la Enciclopedia Nacional de Letonia.
- Conserva la incertidumbre de las fuentes sobre el dia exacto y el mando polaco-lituano; evita convertir estimaciones discutidas de efectivos o bajas en datos cerrados.
- Reduce las jerarquias provisionales de conflictos de 55 a 54 y agrega una regresion de integridad para la ficha curada.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-8`.

## v1.6.190 - 2026-09-01

- Normaliza **Batalla de Remada** como **Batalla de Remada (mayo de 1958)**, corrigiendo fecha, idioma, lugar, contraparte y jerarquia dentro de la crisis franco-tunecina de 1958.
- Vincula la ficha desde Tunez y Francia, conecta los combates de Remada, Bir Amir y Oued Dekouk, y documenta el acuerdo de evacuacion franco-tunecino de junio de 1958.
- Preserva las versiones diplomaticas contrapuestas sobre el origen de los choques y el empleo de la aviacion; evita adjudicar un ganador absoluto, el primer disparo o bajas cerradas sin respaldo neutral.
- Reduce las jerarquias provisionales de conflictos de 56 a 55, agrega detalle bajo demanda, aliases de busqueda, indices y una regresion de integridad.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-7`.

## v1.6.189 - 2026-09-01

- Normaliza **Battle at the Mouth of the Neva** como **Combate naval en la desembocadura del Neva (7/18 de mayo de 1703)**, distinguiendolo de la batalla medieval del Neva de 1240.
- Corrige fecha de doble calendario, idioma, ubicacion, guerra, campana, bandos historicos y navegacion contemporanea desde Rusia y Suecia.
- Documenta la captura de Gedan y Astrild con dos estudios universitarios y una coleccion historica sueca, sin inventar bajas o efectivos donde las fuentes no consolidan una cifra.
- Reduce las jerarquias provisionales de conflictos de 57 a 56, agrega detalle bajo demanda, indices y una regresion que protege la separacion historica.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-6`.

## v1.6.188 - 2026-09-01

- Normaliza **Battle of Pierres Noires** como **Batalla naval de Pierres Noires (5-6 de julio de 1944)**, corrigiendo fecha, idioma, geografía, bandos y jerarquía dentro de la Segunda Guerra Mundial.
- Vincula la ficha desde Canadá, Francia y Alemania, documenta Operation Dredger con fuentes navales canadienses y conserva la diferencia entre el daño a los escoltas y la fuga de los submarinos.
- Evita una falsa victoria decisiva o bajas inventadas, añade aliases, detalle bajo demanda, índices y una regresión que protege la importación profunda.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-5`.

## v1.6.187 - 2026-09-01

- Normaliza **Batalla de Saint-Louis-du-Sud** como **Acción naval de Saint-Louis-du-Sud (marzo de 1748)**, corrigiendo su geografía, contraparte, jerarquía y clasificación colonial dentro de la Guerra de Sucesión Austriaca.
- Separa expresamente este episodio caribeño de la acción distinta de Port Louis de 1799, enlaza la ficha desde Francia, Haití y Reino Unido, y agrega fuentes de patrimonio haitiano y estudios académicos.
- Conserva la discrepancia documental entre el 19 y el 22 de marzo de 1748, evita cifras de bajas, buques y mando francés que no son consistentes, y añade aliases, detalle bajo demanda, índices y regresiones.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-4`.

## v1.6.186 - 2026-09-01

- Normaliza el nombre mixto "Naval Batalla de Saint-Martin-de-Ré" como **Batalla naval de Saint-Martin-de-Ré (26-27 de octubre de 1622)**, corrigiendo fecha, geografía, guerra y el tipo de interestatal a civil.
- Conserva la discrepancia entre "victoria real" y "combate inconcluso", evita cifras de bajas no comparables y distingue la Corona francesa de la comunidad protestante de La Rochelle.
- Agrega fuentes locales de La Rochelle y de historia marítima, aliases, detalle histórico, índice de búsqueda y regresiones.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-3`.

## v1.6.185 - 2026-09-01

- Normaliza la ambigua "Batalla de Port Louis" como **Batalla naval de Port Louis (11 de diciembre de 1799)**, corrigiendo Europa por la bahía de Tombeau, Mauricio, y vinculándola a las Guerras revolucionarias francesas.
- La separa de la acción distinta de Saint-Louis-du-Sud de 1748, añade Reino Unido como referencia navegable y conserva la incertidumbre sobre la secuencia final y las bajas de la fragata Preneuse.
- Agrega fuentes de archivos de Mauricio y Francia, Royal Museums Greenwich, aliases, detalle histórico, índice de búsqueda y regresiones.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-2`.

## v1.6.184 - 2026-09-01

- Normaliza la genérica "Batalla naval de Tatamagouche" como **Acción naval de Tatamagouche (15 de junio de 1745)**, corrigiendo su ubicación desde Europa hacia Nueva Escocia y su jerarquía hacia la Guerra del rey Jorge.
- Conserva a la alianza Mi'kmaq y de las Primeras Naciones con agencia histórica propia, añade Canadá y Estados Unidos solo como referencias de navegación contemporánea y deja explícitas las divergencias sobre mando y bajas.
- Agrega fuentes canadienses, aliases, detalle histórico, índice de búsqueda y regresiones de datos y Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-09-01-release-1`.

## v1.6.183 - 2026-08-31

- Normaliza la generica "Primera batalla de Tamao" como **Primera batalla de Tamão (1521)** y corrige su ubicacion desde Europa al estuario del Rio Perla, China.
- La integra en los choques sino-portugueses de 1521-1522, agrega la referencia de mapa para China actual y separa explicitamente la batalla de 1521 de la fase distinta de 1522.
- Completa fecha aproximada, bandos, lugar, resultado cauteloso, consecuencias, cronologia, aliases, fuentes y regresiones de datos y Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-12`.

## v1.6.182 - 2026-08-31

- Normaliza el generico "Combate de Huite" como **Combate de Huite (2 de marzo de 1866)**, con fecha, guerra, participantes, fuentes institucionales y referencia navegable a Espana.
- Distingue Huite de Huito, mantiene los aliases de Tubildad y evita resolver como hechos cerrados las versiones incompatibles sobre bajas y resultado.
- Agrega regresiones para la ficha, la contraparte y la resolucion de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-11`.

## v1.6.181 - 2026-08-31

- Normaliza la generica "Batalla de Matamoros" como **Accion naval de Matamoros (3 de abril de 1836)**, con jerarquia, lugar, bandos, fecha precisa, aliases y fuentes institucionales.
- Separa el combate entre Invincible y Montezuma de la captura posterior del Pocket, evita afirmar un hundimiento o bajas sin respaldo y agrega la referencia geografica actual de Texas para el mapa.
- Agrega regresiones para la ficha, sus referencias de navegacion y la resolucion de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-10`.

## v1.6.180 - 2026-08-31

- Normaliza "Batalla de Pondicherry" como **Batalla naval de Pondicherry (1759)** y elimina una jerarquia europea generica, sin fecha ni contraparte.
- La integra a la Guerra de los Siete Anos y a las operaciones navales franco-britanicas de la costa de Coromandel, con Reino Unido e India como referencias navegables.
- Separa la accion naval de 1759 del sitio y la rendicion posteriores de Pondicherry, completa participantes, cronologia, fuentes, aliases y limites de resultado y bajas.
- Agrega regresiones para la ficha, sus referencias geograficas, aliases y la resolucion de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-9`.

## v1.6.179 - 2026-08-31

- Normaliza "Batalla del cabo Lizard" como **Batalla naval del cabo Lizard (1707)** y elimina una jerarquia europea generica sin fecha ni contraparte.
- La vincula con la Guerra de Sucesion Espanola, la operacion francesa contra el convoy ingles hacia Portugal y Reino Unido como referencia navegable de la escolta.
- Completa fecha, ubicacion, causa, resultado, consecuencias, cronologia, participantes, aliases y fuentes museisticas; mantiene visibles la fecha erronea de una estampa y los limites de los recuentos de bajas y mercantes.
- Agrega regresiones para la ficha curada, su navegacion bilateral y las resoluciones de Wikipedia en espanol e ingles.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-8`.

## v1.6.178 - 2026-08-31

- Normaliza "Batalla de Yerba Buena" como **Captura de Yerba Buena (1846)** y elimina una clasificacion que la presentaba como batalla convencional.
- La integra a la Guerra mexicano-estadounidense y a la Campana de California de 1846-1847, con Mexico incorporado como contraparte historica navegable.
- Completa fecha, ubicacion, causa, resultado, consecuencias, cronologia, participantes, aliases, fuentes institucionales y el tratado de cierre general.
- Distingue la ocupacion sin combate organizado de una batalla: mantiene el nombre historico para busqueda, pero no inventa bajas ni una victoria tactica convencional.
- Anade pruebas de regresion para aliases, paises, fecha, jerarquia, tipo, participantes, cautela de fuentes y resolucion de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-7`.

## v1.6.177 - 2026-08-31

- Normaliza "Batalla de Vizagapatam" como **Batalla naval de Vizagapatam (1804)** y elimina su jerarquia europea generica.
- La vincula con las Guerras napoleonicas, la escuadra de Linois y referencias navegables de Reino Unido e India.
- Completa fecha, ubicacion, causa, resultado tactico dividido, consecuencias, cronologia, participantes, aliases y fuentes museisticas.
- Hace visible la discrepancia de fecha entre el 15 de septiembre documentado y el 18 grabado en la estampa, identificado como error por Royal Collection Trust.
- Conserva la captura de *Princess Charlotte* y la supervivencia de *Centurion* sin inventar una victoria unilateral ni cifras agregadas de bajas.
- Anade pruebas de regresion para nombre canonico, aliases, paises, fecha, jerarquia, participantes, cautela de fuentes y resolucion de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-6`.

## v1.6.176 - 2026-08-31

- Normaliza "Batalla del Lago Peipus" como **Batalla del lago Peipus (1242)** y elimina su jerarquia europea generica.
- Conecta el combate con las Cruzadas del Norte, la contraofensiva de Pskov y referencias actuales de Rusia y Estonia.
- Retira la asociacion de Dinamarca como beligerante estatal y documenta esa decision de alcance historico.
- Completa fecha, ubicacion, causa, resultado, consecuencias, cronologia, participantes, aliases y fuentes.
- Conserva de forma visible la incertidumbre sobre bajas, escala y el relato tardio del hundimiento masivo bajo el hielo.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-5`.

## v1.6.175 - 2026-08-31

- Consolida las entradas provisionales "Combate del Callao" y "Combate naval del Callao" como **Combate del Callao (1866)**.
- Vincula la ficha con la Guerra hispano-sudamericana, las operaciones de la Escuadra del Pacifico y Espana como participante navegable.
- Completa fecha, ubicacion, causa, consecuencias, cronologia, participantes, aliases y fuentes institucionales peruanas y espanolas.
- Conserva el resultado como discutido, sin inventar una victoria unilateral ni sumar bajas heterogeneas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-4`.

## v1.6.174 - 2026-08-31

- Normaliza la entrada provisional "Batalla de Newry Road" como **Batalla de Newry Road (1993)**, situada al este de Crossmaglen, en South Armagh, Irlanda del Norte.
- Sustituye su jerarquia interestatal europea generica por el **Conflicto de Irlanda del Norte** y por **Operacion Banner: operaciones aereas en South Armagh (1993)** como etiqueta organizativa de GeoRisk.
- Completa fecha, localizacion, causa, resultado, consecuencias, cronologia, participantes y aliases en espanol e ingles, sin crear una asociacion artificial con la Republica de Irlanda.
- Registra la accion como combate aereo-terrestre de insurgencia y mantiene el resultado tactico como no concluyente: conserva los danos informados a aeronaves y la recuperacion de armas, pero no inventa bajas personales ni cifras de fuego.
- Expone la discrepancia entre relatos britanicos y republicanos sobre armas, duracion, volumen de fuego y danos; CAIN queda expresamente como contexto del dia, no como una ficha independiente del incidente.
- Anade trazabilidad con CAIN de Ulster University y estudios de Toby Harnden y Nick van der Bijl, mas una referencia separada a la version republicana usada solo para contraste.
- Anade pruebas de regresion para nombre canonico, alias ingles, fecha, jerarquia, participantes, cautela de fuentes y resolucion determinista de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-3`.

## v1.6.173 - 2026-08-31

- Normaliza la entrada provisional "Batalla de Orford Ness" como **Batalla naval de Orford Ness (1704)**, frente a Suffolk, en el mar del Norte meridional.
- Sustituye la jerarquía europea genérica por el **Incidente naval anglo-sueco de Orford Ness (1704)** y la **Escolta sueca del convoy hacia Europa occidental (1704)** como etiqueta organizativa de GeoRisk.
- Completa causa, resultado, consecuencias, cronología, participantes, región, aliases en español, inglés y sueco, y trazabilidad con Historic England y el Svenskt Biografiskt Lexikon de Riksarkivet.
- Hace visible la cautela histórica: conserva las tres fechas equivalentes según calendarios inglés, sueco y gregoriano, y no atribuye el combate a una guerra mayor cuando Inglaterra y Suecia no estaban en guerra entre sí.
- Conecta la acción con Suecia y Reino Unido para navegación contemporánea, sin crear una entrada padre incompleta ni identificar al Reino Unido con la constitución inglesa de 1704.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 74 a 73 y los conflictos fuera del índice fechable de 141 a 140, con cero incidencias, advertencias e incidencias de idioma.
- Añade pruebas de regresión para nombre canónico, alias sueco, países, fecha, jerarquía, participantes, calendarios, neutralidad bilateral y resolución de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-2`.

## v1.6.172 - 2026-08-31

- Normaliza la entrada provisional "Batalla de Neuville" como **Batalla de Neuville (1760)**, también localizable por el nombre histórico alternativo Pointe-aux-Trembles, en el río San Lorenzo frente a la actual Neuville, Quebec.
- La integra a la **Guerra franco-india (1754-1763)** y al **Socorro naval británico y levantamiento del asedio de Quebec (mayo de 1760)** como etiqueta organizativa de GeoRisk; sustituye la jerarquía europea genérica por un combate naval colonial fechado y localizable.
- Completa causa, resultado, consecuencias, cronología, participantes, región, aliases en español, francés e inglés y trazabilidad a partir de las biografías de Jean Vauquelin y Robert Swanton del Diccionario Biográfico de Canadá.
- Mantiene límites documentales visibles: registra el encallamiento y destrucción posterior de *Atalante*, la captura de Vauquelin y el levantamiento del asedio, pero no fija efectivos ni bajas sin una tabla bilateral homogénea.
- Conecta la ficha con Francia, Reino Unido y Canadá como referencia geográfica actual sin presentar a Canadá como beligerante estatal de 1760; elimina las entradas padre mínimas que habrían dejado tres conflictos sin año.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 75 a 74 y los conflictos fuera del índice fechable de 142 a 141, con cero incidencias, advertencias e incidencias de idioma.
- Añade pruebas de regresión para nombre canónico, aliases, países, exclusión de padres incompletos, fecha, jerarquía, participantes, prudencia sobre cifras y resolución de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-31-release-1`.

## v1.6.171 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Ostróda" como **Batalla de Ostróda (1628)**, fechada el 23 de octubre de 1628 cerca de la actual Ostróda, en el voivodato polaco de Varmia y Masuria.
- La integra a la **Guerra polaco-sueca de 1626-1629** y a las **Operaciones de Prusia de 1628** como etiqueta organizativa de GeoRisk; reemplaza la jerarquía europea genérica y vincula la ficha con Suecia y Polonia.
- Completa causa, resultado, consecuencias, cronología, participantes, región y aliases en español e inglés usando la edición documental *Acta Nuntiaturae Polonae* y la Plataforma Educativa Integrada de Polonia.
- Mantiene la cautela documental: registra la captura verificable de Wulf Heinrich von Baudissin como victoria táctica polaco-lituana, sin fijar efectivos, bajas ni presentar el episodio como decisivo para una guerra que siguió hasta Altmark.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 76 a 75 y los conflictos fuera del índice fechable de 143 a 142, manteniendo cero incidencias de validación e idioma.
- Añade pruebas de regresión para nombre canónico, aliases con y sin diacríticos, fecha, jerarquía, participantes, prudencia sobre cifras y resolución de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-15`.

## v1.6.170 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Mona Passage" como **Batalla del canal de la Mona (1782)**, fechada el 19 de abril de 1782 en el canal entre La Española y Puerto Rico, en el mar Caribe.
- La integra a la **Guerra de Independencia de Estados Unidos** y a la **Persecución británica en el canal de la Mona (1782)**; reemplaza la jerarquía europea genérica por una batalla naval internacional conectada a Francia y Reino Unido.
- Completa causa, resultado, consecuencias, cronología, participantes, región y aliases en español e inglés con apoyo del National Maritime Museum de Greenwich y del U.S. Army Center of Military History.
- Mantiene los límites documentales visibles: registra la captura verificada de *Caton* y *Jason*, pero no fija bajas, efectivos ni un total de presas donde las fuentes revisadas no ofrecen una serie homogénea.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 77 a 76 y los conflictos fuera del índice fechable de 144 a 143, manteniendo cero incidencias de validación e idioma.
- Añade pruebas de regresión para el nombre canónico, aliases, fecha, jerarquía, participantes, prudencia sobre cifras y resolución de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-14`.

## v1.6.169 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Fayetteville" como **Batalla de Fayetteville (Arkansas, 1863)**, fechada el 18 de abril de 1863 en Fayetteville, condado de Washington, Arkansas.
- La integra a la **Guerra Civil estadounidense** y a las **Operaciones de Arkansas noroccidental de 1863** como etiqueta organizativa de GeoRisk; sustituye la jerarquía genérica de América y la clasificación interestatal por un combate civil localizable.
- Completa causa, resultado, consecuencias, cronología, participantes, región, aliases en español e inglés y fuentes a partir de los partes reunidos en los *Official Records*, Encyclopedia of Arkansas y el registro histórico de Headquarters House.
- Mantiene la incertidumbre visible: no fija bajas donde las síntesis difieren y distingue la retirada confederada del 18 de abril del abandono federal posterior, sin presentar esa secuencia como una victoria estratégica inequívoca.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 78 a 77 y los conflictos fuera del índice fechable de 145 a 144, manteniendo cero incidencias de validación e idioma.
- Añade pruebas de regresión para nombre canónico, aliases, fecha, jerarquía, fuentes, participantes, límites interpretativos y resolución de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-13`.

## v1.6.168 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Little Dry Creek" como **Combate de Little Dry Creek (1885)**, fechado el 19 de diciembre cerca de Pleasanton y del rancho Siggins, en el actual suroeste de Nuevo Mexico.
- La integra a las **Guerras apaches** y a la **Campana de Geronimo de 1885-1886**; sustituye la jerarquia generica de America y la clasificacion interestatal por un combate de frontera navegable.
- Completa causa, resultado, consecuencias, cronologia, participantes, region, fuentes y aliases en espanol e ingles, usando el informe contemporaneo de Samuel W. Fountain conservado por Fort Huachuca, el Informe Anual del Secretario de Guerra de 1886 y el contexto del Servicio de Parques Nacionales.
- Conserva limites documentales visibles: el parte de Fountain describe la perspectiva de la columna estadounidense; no fija un total de bajas, una fuerza apache, una identidad de mando ni una victoria absoluta donde las fuentes posteriores discrepan.
- Regenera ficha diferida, busqueda, indices y timeline; reduce las jerarquias provisionales de 79 a 78, reduce los conflictos fuera del indice fechable de 146 a 145 y mantiene cero incidencias de validacion, idioma y estructura.
- Agrega pruebas de regresion para nombre canonico, aliases, fecha, jerarquia, fuentes, participantes, disputa documental y resolucion de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-12`.

## v1.6.167 - 2026-08-30

- Normaliza la entrada provisional "Primera batalla de Dragoon Springs" como **Primera batalla de Dragoon Springs (1862)**, fechada el 5 de mayo en las montanas Dragoon, actual condado de Cochise, Arizona.
- Sustituye la jerarquia generica de America y la clasificacion interestatal por un **combate de frontera** dentro de las **Guerras apaches**; conserva la Guerra Civil estadounidense como contexto relacionado, sin presentar a los pueblos apaches como una faccion subordinada de la guerra entre Union y Confederacion.
- Completa causa, desenlace, consecuencias, cronologia, participantes, region, aliases en espanol e ingles y fuentes. Distingue la primera accion de la respuesta del 9 de mayo y no fusiona ambos episodios.
- Hace visible la incertidumbre documental: no fija efectivos, bajas, ganado, liderazgo apache ni una victoria absoluta donde las fuentes difieren; registra tambien la controversia sobre una supuesta retirada confederada de Tucson y la superposicion con tumbas anteriores de la ruta postal.
- Regenera ficha diferida, busqueda, indices y timeline; reduce las jerarquias provisionales de 80 a 79 y mantiene cero incidencias de validacion, alertas de idioma y alertas estructurales.
- Agrega pruebas de regresion para el nombre canonico, aliases, fecha, jerarquia, fuentes, participantes, limites de interpretacion y resolucion de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-11`.

## v1.6.166 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Île Ronde" como **Batalla naval de Île Ronde (1794)**, fechada el 22 de octubre frente a Île de France, actual Mauricio, dentro de las operaciones navales del océano Índico.
- Crea la ficha navegable **Guerras revolucionarias francesas (1792-1802)** y conecta la batalla con esa guerra, su campaña índica, Francia y Reino Unido; reemplaza la jerarquía europea genérica y la clasificación local incompleta.
- Completa causa, resultado, consecuencias, cronología, participantes, región y trazabilidad con Royal Collection Trust, la historia naval de William James y un repertorio cronológico especializado de batallas navales.
- Conserva la incertidumbre histórica: el resultado se expresa como tácticamente no concluyente con alivio operativo francés del bloqueo; no fija totales de bajas ni un orden de batalla definitivo donde las síntesis difieren.
- Unifica las referencias heredadas de "Guerras revolucionarias francesas" bajo el nombre periodizado en fichas, `parent`, `war`, campañas, relaciones y aliases de búsqueda; evita que el mismo ciclo histórico se abra por dos rutas distintas.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 81 a 80, reduce los conflictos indexados duplicados de 1.853 a 1.852 y mantiene cero alertas estructurales.
- Añade pruebas de regresión para nombre canónico, aliases con y sin acento, fecha, jerarquía, fuentes, bandos, discrepancias de fuentes, unificación de referencias y búsqueda del nombre inglés.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-10`.

## v1.6.165 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Florida Mountains" como **Combate de las montañas Florida (1861)**, fechada en agosto de 1861 y ubicada en las actuales montañas Florida del condado de Luna, Nuevo México.
- La integra a las **Guerras apaches** y a las **Operaciones de Cooke's Canyon de 1861**; reemplaza la jerarquía genérica de América y la clasificación interestatal errónea por un combate de frontera navegable.
- Completa causa, resultado, consecuencias, cronología, participantes, región y fuentes a partir de la monografía de la Oficina de Administración de Tierras de EE. UU., el contexto territorial de CNM y el Servicio de Parques Nacionales de EE. UU.
- Mantiene la incertidumbre histórica: no inventa día, mandos apache ni bajas; la cifra de ocho muertes queda atribuida explícitamente al reclamo de Smith, no como un recuento independiente ni como victoria decisiva.
- Corrige una migración de ficha diferida: conserva el alias ASCII previo y fusiona automáticamente la variante sin `ñ` con el nombre visible, evitando duplicados de detalle e índices inconsistentes.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 82 a 81, conserva cero alertas estructurales y añade pruebas de regresión para aliases heredados, Unicode visible, fecha mensual, jerarquía, fuentes, bandos y cautela sobre bajas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-9`.

## v1.6.164 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Mimbres River" como **Ataque del rio Mimbres (1860)**, con fecha del 4 de diciembre de 1860 y ubicacion en la ribera occidental del rio Mimbres, en el actual suroeste de Nuevo Mexico.
- La integra a las **Guerras apaches** y a la categoria organizativa **Conflictos mineros y de frontera en el Mimbres (1860)**; reemplaza la jerarquia generica de America y la clasificacion interestatal erronea por una lectura de ataque de frontera.
- Completa causa, resultado, consecuencias, cronologia, participantes, trazabilidad y procedencia usando una publicacion de la New Mexico Geological Society y el contexto del Servicio de Parques Nacionales de EE. UU.
- Hace visible la incertidumbre: no fija bajas, capturas, liderazgos ni denominaciones de grupo donde la bibliografia secundaria discrepa, y no presenta a los mimbrenos como un Estado o ejercito homogeneo.
- Corrige la resolucion de Wikipedia para mantener el alias historico en `Battle_of_the_Mimbres_River` y evitar dependencias de red ambiguas durante auditorias.
- Regenera ficha diferida, busqueda, indices y timeline; reduce las jerarquias provisionales de 83 a 82, conserva cero alertas estructurales y agrega pruebas de regresion para aliases, fecha, jerarquia, fuentes, bandos y cautela historica.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-8`.

## v1.6.163 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Mount Gray" como **Batalla de Mount Gray (1864)**, fechada el 7 de abril y situada en Mount Gray o Sierra Bonita, cerca del actual condado de Hidalgo, Nuevo México.
- La incorpora a las **Guerras apaches** y a las **Operaciones de la Columna de California en el suroeste de 1864**; reemplaza la jerarquía genérica de América y la clasificación interestatal errónea por una lectura de conflicto de frontera.
- Revisa la ficha padre **Guerras apaches (1849-1924)** con cronología, fuentes, participantes y una explicación explícita de que es una etiqueta paraguas para conflictos heterogéneos, no una guerra estatal única.
- Corrige el resolvedor de Wikipedia: la búsqueda de Mount Gray ya no puede confundirse con Mount Longdon y se fija de forma determinista en `Battle_of_Mount_Gray`.
- Conserva la asimetría documental: atribuye los datos tácticos al parte federal de James H. Whitlock, no fija una cifra apache definitiva y evita convertir identidades históricas apache en un Estado moderno.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 84 a 83, mantiene cero alertas estructurales y añade pruebas de regresión para aliases, fecha, jerarquía, fuentes, participantes y resolución de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-7`.

## v1.6.162 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Mani-Mani" como **Batalla de Mani-Mani (1898)**, fechada el 23 de julio en la desembocadura del río Mani-Mani, al oeste de Bahía Honda, Pinar del Río.
- Revisa y completa la **Guerra hispano-estadounidense**: reemplaza una ficha genérica por una explicación del conflicto declarado entre Estados Unidos y España, sus dimensiones cubanas y filipinas, el protocolo de paz de agosto y el Tratado de París de diciembre.
- Enlaza el combate y su guerra padre desde Estados Unidos, España y Cuba. La ficha deja claro que el enlace cubano representa territorio y fuerzas independentistas de 1898, no una equivalencia entre la República posterior y un Estado firmante del tratado.
- Completa causa, resultado, consecuencias, cronología, participantes, fuentes y procedencia con el Departamento de Estado de EE. UU., la Biblioteca del Congreso, la Congressional Medal of Honor Society y un archivo histórico cubano; evita cifras cerradas para fuerza y bajas locales donde las fuentes no son homogéneas.
- Conserva la incertidumbre sobre la toponimia Mani-Mani/Manimani, el alcance del desembarco y la composición de la expedición; registra la valoración de victoria española solo como resultado táctico local.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 85 a 84 y los conflictos fuera del índice fechable de 152 a 151, manteniendo cero alertas estructurales, con 1.848 conflictos, 3.132 eventos y 1.097 fichas diferidas.
- Añade pruebas de regresión para aliases, fecha, guerra padre, campaña, enlaces de país, participantes, acentos visibles, fuentes y cautela sobre resultados y bajas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-6`.

## v1.6.161 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Little Mountain" como **Batalla de Cedar Mountain (1862)**, ocurrida el 9 de agosto en el condado de Culpeper, Virginia, dentro de la **Campaña de Virginia del Norte de 1862**.
- Crea la ficha navegable de la **Guerra Civil estadounidense (1861-1865)**, que ya era padre de numerosas batallas del dataset pero no existía como conflicto propio, y enlaza ambas fichas a Estados Unidos sin presentar a los Estados Confederados como un Estado contemporáneo.
- Completa causa, resultado, consecuencias, cronología, bandos, región y trazabilidad mediante el Servicio de Parques Nacionales, la Biblioteca del Congreso, el Centro de Historia Militar del Ejército de EE. UU. y American Battlefield Trust.
- Conserva la incertidumbre donde corresponde: Cedar Mountain tiene alias históricos y estimaciones de efectivos y bajas divergentes; la ficha no fija totales sin una serie homogénea ni presenta la batalla como explicación única de la campaña.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 86 a 85 y los conflictos fuera del índice fechable de 153 a 152, manteniendo cero alertas estructurales, con 1.847 conflictos, 3.127 eventos y 1.095 fichas diferidas.
- Añade pruebas de regresión para el alias importado, el padre histórico, periodo, campaña, fecha, bandos, fuentes y cautela sobre los cierres y las bajas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-5`.

## v1.6.160 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Kamani" como **Batalla de Kamani (1993)** y la ubica en julio de 1993, dentro de las **Ofensivas abjasias sobre Sujumi de 1993** y de la **Guerra de Abjasia**.
- Completa la ficha local con ubicación, bandos, causa, resultado, consecuencias, cronología, fuentes y referencias de navegación, sin fijar un día ni bajas totales cuando las fuentes verificables no permiten una reconstrucción homogénea.
- Revisa la **Guerra de Abjasia**: sustituye la clasificación interestatal genérica y las regiones contradictorias por una descripción secesionista y civil, con cronología desde agosto de 1992 hasta la ofensiva de septiembre de 1993, el alto el fuego de Sochi y una distinción explícita entre los bandos principales y el papel complejo de actores externos.
- Añade trazabilidad de Naciones Unidas, Human Rights Watch y una investigación académica de la Universidad de Maryland; mantiene una nota visible sobre el estatus disputado de Abjasia, atribución de responsabilidades y límites de las cifras.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 87 a 86 y los conflictos fuera del índice fechable de 154 a 153, manteniendo cero alertas estructurales, con 1.845 conflictos, 3.125 eventos y 1.093 fichas diferidas.
- Agrega pruebas de regresión para alias, periodo, clasificación, campaña, fecha mensual, participantes, fuentes, resultado y cautela sobre bajas y responsabilidades.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-4`.

## v1.6.159 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Hrebionka" como **Carga de Hrebionka (1920)**, fechada el 9 de julio durante la ofensiva soviética de julio de 1920.
- Crea la jerarquía navegable **Guerra polaco-soviética (1919-1921)**, con la distinción entre las operaciones principales de 1920, el armisticio y el Tratado de Riga de marzo de 1921.
- Vincula Polonia y Rusia por las fuerzas históricas de 1920, y Bielorrusia únicamente como ubicación contemporánea de Hrebionka; no presenta a los Estados actuales como entidades intercambiables con los beligerantes de la época.
- Completa causa, resultado, consecuencias, cronología, participantes, campaña y fuentes de la Biblioteca Militar Central de Polonia, Polska Zbrojna, el Instituto de la Memoria Nacional y la International Encyclopedia of the First World War.
- Conserva una nota de discrepancia: algunas bases secundarias indican otra fecha o repiten partes regimentalistas, por lo que no fija bajas ni convierte una carga táctica en la destrucción confirmada de regimientos completos.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 88 a 87 y los conflictos fuera del índice fechable de 155 a 154, manteniendo cero alertas estructurales, con 1.844 conflictos, 3.124 eventos y 1.091 fichas diferidas.
- Agrega pruebas de regresión para aliases, periodo de la guerra, Tratado de Riga, campaña, fecha, países enlazados, participantes, fuentes y cautela sobre las cifras.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-3`.

## v1.6.158 - 2026-08-30

- Normaliza la entrada provisional "Batalla de Rakvere" como **Batalla de Rakvere (1603)**, fechada el 5 de marzo dentro de la Guerra polaco-sueca de 1600-1611 y de la Campaña de Livonia de 1603.
- Distingue explícitamente esta acción de la batalla medieval homónima de 1268, evita aliases de Wesenberg sin año y conserva la cautela sobre efectivos, bajas y la fecha exacta de la capitulación de Dorpat.
- Vincula Suecia por la fuerza participante, Polonia como referencia contemporánea de la Mancomunidad Polaco-Lituana y Estonia por la ubicación actual de Rakvere, sin tratarlos como entidades históricas intercambiables.
- Completa causas, resultado, consecuencias, cronología, participantes, campaña, región, fuentes y procedencia con trazabilidad de la Universidad Jaguelónica, la Universidad de Tartu, la Biblioteca Militar Central de Polonia y ERR.
- Regenera ficha diferida, búsqueda, índices y timeline; reduce las jerarquías provisionales de 89 a 88 y mantiene cero alertas estructurales, con 1.842 conflictos, 3.119 eventos y 1.089 fichas diferidas.
- Agrega una prueba de regresión para aliases fechados, fecha, jerarquía, países enlazados, participantes, fuentes y el control del homónimo, junto con una resolución local de Wikipedia para evitar una dependencia de red durante la auditoría.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-2`.

## v1.6.157 - 2026-08-30

- Completa **Guerra contra Segismundo (1598-1599)** como conflicto dinastico y civil, con causas, participantes, cronologia, consecuencias, fuentes y una distincion clara entre el conflicto de 1598-1599 y las rivalidades polaco-suecas posteriores.
- Normaliza la entrada provisional "Batalla de Stegeborg" como **Batalla de Stegeborg (1598)**, dentro de la campana de Segismundo en Suecia, y corrige su jerarquia europea generica.
- Vincula Suecia y Polonia como referencias contemporaneas de navegacion por las fuerzas y la union dinastica historicas, sin tratarlas como Estados beligerantes intercambiables con las entidades de 1598.
- Conserva la fecha como 8 de septiembre juliano y 18 de septiembre gregoriano, registra la victoria tactica de Segismundo y su posterior reverso en Stangebro, y no inventa bajas ni presenta el resultado inicial como decisivo.
- Incorpora fuentes de los municipios suecos de Soderkoping y Linkoping, el Archivo Nacional de Suecia y una digitalizacion historica de Proyecto Runeberg.
- Regenera ficha diferida, busqueda, indices y timeline, reduce las jerarquias provisionales de 90 a 89 y mantiene cero alertas estructurales, con 1.841 conflictos, 3.116 eventos y 1.088 fichas diferidas.
- Agrega pruebas de regresion para la guerra, aliases, calendario, participantes y fuentes, y una resolucion local de Wikipedia para evitar dependencias de red durante la auditoria.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-30-release-1`.

## v1.6.156 - 2026-08-29

- Normaliza la entrada provisional "Batalla de las Marismas" como **Batalla de las marismas (1984)**, situada en las marismas de Hawizeh y las islas Majnoon durante la Guerra entre Iran e Irak.
- La conecta con Iran e Irak, incorpora la Operacion Kheibar como campana de ordenamiento y completa fecha, participantes, cronologia, region y fuentes sin presentar a un pais contemporaneo como actor adicional.
- Registra un resultado operacional mixto: las fuentes coinciden en una ganancia iraniana limitada en Majnoon y en que las lineas estrategicas iraquies no fueron quebradas; no fija un vencedor absoluto ni suma bajas incompatibles.
- Incorpora trazabilidad de la Biblioteca del Congreso de Estados Unidos, un informe de la Biblioteca Presidencial Ronald Reagan y una tesis de la Universidad de Pittsburgh.
- Regenera ficha diferida, busqueda, indices y timeline, reduce las jerarquias provisionales de 91 a 90 y mantiene cero alertas estructurales, con 1.840 conflictos, 3.113 eventos y 1.086 fichas diferidas.
- Agrega una prueba de regresion para aliases, jerarquia, fuente y cautela de resultados, y hace determinista la resolucion local de Wikipedia para evitar esperas externas en la auditoria.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-29-release-6`.

## v1.6.155 - 2026-08-29

- Normaliza la entrada provisional "Batalla de la Montana Roja" como **Batalla de Pulang Lupa (1900)**, ocurrida el 13 de septiembre en Torrijos, Marinduque, durante la Guerra filipino-estadounidense.
- Añade la campaña editorial **Operaciones de Marinduque (1900)**, vincula Filipinas y Estados Unidos por las fuerzas participantes, e incorpora a Maximo Abad y Devereux Shields sin transformar la ubicacion contemporanea en un beligerante adicional.
- Registra la victoria local filipina, su continuidad hasta la rendicion de abril de 1901 y fuentes trazables del National Historical Commission of the Philippines, el Gobierno Provincial de Marinduque y Republic Act No. 6702; no inventa un total bilateral de bajas donde las fuentes no lo consolidan.
- Regenera ficha diferida, busqueda, indices y timeline, reduce las jerarquias provisionales de 92 a 91 y mantiene cero alertas estructurales, con 1.839 conflictos, 3.111 eventos y 1.085 fichas diferidas.
- Agrega una prueba de regresion para aliases, fecha, jerarquia, participantes, paises enlazados y fuente, y hace determinista la resolucion local hacia la pagina historica correspondiente de Wikipedia.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-29-release-5`.

## v1.6.154 - 2026-08-29

- Normaliza la entrada provisional "Batalla de Imbros" como **Batalla naval de Imbros (1918)**, fechada el 20 de enero dentro de la Primera Guerra Mundial y de las operaciones navales en los Dardanelos y el Egeo.
- Corrige su asociacion nacional: retira Grecia, que se habia inferido por el toponimo, y vincula Turquia como ubicacion contemporanea y Reino Unido por la fuerza naval britanica, sin convertir los antiguos nombres alemanes de los buques en un enlace nacional automatico.
- Incorpora participantes, cronologia, consecuencias y fuentes trazables del Australian War Memorial, la Universidad Jaguelonica y Belleten; conserva la incertidumbre sobre la secuencia fina de impactos, minas y bajas humanas.
- Regenera ficha diferida, busqueda, indices y timeline, reduce las jerarquias provisionales de 93 a 92 y mantiene cero alertas estructurales, con 1.838 conflictos, 3.109 eventos y 1.084 fichas diferidas.
- Agrega una prueba de regresion para aliases, fecha, jerarquia, participantes, enlaces de pais y etiquetas de fuentes en espanol.
- Hace determinista la comprobacion de la Batalla de Guerrero (1916) mediante su alias local de Wikipedia, evitando que un timeout externo vuelva inestable la puerta de release.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-29-release-4`.

## v1.6.153 - 2026-08-29

- Normaliza la entrada provisional "Batalla de Kaipiais" como **Batalla de Kaipiais (1789)**, situada el 15 de julio dentro de la Guerra ruso-sueca y de las operaciones terrestres en Finlandia.
- Vincula Suecia y Rusia por las fuerzas históricas de Lars Fredrik von Kaulbars y Fedor Denisov, y Finlandia exclusivamente como ubicación contemporánea, sin inventar bajas ni cifras de efectivos.
- Corrige la entrada provisional "Batalla de la Boca del Tigre", que estaba sin fecha, situada en Europa y vinculada solo a Portugal, como **Combates navales de la Boca del Tigre (1809-1810)**.
- La convierte en una serie naval antipiratería trazable en el delta del río de las Perlas, enlazada a China y Portugal, con Macao, la Flota de la Bandera Roja, Zhang Baozai y José Pinto Alcoforado como actores históricos contextualizados.
- Añade cronología, acuerdo de guardia costera de 1809, participantes, fuentes de Macao, archivo portugués y relato primario digitalizado, sin consolidar cifras de flotas, armamento o bajas que las fuentes no permiten reconciliar.
- Reduce las jerarquías provisionales de 95 a 93 y mantiene cero alertas estructurales, con 1.837 conflictos, 3.107 eventos y 1.083 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-29-release-3`.

## v1.6.152 - 2026-08-29

- Corrige la asociación publicada de la entrada genérica "Batalla de Lagos": la ficha de 1693 se reemplaza por **Batalla naval de Lagos (1759)**, que es la identidad resuelta por el título español y respaldada por Royal Museums Greenwich.
- La sitúa entre el 18 y el 19 de agosto de 1759 dentro de la Guerra de los Siete Años, con la escuadra británica de Edward Boscawen y la francesa de Jean-François de La Clue-Sabran.
- Registra cinco navíos franceses capturados o incendiados sin inventar bajas humanas ni convertir la cronología de dos días en dos batallas distintas.
- Vincula Francia y Reino Unido por sus fuerzas históricas, y España y Portugal solamente como referencias geográficas contemporáneas.
- Elimina la ficha, índices y enlaces derivados de la asociación incorrecta de 1693, y añade una prueba de regresión que protege la identidad corregida.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-29-release-2`.

## v1.6.151 - 2026-08-29

- Normaliza la entrada provisional "Batalla de Lagos" como **Batalla naval de Lagos (1693)**, con aliases fechados, ficha diferida, búsqueda, índices y timeline regenerados.
- La sitúa el 27 de junio de 1693 frente al Algarve dentro de la Guerra de los Nueve Años y de las operaciones contra el convoy de Esmirna.
- Distingue la batalla de 1693 de la acción naval de Lagos de 1759, vincula Francia, Reino Unido y Países Bajos por sus fuerzas históricas y deja a Portugal como ubicación contemporánea, no como beligerante.
- Conserva la victoria operativa francesa y las pérdidas de aproximadamente 90 mercantes, 40 de ellos capturados, sin convertir esos datos navales en bajas humanas ni fijar un orden de batalla no respaldado.
- Incorpora trazabilidad de Royal Museums Greenwich y de la Agencia del Patrimonio Cultural de los Países Bajos, con prueba de regresión para nombre, fecha, jerarquía, participantes y cautela de fuentes.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-29-release-1`.

## v1.6.150 - 2026-08-28

- Normaliza la entrada provisional "Batalla de Fundy Bay" como **Combate naval de la bahía de Fundy (1696)**, con aliases en español, inglés y francés, ficha diferida, búsqueda, índices y timeline regenerados.
- La sitúa el 14 de julio de 1696 cerca de la desembocadura del río Saint John, dentro de la Guerra de los Nueve Años y de las operaciones franco-inglesas en Acadia y Pemaquid.
- Distingue a Nueva Francia, las fuerzas francesas de Acadia y los guerreros mi'kmaq de los buques ingleses que bloqueaban la zona; no transforma a Canadá actual en un beligerante.
- Registra la captura de la fragata inglesa Newport y la retirada de otros dos buques, sin fijar efectivos, duración o bajas que las fuentes no sostienen de forma bilateral.
- Incorpora trazabilidad del Archivo de Nueva Escocia y del Diccionario Biográfico de Canadá, con una prueba de regresión para nombre, fecha, jerarquía, participantes y discrepancia cronológica.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-17`.

## v1.6.149 - 2026-08-28

- Normaliza la entrada provisional "Batalla de Mahé" como **Combate naval de Mahé (1801)**, con aliases en español, inglés y francés, ficha diferida, búsqueda, índices y timeline regenerados.
- La sitúa el 19 de agosto de 1801 en la rada de Mahé, Seychelles, dentro de las Guerras revolucionarias francesas y de las operaciones navales anglo-francesas del océano Índico.
- Identifica a HMS Sybille de Charles Adam y a la fragata francesa Chiffonne, y presenta la captura británica como resultado táctico sin convertir relatos posteriores en un orden de batalla cerrado.
- Conserva la relación contemporánea de bajas de Sybille como evidencia atribuida, pero no fija duración, efectivos ni totales de pérdidas porque no existe una serie equivalente y completa para ambos bandos en las fuentes consultadas.
- Vincula Francia y Reino Unido por las fuerzas históricas y deja a Seychelles como ubicación contemporánea, sin convertirla artificialmente en beligerante ni forzar un enlace nacional inexistente.
- Incorpora trazabilidad de Royal Museums Greenwich y la Dunfermline Historical Society, junto con una prueba de regresión para nombre, fecha, jerarquía, participantes y cautela de fuentes.
- Reduce las jerarquías provisionales de 98 a 97 y mantiene cero alertas estructurales, con 1.833 conflictos, 3.095 eventos y 1.079 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-16`.

## v1.6.148 - 2026-08-28

- Normaliza la entrada provisional "Battle of Kirchschlag" como **Combate de Kirchschlag (1921)**, con alias en español, alemán e inglés, ficha diferida, búsqueda, índices y timeline regenerados.
- La sitúa el 5 de septiembre de 1921 dentro del Levantamiento de Hungría occidental y de las operaciones fronterizas de agosto-septiembre, con una jerarquía compartida y verificable junto a otros episodios de la crisis.
- Distingue la defensa austríaca de Kirchschlag de una victoria estratégica total: identifica Bundesheer, Gendarmería y grupos irregulares húngaros, sin inventar efectivos ni un balance definitivo de bajas.
- Conserva como dato atribuido el mínimo de siete muertos húngaros que registra una reconstrucción militar, y deja visible que las fuentes consultadas tienen una procedencia institucional predominantemente austríaca.
- Vincula Austria y Hungría por las fuerzas históricas que participaron, sin confundir la situación fronteriza de 1921 con fronteras o actores estatales posteriores.
- Incorpora trazabilidad de la Academia Militar Austriaca, ORF, el Ministerio del Interior y Truppendienst, y añade una prueba de regresión para nombre, fecha, jerarquía, participantes y cautela de fuentes.
- Reduce las jerarquías provisionales de 99 a 98 y mantiene cero alertas estructurales, con 1.832 conflictos, 3.093 eventos y 1.078 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-15`.

## v1.6.147 - 2026-08-28

- Normaliza la entrada provisional "Battle of Jupiter Inlet" como **Primera batalla de Loxahatchee (1838)**, con aliases históricos, ficha diferida, búsqueda, índices y timeline regenerados.
- La sitúa el 15 de enero de 1838 dentro de la Segunda Guerra Seminola y de las operaciones de Loxahatchee, separándola de la batalla de Jesup del 24 de enero.
- Explica el contexto de expulsión forzada en Florida, identifica la expedición estadounidense y las fuerzas seminolas y miccosukee sin convertir a estos pueblos en países actuales.
- Conserva "Jupiter Inlet" como denominación histórica de búsqueda, pero usa el nombre de preservación actual; deja visibles las diferencias de nomenclatura, composición de la fuerza y cifras para no inventar bajas.
- Incorpora trazabilidad del informe de Registro Nacional del Condado de Palm Beach, la Biblioteca del Congreso y el Servicio de Parques Nacionales de EE. UU.
- Reduce las jerarquías provisionales de 100 a 99 y mantiene cero alertas estructurales, con 1.831 conflictos, 3.091 eventos y 1.077 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-14`.

## v1.6.146 - 2026-08-28

- Normaliza la entrada provisional "Battle of Gyanafalva" como **Combates de Gyanafalva (1921)**, con alias en espa\u00f1ol e ingl\u00e9s, ficha diferida, b\u00fasqueda, \u00edndices y timeline regenerados.
- La sit\u00faa dentro del Levantamiento de Hungr\u00eda occidental de 1921 y de las operaciones fronterizas de agosto-septiembre, reemplazando la clasificaci\u00f3n incorrecta como batalla interestatal convencional.
- Distingue una ventaja t\u00e1ctica local de los grupos irregulares h\u00fangaros de una victoria estrat\u00e9gica: conserva una ventana de fechas porque la prensa contempor\u00e1nea y la reconstrucci\u00f3n retrospectiva no coinciden en el d\u00eda exacto.
- Vincula Austria y Hungr\u00eda, identifica gendarmer\u00eda, Volkswehr y fuerzas irregulares sin tratarlas como ej\u00e9rcitos regulares homog\u00e9neos, y no inventa bajas ni una delimitaci\u00f3n artificial frente a incidentes vecinos.
- Incorpora trazabilidad del Archivo Nacional de Hungr\u00eda, la hemeroteca EPA de la Biblioteca Nacional Sz\u00e9ch\u00e9nyi y una reconstrucci\u00f3n digitalizada, dejando expl\u00edcitos sus l\u00edmites y sesgos de procedencia.
- Reduce las jerarqu\u00edas provisionales de 101 a 100 y mantiene cero alertas estructurales, con 1.830 conflictos, 3.090 eventos y 1.076 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-13`.

## v1.6.145 - 2026-08-28

- Normaliza la entrada provisional "Battle of the \u00celes Saint-Marcouf" como **Batalla de las islas Saint-Marcouf (1798)**, con aliases en espa\u00f1ol, ingl\u00e9s y franc\u00e9s, ficha diferida, b\u00fasqueda, \u00edndices y timeline regenerados.
- La sit\u00faa el 7 de mayo de 1798 dentro de las Guerras revolucionarias francesas y de las operaciones navales anglo-francesas del canal de la Mancha, reemplazando la jerarqu\u00eda europea gen\u00e9rica.
- Registra la defensa brit\u00e1nica de la guarnici\u00f3n de Charles Price frente a una flotilla francesa de desembarco, sin fijar un orden de batalla, n\u00famero de embarcaciones o total de bajas cuando los relatos impresos divergen.
- Vincula Francia y Reino Unido por sus fuerzas hist\u00f3ricas, respeta la denominaci\u00f3n Reino de Gran Breta\u00f1a para 1798 y evita confundir esta acci\u00f3n con los enfrentamientos navales posteriores del mismo mes.
- Incorpora trazabilidad de Royal Museums Greenwich, FranceArchives y la Historia naval de Gran Breta\u00f1a de William James, con una nota expl\u00edcita sobre los l\u00edmites de las cifras disponibles.
- Reduce las jerarqu\u00edas provisionales de 102 a 101 y mantiene cero alertas estructurales, con 1.829 conflictos, 3.088 eventos y 1.075 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-12`.

## v1.6.144 - 2026-08-28

- Normaliza la entrada provisional "Battle of V\u00edzakna" como **Batalla de V\u00edzakna (1849)**, con aliases en espa\u00f1ol e ingl\u00e9s, ficha diferida, b\u00fasqueda, \u00edndices y timeline regenerados.
- La sit\u00faa el 4 de febrero de 1849 dentro de la Revoluci\u00f3n h\u00fangara de 1848-1849 y de la Campa\u00f1a de Transilvania, con una jerarqu\u00eda verificable y sin la etiqueta regional gen\u00e9rica anterior.
- Registra la victoria imperial de Anton Puchner sobre las fuerzas de J\u00f3zef Bem, las bajas atribuidas por fuentes institucionales y la p\u00e9rdida de artiller\u00eda, sin convertir las estimaciones en una cifra definitiva universal.
- Vincula Hungr\u00eda y Austria por los ej\u00e9rcitos hist\u00f3ricos; Rumania se a\u00f1ade como ubicaci\u00f3n contempor\u00e1nea y referencia de milicias transilvanas, no como Estado beligerante. Rusia y Polonia no se infieren como combatientes.
- Incorpora trazabilidad del Instituto de Investigaci\u00f3n H\u00fangara, del Instituto y Museo de Historia Militar de Hungr\u00eda y de la Biblioteca Electr\u00f3nica H\u00fangara, dejando visible la cautela sobre el apoyo ruso indirecto.
- Reduce las jerarqu\u00edas provisionales de 103 a 102 y mantiene cero alertas estructurales, con 1.828 conflictos, 3.086 eventos y 1.074 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-11`.

## v1.6.143 - 2026-08-28

- Normaliza la entrada provisional "Batalla de Lissa" como **Batalla naval de Lissa (1811)**, con aliases en español, inglés, francés y croata, ficha diferida, índices, búsqueda y timeline regenerados.
- La sitúa el 13 de marzo de 1811 frente a Lissa o Vis, en la Campaña del Adriático de las Guerras napoleónicas, y evita confundirla con la batalla de 1866.
- Registra la victoria británica, la destrucción de Favorite y la captura de Bellona y Corona; preserva la incertidumbre sobre el orden de batalla completo y las bajas.
- Vincula Francia, Reino Unido e Italia por sus fuerzas históricas; Croacia se añade exclusivamente como referencia geográfica contemporánea de Vis, no como beligerante.
- Incorpora trazabilidad de Royal Museums Greenwich y de un estudio académico de Povijesni prilozi, con las etiquetas visibles de fuente ya localizadas al español.
- Reduce las jerarquías provisionales de 104 a 103 y mantiene cero alertas estructurales, con 1.827 conflictos, 3.083 eventos y 1.073 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-10`.

## v1.6.142 - 2026-08-28

- Normaliza la entrada provisional "Batalla de Jabrayil" como **Operaciones de Jabrayil (2020)**, con aliases en español e inglés, ficha diferida, índices, búsqueda y timeline regenerados.
- La sitúa en octubre de 2020 dentro de la Segunda guerra de Nagorno-Karabaj y su ofensiva meridional, con fecha, región y jerarquía verificables.
- Vincula Armenia y Azerbaiyán, conserva a Artsaj como actor de facto y no como Estado reconocido, y registra la declaración trilateral de 9 de noviembre de 2020 como cierre de la fase bélica.
- Distingue el anuncio estatal azerbaiyano del 4 de octubre de la controversia inicial y del control territorial posterior documentado; no fija bajas, unidades ni un parte táctico cerrado.
- Incorpora trazabilidad del Congressional Research Service, Human Rights Watch, el informe de país neerlandés y la cronología estatal azerbaiyana, identificada como tal.
- Reduce las jerarquías provisionales de 105 a 104 y mantiene cero alertas estructurales, con 1.826 conflictos, 3.079 eventos y 1.072 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-9`.

## v1.6.141 - 2026-08-28

- Normaliza la entrada provisional "Batalla de Havana" como **Combate naval frente a La Habana (1870)**, con aliases en español e inglés, ficha diferida, índices y búsqueda regenerados.
- La sitúa el 9 de noviembre de 1870 frente a La Habana, dentro de la Guerra franco-prusiana y de las operaciones navales transatlánticas de 1870.
- Registra un combate inconcluso entre SMS Meteor y Bouvet; distingue el intento de espolonazo y el regreso a aguas españolas de una victoria, y no fija bajas ni daños cerrados porque las fuentes discrepan.
- Vincula Francia y Alemania mediante las fuerzas históricas; Cuba y España quedan como referencia territorial y potencia neutral, no como beligerantes contemporáneos.
- Incorpora trazabilidad de Papers Past, DBNL y Deutsche Digitale Bibliothek/Bayerische Staatsbibliothek.
- Reduce las jerarquías provisionales de 106 a 105 y mantiene cero alertas estructurales, con 1.825 conflictos, 3.077 eventos y 1.071 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-8`.

## v1.6.140 - 2026-08-28

- Normaliza la entrada provisional "Batalla de Hiddensee" como **Combate naval frente a Hiddensee (1870)**, con aliases en español, alemán e inglés, ficha diferida, índices y búsqueda regenerados.
- La sitúa el 17 de agosto de 1870 frente a Hiddensee y Dornbusch, dentro de la Guerra franco-prusiana y de las operaciones navales del Báltico de 1870.
- Registra un combate inconcluso entre la flotilla de la Confederación Alemana del Norte y la escuadra francesa del Báltico, sin impactos, bajas ni daños confirmados; no fuerza una lista cerrada de los buques franceses cuando los relatos divergen.
- Vincula Francia y Alemania mediante los participantes históricos, conserva Hiddensee como ubicación y protege el nombre de la cañonera Blitz frente a normalizaciones ajenas.
- Incorpora trazabilidad de Deutsche Digitale Bibliothek/Bayerische Staatsbibliothek y DBNL.
- Reduce las jerarquías provisionales de 107 a 106 y mantiene cero alertas estructurales, con 1.824 conflictos, 3.075 eventos y 1.070 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-7`.

## v1.6.139 - 2026-08-28

- Normaliza la entrada provisional "Batalla de St. Lucia" como **Batalla naval de Santa Lucía (1778)**, con aliases en español e inglés, ficha diferida, índices y búsqueda regenerados.
- La sitúa el 15 de diciembre de 1778 en Grand Cul de Sac, dentro de la Guerra de Independencia de Estados Unidos y de la Campaña de las Antillas de 1778-1783.
- Distingue el éxito defensivo británico del combate naval de la capitulación francesa posterior: no presenta la captura de la isla como resultado de una sola maniobra ni fija bajas sin series consistentes.
- Vincula Francia y Reino Unido mediante las fuerzas históricas, y conserva Santa Lucía como ubicación de la acción, no como Estado contemporáneo beligerante.
- Incorpora trazabilidad de Royal Museums Greenwich y Naval History and Heritage Command.
- Reduce las jerarquías provisionales de 108 a 107 y mantiene cero alertas estructurales, con 1.823 conflictos, 3.073 eventos y 1.069 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-6`.

## v1.6.138 - 2026-08-28

- Normaliza la entrada provisional "Batalla de San Domingo" como **Batalla naval de Santo Domingo (1806)**, con aliases en español, inglés y francés, ficha diferida, índices y búsqueda regenerados.
- La sitúa el 6 de febrero de 1806 frente a Santo Domingo, en las Guerras napoleónicas y la Campaña atlántica de 1806. Corrige la jerarquía genérica previa y registra la victoria británica sin cerrar una cifra única de bajas.
- Vincula Francia y Reino Unido por las escuadras históricas; República Dominicana queda solo como referencia geográfica contemporánea. No presenta a los Estados contemporáneos, España o Haití como beligerantes de la acción.
- Incorpora trazabilidad de Royal Museums Greenwich, Royal Collection Trust y la Gaceta de Madrid de 1806.
- Reduce las jerarquías provisionales de 109 a 108 y mantiene cero alertas estructurales, con 1.822 conflictos, 3.071 eventos y 1.068 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-5`.

## v1.6.137 - 2026-08-28

- Normaliza la entrada provisional "Batalla de Kalyazin" como **Combate de Kalyazin (1609)**, con aliases, ficha diferida, indices y busqueda regenerados.
- Corrige su modelo historico: la accion se ubica en el Periodo Tumultuoso de Rusia, no como una guerra interestatal simple. Distingue las fuerzas de Vasili IV y el contingente sueco de las tropas de Dmitri II con sus componentes mercenarios polaco-lituanos.
- Vincula Rusia, Polonia y Suecia para navegacion, pero evita presentar a una fuerza regular polaca como bando estatal oficial. Mantiene el episodio en agosto de 1609 y no fija un dia, bajas, efectivos ni una victoria decisiva donde las fuentes no coinciden.
- Incorpora trazabilidad del Polski Slownik Biograficzny, Echa Przeszlosci y documentacion institucional rusa sobre el apoyo sueco de 1609.
- Reduce las jerarquias provisionales de 110 a 109 y mantiene cero alertas estructurales, con 1.821 conflictos, 3.068 eventos y 1.067 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-4`.

## v1.6.136 - 2026-08-28

- Normaliza la entrada provisional "Batalla de Lebouirate" como **Ataque a Lebouirate (1979)**, con aliases en espanol, ingles y frances, ficha diferida, indices y busqueda regenerados.
- La situa dentro de la Guerra del Sahara Occidental y de las Ofensivas del Frente Polisario de 1979. Vincula Marruecos y Sahara Occidental para la navegacion contemporanea, preserva los participantes historicos y no formula una adjudicacion de soberania.
- Incorpora trazabilidad de El Pais, Le Monde y Naciones Unidas. Confirma la fecha del 24 de agosto de 1979 y el ataque a la guarnicion, pero conserva como disputados el control final, las bajas, los prisioneros y el equipo capturado.
- Corrige el resolvedor de Wikipedia para reconocer `Attack_on_Lebouirate` como titulo ingles, evitando que una URL en ingles se consulte mediante la API espanola.
- Reduce las jerarquias provisionales de 111 a 110 y mantiene cero alertas estructurales, con 1.820 conflictos, 3.065 eventos y 1.066 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-3`.

## v1.6.135 - 2026-08-28

- Corrige un defecto del normalizador que podia transformar el toponimo Pirano en "PIrano" al procesar la regla de Iran. La regla ahora reconoce exclusivamente el pais completo y una regresion protege ambos casos.
- Normaliza y consolida la entrada de Grado como **Batalla naval de Pirano (1812)**, con aliases en espanol, ingles e italiano, ficha diferida, indices y busqueda regenerados.
- Situa el combate en el Adriatico septentrional entre Pirano y Grado, dentro de las Guerras napoleonicas y la Campana del Adriatico. Conserva los reinos y escuadras historicos como participantes, y solo usa Reino Unido, Italia y Eslovenia como enlaces contemporaneos de navegacion.
- Incorpora trazabilidad del Museo Nacional de Arqueologia del Mar de Caorle, la Universidad Ca' Foscari de Venecia y un estudio arqueologico naval. No fija una cifra unica de bajas ni una causa tecnica definitiva de la perdida del Mercurio cuando las fuentes no son uniformes.
- Elimina ademas un duplicado de capitalizacion de "Conflicto irano-israeli durante la guerra civil siria". La auditoria queda en cero alertas estructurales, con 1.819 conflictos, 3.063 eventos, 1.065 fichas diferidas y 111 jerarquias provisionales pendientes de curaduria.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-2`.

## v1.6.134 - 2026-08-28

- Normaliza la entrada provisional "Batalla de Gotska Sandön" como Batalla naval de Gotska Sandön (1563), con alias en español, inglés y sueco, ficha diferida e índices renovados.
- La sitúa frente a Gotska Sandön, en el Báltico central, dentro de la Guerra Nórdica de los Siete Años y de sus operaciones navales de 1563. Vincula Suecia y Dinamarca para la navegación contemporánea, mientras conserva Reino de Suecia y Dinamarca-Noruega como participantes históricos.
- Registra un resultado táctico no decisivo, la participación documentada de Jacob Bagge y la fecha de septiembre de 1563, sin convertir en cifras cerradas los buques, efectivos o bajas que las fuentes revisadas no reconcilian.
- Incorpora trazabilidad de Brill, DiVA y Sjöhistoriska samfundet, junto con regresiones de alias, fecha, jerarquía, participantes, fuentes, prudencia editorial y país vinculado.
- Reduce las jerarquías provisionales de 113 a 112, mantiene cero alertas estructurales y actualiza los índices a 1.818 conflictos, 3.059 eventos y 1.064 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-28-release-1`.

## v1.6.133 - 2026-08-27

- Normaliza la entrada provisional "Batalla de Dschask" como Combate naval de Jask (1620), con aliases en espanol, aleman e ingles, ficha diferida y resolucion complementaria.
- Corrige la geografia: la accion ocurrio frente a Jask, en la costa de Makran y el golfo de Oman, en el actual Iran, no en Europa. Conserva el vinculo con Portugal por la escuadra del Estado da India y agrega Reino Unido e Iran como enlaces contemporaneos de navegacion.
- La situa en la rivalidad anglo-portuguesa por el comercio del golfo Persico, sin presentar a Iran como beligerante naval moderno. Distingue el combate de diciembre de 1620 de la posterior toma anglo-persa de Hormuz de 1622 y evita fijar un dia, efectivos, bajas generales o una transferencia territorial que las fuentes no consolidan.
- Incorpora trazabilidad de Encyclopaedia Iranica, la historia documentada de la factoria inglesa de Surat y la Encyclopaedia of Portuguese Expansion; anade regresiones para aliases, fecha, jerarquia, participantes, paises vinculados, cautela editorial y resolucion complementaria.
- Reduce las jerarquias provisionales de 114 a 113, mantiene cero alertas estructurales y actualiza los indices a 1.817 conflictos, 3.057 eventos y 1.063 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-27-release-6`.

## v1.6.132 - 2026-08-27

- Normaliza la entrada provisional "Batalla de Drohiczyn" como Combate de Drohiczyn (1192), con aliases en espanol e ingles, ficha diferida y resolucion complementaria.
- La ubica en Drohiczyn, Podlaquia, Polonia actual, dentro de la expedicion de Casimiro II contra Drohiczyn y los yotvingios. La clasifica como combate fronterizo local, en lugar de conservar el conflicto regional europeo generico.
- Evita fusionarla con la batalla de 1238 contra la Orden de Dobrzyn y con los combates de 1831 y 1920 del mismo toponimo. Mantiene la incertidumbre entre 1192 y las sintesis que registran 1194, sin inventar dia, bajas, efectivos, una jefatura rusina definitiva ni una nacionalidad moderna para participantes medievales no polacos.
- Incorpora trazabilidad del Archivo Municipal de Bransk, una enciclopedia polaca y un estudio sobre los yotvingios; anade regresiones para aliases, fecha, jerarquia, participantes, cautela editorial y resolucion complementaria.
- Reduce las jerarquias provisionales de 115 a 114, mantiene cero alertas estructurales y actualiza los indices a 1.816 conflictos, 3.054 eventos y 1.062 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-27-release-5`.

## v1.6.131 - 2026-08-27

- Normaliza la entrada provisional "Batalla de Doro Passage" como Accion naval del paso de Doro (1827), con aliases en espanol e ingles, ficha diferida y resolucion complementaria.
- Corrige la geografia: la accion ocurrio en el paso de Doro, mar Egeo, Grecia, no en America. Vincula de forma explicita a Grecia por ubicacion y actores piratas, a Estados Unidos por el destacamento de la USS Porpoise y al Reino Unido por el bergantin mercante Comet.
- La situa dentro de las operaciones antipirateria estadounidenses en el mar Egeo y la escolta de la USS Porpoise. Registra la recuperacion del Comet, pero no convierte a Grecia ni a su guerra de independencia en un bando estatal ni adopta un total dudoso de bajas piratas.
- Conserva la diferencia entre el informe contemporaneo, que fecha la accion en la noche del 15 de octubre, y las sintesis que la registran el 16; por eso usa la precision "noche del 15 al 16 de octubre de 1827".
- Incorpora trazabilidad del registro del Senado de Estados Unidos de 1828 y de Naval History and Heritage Command, junto con regresiones para aliases, paises vinculados, jerarquia, participantes, cautela editorial y resolucion complementaria.
- Reduce las jerarquias provisionales de 116 a 115, mantiene cero alertas estructurales y actualiza los indices a 1.815 conflictos, 3.053 eventos y 1.061 fichas diferidas.
- Hace resistente la auditoria de candidatas provisionales: cada consulta de Wikipedia recibe cancelacion a los 8 segundos y el reporte se persiste despues de cada candidata, para que una API lenta no deje una cola desactualizada.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-27-release-4`.

## v1.6.130 - 2026-08-27

- Normaliza la entrada provisional "Batalla de Dolores River" como Combate del rio Dolores (1904), con aliases en espanol e ingles, ficha diferida y resolucion complementaria.
- Corrige su geografia: la accion ocurrio en Samar oriental, Filipinas, no en America continental. Mantiene el vinculo con Estados Unidos por la administracion colonial de la Constabularia Filipina y agrega correctamente la ficha de Filipinas.
- La situa en la Insurgencia pulahan en Samar (1904-1911), como combate insurgente regional. Conserva la destruccion de la compania de Stephen K. Hayt cerca de Dolores, pero no fija un dia de diciembre, cifras de fuerzas, bajas pulahanes, sobrevivientes ni armas capturadas porque las fuentes secundarias discrepan.
- Incorpora trazabilidad de Texas A&M University, Philippine EJournals y el Gobierno de Filipinas. Evita reducir el movimiento pulahan a bandidaje o prolongar sin matices la Guerra filipino-estadounidense formal mas alla de 1902.
- Anade regresiones para alias, fecha parcial, jerarquia, participantes filipinos y estadounidenses, vinculo por pais, fuentes, cautela editorial y resolucion complementaria.
- Reduce las jerarquias provisionales de 117 a 116, mantiene cero alertas estructurales y actualiza los indices a 1.814 conflictos, 3.050 eventos y 1.060 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-27-release-3`.

## v1.6.129 - 2026-08-27

- Normaliza la entrada provisional "Batalla de Diablo Mountains" como Combate de Sierra Diablo (1854), con aliases en espanol e ingles, fecha estable, ficha diferida y resolucion complementaria.
- La situa bajo el paraguas verificable de las Guerras apaches, dentro de una categoria operativa descriptiva para las operaciones fronterizas estadounidenses de 1854 en el oeste de Texas.
- Distingue una patrulla estadounidense de Fusileros Montados de los combatientes apache. Conserva que Eugene A. Carr resulto herido en la fuente biografica detallada, pero no inventa una victoria, cifras de fuerzas, bajas generales, una banda lipan concreta ni una adscripcion a la Guerra jicarilla.
- Incorpora trazabilidad de National Archives/SNAC, Portal a la Historia de Texas y Texas Almanac. Mantiene Sierra Diablo y Limpia Creek como referencias en tension y evita fusionar la accion de 1854 con los enfrentamientos posteriores de 1880-1881.
- Anade regresiones para alias, fecha, jerarquia, tipo colonial, participantes, fuentes, cautela editorial y resolucion complementaria.
- Reduce las jerarquias provisionales de 118 a 117, mantiene cero alertas estructurales y actualiza los indices a 1.813 conflictos, 3.048 eventos y 1.059 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-27-release-2`.

## v1.6.128 - 2026-08-27

- Normaliza la entrada provisional "Batalla de Devil's Creek" como Combate de Devil's Creek (1885), con aliases en espanol e ingles, fecha estable, ficha diferida y resolucion complementaria.
- La situa en las Guerras apaches, dentro de la Campana de Geronimo de 1885-1886, como un combate colonial local cerca de Alma, Nuevo Mexico.
- Diferencia la columna del Ejercito de Estados Unidos y sus exploradores apaches aliados de la partida chiricahua. Conserva el parte militar de tres heridos y dos caballos muertos en la columna, sin inventar bajas chiricahuas ni adjudicar el mando local a Geronimo.
- Incorpora trazabilidad del Ejercito de EE. UU. en Fort Huachuca y del National Park Service. La campana se presenta como contexto, pero el resultado del combate no se describe como decisivo.
- Anade regresiones para alias, fecha, jerarquia, tipo colonial, participantes, fuentes, cautela del resultado y resolucion complementaria.
- Reduce las jerarquias provisionales de 119 a 118, mantiene cero alertas estructurales y actualiza los indices a 1.812 conflictos, 3.047 eventos y 1.058 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-27-release-1`.

## v1.6.127 - 2026-08-26

- Normaliza la entrada provisional "Batalla de Deglebat-Leglia" como Combate de Deglebat-Leglia (1977), con alias en espanol, frances e ingles, fecha estable y ficha diferida trazable.
- La sitúa en la Guerra del Sahara Occidental, dentro de una categoria operativa descriptiva de GeoRisk para las acciones del Frente Polisario contra Mauritania de agosto-septiembre de 1977. Tambien la enlaza con Mauritania y con Sahara Occidental como referencia geografica, sin adjudicar soberania.
- Incorpora procedencia contemporanea de *Le Monde* y *El Pais*, junto con un informe de Naciones Unidas. Conserva el 31 de agosto de 1977, pero no consolida bajas, prisioneros, danos materiales ni una victoria tactica porque los comunicados de las partes discrepan.
- Añade regresiones para el alias, fecha, jerarquia, participantes, referencia territorial disputada, fuentes y cautela sobre el balance.
- Reduce las jerarquias provisionales de 120 a 119, mantiene cero alertas estructurales y actualiza los indices a 1.811 conflictos, 3.046 eventos y 1.057 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-26-release-5`.

## v1.6.126 - 2026-08-26

- Normaliza la entrada provisional "Batalla de Czortkowem" como Batalla de Czortków (1919), con alias polacos, ingleses y de la actual Chortkiv, año estable, ficha diferida y resolución complementaria.
- La sitúa en la Guerra polaco-ucraniana (1918-1919), dentro de la Ofensiva de Chortkiv, y la enlaza con Polonia y Ucrania sin equiparar a la República Popular de Ucrania Occidental con el Estado contemporáneo.
- Incorpora procedencia del léxico académico *Bitwy polskie*, del Instituto Ucraniano de la Memoria Nacional y de *Encyclopedia 1914-1918 Online*. Distingue el combate local del 6 al 9 de junio de la ofensiva amplia iniciada el 7, y no consolida bajas ni un desenlace nacional a partir del resultado de la ciudad.
- Añade regresiones para alias, fecha, jerarquía, participantes, fuentes, vínculo ucraniano y prevención explícita contra la confusión con los choques de la invasión soviética de 1939.
- Reduce las jerarquías provisionales de 121 a 120, mantiene cero alertas estructurales y actualiza los índices a 1.810 conflictos, 3.044 eventos y 1.056 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-26-release-4`.

## v1.6.125 - 2026-08-26

- Normaliza la entrada provisional "Batalla de Cookes Canyon" como Combate de Cooke's Canyon (1861), con alias en español e inglés, año estable, ficha diferida y resolución complementaria en inglés.
- La sitúa en las Guerras apaches, dentro de las operaciones de Cooke's Canyon de 1861, y vincula la ficha de Estados Unidos con el índice de conflictos, el timeline y la búsqueda.
- Distingue el convoy Ake y su escolta civil de los combatientes apache chiricahua; evita presentar a una comunidad indígena como un actor genérico y no inventa mandos individuales.
- Incorpora trazabilidad de la monografía de Donald H. Couchman publicada por la Oficina de Administración de Tierras de EE. UU. y del contexto histórico del Servicio de Parques Nacionales. Conserva agosto de 1861, pero declara que el día, las bajas y el liderazgo no están consolidados entre los relatos.
- Añade regresiones para el alias, la fecha, la clasificación colonial, los participantes, las fuentes, la cautela editorial y la resolución complementaria.
- Reduce las jerarquías provisionales de 122 a 121, mantiene cero alertas estructurales y actualiza los índices a 1.809 conflictos, 3.042 eventos y 1.055 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-26-release-3`.

## v1.6.124 - 2026-08-26

- Normaliza la entrada provisional "Batalla de Chobayashiura" como Acción naval de Jangnimpo (1592), con nombre público buscable, año y ficha diferida trazable.
- La sitúa en las Invasiones japonesas de Corea (1592-1598), dentro de la cuarta campaña naval de Yi Sun-sin, y la enlaza tanto con Japón como con Corea del Sur.
- Incorpora procedencia del Instituto Nacional de Historia de Corea, del Gobierno del distrito de Saha en Busan y del Korean Citation Index. Conserva la destrucción registrada de seis naves japonesas, pero no inventa día, bajas humanas ni mandos secundarios ante las diferencias de calendario y detalle de las fuentes.
- Añade regresiones de nombre, búsqueda, ficha, enlaces por país y ausencia del rótulo antiguo; actualiza la resolución complementaria al índice histórico en inglés.
- Reduce las jerarquías provisionales de 123 a 122, mantiene cero alertas estructurales y actualiza los índices a 1.808 conflictos, 3.041 eventos y 1.054 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-26-release-2`.

## v1.6.123 - 2026-08-26

- Retira la entrada provisional "Batalla de Cerro del Gallo" de México: la traza de auditoría del registro apuntaba en realidad a la Batalla de Cerro Grande, librada en La Serena, Chile, en 1859.
- Evita convertir una coincidencia parcial de toponimia en un conflicto mexicano: la entrada no tenía fecha, ubicación, bandos ni fuente propia, por lo que se excluye en lugar de asignarle arbitrariamente una guerra o cronología.
- Añade una regla de exclusión con procedencia del Ejército de Chile y de la Municipalidad de La Serena, más una regresión que impide que la fuente chilena vuelva a contaminar el historial de México.
- Reduce los conflictos escaneados de 2.000 a 1.999 y las jerarquías provisionales de 124 a 123, sin alertas estructurales; conserva 1.807 conflictos indexados, 3.039 eventos y 1.053 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-26-release-1`.

## v1.6.122 - 2026-08-25

- Elimina la entrada provisional "Batalla de Cabo Bojador" de Marruecos tras verificar que no corresponde a un conflicto armado documentable.
- La Marinha de Portugal y la Academia de Marinha registran el cabo Bojador como un hito geográfico de la expedición de Gil Eanes de 1434, no como una batalla con fecha, bandos o desenlace verificables.
- Añade una regla de exclusión con procedencia y una regresión que evita que una exploración marítima vuelva a entrar al dataset como conflicto.
- Reduce los conflictos escaneados de 2.001 a 2.000 y las jerarquías provisionales de 125 a 124, sin alertas estructurales; conserva 1.807 conflictos indexados, 3.039 eventos y 1.053 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-25-release-5`.

## v1.6.121 - 2026-08-25

- Normaliza la entrada provisional "Batalla de Alegre" como Combate naval de Alegre (1867), con alias en español, portugués e inglés, ficha diferida y resolución complementaria estable.
- La sitúa en la Guerra de la Triple Alianza y en las operaciones de la retomada de Corumbá, explicando que este último nombre es una categoría operativa de GeoRisk y no una campaña oficial citada por las fuentes.
- Enlaza el combate con Brasil y Paraguay, identifica los vapores Antônio João, Jauru y Salto del Guairá, y diferencia la fuerza imperial brasileña de la paraguaya sin convertir el relato brasileño en un balance completo de la acción.
- Incorpora procedencia de la Marinha do Brasil, la Câmara Municipal de Cuiabá y el registro documental de UNESCO. Conserva el 11 de julio de 1867, la recuperación del Jauru y la captura de sus ocupantes, sin consolidar bajas paraguayas ni totales de ambos bandos.
- Añade regresiones para alias, fecha, jerarquía, tipo naval, participantes, cautela sobre bajas, vínculo brasileño y resolución complementaria.
- Reduce las jerarquías provisionales de 126 a 125, mantiene cero alertas estructurales y actualiza los índices a 1.807 conflictos, 3.039 eventos y 1.053 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-25-release-4`.

## v1.6.120 - 2026-08-25

- Normaliza la entrada provisional "Batalla de Aranas" como Batalla de Aranas (2007), con alias en español e inglés, ficha diferida y resolución estable para la fuente complementaria.
- La sitúa en la Guerra de Afganistán y en las operaciones de Nuristán, con una nota transparente que aclara que esta última es una categoría operativa de GeoRisk y no una campaña oficial nombrada por las fuentes.
- Vincula la acción con Afganistán y Estados Unidos: distingue al 1.er Pelotón de la Compañía Chosen, al Ejército Nacional Afgano y a la fuerza insurgente sin atribuirle una organización, unidad o bajas que las fuentes institucionales no confirman.
- Incorpora procedencia del Ejército de Estados Unidos y Army University Press. Conserva el 9 de noviembre de 2007, las seis muertes estadounidenses y la evacuación posterior, pero no consolida bajas insurgentes ni adjudica una victoria táctica.
- Añade regresiones para el alias, la fecha, la jerarquía, los participantes, la cautela del resultado, las fuentes, el vínculo afgano y la resolución complementaria.
- Reduce las jerarquías provisionales de 127 a 126, mantiene cero alertas estructurales y actualiza los índices a 1.806 conflictos, 3.037 eventos y 1.052 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-25-release-3`.

## v1.6.119 - 2026-08-25

- Normaliza la entrada provisional "Batalla de Bau" como Batalla de Bau (1965), con alias en español e inglés, una ficha diferida y una resolución estable para la fuente complementaria.
- La sitúa en la Confrontación Indonesia-Malasia y en las operaciones Claret de Borneo. Distingue a la compañía gurkha británica del 2.º Batallón de 10th Princess Mary's Own Gurkha Rifles de la fuerza indonesia atrincherada.
- Vincula el conflicto con Reino Unido, Indonesia y Malasia de forma explícita: Indonesia representa la fuerza opuesta y Malasia el frente geográfico-político de Sarawak, sin inventar una unidad malasia participante.
- Incorpora la cita de la Cruz Victoria publicada en The London Gazette, una reproducción institucional del Departamento de Asuntos de Veteranos de Australia y el contexto del Gurkha Museum. No consolida bajas, unidad indonesia ni una victoria global que esas fuentes no sostienen.
- Añade regresiones para alias, fuentes, fecha, participantes, jerarquía, enlaces por país, ausencia de tratados ficticios y búsqueda complementaria.
- Reduce las jerarquías provisionales de 128 a 127, mantiene cero alertas estructurales y actualiza los índices a 1.805 conflictos, 3.035 eventos y 1.051 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-25-release-2`.

## v1.6.118 - 2026-08-25

- Normaliza la entrada provisional "Batalla de Asinara" como Batalla naval de Asinara (1409), con alias en español, italiano e inglés y una ficha diferida de bajo peso.
- La sitúa en la expedición de Martín el Joven en Cerdeña y en sus operaciones navales septentrionales de 1409. Distingue la escuadra siciliana aliada de la Corona de Aragón de las seis naves genovesas favorables a Brancaleone Doria.
- Incorpora procedencia del Parco Nazionale dell'Asinara y de Treccani. Mantiene solo el año, no inventa mandos, día, ubicación precisa ni bajas, y no presenta la acción naval como el cierre definitivo de la disputa por el Juzgado de Arborea.
- Añade regresiones para el alias, la jerarquía, los participantes, el tipo naval, las fuentes, las tildes visibles y la ausencia de tratados ficticios.
- Reduce las jerarquías provisionales de 129 a 128, mantiene cero alertas estructurales y actualiza los índices a 1.804 conflictos, 3.032 eventos y 1.050 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-25-release-1`.

## v1.6.117 - 2026-08-24

- Normaliza la Batalla de Chillicothe como Batalla de Chillicothe (1779), con nombre estable, fecha anual, región, campaña y jerarquía dentro de la Guerra de Independencia de Estados Unidos.
- La reclasifica como incursión y combate fronterizo: separa la milicia del Kentucky County de Virginia de los defensores shawnee de Old Chillicothe y evita reducir una comunidad indígena a un único mando individual.
- Corrige una ambigüedad de procedencia: un volumen del Centro de Historia Militar del Ejército de EE. UU. contiene fechas incompatibles en dos mapas; la historia militar de Kentucky y la fuente histórica de Ohio sitúan la acción en mayo de 1779. La ficha muestra solo el año y explica la discrepancia.
- Añade tres fuentes, una ficha diferida y regresiones para el alias, la campaña, la clasificación fronteriza, la cautela sobre bajas y el enlace complementario.
- Reduce las jerarquías provisionales de 130 a 129, mantiene cero alertas estructurales y actualiza los índices a 1.803 conflictos, 3.031 eventos y 1.049 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-24-release-6`.

## v1.6.116 - 2026-08-24

- Normaliza "Batalla de Colson's Mill" como Batalla de Colson's Mill (1780), con fecha, región, escala, campaña y jerarquía verificables dentro de la Guerra de Independencia de Estados Unidos.
- La sitúa en la Campaña del sur de 1780, distingue a la milicia patriota de William Lee Davidson de la fuerza lealista y agrega cronología, consecuencias, cierre de la guerra y una ficha diferida de bajo peso.
- Corrige un error histórico del marcador antiguo: la investigación actual del Departamento de Recursos Naturales y Culturales de Carolina del Norte señala que Samuel Bryan no estuvo al mando de los lealistas en la acción. La ficha no le atribuye ese mando y documenta la discrepancia de procedencia.
- Incorpora las bajas conservadas por la síntesis estatal con su atribución explícita, sin tratarlas como un parte independiente completo, junto con referencias del Gobierno y de la Biblioteca de Carolina del Norte y regresiones de jerarquía, alias y cautela.
- Reduce las jerarquías provisionales de 131 a 130, mantiene cero alertas estructurales y actualiza los índices a 1.802 conflictos, 3.030 eventos y 1.048 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-24-release-5`.

## v1.6.115 - 2026-08-24

- Normaliza la entrada provisional "Batalla de Clouds" como Batalla de las Nubes (1777), con alias de importacion en español e ingles y una resolucion de Wikipedia estable para la ficha complementaria.
- La ubica en la Guerra de Independencia de Estados Unidos y en la Campaña de Filadelfia de 1777, cerca de White Horse Tavern, con participantes, cronologia, escala, tipo y region normalizada.
- Conserva el resultado con cautela: fuentes del Servicio de Parques Nacionales y del Ejercito de EE. UU. documentan que una tormenta tropical interrumpio el encuentro antes de una batalla decisiva; la ficha no inventa bajas ni adjudica una victoria tactica.
- Agrega cuatro referencias institucionales, una ficha diferida de bajo peso y regresiones para la jerarquia, los alias, los participantes, la cautela del desenlace y el enlace a la fuente complementaria.
- Reduce las jerarquias provisionales de 132 a 131, mantiene cero alertas estructurales y actualiza los indices a 1.801 conflictos, 3.029 eventos y 1.047 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-24-release-4`.

## v1.6.114 - 2026-08-24

- Normaliza la Batalla de Cockle Creek como Acción naval de Chincoteague Inlet (1861), antes bajo un padre regional genérico, sin fecha, campaña ni participantes verificables.
- La sitúa en la Guerra Civil estadounidense y en las operaciones del Escuadrón de Bloqueo del Atlántico Norte en Virginia, con el USS Louisiana, Alexander Murray y la goleta confederada en preparación como corsario como participantes documentados.
- Conserva solamente el año: la historia naval de EE. UU. fecha la acción el 5 de octubre y una cronología impresa conservada por la Biblioteca del Congreso el 4. Tampoco consolida bajas, fuerzas ni resultados más allá de la destrucción de la goleta.
- Incorpora fuentes del Comando de Historia y Patrimonio Naval de EE. UU. y de la Biblioteca del Congreso, una ficha diferida y un alias estable entre la forma con y sin tilde para que una regeneración no degrade la curaduría publicada.
- Reduce las jerarquías provisionales de 133 a 132, mantiene cero alertas estructurales y actualiza los índices a 1.800 conflictos, 3.028 eventos y 1.046 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-24-release-3`.

## v1.6.113 - 2026-08-24

- Normaliza, fecha y jerarquiza la Batalla de Bir Enzaran (1979), que seguia bajo un conflicto regional generico sin una guerra padre, una campana ni participantes utiles para explorarla.
- La sitúa en la Guerra del Sahara Occidental y en las ofensivas del Frente Polisario de 1979; enlaza Marruecos y Sahara Occidental como referencias de navegacion, con una nota explicita de que el segundo enlace es geografico y no adjudica soberania.
- Incorpora cronologia, participantes y tres fuentes periodisticas contemporaneas. Conserva el 11 de agosto de 1979 como fecha de la accion, pero no consolida bajas, efectivos, capturas ni victoria tactica porque los balances de las partes son incompatibles y la verificacion posterior no los confirmo.
- Agrega una ficha diferida, alias de importacion profunda y regresiones para el nombre canonico, la jerarquia, los enlaces por pais, las fuentes, los participantes y la cautela sobre el desenlace.
- Reduce las jerarquias provisionales de 134 a 133, mantiene cero alertas estructurales y actualiza los indices a 1.799 conflictos, 3.027 eventos y 1.045 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-24-release-2`.

## v1.6.112 - 2026-08-24

- Normaliza, fecha y jerarquiza la batalla naval de Chef-de-Caux de 1417, que figuraba sin fecha, campaña ni padre verificable bajo un conflicto regional genérico.
- La sitúa dentro de la Guerra de los Cien Años y de la conquista inglesa de Normandía, con Francia y Reino Unido como enlaces contemporáneos y participantes históricos conservados como Reino de Francia y Reino de Inglaterra.
- Incorpora cronología, procedencia y una ficha diferida; muestra solamente el año porque las fuentes no coinciden en el día exacto, ni permite consolidar bajas o capturas como si fueran cifras verificadas.
- Añade referencias de Historic England, el Ministerio de Cultura de Francia y el Gobierno del Reino Unido, junto con regresiones para nombre, jerarquía, fuentes, cautelas y vínculo con Reino Unido.
- Reduce las jerarquías provisionales de 135 a 134, mantiene cero alertas estructurales y actualiza los índices a 1.798 conflictos, 3.025 eventos y 1.044 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-24-release-1`.

## v1.6.111 - 2026-08-23

- Normaliza, fecha y jerarquiza el combate naval frente a Barbados de 1778, que figuraba como una batalla genérica sin fecha, campaña ni padre verificable.
- Lo sitúa dentro de la Guerra de Independencia de Estados Unidos y de las operaciones de la fragata continental Randolph en el Caribe; conserva a Reino Unido como referencia contemporánea de la Royal Navy y no presenta a Barbados como beligerante.
- Documenta los buques, participantes, cronología y las 311 muertes verificables de la Randolph, sin atribuir una causa definitiva a la explosión de su santabárbara cuando los relatos no coinciden en la secuencia táctica.
- Incorpora tres referencias del Comando de Historia y Patrimonio Naval de EE. UU., un alias de importación inglesa y regresiones para nombre, jerarquía, fuentes, participantes, bajas y vínculo con Reino Unido.
- Reduce las jerarquías provisionales de 136 a 135, mantiene cero alertas estructurales y actualiza los índices a 1.797 conflictos, 3.023 eventos y 1.043 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-23-release-2`.

## v1.6.110 - 2026-08-23

- Normaliza, fecha y jerarquiza la ofensiva de Mocímboa da Praia de agosto de 2020, que figuraba como una batalla sin padre verificable.
- La sitúa dentro de la Insurgencia de Cabo Delgado, con una campaña específica, participantes cautelosos, cronología, procedencia y una ficha diferida bajo demanda.
- Distingue la ofensiva de la insurgencia completa, conserva como atribución la denominación ISIS-Mozambique usada por el Departamento de Estado de EE.UU. y evita consolidar bajas o efectivos cuando las fuentes no coinciden.
- Incorpora fuentes del Departamento de Estado de EE.UU., ACLED Cabo Ligado y Naciones Unidas, junto con un alias de importación y regresiones de jerarquía, idioma, fuentes y fechas.
- Corrige la equivalencia de meses entre español e inglés en la validación de detalles diferidos, de modo que una fecha como agosto de 2020 pueda enlazar de forma segura una fuente titulada en inglés como August 2020.
- Reduce las jerarquías provisionales de 137 a 136, mantiene cero alertas estructurales y actualiza los índices a 1.796 conflictos, 3.021 eventos y 1.042 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-23-release-1`.

## v1.6.109 - 2026-08-22

- Normaliza, fecha y jerarquiza la Batalla de las islas Hyères (1795), que figuraba como "Batalla de Hyères Islands" bajo un padre regional genérico y con texto parcialmente en inglés.
- La sitúa en la Guerra de la Primera Coalición y en la campaña naval mediterránea de 1793-1796, con participantes de época, cronología, procedencia y una ficha diferida bajo demanda.
- Vincula Francia, Reino Unido e Italia con transparencia histórica: Italia funciona como referencia contemporánea del Reino de Nápoles, sin presentarla como el Estado beligerante de 1795.
- Conserva la cautela sobre el desenlace: identifica una ventaja táctica anglo-napolitana, pero no consolida bajas ni presenta la acción como una decisión estratégica definitiva.
- Añade fuentes del Service historique de la Défense y Royal Museums Greenwich, un alias de importación inglesa y regresiones de jerarquía, idioma, fuentes y enlaces por país.
- Reduce las jerarquías provisionales de 138 a 137, mantiene cero alertas estructurales y actualiza los índices a 1.795 conflictos, 3.020 eventos y 1.041 fichas diferidas.
- La búsqueda de una guerra o batalla conserva los países vinculados en el mapa y ofrece acceso directo a su ficha diferida, sin obligar a recorrer listas largas de una ficha nacional.
- Estabiliza el smoke crítico del globo 3D: espera el final de la transición de cámara y repite un clic de selección breve antes de declarar una regresión de interacción.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-22-release-3`.

## v1.6.108 - 2026-08-22

- Fecha, jerarquiza y documenta la Batalla de Guerrero (1916), antes bajo un padre regional provisional y sin fecha, participantes ni procedencia suficiente.
- La sitúa en la Expedición punitiva estadounidense en México (1916-1917), distingue al destacamento de George A. Dodd de las fuerzas villistas y agrega México solo como referencia geográfica contemporánea.
- Sustituye el desenlace automático de victoria estadounidense por un relato cauteloso: hubo sorpresa y persecución, Villa escapó y las fuentes no permiten consolidar vencedor táctico ni bajas.
- Incorpora fuentes del Centro de Historia Militar del Ejército de EE. UU., Office of the Historian y el INAH, una ficha diferida y regresiones de jerarquía, fuentes y enlaces por país.
- Reduce las jerarquías provisionales de 139 a 138, mantiene cero alertas estructurales y actualiza los índices a 1.794 conflictos, 3.017 eventos y 1.040 fichas diferidas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-22-release-2`.

## v1.6.107 - 2026-08-22

- Corrige y documenta la Batalla del Neva (1240) y la Campana de Shanhaiguan-Rehe (1924) con fecha, jerarquia, participantes de epoca, cronologia y fuentes historicas o academicas.
- Situa el Neva dentro de las guerras sueco-novgorodenses y Shanhaiguan-Rehe dentro de la Segunda guerra Zhili-Fengtian; la ficha conserva las cautelas sobre cronicas unilaterales, escala, bandos y bajas no consolidadas.
- Elimina la asociacion incorrecta de Shanhaiguan con Estados Unidos y la incorpora como referencia geografica contemporanea en la ficha de la Republica Popular China.
- Normaliza los destinos de las tandas de conflicto sin distinguir tildes, para que una ficha como República Popular China no pierda una corrección declarada por diferencias de acentuación.
- Reduce las jerarquias provisionales de 141 a 139, mantiene cero alertas estructurales y actualiza los indices a 1.793 conflictos, 3.015 eventos y 1.039 fichas diferidas.
- Distingue en las fichas de conflicto una jerarquia verificada de una asociacion sugerida pendiente de fuente; las acciones pendientes ahora se marcan en la lista y el modal explica su estado sin presentarlo como dato confirmado.
- Agrega regresiones para las dos fichas curadas, el enlace correcto por pais, la normalizacion de destinos con tildes y la transparencia visual de jerarquias provisionales.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-22-release-1`.

## v1.6.106 - 2026-08-20

- Alinea la ayuda breve de Capas con el modulo de textos diferido, evitando que vuelva a aparecer una explicacion mas larga despues de iniciar la aplicacion.
- Reordena el espacio de trabajo movil de Capas: ahora ocupa el ancho disponible, mantiene scroll propio, reserva espacio antes de la navegacion inferior y evita que el selector 2D/3D se superponga a la exploracion.
- Mejora la legibilidad tactil de las capas con objetivos mas altos, jerarquia de grupos mas limpia y una explicacion breve de los datos proxy.
- Unifica el lenguaje visual de paneles principales, hubs y modales con superficies mas compactas y radios consistentes.
- Retira el estado de carga del arbol accesible al terminar el arranque, para que no siga anunciandose una vez que la aplicacion ya es interactiva.
- Agrega una regresion E2E que verifica ancho, separacion y prioridad de los controles del panel de Capas en celular.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-20-release-2`.

## v1.6.104 - 2026-08-17

- Traduce, fecha y jerarquiza la batalla naval de Osel (1719) y la primera batalla de Vailele (1888), que seguian bajo padres regionales provisionales y con asociaciones nacionales incompletas o incorrectas.
- Situa Osel en la Gran Guerra del Norte, incorpora Rusia y Estonia como referencias de navegacion junto con Suecia, y explica la equivalencia entre las fechas juliana y gregoriana sin consolidar bajas discutidas.
- Situa Vailele en la Primera guerra civil de Samoa, agrega Alemania como enlace historico y elimina Estados Unidos, que participo en la crisis posterior pero no en la accion de 1888.
- Agrega fichas diferidas, cronologias, participantes de epoca, acuerdos de cierre, fuentes navales, archivisticas e historicas, aliases de importacion profunda y cautelas visibles sobre actores contemporaneos, secuencias y bajas.
- Reduce las jerarquias provisionales de 143 a 141, mantiene cero alertas de conflictos y eleva el indice a 1.791 conflictos, 3.012 eventos de timeline y 1.037 detalles bajo demanda.
- Agrega regresiones para nombres canonicos, fechas, fuentes, jerarquias, enlaces por pais, exclusiones y fichas bajo demanda de ambos conflictos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-17-release-3`.

## v1.6.103 - 2026-08-17

- Desambigua, fecha y jerarquiza la batalla de Beitang (1900) y la batalla de Boca Teacapan (1870), antes registradas bajo padres regionales provisionales y asociaciones nacionales incompletas o incorrectas.
- Situa Beitang en la Rebelion de los Boxers y sus operaciones aliadas de septiembre de 1900; elimina el enlace estadounidense incorrecto y conecta China, Rusia, Alemania y Francia solo como referencias de navegacion contemporanea.
- Clasifica Boca Teacapan como una expedicion naval estadounidense contra pirateria en Sinaloa: Mexico queda como enlace geografico, sin presentarlo como beligerante formal de una guerra bilateral.
- Agrega fichas diferidas, participantes de epoca, cronologias, fuentes historicas, academicas y navales, aliases de importacion profunda y cautelas explicitas para bajas, fuerzas y resultados discutidos.
- Reduce las jerarquias provisionales de 145 a 143, mantiene cero alertas de conflictos y eleva el indice a 1.789 conflictos, 3.008 eventos de timeline y 1.035 detalles bajo demanda.
- Agrega regresiones para nombres canonicos, fechas, fuentes, jerarquias, asociaciones correctas, exclusiones y fichas bajo demanda de ambos conflictos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-17-release-2`.

## v1.6.102 - 2026-08-17

- Fecha, traduce y jerarquiza la batalla del palacio Dasman (1990) y la batalla de Cabo Rachado (1606), antes asociadas a un pais incorrecto o bajo un padre regional provisional.
- Corrige los enlaces de pais: Dasman queda en Irak y Kuwait y se elimina de Estados Unidos; Cabo Rachado conecta Portugal y Reino de los Paises Bajos sin convertir esos enlaces contemporaneos en bandos de epoca.
- Agrega fichas diferidas, cronologias, participantes historicos, fuentes institucionales y academicas, aliases de importacion profunda y cautelas explicitas sobre bajas, secuencias tacticas y valoraciones de resultado.
- Pulsa la redaccion visible de ambas fichas con denominaciones en espanol, tildes y referencias geografico-historicas consistentes.
- Reduce las jerarquias provisionales de 147 a 145, mantiene cero alertas de conflictos y sostiene 1.787 conflictos indexados, 3.002 eventos de timeline y 1.033 detalles bajo demanda.
- Agrega regresiones para nombres canonicos, fuentes, fechas, jerarquias, asociaciones correctas, exclusiones y fichas bajo demanda de ambos conflictos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-17-release-1`.

## v1.6.101 - 2026-08-16

- Fecha, normaliza y jerarquiza Flint Creek (1789) y Dogger Bank (1781), antes registrados bajo padres regionales provisionales o sin fecha.
- Vincula Dogger Bank con Reino Unido y Reino de los Paises Bajos, y elimina la asociacion incorrecta con Dinamarca; Flint Creek mantiene Estados Unidos solo como enlace geografico contemporaneo.
- Agrega fichas diferidas, cronologias, participantes de epoca, fuentes militares y archivisticas, aliases de importacion profunda y cautelas explicitas sobre bajas, actores historicos y la valoracion tactica.
- Incorpora exclusiones verificadas por pais al autofix para que una asociacion historica incorrecta pueda corregirse de forma declarativa, reproducible y cubierta por regresiones.
- Reduce las jerarquias provisionales de 149 a 147, mantiene cero alertas de conflictos y eleva el indice de conflictos a 1785 entradas, el timeline a 2998 eventos y los detalles diferidos a 1031 shards.
- Agrega regresiones para los nombres canonicos, fuentes, fechas, jerarquias, asociaciones correctas, exclusiones y fichas bajo demanda de ambos conflictos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-16-release-3`.

## v1.6.100 - 2026-08-16

- Fecha, normaliza y jerarquiza la batalla naval de Campeche (1843) y la batalla de Antivari (1914), antes registradas bajo padres regionales provisionales.
- Vincula Campeche con Mexico y Estados Unidos como referencia de navegacion de la Republica de Texas, y Antivari con Francia, Reino Unido, Austria, Hungria y Montenegro sin convertir los enlaces contemporaneos en bandos de epoca.
- Agrega fichas diferidas, cronologias, participantes, fuentes navales mexicanas, estadounidenses y europeas, aliases de importacion profunda y cautelas explicitas para la valoracion tactica y las bajas discutidas.
- Reduce las jerarquias provisionales de 151 a 149, mantiene cero alertas de conflictos y eleva el indice de conflictos a 1783 entradas, el timeline a 2995 eventos y los detalles diferidos a 1029 shards.
- Agrega regresiones para claves canonicas, fuentes, fechas, jerarquias, asociaciones por pais y fichas bajo demanda de los dos conflictos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-16-release-2`.

## v1.6.99 - 2026-08-16

- Fecha, normaliza y jerarquiza la batalla de Signal Hill (1762) y la batalla de Sjaellands Odde (1808), antes registradas con padres regionales provisionales.
- Vincula Signal Hill con Canada, Francia y Reino Unido, y Sjaellands Odde con Dinamarca, Noruega y Reino Unido, sin convertir enlaces contemporaneos en bandos historicos.
- Agrega fichas diferidas, cronologias, participantes de epoca, fuentes oficiales canadienses, danesas y museisticas, aliases de importacion profunda y cautelas explicitas para bajas y continuidad estatal.
- Reduce las jerarquias provisionales de 153 a 151, mantiene cero alertas de conflictos y eleva el indice de conflictos a 1781 entradas, el timeline a 2988 eventos y los detalles diferidos a 1027 shards.
- Agrega regresiones para claves canonicas, fuentes, fechas, jerarquias, asociaciones por pais y fichas bajo demanda de los dos conflictos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-16-release-1`.

## v1.6.98 - 2026-08-15

- Fecha, traduce y jerarquiza tres acciones que seguian bajo padres regionales genericos: el combate naval de Casma (1839), la batalla del paso de Predeal (1916) y Rabosee (1914).
- Vincula Casma con Chile, Peru y Bolivia; Predeal con Rumania, Alemania, Austria y Hungria; y Rabosee con Belgica y Alemania, manteniendo en cada caso participantes y Estados de epoca sin proyectarlos como bandos contemporaneos.
- Agrega fichas de conflicto diferidas, cronologias, fuentes navales, academicas y locales, aliases de importacion profunda cuando existe una pagina inequívoca y cautelas explicitas para resultados, bajas y fronteras historicas.
- Reduce las jerarquias provisionales de 156 a 153, mantiene cero alertas de conflictos y eleva el indice de conflictos a 1779 entradas, el timeline a 2982 eventos y los detalles diferidos a 1025 shards.
- Agrega regresiones para fechas, nombres canonicos, fuentes, fichas diferidas, asociaciones por pais y ausencia de padres provisionales en la nueva tanda.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-15-release-7`.

## v1.6.97 - 2026-08-15

- Fecha y jerarquiza tres conflictos historicos: las Islas Paracelso (1974), Staket (1719) y Castillo Itter (1945), con notas explicitas para disputas de soberania, resultados no concluyentes y bajas no consolidadas.
- Conecta las fichas de China, Vietnam, Suecia, Rusia, Estados Unidos, Alemania, Austria y Francia con las acciones historicas correspondientes, sin sustituir participantes de epoca por Estados actuales.
- Reduce las jerarquias provisionales de 159 a 156 y los conflictos fuera del indice fechable de 226 a 223.
- Hace reanudable la auditoria de jerarquias provisionales mediante `--offset`, progreso por candidato y reporte de la siguiente tanda sugerida.
- Agrega regresiones para nombres fechados, fuentes, fichas diferidas, asociaciones por pais y reanudacion segura de auditorias.
- Estabiliza el render de la vista global 3D con una solicitud de render asentada y refuerza la E2E para verificar el mismo `pick`/`drillPick` que usa el clic real.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-15-release-6`.

## v1.6.95 - 2026-08-15

- Desambigua, fecha y jerarquiza la Batalla de Debrecen de 1944 dentro de la Segunda Guerra Mundial, con cronologia, participantes y fuentes historicas.
- Vincula Alemania, Rumania y Rusia para la navegacion historica sin confundir esos enlaces con las formaciones participantes de epoca.
- Reduce las jerarquias provisionales de conflictos de 160 a 159 y los conflictos pendientes de fecha de 227 a 226.
- Agrega regresiones para preservar el alias de importacion, la fecha, las fuentes y la ficha diferida del conflicto.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-15-release-4`.

## v1.6.94 - 2026-08-15

- Agrega una prueba end-to-end critica con Chromium que valida clics reales en el mapa 2D/3D, fichas desde rankings y busquedas de pais, continente y religion en escritorio y movil.
- Corrige la conservacion del identificador ISO al preparar el GeoJSON: las capas vuelven a indexarse por pais, en lugar de por identificadores internos de Cesium.
- Hace el picking de pais robusto cuando una etiqueta 3D queda encima de la geometria, buscando la entidad de pais visible bajo el punto pulsado.
- Integra la prueba en `npm test` y GitHub Actions; CI instala Chromium de forma efimera y el entorno local reutiliza Chrome cuando esta disponible.
- Agrega regresiones de configuracion para que la E2E, el navegador requerido y los flujos esenciales no desaparezcan silenciosamente de la puerta de release.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-15-release-3`.

## v1.6.93 - 2026-08-15

- Fecha, jerarquiza y documenta las acciones de cabo Henry, Tory Island, cabo Ortegal y Agua Prieta con fuentes archivisticas, museisticas, historicas y diplomaticas.
- Reemplaza cuatro padres regionales provisionales por guerras, campanas, participantes de epoca y cronologias verificables; crea sus fichas diferidas y relaciones para mapa, busqueda y timeline.
- Anade referencias de navegacion para Reino Unido, Estados Unidos, Irlanda, Espana y Mexico sin presentar Estados actuales como beligerantes de epocas anteriores.
- Conserva cautelas sobre la valoracion tactica de cabo Henry, las denominaciones de Tory Island, la geografia espanola de Ortegal y la secuencia fronteriza de Agua Prieta.
- Agrega regresiones de importacion profunda, fuentes, fechas, jerarquias y asociaciones nacionales para mantener la curaduria.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-15-release-2`.

## v1.6.92 - 2026-08-15

- Fecha, jerarquiza y documenta Sejny, Świecino, Vlotho y Zawichost con fuentes militares, educativas, regionales y académicas.
- Sustituye cuatro padres regionales provisionales por jerarquías históricas específicas, con campañas, participantes de época, consecuencias, cronologías, acuerdos de cierre cuando corresponden y fichas diferidas.
- Vincula Sejny con Polonia y Vlotho con Alemania como referencias de navegación, sin convertir territorios o Estados contemporáneos en beligerantes de épocas anteriores.
- Distingue la batalla de Sejny de 1920 de la insurrección homónima de 1919, preserva a la Orden Teutónica y a Galitzia-Volinia como actores históricos, y evita inventar bajas, tratados o resultados cerrados donde las fuentes no los sostienen.
- Agrega regresiones de importación profunda, fuentes, jerarquías, fechas y asociaciones nacionales para impedir que la tanda vuelva a degradarse.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-15-release-1`.

## v1.6.91 - 2026-08-14

- Fecha, jerarquiza y documenta Suoi Chau Pha, las dos acciones de Zhenbao, Kousséri y Thuận An con fuentes militares, archivísticas, bibliotecarias y locales.
- Reemplaza cuatro padres regionales provisionales por la Guerra de Vietnam, el conflicto fronterizo sino-soviético, la conquista francesa de Chad y la Campaña de Tonkín; también completa y fecha el conflicto padre sino-soviético y su segunda acción de Zhenbao.
- Vincula las acciones con Australia, Vietnam, Rusia, Camerún y Chad para que ficha, mapa, búsqueda, timeline y comparador compartan las referencias de navegación correctas.
- Conserva cautelas sobre bajas, denominaciones y soberanía de Zhenbao/Damanski, actores de época y expansión colonial en Kousséri y Thuận An.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-14-release-4`.

## v1.6.90 - 2026-08-14

- Fecha, jerarquiza y documenta la primera batalla de Svensksund, Fredrikshamn, Petajasaari, Nui Le y Long Jawai con fuentes archivisticas, museisticas, militares y de patrimonio.
- Corrige el falso ordinal de "Segunda batalla de Fredrikshamn", agrega anos canonicos, guerras y campanas, participantes de epoca, cronologias, acuerdos de cierre y cinco fichas de conflicto bajo demanda.
- Vincula cada accion con los paises relevantes para ficha, mapa, busqueda, timeline y comparador: Finlandia, Rusia, Suecia, Australia, Nueva Zelanda, Vietnam, Indonesia, Malasia y Reino Unido.
- Conserva cautelas editoriales para las fechas de calendario de Svensksund, las bajas de Petajasaari y Nui Le, y el resultado tactico de Long Jawai; no proyecta actores contemporaneos sobre conflictos historicos.
- Reduce las jerarquias provisionales de 177 a 172 y los conflictos fuera del indice fechable de 244 a 239; el indice de conflictos pasa a 1760 entradas, el timeline a 2932 eventos y los detalles diferidos a 1005 shards.
- Agrega regresiones de importacion profunda, datos publicados, fuentes, jerarquias, fechas y asociaciones nacionales para impedir que la tanda vuelva a degradarse.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-14-release-3`.

## v1.6.89 - 2026-08-14

- Fecha, jerarquiza y documenta Gonzales, los Tuneles Gemelos, Sadras, Providien, Negapatam y Pulo Aura con fuentes patrimoniales, militares y archivisticas.
- Reemplaza seis padres regionales genericos por la Revolucion de Texas, la Guerra de Corea, la guerra anglo-francesa de 1778-1783 y las Guerras napoleonicas.
- Normaliza el toponimo oficial Gonzales, agrega anios canonicos, paises de navegacion, aliases de importacion profunda y fichas diferidas para cada accion.
- Conserva actores de epoca, distingue la emboscada de patrulla de Twin Tunnels de la batalla principal y evita presentar resultados o bajas discutidos como cerrados.
- Reduce las jerarquias provisionales de 183 a 177 y los conflictos fuera del indice fechable de 250 a 244; mantiene cero alertas de auditoria y cero incidencias de validacion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-14-release-2`.

## v1.6.88 - 2026-08-14

- Se documentaran aca los cambios posteriores a v1.6.87 antes de cerrar la siguiente version.
- Fecha, jerarquiza y documenta Diu, Palikao, Tamsui, San Jacinto y la segunda batalla de Schooneveld con fuentes navales, museos, patrimonio y archivos.
- Reemplaza cinco padres regionales genericos por guerras y campanas historicas, agrega asociaciones de navegacion con India, Egipto, Republica Popular China, Reino Unido, Mexico y Reino de los Paises Bajos.
- Conserva actores de epoca y cautelas sobre cifras, calendarios, tratados no ratificados y continuidad estatal; incluye aliases de importacion profunda y regresiones de datos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-14-release-1`.

## v1.6.87 - 2026-08-13

- Fecha, jerarquiza y documenta cinco acciones visibles que seguian bajo padres regionales genericos: Samurra, Danny Boy, Tafilah, Top Malo House y Pichincha.
- Vincula los registros con Irak, Argentina, Ecuador y Jordania cuando corresponde a la geografia actual o a la navegacion historica, conservando actores de epoca y cautelas de continuidad estatal.
- Agrega fuentes militares, archivisticas y patrimoniales; explicita las versiones tacticas discutidas de Samurra, las cifras no consolidadas de Top Malo House y la toponimia dual de las islas.
- Hace que `audit:conflicts:provisional` revise una tanda de diez casos por defecto; `--all` o `--limit=0` conserva la auditoria exhaustiva.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-13-release-3`.

## v1.6.86 - 2026-08-13

- Fecha, jerarquiza y documenta Assandun, Helgea, Largs, Kringen y la Rebelion de Bornholm con fuentes de patrimonio, museos y archivos nacionales.
- Reemplaza la etiqueta imprecisa "Batalla de Bornholm" por la Rebelion de Bornholm de 1658; agrega nombres canonicos, participantes historicos, campanas, resultados, consecuencias y asociaciones de navegacion para Dinamarca, Noruega, Suecia y Reino Unido.
- Conserva cautelas visibles para ubicaciones discutidas, cronologias medievales, resultados tacticos y continuidad estatal; agrega aliases de importacion profunda y regresiones de datos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-13-release-2`.

## v1.6.85 - 2026-08-13

- Fecha, jerarquiza y documenta cinco acciones suecas y ruso-suecas del teatro finlandes: Bockholmssund, Gronvikssund, el estrecho de Kimito, Siikajoki y Napue.
- Situa Bockholmssund, Gronvikssund, Kimito y Siikajoki en la Guerra de Finlandia de 1808-1809, y Napue en la Gran Guerra del Norte.
- Traduce el rotulo ingles "Kimito Strait", agrega nombres canonicos con ano, participantes historicos, causas, resultados, consecuencias, cronologias, tratados y dos fuentes trazables por ficha.
- Vincula las cinco acciones con Finlandia y Rusia como acceso geografico e historico, sin proyectar una Finlandia independiente sobre los beligerantes de 1714 o 1808.
- Conserva cautelas sobre toponimos, fechas por calendario, continuidad estatal y cifras no consolidadas; agrega aliases de importacion profunda y regresiones de datos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-13-release-1`.

## v1.6.84 - 2026-08-12

- Fecha, desambigua, jerarquiza y documenta seis acciones sueco-polaco-lituanas de Livonia y Curlandia que seguian bajo una guerra padre regional provisional: Karksi, Daugavgriva, Weissenstein, Reval, Kroppenhof y Wallhof.
- Situa Karksi, Daugavgriva, Weissenstein y Reval en la guerra polaco-sueca de 1600-1611; Kroppenhof en la fase de 1621-1625; y Wallhof en la guerra de 1626-1629.
- Completa campana, region historica, tipo de accion, participantes, causa, resultado, consecuencias, cronologia, acuerdo de cierre y dos fuentes de trazabilidad por ficha.
- Vincula las seis acciones con Polonia y Suecia para que ficha, mapa, filtros, ranking, comparador, busqueda, timeline e importacion profunda compartan el mismo registro.
- Conserva cautelas para variantes toponimicas, calendarios, fuerzas y bajas; distingue el Reval terrestre de 1602 de la batalla naval de 1790 y no proyecta Estados contemporaneos sobre la Mancomunidad.
- Reduce las jerarquias provisionales de 209 a 203 y los conflictos fuera del indice fechable de 276 a 270; el indice de conflictos pasa de 1723 a 1729 entradas, el timeline de 2836 a 2848 eventos y los detalles diferidos de 968 a 974 shards.
- Agrega regresiones para nombre canonico, fecha, padre, tipo, region, asociaciones nacionales, fuentes, notas de cautela, alias de importacion profunda y carga diferida.
- Mantiene cero incidencias y advertencias de validacion, conflictos en ingles, duplicados, regiones sospechosas, religiones redundantes, ciudades en mayusculas, mojibake y fallos de localizacion en detalles.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-12-release-5`.

## v1.6.83 - 2026-08-12

- Fecha, desambigua, jerarquiza y documenta seis acciones sueco-polacas del Diluvio que seguian bajo una guerra padre regional provisional: Chojnice, Filipow, Klecko, Lowicz, Nisko y Tykocin.
- Situa las seis fichas dentro de la Segunda Guerra Nordica y sus campanas respectivas en Pomerelia, Prusia Ducal, Gran Polonia, Mazovia, la ribera del San y Podlaquia.
- Completa region historica, tipo de accion, participantes, causa, resultado, consecuencias, cronologia, acuerdo de cierre y dos fuentes de trazabilidad por registro.
- Vincula cada accion con Polonia y Suecia para que ficha, mapa, filtros, ranking, comparador, busqueda, timeline e importacion profunda compartan la misma referencia.
- Conserva grafias historicas en los nombres canonicos y cautelas sobre bajas, fechas locales, calendarios y lealtades de epoca; distingue Chojnice de 1657 de la batalla medieval de 1454 y el socorro de Tykocin de julio de 1656 del asalto al castillo de enero de 1657.
- Reduce las jerarquias provisionales de 215 a 209 y los conflictos fuera del indice fechable de 282 a 276; el indice de conflictos pasa de 1717 a 1723 entradas, el timeline de 2824 a 2836 eventos y los detalles diferidos de 962 a 968 shards.
- Agrega regresiones para nombres canonicos, fecha, padre, tipo, region, asociaciones nacionales, fuentes, notas de cautela, aliases de importacion profunda y carga diferida.
- Mantiene cero incidencias y advertencias de validacion, conflictos en ingles, duplicados, regiones sospechosas, religiones redundantes, ciudades en mayusculas, mojibake y fallos de localizacion en detalles.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-12-release-4`.

## v1.6.82 - 2026-08-12

- Fecha, desambigua, jerarquiza y documenta seis acciones polaco-suecas del Diluvio que seguian bajo una guerra padre regional provisional: Zarnow, Krosno, Jaroslaw, Kozienice, Kcynia y Lubrze.
- Situa las seis fichas dentro de la Segunda Guerra Nordica, con campanas de la invasion sueca de 1655, la retirada de 1656 y la resistencia polaco-lituana, segun el contexto de cada accion.
- Completa region historica, tipo de accion, participantes, causa, resultado, consecuencias, cronologia, acuerdo de cierre y dos fuentes de trazabilidad por registro.
- Vincula cada conflicto con Polonia y Suecia para que ficha, mapa, filtros, ranking, comparador, busqueda, timeline e importacion profunda consuman una referencia comun.
- Conserva cautelas visibles para las cifras de fuerzas y bajas no consolidadas, los calendarios y fechas locales, las lealtades internas de Krosno y la denominacion historica de la coalicion sueco-brandeburguesa de Lubrze.
- Alinea el nombre canonico de Jaroslaw con la normalizacion de etiquetas ya usada por la aplicacion, sin perder la grafia historica en regiones, fuentes y textos curados.
- Reduce las jerarquias provisionales de 221 a 215 y los conflictos fuera del indice fechable de 288 a 282; el indice de conflictos pasa de 1711 a 1717 entradas, el timeline de 2812 a 2824 eventos y los detalles diferidos de 956 a 962 shards.
- Agrega regresiones de nombres canonicos, padre, tipo, fecha, region, asociaciones nacionales, fuentes, notas de cautela, aliases de Wikipedia y carga diferida para la nueva tanda.
- Mantiene cero incidencias y advertencias de validacion, nombres de conflicto en ingles, duplicados, regiones sospechosas, religiones redundantes, ciudades en mayusculas, mojibake y fallos de localizacion en detalles.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-12-release-3`.

## v1.6.81 - 2026-08-12

- Fecha, desambigua, jerarquiza y documenta seis acciones polaco-suecas que seguian con una guerra padre provisional: Kokenhausen, Oliwa, Trzciana, Wojnicz, Warka y Prostki.
- Situa Kokenhausen en la guerra polaco-sueca de 1600-1611; Oliwa y Trzciana en la guerra de 1626-1629; y Wojnicz, Warka y Prostki en la Segunda Guerra Nordica.
- Completa campana, region historica normalizada, tipo de accion, participantes, causa, resultado, consecuencias, cronologia, acuerdos de cierre y dos fuentes de trazabilidad por ficha.
- Corrige Prostken a Prostki, agrega el caracter naval de Oliwa y vincula los seis registros con Polonia y Suecia para que ficha, mapa, filtros, ranking y comparador consuman la misma referencia.
- Mantiene cautelas editoriales sobre calendarios juliano y gregoriano, continuidad de la Mancomunidad Polaco-Lituana, Prusia Ducal y la imposibilidad de consolidar cifras discutidas de efectivos o bajas.
- Reduce las jerarquias provisionales de 227 a 221 y los conflictos fuera del indice fechable de 294 a 288; el indice de conflictos pasa de 1705 a 1711 entradas, el timeline de 2800 a 2812 eventos y los detalles diferidos de 950 a 956 shards.
- Agrega regresiones para nombres canonicos, padres, fechas, regiones, asociaciones nacionales, fuentes, notas de cautela, carga diferida y aliases de importacion profunda.
- Mantiene cero incidencias y advertencias de validacion, nombres de conflicto en ingles, duplicados, regiones sospechosas, religiones redundantes, ciudades en mayusculas, mojibake y fallos de localizacion en detalles.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-12-release-2`.

## v1.6.80 - 2026-08-12

- Fecha, desambigua, jerarquiza y documenta ocho acciones nordicas y balticas que seguian con una guerra padre provisional: Colberger Heide, Fehmarn de 1644, Dynekilen, Grengam, Hogland, Kircholm, Kliszow y Gorzno.
- Completa guerra padre, campana, region, participantes historicos, causa, resultado, consecuencias, cronologia, acuerdos de cierre y dos fuentes de trazabilidad por ficha.
- Situa Colberger Heide y Fehmarn en la Guerra de Torstenson; Dynekilen, Grengam y Kliszow en la Gran Guerra del Norte; Hogland en la guerra ruso-sueca de 1788-1790; y Kircholm y Gorzno en sus respectivas guerras polaco-suecas.
- Mantiene cautelas explicitas sobre calendarios, resultados tacticos no decisivos, continuidad de Dinamarca-Noruega y la Mancomunidad Polaco-Lituana, y evita proyectar Estados contemporaneos como beligerantes historicos.
- Vincula las fichas con Dinamarca, Noruega, Reino de los Paises Bajos, Rusia y Polonia cuando existe participacion historica directa documentada, para que mapa, ranking, filtros y comparador compartan el mismo registro.
- Reduce las jerarquias provisionales de 235 a 227 y los conflictos fuera del indice fechable de 302 a 294; el indice de conflictos pasa de 1697 a 1705 entradas, el timeline a 2800 eventos y los detalles diferidos a 950 shards.
- Agrega aliases de importacion profunda, regresiones de nombres, fechas, jerarquias, participantes, fuentes, asociaciones nacionales y notas de cautela para la nueva tanda.
- Mantiene cero alertas de validacion, conflictos en ingles, duplicados, regiones sospechosas, religiones redundantes, ciudades en mayusculas y mojibake.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-08-12-release-1`.

## v1.6.79 - 2026-07-17

- Fecha, jerarquiza y documenta siete acciones historicas que seguian con padre provisional: Cabral y Lima Barros, Dieppe, Heligoland de 1864, bahia de Hudson, La Haya, Rumaila y Solebay.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias, cronologia, acuerdos de cierre y dos fuentes de trazabilidad por ficha.
- Distingue Heligoland de 1864 de la batalla de 1914, conserva la ambiguedad de calendario y resultado de Solebay, y marca cautelas sobre la cronologia de Rumaila y el resultado local de La Haya.
- Vincula las acciones con los paises participantes directos para que las fichas, el mapa, los filtros y los rankings mantengan la misma referencia.
- Reduce los conflictos fuera del indice fechable de 310 a 302 y las jerarquias provisionales de 242 a 235; el timeline pasa de 2763 a 2780 eventos fechables, el indice de conflictos de 1690 a 1697 y los detalles diferidos de 935 a 942 shards.
- Agrega una auditoria recuperable de candidatos provisionales basada en la API de Wikipedia, con lectura de campo "parte de", timeouts, reintentos ante limite de tasa y una regresion para evitar publicar el texto literal "null".
- Mantiene el reporte de candidatos como artefacto local, fuera del versionado y del deploy, para que la curaduria automatizada nunca se confunda con una fuente ya aprobada.
- Agrega regresiones de jerarquia, nombres canonicos, asociaciones nacionales, aliases de importacion, calidad de datos y puertas de release.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-17-release-4`.

## v1.6.78 - 2026-07-17

- Fecha, traduce, reclasifica y jerarquiza ocho acciones britanicas o multinacionales: Carillon, Monongahela, Wandiwash, Omdurman, Qurna, Jumunjin, la bahia de Heligoland y Maryang San.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias, cronologia, acuerdos de cierre y trazabilidad con fuentes de parques nacionales, museos militares, archivos navales y colecciones historicas.
- Situa Carillon y Monongahela en la guerra franco-india, Wandiwash en la tercera guerra carnática y la guerra de los Siete Anos, Omdurman en la guerra mahdista, Qurna y Heligoland en la Primera Guerra Mundial, y Jumunjin y Maryang San en la Guerra de Corea.
- Reclasifica Carillon como asalto a fortificacion, Qurna como batalla fluvial, Jumunjin y Heligoland como batallas navales y Maryang San como combate por una altura; agrega anos a todos los nombres para evitar homonimos.
- Vincula las acciones con Francia, Alemania, Australia, Estados Unidos, Corea del Norte y Republica Popular China cuando existe participacion directa documentada, y corrige una clave acentuada para que Maryang San tambien aparezca en la ficha china.
- Conserva cautelas sobre el caracter colonial de las acciones norteamericanas del siglo XVIII, la continuidad institucional de Irak y Turquia en Qurna, las denominaciones de Chumonchin/Jumunjin y las dos batallas de Maryang San de 1951.
- Reduce los conflictos sin fecha auditados de 318 a 310 y las jerarquias provisionales de 250 a 242; el timeline pasa de 2746 a 2763 eventos fechables.
- Regenera el indice liviano de conflictos de 1682 a 1690 entradas y los detalles diferidos de 927 a 935 shards; la segunda ejecucion converge con cero cambios.
- Agrega regresiones para nombres canonicos, tipos, padres, fechas, asociaciones nacionales, fuentes, aliases de Wikipedia, cautelas editoriales y ausencia de los rotulos antiguos.
- Endurece las automatizaciones de pre-push, mantenimiento, preparacion y release: ejecutan npm sin shells anidados y cada paso informa un limite de tiempo en vez de quedar suspendido en Windows.
- Mantiene 0 alertas, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes, mojibake y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-17-release-3`.

## v1.6.77 - 2026-07-17

- Fecha, traduce, reclasifica y jerarquiza nueve acciones historicas de alcance estadounidense o multinacional: Carrizal, Hamel, colina 282, Ambos Nogales, lago Pontchartrain, Puerto Principe, los dos bombardeos de Shimonoseki y San Juan de Puerto Rico.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias, cronologia, acuerdos de cierre y trazabilidad con fuentes institucionales o archivisticas para cada registro.
- Separa la accion naval estadounidense de Shimonoseki de 1863 del bombardeo multinacional de 1864, y fusiona las dos etiquetas heredadas de San Juan en un unico bombardeo naval de 1898 dentro de la guerra hispano-estadounidense.
- Mantiene cautelas visibles sobre el fuego amigo de la colina 282, las versiones sobre Nogales, la fecha de Puerto Principe y las cifras de tripulacion y bajas en el lago Pontchartrain.
- Corrige la combinacion de tandas de asociaciones nacionales: los conflictos agregados por cada lote ahora se acumulan y deduplican, en vez de que un lote posterior borre los enlaces ya curados para el mismo pais.
- Reduce los conflictos sin fecha auditados de 326 a 318 y las jerarquias provisionales de 258 a 250; el timeline pasa de 2723 a 2746 eventos fechables.
- Regenera el indice liviano de conflictos de 1675 a 1682 entradas y los detalles diferidos de 919 a 927 shards; la segunda ejecucion converge con cero cambios.
- Agrega regresiones para nombres canonicos, fechas, tipos, jerarquias, asociaciones nacionales, fuentes, cautelas editoriales, paginas de contexto y ausencia de los rotulos heredados.
- Mantiene 0 alertas, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes, mojibake y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-17-release-2`.

## v1.6.76 - 2026-07-17

- Fecha, traduce, reclasifica y jerarquiza doce acciones historicas vinculadas con Francia: Bantry, Bomarsund, Camaret, Cap-Francais, Chandannagar, Craonne, Golymin, Granada, Groix, Heilsberg, Chesapeake y Quiberon.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias, cronologia, tratados y trazabilidad con dos fuentes institucionales por registro.
- Reclasifica Bomarsund como sitio y operacion anfibia, Camaret como asalto anfibio y Chandannagar como asedio y asalto fluvial; traduce Bantry Bay, Grenada y Quiberon Bay y agrega anos para evitar nombres ambiguos.
- Distingue la batalla de Groix del 23 de junio de 1795 de la retirada de Cornwallis, y separa en Chesapeake el resultado tactico no concluyente de su efecto estrategico decisivo sobre Yorktown.
- Conserva cautelas explicitas sobre los calendarios y el resultado de Bantry, el desenlace no decisivo de Heilsberg, la accion no concluyente de Cap-Francais y las cifras de bajas no consolidadas.
- Vincula las acciones con Reino Unido, Irlanda, Finlandia, Rusia, Paises Bajos, Haiti, India, Alemania, Polonia y Estados Unidos cuando la participacion o la ubicacion historica lo justifican, sin inventar participacion militar del Estado moderno.
- Reduce los conflictos sin fecha auditados de 338 a 326 y las jerarquias provisionales de 270 a 258; el timeline pasa de 2688 a 2723 eventos fechables.
- Regenera el indice liviano de conflictos de 1663 a 1675 entradas y los detalles diferidos de 907 a 919 shards; la segunda ejecucion converge con cero cambios.
- Agrega regresiones para nombres canonicos, fechas, tipos, jerarquias, asociaciones nacionales, fuentes, disputas editoriales, paginas de contexto y ausencia de los doce nombres anteriores.
- Mantiene 0 alertas, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes, mojibake y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-17-release-1`.

## v1.6.75 - 2026-07-16

- Fecha, jerarquiza y documenta con fuentes doce acciones navales de las invasiones japonesas de Corea entre 1592 y 1598: Happo, Jeokjinpo, Sacheon, Dangpo, Danghangpo, Yulpo, Hwajungumi, Busan, Eoranpo, Myeongnyang, Jeolido y Noryang.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias, cronologia, acuerdos de cierre y cautelas editoriales con fuentes historicas oficiales coreanas, estudios academicos y el expediente UNESCO del `Nanjung Ilgi`.
- Reclasifica Happo como accion contra buques abandonados, Jeokjinpo como ataque a un fondeadero y Eoranpo como escaramuza y persecucion, evitando presentarlas como batallas campales.
- Distingue la batalla naval de Sacheon de 1592 de la terrestre de 1598, Dangpo de la accion homonima de 1604 y la primera batalla de Danghangpo de la segunda accion de 1594.
- Separa en Busan el exito tactico de la falta de conquista del puerto y conserva como disputadas las cifras de Jeokjinpo, Myeongnyang, Jeolido y Noryang y la localizacion reconstruida de Hwajungumi.
- Vincula las doce acciones con Corea del Sur y Noryang con China por la participacion de la flota Ming, sin duplicarlas dentro de las fichas nacionales.
- Mantiene `Batalla de Chobayashiura` y `Batalla de Hekihazu` en revision provisional: no se les asigna una identidad historica sin respaldo verificable.
- Reduce los conflictos sin fecha auditados de 350 a 338 y las jerarquias provisionales de 282 a 270; el timeline pasa de 2663 a 2688 eventos fechables.
- Regenera el indice liviano de conflictos de 1651 a 1663 entradas y los detalles diferidos de 895 a 907 shards; la segunda ejecucion converge con cero cambios.
- Agrega regresiones para nombres canonicos, fechas, tipos, jerarquia, asociaciones nacionales, fuentes, notas de confianza, paginas de contexto y ausencia de los doce rotulos ambiguos anteriores.
- Mantiene 0 alertas, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes, mojibake y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-16-release-4`.

## v1.6.74 - 2026-07-16

- Fecha, jerarquiza y documenta con fuentes diez acciones fronterizas de Estados Unidos entre 1791 y 1873: Kenapacomaqua, Claremore Mound, Sink Hole, Bandera Pass, Cooke's Spring, Pima Butte, rio Devils, rio Owyhee, Prairie Dog Creek y Honsinger Bluff.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias, cronologia, tratados y cautelas editoriales con fuentes institucionales, academicas y archivos historicos estatales.
- Reclasifica Kenapacomaqua como ataque a un poblado y Claremore Mound como masacre, en lugar de conservar etiquetas genericas de batalla que ocultaban la violencia contra civiles.
- Presenta Bandera Pass como un combate atribuido y discutido: no existe una fuente contemporanea que confirme su fecha, ubicacion, participantes o escala.
- Aclara que Pima Butte fue una batalla entre fuerzas indigenas y que su asociacion con Estados Unidos es solo geografica, sin participacion militar estadounidense.
- Evita falsa precision en Cooke's Spring, Sink Hole, rio Devils, rio Owyhee y Honsinger Bluff: conserva discrepancias de fecha, bajas, secuencia o perspectiva cuando las fuentes no coinciden.
- Reduce los conflictos sin fecha auditados de 360 a 350 y las jerarquias provisionales de 292 a 282; el timeline pasa de 2653 a 2663 eventos fechables.
- Regenera el indice liviano de conflictos de 1641 a 1651 entradas y los detalles diferidos de 885 a 895 shards; la segunda ejecucion converge con cero cambios.
- Agrega regresiones para nombres canonicos, fechas, padres, campanas, tipos, fuentes, paginas de importacion, notas de confianza y ausencia de los diez rotulos antiguos.
- Mantiene 0 alertas, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes, mojibake y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-16-release-3`.

## v1.6.73 - 2026-07-16

- Fecha, jerarquiza y documenta con fuentes diez acciones de la Revolucion estadounidense entre 1775 y 1781: Kemp's Landing, Lindley's Fort, Longue-Pointe, Saint-Pierre, Norwalk, San Luis, Mobley's Meeting House, Shallow Ford, Wetzell's Mill y Fort Slongo.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias, cronologia, acuerdos de cierre y cautelas editoriales con fuentes de Virginia, las Carolinas, Canada, el NPS, Founders Online y el Museo Militar de Nueva York.
- Reclasifica Norwalk como incursion y quema, Wetzell's Mill como escaramuza, Fort Slongo como asalto y Lindley's Fort como ataque a una fortificacion dentro de la guerra cheroqui de 1776.
- Distingue en Saint-Pierre a las milicias francocanadienses de lealtades opuestas y evita presentar la accion como un choque binario entre estadounidenses y britanicos.
- Conserva la diversidad de la coalicion atacante de San Luis, separa sus naciones indigenas y evita consolidar bajas que la fuente institucional no fija.
- Documenta la violencia contra cautivos tras Shallow Ford y el resultado mixto de Wetzell's Mill para no convertir victorias tacticas en relatos simplificados.
- Reduce los conflictos sin fecha auditados de 370 a 360 y las jerarquias provisionales de 302 a 292; el timeline pasa de 2643 a 2653 eventos fechables.
- Regenera el indice liviano de conflictos de 1631 a 1641 entradas y los detalles diferidos de 875 a 885 shards; la segunda ejecucion converge con cero cambios.
- Agrega regresiones para nombres canonicos, fechas, padres, campanas, tipos, fuentes, paginas de importacion y la ausencia de los diez rotulos antiguos en los datos servidos.
- Mantiene 0 alertas, incidencias, advertencias, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes, mojibake y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-16-release-2`.

## v1.6.72 - 2026-07-16

- Fecha, jerarquiza y documenta con fuentes nueve conflictos indigenas de Estados Unidos entre 1676 y 1918: Peskeompskut, Sudbury, Ojo Caliente, Fort Buchanan, Dry Lake, Turret Peak, Sugar Point, Kelley Creek y Bear Valley.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias, cronologia y cautelas editoriales con fuentes del NPS, Ejercito estadounidense, Biblioteca del Congreso y archivos historicos estatales y municipales.
- Fusiona `Batalla de Dry Lake` y `Batalla de Sand Butte`, dos nombres de la misma accion de la Guerra modoc que el importador trataba como conflictos separados.
- Reemplaza `Batalla de Turner's Falls` por `Masacre de Peskeompskut (1676)`, recupera el toponimo indigena y distingue la matanza de civiles del combate durante la retirada colonial.
- Reclasifica Kelley Creek como persecucion policial y masacre de una familia shoshone, no como guerra interestatal, y documenta la incertidumbre sobre la atribucion de los homicidios que iniciaron la persecucion.
- Traduce y desambigua el canon de Ojo Caliente de 1854, separa el ataque a Fort Buchanan de una batalla campal y contextualiza Sugar Point, Turret Peak y Bear Valley sin consolidar cifras discutidas.
- Reduce los conflictos sin fecha auditados de 380 a 370 y las jerarquias provisionales de 312 a 302; el timeline pasa de 2634 a 2643 eventos fechables.
- Regenera el indice liviano de conflictos de 1622 a 1631 entradas y los detalles diferidos de 866 a 875 shards; la segunda ejecucion converge con cero cambios.
- Agrega regresiones para nombres canonicos, fechas, padres, campanas, fuentes, participantes, clasificaciones, paginas de importacion y la ausencia de los diez rotulos antiguos en los datos servidos.
- Mantiene 0 alertas, incidencias, advertencias, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes, mojibake y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-16-release-1`.

## v1.6.71 - 2026-07-14

- Fecha, jerarquiza y documenta con fuentes ocho acciones de Australia y Dinamarca: Aidabasalala, Broodseinde, el combate Sydney-Kormoran, la primera batalla de Dernancourt, Bov, Schleswig, Fredericia e Isted.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias, cronologia y cautelas editoriales con fuentes del Australian War Memorial, Ejercito Australiano, Universidad de Aarhus y Museo Nacional de Dinamarca.
- Corrige una asociacion historicamente imposible en la ficha de Timor Oriental: la invasion y ocupacion indonesias y la crisis de 2006 dejan de heredar la Segunda Guerra Mundial y la campana del Pacifico.
- Separa la invasion indonesia de 1975 de la ocupacion de 1975-1999, documenta el cierre mediante la consulta popular y la transicion de Naciones Unidas, y estructura la crisis interna de 2006 con su despliegue internacional posterior.
- Vincula Aidabasalala con Timor Oriental, Broodseinde con Belgica, Dernancourt con Francia y Schleswig e Isted con Alemania, sin duplicar acciones dentro de cada ficha.
- Desambigua `Batalla de Schleswig (1848)`, identifica el `Combate naval entre el HMAS Sydney y el Kormoran (1941)` y agrega el ano a la invasion indonesia y la crisis timorense.
- Reduce los conflictos sin fecha auditados de 388 a 380 y las jerarquias provisionales de 320 a 312; el timeline pasa de 2621 a 2634 eventos fechables.
- Regenera el indice liviano de conflictos de 1614 a 1622 entradas y los detalles diferidos de 855 a 866 shards; la segunda ejecucion converge con cero cambios.
- Agrega regresiones sobre normalizacion interna, asociaciones con paises anfitriones, nombres canonicos, paginas de importacion y la prohibicion explicita de que Timor vuelva a heredar la Segunda Guerra Mundial.
- Mantiene 0 alertas, incidencias, advertencias, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes, mojibake y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-14-release-3`.

## v1.6.70 - 2026-07-14

- Fecha, jerarquiza y documenta con fuentes 10 acciones de Nicaragua y el Caribe entre 1800 y 1932.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias y cronologia para Masaya, La Paz Centro, Ocotal, Telpaneca, Sapotillal, Las Cruces, El Sauce, Fort Riviere y dos acciones distintas de Puerto Plata.
- Vincula las acciones tambien con el pais donde ocurrieron: siete pasan a la ficha de Nicaragua, Fort Riviere a Haiti y las dos de Puerto Plata a Republica Dominicana, sin duplicarlas dentro de cada ficha.
- Corrige y desambigua cuatro rotulos: `Batalla de Fort Rivière`, `Segunda batalla de Las Cruces (1928)`, `Incursión naval de Puerto Plata (1800)` y `Batalla de Puerto Plata (1916)`.
- Distingue la intervencion de 1912 de la Guerra de Sandino y separa la incursión naval de la Cuasi-Guerra de la ocupacion dominicana de 1916.
- Mantiene cautelas explicitas para bajas informadas por una parte beligerante, variantes de Sapotillal y el alcance historico del cierre de Fort Riviere.
- Reduce los conflictos sin fecha auditados de 398 a 388 y las jerarquias provisionales de 330 a 320; el timeline pasa de 2601 a 2621 eventos fechables.
- Regenera el indice liviano de conflictos de 1604 a 1614 entradas y los detalles diferidos de 845 a 855 shards; la segunda ejecucion converge con cero cambios.
- Conserva trazabilidad del Cuerpo de Marines, Naval History and Heritage Command, Departamento de Estado, Departamento de Defensa e informes de combate digitalizados.
- Agrega regresiones para fechas, padres, campanas, participantes, fuentes, renombres, paginas de importacion y asociaciones con Nicaragua, Haiti y Republica Dominicana.
- Mantiene 0 alertas, incidencias, advertencias, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes, mojibake y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-14-release-2`.

## v1.6.69 - 2026-07-14

- Fecha, jerarquiza y documenta con fuentes 14 acciones de las guerras fronterizas y campanas norteamericanas entre 1775 y 1882.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias y cronologia para Quebec, Piqua, Fallen Timbers, Cieneguilla, Ash Hollow, Pease, Apache Pass, Tongue River, Summit Springs, Blanco Canyon, Skeleton Cave, Cibecue, Fort Apache y Big Dry Wash.
- Normaliza ocho rotulos visibles mezclados con ingles y reclasifica `Batalla de Salt River Canyon` como `Masacre de Skeleton Cave` de acuerdo con la denominacion actual del NPS.
- Corrige dos simplificaciones historicas: Pease River ya no afirma como hecho la muerte discutida de Peta Nocona y Skeleton Cave conserva tanto la atribucion yavapai como la identificacion tonto apache del Ejercito.
- Agrega bajas solo cuando existe respaldo institucional: Cieneguilla, Big Dry Wash y Skeleton Cave mantienen cifras y cautelas de alcance explicitas.
- Reduce los conflictos sin fecha auditados de 412 a 398 y las jerarquias provisionales de 344 a 330; el timeline pasa de 2587 a 2601 eventos fechables.
- Regenera 14 detalles diferidos, de 831 a 845 shards, y converge con cero cambios en la segunda ejecucion.
- Conserva trazabilidad del NPS, Army University Press, Centro de Historia Militar, Comision Historica de Texas, Ohio History Connection y Biblioteca de Virginia.
- Agrega regresiones para cantidad, fechas, jerarquias, participantes, fuentes, tratados, bajas, cautelas historiograficas, renombres e idioma de importacion profunda.
- Mantiene 0 alertas, incidencias, advertencias, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes, mojibake y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-14-release-1`.

## v1.6.68 - 2026-07-13

- Reemplaza las ultimas cuatro jerarquias genericas con fecha conocida: Ras Kamboni, Tinzawatene, la ofensiva de Fano en Amhara y Boulikessi.
- Asigna padres y campanas especificos para la crisis de Jubalandia, la guerra de Mali y el conflicto armado de Amhara, con participantes y regiones reales.
- Renombra `Ofensiva de Amhara de 2024` como `Ofensiva de Fano en Amhara de 2024` para identificar al actor ofensivo y evitar una lectura ambigua.
- Triangula dos fuentes por conflicto, incluidas Naciones Unidas, Reuters, Associated Press, PISM, Critical Threats Project y el Gobierno del Reino Unido.
- Mantiene sin consolidar las bajas disputadas y documenta la participacion controvertida de JNIM en Tinzawatene en vez de presentar estimaciones partidarias como hechos.
- Reduce las jerarquias provisionales de 348 a 344 y deja en cero los padres genericos entre conflictos con fecha; los 344 pendientes restantes son historicos sin fecha.
- Regenera cuatro detalles diferidos, de 827 a 831 shards, y converge con cero cambios en la segunda ejecucion.
- Agrega regresiones para padres, campanas, participantes, fuentes multiples, cautelas editoriales, renombre de Amhara e idioma de importacion profunda.
- Mantiene 0 alertas, incidencias, advertencias, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre presupuesto y 55 FPS medios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-11`.

## v1.6.67 - 2026-07-13

- Fecha, jerarquiza y documenta con fuentes 22 acciones estadounidenses en China, Rusia, las guerras mundiales, Corea, Vietnam, el Golfo, Irak y Afganistan.
- Completa guerra padre, campana, region, participantes, causa, resultado, consecuencias y cronologia de cada accion, sin inventar tratados de cierre.
- Normaliza ocho nombres visibles, incluidos Chateau-Thierry, el aerodromo de Suwon, la base Mary Ann, la cresta de Medina, Jalibah y el valle de Shok.
- Corrige `Batalla de BIAP`: corresponde al combate del Aeropuerto Internacional de Bagdad del 11 de abril de 2004 contra el Ejercito del Mahdi, no a la toma del aeropuerto en 2003.
- Reduce los conflictos sin fecha auditados de 434 a 412 y las jerarquias provisionales de 370 a 348; el timeline pasa de 2565 a 2587 eventos fechables.
- Regenera el indice liviano de conflictos de 1568 a 1590 entradas y los detalles diferidos de 805 a 827 shards; la segunda ejecucion converge con cero cambios.
- Conserva trazabilidad institucional del U.S. Army Center of Military History, Air Force Historical Research Agency, Army Transportation Corps, Marine Corps y archivos oficiales del Ejercito.
- Agrega regresiones para cantidad, fechas, jerarquia, campanas, participantes, traducciones, fuentes, tratados vacios, BIAP y rutas de importacion profunda.
- Mantiene en cero alertas de conflictos, incidencias y advertencias de validacion, nombres ingleses, duplicados, regiones sospechosas, religiones redundantes y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, con 0 long tasks simuladas sobre el presupuesto y 55 FPS medios en el smoke.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-10`.

## v1.6.66 - 2026-07-13

- Fecha, jerarquiza y documenta con fuentes 26 acciones britanicas de la Segunda Guerra Mundial en Francia, Grecia, Creta, Malaya, Normandia, el Atlantico, el Artico y el Mediterraneo.
- Normaliza 18 nombres visibles que mezclaban espanol e ingles, incluidos Atenas, el golfo de Vizcaya, el mar de Barents, la bateria de Merville y los convoyes Cigno, Duisburg y Tarigo.
- Reduce los conflictos sin fecha auditados de 460 a 434 y las jerarquias provisionales de 396 a 370; el timeline pasa de 2539 a 2565 eventos fechables.
- Regenera el indice liviano de conflictos de 1542 a 1568 entradas y los detalles diferidos de 779 a 805 shards; la segunda ejecucion converge con cero cambios.
- Conserva trazabilidad institucional del Royal Navy Historical Branch, RAF, Imperial War Museums, Australian War Memorial, National Army Museum y archivos patrimoniales oficiales.
- Agrega regresiones para cantidad, fechas, jerarquia, campanas, participantes, traducciones, fuentes, tratados vacios y rutas de importacion profunda.
- Mantiene en cero alertas de conflictos, incidencias y advertencias de validacion, duplicados, nombres ingleses, regiones sospechosas y problemas de localizacion.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y `countries_index.json` en 141 KB, sin long tasks simuladas por encima del presupuesto.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-9`.

## v1.6.65 - 2026-07-13

- Fecha, jerarquiza y documenta con fuentes 27 acciones de las guerras de Black Hawk, Nez Perce, Sioux, Seminola, Comanche, Río Rojo, Tecumseh, Modoc y Yakama.
- Reduce los conflictos sin fecha auditados de 487 a 460 y las jerarquías provisionales de 423 a 396; el timeline pasa de 2512 a 2539 eventos fechables.
- Completa guerra padre, campaña, región, participantes, causa, resultado y consecuencias de cada acción, sin inventar tratados de cierre donde no existieron.
- Corrige 13 nombres visibles, incluidos Little Bighorn, el lago Okeechobee, el cañón White Bird, el río Powder, Palo Duro y el error ortográfico `Ouithlacoochie`; fusiona además tres alias ingleses.
- Agrega trazabilidad institucional del Ejército y el Servicio de Parques Nacionales de Estados Unidos, archivos de Florida, comisiones históricas de Illinois, Wisconsin, Nebraska y Texas, y Army University Press.
- Regenera el índice de conflictos de 1515 a 1542 entradas y los detalles diferidos de 752 a 779 shards; la segunda ejecución converge con cero cambios.
- Agrega regresiones para cantidad, fechas, jerarquía, campañas, participantes, traducciones, fuentes, tratados vacíos y rutas de importación profunda.
- Mantiene en cero alertas, incidencias de validación, duplicados internos, nombres ingleses, regiones sospechosas y problemas de localización o codificación.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-8`.

## v1.6.64 - 2026-07-13

- Fecha y jerarquiza con fuentes 16 acciones estadounidenses de la Segunda Guerra Mundial en Aleutianas, Indias Orientales, Guadalcanal, Nueva Georgia, Nueva Bretaña, Leyte, Atlántico y Europa.
- Reduce los conflictos sin fecha auditados de 503 a 487 y las jerarquías provisionales de 439 a 423; el timeline pasa de 2496 a 2512 eventos fechables.
- Completa campañas, regiones, participantes, causas, resultados y consecuencias de Bairoko, Dutch Harbor, Komandorski, Blackett, Makassar, Surigao, Kula, Sibuyán, Vella Lavella, Tassafaronga, Tenaru, Talasea, Saint-Lô, Saint-Vith, la colina Crucifix y el SS Stephen Hopkins.
- Normaliza ocho nombres visibles, incluidas mayúsculas geográficas, el acento de Sibuyán, Saint-Vith, la colina Crucifix y el combate naval del SS Stephen Hopkins.
- Agrega trazabilidad institucional del Ejército, la Marina, el Cuerpo de Marines y la Administración Marítima de Estados Unidos, además de títulos estables para la carga profunda diferida.
- Respeta listas de tratados explícitamente vacías y retira el falso texto de “acuerdo pendiente” de seis acciones que no tuvieron tratado propio.
- Agrega regresiones para cantidad, fechas, jerarquía, campañas, participantes, contexto editorial, traducciones, fuentes, tratados y rutas de importación; la regeneración completa converge con cero cambios.
- Mantiene en cero alertas, duplicados internos, nombres de conflictos en inglés, regiones sospechosas, problemas de codificación e incidencias de validación.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-7`.

## v1.6.63 - 2026-07-13

- Fecha y jerarquiza con fuentes 20 acciones de la Guerra Civil estadounidense entre 1861 y 1865.
- Reduce los conflictos sin fecha auditados de 523 a 503 y las jerarquias provisionales de 459 a 439; el timeline pasa de 2476 a 2496 eventos fechables.
- Asigna campanas concretas de Virginia Occidental, Misisipi, Fredericksburg, Tennessee Occidental, rio Rojo, Overland, Shenandoah, la marcha hacia el mar y la incursion de Wilson.
- Desambigua la segunda batalla de Fort McAllister, Columbus de 1865, Galveston de 1862 y Spotsylvania Court House; normaliza ademas Altamaha, Head of Passes, Memphis y St. Charles.
- Clasifica correctamente como navales las acciones de Head of Passes, Galveston, Memphis y St. Charles.
- Agrega trazabilidad institucional de Parques Nacionales, Centro de Historia Militar del Ejercito, Patrimonio Naval, Ejercito de EE. UU., Sociedad Historica de Georgia y el municipio de Collierville.
- Corrige el importador diferido para dirigir los titulos explicitos en ingles a la API inglesa de Wikipedia y evita fichas profundas vacias por consultar el idioma equivocado.
- Agrega regresiones para cantidad, fechas, guerra padre, campanas, participantes, traducciones, fuentes y rutas de importacion; la regeneracion completa converge con cero cambios.
- Mantiene en cero alertas, duplicados internos, nombres de conflictos en ingles, regiones sospechosas, problemas de codificacion e incidencias de validacion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-6`.

## v1.6.62 - 2026-07-13

- Fecha y jerarquiza con fuentes 25 acciones pendientes: veinte de la guerra anglo-estadounidense de 1812 y cinco de la guerra Creek de 1813-1814.
- Reduce los conflictos sin fecha auditados de 548 a 523 y las jerarquias provisionales de 484 a 459; el timeline pasa de 2451 a 2476 eventos fechables.
- Unifica 17 acciones ya curadas que todavia usaban `Guerra de 1812` bajo el nombre canonico `Guerra anglo-estadounidense de 1812`, evitando que timeline, busqueda y relaciones la interpreten como dos guerras distintas.
- Normaliza ocho nombres visibles, incluidos el sitio de Fort Wayne, el rio Canard, las alturas de Queenston, Saint Michaels y el combate naval entre el HMS Shannon y el USS Chesapeake.
- Asigna campana, region y participantes reales a cada accion, con trazabilidad del Centro de Historia Militar del Ejercito, patrimonio naval, Parques Nacionales y el Gobierno de Maine.
- Agrega regresiones para alias de guerra padre, fechas, campanas, traducciones, participantes, fuentes y rutas de importacion; la segunda regeneracion completa converge con cero cambios.
- Mantiene en cero alertas, duplicados internos, nombres de conflictos en ingles, regiones sospechosas, problemas de codificacion e incidencias de validacion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-5`.

## v1.6.61 - 2026-07-13

- Fecha, jerarquiza y documenta con fuentes 43 batallas de 1846-1902 vinculadas a la guerra mexicano-estadounidense, la guerra hispano-estadounidense y la guerra filipino-estadounidense, ademas de Manila 1945.
- Reduce los conflictos sin fecha auditados de 589 a 548 y las jerarquias provisionales de 525 a 484; el timeline pasa de 2410 a 2451 eventos fechables.
- Normaliza nueve nombres visibles, incluidos Monterrey, Mulegé, Mora, Tuxpan y las batallas de las colinas o rios filipinos, sin dejar variantes antiguas en las fichas.
- Separa `Batalla de Manila (1899)` de `Batalla de Manila (1945)`, restaura la segunda en la ficha de Estados Unidos y evita que vuelvan a fusionarse en un rango falso de 1899-1945.
- Conserva la etiqueta de procedencia de las tandas respaldadas por fuentes en vez de reemplazarla por la curaduria estructural generica; actualiza 423 detalles distribuidos en 55 fichas.
- Agrega regresiones para fechas, guerras padre, campanas, participantes, fuentes, nombres contextuales, recuperacion de registros y procedencia; la regeneracion completa converge con cero cambios.
- Mantiene en cero alertas, duplicados internos, nombres de conflictos en ingles, religiones redundantes, problemas de codificacion e incidencias de validacion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-4`.

## v1.6.60 - 2026-07-13

- Fecha y jerarquiza 43 batallas residuales de la guerra de Independencia de Estados Unidos entre 1775 y 1782, con campana, region y fuente oficial por ficha.
- Reduce los conflictos sin fecha auditados de 633 a 589 y las jerarquias provisionales de 569 a 525; el timeline pasa de 2368 a 2410 eventos fechables.
- Fusiona `Batalla de Delaware Bay` y `Batalla de Delaware Capes` en `Batalla de la bahia de Delaware`, e integra el registro tecnico de inteligencia en la batalla canonica de Princeton.
- Normaliza en espanol los nombres de la batalla de la isla de Sullivan y de los fuertes Clinton y Montgomery.
- Reduce los conflictos unicos escaneados de 2004 a 2002 sin perder hechos historicos y mantiene en cero duplicados, alertas, nombres ingleses e incidencias de validacion.
- Agrega regresiones para cantidad, fechas, guerras padre, campanas, fuentes, fusiones semanticas y estabilidad del reporte; la regeneracion completa converge con cero cambios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-3`.

## v1.6.59 - 2026-07-13

- Fecha y jerarquiza 40 batallas de Estados Unidos que estaban sin resolver: 24 acciones de la guerra de Independencia y 16 de la guerra de 1812.
- Asigna a cada accion una campana, region concreta, tipo, escala y fuente institucional trazable del Centro de Historia Militar del Ejercito de Estados Unidos.
- Reduce tanto los conflictos sin fecha auditados como las jerarquias provisionales de 673/609 a 633/569, y suma 40 eventos fechables al timeline.
- Corrige `Batalla de Ch-teauguay` a `Batalla de Châteauguay` y evita que una `â` legitima se detecte como texto roto.
- Regenera textos narrativos obsoletos en 606 detalles de 49 paises cuando todavia aludian a una fecha o jerarquia provisional ya resuelta, sin reemplazar contenido editorial especifico.
- Agrega regresiones de cantidad, fecha, guerra padre, campana, fuentes, mojibake valido y renovacion de textos generados; la segunda regeneracion converge con cero cambios.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-2`.

## v1.6.58 - 2026-07-13

- Verifica con fuentes 39 jerarquias modernas y fusiona un duplicado, reduciendo la cola editorial de 649 a 609 conflictos unicos y el total escaneado de 2005 a 2004.
- Integra siete acciones de la guerra de Abjasia, tres de la primera guerra chechena y la batalla de Karamaji en la invasion de Daguestan.
- Estructura Tetovo, Radusa y Takur Ghar bajo sus conflictos y campanas correctos, con regiones concretas y trazabilidad institucional.
- Ordena 17 acciones de la guerra de Irak entre 2003 y 2007, y ubica Mosul 2016-2017 dentro de la guerra contra el Estado Islamico.
- Corrige las jerarquias de Chora, Kandahar, Dikwa, Karlivka, Al-Shadaddah y las ofensivas de Alepo de 2013 y 2016.
- Normaliza nombres visibles de Karbala, Al-Qaim, la calle Haifa, las ofensivas de Abjasia y la fecha de Dikwa; unifica los dos nombres de la batalla de los puentes de Nasiriya.
- Agrega regresiones de cantidad, fuente, guerra padre, campana e integracion con auditoria; la regeneracion completa converge sin cambios en una segunda pasada.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-13-release-1`.

## v1.6.57 - 2026-07-12

- Prepara una nueva version de mantenimiento con mediciones y auditorias actualizadas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-12-release-6`.
- Verifica con fuentes 43 jerarquias adicionales y reduce la cola editorial de 692 a 649 conflictos unicos, sin introducir alertas ni duplicados.
- Integra las batallas del Bogside, St Matthew's y Springmartin en el conflicto de Irlanda del Norte, y los combates de Aman y Ajlun en el conflicto jordano-palestino de 1970-1971.
- Agrupa Aileu, Baucau y Lospalos en la invasion indonesia de Timor Oriental; Harar y Jijiga en la guerra de Ogaden; y Abadan, Alepo, monte Kent y Khafji en sus guerras y campanas correctas.
- Estructura 27 acciones del Sahara Occidental entre 1977 y 1991 bajo una guerra padre comun, con fases, regiones, tipos y trazabilidad de Naciones Unidas.
- Agrega pruebas que impiden mezclar el sitio de Alepo de 1980 con la guerra civil siria de 2011 y que preservan las jerarquias del Sahara Occidental, Malvinas y Ogaden.
- Comprueba que la regeneracion sea idempotente y valida la busqueda, la apertura de fichas y el timeline relacionado en escritorio y a 390 px.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y el indice inicial en 141 KB; el smoke registra 55 FPS promedio y cero long tasks sobre presupuesto.

## v1.6.56 - 2026-07-12

- Prepara una nueva version de mantenimiento con mediciones y auditorias actualizadas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-12-release-5`.
- Verifica con fuentes 45 jerarquias adicionales y reduce la cola editorial de 737 a 692 conflictos unicos sin crear alertas nuevas.
- Asigna guerra padre, campana, region, tipo y escala a 33 acciones de la guerra de Vietnam entre 1964 y 1973, y clasifica Lima Site 85 dentro de la guerra civil de Laos.
- Corrige el combate de la fragata `Junon` contra la `Fox` de 1809 a 1778 tanto en el dataset servido como en el generador base.
- Normaliza nombres visibles en espanol para incursiones navales, Oum El Achar, Heartland, Csaszar kobanya, colinas 488/881 y la base Ripcord.
- Hace que consultas naturales simples como `paises de Asia` y `paises islamicos` abran y destaquen el grupo correspondiente.
- Evita que las auditorias de idioma interpreten palabras inglesas dentro de URLs de fuentes como texto visible defectuoso.
- Verifica en navegador ambos grupos semanticos y la apertura de Indonesia desde sus resultados, sin errores ni advertencias de consola.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y el indice inicial en 141 KB; el smoke registra 55 FPS promedio y cero long tasks sobre presupuesto.

## v1.6.55 - 2026-07-12

- Prepara una nueva version de mantenimiento con mediciones y auditorias actualizadas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-12-release-4`.
- Verifica con fuentes 35 jerarquias adicionales y reduce la cola editorial de 772 a 737 conflictos unicos; las relaciones provisionales por pais bajan de 783 a 737.
- Asigna guerra padre y campana a 24 acciones de la guerra de Corea y a conflictos modernos de China-Vietnam, Congo, Somalia, Irak, Georgia, Afganistan, Libia y Yemen.
- Corrige `Batalla de Khaz Oruzgan` de 2010 a 2008 a partir del Australian War Memorial.
- Reemplaza la ambigua `Batalla de la cota 233` de 1973 por `Batalla de la borne 233` de 1961 y corrige tambien el ano base del generador.
- Normaliza nombres visibles de Kisangani, Liakhvi, Douz, Faluya, Sana, rio Nam, colina Eerie, Seul y The Hook.
- Hace que el buscador diferido encuentre conflictos por su nombre propio aunque la consulta no incluya prefijos como `batalla` o `guerra`.
- Prioriza fechas fuente-respaldadas sobre anos importados obsoletos en la auditoria de conflictos.
- Verifica en navegador la busqueda `Khaz Oruzgan`, la lista de paises relacionados y la apertura de la ficha de Australia sin errores de consola.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y el indice inicial en 141 KB, con cero long tasks simuladas sobre presupuesto.

## v1.6.54 - 2026-07-12

- Prepara una nueva version de mantenimiento con mediciones y auditorias actualizadas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-12-release-3`.
- Corrige la auditoria temporal para que metadatos tecnicos como `curationBatch` no asignen falsamente el ano 2026 a batallas historicas sin fecha.
- Verifica con fuentes 34 jerarquias visibles adicionales y reduce la cola editorial de 806 a 772 conflictos unicos; las relaciones provisionales por pais bajan de 851 a 783.
- Completa fechas, guerra padre, campana, region, tipo, escala y fuente en acciones visibles de las guerras de Independencia estadounidense, Corea, Golfo, Afganistan, Ucrania, Sahara Occidental, Malvinas y otros escenarios.
- Normaliza los nombres duplicados de Galwan, Samichon y el puerto de Tripoli, conservando una ficha canonica en espanol para cada hecho.
- Agrega regresiones para impedir que notas, enlaces o identificadores de curaduria vuelvan a contaminar las fechas historicas y para exigir fuente y confianza a la nueva tanda.
- Verifica en navegador que la busqueda de Estados Unidos abre la ficha completa sin errores ni advertencias de consola.
- Mantiene el arranque critico en 810 KB, `script.js` en 543 KB y el indice inicial en 141 KB; el smoke de rendimiento registra 55 FPS promedio y cero long tasks sobre presupuesto.

## v1.6.53 - 2026-07-12

- Prepara una nueva version de mantenimiento con mediciones y auditorias actualizadas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-12-release-2`.
- Verifica con fuentes 27 jerarquias visibles y reduce la cola editorial de 833 a 806 conflictos unicos; las relaciones provisionales por pais bajan de 915 a 851.
- Corrige fechas historicas visibles: Cheonpyeong pasa de 1951 a 1950, Joybar de 2001 a 2011 y Buenavista/El Manzano de 1838 a 1880.
- Unifica `Guerra de Malvinas (1982)` con `Guerra de las Malvinas` y normaliza el gentilicio derivado de Pakistan sin alterar el nombre del pais.
- Agrega el estado `Jerarquia verificada` y enlaces `http/https` validados a las fuentes de cada relacion curada en la ficha de conflicto.
- Corrige cronologias importadas con campo `event` o `description` que podian mostrarse como `[object Object]`.
- Agrega regresiones de fechas, fuentes, nombres canonicos, enlaces seguros y render de cronologia; la comprobacion local no registro errores de consola.

## v1.6.52 - 2026-07-12

- Recupera 23 relaciones de guerra padre y campana en 18 paises reutilizando jerarquias ya respaldadas por los detalles importados.
- Distingue 833 jerarquias unicas provisionales de los errores reales de conflictos; el doctor deja de informar una completitud falsa y publica una cola editorial acotada.
- Muestra `Jerarquia pendiente` en conflictos sin padre verificado y agrega el conteo correspondiente al checklist de cada ficha pais.
- Corrige batallas sin padre que se mostraban como nivel `Guerra` y ajusta los contadores para no sumar acciones tacticas como guerras independientes.
- Corrige busquedas exactas como `Estados Unidos` o `Corea del Sur`: los paises ahora tienen prioridad sobre origenes historicos, metropoli y tipos auxiliares.
- Reemplaza claves tecnicas de sugerencias por grupos legibles para denominaciones, metropoli, origenes y formacion historica.
- Agrega pruebas de jerarquia importada, deuda provisional, clasificacion guerra/campana/batalla y colisiones exactas del buscador.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-12-release-1`.

## v1.6.51 - 2026-07-11

- Mueve la resolucion exacta de paises, continentes, religiones, sistemas, organizaciones, idiomas, bloques, conflictos y categorias historicas a `app-search.js`, cargado bajo demanda.
- Reduce `searchMap` eliminando 184 lineas de ramas repetidas y evita reconstruir dos veces el contexto completo de aliases por consulta.
- Elimina fallbacks duplicados para rankings naturales de conflictos y organizaciones, usando un unico parser y una unica ruta de render.
- Corrige Enter en el buscador: ahora ejecuta el texto escrito y solo abre una sugerencia cuando el usuario la selecciona explicitamente con las flechas.
- Agrega pruebas de resolucion por fases, prioridad de paises, traduccion de continentes, rankings naturales y estado de teclado.
- Verifica en navegador pais, religion, conflicto, consulta natural y navegacion de sugerencias, en escritorio y a 390 x 844, sin errores de consola.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-11-release-4`.

## v1.6.50 - 2026-07-11

- Mueve el armado completo de la ficha pais, sus secciones, navegacion, calidad, curaduria y notas a `app-country-panel.js`, cargado bajo demanda.
- Reduce `script.js` de 575.274 a 555.189 bytes y acorta `renderCountry` para que el runtime critico conserve solo carga, estado y preparacion de datos.
- Evita calcular fuentes y calidad mientras esa seccion permanezca cerrada, reduciendo trabajo al abrir una ficha por primera vez.
- Corrige rotulos economicos, politicos y de conflictos que seguian en espanol al usar la interfaz en ingles.
- Agrega gates para impedir que el markup completo vuelva a `script.js` y pruebas unitarias de secciones diferidas y traduccion.
- Verifica en navegador Argentina desde busqueda, Economia, Fuentes, calidad, procedencia y agregado al comparador sin errores de consola.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-11-release-3`.

## v1.6.49 - 2026-07-11

- Hace idempotente la curaduria: dos ejecuciones consecutivas mantienen el mismo hash de todo `data/` y reportan cero cambios espurios.
- Evita vaciar y reescribir directorios completos de fichas, shards e indices; los JSON se escriben solo cuando cambia su contenido semantico.
- Reduce `maintain:quick` de unos 30 segundos a 22-24 segundos y elimina pasos duplicados de normalizacion/regeneracion.
- Deja las fichas compactas bajo responsabilidad exclusiva de `buildDataIndexes.js`, evitando que el autofix las infle para luego regenerarlas.
- Canonicaliza renombres de detalles sin reintroducir alias antiguos y consolida `Sitio de Nykobing` / `Sitio de Nykøbing` sin perder contenido.
- Corrige siete referencias de campana del generico `Teatro Asia-Pacifico` a `Guerra del Pacifico de la Segunda Guerra Mundial`.
- Unifica la normalizacion de conflictos entre autofix y auditoria, incluyendo transliteracion segura de `ø`, `æ`, `œ`, `ł`, `ð` y `þ`.
- Agrega pruebas de equivalencia JSON y de escritura fisica condicional para impedir churn por orden de claves.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-11-release-2`.

## v1.6.48 - 2026-07-11

- Mueve apertura de paises, favoritos, comparacion rapida, filtros de timeline/conflictos, exportacion y acciones de ficha a `app-country-panel.js`, cargado bajo demanda.
- Reduce `script.js` en unos 6,5 KB y agrega gates para impedir que el controlador completo vuelva al runtime critico.
- Corrige la primera busqueda por religion, sistema u organizacion cuando el indice avanzado aun no habia corrido en idle.
- Agrega avisos visuales accesibles para capas, favoritos, comparacion y exportaciones, reemplazando referencias a un notifier global inexistente.
- Endurece favoritos frente a JSON corrupto o cuota de almacenamiento llena y evita exportar nodos ausentes.
- Verifica en navegador el flujo `cristianismo` -> Argentina -> ficha -> Fuentes y amplia las pruebas de arquitectura, flujos y limpieza visual.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-11-release-1`.

## v1.6.47 - 2026-07-10

- Mueve textos estaticos, etiquetas de capas y traducciones extendidas a `app-text.js`, cargado despues del mapa inicial.
- Reduce `script.js` en mas de 20 KB sin sumar `app-text.js` al HTML ni al `APP_SHELL` critico.
- Completa traducciones de los modos Practica, Examen y Docente del quiz y mantiene Diplomacia en noticias.
- Agrega pruebas con DOM parcial y gates para impedir que el catalogo largo de textos vuelva al runtime inicial.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-10-release-3`.

## v1.6.46 - 2026-07-10

- Mueve el render del panel, metadatos y feedback del quiz a `app-quiz-ui.js`, cargado bajo demanda.
- Muestra feedback explicativo visible despues de responder y adapta el estado inicial del quiz al idioma activo.
- Agrega pruebas de render del quiz y un gate para impedir que su markup vuelva a `script.js`.
- Mueve el bloque completo de fuentes, procedencia y calidad de datos a `app-country-panel.js`, cargado solo al abrir una ficha.
- Reduce el runtime critico conservando score, cobertura, campos faltantes/estimados y fuentes por seccion con una prueba dedicada.
- Corrige valores de procedencia anidados que se mostraban como `[object Object]` y los convierte en estados legibles por seccion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-10-release-2`.

## v1.6.45 - 2026-07-10

- Mueve el parser completo de filtros semanticos a `app-search.js`, cargado solo al usar la busqueda.
- Conserva consultas por continente, religion, sistema, organizacion, idioma, conflicto, periodo y poblacion con cobertura automatizada.
- Reutiliza la lista cacheada de paises en rankings rapidos de busqueda y agrega gates para impedir que el parser pesado vuelva al arranque critico.
- Corrige `release:prepare` para fechar versiones y caches con el dia local de Buenos Aires, evitando releases adelantadas por UTC.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-10-release-1`.

## v1.6.44 - 2026-07-09

- Mueve las categorias pesadas del quiz al modulo diferido `app-quiz-ui.js`.
- Reduce `script.js` quitando el fallback legacy de preguntas de religion, idioma, bloques, conflictos y otros temas.
- Agrega gates para impedir que el fallback pesado del quiz vuelva al runtime critico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-09-release-10`.

## v1.6.43 - 2026-07-09

- Mueve el armado de escenarios, filas y watchlist del radar de riesgo a `app-risk-radar-ui.js`.
- Reduce el trabajo y el peso de `script.js` manteniendo el radar como modulo diferido versionado.
- Agrega gates para impedir que helpers visuales del radar vuelvan al runtime critico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-09-release-9`.

## v1.6.42 - 2026-07-09

- Limpia detalles de guerras duplicados que habian quedado mezclados dentro de `THEME_STYLES`.
- Reduce `script.js` quitando datos de conflicto que no se usaban para pintar capas tematicas.
- Agrega un gate para impedir que `THEME_STYLES` vuelva a mezclar `cause`, `participants` u otros campos de curaduria.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-09-release-8`.

## v1.6.41 - 2026-07-09

- Mueve estilos internos de auditoria, performance y curaduria visual a `style-polish.css` para que no bloqueen el primer mapa.
- Reduce `style.css` de ~86.8 KB a ~78.2 KB y deja margen real bajo el presupuesto critico de 90 KB.
- Agrega gates para impedir que el panel de rendimiento y la auditoria interna vuelvan a inflar el CSS critico.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-09-release-7`.

## v1.6.40 - 2026-07-09

- Extrae la jerarquia pesada guerra > campana > batalla a `app-conflict-rules.js`, cargada solo cuando se abre curaduria profunda, historia o fuerzas armadas.
- Reduce `script.js` de ~641 KB a ~625 KB y aumenta el margen del arranque critico sin perder la agrupacion completa de conflictos bajo demanda.
- Refuerza `startup-data`, `release-gates` y `smoke-server` para bloquear que las reglas pesadas vuelvan al shell inicial o falten en el build de produccion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-09-release-6`.

## v1.6.39 - 2026-07-09

- Mueve el fallback de busqueda de conflictos por `conflicts_index` a `app-search.js`, manteniendo fuera del arranque critico el fetch/cache de guerras y batallas.
- Baja `script.js` a ~641 KB y mantiene la busqueda de conflictos funcionando bajo demanda desde el modulo diferido de busqueda.
- Ajusta el snapshot de performance para simular el arranque en tandas bajo 200 ms: las long tasks simuladas quedan en 0 sobre presupuesto y la mayor baja a 168 ms.
- Refuerza tests de busqueda, arranque, flujos criticos y release gates para cubrir el nuevo fallback diferido y el presupuesto de long tasks.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-09-release-5`.

## v1.6.38 - 2026-07-09

- Compacta `countries_index.json` quitando previews inline de conflictos y `isCapital` redundante en capitales; los conflictos quedan en `conflicts_index` y shards bajo demanda.
- Baja `countries_index.json` de ~161 KB a ~141 KB y reduce el arranque critico sin perder `conflictCount` para rankings/contadores.
- Agrega fallback de busqueda de guerras/batallas contra `data/conflicts_index.json` para seguir marcando paises aunque el indice inicial no traiga conflictos embebidos.
- Refuerza `startup-data` y `critical-flows` para bloquear regresiones de datos pesados en el arranque y de busqueda de conflictos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-09-release-4`.

## v1.6.37 - 2026-07-09

- Mueve el pulido visual de estados activos de capas/rankings a `style-polish.css` para recuperar margen en el CSS critico.
- Baja `style.css` de ~89.9 KB a ~86.8 KB y deja margen real bajo el presupuesto de 90 KB.
- Conecta `test:critical-flows` a la auditoria de salud funcional para mapa, ficha, busqueda y rankings.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-09-release-3`.

## v1.6.36 - 2026-07-09

- Agrega un estado visible de capa activa en el panel de capas tematicas, con tipo de dato/proxy y boton activo mas claro.
- Agrega un estado visible de ranking activo para confirmar que los clicks de tops/rankings quedan seleccionados.
- Suma `test:critical-flows` para cubrir busqueda, rankings, continentes, religiones, apertura de ficha y seleccion en mapa como contrato de producto.
- Conecta `test:critical-flows` a `npm test` y a los release gates.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-09-release-2`.

## v1.6.35 - 2026-07-09

- Extrae el render de `Salud del dataset` a `app-project-audit-ui.js` para dejar el panel interno fuera del arranque critico.
- Mueve la construccion de tarjetas de `Auditoria de conflictos` a `app-conflict-audit-ui.js`, manteniendo en el runtime principal solo la apertura y los listeners de pais/conflicto.
- Extrae la tabla grande de alias de conflictos a `app-conflict-aliases.js`, cargada en idle o bajo demanda antes de detalles profundos.
- Reduce `script.js` de ~674 KB a ~638 KB y lo deja por debajo del umbral de observacion de 660 KB.
- Corrige `release:prepare` para que cierre el changelog con las notas reales de `Sin publicar` en lugar de escribir notas genericas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-09-release-1`.

## v1.6.34 - 2026-07-05

- Cura detalles visibles de conflictos importados con campos en ingles o coordenadas crudas: Becaa 2024, Endau, Amsterdam-Noord, Somalia 2009, Sirte 2016 y Monte Calvo.
- Corrige jerarquias y regiones de esos conflictos en fichas por pais: Somalia deja de colgar de Afganistan, Sirte pasa a la Segunda guerra civil libia y Monte Calvo a la Guerra de Corea.
- Agrega `conflictDetailLocalizationIssues` a `audit:data` para detectar shards diferidos con fechas/lugares/resultados sin localizar.
- Refuerza `test:data-language` con checks de jerarquia/region curada y de shards sin ingles visible ni coordenadas crudas.
- Reduce `countries_index.json` de ~175 KB a 161 KB sacando ciudades y estructura estatal del indice inicial; esos campos quedan bajo demanda en `data/countries/*.json`.
- Baja el arranque critico local de 983 KB a 969 KB y deja `release:check` completo en verde.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-05-release-6`.

## v1.6.33 - 2026-07-05

- Cura Somalia y Taiwan con timelines politicos, conflictos historicos/actuales y metadatos de calidad generados desde `scripts/buildDataset.js`.
- Agrega hitos historicos para Malvinas, Guayana Francesa, Tierras Australes Francesas, Kosovo y Somalilandia.
- Ajusta el modelo de calidad para territorios/casos especiales: no penaliza ausencia de ejercito/conflictos o religion permanente cuando no corresponde y cuenta relaciones territoriales como politica curada.
- Baja `priorityWeakDataProfiles` y `weakDataProfiles` a 0 sin esconder campos estimados.
- Reduce `countries_index.json` de ~180 KB a 175 KB quitando metadata redundante del indice inicial.
- Recorta ramas opcionales muertas de texto en `script.js`; el archivo baja a ~674 KB y el arranque critico local queda en 983 KB.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-05-release-5`.

## v1.6.32 - 2026-07-05

- Divide las listas completas de conflictos por pais en `data/countries/conflicts/*.json` y deja en cada ficha publica solo un preview liviano.
- Hace que la seccion Militar cargue su shard de conflictos bajo demanda antes de construir jerarquia, filtros y detalle.
- Reduce las fichas publicas grandes: `USA.json` baja de 216 KB a 20 KB, `GBR.json` de 71 KB a 20 KB y `FRA.json` de 52 KB a 18 KB.
- Deja `largeCountries` y `country_weights.summary.tooLargeCount` en 0; todas las fichas publicas quedan bajo 42 KB.
- Conserva `conflictCount` real en el indice inicial para rankings y contadores, aunque la lista completa se cargue despues.
- Documenta el nuevo flujo de datos y refuerza tests de arranque, release gates y arquitectura para bloquear regresiones.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-05-release-4`.

## v1.6.31 - 2026-07-05

- Extrae exportar/compartir a `app-export-share.js` como modulo diferido; `html2canvas` y `jsPDF` siguen cargando solo al usar exportacion.
- Reduce el peso de `script.js` de 676 KB a 673 KB y baja el arranque critico local a 973 KB.
- Mejora `audit:data` separando conflictos compartidos entre paises (`sharedConflictNames`) de duplicados accionables (`duplicateConflictNames` y `sameCountryDuplicateConflicts`).
- Separa baja confianza real (`weakDataProfiles`) de backlog gradual (`baseSectionProfiles`) y agrega `priorityWeakDataProfiles` para priorizar fichas publicas debiles.
- Amplia `country_weights` con metricas por seccion, bytes de conflictos y promedio por conflicto para orientar la siguiente optimizacion de fichas pesadas.
- Documenta `app-export-share.js` en arquitectura y refuerza tests de release, arranque, arquitectura y higiene visual.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-05-release-3`.

## v1.6.30 - 2026-07-05

- Agrega `audit:features` con reporte `reports/feature-health.json` para validar mapa, ficha pais, busqueda, rankings, timeline/conflictos, comparador, quiz, noticias, exportar/compartir y offline.
- Conecta la auditoria funcional a `maintain:quick`, `release:check`, GitHub Actions, `projectDoctor`, `release:status` y `test:release-gates`.
- Hace que `release:status` bloquee si la salud funcional conserva fallas y exponga el resumen de `feature-health`.
- Refuerza gates para detectar modulos, workers, contratos HTML, tokens runtime, scripts de prueba y datasets faltantes en funciones principales.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-05-release-2`.

## v1.6.29 - 2026-07-05

- Convierte `reports/release-status.json` en artefacto efimero local/CI y lo saca del versionado para evitar snapshots Git obsoletos.
- Agrega `audit:release-artifacts` con reporte `reports/release-artifacts.json` para validar `.gitignore`, scripts de release, workflow de GitHub Actions, upload de reportes y tracking accidental de artefactos efimeros.
- Conecta la auditoria de artefactos a `maintain:quick`, `release:check`, GitHub Actions y `test:release-gates`.
- Amplia el doctor para levantar fallas de configuracion de artefactos de release.
- Mantiene `release:status` como reporte vivo generado por CI/local, con politica `artifactPolicy.kind = ephemeral`.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-05-release-1`.

## v1.6.28 - 2026-07-04

- Agrega `release:status` con reporte versionado de Git, tag esperado, alineacion de `APP_VERSION`/`CACHE_VERSION`, presupuestos, auditoria de datos y doctor de producto.
- Agrega `fix:source-text` y `test:text-normalization` para reparar mojibake seguro en el generador principal sin introducir caracteres de reemplazo.
- Amplia la auditoria programable y el doctor para detectar `sourceTextMojibake`, huecos de automatizacion, desalineacion de cache/version y ausencia de estado de release en GitHub Actions.
- Hace mas robusto el matching de metadatos especiales de conflictos usando claves normalizadas sin acentos; recupera la fecha y jerarquia de `Operaciones Temeraria y Persecucion`.
- Limpia mojibake en `scripts/buildDataset.js` para que la fuente de datos sea legible y no dependa solo de correcciones posteriores.
- Corrige ciudades destacadas para conservar Bruselas y Pekin como entradas buscables sin duplicar capitales donde no corresponde.
- Conecta `release:status` y `fix:source-text` al mantenimiento rapido, `release:check`, GitHub Actions y pruebas de gates.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-04-release-1`.

## v1.6.27 - 2026-07-03

- Agrega `audit:doctor` con reporte consolidado de salud, acciones recomendadas, contratos UI, modulos diferidos y presupuestos.
- Agrega `maintain:quick`, que ejecuta curaduria de conflictos, correccion visible, indices, auditorias, snapshot y pre-push en el orden correcto.
- Mejora la auditoria programable de datos separando duplicados esperables de duplicados accionables, conflictos tacticos sin fecha y textos realmente sospechosos.
- Corrige nombres visibles de ciudades/capitales en Argel, Bruselas, Baku y Pekin.
- Traduce remanentes militares en ingles como Blitz regionales, Arandora Star, Cherry Valley, Florida y Kip's Bay.
- Completa fechas y jerarquia para Rebelion de Baja California, Operaciones Temeraria y Persecucion, Arandora Star y la emboscada del vapor J. R. Williams.
- Deja `validate:data` sin incidencias ni advertencias tras la pasada automatizada.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-03-release-1`.

## v1.6.26 - 2026-07-02

- Automatiza GitHub Actions como puerta de release con auditorias, presupuestos de arranque y smoke tests.
- Agrega pre-push local liviano y limpieza de almacenamiento con `clean:storage`.
- Agrega auditoria de datos programable y snapshot de performance por release.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-02-release-2`.

## v1.6.25 - 2026-07-02

- Audita funciones visibles, contratos `data-*`, helpers sin uso y sintaxis de modulos JS.
- Elimina el instalador duplicado de teclado en `app-ui-polish.js` y deja la contencion de foco en el runtime principal.
- Mejora el modal de conflictos mostrando nivel jerarquico guerra/campana/batalla y bando del pais cuando puede inferirse.
- Normaliza nombres visibles de conflictos que seguian mezclando ingles y espanol, incluyendo Gaza, Kurdistan iraqui, Taiwan, Aden, Sangin y choques israelo-britanicos.
- Amplia la correccion final de datos visibles para tildes en operacion, rebelion, expedicion, liberacion, ocupacion e insurreccion.
- Corrige la region servida del choque israelo-britanico de 1949 para que no herede Europa como region generica.
- Excluye una invasion china de Taiwan sin fecha consolidada de los conflictos servidos, evitando advertencias de validacion por datos especulativos.
- Elimina helpers muertos de runtime critico relacionados con dispositivo, etiquetas y click de capa.
- Limpia el fallback de version de `app-ui-polish.js` para no conservar stamps antiguos.
- Refuerza pruebas de arquitectura, arranque y calidad de datos para bloquear regresiones de accesibilidad, modal de conflictos, traducciones y regiones sospechosas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-02-release-1`.

## v1.6.24 - 2026-07-01

- Corrige el versionado de modulos diferidos para que noticias, comparador, quiz, timeline, busqueda, rankings y paneles usen siempre `APP_VERSION`.
- Evita que funciones cargadas bajo demanda puedan traer codigo cacheado de releases anteriores.
- Elimina el atributo muerto `data-timeline-query` y la funcion sin uso asociada al render del timeline.
- Refuerza pruebas de release para bloquear stamps fijos dentro de `DEFERRED_UI_MODULES`.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-01-release-6`.

## v1.6.23 - 2026-07-01

- Corrige la apertura de fichas desde rankings, busqueda y mapa cuando las capas del GeoJSON todavia no terminaron de indexarse.
- Hace que la seleccion del mapa resuelva paises por codigo, alias o nombre normalizado, evitando que tops y grupos queden sin marcar por diferencias de GeoJSON.
- Refuerza click y hover de Cesium leyendo entidades desde `picked.id` y `picked.primitive.id` para cubrir rutas distintas entre 2D y 3D.
- Agrega reintento seguro para selecciones grupales de continente/religion cuando el mapa sigue cargando.
- Amplia pruebas de arranque para bloquear regresiones de seleccion diferida, aliases de capas y picks de Cesium.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-01-release-5`.

## v1.6.22 - 2026-07-01

- Agrega feedback accesible de guardado automatico a las notas locales de ficha pais.
- Mantiene el estilo del estado de notas en `style-polish.css` para no aumentar el CSS critico.
- Refuerza pruebas de higiene visual para bloquear notas locales sin confirmacion de guardado.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-01-release-4`.

## v1.6.21 - 2026-07-01

- Convierte las listas de paises en vistas agrupadas de continente, religion, sistema, bloque, organizacion y rivalidad en botones que abren la ficha del pais.
- Corrige el calculo visible de poblacion/porcentaje para denominaciones religiosas, separandolo de la familia religiosa general.
- Mueve el estilo de esas listas grupales a `style-polish.css` para no inflar el CSS critico de arranque.
- Elimina `fetchCountryHeadline`, funcion de noticias sin uso tras la carga de titulares por lista.
- Refuerza pruebas de arranque e higiene visual para bloquear listas grupales no accionables.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-01-release-3`.

## v1.6.20 - 2026-07-01

- Convierte las denominaciones del top de religiones en botones accionables con estado activo, foco y objetivo tactil propio.
- Agrega busqueda por denominacion religiosa como categoria separada para no ampliar consultas como protestantismo o catolicismo a toda la familia religiosa.
- Unifica el estado activo de rankings en un helper comun, manteniendo feedback visual consistente entre paises, grupos y subrankings.
- Refuerza pruebas de higiene visual y arranque para bloquear regresiones en rankings religiosos y busqueda por denominacion.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-01-release-2`.

## v1.6.19 - 2026-07-01

- Corrige una duplicacion de `setupCompareControls` que podia hacer que la version vieja del comparador pisara los controles avanzados.
- Recupera de forma estable busqueda interna del comparador, presets y benchmarks mundo/continente desde el setup activo.
- Elimina implementaciones viejas duplicadas de exportacion PNG, exportacion PDF y compartir texto, manteniendo solo la version con carga diferida de librerias.
- Reduce `script.js` y agrega regresiones para bloquear duplicados de comparador/exportacion en futuras releases.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-07-01-release-1`.

## v1.6.18 - 2026-06-30

- Diferir la guia rapida a `app-help-ui.js`, evitando cargar contenido de ayuda largo dentro del HTML inicial.
- Simplifica la portada publica quitando texto interno y ayuda duplicada, dejando acciones principales, estado de runtime, cobertura y modos.
- Corrige botones de cierre visibles en modales de conflicto y timeline para evitar caracteres mojibake.
- Refuerza pruebas para bloquear mojibake visible, guia no diferida y regresiones del smoke server con el nuevo modulo.
- Reduce el HTML critico de arranque y baja el CSS critico eliminando reglas de portada ya no usadas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-30-release-4`.

## v1.6.17 - 2026-06-30

- Agrega una entrada publica guiada en la portada con cuatro caminos claros: buscar o tocar pais, ver riesgos, comparar paises y explorar conflictos.
- Convierte esas acciones de onboarding en flujos reales: foco al buscador, apertura de comparador, activacion de radar de riesgo y capa de conflictos.
- Agrega feedback visible durante el arranque con fases de carga liviana, mapa, indice de paises y UI diferida para mejorar la performance percibida.
- Refuerza confianza de datos en la portada y en el chip de estado, mostrando calidad, fuentes por seccion, estimaciones marcadas y curaduria pendiente.
- Pasa el pulido visual de las tarjetas de onboarding a `style-polish.css` para no inflar el CSS critico del primer mapa.
- Corrige el cierre visible de la guia rapida para evitar caracteres rotos por encoding.
- Amplia `visual-hygiene.test.js` para bloquear regresiones del onboarding, feedback de arranque y flujos principales.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-30-release-3`.

## v1.6.16 - 2026-06-30

- Cierra como historicas batallas, operaciones y campanas anteriores a 2020 que quedaban activas por falta de `endYear`.
- Corrige `Cruzada Livonia` y `Guerra de la Independencia de Chile` con rangos historicos coherentes.
- Corrige regiones heredadas por pais participante en conflictos como Sa'dah, noroeste de Pakistan, Irano-israeli, Kachin, Laos, Siria, Yemen, Vietnam y Afganistan.
- Agrega contadores de auditoria para rangos de fecha invalidos y acciones historicas abiertas.
- Amplia pruebas de datos para bloquear regiones sospechosas, rangos imposibles y acciones historicas activas sin cierre.
- Regenera dataset, shards de conflictos, indices publicos y reportes.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-30-release-2`.

## v1.6.15 - 2026-06-30

- Corrige consistencia semantica de conflictos: conflictos cerrados ya no salen como activos y `ongoing:false` no convive con `active:true` o `status: activo`.
- Limpia causas/resultados de conflictos que mostraban `"null"` como texto visible y fuerza fallback narrativo estructural.
- Cura `Guerra contra el Estado Islamico` con region normalizada `Oriente Medio y Norte de Africa`, evitando heredar `Oceania` desde la ficha de Australia.
- Mantiene `Invasion rusa a Ucrania` como conflicto activo sin cierre historico artificial.
- Agrega contadores de consistencia semantica a `reports/project-audit.json`.
- Amplia pruebas de datos para bloquear cerrados activos, regiones sospechosas y textos `"null"` en detalles de conflictos.
- Actualiza `BACKLOG.md` con estado auditado, lista completa priorizada y pendientes medidos.
- Regenera dataset, shards de conflictos, indices publicos y reportes.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-30-release-1`.

## v1.6.14 - 2026-06-29

- Rediseña `Capas tematicas` como panel guiado con resumen de capa activa, texto orientativo, buscador y botones rapidos agrupados por base, sociedad, economia y riesgo.
- Hace que todos los botones rapidos usen la misma logica de `setTheme` que el selector principal, sincronizando estado activo y etiqueta visible.
- Evita la superposicion con comparador, quiz y noticias cerrando/ocultando esos hubs cuando el panel de capas queda abierto.
- Completa etiquetas bilingues faltantes para capas de riesgo, calidad, diversidad linguistica y alcance diplomatico.
- Ajusta indicadores CSS del desplegable y agrega regresion para que cada opcion del selector tenga boton rapido equivalente.
- Fija line endings LF para assets web/JSON/Markdown y evita que CRLF infle los presupuestos de arranque.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-29-release-3`.

## v1.6.13 - 2026-06-29

- Agrega `BACKLOG.md` como lista completa y priorizada de datos, rendimiento, UI/UX, busqueda, rankings, timeline, testing y release.
- Cura Serbia con capital `Belgrado`, ciudades destacadas limpias, rivalidad actual con Kosovo y disputa territorial asociada.
- Elimina la ultima brecha prioritaria de curaduria (`politics.rivals`) reportada por la auditoria interna.
- Amplia pruebas de calidad para bloquear regresiones en capitales, ciudades y relaciones visibles de Serbia.
- Regenera datos publicos, indices, shards de conflictos y reportes de auditoria.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-29-release-2`.

## v1.6.12 - 2026-06-29

- Normaliza datos visibles de politica: corrige organizaciones con `Desarrollo` mal escrito como verbo y bloquea la regresion en raw/datos servidos.
- Mejora ciudades y capitales visibles: Ereván, San José, Puerto Príncipe, Vientián, Riad, Los Ángeles, Mazar-e Sharif y Savannakhet.
- Extiende las correcciones visibles a conflictos raw, detalles generados y shards por conflicto para limpiar nombres/textos de batallas y guerras.
- Mantiene `continent` como dato interno canonico para filtros, rankings y busqueda, evitando mezclas entre claves internas e idioma visible.
- Amplia pruebas de calidad para organizaciones, ciudades, continentes canonicos y textos narrativos de conflictos.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-29-release-1`.

## v1.6.11 - 2026-06-27

- Corrige la prioridad de `HISTORY_OVERRIDES` para que los años curados ganen sobre años raw validos pero no docentes.
- Repara fechas historicas visibles en timeline/fichas para Suecia, Rusia, Reino Unido, Alemania, Vietnam, Timor Oriental, Sahara Occidental y otros casos curados.
- Clasifica mejor independencias coloniales y salidas de la URSS en el dataset servido, evitando que aparezcan como `Legal y pacifica`.
- Agrega categorias historicas para territorios disputados/dependientes/no incorporados y tratado internacional en datos e indice.
- Amplia pruebas de calidad de datos para bloquear regresiones de años historicos, independencias coloniales y disoluciones sovieticas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-27-release-2`.

## v1.6.10 - 2026-06-27

- Pule la jerarquia visual diferida de paneles, hubs y modales con superficies elevadas, bordes mas claros y estados abiertos mas distinguibles.
- Mejora estados hover, foco y seleccion en rankings, timeline, conflictos, noticias, comparador y secciones de ficha pais.
- Refuerza la barra mobile y el menu rapido con estados activos visibles, objetivos tactiles estables y mejor separacion del mapa.
- Agrega skeleton animado respetando `prefers-reduced-motion` y normaliza indicadores desplegables a signos ASCII.
- Amplia `visual-hygiene.test.js` para bloquear regresiones en pulido diferido, mobile y skeletons.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-27-release-1`.

## v1.6.9 - 2026-06-26

- Normaliza redundancias visibles de datos en idiomas, ciudades, rivales, regiones, organizaciones y conflictos con acentos faltantes.
- Corrige el reparador de mojibake para no romper nombres portugueses validos como `Sao Paulo` con `a` nasal.
- Amplia la limpieza narrativa de conflictos para textos generados: `Confrontacion`, `historico`, `politico`, `presion`, `tactico`, `accion`, `operacion`, regiones y gentilicios.
- Agrega fechas y jerarquia segura a `Accion militar de Calderilla`, `Accion frente al faro de Galveston` y `Ocupacion alemana de Luxemburgo en la Segunda Guerra Mundial`.
- Hace mas robustas las escrituras de dataset y correcciones visibles ante bloqueos temporales de OneDrive con escritura atomica y reintentos.
- Evita que rankings/radar dupliquen bloques diplomaticos cuando una misma membresia aparece en listas agregadas y especificas.
- Agrega pruebas de regresion para mojibake, textos narrativos sin tildes, duplicados de bloques y ramas religiosas redundantes.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-26-release-2`.

## v1.6.8 - 2026-06-26

- Unifica las ramas protestantes visibles en una sola etiqueta canonica: `Protestantes y evangelicos`, evitando duplicados entre `Protestantes`, `Evangelicos` y variantes de `Cristianos protestantes`.
- Simplifica resumenes religiosos servidos cuando la rama ya aparece en la composicion, para que fichas y paises no muestren textos redundantes como `Cristianismo (protestantismo): Protestantes...`.
- Renombra el residual `Otros cristianos` a `Otras denominaciones cristianas` para que los tops y fichas se lean con menos ambiguedad.
- Hace que el top de religiones agregue por etiqueta visible canonica, incluso si entran variantes futuras.
- Agrega pruebas para bloquear ramas protestantes duplicadas, residuales cristianos antiguos y resumenes que repitan ramas ya detalladas.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-26-release-1`.

## v1.6.7 - 2026-06-25

- Normaliza datos religiosos en raw, fichas por pais e indices: tildes, traducciones y variantes como `Cat\u00f3licos`, `Hind\u00faes`, `Jud\u00edos`, `Sinto\u00edstas` y `Ateos / agn\u00f3sticos / sin afiliaci\u00f3n`.
- Colapsa rellenos religiosos genericos al 1% cuando inflaban composiciones por encima de 100%, preservando el resto disponible como `Otras religiones`.
- Unifica etiquetas visibles de religion en filtros, busqueda natural, rankings y tema de mapa (`Islam`, `Juda\u00edsmo`, `Sinto\u00edsmo`, `Religiones animistas y populares`).
- Agrega pruebas para bloquear textos religiosos sin normalizar, duplicados por ficha y composiciones servidas fuera de rango.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-25-release-3`.

## v1.6.6 - 2026-06-25

- Corrige los datos visibles de tops: sistemas politicos dejan de mezclar tipos historicos como independencia, union o disolucion.
- Normaliza organizaciones y bloques visibles con traducciones y siglas consistentes en espanol (`ONU`, `OEA`, `OPEP`, `FMI`, `OMA`, `BIRF`, `UIT`, `OMM`, `OPAQ`, `OCI`).
- Evita displays redundantes como `UNESCO (UNESCO)` y hace que ranking, filtros y busqueda usen la misma etiqueta canonizada.
- Integra `applyVisibleDataCorrections.js` dentro de `npm run build:data` y agrega pruebas para bloquear regresiones en tops.
- Actualiza `APP_VERSION` y `CACHE_VERSION` a `2026-06-25-release-2` para invalidar datos cacheados de la release anterior.

## v1.6.5 - 2026-06-25

- Repara el flujo comun de seleccion: tocar paises, rankings, sugerencias y botones internos vuelve a abrir la ficha y enfocar el mapa desde un helper unico.
- Hace tolerante la apertura por codigo/nombre cuando el pais viene del indice liviano o de una ficha cargada bajo demanda.
- Evita que busquedas por continente, religion, sistema, organizacion o filtros queden vacias si la geometria del mapa todavia no termino de cargar.
- Protege las selecciones ante estados donde Cesium o `requestRender` no estan listos, evitando cortes silenciosos antes de abrir la ficha.
- Agrega una prueba de regresion para bloquear que rankings/busqueda vuelvan a depender de capas cartograficas u objetos exactos.

## v1.6.4 - 2026-06-23

- Endurece la limpieza visible con una libreria compartida para reemplazos, identificadores tecnicos `Q...` y nombres urbanos crudos.
- Integra esa limpieza al generador del dataset para que rebuilds futuros no reintroduzcan organizaciones tecnicas ni ciudades en mayusculas.
- Protege `npm run build:data` para que regenere dataset, curaduria de conflictos e indices en una sola pasada consistente.
- Hace resiliente el autofix de conflictos ante bloqueos temporales de OneDrive al leer o escribir JSON grandes.
- Normaliza ciudades visibles como `PRAHA`, `KOBENHAVN`, `ATHINAI`, `CUIDAD DE GUATEMALA`, `ULAANBAATAR`, `BUCURESTI` y variantes similares.
- Mejora el estado offline diferido con indicador visual, `aria-live` y `body[data-network-state]` para mobile y escritorio.
- Agrega pruebas de calidad de datos y visual hygiene para bloquear regresiones de ciudades crudas, organizaciones tecnicas y estado offline.

## v1.6.3 - 2026-06-23

- Corrige el stamp diferido de `style-polish.css` dentro de `app-ui-polish.js` para evitar hojas visuales cacheadas de una release anterior.
- Normaliza datos visibles de Austria: ciudad `WIEN`, escaramuzas en ingles y etiquetas de organizaciones mezcladas.
- Elimina identificadores Wikidata `Q...` de organizaciones servidas, usando abreviaturas cuando existen y quitando entradas sin etiqueta util.
- Agrega pruebas para sincronizar `APP_VERSION`, `CACHE_VERSION`, estilos diferidos y changelog en cada release.

## v1.6.2 - 2026-06-23

- Version documentada con bump de `package.json`, `APP_VERSION` y `CACHE_VERSION` para evitar caches viejos.
- El quiz diferido queda como motor principal y suma preguntas de idiomas y bloques sin volver al fallback pesado.
- Datos visibles normalizados: se corrigen nombres de conflictos que quedaban mezclados en ingles en fichas e indices publicos.
- Reportes de auditoria y medicion de arranque regenerados para esta version.

- Las fichas pais compactan sus conflictos y cargan causas, participantes y cronologias por shard al abrir cada modal.
- La lista militar renderiza conflictos por tandas y conecta filtros de region, desenlace y bando que antes no respondian.
- El arbol militar deja de construirse al abrir la ficha y se activa al entrar en su seccion; reabrir una ficha cacheada ya no queda trabado en el skeleton.
- El build publico excluye monolitos tecnicos de conflictos y reduce las fichas por pais de 8,4 MB a cerca de 2 MB en total.
- La auditoria distingue curaduria real de texto de relleno y vuelve visible la deuda historiografica pendiente.
- Se eliminan identificadores Wikidata sin etiqueta y se corrige La Habana como capital visible de Cuba.
- Comparador robustecido ante cargas diferidas: ya no falla si se usa antes de que llegue su modulo visual y confirma la seleccion en la ficha.
- Noticias limitan la lista inicial por dispositivo, ofrecen fallback seguro cuando no hay titulares en vivo y dejan de renderizar 183 paises de golpe.
- Filtros geopoliticos unifican variantes equivalentes por tildes y mayusculas para evitar opciones duplicadas.
- Capitales y ciudades muestran poblaciones enteras, y la navegacion rapida de la ficha conserva estado visual y accesible.
- El mapa actualiza su perfil 2D/3D inmediatamente y degrada a 2D tras FPS critico sostenido para recuperar interaccion.
- Jerarquia militar corregida: relaciones tematicas ya no se confunden con guerras padre y se respetan los padres curados del dataset.
- Verificacion real mobile en 390x844: sin desborde horizontal, controles tactiles de 44 px, noticias acotadas y rankings seleccionables.
- Rankings con seleccion visual persistente, estado accesible y apertura completa con un solo toque en mobile.
- Riesgo y fichas ahora cuentan solo rivalidades actuales; aliados y rivales contradictorios se depuran al generar datos.
- Nombres geopoliticos equivalentes se normalizan para evitar duplicados como China y Republica Popular China.
- Puntajes de calidad recalibrados para que una ficha con secciones base o estimadas no muestre un 100/100 enganoso.
- La ficha pais unifica el conteo visible de conflictos y evita la superposicion entre escudo y boton de cierre.
- `release:check` conserva dependencias y lockfile; la limpieza profunda queda disponible de forma explicita con `npm run clean:deep`.
- Los generadores reintentan lecturas y escrituras bloqueadas temporalmente por OneDrive durante el release.
- La curaduria profunda de 405 KB ahora se carga al abrir una ficha y deja de ejecutarse durante el arranque diferido.
- Se elimino la fuente web bloqueante y se adopto la tipografia nativa del sistema para mejorar primer render y modo offline.
- Nuevo pulido visual diferido con componentes mas compactos, estados de foco, objetivos tactiles de 44 px y movimiento reducido.
- Se amplio la diversidad linguistica de los paises mas poblados y se corrigieron ciudades prioritarias de 21 fichas.
- La auditoria linguistica ahora prioriza ausencias reales y paises de alta poblacion, evitando falsos positivos poco utiles.
- Origenes historicos y organizaciones internacionales corregidos y normalizados en espanol.
- Inferencia de conflictos endurecida para evitar guerras y regiones falsas por simple coincidencia de fechas.
- Regiones corregidas para Kivu, Magreb, Malvinas, disputas australes y Guerra del Uruguay.
- Nueva puerta de calidad linguistica en `npm test` y reporte explicito dentro de la auditoria de datos.
- Barra mobile mas compacta con accesos claros a rankings, capas y ficha.
- Estado accesible y deshabilitado para la ficha hasta seleccionar un pais.
- Paneles, capas y hubs mobile ahora se abren de forma exclusiva para evitar superposiciones.
- Comparador, quiz y noticias pasan a un menu rapido bajo demanda para liberar espacio sobre el mapa mobile.

## v1.6.1

Release de hardening para testing, build y publicacion.

- `npm test` queda como puerta de release con build prod, release gates, smoke visual local y validaciones de datos.
- Build de produccion real en `dist/public` con manifest de assets, hashes SHA-256 y exclusion de `reports/`, `scripts/` y docs internas.
- Tests nuevos para long tasks simuladas, service worker cache, APP_SHELL, tamanos criticos, lazy loading de datasets pesados, GeoJSON detallado y exportaciones diferidas.
- Smoke visual basico con servidor local para proteger layout mobile, foco accesible, estados loading/offline y shell de hubs/modales.
- `release:check` ahora automatiza test completo, build, gates, auditorias, medicion de startup, smoke server y limpieza local.
- Checklist de release/push documentado con tag semantico y `git push origin main --follow-tags`.

## v1.6.0

Actualizacion de producto orientada a uso real y crecimiento futuro.

- Radar de riesgo ampliado con capas por dimension militar, economica, diplomatica, interna y territorial.
- Radar con UI bajo demanda, lentes de escenario, factor principal por pais y mejor lectura analitica.
- Vista interna "Auditoria de conflictos" conectada al reporte generado para ver top problemas sin abrir JSON.
- Panel de capas con scroll propio, cabecera fija y sin chip de arranque invadiendo la vista principal.
- Auditoria de conflictos con progreso de limpieza y estados vacios mas claros.
- Chips de estado convertidos en acciones accesibles: render abre Rendimiento y dataset abre Salud dataset.
- Test de higiene visual agregado al flujo completo para evitar regresiones de mojibake y UI vieja.
- Auditoria general del proyecto con reporte JSON, vista interna y ejecucion dentro del checklist de release.
- Nueva tanda de curaduria para Gran Guerra del Norte, Guerra de los Siete Anos y Guerra de Independencia estadounidense.
- Curaduria ampliada de la Guerra de Independencia de Estados Unidos y su dimension naval global.
- Curaduria segura adicional para Guerra de 1812, guerras berberiscas, Revolucion haitiana, Guerra finlandesa, Rio de la Plata y guerra mexicano-estadounidense.
- Mas batallas parentadas cronologicamente con su guerra correspondiente entre 1790 y 1847.
- Nueva tanda de curaduria para Mexico-Estados Unidos, Crimea/Pacifico, China en el siglo XIX y Guerra de Secesion estadounidense.
- Panel de auditoria de conflictos con tira visual de prioridad para guiar limpieza: parentar batallas, limpiar bandos y subir detalle.
- Curaduria ampliada para Guerra Civil estadounidense, Guerra de la Triple Alianza, intervencion francesa en Mexico y guerras indigenas de Estados Unidos.
- Panel "Auditoria proyecto" con medidores visuales de presupuesto de arranque y avance de limpieza de conflictos.
- Curaduria adicional para Guerra del Pacifico, guerra franco-china, Rebelion del Noroeste, guerra hispano-estadounidense, Filipinas, Boxers, Nicaragua y primeras batallas de 1914.
- Normalizacion segura de variantes como Guantanamo/Guasimas para reducir nombres en ingles o con acentos rotos.
- Auditoria del proyecto ampliada para incluir el modulo visual de auditoria y mostrar una tarjeta de higiene visual dentro de la app.
- Curaduria ampliada de Primera Guerra Mundial con Ypres, Jutlandia, Vimy, Messines, Cambrai, Amiens, Belleau Wood, Blanc Mont Ridge y Durazzo.
- Panel de auditoria de conflictos con foco editorial por periodo historico para orientar la siguiente tanda de limpieza.
- Auditoria del proyecto enriquecida con deuda de conflictos por periodo historico dentro del reporte y de la UI.
- Curaduria extendida de 1914-1918 con Meuse, Revigny, Upper Meurthe, Saint-Mihiel, Soissons, St. Quentin Canal, Vittorio Veneto, Somme, Marne y Aisne.
- Autofix de conflictos mas robusto: cuando un renombre seguro ya existe, fusiona detalles y elimina el nombre viejo para no recrear duplicados.
- Radar de riesgo con bloque metodologico: mejor uso, limites del modelo y proxima mejora analitica.
- Curaduria de entreguerras y Segunda Guerra Mundial inicial: Juarez, Shenkursk, La Flor, Alihuata, Atlantico, Belgica, Dunkerque, Raate, Sedan, Sidi Barrani, Creta, Hong Kong y Keren.
- Panel de rendimiento con recomendacion automatica segun el cuello de botella medido en arranque.
- Curaduria ampliada de Segunda Guerra Mundial inicial: Giarabub, Kvam, Rotterdam, Ypres-Comines, Agordat, Damasco, Gondar, Guam, Gurun, Kampar, Ko Chang, Wake, linea Metaxas, Termopilas, cabo Matapan y Amba Alagi.
- Panel de rendimiento con banner visual de estado: arranque sano, en observacion o pesado.
- Test de higiene visual ampliado para proteger el panel de rendimiento y sus recomendaciones.
- Curaduria de 1942: Alam el Halfa, Bir Hakeim, Gazala, El Alamein, Midway, Java, Singapur, Buna-Gona, Bahia de Milne y Guadalcanal.
- Curaduria ampliada de 1942-1943: Balikpapan, Bukit Timah, El Agheila, Kranji, cresta de Edson, Mount Austen, Muar, Port Moresby, Slim River, Timor, Tulagi, Badung, Sonda y Tjiater.
- Curaduria adicional guiada por auditoria: Malolo, Muddy Flat, Barrier Forts, Whitestone Hill, Killdeer Mountain, Infernal Caverns, Khannour, Santa Cruz, Bud Dajo, Bud Bagsak, Fort Dipitie y nuevas batallas de 1943.
- Nueva pasada de 1943: Kos, Leros, Isla Rennell, Munda Point, Piva Forks, Sattelberg, Scarlet Beach, Horaniu, Koromokina y campana del norte de Birmania/Yunnan.
- Auditoria de conflictos con nota editorial automatica sobre la deuda dominante para orientar la siguiente tanda.
- Test de autofix ampliado para cubrir curaduria moderna y renombres seguros de Segunda Guerra Mundial.
- Panel "Auditoria proyecto" con tarjetas de advertencias para ver deuda tecnica y riesgos sin abrir reportes JSON.
- Pulido visual moderno en modales, secciones, tarjetas de riesgo y auditorias internas.
- Nueva tanda de curaduria segura para batallas europeas modernas, con parentado guerra > batalla y detalle estable.
- Servidor local de smoke test con prueba automatica para revisar el shell sin depender del browser plugin.
- Auditoria real de conflictos sobre el dataset completo con reporte de ingles, duplicados, bandos genericos, batallas sin padre y detalle flojo.
- Sugerencias automaticas de normalizacion para conflictos en `reports/conflict-autofix-suggestions.json`.
- Autofix seguro de conflictos con renombres explicitos, deduplicacion cronologica, padres de batallas y reporte de cambios aplicados.
- Medicion local de peso de arranque y checklist de release automatica antes de subir cambios.
- Ficha pais con bloque "Que falta curar" para orientar la curaduria pendiente.
- Noticias, comparador y quiz dejan de bloquear el HTML inicial y pasan a carga diferida por panel.
- Optimizacion progresiva del arranque: indice inicial compacto, fichas por pais bajo demanda y dataset completo diferido.
- Service worker mas liviano y tolerante a fallas parciales de precache.
- Cache runtime con limite para evitar crecimiento indefinido durante sesiones largas.
- Portada con estado runtime de arranque, dataset, offline, perfil de render y cobertura actual del dataset.
- Pulido de copy visible, acentos y textos de onboarding para reducir errores tipograficos en la interfaz.
- Panel de salud del dataset mas accionable, con mapa de cobertura por timeline, conflictos, idiomas, capitales, relaciones, simbolos y procedencia.
- Perfil de render con texto estable y sin mojibake, mas cacheo de metricas de portada para evitar recomputos innecesarios.
- Exportaciones diferidas: html2canvas y jsPDF ya no bloquean el shell inicial y se cargan solo al exportar.
- Estados vacios, mobile y modales con mejor lectura, tactilidad y feedback visual.
- Accion visible para limpiar cache offline cuando una version vieja queda pegada.
- Cache offline versionado al 2026-06-01, con tamano aproximado visible, limpieza mas clara, runtime bajo demanda y veto a datasets pesados en CacheStorage.
- Datasets grandes divididos: indices livianos de conflictos, timeline y busqueda, shards de detalle por conflicto, manifiesto de produccion/interno/docente y pesos por pais.
- `countries_index.json` compactado por poda de campos vacios para sostener el arranque critico por debajo de 1 MB.
- Auditoria de curaduria ampliada con alertas de fichas grandes, capitales multiples, ciudades destacadas, idiomas, religiones, alianzas, rivalidades y disputas territoriales.
- Tanda segura de curaduria de conflictos: auditoria de conflictos en 0 alertas, jerarquia guerra/campana/batalla, escala, tipo, region normalizada, estado activo/historico y detalles estructurales.
- Titulares reales dentro del hub de noticias con varias cabeceras en vivo por pais cuando la fuente responde.
- Mas categorias de quiz: idiomas, bloques y conflictos.
- Comparador mas profundo con calidad del dataset, alcance diplomatico, idiomas, exposicion conflictiva y mas lectura estrategica.
- Nuevas capas tematicas: calidad del dataset, diversidad linguistica y alcance diplomatico.
- Modos de producto mas marcados para analisis, enciclopedia y presentacion.
- Exportaciones tipo informe con cabecera editorial y contexto de vista.
- Changelog visible mas rico dentro de la app.
- Documentacion ampliada con plan de futura API/backend simple.

## v1.5.0

Actualizacion amplia de producto, arquitectura y curaduria.

- Modularizacion parcial del frontend con separacion de runtime, texto, theme, comparador, quiz, ficha y timeline/conflictos.
- Refuerzo del matching entre GeoJSON y dataset para territorios, estados parcialmente reconocidos y nombres alternativos del mapa.
- Curaduria mas profunda de conflictos, timeline, relaciones internacionales y metadata del dataset.
- Mejora fuerte de modos de producto: portada, analisis geopolitico, enciclopedia y presentacion.
- Mejora de la ficha modal con mejor jerarquia, navegacion interna, mini metricas, simbolos y lectura de procedencia.
- Mejora del panel de salud del dataset, documentacion visible desde la app y estado offline.
- Mejora de exportacion, favoritos, vistas guardadas, contraste, foco visible y tactilidad mobile.

## v1.4.0

Actualizacion amplia de datos, mapa e interfaz.

- Curaduria fuerte del dataset y validacion automatica.
- Mejora de ficha modal, comparador y hub de noticias.
- Pulido del mapa 2D/3D, capas tematicas y buscador.
- Reorganizacion visual de paneles y hubs.
- Mejora de trazabilidad, calidad y estructura del proyecto.

## Convencion recomendada para futuras subidas

- `v1.5.1` para fixes o pulido chico.
- `v1.6.0` para nuevas funciones importantes.
- `v2.0.0` si una actualizacion rompe estructura o experiencia anterior.
# 2026-06-18 - Rendimiento mobile, datos y pulido visual

- El monitor de FPS ahora observa renders reales de Cesium y se detiene tras los primeros 60 segundos.
- La mejora de imagen en mobile espera un periodo de calma para no interrumpir el arrastre inicial del globo.
- La auditoria de ciudades usa capitales y un umbral proporcional a la poblacion, reduciendo falsos pendientes.
- Grecia incorpora disputas del Egeo y Mediterraneo oriental, relaciones categorizadas y bloques sin duplicar OTAN/NATO.
- La ficha pais presenta un resumen ejecutivo mas natural y un checklist de cobertura territorial mas preciso.
- La primera vista adopta una paleta mas neutral con acentos verdes y mejor contraste de foco y controles.
