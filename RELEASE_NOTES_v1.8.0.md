# GeoRisk 1.8.0

## Cambios desde 1.7.0

- **Búsqueda.** Editá, combiná o restablecé filtros de población, PBI, PBI per cápita y año de formación desde los resultados. Los filtros conservan las facetas interpretadas de la consulta.
- **Atlas histórico.** Avanzá o retrocedé por año, década o siglo y recorré los resultados filtrados desde sus fichas. Consultá la precisión de las fechas, cuatro entidades históricas y tres recorridos con contexto y fuentes. Los recorridos cubren la independencia de Estados Unidos, la Revolución de Mayo e independencia argentina y el paso de la RDA a la reunificación alemana.
- **Radar y ponderaciones.** Consultá componentes calculables, requisitos, año documentado y procedencia. Probá distintos pesos, normalizalos a 100, compará ambos totales cuando la ficha tiene cobertura completa y restablecé los pesos originales.
- **Comparación bilateral.** Abrí dos países desde el comparador o desde **Relaciones**. Revisá sus diferencias económicas y demográficas, las organizaciones registradas y la evidencia directa disponible. Podés navegar a ambas fichas, al Atlas con filtro de país y al comparador estadístico.
- **Datos y estabilidad.** Nueva Zelanda incorpora el recuento oficial de personal militar regular y su fecha. La reconstrucción conserva el alias curado de Goląb, su país y el vínculo con El Diluvio. Los refrescos de una ficha conservan las series en curso o cargadas, el período seleccionado y el foco. El control de comparación de períodos mantiene su ancho en móvil.
- **Seguridad.** La candidata incorpora DOMPurify 3.5.1 en el motor Cesium local. [CVE-2026-144292](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j)

## Límites conocidos

- El radar completo cubre **32 de 183 perfiles** y el componente económico, **166 de 183**. Los años de observación difieren según la fuente. Los escenarios experimentales mantienen estos requisitos de cobertura.
- La evidencia directa inicial comprende tres registros de Argentina–Brasil. Las membresías dependen de los registros de cada ficha. La cobertura de acuerdos, comercio, alianzas y disputas sigue siendo limitada.
- **DATA-01 sigue abierto.** Dos reconstrucciones aisladas coincidieron salvo un timestamp. Quedan **29 archivos** con diferencias frente a la base curada. Las fichas del Atlas describen las entidades históricas y el mapa usa límites contemporáneos. La capa de geometrías históricas está pendiente.
- Chromium Linux con SwiftShader mostró baja fluidez y tareas largas durante el movimiento. En Windows, un pico intermitente se localizó en el arranque síncrono del visor Cesium. La atribución interna sigue pendiente.
- El modo offline depende de los recursos guardados. Noticias, imaginería externa y fichas o secciones aún no consultadas pueden requerir conexión.

[Guía de usuario](USER_GUIDE.md) · [Changelog](CHANGELOG.md) · [Documentación técnica](TECHNICAL.md) · [Fuentes de datos](DATA_SOURCES.md)
