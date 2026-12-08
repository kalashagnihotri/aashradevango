import { REST_DELETE,REST_GET,REST_OPTIONS,REST_PATCH,REST_POST,REST_PUT } from '@payloadcms/next/routes'
import { isVisualPreview } from '@/cms/visual-preview'
import config from '@/payload.config'
export const dynamic = 'force-dynamic'
const unavailable = () => new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
export const GET = isVisualPreview() ? unavailable : REST_GET(config)
export const POST = isVisualPreview() ? unavailable : REST_POST(config)
export const PATCH = isVisualPreview() ? unavailable : REST_PATCH(config)
export const PUT = isVisualPreview() ? unavailable : REST_PUT(config)
export const DELETE = isVisualPreview() ? unavailable : REST_DELETE(config)
export const OPTIONS = isVisualPreview() ? unavailable : REST_OPTIONS(config)
