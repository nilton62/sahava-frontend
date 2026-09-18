import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { Field, Input } from '@/components/ui/Form'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/layout/Logo'
import { Kicker } from '@/components/layout/Kicker'
import { useAuth } from '@/state/auth-context'
import { useToast } from '@/state/toast-context'
import { resolvePostLoginPath } from '@/lib/auth'
import { IMG } from '@/lib/media'

export function LoginPage() {
  const { user, login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  if (user?.role === 'admin') return <Navigate to="/admin" replace />

  const submit = async () => {
    setLoading(true)
    try {
      const authUser = await login(email, password)
      toast({
        title: '¡Hola de nuevo!',
        message: 'Sesión iniciada correctamente.',
        tone: 'success',
      })
      navigate(resolvePostLoginPath(authUser, from), { replace: true })
    } catch (error) {
      toast({
        title: 'No se pudo iniciar sesión',
        message: error instanceof Error ? error.message : 'Verificá tus credenciales.',
        tone: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container className="max-w-md py-12 sm:py-20">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-xl shadow-brand-950/5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{ backgroundImage: `url(${IMG.patternBeans})`, backgroundSize: '320px 320px' }}
        />
        <img
          src={IMG.sun}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 opacity-[0.08]"
        />
        <div className="relative mb-6 flex flex-col items-center text-center">
          <Logo />
          <Kicker className="mt-6">Sahava</Kicker>
          <h1 className="mt-2 display-md text-balance">Iniciar sesión</h1>
          <p className="mt-2 max-w-xs text-sm text-mute">Accedé a tu cuenta para ver tus pedidos y reservas.</p>
        </div>

        <form
          noValidate
          className="relative grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            void submit()
          }}
        >
          <Field label="Email" htmlFor="login-email">
            <Input
              id="login-email"
              type="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="Contraseña" htmlFor="login-password">
            <Input
              id="login-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <div className="flex items-center justify-between text-sm">
            <Link to="/recuperar" className="text-brand-800 hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
            Iniciar sesión
          </Button>
        </form>

        <p className="relative mt-6 text-center text-sm text-mute">
          ¿No tenés cuenta?{' '}
          <Link to="/registro" className="font-medium text-brand-800 hover:underline">
            Crear una
          </Link>
        </p>
      </div>
    </Container>
  )
}
