export function studioBridge(document:string,revision:number) {
  const script = `(() => {
    if (window.parent === window) return;
    const send = value => window.parent.postMessage(value, location.origin);
    let editing = false;
    let selection;
    document.addEventListener('click', event => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest('a[href]');
      const field = event.target.closest('[data-studio-field],[data-action],[data-gallery-index],[data-gallery-card],.scene');
      if (link && !link.getAttribute('href').startsWith('#')) event.preventDefault();
      if (!editing || !field) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (selection) selection.style.outline = '';
      selection = field;
      selection.style.outline = '2px solid #2868b0';
      const index = field.dataset.galleryIndex ?? field.dataset.galleryCard;
      const gallery = JSON.parse(document.getElementById('cinematic-gallery').textContent);
      send({type:'studio-preview-selection',field:field.dataset.studioField,action:field.dataset.action,chapter:field.closest('.scene')?.id,card:index == null ? undefined : gallery[Number(index)]?.id});
    },true);
    window.addEventListener('message',event => {
      if (event.origin !== location.origin || event.source !== window.parent || event.data?.type !== 'studio-preview-mode') return;
      editing = event.data.editing === true;
      if (!editing && selection) selection.style.outline = '';
    });
    window.addEventListener('load',() => send({type:'studio-preview-ready',revision:${revision}}),{once:true});
  })();`
  return document.replace('</body>', () => '<script>' + script + '</script></body>')
}
