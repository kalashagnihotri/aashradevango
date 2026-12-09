const donationLink = { label: 'Donate', href: '/donate' }
const admissionLink = { label: 'Admission form', href: '/admissions/apply' }
const appointmentLink = { label: 'Request an appointment', href: '/visit/request' }

export const landingNavigation = [{ label: 'Home', href: '/' }, donationLink, admissionLink, appointmentLink]

export const landingActions = {
  volunteering: { hidden: true },
  support: donationLink,
  admissions: admissionLink,
  visits: appointmentLink,
}
