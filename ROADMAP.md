# GeoRisk Roadmap

## 11B · Piloto cartográfico

Evolución histórica incorpora cortes anuales verificables, comparación documental y una capa a demanda. La cobertura mundial, las métricas espaciales y los dossiers históricos quedan fuera. Condicionar cualquier ampliación a validación, trazabilidad y una directiva posterior.

## Ciclo 8 · aprendizaje

8A establece el centro bilingüe, reglas reproducibles y seguimiento local. 8B suma clases, evaluación, presentación e impresión. La candidata acumulativa de 8C incorpora materiales estructurados y dos itinerarios curados. Para una eventual 2.1.0 revisar el conjunto acumulativo, evitar integraciones duplicadas, completar las pruebas manuales disponibles y ejecutar nuevamente los controles tras cualquier preparación de versión. Requiere una directiva posterior.

La [directiva maestra](DEVELOPMENT_MASTER_PLAN.md) define la visión. El [registro de progreso](DEVELOPMENT_PROGRESS.md) muestra lo implementado y su evidencia. Las tareas, prioridades y dependencias operativas tienen un único registro en [BACKLOG.md](BACKLOG.md).

## Avances y continuidad del ciclo 5

Los ciclos 1 y 2 dejaron operativa la primera versión del Atlas histórico global, búsqueda con condiciones numéricas y un comparador con brechas de población y PBI per cápita. Se redujo el tiempo observado de apertura de Militar en las fichas de EE. UU. y Reino Unido. El gate local del ciclo 2 pasó con una observación por una tarea larga en móvil emulado. El diagnóstico reprodujo en Windows el bloqueo al perder acceso a los workers remotos de Cesium. La causa en Linux sigue abierta.

El ciclo 3 incorporó workers cartográficos locales, series históricas de tres indicadores y CSV de comparación. El ciclo 4 añadió un explorador de relaciones, el observatorio descriptivo con metodología del radar y la comparación de períodos del Atlas. En Windows se midió el costo de transferencia de workers bajo caché y compresión equivalentes en un espejo local. El gate Linux de 1.7.0 verificó la operación y registró advertencias de SwiftShader. La comparación de transferencia equivalente en Linux sigue pendiente.

La versión 1.7.0 se publicó tras el gate de Chromium Linux sobre el commit integrado. La rama del ciclo 5 incorpora edición de filtros numéricos, navegación entre períodos, entidades históricas, recorridos con fuentes y detalle del radar parcial. El primer bloque 5C suma la vista bilateral y los escenarios del radar, con evidencia inicial para Argentina–Brasil y una observación adicional de cobertura. El ciclo 6 podrá ampliar las series comparables y la curaduría de organizaciones sobre esas vistas. La búsqueda semántica externa, la sincronización y un backend propio siguen condicionados a una necesidad comprobada.

## Ciclo 6

6A reúne comparación de series, exportación estadística y reconciliación de la base curada. Pasó los gates Windows y Chromium Linux y se integró con el conjunto acumulado de 1.9.0. 6B incorpora mercancías WDI, comparación temporal, una perspectiva bilateral de INDEC y curaduría de la Unión Europea. Ampliar países informantes y organizaciones depende de datos comparables y reutilización confirmada.

