export const maxGalleryCards = 8;

export const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

export function galleryJSON(cards) {
  return JSON.stringify(cards).replace(/</g, '\\u003c');
}

export function galleryFigures(cards) {
  return cards.map((card, index) => `<figure><a class="gallery-card" data-gallery-card="${index}" href="${escapeHTML(card.src)}"><img src="${escapeHTML(card.src)}" loading="lazy" decoding="async" alt=""><span class="gallery-label">${escapeHTML(card.title)}</span></a><noscript><p>${escapeHTML(card.description)}</p></noscript></figure>`).join('');
}

export function applyGallery(document, cards) {
  const figures = galleryFigures(cards);
  const data = galleryJSON(cards);
  let html = document
    .replace('data-gallery-size="4"', `data-gallery-size="${cards.length}"`)
    .replace(/<!--gallery:start-->[\s\S]*?<!--gallery:end-->/g, () => figures)
    .replace(/(<script id="cinematic-gallery" type="application\/json">)[\s\S]*?(<\/script>)/, (_, start, end) => start + data + end);
  if (cards.some(card => card.caption !== 'Illustrative photograph')) {
    html = html.replace(' &nbsp; / &nbsp; Illustrative photographs', '');
  }
  return cards.length === 0 ? html.replaceAll('href="#memories"', 'href="#home-life"') : html;
}
