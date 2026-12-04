import Image from 'next/image'
import { Action } from '../Elements'
import { MotionStage } from './MotionStage'

const leaves = [
  { x: 247, y: 160, angle: -25, color: '#9fab83' },
  { x: 246, y: 190, angle: 62, color: '#bad0a0' },
  { x: 213, y: 227, angle: -76, color: '#c3cf9d' },
  { x: 228, y: 258, angle: 78, color: '#91ab76' },
  { x: 168, y: 298, angle: -86, color: '#b1c792' },
  { x: 189, y: 318, angle: 80, color: '#ccd8a6' },
  { x: 125, y: 361, angle: -115, color: '#8caa75' },
]

export function Branch() {
  return <MotionStage scene="branch" id="purpose">
    <div className="atlas-stage atlas-branch-stage">
      <div className="atlas-rift" aria-hidden="true">
        <div className="atlas-rift-view">
          <Image src="/assets/aashrayalaya/homepage/foothills-699.webp" alt="" width={699} height={393} sizes="699px" />
        </div>
        <svg width="0" height="0" aria-hidden="true">
          <defs>
            <clipPath id="atlas-left" clipPathUnits="objectBoundingBox">
              <path d="M0 0H.57C.57 .17 .41 .25 .44 .38S.63 .63 .55 .76 .43 .9 .5 1H0Z" />
            </clipPath>
            <clipPath id="atlas-right" clipPathUnits="objectBoundingBox">
              <path d="M.565 0H1V1H.495C.425 .9 .545 .82 .545 .76S.435 .51 .435 .38 .565 .17 .565 0Z" />
            </clipPath>
          </defs>
        </svg>
        <div className="atlas-rift-piece atlas-rift-left" />
        <div className="atlas-rift-piece atlas-rift-right" />
        <svg className="atlas-sprig" viewBox="36 28 364 454" fill="none" aria-hidden="true">
          <path className="atlas-stem" d="M82 422C111 377 171 327 203 279S264 190 247 121" stroke="#d7c681" strokeWidth="2.5" strokeLinecap="round" />
          {leaves.map(({ x, y, angle, color }) => <g key={y} transform={`translate(${x} ${y}) rotate(${angle})`}>
            <g className="atlas-leaf">
              <path d="M0 0C-34-14-47-50-15-89C12-67 25-33 0 0Z" fill={color} />
              <path d="M0-3C-11-26-14-49-15-80" stroke="#394f39" strokeWidth="1.2" />
            </g>
          </g>)}
        </svg>
        <span className="atlas-rift-caption">Concept illustration · The foothills</span>
      </div>
      <div className="atlas-branch-copy">
        <p className="atlas-eyebrow">The spirit of seva</p>
        <h2 id="purpose-heading">Care without<br />conditions.</h2>
        <p>Seva means <strong>service freely given.</strong> At Aashrayalaya, the ability to pay will never be a condition of belonging.</p>
        <Action href="/mission">Our mission</Action>
      </div>
    </div>
  </MotionStage>
}
