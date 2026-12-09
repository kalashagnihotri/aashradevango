import { getPayload } from 'payload'
import { bootstrapToken } from '@/cms/access'
import { hostedTestEditorEmail, hostedTestStudioOrigin } from '@/cms/hosted-test-studio'
import config from '@/payload.config'

async function bootstrapTestStudio() {
  const password = process.env.AASHRAYALAYA_TEST_STUDIO_PASSWORD
  if (!hostedTestStudioOrigin() || !password || password.length < 32) {
    throw new Error('The hosted test Studio requires its HTTPS Vercel origin and a generated password.')
  }

  const payload = await getPayload({ config })
  try {
    const existing = (await payload.find({
      collection: 'users', where: { email: { equals: hostedTestEditorEmail } },
      depth: 0, limit: 1, overrideAccess: true,
    })).docs[0]
    if (existing && existing.role !== 'editor') throw new Error('The hosted test Studio account must have the editor role.')
    if (!existing) await payload.create({
      collection: 'users', data: { email: hostedTestEditorEmail, password, role: 'editor' },
      overrideAccess: true, context: { bootstrap: bootstrapToken },
    })
    console.log('Hosted test Studio editor is ready.')
  } finally {
    await payload.destroy()
  }
}

bootstrapTestStudio().catch(error => {
  console.error(error instanceof Error ? error.message : 'Hosted test Studio setup failed.')
  process.exitCode = 1
})
