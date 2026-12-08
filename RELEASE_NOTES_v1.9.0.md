# GeoRisk 1.9.0

## Cambios desde 1.8.0

- **Series históricas.** Compará hasta cinco países con valores observados, variación interanual, crecimiento acumulado, índice base 100 y brechas respecto del primer país. Se incorpora esperanza de vida al nacer en 175 perfiles. Las series conservan los huecos, las unidades y las fuentes.
- **Comercio y relaciones.** Explorá exportaciones e importaciones de mercancías y su saldo, con series WDI/OMC de 2015 a 2025. La vista bilateral presenta dos años de operaciones Argentina–Brasil desde la perspectiva argentina de INDEC. La curaduría incluye 27 membresías vigentes de la Unión Europea y la membresía histórica del Reino Unido.
- **Investigación local.** Organizá colecciones y notas vinculadas, conservá comparaciones estadísticas, históricas, bilaterales y comerciales y recuperá escenarios experimentales del radar. El intercambio JSON valida la estructura y permite revisar el contenido antes de crear o reemplazar una investigación.
- **Informes.** Elegí países, indicadores, períodos y secciones. Revisá tablas y gráficos en la vista previa, imprimí a PDF desde el navegador o exportá los datos a CSV. Las configuraciones se guardan y se intercambian por JSON. Las notas privadas requieren una selección expresa para incluirlas en un informe o exportación que admita notas.
- **Panel y Atlas.** Fijá accesos a investigaciones, referencias, comparaciones e informes. Los contextos guardados del Atlas conservan filtros, recorridos y comparaciones temporales. Investigación puede abrir desde el aviso de fallo de Cesium. El acceso offline usa los recursos consultados y conservados en la caché.

## Limitaciones conocidas

- **DATA-01.** Quedan 22 archivos divergentes y 1.482 diferencias frente a la base curada. La regla de Joybar se ensayó en dos reconstrucciones aisladas y sigue pendiente de incorporación al generador.
- **MAP-01 y MAP-02.** El renderizado con SwiftShader puede mostrar baja fluidez y tareas largas. Sigue abierta la atribución interna de las tareas y queda pendiente el acceso liviano integral a buscador, enciclopedia y comparador.
- **Cobertura.** El radar completo cubre 32 de 183 perfiles y el componente económico, 166. La evidencia bilateral directa sigue siendo parcial. El Atlas usa límites contemporáneos como referencia y la cartografía histórica queda pendiente.
- **Portabilidad y presentación.** Los enlaces públicos de contexto siguen pendientes. En inglés, las tablas de informes pueden mostrar el separador de miles en los años. El JSON guarda configuraciones y referencias. Los valores se recalculan con los datos disponibles al abrir una nueva vista previa.

[Guía de usuario](USER_GUIDE.md) · [Changelog](CHANGELOG.md) · [Documentación técnica](TECHNICAL.md) · [Fuentes](DATA_SOURCES.md)
