import type { ComponentPropsWithRef, ReactNode } from 'react'

type Props = ComponentPropsWithRef<'details'> & { label: ReactNode }

export function StaffDisclosure({ label, children, ...props }: Props) {
  return <details {...props}>
    <summary>{label}</summary>
    {children}
  </details>
}
