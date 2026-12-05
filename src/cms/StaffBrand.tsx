import { brandAssets } from '@/content/assets'

export function StaffLogo() {
  return <img className="staff-logo" src={brandAssets.horizontal} alt="Aashrayalaya Seva Foundation" width={919} height={211} />
}

export function StaffIcon() {
  return <img className="staff-icon" src={brandAssets.emblem} alt="Staff dashboard" width={444} height={361} />
}
