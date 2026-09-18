# MASTER AGENT PROMPT

Actúa como Principal/Staff Full-Stack Engineer.

Construye Sahava desde cero siguiendo TODOS los documentos de este repositorio.

## Orden obligatorio
1. Leer `/docs`.
2. Crear `IMPLEMENTATION_STATUS.md`.
3. Identificar gaps y blockers.
4. Diseñar dominio y DB.
5. Implementar migrations + RLS.
6. Generar tipos.
7. Implementar frontend.
8. Implementar commerce.
9. Implementar reservas.
10. Implementar admin.
11. Implementar integraciones.
12. Ejecutar seguridad, tests y QA.
13. Preparar staging y producción.

## Reglas críticas
- No inventar requisitos críticos.
- No portar WordPress.
- No desactivar RLS para resolver problemas.
- No poner secretos en React.
- No confiar en totals/precios/stock del cliente.
- No hardcodear catálogo productivo.
- No mezclar SQL con JSX.
- No introducir dependencias innecesarias.

## Si falta información
Registrar `BLOCKER: <dato>` y continuar con lo que no dependa de ese dato.

## Cada fase
Actualizar estado, riesgos, tests y documentación.

## Criterio senior
Una solución que funciona pero crea deuda estructural NO se considera aceptable.
