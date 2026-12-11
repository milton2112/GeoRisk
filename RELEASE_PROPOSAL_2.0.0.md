# Propuesta de consolidación de GeoRisk 2.0.0

La propuesta reúne los ciclos 7A, 7B y 7C del [PR acumulado #47](https://github.com/milton2112/GeoRisk/pull/47). El proyecto sigue publicado como 1.9.0. La convención de GeoRisk admite una versión mayor por un cambio de alcance amplio. Los flujos compatibles preservados también permiten un incremento menor. La decisión de numeración queda para el inicio de la preparación formal de la release.

La revisión de producto `60e9ef877dd0d2200daf14de643d6a42fc65e07f` aprobó los gates de Windows y Chromium Linux con 27 recorridos y 10 controles de artefactos por entorno. La numeración, los metadatos y la validación de la eventual revisión de publicación siguen pendientes. [Gate remoto](https://github.com/milton2112/GeoRisk/actions/runs/48662436261) · [Estado del ciclo 7C](DEVELOPMENT_PROGRESS.md#ciclo-7c--investigación-apariencia-y-contexto-público).

## Notas de lanzamiento propuestas

- La navegación reúne mapa, Atlas, Investigación y búsqueda en el mismo espacio. Las fichas acercan la identidad, los indicadores, las fuentes y las acciones principales.
- Comparación y comercio presentan series con ejes legibles, unidades, referencias y tablas. El mapa distingue falta de datos de valores bajos y permite continuar la consulta tras un fallo del visor.
- Investigación muestra el proyecto activo y sus contenidos. El constructor organiza la vista previa, el PDF nativo, el CSV y la configuración JSON. La inclusión de notas privadas se autoriza por generación.
- La apariencia puede ser clara, oscura o seguir al sistema. Los enlaces públicos permiten recuperar un contexto permitido de consulta, con opciones de país, capa, comparación, series y Atlas.
- La curaduría corrigió cuatro años sintéticos de Khaz Oruzgan. La base comparable de generación registra 22 archivos y 1.478 diferencias frente a los datos curados. [Fuente del año](https://www.awm.gov.au/visit/exhibitions/against-all-odds/troy-simmonds).

## Compatibilidad y límites

El esquema de biblioteca sigue en la versión 2 con migración existente y límite de 384 KiB. Se conservan el despliegue estático, los mecanismos offline y de exportación, y la consulta bajo `/GeoRisk/`. Solo se pueden consultar offline los recursos disponibles en el caché correspondiente. La cartografía histórica y análisis de rendimiento bajo SwiftShader siguen abiertos. La revisión de accesibilidad se acota a los recorridos comprobados en el [registro de progreso](DEVELOPMENT_PROGRESS.md).

## Integración y publicación

1. Revisar el [PR #47](https://github.com/milton2112/GeoRisk/pull/47) como único acumulado. Los PR #45 y #46 documentan etapas incluidas en él.
2. Resolver la numeración y las limitaciones que se aceptarán para la release. Revisar cobertura manual de accesibilidad y conservar los seguimientos de DATA-01, MAP-01, MAP-02 y PERF-01.
3. En el ciclo de preparación autorizado, sincronizar versión, metadatos, caché y notas con el comando oficial. Congelar las entradas públicas.
4. Ejecutar el gate completo de Windows y el protegido de Chromium Linux sobre la nueva revisión. Verificar SHA, huella, artefactos, los 27 recorridos, Pages y offline.
5. Tras autorizar la integración, verificar el gate de `main` y el despliegue. Usar el procedimiento oficial para la etiqueta y conservar las versiones estables anteriores.
