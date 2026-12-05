import type { CSSProperties } from 'react'
import type { Theme } from '@/cms/types'

export function foundationTheme(theme: Theme) {
  return {
    'data-palette': theme.palette,
    'data-font': theme.font,
    'data-density': theme.density,
    'data-motion': theme.motion,
    style: {
      '--ink': theme.ink,
      '--canvas': theme.surface,
      '--action': theme.accent,
      '--body': theme.bodySize / 16 + 'rem',
      '--scale': theme.headingScale ?? 1,
      '--weight': theme.headingWeight ?? 450,
      '--duration': (theme.motionDuration ?? 300) + 'ms',
    } as CSSProperties,
  }
}
