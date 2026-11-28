# GeoRisk Backlog Completo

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
