# Sistema visual de GeoRisk

El shell de 7A reúne la navegación y la búsqueda sobre la superficie cartográfica. En escritorio conserva las capas y rankings a los lados. En pantallas de hasta 820 px, una grilla mantiene la navegación principal arriba y deja los controles del mapa y de la ficha en la franja inferior. La grilla reserva más espacio para Herramientas y permite que la etiqueta se ajuste al tamaño del texto. El menú usa el mismo marcado en todos los tamaños.

## Materiales de 8C

El acceso se ubica dentro del espacio docente. Las tarjetas de plantilla indican formato, duración y referencias disponibles. Se reutilizan diálogo, foco, botones y avisos de estado. Al mover una sección, el foco vuelve al control de la sección desplazada. La cronología ofrece lugar y precisión en texto. El gráfico SVG se acompaña de una tabla. La impresión usa las páginas con numeración de los informes y evita dividir paradas y ejercicios cuando caben en una página. Las vistas de estudiante y de respuestas se construyen por separado. Comprobar con teclado, zoom nativo al 200 %, tema claro y oscuro y sin mapa.

## Espacio docente

La biblioteca abre en el diálogo de Aprender. Las tarjetas indican disponibilidad y objetivos. Los controles de orden identifican la posición y devuelven el foco al elemento movido. Los avisos explican cómo ajustar una selección imposible. El planificador hereda el tema del centro y distribuye botones en varias filas cuando falta ancho. La presentación muestra posición y navegación manual. Cada pregunta se construye sin el bloque de soluciones. La impresión reutiliza la portada de informes y oculta los controles. Las comprobaciones automáticas de teclado y reflujo deben complementarse con lector y teclado virtual reales.

## Navegación y componentes

- **GeoRisk** vuelve a la exploración y conserva el país seleccionado durante la sesión cartográfica. Atlas e Investigación abren sus diálogos existentes.
- **Herramientas** reúne Enciclopedia, Comparador, Comercio, Relaciones, Observatorio, Rankings, Quiz y Noticias. Enciclopedia, Comercio y Relaciones reutilizan la ficha seleccionada. Comercio abre la comparación comercial si ya hay dos países en el comparador. Las opciones que necesitan una selección orientan al buscador cuando falta un país.
- El desplegable usa `details` y `summary`. Enter activa el control, Escape cierra el desplegable y devuelve el foco al resumen. Los diálogos existentes aíslan el shell y restauran el foco al cerrarse.
- **Iniciar sin mapa** abre el mismo shell bajo `?view=data`. El iniciador omite la importación y la vista utiliza el índice y las cargas diferidas existentes. Cuando falla el arranque cartográfico, el flujo de recuperación ofrece recargar y prepara las herramientas de consulta si se pueden descargar.
- El indicador de conexión distingue la consulta sin mapa de la pérdida de conectividad. La disponibilidad offline depende del caché instalado y de los recursos visitados. Las fichas y las series conservan sus propios estados de carga, error y dato faltante.

## Variables y estados

`style.css` concentra las propiedades del shell. `style-polish.css` contiene los ajustes de ancho, menú, conexiones y paneles que se aplican sobre los componentes existentes. El contenido usa las fuentes del sistema.

| Variable | Valor | Uso |
| --- | --- | --- |
| `--workspace-surface` | `#0c1c29` | Superficie de la barra y el desplegable |
| `--workspace-text` | `#e9f3f6` | Texto del shell |
| `--workspace-focus` | `#a7f3d0` | Foco visible e identidad de GeoRisk |
| `--workspace-radius` | `8px` | Bordes redondeados de controles y avisos |
| `--workspace-bar` | `48px` más área segura | Altura de la franja y referencia para los paneles |

Los controles principales tienen 44 px de altura mínima. La capa visual del shell carece de animaciones propias. La navegación reposiciona controles HTML por CSS y conserva las dimensiones del canvas. Las reglas de renderizado, calidad adaptativa, Save-Data y movimiento reducido siguen a cargo de los módulos existentes.

## Herramientas del bloque 7B

- **Mapa** agrupa zoom, norte, vista mundial y rotación en Cámara. Cada capa temática acerca su leyenda a la selección. Las muestras de color acompañan etiquetas de texto y el resumen explica cobertura y procedencia cuando hay metadatos. Los controles 2D/3D conservan sus estados operativos y las dimensiones del canvas dependen del espacio disponible.
- **Ficha** presenta la identidad y las acciones principales antes del índice de secciones. Los indicadores breves muestran sus unidades y aclaran cuando falta un año común. Las secciones extensas conservan su apertura bajo demanda.
- **Series y comercio** comparten ejes, unidades, trazos diferenciados, eje cero cuando corresponde y la tabla con encabezados semánticos dentro de un contenedor desplazable. Las etiquetas HTML conservan su tamaño cuando el gráfico se ajusta al ancho disponible. Los períodos sin datos abren un hueco en la línea. Las notas distinguen fuente, perspectiva del informante y cobertura. Los años calendario se escriben sin agrupación de miles.
- Los tokens `--tool-*` de `style-polish.css` derivan de las superficies y el foco del shell. Los botones principales mantienen 44 px de altura. Atlas y observatorio reutilizan estas convenciones para precisión cronológica, cobertura y estados del cálculo.

## Investigación, apariencia y enlaces de 7C

- La cabecera de la biblioteca reúne el selector, el título y los recuentos del proyecto activo. Los accesos fijados se cargan al abrir el panel y se ordenan con controles explícitos. Los informes se ofrecen antes de las secciones de contenido.
- El constructor usa grupos con leyenda para identificación, selección y contenido. La vista previa recibe el foco al terminar y conserva las tablas semánticas. La hoja de impresión nativa usa A4, contraste sobre blanco, encabezados de tabla repetibles y numeración de página.
- Apariencia usa las superficies, texto, focos y trazos de los tokens `--workspace-*`, `--tool-*` y `--series-*`. Oscura conserva la presentación anterior. Clara usa superficies claras y tinta propia. Del sistema responde al cambio del sistema operativo si es la opción elegida. Las capas geográficas mantienen su significado.
- La revisión toma WCAG 2.2 AA como objetivo. Los controles principales tienen 44 px y las verificaciones específicas se registran por recorrido. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Progreso](DEVELOPMENT_PROGRESS.md).

## Revisión educativa 2.1.0

Comprobar el regreso desde la consulta al editor, el foco al cerrar diálogos y la lectura en una columna con zoom nativo al 200 %. Mantener la alternativa textual a la localización y separar la vista del alumno de la clave de respuestas en A4 y Carta.
