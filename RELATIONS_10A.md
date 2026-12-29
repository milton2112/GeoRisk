# GeoRisk — Ciclo 10A: Relaciones internacionales y redes geopolíticas

## Alcance y arquitectura

La base publicada es v2.2.0, e5d3a181. Las fichas, la búsqueda y el radar consumían menciones con estructura desigual. El comparador ya tenía evidencia bilateral, el atlas tenía referencias y comercio tenía series de un informante. Se conserva cada consumidor. La red crea una proyección local independiente al abrirse. No altera el cálculo del riesgo ni las fichas generadas.

Ejecutar `npm run audit:relations` para la matriz por categoría, estado y sentido. `node scripts/data-tools/relations.js --full` devuelve también las menciones y sus consumidores. La clave de repetición exacta considera origen, destino, categoría e intervalo. Cero repeticiones exactas no descarta alias o solapamientos entre categorías.

| Indicador | Inventario previo | Red 10A |
|---|---:|---:|
| Perfiles disponibles | 183 | 183 |
| Orígenes con referencia / perfiles con evidencia incidente | 35 | 59 |
| Menciones / registros con fuente explícita | 63 | 127 |
| Con inicio o año | 6.211 | 115 |
| Dirección explícita, par, referencia de ficha | 8 / 3 / 14.833 | 119 dirigidos, 4 simétricos y 4 multilaterales |
| Membresías estructuradas | 28 | 82 |
| Pares de comercio y flujos | 1 y 4 | 1 y 4 |

Las columnas tienen universos distintos. Los 14.844 apuntes incluyen 4.892 menciones institucionales, 3.050 contextos de conflicto y 11.731 menciones sin resolver entre todas las categorías. No se promueven automáticamente. El conteo de fuentes mide presencia en el campo inventariado. Una fecha o nombre aislado no acredita vigencia. La nueva vista contiene 203 entidades, 79 con evidencia incidente. Sus 123 registros documentales comprenden 82 institucionales, 6 firmas, una declaración, una frontera, 2 participaciones, 24 referencias del atlas, 3 transiciones y 4 flujos. Se añaden cuatro porcentajes. Hay 83 cortes de verificación. La frontera carece de inicio y las once entradas del Mercosur solo indican corte. Las intersecciones se calculan al consultar y quedan fuera del total.

## Contrato y pilotos

