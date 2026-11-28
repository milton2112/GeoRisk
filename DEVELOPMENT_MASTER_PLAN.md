# GEORISK — DIRECTIVA MAESTRA DE EVOLUCIÓN Y DESARROLLO

## 1. Objetivo general

A partir del estado actual del repositorio, continuar desarrollando GeoRisk hasta convertirlo en una plataforma avanzada de exploración geográfica, histórica, económica, política, diplomática, militar y educativa.

GeoRisk debe combinar las capacidades de un atlas mundial interactivo, una enciclopedia geopolítica, un observatorio internacional y una herramienta de investigación y enseñanza.

No comenzar nuevamente desde cero. Evolucionar incrementalmente el producto existente.

Actuar con criterio de arquitecto de software senior, especialista en rendimiento web, diseñador UX/UI, ingeniero de datos y desarrollador de herramientas de análisis geopolítico.

No limitarse a formular recomendaciones: implementar las mejoras viables, escribir las pruebas correspondientes y documentar los resultados.

## 2. Reglas fundamentales

Antes de modificar cualquier archivo:

- Leer AGENTS.md, GREEN_CODING.md, ARCHITECTURE.md, CONTRIBUTING_INTERNAL.md, SECURITY.md, ROADMAP.md, BACKLOG.md, CHANGELOG.md y HANDOFF.md, si existe.
- Inspeccionar el estado real del repositorio, rama, SHA, cambios locales y diferencias respecto de main.
- Identificar funcionalidades existentes antes de crear otras equivalentes.
- Resolver las discrepancias entre documentación, código y pruebas.
- Preservar el trabajo existente y los cambios de terceros.
- Preservar reports/presentation-prototype/ y demás experimentos independientes.
- No eliminar funcionalidades útiles.
- No introducir dependencias innecesarias.
- No migrar automáticamente a React, Vue, Angular u otros frameworks.
- No incorporar un backend sin una necesidad técnica justificada.
- No aumentar el consumo de recursos sin un beneficio demostrado.
- No fabricar datos, fuentes, referencias históricas ni resultados de pruebas.
- No relajar los gates, presupuestos o requisitos de seguridad.
- Trabajar mediante ramas de tarea y PR según las políticas vigentes.

## 3. Auditoría técnica inicial

Realizar una auditoría integral del producto.

Investigar:

- Código duplicado, obsoleto o inalcanzable.
- Funciones excesivamente grandes.
- Dependencias circulares y acoplamiento entre módulos.
- Listeners duplicados.
- Fugas de memoria.
- Solicitudes de red redundantes.
- Promesas y solicitudes no canceladas.
- Renderizados innecesarios.
- Timers activos sin consumidor.
- Bloqueos del hilo principal.
- Errores de consola.
- Problemas de almacenamiento y caché.
- Condiciones de carrera.
- Inconsistencias entre índices, perfiles y datos agregados.
- Defectos visuales y problemas de accesibilidad.
- Funcionalidades incompletas o desconectadas de la interfaz.

Establecer una línea base medible antes de optimizar.

Actualizar los informes internos pertinentes con los hallazgos, prioridades, impacto y propuesta de solución.

## 4. Optimización avanzada

Reducir progresivamente la concentración de responsabilidades en script.js.

Extraer módulos cuando exista una separación funcional clara. Reutilizar los módulos app-*.js existentes y el store compartido.

Implementar, cuando las mediciones lo justifiquen:

- Carga diferida de módulos y datos.
- Fragmentación de fichas enciclopédicas pesadas.
- Carga independiente de historia, economía, política y relaciones.
- Virtualización de listas y cronologías extensas.
- Índices de búsqueda eficientes.
- Reutilización de resultados calculados.
- Actualizaciones parciales del DOM.
- Cancelación de tareas que perdieron su contexto.
- Liberación de recursos al cerrar paneles.
- Reducción de operaciones repetitivas durante movimientos del mapa.
- Optimización del uso de CPU, GPU, memoria, red y almacenamiento.
- Mejora del tiempo hasta el primer mapa utilizable.

Investigar especialmente los perfiles de USA, GBR y FRA.

Analizar el comportamiento del mapa en Linux/SwiftShader y dispositivos modestos mediante mediciones comparables.

