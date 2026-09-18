import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Container } from '@/components/layout/Container'
import { Field, Input } from '@/components/ui/Form'
import { Button, Spinner } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Logo } from '@/components/layout/Logo'
import { Kicker } from '@/components/layout/Kicker'
import { useAuth } from '@/state/auth-context'
import { useToast } from '@/state/toast-context'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { IMG } from '@/lib/media'

const resetSchema = z
  .object({
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Las contraseñas no coinciden',
  })

type ResetFormValues = z.infer<typeof resetSchema>

type LinkStatus = 'checking' | 'ready' | 'invalid'

export function RestablecerPage() {
  useDocumentMeta({
    title: 'Restablecer contraseña',
    description: 'Creá una nueva contraseña para tu cuenta de Sahava.',
  })
  const { user, updatePassword } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [timedOut, setTimedOut] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormValues>({ resolver: zodResolver(resetSchema) })

  useEffect(() => {
    if (user) return
    const timer = setTimeout(() => setTimedOut(true), 1500)
    return () => clearTimeout(timer)
  }, [user])

  const status: LinkStatus = user ? 'ready' : timedOut ? 'invalid' : 'checking'

  const onSubmit = handleSubmit(async (values) => {
    setLoading(true)
    try {
      await updatePassword(values.password)
      toast({
        title: 'Contraseña actualizada',
        message: 'Ya podés iniciar sesión con tu nueva contraseña.',
        tone: 'success',
      })
      navigate('/login', { replace: true })
    } catch (error) {
      toast({
        title: 'No se pudo actualizar la contraseña',
        message:
          error instanceof Error
            ? error.message
            : 'El enlace puede haber expirado. Solicitá uno nuevo.',
        tone: 'error',
      })
    } finally {
      setLoading(false)
    }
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

        {status === 'checking' && (
          <div className="relative flex flex-col items-center py-6 text-center text-mute">
            <Spinner size={28} />
            <p className="mt-4 text-sm">Verificando el enlace…</p>
          </div>
        )}

        {status === 'invalid' && (
          <div className="relative flex flex-col items-center text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-danger">
              <Icon name="warning" size={30} />
            </span>
            <h1 className="mt-4 display-md text-balance">Enlace no válido</h1>
            <p className="mt-2 max-w-xs text-sm text-mute">
              El enlace expiró o ya fue usado. Solicitá uno nuevo para restablecer tu contraseña.
            </p>
            <Link to="/recuperar" className="mt-6">
              <Button variant="primary" size="lg">
                Pedir un nuevo enlace
              </Button>
            </Link>
          </div>
        )}

        {status === 'ready' && (
          <>
            <div className="relative mb-6 flex flex-col items-center text-center">
              <Logo />
              <Kicker className="mt-6">Sahava</Kicker>
              <h1 className="mt-2 display-md text-balance">Nueva contraseña</h1>
              <p className="mt-2 max-w-xs text-sm text-mute">
                Elegí una contraseña segura de al menos 8 caracteres.
              </p>
            </div>

            <form noValidate className="relative grid gap-4" onSubmit={onSubmit}>
              <Field label="Nueva contraseña" htmlFor="reset-password" error={errors.password?.message}>
                <Input
                  id="reset-password"
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  invalid={!!errors.password}
                  {...register('password')}
                />
              </Field>
              <Field
                label="Confirmar contraseña"
                htmlFor="reset-confirm"
                error={errors.confirmPassword?.message}
              >
                <Input
                  id="reset-confirm"
                  type="password"
                  placeholder="Repetí tu contraseña"
                  invalid={!!errors.confirmPassword}
                  {...register('confirmPassword')}
                />
              </Field>
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                Guardar contraseña
              </Button>
            </form>
          </>
        )}
      </div>
    </Container>
  )
}
