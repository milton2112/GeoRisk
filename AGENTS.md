# GeoRisk: reglas permanentes de trabajo

Todos los cambios deben responder a los criterios de green coding definidos en
`GREEN_CODING.md`. Leer tambien `CONTRIBUTING_INTERNAL.md` antes de implementar.

- Justificar el trabajo que se agrega: utilidad para el usuario, costo en CPU/GPU,
  red, memoria y almacenamiento. Preferir no ejecutar ni descargar lo innecesario.
- Respetar ahorro de datos, visibilidad y movimiento reducido; conservar accesibilidad,
  seguridad, exactitud de los datos, offline y compatibilidad con equipos modestos.
- Evitar precalculos especulativos, polling sin ciclo de vida, caches sin limite y
  nuevas dependencias cuando bastan las APIs y modulos existentes.
- Agregar pruebas proporcionadas. Usar comprobaciones pequenas durante la edicion
  y la puerta completa `npm run release:check` al cerrar una release. No reducir
  cobertura ni relajar presupuestos para conseguir resultados verdes.
- Documentar en el changelog el beneficio esperado, la evidencia y cualquier costo
  o limitacion. Comparar escenarios equivalentes; no afirmar ahorro energetico o
  de CO2 a partir de bytes, FPS o tiempos sin medicion/modelo validado.
- Conservar trabajo ajeno. No borrar datos, fuentes ni historial para ahorrar espacio.

## Continuidad de desarrollo

La [directiva maestra](DEVELOPMENT_MASTER_PLAN.md) es la orientación estratégica permanente de GeoRisk. Se aplica junto con las reglas vigentes de Green Coding, accesibilidad, seguridad, arquitectura, contribución y publicación. Respetar [GREEN_CODING.md](GREEN_CODING.md), [SECURITY.md](SECURITY.md), [ARCHITECTURE.md](ARCHITECTURE.md) y [CONTRIBUTING_INTERNAL.md](CONTRIBUTING_INTERNAL.md).

En cada sesión de desarrollo:

1. Leer `AGENTS.md`.
2. Consultar [DEVELOPMENT_MASTER_PLAN.md](DEVELOPMENT_MASTER_PLAN.md).
3. Consultar [DEVELOPMENT_PROGRESS.md](DEVELOPMENT_PROGRESS.md) y su matriz.
4. Revisar [BACKLOG.md](BACKLOG.md).
5. Verificar rama, SHA, cambios y evidencia del repositorio.
6. Seleccionar las siguientes tareas según sus dependencias y prioridad.
7. Implementar y validar con las comprobaciones correspondientes.
8. Actualizar el registro de progreso y el backlog. Registrar en el changelog los cambios de producto que correspondan.

Si falta una instrucción o no se puede comprobar un resultado, dejar constancia de la ausencia y conservar su estado como pendiente o bloqueado según corresponda.