Evaluar la mejora de disponibilidad offline, incluyendo una alternativa liviana para consultar países cuando el motor cartográfico no esté disponible.

No incorporar datos pesados al precaché ni descargar información por anticipado sin un consumidor real.

Registrar métricas comparables antes y después. Una reducción de líneas de código no constituye por sí sola una mejora de rendimiento.

## 5. Expansión de la enciclopedia de países

Revisar y enriquecer progresivamente los perfiles existentes.

Incorporar o completar, cuando existan fuentes verificables:

### Información general

- Nombre oficial y nombres históricos.
- Capitales administrativas, legislativas y judiciales.
- Superficie terrestre.
- Densidad poblacional.
- División administrativa.
- Ciudades principales.
- Idiomas oficiales y hablados.
- Moneda.
- Gentilicio.
- Símbolos nacionales.
- Fechas de independencia, unificación o formación estatal.

### Demografía

- Evolución poblacional.
- Natalidad y mortalidad.
- Esperanza de vida.
- Urbanización.
- Migración.
- Estructura etaria.
- Composición lingüística y religiosa.
- Índice de Desarrollo Humano.

### Economía

- PBI nominal y PPA.
- PBI per cápita.
- Crecimiento histórico.
- Inflación.
- Desempleo.
- Deuda pública.
- Exportaciones e importaciones.
- Principales socios comerciales.
- Sectores económicos.
- Recursos naturales.
- Dependencia energética.
- Producción y consumo energético.

### Política

- Forma de gobierno.
- Estructura constitucional.
- Organización territorial.
- Poder ejecutivo, legislativo y judicial.
- Jefatura de Estado y de Gobierno.
- Procesos electorales.
- Partidos e instituciones relevantes.
- Indicadores institucionales con metodología explícita.
- Evolución histórica del sistema político.

Los datos variables deben contener fecha de referencia, fuente y estado de actualización.

### Defensa

- Estructura general de las fuerzas armadas.
- Personal activo y de reserva.
- Gasto militar.
- Participación en organizaciones internacionales.
- Evolución histórica del gasto.
- Conflictos históricos y actuales.

No convertir estimaciones demográficas en cifras militares aparentemente verificadas.

### Relaciones internacionales

- Alianzas.
- Organizaciones internacionales.
- Acuerdos económicos.
- Socios comerciales.
- Relaciones diplomáticas.
- Disputas territoriales.
- Sanciones internacionales.
- Relaciones históricas relevantes.

Distinguir relaciones formales, interpretaciones analíticas y relaciones históricas.

Cada indicador debe conservar unidad, fecha, procedencia, alcance, calidad y condición de estimación cuando corresponda.

Los datos desconocidos deben permanecer desconocidos. Nunca sustituir automáticamente un dato faltante por cero.

## 6. Atlas histórico interactivo

Desarrollar progresivamente un modo temporal global integrado con el mapa.

Agregar:

- Selector de año, década y siglo.
- Línea temporal mundial.
- Navegación entre períodos históricos.
- Filtros por continente y país.
- Filtros por tipo de acontecimiento.
- Visualización de independencias.
- Formación y disolución de Estados.
- Cambios de régimen.
- Tratados internacionales.
- Creación y disolución de organizaciones.
- Conflictos y procesos de paz.
- Grandes acontecimientos económicos y políticos.
- Comparación entre dos períodos.

Evaluar posteriormente capas de fronteras históricas, imperios y Estados desaparecidos, utilizando exclusivamente geometrías y fuentes adecuadas.

No representar fronteras contemporáneas como si fueran históricas. No inventar límites cuando no existan datos suficientes.

Diferenciar Estados históricos, entidades políticas, territorios modernos y participantes históricos.

Cargar los datos históricos por períodos y bajo demanda.

## 7. Sistema avanzado de conflictos

Profundizar el sistema actual sin reemplazar su arquitectura de índices y detalles individuales.

Priorizar:

- Investigación de las dos jerarquías provisionales identificadas.
- Revisión de registros sin fecha.
- Eliminación de duplicaciones únicamente cuando exista evidencia.
- Resolución de alias históricos.
- Clasificación coherente de guerras, campañas, operaciones, batallas y episodios.
- Identificación de participantes.
- Contexto histórico.
- Causas y consecuencias.
- Tratados y resoluciones.
- Resultados documentados.
- Fuentes primarias y secundarias.
- Discrepancias entre fuentes.

