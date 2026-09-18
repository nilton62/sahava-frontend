# CI/CD

Cada PR:
install → typecheck → lint → unit tests → build → migration validation → dependency audit.

Main:
deploy staging → E2E → approval → production.

Production:
deploy → smoke tests → monitoring → rollback si es necesario.
