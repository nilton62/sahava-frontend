import type { AuthUser } from '@/state/auth-context'
import type { Role } from '@/lib/types'

export const SUPERADMIN_EMAIL = 'perusahava@gmail.com'

const ROLE_PRIORITY: Record<Role, number> = { customer: 0, staff: 1, admin: 2 }

export function highestRole(roles: readonly Role[] | null | undefined): Role | null {
  let best: Role | null = null
  for (const role of roles ?? []) {
    if (best === null || ROLE_PRIORITY[role] > ROLE_PRIORITY[best]) best = role
  }
  return best
}

export function isSuperAdmin(user: Pick<AuthUser, 'role'> | null): boolean {
  return user?.role === 'admin'
}

export function accountPath(user: Pick<AuthUser, 'role'> | null): string {
  return isSuperAdmin(user) ? '/admin' : '/cuenta'
}

export function resolvePostLoginPath(
  user: Pick<AuthUser, 'role'> | null,
  from?: string | null,
): string {
  if (isSuperAdmin(user)) return from?.startsWith('/admin') ? from : '/admin'
  return from ?? '/cuenta'
}