Agregar herramientas de navegación:

- Cronología global de conflictos.
- Filtros por período, región y categoría.
- Vista de conflictos relacionados.
- Navegación entre guerra, campaña y episodio.
- Comparación histórica.
- Visualización geográfica a nivel apropiado para el análisis histórico.

Evaluar la ingesta dedicada de UCDP GED a nivel de evento, preservando sus requisitos de licencia, granularidad, calidad y procedencia.

No confundir los eventos de una fuente con conflictos únicos del catálogo.

No forzar fechas, jerarquías ni ubicaciones ante evidencia insuficiente.

## 8. Observatorio de inteligencia geopolítica

Crear un espacio de análisis internacional integrado con las funcionalidades existentes.

Desarrollar indicadores explicables para:

- Fortaleza económica.
- Capacidad institucional.
- Peso demográfico.
- Alcance diplomático.
- Integración comercial.
- Dependencia energética.
- Gasto y capacidad militar agregada.
- Estabilidad interna.
- Exposición a conflictos.
- Vulnerabilidad económica.
- Influencia internacional.

Evolucionar el radar y los scores actuales antes de crear sistemas paralelos.

Cada índice debe mostrar:

- Definición.
- Variables utilizadas.
- Fórmula.
- Ponderaciones.
- Normalización.
- Fuentes.
- Año de referencia.
- Cobertura.
- Datos faltantes.
- Limitaciones.
- Grado de incertidumbre.

Evaluar la sensibilidad de los resultados a cambios en las ponderaciones.

Separar poder nacional, estabilidad, vulnerabilidad y riesgo. No asumir que representan el mismo concepto.

Evitar presentar un índice experimental como una predicción científica de guerras, crisis o resultados futuros.

## 9. Red de relaciones internacionales

Diseñar un módulo interactivo de relaciones entre países.

Permitir explorar:

- Alianzas formales.
- Organizaciones compartidas.
- Socios comerciales.
- Dependencias económicas.
- Relaciones diplomáticas.
- Rivalidades documentadas.
- Disputas territoriales.
- Vínculos históricos.

Agregar una representación mediante nodos y conexiones cuando aporte valor frente al mapa.

Permitir seleccionar un país, filtrar tipos de vínculos, comparar dos países y consultar las fuentes de cada relación.

Evitar reducir la diplomacia internacional a una clasificación binaria de amigos y enemigos.

Utilizar render a demanda y límites razonables de elementos visibles.

## 10. Comparador avanzado

Ampliar el comparador actual de hasta cinco países.

Agregar o mejorar:

- Gráficos de radar.
- Comparaciones de barras.
- Series históricas.
- Indicadores normalizados.
- Diferencias absolutas y porcentuales.
- Posiciones en rankings.
- Promedios regionales y mundiales.
- Comparación comercial bilateral.
- Organizaciones compartidas.
- Trayectorias históricas.
- Contexto de los indicadores.
- Diferencias entre fuentes y períodos.

Permitir elegir las variables y dimensiones que el usuario desea comparar.

Evitar comparar unidades, metodologías o períodos incompatibles sin una advertencia explícita.

Mejorar la exportación de comparaciones en PNG y PDF. Evaluar exportación tabular en CSV con unidades, fuentes y fechas.

## 11. Búsqueda avanzada

Evolucionar el buscador existente.

Mejorar:

- Tolerancia a errores ortográficos.
- Reconocimiento de nombres alternativos.
- Consultas bilingües.
- Sinónimos.
- Ranking y relevancia de resultados.
- Consultas con múltiples condiciones.
- Reconocimiento de períodos históricos.
- Filtros numéricos.
- Búsqueda por organizaciones.
- Búsqueda por indicadores económicos y demográficos.

Ejemplos de consultas que deberían poder resolverse progresivamente:

- Países de Asia con más de 100 millones de habitantes.
- Países sudamericanos con mayor PBI per cápita.
- Miembros de la OTAN en Europa.
- Países con alta dependencia energética.
- Conflictos europeos del siglo XIX.
- Países que se independizaron entre 1945 y 1970.
- Comparar Argentina, Brasil y Chile.

Mostrar cómo se interpretó la consulta y permitir corregir los filtros detectados.

