import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Container } from '@/components/layout/Container'
import { Field, Input } from '@/components/ui/Form'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Logo } from '@/components/layout/Logo'
import { Kicker } from '@/components/layout/Kicker'
import { useAuth } from '@/state/auth-context'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { IMG } from '@/lib/media'

const recoverSchema = z.object({
  email: z.string().email('Ingresa un email válido'),
})

type RecoverFormValues = z.infer<typeof recoverSchema>

export function RecuperarPage() {
  useDocumentMeta({
    title: 'Recuperar contraseña',
    description: 'Recuperá el acceso a tu cuenta de Sahava con un enlace seguro por email.',
  })
  const { requestPasswordReset } = useAuth()
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RecoverFormValues>({ resolver: zodResolver(recoverSchema) })

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true)
    await requestPasswordReset(values.email).catch(() => undefined)
    setLoading(false)
    setSent(true)
  })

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

        {sent ? (
          <div className="relative flex flex-col items-center text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-success">
              <Icon name="check-circle" size={32} />
            </span>
            <h1 className="mt-4 display-md text-balance">Revisá tu correo</h1>
            <p className="mt-2 max-w-xs text-sm text-mute">
              Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña.
              Revisá también la carpeta de spam.
            </p>
            <Link to="/login" className="mt-6">
              <Button variant="primary" size="lg">
                Volver a iniciar sesión
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="relative mb-6 flex flex-col items-center text-center">
              <Logo />
              <Kicker className="mt-6">Sahava</Kicker>
              <h1 className="mt-2 display-md text-balance">Recuperar contraseña</h1>
              <p className="mt-2 max-w-xs text-sm text-mute">
                Ingresá tu email y te enviamos un enlace para crear una nueva contraseña.
              </p>
            </div>

            <form noValidate className="relative grid gap-4" onSubmit={onSubmit}>
              <Field label="Email" htmlFor="recover-email" error={errors.email?.message}>
                <Input
                  id="recover-email"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  invalid={!!errors.email}
                  {...register('email')}
                />
              </Field>
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                Enviar enlace
              </Button>
            </form>

            <p className="relative mt-6 text-center text-sm text-mute">
              ¿Recordaste tu contraseña?{' '}
              <Link to="/login" className="font-medium text-brand-800 hover:underline">
                Iniciar sesión
              </Link>
            </p>
          </>
        )}
      </div>
    </Container>
  )
}
