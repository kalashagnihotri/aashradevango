import { brandAssets } from '@/content/assets'
import { publicSiteOrigin } from '@/cms/site-origin'
import type {Metadata} from 'next'
import './site.css'
import './editorial.css'
import './interior.css'
export const metadata:Metadata={title:{default:'Aashrayalaya Seva Foundation',template:'%s · Aashrayalaya Seva Foundation'},robots:{index:false,follow:false},metadataBase:publicSiteOrigin(),icons:{icon:brandAssets.icon}}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