No incorporar modelos de IA, embeddings o servicios externos hasta demostrar que las soluciones locales resultan insuficientes.

## 12. Rediseño y refinamiento visual

Mejorar la apariencia de GeoRisk para alcanzar la calidad visual de una plataforma profesional de análisis geopolítico.

Mantener una identidad propia, coherente, sobria y funcional.

Trabajar sobre:

- Jerarquía visual.
- Tipografía.
- Espaciados.
- Sistema de colores.
- Iconografía.
- Estados interactivos.
- Legibilidad.
- Paneles laterales.
- Tarjetas informativas.
- Tablas.
- Gráficos.
- Leyendas.
- Controles cartográficos.
- Navegación entre secciones.
- Modo claro y oscuro.
- Diseño adaptable.
- Accesibilidad por teclado.
- Contraste.
- Compatibilidad táctil.

Reducir la saturación de controles visibles simultáneamente. Aplicar revelación progresiva de herramientas avanzadas.

Evitar animaciones decorativas permanentes, efectos costosos, exceso de transparencias y elementos que reduzcan la legibilidad.

El mapa debe continuar siendo el elemento principal del producto.

## 13. Centro de noticias

Mejorar la integración existente con GDELT.

Desarrollar, dentro de sus posibilidades:

- Agrupación temática.
- Eliminación de titulares duplicados.
- Filtros por período.
- Filtros por país.
- Identificación de medios y fechas.
- Agrupación de noticias relacionadas.
- Contexto geográfico.
- Indicadores de antigüedad de información.
- Estados de error y recuperación.
- Acceso a las publicaciones originales.

Evaluar nuevas fuentes únicamente cuando existan condiciones de acceso, fiabilidad y licencias adecuadas.

No etiquetar información como actual cuando provenga de una caché desactualizada.

Diferenciar noticias, acontecimientos confirmados, opiniones y análisis.

## 14. Modo docente y educativo

Expandir el quiz, la presentación y las herramientas docentes existentes.

Evaluar e implementar:

- Actividades por región.
- Actividades por período histórico.
- Ejercicios de identificación cartográfica.
- Comparación guiada de países.
- Preguntas de dificultad progresiva.
- Explicaciones de respuestas.
- Exámenes configurables.
- Revisión de errores.
- Materiales de estudio.
- Fichas imprimibles.
- Presentaciones temáticas.
- Guardado local de configuraciones docentes.
- Exportación de resultados.
- Modo de pantalla completa.

Crear recorridos educativos temáticos, por ejemplo:

- Independencias latinoamericanas.
- Primera Guerra Mundial.
- Segunda Guerra Mundial.
- Guerra Fría.
- Organizaciones internacionales.
- Sistemas políticos.
- Economía mundial.
- Demografía mundial.

Reutilizar datos y componentes existentes. No duplicar la enciclopedia dentro del módulo educativo.

## 15. Herramientas de investigación y personalización

Mejorar las funciones actuales de favoritos, notas y vistas guardadas.

Agregar progresivamente:

- Colecciones personalizadas de países.
- Marcadores de acontecimientos históricos.
- Escenarios comparativos guardados.
- Configuraciones de mapa reutilizables.
- Exportación e importación de preferencias.
- Informes de investigación.
- Exportación de datos seleccionados.
- Enlaces compartibles que restauren un contexto compatible.
- Historial de exploración con controles de privacidad.
- Panel configurable de indicadores.

Permitir al usuario eliminar sus datos locales y controlar qué información se conserva.

Priorizar soluciones locales sin necesidad de cuentas o servidores.

## 16. Calidad y actualización de datos

Diseñar una estrategia reproducible de enriquecimiento.

Evaluar fuentes como:

- Banco Mundial.
- Naciones Unidas.
- FMI.
- PNUD.
- SIPRI.
- UCDP.
- UN Comtrade.
- Fuentes estadísticas nacionales.
- Organismos internacionales especializados.
- Archivos históricos y académicos.

Comprobar licencias y condiciones de redistribución antes de incorporar datos.

Implementar o mejorar:

- Registro de procedencia.
- Fecha de observación.
- Fecha de actualización.
- Validación de unidades.
- Detección de inconsistencias.
- Normalización de códigos.
- Gestión de datos faltantes.
- Detección de valores extremos.
- Historial de cambios.
- Informes de cobertura por país y dimensión.
- Actualizaciones reproducibles.
- Protección frente a importaciones parciales.

