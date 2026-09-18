import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { Field, Input } from '@/components/ui/Form'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Logo } from '@/components/layout/Logo'
import { useAuth } from '@/state/auth-context'
import { useToast } from '@/state/toast-context'

const registerSchema = z
  .object({
    fullName: z.string().min(3, 'Ingresa tu nombre completo'),
    email: z.string().email('Ingresa un email válido'),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Las contraseñas no coinciden',
  })

type RegisterFormValues = z.infer<typeof registerSchema>

export function RegistroPage() {
  const { signUp } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await signUp(values.fullName, values.email, values.password)
      toast({
        title: 'Cuenta creada',
        message:
          'Revisá tu correo para confirmar tu cuenta. Una vez confirmada, ya podés iniciar sesión.',
        tone: 'success',
      })
      navigate('/login', { replace: true })
    } catch (error) {
      toast({
        title: 'No se pudo crear la cuenta',
        message:
          error instanceof Error && error.message !== 'User already registered'
            ? error.message
            : 'Ese correo ya está registrado. Probá iniciar sesión o usá otro correo.',
        tone: 'error',
      })
    }
  })

  return (
    <Container className="max-w-md py-12 sm:py-20">
      <div className="rounded-2xl border border-line bg-white p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo />
          <h1 className="mt-6 text-2xl">Crear cuenta</h1>
          <p className="mt-1 text-sm text-mute">
            Guarda tus direcciones, pedidos y reservas en un solo lugar.
          </p>
        </div>

        <form noValidate onSubmit={onSubmit} className="grid gap-4">
          <Field label="Nombre completo" htmlFor="reg-name" error={errors.fullName?.message}>
            <Input id="reg-name" placeholder="María Fernández" invalid={!!errors.fullName} {...register('fullName')} />
          </Field>
          <Field label="Email" htmlFor="reg-email" error={errors.email?.message}>
            <Input id="reg-email" type="email" placeholder="correo@ejemplo.com" invalid={!!errors.email} {...register('email')} />
          </Field>
          <Field label="Contraseña" htmlFor="reg-password" error={errors.password?.message}>
            <Input id="reg-password" type="password" placeholder="Mínimo 8 caracteres" invalid={!!errors.password} {...register('password')} />
          </Field>
          <Field label="Confirmar contraseña" htmlFor="reg-confirm" error={errors.confirmPassword?.message}>
            <Input id="reg-confirm" type="password" placeholder="Repetí tu contraseña" invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
          </Field>
          <Button type="submit" variant="primary" size="lg" fullWidth>
            Crear cuenta
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-mute">
          <Icon name="shield" size={14} className="inline -mt-0.5" /> Tus datos están protegidos:
          solo vos podés ver y editar tu información.
        </p>
        <p className="mt-3 text-center text-sm text-mute">
          ¿Ya tenés cuenta?{' '}
          <Link to="/login" className="font-medium text-brand-800 hover:underline">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </Container>
  )
}