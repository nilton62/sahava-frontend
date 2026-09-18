# Webhook Security

Todo webhook:
1. verifica firma;
2. valida replay/timestamp;
3. valida schema;
4. identifica evento;
5. aplica idempotencia;
6. actualiza estado;
7. audita;
8. responde rápido.

Nunca confiar en `paid` enviado desde el navegador.
