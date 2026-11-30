# GeoRisk 1.7.0

## Cambios desde la versión publicada 1.6.303

- **Búsqueda y rankings.** Combiná consultas naturales con condiciones de población, PBI, PBI per cápita y año de formación. El buscador muestra los filtros que interpretó. El ranking calcula una vez cada puntuación y reutiliza la membresía cuando se filtra por organización.
- **Atlas histórico.** Explorá el catálogo global y compará años, décadas, siglos o rangos con los mismos filtros. El detalle enlaza las fichas y fuentes disponibles. El mapa conserva las referencias geográficas actuales.
- **Series históricas y comparador.** Economía ofrece población, PBI nominal y PBI per cápita del Banco Mundial con gráfico, tabla y años faltantes. El comparador de hasta cinco países muestra brechas frente al país de referencia y descarga un CSV con población, PBI per cápita, unidades y procedencia.
- **Relaciones internacionales.** Desde la ficha de un país, filtrá vínculos, consultá organizaciones registradas en dos fichas y seleccioná un país vinculado en el mapa.
- **Observatorio y radar.** Consultá las dimensiones descriptivas, los componentes del radar, sus fórmulas, ponderaciones y cobertura. Los campos insuficientes se distinguen de observaciones con valor cero.
- **Mapa y carga.** GeoRisk sirve 45 archivos del subconjunto cartográfico de Cesium junto con el sitio. Los recursos utilizados pueden guardarse en la caché de runtime. Las series y el Atlas se cargan bajo demanda.

## Límites conocidos

- La evidencia de relaciones está principalmente documentada por sección. La coincidencia de una organización describe los registros de catálogo y carece de validación de vigencia conjunta. El registro de Argentina y BRICS requiere distinguir invitación de pertenencia.
- La referencia temporal y la cobertura cambian entre campos. El radar requiere sus cinco entradas para calcular un total. El Atlas cuenta registros del catálogo. Las series WDI conservan los valores originales, incluidas las discrepancias de Chipre, Tanzania y Ucrania de 2024.
- El modo offline depende de los recursos guardados. El motor necesita red o caché HTTP del navegador. La imaginería, otros recursos auxiliares, las noticias y el material aún no consultado pueden requerir conexión.

La guía describe los accesos desde la interfaz y el changelog conserva el detalle de los cuatro ciclos. [Guía de usuario](USER_GUIDE.md) · [Changelog](CHANGELOG.md) · [Documentación técnica](TECHNICAL.md)
