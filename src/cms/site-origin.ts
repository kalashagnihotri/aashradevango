import { isVisualPreview } from './visual-preview'

export function publicSiteOrigin() {
  const deployment = isVisualPreview() ? process.env.VERCEL_URL : undefined
  return new URL(deployment ? 'https://' + deployment : process.env.APP_ORIGIN || 'http://127.0.0.1:3001')
}
