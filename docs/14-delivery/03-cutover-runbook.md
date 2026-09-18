# Production Cutover

## Before
- freeze;
- final export;
- delta import;
- payment test;
- checkout test;
- reservation test;
- DNS/hosting ready;
- rollback ready.

## Cutover
final sync → verify → deploy → switch traffic → smoke test → monitor.

## Rollback
stop traffic → preserve logs → revert routing → verify legacy → reconcile orders → investigate.

Nunca borrar producción para hacer rollback.