6C.1 añade la biblioteca local de investigaciones y pasó los gates Windows y Chromium Linux. 6C.2 incorpora informes con vista previa, PDF, CSV y JSON, el panel personalizado y filtros guardados del Atlas. El ciclo 6.5 reúne estos cambios con 6A y 6B en [GeoRisk 1.9.0](RELEASE_NOTES_v1.9.0.md), publicado en [GitHub Pages](https://milton2112.github.io/GeoRisk/) y etiquetado en `be79c8f8`. El ciclo 7 parte de esta base y conserva el seguimiento de enlaces públicos, rendimiento del mapa y cobertura estadística en el backlog. El [registro de progreso](DEVELOPMENT_PROGRESS.md#ciclo-65--consolidación-de-georisk-190) conserva la evidencia de la publicación.

## Ciclo 7

- **7A** establece el shell, los accesos principales y la consulta sin mapa basada en los módulos existentes. Pasó los gates completos de Windows y Chromium Linux en `413a0b3`. La rama de desarrollo conserva el PR #45 en borrador. [Sistema visual](DESIGN_SYSTEM.md) · [Progreso de 7A](DEVELOPMENT_PROGRESS.md#ciclo-7a--fundamentos-visuales-y-navegación).
- **7B** reorganiza los controles cartográficos y las fichas, unifica las gráficas de series y comercio y aclara precisión, cobertura y fuentes. Incorpora la continuidad sin mapa tras un fallo de renderizado y corrige el formato de años. El registro conserva la evidencia y el estado de los gates. [Progreso de 7B](DEVELOPMENT_PROGRESS.md#ciclo-7b--herramientas-mapa-y-visualización-de-datos).
- **7C** integra la revisión de Investigación e informes, temas y enlaces públicos. El registro documenta las comprobaciones y la propuesta de consolidación de 2.0.0. DATA-01 y MAP-01 mantienen tareas abiertas. [Progreso de 7C](DEVELOPMENT_PROGRESS.md#ciclo-7c--investigación-apariencia-y-contexto-público).
- **7.5** consolidó los tres bloques de GeoRisk 2.0.0, publicado y etiquetado desde `8c36e1ae`. [Notas de lanzamiento](RELEASE_NOTES_v2.0.0.md) · [Progreso de 7.5](DEVELOPMENT_PROGRESS.md#ciclo-75--consolidación-de-georisk-200).
- **7.6A** recupera margen del HTML y establece un control reproducible para DATA-01. El bloque 7.6B conserva la investigación cartográfica, memoria con el mapa activo y offline por recurso. [Progreso de 7.6A](DEVELOPMENT_PROGRESS.md#ciclo-76a--presupuestos-y-reproducibilidad).
- **7.6B** amplía la verificación offline por recurso, corrige el fallo temporal del shell y completa el arranque offline sin mapa tras instalar el worker. Incluye el control de memoria con el mapa activo y el diagnóstico SwiftShader separado del gate obligatorio. [Progreso de 7.6B](DEVELOPMENT_PROGRESS.md#ciclo-76b--cartografía-memoria-y-offline).
- **7.6C** fija la procedencia de los replays, reconcilia 12 divergencias del agregado y verifica cobertura y accesibilidad del observatorio. El paquete de mantenimiento propuesto es 2.0.1 e incluye la línea acumulada de 7.6. [Progreso de 7.6C](DEVELOPMENT_PROGRESS.md#ciclo-76c--reproducibilidad-curaduría-y-accesibilidad).
- **2.0.1** consolida los bloques 7.6A–C en el PR acumulado #50. La preparación conserva las investigaciones, preferencias y formatos de 2.0.0. Los resultados de validación y publicación se registran por revisión. [Cierre de 7.6](DEVELOPMENT_PROGRESS.md#cierre-de-76-y-preparación-de-georisk-201).

## Prioridad alta

- Seguir profundizando conflictos y batallas con mas detalle enciclopedico.
- Optimizar todavia mas el modo 2D y el globo 3D por dispositivo.
- Completar mas escudos reales locales y simbolos faltantes.
- Mejorar comparador, quiz y hub de noticias con mas profundidad de contenido.
- Seguir refinando timeline historico y relaciones internacionales.

## Datos

- Conflictos, batallas, cronologias y consecuencias.
- Ciudades destacadas y capitales mas precisas.
- Religiones por denominacion fina.
- Rivalidades, alianzas y disputas territoriales.
- Idiomas, estructura estatal y capitales multiples.

## Mapa y rendimiento

- Validar y refinar la calidad adaptativa por FPS que ya ofrece el mapa.
- Diferenciar todavia mas el render 2D y 3D.
- Mejorar transiciones, hover y click por dispositivo.
- Ajustar fronteras, etiquetas y capas tematicas.

## UI y experiencia

- Pulido final de paneles, hubs y modales.
- Exportacion mas profesional.
- Ampliar los modos docente y de presentación existentes.
- Busqueda semantica mas natural.
- Ampliar las vistas guardadas y atajos existentes.

## Arquitectura

- Separar logica de mapa, datos, comparador, quiz y noticias.
- Centralizar temas, colores y formateos.
- Extender validaciones automaticas del dataset.
- Agregar mas pruebas y trazabilidad de datos.

## Ciclo 8.5

Consolidar 8A, 8B y 8C mediante #54. Condicionar la publicación de 2.1.0 a migración, revisión educativa, gates y verificación de Pages. La cobertura histórica adicional y la revisión pedagógica quedan pendientes.

## Ciclo 9A

Inspección WDI separada de la aceptación de datos, trazabilidad por instantánea y revisión por grupo de DATA-01. Antes de ampliar fuentes resolver licencias, correspondencias territoriales y efectos sobre referencias educativas. Como propuesta para 9B, medir escalabilidad del procesamiento, memoria y rendimiento con las mismas entradas, perfiles y recorridos, sin cambiar el alcance de 9A.

## 9B · consolidación técnica

La rama acumulativa incorpora el cierre de 9A y reduce trabajo de búsqueda con comparación diferencial. Ver [experimentos](PERFORMANCE_9B.md). Se mantiene 2.1.0. El siguiente bloque propuesto depende de nueva directiva y partiría de la revisión de procedencia de las 622 diferencias en causas, sin adoptar automáticamente datos del piloto WDI.

## Ciclo 9C

La [revisión científica](SCIENCE_9C.md) precede a la posible consolidación de 9A, 9B y 9C en una única rama. Condicionar esa decisión a los gates, revisión editorial y pruebas de migración y accesibilidad. Sin publicación programada.

## Consolidación 2.2.0

9.5 reúne #55, #56 y #57 por ascendencia. Sólo #57 es candidato a integración. La publicación requiere validar la revisión, la actualización desde 2.1.0 y luego main y Pages antes de etiquetar.

## 9.5 finalizado

[GeoRisk 2.2.0](https://github.com/milton2112/GeoRisk/releases/tag/v2.2.0) publicado desde e5d3a181 mediante #57. Validación y cierre en DEVELOPMENT_PROGRESS.md. Sin inicio de un nuevo ciclo.

## 10A · alcance del piloto

Red documental consultable desde fichas, comparación e investigaciones. Cobertura selectiva y exportaciones locales. La evaluación metodológica de cobertura y sesgos para 10B queda propuesta, sin cambiar el observatorio ni preparar una versión.

## 10B · análisis reproducible

Se amplió Comparación con año común, disponibilidad, transformaciones y sensibilidad del radar sobre los datos existentes. Las correlaciones se limitan a una auditoría reproducible fuera de la interfaz. El siguiente análisis metodológico queda sujeto a una directiva posterior.

## 10C · estudios regionales

Se conectaron la red e indicadores de 10A y 10B con agrupaciones geográficas, institucionales y personales. Se pueden contrastar dos grupos, evaluar cobertura y preparar dossiers locales. La consolidación de la etapa 10 queda sujeta a revisión y autorización independiente.

## Consolidación 10.5

La entrega acumulativa del PR #60 agrupa relaciones, análisis y estudios regionales. La integración requiere evidencia de migración desde 2.2.0, margen de CI, reconstrucciones equivalentes y validación completa de la revisión congelada. El seguimiento de incidencias permanece en BACKLOG.md y la evidencia por revisión en DEVELOPMENT_PROGRESS.md.

## 11A · Evolución de Estados y territorios

La consulta textual de entidades, procesos y transiciones precede a la cartografía histórica. El paso a geometrías queda condicionado a procedencia y revisión individual. El ciclo no inicia 11B ni la preparación de una versión.
