# Sistema visual de GeoRisk

El shell de 7A reúne la navegación y la búsqueda sobre la superficie cartográfica. En escritorio conserva las capas y rankings a los lados. En pantallas de hasta 820 px, una grilla mantiene la navegación principal arriba y deja los controles del mapa y de la ficha en la franja inferior. La grilla reserva más espacio para Herramientas y permite que la etiqueta se ajuste al tamaño del texto. El menú usa el mismo marcado en todos los tamaños.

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

La personalización integral de temas y la revisión de Investigación e informes impresos quedan en la planificación de 7C. [Hoja de ruta](ROADMAP.md)
