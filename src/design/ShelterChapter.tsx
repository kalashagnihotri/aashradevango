const posterRoot = '/assets/aashrayalaya/motion'

export function ShelterChapter() {
  return <section className="concept-shelter" id="shelter" aria-labelledby="shelter-title">
    <div className="shelter-introduction">
      <p>The Shelter</p>
      <h2 id="shelter-title">More than a roof.</h2>
      <p>A home can begin with a familiar view, a place to sit and someone to share it with.</p>
    </div>
    <div className="shelter-traverse">
      <figure className="shelter-stage" data-render="still">
        <div className="shelter-image">
          <picture>
            <source media="(max-width: 520px)" srcSet={`${posterRoot}/shelter-poster-wide-531.webp`} />
            <img src={`${posterRoot}/shelter-panorama-1531.webp`} width={1531} height={323} loading="lazy" alt="An illustrated path through layered foothills leads to an open timber doorway." />
          </picture>
        </div>
        <figcaption>Concept illustration · The Shelter</figcaption>
      </figure>
    </div>
  </section>
}
