/** Choose the cards that visitors can see, preserving their saved order. */
export function visibleGalleryCards<T extends { enabled?: boolean | null }>(cards: readonly T[], count?: number | null) {
  return cards.filter(card => card.enabled !== false).slice(0, count ?? cards.length)
}
