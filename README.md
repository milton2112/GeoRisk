# GeoRisk

GeoRisk es una aplicación interactiva de geopolítica y análisis comparado de países, con mapa `2D/3D`, ficha enciclopédica, rankings globales, comparador, timeline histórico, conflictos, relaciones internacionales, noticias y quiz educativo.

## Estado actual

La base del proyecto ya incluye:

- mapa `3D` sobre globo y modo `2D`
- buscador semántico
- capas temáticas
- ficha modal grande por país
- comparador entre países
- hub de noticias
- quiz educativo
- dataset curado y validado localmente

## Versionado

Este proyecto usa versionado semántico:

- `MAJOR`: cambios grandes o incompatibles
- `MINOR`: nuevas funciones importantes sin romper compatibilidad
- `PATCH`: correcciones, pulido y ajustes menores

Ejemplos:

- `v1.4.1` = fixes o pulido chico
- `v1.5.0` = nuevas funciones importantes
- `v2.0.0` = cambio mayor de arquitectura o experiencia

## Historial reciente

- `v2.0.0` · navegación integrada, consulta sin mapa, investigación, informes y contextos compartibles. [Notas de lanzamiento](RELEASE_NOTES_v2.0.0.md) · [Guía de usuario](USER_GUIDE.md)
- `v1.9.0` · comparación histórica y comercial, investigaciones locales e informes. [Notas de lanzamiento](RELEASE_NOTES_v1.9.0.md) · [Guía de usuario](USER_GUIDE.md)
- `v1.8.0` · consolidación de los bloques 5A, 5B y 5C. [Notas de lanzamiento](RELEASE_NOTES_v1.8.0.md)
- `v1.7.0` · versión estable publicada. [Notas de lanzamiento](RELEASE_NOTES_v1.7.0.md)
- `v1.4.0`
  - curaduría fuerte del dataset y validación automática
  - mejora de ficha modal, comparador y hub de noticias
  - pulido del mapa 2D/3D, capas temáticas y buscador
  - reorganización visual de paneles y hubs
  - mejora de trazabilidad, calidad y estructura del proyecto

## Scripts útiles

Antes del primer build o test, ejecutar `npm run security:setup` para instalar el scanner de secretos con descarga verificada. Luego `npm run check:security` revisa archivos actuales y `npm run audit:security:history` incluye el historial completo. El pre-push, el build y la puerta de release aplican estos controles. Detalles y limites en `SECURITY.md`.

`npm run audit:dependencies` consulta avisos conocidos de todas las dependencias (tambien dev/optional) y bloquea release/CI si encuentra vulnerabilidades o no logra completar la consulta. Las exportaciones usan librerias locales fijadas y verificadas por SRI; `npm run build:export-libs` regenera sus assets tras una actualizacion de versiones. El build verifica esos archivos, sin cargarlos al inicio ni agregarlos al precache.

- `npm run build:data`
  - regenera `data/countries_full.json`

- `npm run build:indexes`
  - genera indices livianos de conflictos, timeline, busqueda, pesos por pais y shards de detalle

- `npm run fix:conflicts:batches`
  - aplica tandas seguras de curaduria estructural de conflictos y regenera auditoria e indices

- `npm run validate:data`
  - valida consistencia del dataset curado

## Archivos clave

- [index.html](C:/Users/deren/OneDrive/Escritorio/Cursos/geo-risk/index.html)
- [script.js](C:/Users/deren/OneDrive/Escritorio/Cursos/geo-risk/script.js)
- [style.css](C:/Users/deren/OneDrive/Escritorio/Cursos/geo-risk/style.css)
- [scripts/buildDataset.js](C:/Users/deren/OneDrive/Escritorio/Cursos/geo-risk/scripts/buildDataset.js)
- [scripts/buildDataIndexes.js](C:/Users/deren/OneDrive/Escritorio/Cursos/geo-risk/scripts/buildDataIndexes.js)
- [scripts/validateDataset.js](C:/Users/deren/OneDrive/Escritorio/Cursos/geo-risk/scripts/validateDataset.js)
- [CHANGELOG.md](C:/Users/deren/OneDrive/Escritorio/Cursos/geo-risk/CHANGELOG.md)

## Datos livianos y produccion

La app mantiene indices publicos compactos para arranque y busqueda:

- `data/countries_index.json`
- `data/conflicts_index.json`
- `data/timeline_index.json`
- `data/search_index.json`
- `data/country_weights.json`
- `data/conflicts/details_index.json`

`npm run build:prod` genera `dist/public` con la lista de archivos de `scripts/lib/public-assets.js`. Excluye los datos internos, los reportes de auditoría y los datasets completos. El workflow de GitHub Actions valida esa salida y la publica en Pages desde `main` cuando pasa el gate.

## Próximos pasos recomendados

- profundizar conflictos y timeline histórico
- seguir refinando rendimiento 2D/3D
- ampliar fuentes, símbolos y curaduría fina
- profesionalizar exportación, presentación y documentación