No sobrescribir un dataset válido cuando una actualización externa falle.

No exponer informes internos sensibles. Evaluar la generación de un resumen público y liviano de calidad de datos que permita aprovechar los paneles de auditoría en producción.

## 17. Infraestructura futura

Evaluar posteriormente y por separado:

- API propia.
- Backend de actualización de datos.
- Búsqueda semántica.
- Base de datos.
- Sincronización entre dispositivos.
- Cuentas de usuario.
- Actualización automatizada de indicadores.
- Generación de informes en servidor.

Estas propuestas no autorizan una migración inmediata.

Preparar una justificación técnica, económica y operativa antes de adoptar infraestructura que altere la naturaleza estática de GeoRisk.

## 18. Validación obligatoria

Cada implementación debe incluir pruebas proporcionadas a su alcance.

Verificar, según corresponda:

- Pruebas unitarias.
- Integración.
- E2E.
- Seguridad.
- Presupuestos de rendimiento.
- Integridad de datos.
- Accesibilidad.
- Visualización móvil.
- Funcionamiento offline.
- Compatibilidad con la subruta de Pages.
- Comportamiento con Save-Data.
- Movimiento reducido.
- Cancelación de solicitudes.
- Recuperación ante errores.

Utilizar los comandos existentes, incluyendo cuando corresponda:

- npm test
- npm run validate:data
- npm run check:startup-budget
- npm run test:green-coding
- npm run test:e2e:critical
- npm run test:offline
- npm run test:browser-visual
- npm run build:prod
- npm run check:pages-artifact
- npm run check:security
- npm run release:check
- npm run release:status

No declarar una release válida basándose en resultados de otro SHA, informes antiguos o pruebas parciales.

No publicar ni etiquetar una versión sin autorización y sin cumplir los requisitos vigentes.

## 19. Metodología de ejecución

Dividir este programa en tareas concretas, pequeñas, comprobables y compatibles entre sí.

Clasificar cada tarea según:

- Valor para el usuario.
- Prioridad.
- Complejidad.
- Dependencias.
- Impacto sobre el rendimiento.
- Riesgo de regresión.
- Disponibilidad y calidad de datos.

Mantener un backlog actualizado y eliminar duplicaciones con el roadmap existente sin perder el historial.

En cada ciclo:

1. Seleccionar las tareas prioritarias compatibles con el alcance disponible.
2. Inspeccionar el código afectado.
3. Medir la situación inicial cuando corresponda.
4. Implementar las mejoras.
5. Escribir o actualizar pruebas.
6. Ejecutar las verificaciones.
7. Corregir regresiones.
8. Documentar los resultados.
9. Revisar el impacto sobre recursos.
10. Identificar el siguiente bloque de trabajo.

No considerar completada una funcionalidad si solamente existe una interfaz sin lógica, datos de demostración o componentes desconectados del producto.

## 20. Autonomía y primera etapa

Tomar decisiones técnicas razonables de forma autónoma dentro de las restricciones del proyecto.

No solicitar confirmación para cada refactorización menor, corrección de errores o mejora comprobable.

Solicitar autorización antes de cambios arquitectónicos irreversibles, servicios de pago, infraestructura externa o publicación.

Comenzar por la auditoría técnica, la estabilidad de la revisión actual, la optimización medible y las mejoras de calidad de datos.

En la primera ejecución no limitarse a crear documentación: completar al menos un conjunto coherente de mejoras reales y verificadas que sea viable dentro del entorno disponible.

No intentar ejecutar todas las etapas en un único cambio masivo.

Al finalizar cada ciclo, entregar un informe con:

- Funcionalidades implementadas.
- Archivos modificados.
- Errores corregidos.
- Datos incorporados y fuentes.
- Métricas antes y después.
- Pruebas ejecutadas y resultados.
- Limitaciones.
- Decisiones técnicas.
- Trabajo pendiente.
- Próxima etapa recomendada.

Actualizar la documentación y el changelog conforme a las políticas del repositorio.

El objetivo no es simplemente aumentar la cantidad de funcionalidades, sino construir una plataforma geopolítica sólida, rápida, verificable, completa, profesional y sostenible.