import { Link } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

export function NotFoundPage() {
  useDocumentMeta({ title: 'Página no encontrada' })
  return (
    <Container className="max-w-2xl py-20 text-center sm:py-28">
      <p className="font-display text-7xl font-bold text-brand-200">404</p>
      <h1 className="mt-4 text-3xl">Página no encontrada</h1>
      <p className="mt-3 text-mute">
        La página que buscas no existe o fue movida. Volvé al inicio o explorá la tienda.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button variant="accent" icon="arrow-right">Ir al inicio</Button>
        </Link>
        <Link to="/tienda">
          <Button variant="outline">
            <Icon name="cart" size={16} />
            Ir a la tienda
          </Button>
        </Link>
      </div>
    </Container>
  )
}