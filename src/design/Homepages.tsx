import { Action, Contours, Foundation, Header, images, InvitationLinks, Photo } from './Elements'
import { ShelterChapter } from './ShelterChapter'

export function Threshold() {
  return <div className="concept threshold">
    <a href="#content" className="concept-skip">Skip to content</a>
    <Header concept="threshold" />
    <main id="content">
      <section className="threshold-arrival" aria-labelledby="threshold-title">
        <Photo file={images.arrival} className="threshold-portrait" priority sizes="(max-width: 740px) 100vw, 63vw" />
        <div className="threshold-arrival-copy">
          <p className="concept-location">Mehre, Himachal Pradesh</p>
          <h1 id="threshold-title">A place<br />to belong.</h1>
          <p>In the Himalayan foothills, we’re working towards a home where older people can find free care and good company.</p>
          <div className="concept-actions"><Action href="/admissions" filled>Explore admissions</Action><Action href="/visit">Visiting information</Action></div>
        </div>
        <div className="threshold-down"><a href="#purpose" aria-label="Scroll to our purpose">↓</a></div>
      </section>

      <section className="threshold-purpose" id="purpose" aria-labelledby="threshold-purpose">
        <Contours className="threshold-contours" />
        <h2 id="threshold-purpose">Care without<br />conditions.</h2>
        <div className="threshold-purpose-detail">
          <Photo file={images.connection} className="threshold-connection" sizes="304px" />
          <div><p>Seva means service freely given. We’re building Aashrayalaya around that belief, so that paying for care will never be a condition of belonging here.</p>
          <Action href="/mission">Our mission</Action></div>
        </div>
      </section>

      <ShelterChapter />

      <section className="threshold-life" id="life" aria-labelledby="threshold-life">
        <h2 id="threshold-life">Life, in good<br />company.</h2>
        <Photo file={images.tea} className="threshold-tea" sizes="590px" caption="Concept illustration · Time together" />
        <div className="threshold-life-copy">
          <p>Tea with a friend. A morning in the garden. Time alone when you want it. These are the ordinary things we want everyday life here to make room for.</p>
          <Action href="/life">Life at Aashrayalaya</Action>
        </div>
        <Photo file={images.garden} className="threshold-garden" sizes="404px" caption="Concept illustration · An afternoon outside" />
      </section>

      <section className="threshold-invitation" id="invitation" aria-labelledby="threshold-invitation">
        <h2 id="threshold-invitation">Together, we<br />make it possible.</h2>
        <InvitationLinks />
      </section>
    </main>
    <Foundation concept="threshold" />
  </div>
}

export function Courtyard() {
  return <div className="concept courtyard">
    <a href="#content" className="concept-skip">Skip to content</a>
    <Header concept="courtyard" />
    <main id="content">
      <section className="courtyard-arrival" aria-labelledby="courtyard-title">
        <div className="courtyard-title-block">
          <p className="concept-location">Mehre, Himachal Pradesh</p>
          <h1 id="courtyard-title">A place to belong.</h1>
        </div>
        <div className="courtyard-arrival-grid">
          <Photo file={images.courtyard} className="courtyard-portrait" priority sizes="(max-width: 740px) 100vw, 50vw" />
          <div className="courtyard-welcome">
            <Contours className="courtyard-map" />
            <div className="courtyard-welcome-copy">
              <p>A home in the Himalayan foothills, envisioned for older people to find free care and good company.</p>
              <div className="concept-actions"><Action href="/admissions" filled>Explore admissions</Action><Action href="/visit">Visiting information</Action></div>
            </div>
            <Photo file={images.landscape} className="courtyard-landscape" sizes="(max-width: 740px) 78vw, 34vw" caption="Concept illustration · The Himalayan foothills" />
          </div>
        </div>
      </section>

      <section className="courtyard-purpose" id="purpose" aria-labelledby="courtyard-purpose-title">
        <div className="courtyard-purpose-main">
          <svg className="courtyard-outline" aria-hidden="true" viewBox="0 0 430 250" fill="none">
            <path d="M1 249h428M96 249V112L214 15l120 97v137M128 249V124l86-71 88 71v125M176 249V132h78v117M214 15V0M96 112H0m334 0h96M1 219h95m238 0h96" stroke="currentColor" vectorEffect="non-scaling-stroke" />
          </svg>
          <h2 id="courtyard-purpose-title">Care without<br />conditions.</h2>
        </div>
        <div className="courtyard-purpose-copy">
          <p>Seva means service freely given. For Aashrayalaya, that begins with listening to each person and making room for the habits, relationships and choices that make a life their own.</p>
          <Action href="/mission">Our mission</Action>
        </div>
      </section>

      <ShelterChapter />

      <section className="courtyard-life" id="life" aria-labelledby="courtyard-life-title">
        <div className="courtyard-life-mast">
          <h2 id="courtyard-life-title">Life, in good company.</h2>
          <div><p>Conversation over a cup of tea. A spot in the sun. We want daily life here to leave room for each person’s own pace.</p><Action href="/life">Life at Aashrayalaya</Action></div>
        </div>
        <div className="courtyard-life-plates">
          <Photo file={images.tea} className="courtyard-tea" sizes="590px" caption="Concept illustration · Tea and conversation" />
          <Photo file={images.veranda} className="courtyard-veranda" sizes="311px" caption="Concept illustration · The courtyard" />
        </div>
      </section>

      <section className="courtyard-invitation" id="invitation" aria-labelledby="courtyard-invitation-title">
        <h2 id="courtyard-invitation-title">Together, we make <br />it possible.</h2>
        <InvitationLinks />
      </section>
    </main>
    <Foundation concept="courtyard" />
  </div>
}
