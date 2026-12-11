# GeoRisk 2.0.0

## Cambios desde 1.9.0

- **Navegación y mapa.** Abrí Atlas e Investigación desde la barra principal y encontrá las demás vistas en Herramientas. Los controles de cámara y las leyendas se agrupan por su función. Las capas distinguen un dato faltante de un valor cero.
- **Consulta sin mapa.** Podés iniciar con `?view=data` para usar el buscador, fichas, comparaciones e investigaciones sin cargar Cesium. Si el renderizado falla en una sesión activa, podés continuar con el contexto de consulta o reintentar el visor.
- **Fichas, series y comercio.** Las fichas acercan la identidad y las acciones principales. Los gráficos y tablas muestran unidades, fuentes y períodos faltantes. Los años calendario conservan el mismo formato numérico en español e inglés.
- **Investigación e informes.** La biblioteca destaca el proyecto activo y sus contenidos. El constructor organiza selección, secciones, vista previa, CSV y configuración JSON. La impresión nativa genera PDF con texto seleccionable. Cada generación solicita un permiso nuevo para incluir notas privadas.
- **Apariencia y enlaces.** Elegí tema claro, oscuro o del sistema. Los enlaces públicos restauran países, comparaciones, series, capas o filtros del Atlas dentro de un esquema acotado a parámetros públicos. La biblioteca local conserva sus proyectos al abrirlos.
- **Curaduría reproducible.** Se conserva la regla de Joybar y se corrigen cuatro años sintéticos de Khaz Oruzgan. La reconstrucción comparable utiliza el checkout completo, con sus símbolos.

## Compatibilidad y límites

- Los proyectos, notas, preferencias y configuraciones guardadas en 1.9.0 conservan sus formatos. El service worker actualiza las cachés de la aplicación por separado. La disponibilidad offline depende de los recursos instalados o consultados previamente.
- MAP-01 sigue abierto. En el gate anterior, SwiftShader registró 4,42 FPS en escritorio y 1,26 FPS en móvil emulado. Sigue pendiente atribuir las tareas largas y estudiar la memoria retenida con el mapa activo en PERF-01. MAP-02 mantiene el seguimiento de cobertura offline por recurso.
- DATA-01 mantiene 22 archivos y 1.478 campos divergentes. El radar completo cubre 32 de 183 perfiles. La evidencia bilateral sigue siendo parcial y el Atlas usa límites contemporáneos como referencia.
- La accesibilidad se evaluó mediante recorridos de teclado, foco, contraste focalizado, reflujo y tamaños táctiles. El alcance y las limitaciones de la verificación con tecnologías de asistencia constan en el registro de progreso.

[Guía de usuario](USER_GUIDE.md) · [Changelog](CHANGELOG.md) · [Documentación técnica](TECHNICAL.md) · [Registro de trabajo](DEVELOPMENT_PROGRESS.md)
