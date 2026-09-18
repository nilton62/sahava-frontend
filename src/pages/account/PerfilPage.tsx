import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQueryClient } from '@tanstack/react-query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Form'
import { LoadingState } from '@/components/feedback/Feedback'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useProfile } from '@/hooks/queries'
import { updateProfile } from '@/data/account'
import { useToast } from '@/state/toast-context'

const profileSchema = z.object({
  fullName: z.string().min(3, 'Ingresa tu nombre completo'),
  email: z.string().email('Ingresa un email válido'),
  phone: z.string().min(9, 'Ingresa un teléfono válido'),
})

type ProfileFormValues = z.infer<typeof profileSchema>

export function PerfilPage() {
  useDocumentMeta({ title: 'Mi perfil', description: 'Actualizá tus datos personales.' })
  const { data: profile, isLoading } = useProfile()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  })

  useEffect(() => {
    if (profile) {
      reset({
        fullName: profile.fullName,
        email: profile.email,
        phone: profile.phone,
      })
    }
  }, [profile, reset])

  if (isLoading) return <LoadingState label="Cargando tu perfil…" />

  const onSubmit = handleSubmit(async (values) => {
    await updateProfile(values)
    await queryClient.invalidateQueries({ queryKey: ['profile'] })
    toast({ title: 'Perfil actualizado', tone: 'success' })
  })

  return (
    <div className="max-w-xl">
      <h1 className="mb-2 text-2xl">Mi perfil</h1>
      <Badge tone="brand">Cuenta · {profile?.id}</Badge>
      <form noValidate onSubmit={onSubmit} className="mt-6 rounded-2xl border border-line bg-white p-6">
        <div className="grid gap-4">
          <Field label="Nombre completo" error={errors.fullName?.message}>
            <Input invalid={!!errors.fullName} {...register('fullName')} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <Input type="email" invalid={!!errors.email} {...register('email')} />
          </Field>
          <Field label="Teléfono" error={errors.phone?.message}>
            <Input type="tel" invalid={!!errors.phone} {...register('phone')} />
          </Field>
        </div>
        <div className="mt-6 flex justify-end">
          <Button type="submit" loading={isSubmitting}>
            Guardar cambios
          </Button>
        </div>
      </form>
    </div>
  )
}