- Versión 1. Se conserva el identificador local del perfil, incluso cuando no es ISO, y los identificadores del atlas. Alias y traducciones son etiquetas. Una ficha geográfica no constituye reconocimiento diplomático. Organizaciones, alianza, unión, bloque, tratado, conflicto, evento y entidad histórica tienen identidad propia.
- La clave combina tipo, extremos, subtipo e inicio. Solo se ordenan los extremos simétricos. Las firmas multilaterales apuntan al instrumento. El año filtra ingresos, bajas, cortes, intervalos del atlas y hechos con precisión anual o diaria. No rellena fechas faltantes. La firma no acredita ratificación ni vigencia. Diplomacia y defensa sin prueba propia quedan reservadas.
- UE con 27 miembros y salida británica en 2020, contrastada contra las fichas. OTAN con 32 miembros por año de ingreso. ASEAN con 11, incluido [Timor-Leste](https://asean.org/forging-a-new-era-timor-leste-admitted-into-asean/). Mercosur con cinco plenos, Venezuela suspendida y cinco asociados seleccionados. Las intersecciones exigen membresía plena en el mismo corte y citan sus entradas. Quedan fuera antiguos miembros, asociados y suspendidos. Las referencias y ediciones están en app-relations.js y DATA_SOURCES.md. Licencias sin confirmar se señalan como tales.
- Argentina y Brasil comparten Mercosur y tienen documentos propios. El [Tratado de Asunción](https://www.argentina.gob.ar/noticias/26-de-marzo-dia-del-mercosur-0) se registra por firmante. Francia y Alemania comparten UE y OTAN y tienen la [firma del Elíseo](https://www.elysee.fr/charles-de-gaulle/1963/01/22/signature-du-traite-de-lelysee-22-janvier-1963). [Canadá y Estados Unidos](https://www.international.gc.ca/country-pays/us-eu/relations.aspx?lang=eng) tienen una frontera común. Japón y Corea del Sur ilustran cobertura insuficiente. La participación en Pearl Harbor requiere fuente específica. Un enlace contextual al atlas no basta. Se distinguen la incorporación de la RDA y la sucesión de Checoslovaquia.
- INDEC 2024–2025. Participación = 100 × flujo con Brasil / total argentino del mismo año, sentido, fuente, unidad y alcance. Totales contrastados con data/raw/indec-merchandise-arg-bra.json. Se mantienen estados provisional y estimado. Sin denominador compatible se omite el cálculo. El sentido de circulación de bienes difiere del papel del informante. No hay espejo brasileño, concentración global ni inferencia de dependencia. [Comtrade](https://comtrade.un.org/en/api-docs) queda fuera hasta verificar derechos, cuotas y equivalencia metodológica.

## Uso, conservación y pruebas

La lista de vecinos con ocho registros por página ofrece navegación con teclado sin grafo animado ni trazados ficticios. El acceso al mapa reutiliza la ficha, sin capas nuevas. Las investigaciones guardan únicamente códigos, tipo, estado y año, con contexto versionado dentro del almacén actual. Se resuelve al volver. Se excluye de enlaces públicos. JSON conserva selección, método, referencias y límites. CSV utiliza el serializador protegido del comparador. El historial temporal está acotado. La guía propone una práctica sin alterar las 38 actividades por idioma, comparadas con v2.2.0.

`npm run test:relations` cubre integridad, fechas, duplicados, porcentajes, privacidad y Chrome ES/EN con Save-Data, movimiento reducido y sin Cesium. Dos ensayos iniciales de recarga sin controlador previo no recuperaron recursos heredados. Se distingue uso en sesión y recarga tras visita controlada. Dos ensayos detectaron la dependencia del manifiesto de PDF para CSV offline. Se corrigió con Blob temporal y revocación. Los ensayos siguientes pasaron. Las fuentes externas requieren conexión. No se amplió el precaché.

## Coste experimental en Windows

- Chrome 159, zoom nativo 200 %, 711 px CSS, datos y movimiento reducidos. Se observó una doble petición CSS al trasladar el enlace al encabezado. Insertarlo directamente redujo de nueve a ocho entradas de recursos en frío. Son 26.310 B propios y 83.027 B de módulos y datos reutilizados sin comprimir. Una apertura fría de 173,3 ms incluye carga y montaje, sin aislar pintura. Treinta reaperturas de 18,5 a 28,5 ms, mediana 21,2. La tarea máxima de la secuencia fría fue 71 ms. Sin tareas largas observadas en las restantes.
- Ficha, regreso, OTAN, paginación, filtro, JSON y cierre en cada iteración. 533 elementos del panel con OTAN. Tras GC forzada por CDP, 7.143 nodos, 154 escuchadores, cero workers de página y cero peticiones pendientes en los 31 cierres. Heap de 4.222.240 a 4.728.012 B, con 4.712.332 en la reapertura 20. La desaceleración no descarta retención. PERF-01 abierto.
- Node 22.21.0, `node scripts/measureRelations.js`. Siete series de cien consultas por escenario y una construcción por serie. Se verificó igualdad con barrido lineal. Se eliminó la deduplicación redundante para un extremo. Construcción mediana 0,776 ms (0,679–1,325) con 127 registros y 36,502 (35,078–60,566) con 10.160 sintéticos. OTAN lineal e indexada en el conjunto ampliado, medianas 0,062 y 0,023 ms. Cinco países y filtros combinados, 0,010 y 0,126 ms en real y sintético. La réplica multiplica conectividad y no modela diversidad futura. No permite extrapolar consumo energético.
