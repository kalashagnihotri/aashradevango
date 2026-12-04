import type { PageData } from '@/cms/types'
import { foundationPages } from './foundation'
import { informationPages } from './information'
import { participationPages } from './participation'

const sitemap: PageData = {
  path: '/sitemap',
  eyebrow: 'Site map',
  title: 'Find a page.',
  intro: 'Go straight to the foundation information you need.',
  sections: [
    {
      kind: 'links',
      title: 'About the foundation',
      items: [
        { title: 'Home', body: 'An introduction to Aashrayalaya.', href: '/' },
        { title: 'Our story', body: 'Why the foundation is being established.', href: '/about' },
        { title: 'Our mission', body: 'The commitment to free elder care.', href: '/mission' },
        { title: 'Gallery', body: 'Concept illustrations of the home we envision.', href: '/gallery' },
        { title: 'Stories and updates', body: 'Published news from the foundation.', href: '/stories' },
        { title: 'Events', body: 'Announcements about public gatherings.', href: '/events' },
      ],
    },
    {
      kind: 'links',
      title: 'Care, admissions and visits',
      items: [
        { title: 'Care overview', body: 'Care priorities and what has been confirmed.', href: '/care' },
        { title: 'Daily living', body: 'Planning for individual routines and support.', href: '/care/daily-living' },
        { title: 'Life at Aashrayalaya', body: 'Our vision for an ordinary day.', href: '/life' },
        { title: 'Admissions', body: 'Eligibility, availability and the planned process.', href: '/admissions' },
        { title: 'Visiting', body: 'Location and visiting arrangements.', href: '/visit' },
      ],
    },
    {
      kind: 'links',
      title: 'Taking part',
      items: [
        { title: 'Support our cause', body: 'How charity underpins the free-care model.', href: '/support' },
        { title: 'Get involved', body: 'Ways to contribute to the foundation.', href: '/get-involved' },
        { title: 'Volunteer', body: 'The approach to future volunteer roles.', href: '/get-involved/volunteer' },
        { title: 'Partnerships', body: 'Information for groups and organisations.', href: '/get-involved/partnership' },
      ],
    },
    {
      kind: 'links',
      title: 'Help and public notices',
      items: [
        { title: 'Contact', body: 'Official contact and enquiry information.', href: '/contact' },
        { title: 'Frequently asked questions', body: 'Answers for families, visitors and supporters.', href: '/faq' },
        { title: 'Transparency', body: 'Governance and public records.', href: '/transparency' },
        { title: 'Privacy', body: 'Personal information and privacy requests.', href: '/privacy' },
        { title: 'Website terms', body: 'Using the information on this site.', href: '/terms' },
        { title: 'Giving and refunds', body: 'The status of payment and receipt arrangements.', href: '/donation-policy' },
        { title: 'Accessibility', body: 'Finding information and reporting barriers.', href: '/accessibility' },
        { title: 'Safeguarding', body: 'Safeguarding and raising concerns.', href: '/safeguarding' },
      ],
    },
  ],
}

export const pages: PageData[] = [
  ...foundationPages,
  ...participationPages,
  ...informationPages,
  sitemap,
]
