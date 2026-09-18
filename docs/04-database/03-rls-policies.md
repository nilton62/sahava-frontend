# RLS Policies

## Público
Read de categorías/productos/precios vigentes/contenido publicado.

## Cliente
Solo sus perfiles, direcciones, carritos, pedidos, pagos asociados y reservas permitidas.

## Staff/Admin
Permisos según rol explícito.

Nunca:
`using (true)` para datos privados.

Los roles se validan con DB/RLS, no con valores enviados desde React.
