import { Link } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { PageHeader } from '@/components/layout/PageHeader'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { CartItemRow } from '@/components/commerce/CartItemRow'
import { OrderSummary } from '@/components/commerce/OrderSummary'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/feedback/Feedback'
import { useCart } from '@/state/cart-context'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useAuth } from '@/state/auth-context'
import { useToast } from '@/state/toast-context'

export function CarritoPage() {
  useDocumentMeta({
    title: 'Carrito',
    description: 'Revisa los productos de café y cacao que vas a comprar.',
  })
  const { items, updateQuantity, removeItem, clear } = useCart()
  const { user } = useAuth()
  const { toast } = useToast()

  if (items.length === 0) {
    return (
      <Container className="py-12 sm:py-20">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Carrito' }]} />
        <PageHeader eyebrow="Carrito" title="Tu carrito está vacío" />
        <EmptyState
          icon="cart"
          title="Aún no agregaste productos"
          description="Explorá nuestro catálogo de café de especialidad y cacao orgánico."
          action={
            <Link to="/tienda">
              <Button variant="accent" icon="arrow-right">
                Ir a la tienda
              </Button>
            </Link>
          }
        />
      </Container>
    )
  }

  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Carrito' }]} />
      <PageHeader
        eyebrow="Carrito"
        title="Tu carrito"
        description={`${items.reduce((sum, item) => sum + item.quantity, 0)} producto(s) en tu pedido.`}
        action={
          <Button
            variant="ghost"
            onClick={() => {
              clear()
              toast({ title: 'Carrito vaciado', tone: 'info' })
            }}
          >
            Vaciar carrito
          </Button>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <ul className="space-y-4">
          {items.map((item) => (
            <CartItemRow
              key={item.product.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
          <li className="pt-2">
            <Link to="/tienda" className="text-sm font-medium text-brand-800 hover:underline">
              ← Seguir comprando
            </Link>
          </li>
        </ul>
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <OrderSummary items={items} />
          {!user && (
            <p className="rounded-xl border border-dashed border-line bg-white p-4 text-sm text-mute">
              Ya tenés una cuenta En este momento puedes finalizar la compra como invitado.
            </p>
          )}
          <Link to="/checkout">
            <Button variant="primary" size="lg" fullWidth icon="arrow-right">
              Ir al checkout
            </Button>
          </Link>
        </div>
      </div>
    </Container>
  )
}