import { Route, Routes } from 'react-router-dom'
import { RootLayout } from '@/components/layout/RootLayout'
import { AccountLayout } from '@/components/layout/AccountLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { HomePage } from '@/pages/HomePage'
import { TiendaPage } from '@/pages/TiendaPage'
import { CategoriaPage } from '@/pages/CategoriaPage'
import { ProductoPage } from '@/pages/ProductoPage'
import { CarritoPage } from '@/pages/CarritoPage'
import { CheckoutPage } from '@/pages/CheckoutPage'
import { PedidoConfirmadoPage } from '@/pages/PedidoConfirmadoPage'
import { ReservasPage } from '@/pages/ReservasPage'
import { ContactoPage } from '@/pages/ContactoPage'
import { NosotrosPage } from '@/pages/NosotrosPage'
import { FaqPage } from '@/pages/FaqPage'
import { LoginPage } from '@/pages/LoginPage'
import { RegistroPage } from '@/pages/RegistroPage'
import { RecuperarPage } from '@/pages/RecuperarPage'
import { RestablecerPage } from '@/pages/RestablecerPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { CuentaPage } from '@/pages/account/CuentaPage'
import { MisPedidosPage } from '@/pages/account/MisPedidosPage'
import { PedidoDetallePage } from '@/pages/account/PedidoDetallePage'
import { DireccionesPage } from '@/pages/account/DireccionesPage'
import { PerfilPage } from '@/pages/account/PerfilPage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminProductosPage } from '@/pages/admin/AdminProductosPage'
import { AdminCategoriasPage } from '@/pages/admin/AdminCategoriasPage'
import { AdminPreciosPage } from '@/pages/admin/AdminPreciosPage'
import { AdminInventarioPage } from '@/pages/admin/AdminInventarioPage'
import { AdminPedidosPage } from '@/pages/admin/AdminPedidosPage'
import { AdminReservasPage } from '@/pages/admin/AdminReservasPage'
import { AdminClientesPage } from '@/pages/admin/AdminClientesPage'
import { AdminContenidoPage } from '@/pages/admin/AdminContenidoPage'
import { AdminAuditoriaPage } from '@/pages/admin/AdminAuditoriaPage'

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="tienda" element={<TiendaPage />} />
        <Route path="categoria/:slug" element={<CategoriaPage />} />
        <Route path="producto/:slug" element={<ProductoPage />} />
        <Route path="carrito" element={<CarritoPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="pedido-confirmado/:orderNumber" element={<PedidoConfirmadoPage />} />
        <Route path="reservas" element={<ReservasPage />} />
        <Route path="contacto" element={<ContactoPage />} />
        <Route path="nosotros" element={<NosotrosPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="registro" element={<RegistroPage />} />
        <Route path="recuperar" element={<RecuperarPage />} />
        <Route path="restablecer" element={<RestablecerPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="cuenta" element={<AccountLayout />}>
        <Route index element={<CuentaPage />} />
        <Route path="pedidos" element={<MisPedidosPage />} />
        <Route path="pedidos/:id" element={<PedidoDetallePage />} />
        <Route path="direcciones" element={<DireccionesPage />} />
        <Route path="perfil" element={<PerfilPage />} />
      </Route>

      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="productos" element={<AdminProductosPage />} />
        <Route path="categorias" element={<AdminCategoriasPage />} />
        <Route path="precios" element={<AdminPreciosPage />} />
        <Route path="inventario" element={<AdminInventarioPage />} />
        <Route path="pedidos" element={<AdminPedidosPage />} />
        <Route path="pedidos/:orderId" element={<AdminPedidosPage />} />
        <Route path="reservas" element={<AdminReservasPage />} />
        <Route path="clientes" element={<AdminClientesPage />} />
        <Route path="contenido" element={<AdminContenidoPage />} />
        <Route path="auditoria" element={<AdminAuditoriaPage />} />
      </Route>
    </Routes>
  )
}