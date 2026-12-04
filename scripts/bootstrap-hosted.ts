import { getPayload, type TypedUser } from 'payload'
import { bootstrapToken } from '@/cms/access'
import config from '@/payload.config'
import { seedWebsite } from './seed-website'

async function bootstrap() {
  const email = process.env.AASHRAYALAYA_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.AASHRAYALAYA_ADMIN_PASSWORD
  if (process.env.LOCAL_DEMO === 'true' || process.env.AASHRAYALAYA_INITIALIZE_CMS !== '1') {
    throw new Error('Explicit hosted CMS initialization is required.')
  }
  if (!email || !password || password.length < 24) {
    throw new Error('Provide the administrator email and a generated password of at least 24 characters.')
  }

  const payload = await getPayload({ config })
  try {
    const { docs } = await payload.find({
      collection: 'users', where: { role: { equals: 'admin' } }, limit: 1, depth: 0, overrideAccess: true,
    })
    const existing = docs[0]
    if (existing && existing.email !== email) {
      throw new Error('An administrator already exists for this database.')
    }
    if (!existing) {
      await payload.create({
        collection: 'users',
        data: { email, password, role: 'admin' },
        context: { bootstrap: bootstrapToken },
        overrideAccess: true,
      })
    }
    const { user } = await payload.login({ collection: 'users', data: { email, password } })
    if (!user?.id) throw new Error('The administrator could not sign in.')
    await seedWebsite(payload, { ...user, collection: 'users' } as TypedUser)
    console.log('The hosted administrator and published website are ready.')
  } finally {
    await payload.destroy()
  }
}

bootstrap().catch(error => {
  console.error(error instanceof Error ? error.message : 'Hosted CMS initialization failed.')
  process.exitCode = 1
})
