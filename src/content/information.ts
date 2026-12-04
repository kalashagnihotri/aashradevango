import type { PageData } from '@/cms/types'

export const informationPages: PageData[] = [
  {
    path: '/contact',
    eyebrow: 'Contact',
    title: 'We are here to listen.',
    intro: 'Aashrayalaya Seva Foundation is based in Mehre, Barsar, Hamirpur, Himachal Pradesh. Our official phone number, email and postal details will appear here once confirmed.',
    sections: [
      {
        kind: 'notice',
        title: 'Choosing a contact channel',
        body: 'General enquiries can be sent when the enquiry channel opens. Please keep medical records and identity documents private. This website cannot respond to medical emergencies.',
      },
      {
        kind: 'links',
        title: 'Find information about your enquiry',
        items: [
          { title: 'Seeking elder care', body: 'Check admission criteria and intake availability.', href: '/admissions' },
          { title: 'Arranging a visit', body: 'Check current information before planning a journey.', href: '/visit' },
          { title: 'Joining the work', body: 'Find information about volunteering and partnerships.', href: '/get-involved' },
          { title: 'Raising a concern', body: 'Read the safeguarding and complaints notice.', href: '/safeguarding' },
        ],
      },
    ],
  },
  {
    path: '/faq',
    eyebrow: 'Frequently asked questions',
    title: 'Questions you may have.',
    intro: 'For older people, relatives, visitors and anyone considering supporting the foundation.',
    sections: [
      {
        kind: 'faq',
        title: 'The home and care',
        items: [
          { title: 'Where is the foundation based?', body: 'Mehre, Barsar, in the Hamirpur district of Himachal Pradesh, India. Directions for visitors will be published once confirmed.' },
          { title: 'Will residents have to pay?', body: 'Our mission is to provide free elder care, made possible through charity. A donation is never required to be considered for admission.' },
          { title: 'Which kinds of support are available?', body: 'The foundation is still confirming its facilities, staffing and scope of care. The care overview sets out the priorities shaping the home.', href: '/care' },
        ],
      },
      {
        kind: 'faq',
        title: 'Admissions and visits',
        items: [
          { title: 'Who is eligible to apply?', body: 'Admission criteria are being developed. We will share them when approved, along with information about availability.', href: '/admissions' },
          { title: 'Does an application secure a place?', body: 'Every application will require a human review and a separate decision about the next step.' },
          { title: 'When can I visit?', body: 'Visiting hours and directions are still being confirmed. Please wait for a confirmed appointment before travelling.', href: '/visit' },
        ],
      },
      {
        kind: 'faq',
        title: 'Giving and taking part',
        items: [
          { title: 'Can I donate online?', body: 'Online giving is currently closed. Approved options will be published on the giving page.', href: '/donate' },
          { title: 'Is the foundation accepting foreign contributions?', body: 'Foreign-source contributions are currently closed.' },
          { title: 'How do I find a volunteer role?', body: 'The volunteering page will list confirmed roles and requirements as arrangements develop.', href: '/get-involved/volunteer' },
        ],
      },
      {
        kind: 'faq',
        title: 'Privacy and enquiries',
        items: [
          { title: 'What details should I share about someone else?', body: 'Discuss the enquiry with the person first and respect their wishes. Keep identity papers, medical details and payment information out of general messages.', href: '/privacy' },
          { title: 'Where will contact details be published?', body: 'You can check the contact page for verified ways to reach the foundation and information about enquiries.', href: '/contact' },
        ],
      },
    ],
  },
  {
    path: '/transparency',
    eyebrow: 'Transparency',
    title: 'Built on trust.',
    intro: 'Aashrayalaya Seva Foundation’s purpose is free elder care in Mehre, Barsar, Hamirpur. This is where families and supporters can check the records the foundation has made public.',
    sections: [
      {
        kind: 'notice',
        title: 'Public records',
        body: 'There are currently no registration documents, governance records or financial reports available here. Verified records will be added after review for publication.',
      },
      {
        kind: 'links',
        title: 'Giving and accountability',
        items: [
          { title: 'Giving and refunds', body: 'Read the current position on contributions, receipts and refunds.', href: '/donation-policy' },
          { title: 'Safeguarding and concerns', body: 'Find information about how concerns can be raised.', href: '/safeguarding' },
          { title: 'Privacy', body: 'Read about personal information and how to find the contact channel.', href: '/privacy' },
        ],
      },
    ],
  },
  {
    path: '/privacy',
    eyebrow: 'Privacy notice · Under review',
    title: 'Your personal information.',
    intro: 'A privacy notice for public enquiries and applications is being prepared. A reviewed version, its effective date and a verified contact for privacy requests will be published before public intake opens.',
    sections: [
      {
        kind: 'editorial',
        title: 'Before sending information',
        body: 'Please keep medical records, identity documents and bank details out of general enquiries. If you are helping someone enquire about care, ask what they are comfortable sharing.',
      },
      {
        kind: 'notice',
        title: 'Questions about your information',
        body: 'The foundation’s verified contact for questions, corrections and privacy requests will be listed with its official contact information.',
        href: '/contact',
        label: 'Check contact arrangements',
      },
    ],
  },
  {
    path: '/terms',
    eyebrow: 'Website terms · Under review',
    title: 'Using this website.',
    intro: 'These pages explain the foundation’s purpose and its plans in Mehre. The full terms for public use are under review and will carry an effective date when approved.',
    sections: [
      {
        kind: 'editorial',
        title: 'Planning care or a visit',
        body: 'Care details and criteria will be published as they are confirmed. Admission requires a personal review, and travel to the foundation requires a confirmed appointment.',
        href: '/admissions',
        label: 'Read admission information',
      },
      {
        kind: 'editorial',
        title: 'Illustrations on the site',
        body: 'Images marked as concept illustrations depict imagined people, places or moments. The gallery explains the subject of each illustration.',
        href: '/gallery',
        label: 'View the gallery',
      },
    ],
  },
  {
    path: '/donation-policy',
    eyebrow: 'Giving policy · Under review',
    title: 'Giving, receipts and refunds.',
    intro: 'Online giving is currently closed. The foundation will publish its approved giving and refund policy, with an effective date, before accepting payments.',
    sections: [
      {
        kind: 'editorial',
        title: 'Receipts and payment questions',
        body: 'Available giving methods, receipt arrangements, refund requests and a verified contact for payment questions will be set out here. The foundation has made no public tax-benefit claim.',
      },
      {
        kind: 'notice',
        title: 'Contributions from abroad',
        body: 'Foreign-source contributions are currently closed. Please check the foundation’s giving information for the options available.',
        href: '/donate',
        label: 'Check giving availability',
      },
    ],
  },
  {
    path: '/accessibility',
    eyebrow: 'Accessibility statement · Under review',
    title: 'Access to this website.',
    intro: 'Older people and the people who support them should be able to find, read and use the information here. A reviewed accessibility statement and feedback contact will be published when confirmed.',
    sections: [
      {
        kind: 'editorial',
        title: 'Finding your way',
        body: 'The site map groups the main pages by subject. It offers a direct route to information about the home, admissions, visiting and giving.',
        href: '/sitemap',
        label: 'Open the site map',
      },
      {
        kind: 'notice',
        title: 'Reporting a barrier',
        body: 'The official contact page will list the verified route for accessibility feedback. When reporting a problem, the page name and the action you were trying to complete can help us understand it.',
        href: '/contact',
        label: 'Check feedback arrangements',
      },
    ],
  },
  {
    path: '/safeguarding',
    eyebrow: 'Safeguarding notice · Under review',
    title: 'Safeguarding and concerns.',
    intro: 'Privacy, dignity and personal choice guide our plans for the home. Safeguarding arrangements, a complaints process and the responsible contact are being developed.',
    sections: [
      {
        kind: 'editorial',
        title: 'Visits and volunteering',
        body: 'Visitor guidance and volunteer role descriptions will set out the safeguards and supervision that apply. Please wait for confirmed arrangements before visiting or offering activities on site.',
        href: '/get-involved/volunteer',
        label: 'Read about volunteering',
      },
      {
        kind: 'notice',
        title: 'Raising a concern',
        body: 'A verified contact for concerns will be published before relevant activities open. Please keep sensitive personal details private while that channel is being established.',
        href: '/contact',
        label: 'Check contact information',
      },
    ],
  },
]
