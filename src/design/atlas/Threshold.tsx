import Image from 'next/image'
import { Action } from '../Elements'

export function Threshold() {
  return <section className="atlas-scene atlas-shelter" id="shelter" aria-labelledby="shelter-heading" data-scene="shelter">
    <div className="atlas-stage atlas-threshold-stage">
      <figure className="atlas-world">
        <Image className="atlas-world-poster" src="/cinematic/assets/room.webp"
          alt="" fill sizes="(max-width: 850px) 100vw, 1450px" />
        <div className="atlas-world-shade" aria-hidden="true" />
        <figcaption>Illustrative photograph · The Shelter</figcaption>
      </figure>
      <div className="atlas-threshold-copy">
        <p className="atlas-eyebrow">The Shelter</p>
        <h2 id="shelter-heading">More than a roof.</h2>
        <p>Space to rest, familiar faces and time together. A vision of what home could feel like.</p>
        <Action href="#life" down>Continue to daily life</Action>
      </div>
    </div>
  </section>
}
