# GeoRisk Data Sources

## Base principal

- `data/countries_full.json`: dataset consolidado del proyecto.
- `data/world_countries.geo.json`: geometria politica completa.
- `data/world_countries_simplified.geo.json`: geometria simplificada para vistas mas livianas.

## Fuentes locales curadas

- `data/raw/history.json`
- `data/raw/politics.json`
- `data/raw/religion.json`
- `data/raw/inflation.json`

## Conflictos suplementarios

- `data/conflict_details.generated.json`
  Detalle enriquecido desde Wikipedia para conflictos con infobox compatible.

- `data/conflict_dyadic_summary.json`
  Resumen auxiliar generado desde `Dyadic_v25_1.xlsx` del UCDP.
  Se conserva como fuente complementaria segura para:
  - rangos de años,
  - lados enfrentados,
  - region,
  - localizacion agregada por `conflict_id`.

- `GEDEvent_v25_1.xlsx`
  Revisado a nivel estructural, pero no integrado todavia en el pipeline principal.
  Ese archivo trabaja a nivel evento y con mucho mas volumen, asi que necesita una ingesta dedicada para no mezclar eventos tacticos con guerras canonicas ni castigar el rendimiento.

## Integraciones y criterios

- Series del ciclo 3: se reutilizan los CSV locales de World Development Indicators `population.csv`, `worldbank_gdp.csv` y `gdp_per_capita.csv`, con fecha de fuente 2026-02-24. Se filtran códigos presentes en GeoRisk y se conserva cada par año/valor válido. Solo se reorganizan los datos por perfil. Los indicadores de PBI usan dólares corrientes, con unidad por persona para PBI per cápita. Estos archivos no aportan una distinción anual fiable de observado frente a estimado. `reports/country-series-coverage.json` mide cobertura y procedencia por sección para mantenimiento interno. [SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL) · [NY.GDP.MKTP.CD](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) · [NY.GDP.PCAP.CD](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD) · [Licencia CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- Inflacion: prioriza serie local consolidada con base del Banco Mundial.
- Historia, politica, religion y conflictos: mezcla de base local mas curaduria manual del proyecto.
- Simbolos: assets locales en `assets/flags` y `assets/coats` con fallback visual cuando falta SVG real.
- El explorador de relaciones usa `politics.organizations`, `politics.rivals`, `politics.relations` y los vínculos territoriales del runtime. La ficha expone el linaje de las secciones Política y Relaciones. Fechas de ingreso o salida solo cuando están en el registro. La evidencia disponible es mayormente por sección y sigue pendiente la comprobación por vínculo de la vigencia, el alcance y las alianzas formales.
- Caso de curaduría para `REL-01`: el override de Argentina en `scripts/buildDataset.js` incluye BRICS en `blocs`. La presidencia brasileña documenta una invitación cursada en 2023 que Argentina declinó. Al curar, trasladar el dato al contexto de invitaciones y distinguirlo de una membresía vigente. Regenerar y probar las vistas derivadas con la misma fuente. [Preguntas frecuentes de la presidencia brasileña de BRICS](https://brics.br/en/about-the-brics/frequently-asked-questions-about-the-brics)

### Discrepancias WDI de 2024

La auditoría compara `NY.GDP.MKTP.CD / SP.POP.TOTL` con `NY.GDP.PCAP.CD`. La definición oficial usa el PBI dividido por la población de mitad de año. Los CSV locales del 24 de febrero de 2026 se contrastaron con el servicio WDI actualizado el 11 de noviembre de 2026. La población coincide en los tres casos y el PBI agregado y el PBI por persona cambiaron levemente. Las nueve filas consultadas no traen notas de observación. Las diferencias se mantienen, con denominadores implícitos distintos de la población publicada. El contraste deja abierta la causa metodológica, poblacional o territorial. Conservar las observaciones originales.

| Perfil | Población WDI | Población implícita del CSV, aprox. | Desvío CSV | Desvío API |
| --- | ---: | ---: | ---: | ---: |
| Chipre | 1.358.282 | 973.115 | 28,3569 % | 28,3569 % |
| Tanzania | 68.560.157 | 66.439.101 | 3,0937 % | 3,0937 % |
| Ucrania | 37.860.221 | 35.391.449 | 6,5208 % | 6,5127 % |

[Definición del PBI per cápita](https://databank.worldbank.org/metadataglossary/all/series/page/69) · [PBI](https://api.worldbank.org/v2/country/CYP;TZA;UKR/indicator/NY.GDP.MKTP.CD?date=2024&format=json&footnote=y) · [Población](https://api.worldbank.org/v2/country/CYP;TZA;UKR/indicator/SP.POP.TOTL?date=2024&format=json&footnote=y) · [PBI per cápita](https://api.worldbank.org/v2/country/CYP;TZA;UKR/indicator/NY.GDP.PCAP.CD?date=2024&format=json&footnote=y)

## Estado actual

- El proyecto cuenta con validacion local del dataset via `scripts/validateDataset.js`.
- El build principal del dataset se realiza con `scripts/buildDataset.js`.
- La aplicacion muestra dentro de la UI un resumen de calidad y origen de datos por pais.
