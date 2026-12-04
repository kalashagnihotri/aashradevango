'use client'

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Action, images, Photo } from '../Elements'

const stories = [
  { title: 'Room for familiar routines', text: 'Time to rest, sit outside and go about the day at an unhurried pace.', image: images.veranda },
  { title: 'Company when it matters', text: 'Conversations, shared moments and space for quiet when it’s wanted.', image: images.tea },
  { title: 'Care with dignity', text: 'Respect for the choices and habits each person brings with them.', image: images.connection },
]

export function Care() {
  const [active, setActive] = useState(0)
  return <section className="atlas-care" id="care" aria-labelledby="atlas-care-heading">
    <div className="atlas-care-art" id="atlas-care-illustration">
      <Photo key={active} file={stories[active].image} sizes="311px" />
      <span aria-hidden="true">Aashrayalaya</span>
    </div>
    <div className="atlas-care-copy">
      <p className="atlas-eyebrow">What care can be</p>
      <h2 id="atlas-care-heading">Comfort in the everyday.</h2>
      <dl>
        {stories.map((story, index) => <div key={story.title}>
          <dt><button type="button" aria-pressed={index === active} aria-controls="atlas-care-illustration" onClick={() => setActive(index)}>
            {story.title}<ArrowRight size={19} aria-hidden="true" />
          </button></dt>
          <dd>{story.text}</dd>
        </div>)}
      </dl>
      <Action href="/care">About our care approach</Action>
    </div>
  </section>
}
