# Análisis multidimensional · método 1

## Registro y alcance

El comparador histórico ya tenía cuatro indicadores WDI y tres comerciales. La nueva vista los combina por año común con el intercambio de mercancías. El radar aporta un contexto separado de fechas mixtas. Se reutiliza la red documental para el mismo conjunto de países. No se calculan combinaciones al arrancar.

`npm run audit:analytics` inventaría por indicador el identificador, concepto, unidad, edición, origen, licencia, periodicidad, método, restricciones y cobertura anual. Las fuentes locales son WDI y OMC vía WDI (CC BY 4.0). Consultar DATA_SOURCES.md. Observaciones publicadas pueden contener estimaciones. Para comprobar entradas del radar por perfil ejecutar `node scripts/auditRadarCoverage.js informe-nuevo.json 2020`.

| Dimensión | Serie anual | Unidad | Perfiles con serie | Disponibles en 2024 de 183 |
|---|---|---|---:|---:|
| Demografía | SP.POP.TOTL | personas | 175 | 175 |
| Economía | NY.GDP.MKTP.CD | USD corrientes | 174 | 165 |
| Economía | NY.GDP.PCAP.CD | USD corrientes por persona | 174 | 165 |
| Social | SP.DYN.LE00.IN | años al nacer | 175 | 175 |
| Comercio | TX.VAL.MRCH.CD.WT | USD corrientes | 173 | 173 |
| Comercio | TM.VAL.MRCH.CD.WT | USD corrientes | 173 | 173 |
| Comercio | MERCH.BALANCE | exportaciones menos importaciones en USD | 173 | 173 |
| Comercio | MERCH.TOTAL | exportaciones más importaciones en USD | 173 | 173 |

Se preservan las 183 fichas y la cobertura original. Los flujos omiten servicios. No se estima apertura con PIB de otra edición ni se homologa PIB nominal con volumen real o PPA. Tampoco se deriva densidad de superficies aproximadas. Los datos bilaterales de INDEC tienen perímetro y unidad propios. Se consultan en Red de vínculos con sus denominadores y perspectiva argentina. Las 11.731 menciones sin resolver quedan fuera de las métricas.

## Comparabilidad y representación

Se seleccionan de uno a cinco perfiles y una o más series. Cada tabla corresponde a un solo indicador. La compatibilidad requiere coincidir en concepto, unidad, moneda, año, ámbito territorial declarado, población de referencia, método y fuente. Una edición distinta se advierte. Los controles solo pueden comparar el ámbito declarado en la serie. No certifican continuidad de fronteras ni equivalencia de métodos nacionales. La lista de países elegibles y el conteo de resultados sobre el total elegido hacen visibles las exclusiones. Sin fecha o edición verificable no se transforma. Se distingue recurso ausente, serie ausente, año faltante, período inválido, base inexistente o no positiva, método incompatible y muestra insuficiente. Los ceros reales se conservan.

Para x final y b inicial se usan x − b, 100 × (x − b) / b e índice 100 × x / b. La anual exige b en el año anterior. Los cocientes exigen b positivo y excluyen saldo por su cambio de signo. No se interpola. Dos puntos no describen una tendencia estable. El dato original sigue visible. Cada barra usa la escala de su tabla, sin eje mixto. Con valores negativos se conserva la tabla sin barras.

El percentil descriptivo usa 100 × (rango medio − 1) / (n − 1) entre elegibles, con empates y n ≥ 3. Dos países solo darían extremos. Una muestra constante carece de separación. En [1,2,3] el valor 2 ocupa el percentil 50. Al agregar 10¹⁸ pasa a 33,33 por el cambio de universo. Ningún extremo se elimina. No se aplican puntuaciones estandarizadas o escalas logarítmicas a estos grupos pequeños.

## Observatorio y robustez

El cálculo original permanece en getCountryRiskRadarComponents. Se reutiliza evaluateRadarScenario. Los pesos de referencia en orden son 28, 18, 20, 18 y 35. Cada peso se divide por su suma positiva y el total ponderado se multiplica por 1,19 manteniendo el signo negativo del amortiguador diplomático y el intervalo 0–100. Se requieren las cinco dimensiones. El formulario experimental admite enteros de 0 a 100. No se altera la referencia. Diferencia = experimento − referencia.

