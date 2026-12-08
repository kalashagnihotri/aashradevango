import { RootPage,generatePageMetadata } from '@payloadcms/next/views'
import { isVisualPreview } from '@/cms/visual-preview'
import config from '@/payload.config'
import { importMap } from '../importMap'
type Props = {params:Promise<{segments:string[]}>; searchParams:Promise<Record<string,string|string[]>>}
export const generateMetadata = (props: Props) => isVisualPreview()
  ? { title: 'Website preview' }
  : generatePageMetadata({config,...props})

export default function Page(props: Props) {
  if (isVisualPreview()) return <main className="staff-workspace staff-visual-preview">
    <h1>Website preview</h1>
    <p>This deployment shows the public pages with bundled content. Staff can edit and preview drafts in the local Studio.</p>
    <a href="/">Open the website preview</a>
  </main>
  return RootPage({config,importMap,...props})
}
