import manifest from '../../assets/aashrayalaya-manifest.json'

export const illustrations = manifest.assets.filter(asset => asset.kind === 'ai-concept')
export const illustrationByUrl = new Map(illustrations.map(asset => [asset.default.url, asset]))
export const illustrationsById = new Map(illustrations.map(asset => [asset.id, asset]))
export function illustration(id: string) {
  const asset = illustrationsById.get(id)
  if (!asset) throw new Error('Unknown illustration ' + id)
  return { image: asset.default.url, imageAlt: asset.alt, focalX:asset.focal_point?.x, focalY:asset.focal_point?.y }
}

export const brandAssets = {
  websiteIdentity: '/cinematic/assets/foundation-mark.webp',
  horizontal: '/assets/aashrayalaya/brand/logo-horizontal.png',
  stacked: '/assets/aashrayalaya/brand/logo-stacked.png',
  emblem: '/assets/aashrayalaya/brand/logo-emblem.png',
  icon: '/assets/aashrayalaya/brand/favicon-192.png',
  social: '/assets/aashrayalaya/social/og-default.jpg',
}
export const logoOptions = [
  {label:'Default foundation mark',value:brandAssets.horizontal},
  {label:'Stacked lockup',value:brandAssets.stacked},
  {label:'Emblem',value:brandAssets.emblem},
  {label:'Reference crop',value:'/images/foundation.webp'},
  {label:'Original compact lockup',value:'/images/emblem.webp'},
]