La referencia se reprodujo en los 32 radares completos. Al poner el peso de personal en cero, Argentina cambió de 55,96 a 52,49, Brasil de 38,08 a 29,55, Francia de 36,17 a 27,97, Alemania de 32,56 a 23,87, EE. UU. de 51,23 a 43,47 y China de 54,35 a 46,67. Andorra siguió incompleta. Se renormalizan los demás pesos, así que el cambio no aísla un efecto causal. Los recuentos históricos reflejan también curaduría. El radar no predice acontecimientos.

RISK-01 mantiene 150 ausencias de personal activo y 32 recuentos de 33 sin año verificable. Estrés económico disponible en 166 fichas. Hay 16 inflaciones estimadas excluidas, una ausente y nueve ausencias de PIB por habitante, con superposición. Se distinguen efectivos regulares, reservas, fuerzas totales, plazas, gasto y equipo. Ninguno reemplaza al personal activo. No se altera el dato canadiense por coincidencia aproximada. Las puntuaciones calculables no certifican comparabilidad temporal.

## Asociación descriptiva de auditoría

Fuera de la interfaz, Spearman usa rangos medios y pares completos del mismo año. El mínimo operativo de 30 evita publicar coeficientes de grupos muy pequeños. No garantiza representatividad ni significación. Sin dispersión o con datos no finitos se omite. Para PIB por habitante y esperanza de vida en 2024 se incluyeron 165 de 183, con 18 exclusiones y ρ = 0,90082. Sin empates, se verificó independientemente con 1 − 6Σd² / [n(n² − 1)]. Las ediciones son febrero y noviembre de 2026. El resultado depende de cobertura, datos agregados y año. No implica causalidad. Los cinco países del panel no alcanzan el mínimo.

## Persistencia, pruebas y coste

El contexto analytics v1 contiene códigos, indicadores, año, base, método y pesos. Al restaurar se avisa del carácter dinámico de los datos. El JSON v1 conserva resultados, entradas, universo, radar y metadatos. CSV protege fórmulas y repite el contexto por fila. Se excluyen notas y enlaces públicos. No hay migración de versión. La alternativa textual funciona sin mapa. Se descartó proyectar percentiles de cinco países en capas mundiales con otro universo.

`npm run test:analytics` verifica aritmética, persistencia, errores, comparación, investigación y uso offline tras consulta en ambos prefijos. En el primer intento de recarga faltó esperar el arranque bajo control del worker. Se añadió esa precondición. Al añadir ayuda se detectó una selección ambigua del desplegable, corregida apuntando al formulario. Sin cambios de plazos.

Windows, Chrome 159, 200 % nativo, ahorro de datos y movimiento reducido. Para comprobar si el coste permanece acotado, se midieron una sesión fría y 30 reaperturas con cinco países, ocho indicadores, percentiles, cambio de año, JSON y restauración. Arranque del panel con dos países en 243,7 ms y 11 recursos de 108.970 B decodificados, 19.023 propios. Mediana de reapertura 86,5 ms (72,5–101,2). Medianas en ms de alta del quinto país 46,4, selección de indicadores 27,9, percentil 24,8, año 22,8, exportación 99,4 y restauración 83,7. Incluyen automatización y actualización visual. Sin tareas largas observadas en esta serie. El ensayo sintético de 165 pares para Spearman dio 0,086–0,120 ms por cálculo en siete lotes de cien. No se justifica un worker adicional.

Tras GC de diagnóstico los 31 cierres conservaron 5.626 nodos y 151 escuchadores, sin workers de página ni solicitudes pendientes. Heap de 4.015.296 a 4.282.996 B. En la red de 10A el recorrido completo pasó de 4.218.080 a 4.723.924 B. La desaceleración es compatible con calentamiento, sin descartar retención. La memoria gráfica no se aisló. PERF-01 sigue abierto.

El control de 31 aperturas de red sin ficha ni exportación pasó de 4.015.492 a 4.268.764 B, con 5.625 nodos y 151 escuchadores. La variante completa mantuvo 7.146 nodos y 154 escuchadores. Se excluyeron dos acciones juntas, por lo que no puede atribuirse la diferencia a una en particular. En las últimas diez reaperturas el crecimiento fue de 15.604 B en la red completa y 7.188 B en análisis. Se conservan ambas variantes y los registros previos.
