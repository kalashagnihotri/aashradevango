import type { PageData } from '@/cms/types'
import { illustration } from './assets'

export const participationPages: PageData[] = [
  {
    path: '/admissions',
    eyebrow: 'Admissions',
    title: 'Finding the right home, together.',
    intro: 'Our mission is to provide free elder care. Admission criteria and the availability of places are still being worked out. Each request will need an individual decision.',
    sections: [
      {
        kind: 'notice',
        title: 'Who can apply?',
        body: 'We will publish eligibility criteria, the level of support available and any waitlist arrangements once they are approved. A donation is never a condition of admission.',
        href: '/admissions/apply',
        label: 'Check application availability',
      },
      {
        kind: 'steps',
        title: 'How the process is planned to work',
        items: [
          { title: 'Read about the care', body: 'Look at the scope of support together with the person who would be moving. Check which arrangements have been confirmed.', href: '/care' },
          { title: 'Make an initial request', body: 'When intake opens, the first step will be a short request with a way to reach you.' },
          { title: 'Discuss the next step', body: 'A member of the team will review the request and discuss individual needs. A place can only be offered after that review.' },
        ],
      },
      {
        kind: 'faq',
        title: 'Before you apply',
        items: [
          { title: 'Can I help a relative enquire?', body: 'If you are helping an older person, discuss the enquiry with them first and respect what they want to share.' },
          { title: 'Do I need medical records now?', body: 'Please keep medical records, identity documents and financial papers private. Initial enquiries are intended to collect only basic details.' },
          { title: 'When will I hear back?', body: 'A response time will be published when intake arrangements are confirmed.' },
        ],
      },
    ],
  },
  {
    path: '/admissions/apply',
    eyebrow: 'Admissions',
    title: 'Admission requests.',
    intro: 'This is where you can check whether admission enquiries or applications are being accepted.',
    sections: [
      {
        kind: 'notice',
        title: 'Before sharing your details',
        body: 'Read the care and admission information with the person seeking a place. Please keep identity papers and medical reports out of an initial request. A team member will need to review any application before a place can be offered.',
        href: '/admissions',
        label: 'Admission criteria and process',
      },
    ],
  },
  {
    path: '/visit',
    eyebrow: 'Visiting Mehre',
    title: 'Come and get to know us.',
    intro: 'The foundation is based in Mehre, Barsar, in the Hamirpur district of Himachal Pradesh. Please wait for a confirmed appointment before making travel arrangements.',
    sections: [
      {
        kind: 'notice',
        title: 'Planning your journey',
        body: 'Visitor directions, opening hours, parking and step-free access have yet to be confirmed. We will publish these details here when they are ready.',
        href: '/visit/request',
        label: 'Check visit request availability',
      },
      {
        kind: 'faq',
        title: 'Visiting questions',
        items: [
          { title: 'Does requesting a date book a visit?', body: 'A preferred date is a request. Please wait for someone from the foundation to confirm the appointment and directions.' },
          { title: 'Will group visits be possible?', body: 'Group sizes, visiting arrangements and safeguarding guidance are still being worked out.' },
        ],
      },
    ],
  },
  {
    path: '/visit/request',
    eyebrow: 'Visits',
    title: 'Request a visit.',
    intro: 'Check whether visit requests are open. When visits are available, you can ask for a preferred time and wait for a personal confirmation.',
    sections: [
      {
        kind: 'notice',
        title: 'Before you travel',
        body: 'An acknowledgement means your request has been received. Please make travel arrangements once the team confirms the appointment and meeting place.',
        href: '/visit',
        label: 'Location and visiting information',
      },
    ],
  },
  {
    path: '/support',
    ...illustration('H03'),
    eyebrow: 'Support our cause',
    title: 'Care is possible because people care.',
    intro: 'Our aim is to provide elder care without charging residents. We are building the foundation around charitable support and the time people choose to give.',
    sections: [
      {
        kind: 'notice',
        title: 'Giving to the foundation',
        body: 'Online giving is currently closed. Verified giving details and receipt information will be shared once the necessary arrangements are in place.',
        href: '/donate',
        label: 'Check giving availability',
      },
      {
        kind: 'editorial',
        title: 'Knowing where support goes',
        body: 'Supporters should be able to understand who runs the foundation and how charitable funds are used. Our transparency page brings together the records cleared for public sharing.',
        href: '/transparency',
        label: 'View foundation records',
      },
      {
        kind: 'links',
        title: 'Time, skills and practical help',
        items: [
          { title: 'Volunteering', body: 'Read about our approach to volunteering and the roles still to be confirmed.', href: '/get-involved/volunteer' },
          { title: 'Partnerships and in-kind support', body: 'Find information for organisations considering practical or material support.', href: '/get-involved/partnership' },
        ],
      },
    ],
  },
  {
    path: '/donate',
    eyebrow: 'Giving',
    title: 'Support free elder care.',
    intro: 'Charitable support is central to our plan for free elder care in Mehre. This page shows whether an approved giving option is available.',
    sections: [
      {
        kind: 'notice',
        title: 'Giving arrangements',
        body: 'Verified payment, receipt and refund information will appear when fundraising arrangements are approved. Foreign-source contributions are currently closed.',
        href: '/donation-policy',
        label: 'Read the giving and refund notice',
      },
      {
        kind: 'editorial',
        title: 'Other ways to take part',
        body: 'You can also explore our plans for volunteering and community partnerships.',
        href: '/get-involved',
        label: 'Explore ways to get involved',
      },
    ],
  },
  {
    path: '/donate/result',
    eyebrow: 'Giving',
    title: 'Donation status.',
    intro: 'A payment can be acknowledged once the foundation receives confirmation from its payment provider.',
    sections: [
      {
        kind: 'notice',
        title: 'Payment questions',
        body: 'Keep any provider reference private. The foundation’s giving notice explains the status of receipt and refund arrangements.',
        href: '/donation-policy',
        label: 'Read about receipts and refunds',
      },
    ],
  },
  {
    path: '/get-involved',
    ...illustration('S01-ALT'),
    eyebrow: 'Get involved',
    title: 'Give your time. Share your kindness.',
    intro: 'A person who loves to read aloud and a local group with practical skills may have different ways to help. We are considering what those roles could look like as the home takes shape.',
    sections: [
      {
        kind: 'links',
        title: 'Ways to participate',
        items: [
          { title: 'Volunteer your time', body: 'Find out what is known about roles, supervision and interest in volunteering.', href: '/get-involved/volunteer' },
          { title: 'Explore a partnership', body: 'Read about working with us as a community group, institution or business.', href: '/get-involved/partnership' },
          { title: 'Support the mission', body: 'Understand our free-care commitment and the current giving arrangements.', href: '/support' },
        ],
      },
      {
        kind: 'notice',
        title: 'Respect for privacy and choice',
        body: 'The preferences of older people should shape the activities on offer. Any future role involving contact with residents will require suitable supervision and safeguards.',
        href: '/safeguarding',
        label: 'Read the safeguarding notice',
      },
    ],
  },
  {
    path: '/get-involved/volunteer',
    eyebrow: 'Volunteering',
    title: 'Make time for good company.',
    intro: 'Conversation, shared interests and practical tasks are among the ways we imagine volunteers contributing. Specific opportunities and their requirements are still being developed.',
    sections: [
      {
        kind: 'notice',
        title: 'Before volunteering',
        body: 'Each approved role will describe the skills, time commitment, screening and supervision involved. Please wait for a confirmed role and arrangements before travelling to Mehre.',
        href: '/safeguarding',
        label: 'Safeguarding and concerns',
      },
      {
        kind: 'editorial',
        title: 'Coming as a group?',
        body: 'Community organisations and institutions can find information about partnerships and in-kind support.',
        href: '/get-involved/partnership',
        label: 'Partnership information',
      },
    ],
  },
  {
    path: '/get-involved/partnership',
    eyebrow: 'Partnerships',
    title: 'Work with the foundation.',
    intro: 'For community groups, institutions and businesses interested in contributing skills, time or practical support to free elder care in Mehre.',
    sections: [
      {
        kind: 'notice',
        title: 'Partnership and in-kind enquiries',
        body: 'We will share confirmed priorities and an enquiry channel as arrangements develop. Please wait for an agreement about what is needed before sending goods or organising a collection.',
        href: '/contact',
        label: 'See current contact arrangements',
      },
      {
        kind: 'editorial',
        title: 'Learn about the foundation',
        body: 'Read the free-care commitment and check which governance documents are available to prospective partners.',
        href: '/transparency',
        label: 'Foundation information and records',
      },
    ],
  },
]
