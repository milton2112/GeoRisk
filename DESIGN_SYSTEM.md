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

La personalización integral de temas, los interiores de fichas y gráficos y la revisión de informes impresos conservan su planificación por bloques. [Hoja de ruta](ROADMAP.md)
