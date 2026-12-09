import { APIError, type Access, type PayloadRequest } from 'payload'
import { hostedTestStudioOrigin, isHostedTestEditor } from './hosted-test-studio'

export const roles = ['admin','publisher','editor','operations','finance','observer'] as const
type Role = typeof roles[number]
export function hasRole(user: unknown, ...allowed: Role[]): boolean {
  if (!user || typeof user !== 'object' || !('role' in user)) return false
  if (isHostedTestEditor(user) && (!hostedTestStudioOrigin() || user.role !== 'editor')) return false
  return allowed.includes(user.role as Role)
}
export const canEdit: Access = ({ req }) => hasRole(req.user, 'admin', 'publisher', 'editor')
export const canRelease = (user: unknown) => hasRole(user, 'admin', 'publisher')
export const canPublishWebsite = (user: unknown) => canRelease(user) || (isHostedTestEditor(user) && hasRole(user, 'editor'))
export const canReview: Access = ({ req }) => hasRole(req.user, 'admin','publisher','observer')
export const adminOnly: Access = ({ req }) => hasRole(req.user, 'admin')
export const deny: Access = () => false
// The first-user API internally overrides collection access. This process-local token
// is available only to the explicit local bootstrap script.
export const bootstrapToken = Symbol('local-seed')
export function guardStaffCreate(req: PayloadRequest) {
  if (!hasRole(req.user, 'admin') && req.context.bootstrap !== bootstrapToken) throw new APIError('Staff creation requires an administrator.', 403)
}
