# GeoRisk Data Sources

## Contornos históricos

[Historical Basemaps de A. Ourednik](https://github.com/aourednik/historical-basemaps/tree/2bc211ee968eef5706857a171e68c199ae47c80f), consulta 2027-01-02 UTC. GeoJSON separado bajo [GPL-3.0](data/history/maps/LICENSE.txt). Autor, URL original, posición, cambio y SHA-256 en cada Feature. [Matriz de aceptación y exclusiones](HISTORICAL_ATLAS_11B.md).

## Materiales de 8C

- El catálogo local de historia documenta tres paradas de la independencia argentina (1810–1816) y cuatro de la reunificación alemana (1949–1990). Se conservan fuentes y entidades por parada. La Asamblea del Año XIII es un intervalo y la reunificación un proceso. El atlas atlántico incluye conflictos y entradas heredadas. Solo el Tratado de París aparece en este catálogo curado para esa secuencia, insuficiente para reproducir el itinerario estadounidense completo con estas garantías. Se conserva el recorrido original del atlas.
- La regla date crea dos instancias de historia intermedia con fechas precisas de la Declaración de la Independencia y la elección libre de la Volkskammer. Los distractores corresponden a otros hechos documentados. El catálogo queda en 38 instancias, 3 curadas y 35 por 10 familias de reglas. La traducción y el orden no generan instancias.
- El cuaderno usa series WDI de Argentina y Brasil, 2015–2023, con unidad y actualización por indicador. La balanza de mercancías usa OMC vía WDI, USD corrientes, y conserva la licencia y la fecha disponibles. El dossier usa las membresías UE de España y Reino Unido verificadas el 6 de diciembre de 2026 y una reflexión sobre la cobertura del radar. Los perfiles territoriales corresponden al índice de 2.0.1. Los enlaces se obtienen de estos recursos. Las fechas de consulta y licencias ausentes quedan sin especificar. Los textos que edita el usuario requieren revisión antes de distribuirse.

## Extensión docente de 8B

El catálogo completo pasa de 33 a 36 actividades. La pareja de capitales de continentes distintos requiere Argentina, Brasil, España y Portugal con capital y continente verificados contra el índice de 2.0.1. La fundación de la RDA usa el evento `gdr-foundation`, su fecha exacta, las entidades estatales y sus fuentes. La definición del PIB por habitante acompaña la serie WDI `NY.GDP.PCAP.CD` de 2023. Las cuatro actividades de geopolítica ya cubren los tres niveles. Ninguna fuente estadística o histórica se modifica. La cobertura por nivel básico, intermedio y avanzado es 8/8/1 en geografía, 3/1/3 en historia, 1/4/3 en economía y 1/2/1 en geopolítica.

## Actividades de 8A

- El índice compacto aporta capitales y continentes de ocho países de América y Europa. Los nombres bilingües se contrastan con el registro local. La referencia es el corte de 2.0.1. La ficha permite ampliar la procedencia. El ejercicio del mapa reutiliza la misma selección.
- El catálogo del atlas conserva fuentes y contexto de cada hecho. La selección explícita usa puntos con día, mes y año, fechas distintas y entidades conocidas. Excluye intervalos, procesos y conflictos pendientes de identificación.
- Las series WDI de Argentina y Brasil se comparan en 2023 por código de indicador. Las tablas de 2022 a 2024 usan exportaciones e importaciones argentinas de mercancías de OMC vía WDI en USD corrientes. El ejercicio bilateral de INDEC usa la identidad del informante y la convención CIF/FOB, sin calificar cifras provisionales.
- Las fichas de España y Reino Unido aportan la membresía de la UE en su fecha de verificación. El ejercicio de cobertura del observatorio evalúa la interpretación de datos ausentes. Los enlaces a fuentes externas aparecen después de responder.

## Revisión de procedencia en 7.6C

- La preparación 2.0.1 actualiza la versión del paquete raíz en el lockfile. Las entradas históricas, las fuentes y las huellas de las diferencias conocidas conservan su identidad. [Referencia versionada](reports/data-replay-baseline.json).
- Los años curados de Joybar (Kapisa, 2011), Khaz Oruzgan (2008) y Junon–Fox (1778) se usan también en los avisos sintéticos de cierre. El texto mantiene el carácter pendiente del cierre histórico. [ECPAD](https://webdocs.ecpad.fr/afghanistan/inmemoriam/mplf-69---69) · [Anzac Portal](https://anzacportal.dva.gov.au/stories/biographies/mark-gregor-strang-donaldson) · [Royal Museums Greenwich](https://www.rmg.co.uk/collections/objects/rmgc-object-155981).
- La ficha provisional «Batalla de Vinh» carece de fecha y participantes que permitan enlazarla con el registro independiente de Vĩnh Yên. El ejército estadounidense y el archivo militar francés identifican el episodio de Vĩnh Yên, y queda pendiente la fuente del registro breve. [U.S. Army](https://www.govinfo.gov/content/pkg/GOVPUB-D114-PURL-gpo79699/pdf/GOVPUB-D114-PURL-gpo79699.pdf#page=157) · [Service historique de la Défense](https://www.servicehistorique.sga.defense.gouv.fr/ark/489725).
- La entrada provisional «Operación Batalla por la Restauración de la Dignidad» figura bajo Siria sin fecha ni actores. La operación Dignidad de la ONU corresponde a Libia y Restore Democracy a Gambia. La similitud de los nombres deja pendiente la identificación del registro sirio. [Informe de la ONU sobre Libia](https://digitallibrary.un.org/record/825582/files/A_HRC_31_47-ES.pdf#page=5) · [Estudio sobre la operación en Gambia](https://journals.sagepub.com/doi/10.1177/000203971705200104).
- Se evaluó WDI `MS.MIL.TOTL.P1` para cubrir personal activo. Su última observación disponible es de 2020 y su definición incluye fuerzas paramilitares. Las cifras francesas consultadas usan equivalentes de tiempo completo y alcances institucionales específicos. El radar conserva la definición de personas activas y sus datos publicados. [Metadatos del Banco Mundial](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/MS.MIL.TOTL.P1) · [Informe social del Ministerio francés](https://www.defense.gouv.fr/sites/default/files/sga/Rapport%20social%20unique%202024.pdf#page=77).

## Base principal

- `data/countries_full.json`: dataset consolidado del proyecto.
- `data/world_countries.geo.json`: geometria politica completa.
- `data/world_countries_simplified.geo.json`: geometria simplificada para vistas mas livianas.

## Fuentes locales curadas

- `data/raw/history.json`
- `data/raw/politics.json`
- `data/raw/religion.json`
- `data/raw/inflation.json`

## Conflictos suplementarios

- `data/conflict_details.generated.json`
  Detalle enriquecido desde Wikipedia para conflictos con infobox compatible.

- `data/conflict_dyadic_summary.json`
  Resumen auxiliar generado desde `Dyadic_v25_1.xlsx` del UCDP.
  Se conserva como fuente complementaria segura para:
  - rangos de años,
  - lados enfrentados,
  - region,
  - localizacion agregada por `conflict_id`.

- `GEDEvent_v25_1.xlsx`
  Revisado a nivel estructural, pero no integrado todavia en el pipeline principal.
  Ese archivo trabaja a nivel evento y con mucho mas volumen, asi que necesita una ingesta dedicada para no mezclar eventos tacticos con guerras canonicas ni castigar el rendimiento.

## Integraciones y criterios

### Atlas y cobertura del radar · ciclo 5

- El recorrido de independencia de Estados Unidos vincula tres entradas existentes en `timeline_index.json`: Bunker Hill, la Declaración de Independencia y la acción del *Alliance* y el *Sybil* frente a Florida. El Tratado de París aporta el contexto de cierre. El detalle naval conserva las fuentes curadas en el catálogo. [National Park Service](https://www.nps.gov/bost/learn/historyculture/bhm.htm) · [Declaración](https://www.archives.gov/historical-docs/declaration) · [Tratado de París](https://www.archives.gov/milestone-documents/treaty-of-paris).
- La auditoría de 183 perfiles conserva 31 radares calculables. Faltan 151 valores de personal activo, nueve de PBI per cápita y uno de inflación. Además, 16 valores de inflación están marcados como estimados. La presión militar queda indisponible en 151 perfiles y el componente económico en 17. La auditoría distingue campos sin año de observación registrado. La fecha de actualización de la ficha corresponde al registro completo. [Cobertura interna por país](reports/cycle5-radar-coverage.json).
- El indicador WDI de personal de las fuerzas armadas cubre 1985–2020 e incluye fuerzas paramilitares activas. Se requiere reconciliar definición, vigencia y procedencia a nivel de observación antes de utilizarlo en `military.active`. [Metodología WDI](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/MS.MIL.TOTL.P1).
- CShapes 2.0 distribuye polígonos GeoJSON de 1886–2019, con una serie europea que comienza en 1816, bajo CC BY-NC-SA 4.0. El intervalo queda fuera del primer recorrido y la incorporación futura requiere revisar licencia, tamaños por período y representación de áreas inciertas. [CShapes](https://icr.ethz.ch/data/cshapes/).

### Entidades históricas, recorridos y radar · ciclo 5B

- `data/history/catalog.json` registra fuentes HTTPS y referencias de acontecimientos, rutas y entidades. Las fichas por ID mantienen sus períodos y límites, procedencia por vínculo y referencias de geografía actual. La curaduría enlaza documentos y usa descripciones propias. No distribuye imágenes, transcripciones ni geometrías de las fuentes. Tres registros curados enriquecen, por país, año y título, registros existentes del índice. [Catálogo y fuentes](data/history/catalog.json).
- El Archivo General de la Nación, el artículo 35 de la Constitución argentina y las publicaciones oficiales sobre Mayo, la Asamblea y Tucumán sustentan las fichas rioplatenses. El Virreinato conserva 1814 como referencia regional aproximada para Montevideo. El período de las Provincias Unidas cubre la etapa revolucionaria y de gobierno central hasta 1820, con la denominación todavía vigente en la Constitución. [Constitución, art. 35](https://www.argentina.gob.ar/normativa/nacional/ley-24430-804/texto) · [Archivo General de la Nación](https://www.argentina.gob.ar/sites/default/files/librocolonia_1.pdf#page=32).
- Bundesarchiv y Bundesregierung sustentan la secuencia de la RDA y su incorporación a la República Federal. La Cancillería checa y la ONU documentan la existencia de Checoslovaquia y el ingreso de sus Estados sucesores. Los vínculos jurídicos se registran con el alcance de esas fuentes. El Tratado de París se verifica en el ejemplar y la cronología de U.S. National Archives. [Bundesarchiv](https://www.bundesarchiv.de/themen-entdecken/online-entdecken/geschichtsgalerien/doppelte-staatsgruendung-1949/) · [ONU](https://www.un.org/en/about-us/member-states/czechoslovakia) · [National Archives](https://www.archives.gov/milestone-documents/treaty-of-paris).
- El Banco Mundial muestra CC BY 4.0 y atribuye `MS.MIL.TOTL.P1` a IISS. Su definición incluye fuerzas paramilitares activas que cumplen sus criterios, excluye reservistas y la serie termina en 2020. Las condiciones generales contemplan excepciones para terceros. La diferencia de definición y de fecha deja abierta su evaluación como serie separada. [Indicador WDI](https://data.worldbank.org/indicator/MS.MIL.TOTL.P1) · [Metodología](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/MS.MIL.TOTL.P1) · [Condiciones de reutilización](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets).
- SIPRI publica gasto militar desde 1949 con cobertura variable por país, años fiscales o calendario según la medida y unidades monetarias o proporciones. Incluye gastos de personal dentro de los desembolsos, junto con otros conceptos. La base exige autorización y licencia para uso comercial. Su evaluación corresponde a una serie de gasto separada, con revisión de permisos para la distribución prevista. El bloque mantiene 31 de 183 perfiles con radar completo y conserva los valores originales. [Base SIPRI](https://www.sipri.org/databases/milex) · [Definiciones de gasto](https://www.sipri.org/databases/milex/sources-and-methods).
- El 2 de diciembre de 2026, una consulta de `MS.MIL.TOTL.P1` para 2020 produjo 165 coincidencias no nulas por código exacto entre los 183 perfiles. Hubo 133 coincidencias dentro de los 151 perfiles sin presión militar calculable, incluidas tres observaciones con cero. El cruce mide disponibilidad de otro indicador en 2020. La compatibilidad por país, definición y año sigue pendiente. SIPRI limita su política de uso permitido sin autorización a ciertos usos no comerciales y a menos del 10 % del conjunto. [Consulta WDI de 2020](https://api.worldbank.org/v2/country/all/indicator/MS.MIL.TOTL.P1?date=2020&format=json&per_page=400) · [Condiciones SIPRI](https://www.sipri.org/about/terms-and-conditions).
- CShapes 2.0 y CShapes-Europe anuncian, por HTTP HEAD sin compresión, **26.344.671** y **4.574.391 bytes** en GeoJSON. El manual usa un polígono por entidad y período, distingue límites parcialmente indefinidos y advierte que algunas fechas usan valores por defecto. También documenta casos retrospectivos y exclusiones de cambios de facto. Una capa Cesium requeriría confirmar la licencia CC BY-NC-SA 4.0 para el despliegue previsto, separar períodos e identificadores históricos, usar segmentos descargables bajo demanda, conservar incertidumbre en el etiquetado y validar que la simplificación mantenga topología. Quedan pendientes la prueba de integración, la medición de vértices y la capa pública. [CShapes](https://icr.ethz.ch/data/cshapes/) · [Manual](https://icr.ethz.ch/data/cshapes/CShapes-2.0_Codebook.pdf).

### Comparación bilateral y cobertura del radar · ciclo 5C

- La primera tanda bilateral registra la firma de la Declaración de Iguazú en 1985, el Tratado de Integración, Cooperación y Desarrollo firmado en 1988 y el informe de comercio de bienes de 2024 de Argentina–Brasil. El informe comercial usa datos del INDEC. Las fechas de firma y de observación se muestran con su propio alcance. Las otras parejas pueden comparar indicadores y registros institucionales de sus fichas, con cobertura directa explícita. [Itamaraty](https://concordia.itamaraty.gov.br/acordo/3329?IdEnvolvido=19&page=22&tipoPesquisa=2) · [Ley 23.695](https://www.argentina.gob.ar/normativa/nacional/ley-23695-97/texto) · [CEI, informe de 2024](https://cancilleria.gob.ar/userfiles/ut/analisis_del_comercio_de_bienes_de_la_argentina_en_2024-engl-bilingue_0.pdf#page=19).
- Nueva Zelanda incorpora **9.182 personas** de la fuerza regular permanente al 30 de junio de 2026. Es un recuento observado de las tres armas, con reserva y personal civil informados por separado en la fuente. El perfil conserva fecha, unidad, definición y atribución de Crown Copyright a New Zealand Defence Force bajo CC BY 4.0. El componente conserva la fórmula existente y puede combinar observaciones de años distintos, advertencia visible en el observatorio. [NZDF Annual Report 2026, pp. 3 y 83](https://www.nzdf.mil.nz/assets/Uploads/DocumentLibrary/26-0450-2026-Annual-Report-FA-WEB.pdf#page=83).
- La revisión de los 17 perfiles con componente económico indisponible encontró cero coincidencias no nulas por código exacto en inflación WDI para 2024. El resultado cubre ese indicador, año y criterio de unión. Queda pendiente revisar fuentes nacionales y equivalencias territoriales verificables, y contrastar años y definiciones antes de sustituir valores. [Inflación WDI](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG).

### Integraciones existentes

- Series del ciclo 3: se reutilizan los CSV locales de World Development Indicators `population.csv`, `worldbank_gdp.csv` y `gdp_per_capita.csv`, con fecha de fuente 2026-02-24. Se filtran códigos presentes en GeoRisk y se conserva cada par año/valor válido. Solo se reorganizan los datos por perfil. Los indicadores de PBI usan dólares corrientes, con unidad por persona para PBI per cápita. Estos archivos no aportan una distinción anual fiable de observado frente a estimado. `reports/country-series-coverage.json` mide cobertura y procedencia por sección para mantenimiento interno. [SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL) · [NY.GDP.MKTP.CD](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) · [NY.GDP.PCAP.CD](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD) · [Licencia CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- Inflacion: prioriza serie local consolidada con base del Banco Mundial.
- Historia, politica, religion y conflictos: mezcla de base local mas curaduria manual del proyecto.
- Simbolos: assets locales en `assets/flags` y `assets/coats` con fallback visual cuando falta SVG real.
- El explorador de relaciones usa `politics.organizations`, `politics.rivals`, `politics.relations` y los vínculos territoriales del runtime. La ficha expone el linaje de las secciones Política y Relaciones. Fechas de ingreso o salida solo cuando están en el registro. La evidencia disponible es mayormente por sección y sigue pendiente la comprobación por vínculo de la vigencia, el alcance y las alianzas formales.
- Caso de curaduría para `REL-01`: el override de Argentina en `scripts/buildDataset.js` incluye BRICS en `blocs`. La presidencia brasileña documenta una invitación cursada en 2023 que Argentina declinó. Al curar, trasladar el dato al contexto de invitaciones y distinguirlo de una membresía vigente. Regenerar y probar las vistas derivadas con la misma fuente. [Preguntas frecuentes de la presidencia brasileña de BRICS](https://brics.br/en/about-the-brics/frequently-asked-questions-about-the-brics)

### Esperanza de vida al nacer · ciclo 6A

Se agregó `SP.DYN.LE00.IN` desde el CSV oficial de World Development Indicators actualizado el **2026-11-11**. El indicador se expresa en años y usa los patrones de mortalidad del período. El Banco Mundial atribuye la serie a World Population Prospects de Naciones Unidas, oficinas nacionales de estadística y Eurostat. La ficha del indicador declara **CC BY 4.0**. Se incorporaron observaciones en **175 de los 183 perfiles** con unión por código exacto. Se conservaron los valores, años y huecos originales. El procesamiento se limita a seleccionar los perfiles y fragmentar la serie. El CSV de origen queda en `data/raw/life_expectancy.csv`. [Indicador y descarga](https://data.worldbank.org/indicator/SP.DYN.LE00.IN) · [Condiciones de reutilización](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets).

Las tres series del 24 de febrero de 2026 conservan sus versiones. El comparador muestra la actualización del archivo por país y el año de cada observación. El PBI y el PBI per cápita se expresan en dólares corrientes. Sus cambios porcentuales y los índices base 100 describen magnitudes nominales. La incorporación de crecimiento real, inflación, urbanización y desempleo requiere validar sus definiciones y fuentes en bloques posteriores.

### Fuentes evaluadas para comercio · 6B

El importador que ejecuta `npm run build:data` verifica los hashes de los CSV originales `data/raw/merchandise-exports.csv` y `data/raw/merchandise-imports.csv` y genera un fragmento por perfil con 11 años. Las observaciones se enlazan por código ISO3 exacto. Los CSV se obtuvieron el 4 de diciembre de 2026 en horario de Buenos Aires. El informe `reports/merchandise-trade-coverage.json` registra cobertura reproducible. En el producto, el saldo se deriva de ambos flujos del mismo país y año y los faltantes permanecen en `null`.

El conjunto bilateral implementado usa el **cuadro 3.1.6 de INDEC Informa de febrero de 2026**, págs. 39–40, con el aviso de reutilización Creative Commons y atribución de la pág. 2. El extracto tipado `data/raw/indec-merchandise-arg-bra.json` conserva el SHA-256 del original, la tabla y los totales compatibles. El cuadro excluye zonas francas y expresa miles de US$ corrientes, exportaciones FOB e importaciones CIF. En 2025, las exportaciones son estimadas y las importaciones provisorias. En 2024, ambos flujos son provisorios. El saldo publicado de 2025 difiere de la resta en mil US$ por redondeo de las cifras del cuadro. [INDEC Informa](https://biblioteca.indec.gob.ar/bases/minde/indec_informa_02_26.pdf#page=39).

La curaduría de membresías usa el catálogo `data/raw/organization-memberships.json`, períodos por ISO3 y la fecha de verificación del 6 de diciembre de 2026. El ingreso a la integración regional antecede a la UE en varias fichas. Se registra por separado desde la fecha efectiva del Tratado de Maastricht. La cronología de la UE fecha la salida británica el 31 de enero de 2020. [Ampliaciones de la UE](https://european-union.europa.eu/principles-countries-history/eu-enlargement_en) · [Tratados constitutivos](https://european-union.europa.eu/principles-countries-history/principles-and-values/founding-agreements_en) · [Cronología de la salida](https://european-union.europa.eu/principles-countries-history/history-eu/2020-today_en).

- **Totales de mercancías.** Los CSV WDI `TX.VAL.MRCH.CD.WT` y `TM.VAL.MRCH.CD.WT` contienen series anuales en dólares corrientes de fuente OMC. Sus fichas declaran CC BY 4.0. El corte del 11 de noviembre de 2026 aporta **3.796 observaciones** de 2015 a 2025 al cruzarlo por código exacto con los 183 perfiles de GeoRisk. **171 perfiles** tienen ambos flujos para los once años y **173** tienen al menos un año con ambos. Los 14 países prioritarios tienen cobertura completa. El archivo permite calcular saldos de mercancías. Carece de socios, composición por producto y estado de estimación por observación. Los huecos se conservan. Las series de mercancías quedan separadas de servicios y de valores reales. Los ZIP y los hashes del corte se preservan localmente. [Exportaciones](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/TX.VAL.MRCH.CD.WT) · [Importaciones](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/TM.VAL.MRCH.CD.WT) · [Condiciones de reutilización](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets).
- **Argentina como informante.** El Intercambio Comercial Argentino de diciembre de 2025 y sus cuadros complementarios documentan exportaciones, importaciones, saldo, evolución y categorías desde la perspectiva argentina. El informe permite reproducción con atribución e identifica datos provisorios, estimados, ceros y faltantes. Para calcular participaciones se debe usar el total del mismo corte y flujo de INDEC. Esta fuente cubre la perspectiva argentina de Argentina–Brasil. [Informe y metodología](https://www.indec.gob.ar/uploads/informesdeprensa/ica_01_26ABE4F7373E.pdf) · [Cuadros originales](https://www.indec.gob.ar/ftp/cuadros/economia/ica_anexo_cuadros_20_01_26.xls).
- **Brasil y alternativas bilaterales.** Comex Stat publica CSV mensuales de bienes desde 1997, por informante brasileño, origen o destino y código NCM, en US$ FOB. El portal muestra CC BY-ND 3.0. Queda pendiente confirmar qué condiciones se aplican a los CSV y a la redistribución de sus transformaciones. La API pública de UN Comtrade ofrece hasta 500 registros por consulta y su licencia exige autorización para redistribución. El FMI ofrece datos de mercancías por socio en frecuencias anual, trimestral y mensual. Sus términos distinguen la reutilización con atribución y el uso comercial potencial. Queda pendiente verificar acceso, condiciones y marcas de estimación del conjunto a emplear. El portal directo de la OMC requiere clave para su API. Sus condiciones de redistribución se deben confirmar por producto de datos. [MDIC](https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/estatisticas/base-de-dados-bruta) · [UN Comtrade](https://comtrade.un.org/en/license-agreement) · [FMI](https://www.imf.org/en/About/copyright-and-terms) · [Portal OMC](https://apiportal.wto.org/).
- **Cruce preliminar de membresías.** Antes de la curaduría, la comparación por nombre devolvía 26 coincidencias para los 27 miembros vigentes. El catálogo omitía a Países Bajos y la coincidencia británica requería distinguir vigencia. La solución incorpora el código NLD y conserva al Reino Unido como miembro histórico con evidencia y fecha de retiro. [Listado institucional](https://european-union.europa.eu/principles-countries-history/facts-and-figures-european-union_en) · [Condiciones de reutilización](https://european-union.europa.eu/legal-notice_en).

### Discrepancias WDI de 2024

La auditoría compara `NY.GDP.MKTP.CD / SP.POP.TOTL` con `NY.GDP.PCAP.CD`. La definición oficial usa el PBI dividido por la población de mitad de año. Los CSV locales del 24 de febrero de 2026 se contrastaron con el servicio WDI actualizado el 11 de noviembre de 2026. La población coincide en los tres casos y el PBI agregado y el PBI por persona cambiaron levemente. Las nueve filas consultadas no traen notas de observación. Las diferencias se mantienen, con denominadores implícitos distintos de la población publicada. El contraste deja abierta la causa metodológica, poblacional o territorial. Conservar las observaciones originales.

| Perfil | Población WDI | Población implícita del CSV, aprox. | Desvío CSV | Desvío API |
| --- | ---: | ---: | ---: | ---: |
| Chipre | 1.358.282 | 973.115 | 28,3569 % | 28,3569 % |
| Tanzania | 68.560.157 | 66.439.101 | 3,0937 % | 3,0937 % |
| Ucrania | 37.860.221 | 35.391.449 | 6,5208 % | 6,5127 % |

[Definición del PBI per cápita](https://databank.worldbank.org/metadataglossary/all/series/page/69) · [PBI](https://api.worldbank.org/v2/country/CYP;TZA;UKR/indicator/NY.GDP.MKTP.CD?date=2024&format=json&footnote=y) · [Población](https://api.worldbank.org/v2/country/CYP;TZA;UKR/indicator/SP.POP.TOTL?date=2024&format=json&footnote=y) · [PBI per cápita](https://api.worldbank.org/v2/country/CYP;TZA;UKR/indicator/NY.GDP.PCAP.CD?date=2024&format=json&footnote=y)

## Estado actual

- El proyecto cuenta con validacion local del dataset via `scripts/validateDataset.js`.
- El build principal del dataset se realiza con `scripts/buildDataset.js`.
- La aplicacion muestra dentro de la UI un resumen de calidad y origen de datos por pais.
## Procedencia en los informes de investigación (6C.2)

El generador reutiliza el manifiesto público y las fichas, series WDI, comercio de mercancías WDI/OMC, perspectiva argentina de INDEC, catálogo del Atlas y metodología del radar. Cada bloque identifica sus fuentes y fórmulas. Las series WDI conservan los huecos y la fecha de actualización del archivo de origen. Cuando la fuente carece de una marca por año, se indica que el carácter estimado queda sin clasificar. La superficie, cuando está disponible, corresponde a una estimación de la geometría actual en GeoRisk. El interés histórico de una entidad puede abarcar territorios cuyas fronteras actuales difieren.

## Conciliación del combate Junon–Fox

Royal Museums Greenwich identifica a la Fox de 1773 y a la Junon francesa en el combate de septiembre de 1778. La narración naval catalogada por la Biblioteca del Congreso también sitúa el combate en 1778. La regla restaura el año de la entrada sintética de inicio en las dos representaciones francesas del agregado que conservaban 1809. Mantiene la precisión de año y el resto de los campos. [Royal Museums Greenwich](https://www.rmg.co.uk/collections/objects/rmgc-object-155981) · [Biblioteca del Congreso](https://tile.loc.gov/storage-services/public/gdcmassbookdig/narrativeofjohnb01blat/narrativeofjohnb01blat.pdf#page=64).

## Consolidación 2.1.0

El catálogo reúne 35 instancias de diez familias de reglas y tres actividades curadas. Se conserva la procedencia de 2.0.1. La independencia estadounidense sigue en el atlas. Vinh y la operación bajo Siria continúan pendientes de identificación. La versión raíz del paquete cambia sin actualizar bibliotecas. Comparar el inventario de Data Replay antes de aceptar el nuevo identificador del lockfile.

## 9A · Inspección de series y cobertura

El inventario se genera con `node scripts/data-tools/audit.js local`. Las fechas de las instantáneas no son años de observación ni fechas de actualización de la aplicación. Una inspección de Argentina y Brasil, con edición WDI de 16 de diciembre de 2026, detectó seis valores nuevos y 24 revisiones. No se incorporaron. La serie de esperanza de vida no informó valores para 2025 en ninguno de los dos países. El personal activo continúa disponible en 33 perfiles y solo uno aporta año de campo. La fuente WDI que incluye paramilitares no es equivalente. Se mantienen los límites descritos para comercio y radar.

## Ciclo 9C

Para Joybar se consultó [ECPAD](https://webdocs.ecpad.fr/afghanistan/inmemoriam/mplf-67---67), para Khaz Oruzgan el [Departamento australiano de Veteranos](https://anzacportal.dva.gov.au/stories/biographies/mark-gregor-strang-donaldson) y para Pearl Harbor la [historia naval estadounidense](https://www.history.navy.mil/pearlharbor). El contraste con [UCDP Dyadic 26.1](https://ucdp.uu.se/downloads/) bajo CC BY 4.0 es diagnóstico. No se importan cifras de bajas, nuevas relaciones ni revisiones WDI.

## Consolidación 2.2.0

Se conserva la edición de las series educativas. No se incorporan automáticamente las propuestas WDI, las díadas de UCDP ni años inferidos para personal militar.

## Red de vínculos · fuentes del piloto

La UE y el atlas conservan referencias locales. Las participaciones comerciales usan INDEC Informa de febrero de 2026, cuadro 3.1.6, desde Argentina. Las exportaciones son FOB y las importaciones CIF, en miles de USD corrientes sin zonas francas. Se conserva la licencia del recurso original.

Se consultaron las listas institucionales de [OTAN](https://nato.int/en/about-us/organization/nato-member-countries), [ASEAN](https://asean.org/) y [Mercosur](https://www.mercosur.int/acerca-del-mercosur/paises). Cada registro identifica su referencia. Se incluyen hechos y enlaces, sin redistribuir textos ni asumir licencia abierta. La cobertura de asociados es parcial.

## Comparación multidimensional

El registro conserva las ediciones WDI de población y PIB de 2026-02-24 y de esperanza de vida y comercio de 2026-11-11. Comercio de mercancías procede de la OMC vía WDI. Se conservan las atribuciones y condiciones de las series locales. Los totales bilaterales de INDEC permanecen separados de las series en dólares corrientes del Banco Mundial.

En el piloto canadiense, la [descripción institucional de las fuerzas](https://www.canada.ca/en/department-national-defence/corporate/reports-publications/transition-materials/defence-101/2021/05/dma-transition-march-2021/intro-caf.html) da un valor aproximado de 68.000 en la fuerza regular. La coincidencia con la cifra local no documenta su fecha de observación. El [informe de resultados](https://www.canada.ca/en/department-national-defence/corporate/reports-publications/departmental-results-report/2024-25-index.html) distingue la dotación autorizada futura. Se mantiene la fecha desconocida.

## Composición regional

Se distinguen los continentes del índice de GeoRisk, una selección geográfica de doce países y la clasificación estadística [UNSD M49, América del Sur 005](https://unstats.un.org/unsd/methodology/m49/) consultada el 29 de diciembre de 2026. Se registran identificadores y atribución. No se redistribuye la base de Naciones Unidas. El corte incluye dieciséis países o áreas, entre ellos BVT y SGS sin ficha. No constituye una declaración de soberanía.

UE, OTAN, ASEAN y Mercosur reutilizan las fuentes y fechas de cada registro institucional de la red. Se agregan solo observaciones WDI y OMC vía WDI ya distribuidas con atribución CC BY 4.0. La evidencia bilateral INDEC conserva alcance, licencia, unidades y denominadores independientes.

## 11A · Evolución de Estados y territorios

La ampliación usa referencias bibliográficas de ONU sobre UNTAET y UNTAG. Se preservan las fuentes de las cuatro entidades originales. Ver [alcance, consulta, derechos y procedencia](HISTORICAL_INFRASTRUCTURE_11A.md).
