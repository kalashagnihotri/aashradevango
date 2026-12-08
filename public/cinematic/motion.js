(()=>{
'use strict';
// All camera movement is a transform of a real photograph. There is no 3D scene,
// canvas, scroll hijacking, or framework dependency.
const root=document.documentElement,stage=document.querySelector('#stage'),header=document.querySelector('#header'),rail=document.querySelector('.rail'),index=document.querySelector('.chapter-index'),progress=document.querySelector('.progress i'),hud=document.querySelector('.hud'),scrim=document.querySelector('.scrim'),guides=document.querySelector('.reel-guides'),explore=document.querySelector('.explore'),mq=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=[...document.querySelectorAll('.scene')],markers=[...document.querySelectorAll('.marker')];
const readData = (id, fallback) => {
  const element = document.getElementById(id);
  return element ? JSON.parse(element.textContent) : fallback;
};
const bundledCameraPhotos = [{"id":"hills","title":"The hills","pos":"center","origin":"68% 55%","src":"/cinematic/assets/hills.webp","alt":"Clouds over a green valley in Himachal Pradesh","description":"A valley in the Himalayan foothills, the landscape that frames our vision for a home in Himachal Pradesh.","caption":"Illustrative photograph"},{"id":"portrait","title":"A familiar smile","pos":"65% 43%","origin":"65% 43%","src":"/cinematic/assets/portrait.webp","alt":"An older woman stands beside a timber doorway","description":"A familiar face at the doorway captures the welcome we hope to offer at Aashrayalaya.","caption":"Illustrative photograph"},{"id":"hands","title":"A hand to hold","pos":"50% 50%","origin":"50% 50%","src":"/cinematic/assets/hands.webp","alt":"One person rests a hand on another’s shoulder","description":"A steadying hand is a small gesture of care. The photograph reflects the everyday support we want to make possible for elders.","caption":"Illustrative photograph"},{"id":"room","title":"A place to rest","pos":"center","origin":"60% 52%","src":"/cinematic/assets/room.webp","alt":"A quiet room with warm light coming through a window","description":"A quiet room with a chair by the window illustrates the comfort and space to rest that we envision for our residents.","caption":"Illustrative photograph"},{"id":"village","title":"A sense of belonging","pos":"center","origin":"55% 55%","src":"/cinematic/assets/village.webp","alt":"A village below a wooded Himachali hillside","description":"A hillside village evokes the sense of community and connection to place that guides the foundation’s work in Himachal Pradesh.","caption":"Illustrative photograph"}];
const cameraPhotos = readData('cinematic-camera', bundledCameraPhotos);
const gallery = readData('cinematic-gallery', []);
const motion = readData('cinematic-motion', {});
const names = readData('cinematic-names', ["A place to belong","A lifetime of stories","The little things","A life in frames","The home we envision","Our promise","Rooted in kindness","The next chapter"]);
const photos = [...cameraPhotos];
const allGallerySlots = gallery.map(card => {
  const cameraIndex = cameraPhotos.findIndex((photo, index) => index > 0 && photo.src === card.src &&
    photo.pos === card.pos && photo.origin === card.origin &&
    JSON.stringify(photo.devicePositions ?? {}) === JSON.stringify(card.devicePositions ?? {}));
  const reused = cameraIndex > 0 && photos[cameraIndex] === cameraPhotos[cameraIndex];
  const index = reused ? cameraIndex : photos.length;
  photos[index] = card;
  return index;
});
let gallerySlots = allGallerySlots;
const cardIds = new Map(allGallerySlots.map((slot, index) => [slot, String(gallery[index].id ?? gallery[index].key ?? `photo-${index + 1}`)]));
const collageFrames = function collageFrames(width, height, count, copyBottom = 0, { spread = 1, rotation = 1, placements = [] } = {}) {
  if (!count) return [];
  const mobile = width <= 820;
  const compact = height < 660;
  const bound = (value, min, max) => Math.min(max, Math.max(min, value));
  const adjust = (frame, index) => {
    const placement = placements[index];
    if (spread === 1 && rotation === 1 && !placement) return frame;
    const x = (frame.x + frame.w / 2 - width / 2) * spread + width / 2 - frame.w / 2;
    const bottom = height - frame.h - 8;
    return {
      ...frame,
      x: bound(x + (placement?.x ?? 0) * frame.w, 8, width - frame.w - 8),
      y: bound(frame.y + (placement?.y ?? 0) * frame.h, Math.min(copyBottom + 12, bottom), bottom),
      r: frame.r * rotation + (placement?.rotation ?? 0),
    };
  };

  if (!mobile && count === 4) {
    const w = Math.min(width * .214, height * .34, 340);
    const h = Math.min(height * (compact ? .39 : .46), w * 1.26);
    const centerX = [.165, .385, .615, .825];
    const centerY = compact ? [.65, .72, .64, .70] : [.59, .67, .58, .65];
    return centerX.map((center, index) => adjust({
      x: width * center - w / 2, y: height * centerY[index] - h / 2, w, h,
      r: [-7, 5, -5, 6][index], pad: 10, foot: 37,
    }, index));
  }

  const columns = Math.min(count, mobile ? (count > 6 ? 3 : 2) : 4);
  const rows = Math.ceil(count / columns);
  const gap = mobile ? 12 : 24;
  const top = Math.max(height * (mobile ? (height < 690 ? .36 : .34) : .33), copyBottom + 16);
  const maxWidth = rows > 1 ? (mobile ? 205 : 275) : (mobile ? 260 : 340);
  const w = Math.min((width - (mobile ? 50 : width * .13) - gap * (columns - 1)) / columns, maxWidth);
  const h = Math.min((height * .91 - top - gap * (rows - 1)) / rows, w * 1.15,
    height * (mobile ? (rows === 1 ? .42 : .25) : .46));
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    const inRow = Math.min(columns, count - row * columns);
    const left = (width - inRow * w - (inRow - 1) * gap) / 2;
    const offset = index % columns;
    return adjust({
      x: left + offset * (w + gap), y: top + row * (h + gap) + (offset % 2 ? 9 : 0), w, h,
      r: [-3, 3, -2, 3][index % 4], pad: mobile ? 6 : 9, foot: mobile ? 25 : 34,
    }, index);
  });
};
const reelFrames = function reelFrames(width, height, count, direction = 'forward') {
  const mobile = width <= 820;
  const w = mobile ? width * .73 : Math.min(width * .36, 560);
  const h = mobile ? height * .41 : height * (height < 660 ? .39 : .45);
  const gap = mobile ? 14 : 24;
  const y = height * (mobile ? .38 : height < 660 ? .40 : .35);
  const start = count === 1 ? (width - w) / 2 : mobile ? 25 : width * .065;
  return Array.from({ length: count }, (_, index) => {
    const x = start + index * (w + gap);
    return { x: direction === 'reverse' ? width - x - w : x, y, w, h, pad: mobile ? 6 : 9, foot: mobile ? 28 : 36 };
  });
};
const selectReelFrame = function selectReelFrame(frames, width, travel, pointer, focusedIndex = -1) {
  if (pointer && pointer.x >= 0 && pointer.x < width) {
    const hit = frames.findIndex(frame => {
      const left = frame.x - travel;
      return pointer.x >= left && pointer.x < left + frame.w && pointer.y >= frame.y && pointer.y < frame.y + frame.h;
    });
    if (hit !== -1) return hit;
  }

  const focused = frames[focusedIndex];
  if (focused && focused.x - travel < width && focused.x + focused.w - travel > 0) return focusedIndex;
  const distance = frame => Math.abs(frame.x - travel + frame.w / 2 - width / 2);
  return frames.reduce((closest, frame, index) => closest === -1 || distance(frame) < distance(frames[closest]) ? index : closest, -1);
};
const expansionStart = .73;
const reelCut = motion.reelHandoff === 'cut';
const visibleChapters = gallery.length ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 4, 5, 6, 7];
const nextChapter = chapter => chapter === 1 && !gallery.length ? 4 : chapter + 1;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>{const q=clamp((v-a)/(b-a));return q*q*(3-2*q)},px=v=>`${Math.round(v*100)/100}px`;
const bounded = (value, min, max, fallback) => typeof value === 'number' && Number.isFinite(value) ? clamp(value, min, max) : fallback;
const shortViewport = matchMedia('(max-height: 520px), (max-width: 359px)');
const phoneViewport = matchMedia('(max-width: 600px)');
const tabletViewport = matchMedia('(max-width: 1024px)');
const device = () => phoneViewport.matches ? 'phone' : tabletViewport.matches ? 'tablet' : 'desktop';
const photoPosition = photo => photo.devicePositions?.[device()] ?? photo;
const copyBlocks = scenes.map(scene => scene.querySelector('.copy'));
const valueLines = [...scenes[5].querySelectorAll('.value-line')];
const count = document.querySelector('#count');
const chapterName = document.querySelector('#chapter-name');
const photoLayer = document.querySelector('#photos');
const lowMotion = root.dataset.motion === 'low';
const cameraZoom = scale => 1 + (scale - 1) * (lowMotion ? .45 : 1);

const dialog = document.querySelector('#photo-card-dialog');
const dialogImage = dialog.querySelector('.card-dialog-image');
const dialogTitle = dialog.querySelector('#photo-card-title');
const dialogDescription = dialog.querySelector('#photo-card-description');
const dialogCaption = dialog.querySelector('.card-dialog-caption');
const dialogClose = dialog.querySelector('.card-dialog-close');
let dialogOpener;
let dialogScroll;
let pointerDownOutside = false;

function openCard(photo, opener) {
  if (dialog.open) return;
  stopStudioPlayback();
  dialogOpener = opener;
  dialogScroll = window.scrollY;
  dialogImage.src = photo.src;
  dialogImage.alt = photo.alt || '';
  dialogTitle.textContent = photo.title;
  dialogDescription.textContent = photo.description;
  dialogCaption.textContent = photo.caption || '';
  dialogCaption.hidden = !photo.caption;
  root.classList.toggle('card-gutter', window.innerWidth > root.clientWidth);
  root.classList.add('card-open');
  dialog.showModal();
  dialogClose.focus({ preventScroll: true });
  if (window.scrollY !== dialogScroll) window.scrollTo({ top: dialogScroll, behavior: 'instant' });
}

function closeCard() {
  dialog.close();
  pointerDownOutside = false;
  root.classList.remove('card-open', 'card-gutter');
  if (window.scrollY !== dialogScroll) window.scrollTo({ top: dialogScroll, behavior: 'instant' });
  if (dialogOpener?.getClientRects().length && !dialogOpener.inert) dialogOpener.focus({ preventScroll: true });
}

dialogClose.addEventListener('click', closeCard);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeCard();
});
dialog.addEventListener('pointerdown', event => { pointerDownOutside = event.target === dialog; });
dialog.addEventListener('click', event => {
  if (pointerDownOutside && event.target === dialog) closeCard();
});

const tiles = photos.map((photo, i) => {
  const el = document.createElement('div');
  el.className = 'tile';
  el.innerHTML = '<div class="photo-window"><img alt="" decoding="async"><span class="image-missing"><span></span></span></div><div class="tile-caption" aria-hidden="true"><span></span><b></b></div>';
  el.querySelector('.image-missing span').textContent = photo.title + ' — Photograph unavailable';
  el.querySelector('.tile-caption span').textContent = photo.title;
  const order = allGallerySlots.indexOf(i);
  el.querySelector('.tile-caption b').textContent = String(order < 0 ? i : order + 1).padStart(2, '0');
  let button;
  if (order !== -1 || i === 4) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile-action';
    button.tabIndex = -1;
    button.inert = true;
    button.setAttribute('aria-label', 'Open ' + photo.title);
    button.setAttribute('aria-haspopup', 'dialog');
    if (order !== -1) {
      button.dataset.galleryIndex = String(order);
      button.addEventListener('focus', () => {
        if (isReelSelecting() && button.tabIndex === 0) candidatePhoto = i;
      });
    }
    button.addEventListener('click', () => {
      if (order !== -1 && isReelSelecting()) {
        explicitPhoto = i;
        request();
      }
      openCard(photo, button);
    });
    el.append(button);
  }
  photoLayer.append(el);
  return { el, button, img: el.querySelector('img'), loaded: false, photoSlot: i };
});

function setPhotoPosition(tile, position) {
  if (tile.position === position) return;
  tile.position = position;
  tile.el.style.setProperty('--pos', position.pos);
  tile.el.style.setProperty('--origin', position.origin);
}

function load(i, priority = 'auto') {
  const tile = tiles[i];
  if (tile.loaded) return;
  tile.loaded = true;
  tile.img.fetchPriority = priority;
  tile.img.addEventListener('error', () => tile.el.classList.add('failed'), { once: true });
  tile.img.src = photos[i].src;
}

let W = 0, H = 0, mobile = false, positions = [], layouts, raf = 0;
let chapter = 0, last = -1, enhanced = false, footerVisible = false, focusChapter = null;

function prepareChapterPhotos(chapter) {
  if (chapter === 1 || chapter === 2) {
    // Begin the gallery while the preceding portrait is still on screen.
    for (const slot of gallerySlots) load(slot, 'low');
    if (!gallerySlots.length) load(3, 'low');
  }
  if (chapter === 3 || chapter === 4) load(2, 'low');
  if (chapter === 5) load(4, 'low');
}
const dots = scenes.map((scene, i) => {
  const link = document.createElement('a');
  link.href = '#' + scene.id;
  link.setAttribute('aria-label', names[i]);
  link.hidden = !visibleChapters.includes(i);
  rail.append(link);
  return link;
});
const state=(x=0,y=0,w=W,h=H,extra={})=>({x,y,w,h,o:1,r:0,z:1,pad:0,foot:0,cap:0,zoom:1,clip:0,...extra});
const full=(extra={})=>state(0,0,W,H,extra);
const hidden=()=>state(0,0,1,1,{o:0});
function blend(a,b,t){const out={};for(const k in a)out[k]=lerp(a[k],b[k],t);return out}
function blank(){return photos.map(()=>hidden())}
function cards() {
  const out = blank();
  const copy = copyBlocks[2];
  const frames = collageFrames(W, H, gallerySlots.length, copy.offsetTop + copy.offsetHeight, {
    spread: bounded(motion.collageSpread, .75, 1.3, 1),
    rotation: bounded(motion.collageRotation, 0, 1.5, 1),
    placements: gallerySlots.map(id => {
      const placement = photos[id].placement;
      return placement && {
        x: bounded(placement.x, -.1, .1, 0),
        y: bounded(placement.y, -.1, .1, 0),
        rotation: bounded(placement.rotation, -10, 10, 0),
      };
    }),
  });
  gallerySlots.forEach((id, i) => {
    const { x, y, w, h, ...frame } = frames[i];
    out[id] = state(x, y, w, h, { ...frame, cap: 1, z: 2 + i, zoom: 1.02 });
  });
  return out;
}

function reel() {
  const out = blank();
  const frames = reelFrames(W, H, gallerySlots.length, motion.reelDirection);
  gallerySlots.forEach((id, i) => {
    const { x, y, w, h, ...frame } = frames[i];
    out[id] = state(x, y, w, h, { ...frame, cap: 1, z: 2 + i });
  });
  return out;
}
function split(){if(mobile){return state(25,H*.13,W-50,H*.31,{z:2})}return state(W*.53,H*.14,W*.405,H*.73,{z:2})}
function postcard(){if(mobile)return state(25,H*.115,W-50,H*(H<690?.29:.36),{pad:7,foot:25,cap:1,z:2});return state(W*.55,H*.14,W*.385,H*.73,{pad:12,foot:40,cap:1,z:2})}
let candidatePhoto, explicitPhoto, testPhoto, handoff;
const homePhoto = () => handoff?.photo ?? 3;
const travelAt = progress => layouts.reelTravel * ease(0, expansionStart, progress);
const isReelSelecting = () => chapter === 3 && !handoff && !!layouts;

window.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !isReelSelecting()) return;
  const point = document.elementFromPoint(event.clientX, event.clientY);
  const index = point?.closest('.tile-action')?.dataset.galleryIndex;
  if (index !== undefined) candidatePhoto = allGallerySlots[Number(index)];
}, { passive: true });

function updateReelSelection(progress, previousChapter) {
  if (chapter < 3 || (chapter === 3 && progress < expansionStart)) {
    if (handoff || chapter < 3) candidatePhoto = undefined;
    if (chapter < 3) explicitPhoto = undefined;
    handoff = undefined;
    return;
  }
  if (handoff || !gallerySlots.length) return;

  // Keep the selected source and crop across chapters and through reverse playback.
  const configured = gallerySlots.find(id => cardIds.get(id) === motion.defaultReelCardId);
  const candidate = previousChapter === 3 ? candidatePhoto : undefined;
  const choice = [testPhoto, explicitPhoto, candidate, configured].find(id => gallerySlots.includes(id));
  const centered = selectReelFrame(gallerySlots.map(id => layouts.reel[id]), W, layouts.reelTravel, null);
  const photo = choice ?? gallerySlots[centered];
  handoff = { photo, position: photoPosition(photos[photo]) };
}

function transitionGeometry() {
  const frame = layouts.reel[homePhoto()];
  const left = frame.x - layouts.reelTravel;
  const visibleWidth = Math.min(W, left + frame.w) - Math.max(0, left);
  if (reelCut || visibleWidth >= frame.w * .45) return { start: expansionStart, travel: layouts.reelTravel };
  // Bring an early, deliberately chosen card back into view before it expands.
  return { start: .82, travel: frame.x + frame.w / 2 - W / 2 };
}

const deep=[16,46,35],paper=[245,243,227],rgb=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')})`;
// Each chapter ends with the next chapter's opening composition. Time inside
// each chapter is scroll progress, so the handoffs work in both directions.
function composition(chapter, progress) {
  let a = blank();
  let shade = 0, light = 0, lines = [1, 1, 1], film = 0, copyOut = 0, next = 0;

  switch (chapter) {
    case 0: {
      const dissolve = ease(.47, 1, progress);
      const push = lerp(1, 1.26, ease(0, 1, progress));
      a[0] = full({ zoom: push });
      a[1] = full({ o: dissolve, z: 2, zoom: lerp(1.16, 1, dissolve), clip: lerp(10, 0, dissolve) });
      shade = 1;
      copyOut = ease(.42, .76, progress);
      next = ease(.73, 1, progress);
      break;
    }
    case 1: {
      const gather = ease(.53, 1, progress);
      const push = lerp(1, 1.08, ease(0, .53, progress));
      const first = gallerySlots[0];
      if (first === 1) {
        a[1] = blend(full({ z: 2, zoom: push }), layouts.cards[1], gather);
      } else if (first !== undefined) {
        a[1] = blend(full({ z: 1, zoom: push }), { ...layouts.cards[first], o: 0, z: 1 }, gather);
        a[first] = blend(full({ o: 0, z: 2 }), layouts.cards[first], gather);
      } else {
        a[1] = full({ o: 1 - gather, zoom: push });
        a[3] = full({ o: gather, z: 2 });
      }
      light = gallery.length ? gather : 0;
      shade = 1 - light;
      copyOut = ease(.47, .76, progress);
      next = ease(.82, 1, progress);
      break;
    }
    case 2: {
      const { cards, reel } = layouts;
      const align = ease(.70, 1, progress);
      gallerySlots.forEach((id, order) => {
        const card = cards[id];
        if (order === 0) {
          a[id] = blend(card, reel[id], align);
          return;
        }
        const start = .07 + (order - 1) * Math.min(.17, .36 / Math.max(1, gallerySlots.length - 2));
        const reveal = ease(start, start + .18, progress);
        const side = order % 2 ? -1 : 1;
        const entry = { ...card, x: card.x + 35 * side, y: card.y + H * .055, r: card.r + 7 * side, o: 0 };
        a[id] = blend(blend(entry, card, reveal), reel[id], align);
      });
      light = 1 - align;
      film = align;
      copyOut = ease(.72, .91, progress);
      next = ease(.88, 1, progress);
      break;
    }
    case 3: {
      const geometry = progress >= expansionStart ? transitionGeometry() : null;
      const travel = geometry && geometry.start > expansionStart
        ? lerp(layouts.reelTravel, geometry.travel, ease(expansionStart, geometry.start, progress))
        : travelAt(progress);
      const expand = reelCut ? 0 : ease(geometry?.start ?? expansionStart, 1, progress);
      a = layouts.reel.map((frame, id) => {
        const x = frame.x - travel;
        const top = photos.length + 2;
        if (id === homePhoto() && expand > 0) return blend({ ...frame, x, z: top }, full({ z: top }), expand);
        const side = x + frame.w / 2 < W / 2 ? -1 : 1;
        return { ...frame, x: x + side * W * .25 * expand, o: frame.o * (1 - expand) };
      });
      shade = expand;
      film = 1 - expand;
      copyOut = reelCut ? 0 : ease(.68, .87, progress);
      next = reelCut ? 0 : ease(.88, 1, progress);
      break;
    }
    case 4: {
      const split = ease(.55, 1, progress);
      const push = lerp(1, 1.12, ease(0, .55, progress));
      a[homePhoto()] = blend(full({ zoom: push, z: 2 }), layouts.split, split);
      light = split;
      shade = 1 - split;
      copyOut = ease(.45, .77, progress);
      next = ease(.82, 1, progress);
      lines = [ease(.83, 1, progress), 0, 0];
      break;
    }
    case 5: {
      const dissolve = ease(.12, .46, progress);
      const expand = ease(.72, 1, progress);
      const outgoing = homePhoto();
      if (outgoing === 2) {
        a[2] = layouts.split;
      } else {
        a[outgoing] = { ...layouts.split, o: dissolve === 1 ? 0 : 1, z: 2 };
        a[2] = { ...layouts.split, o: dissolve, z: 3, clip: lerp(14, 0, dissolve) };
      }
      if (expand > 0) a[4] = blend({ ...layouts.split, o: 0, z: 5, clip: 12 }, full({ z: 5 }), expand);
      light = 1 - expand;
      shade = expand;
      lines = [1, ease(.07, .26, progress), ease(.30, .50, progress)];
      copyOut = ease(.70, .90, progress);
      next = ease(.89, 1, progress);
      break;
    }
    case 6: {
      const frame = ease(.56, 1, progress);
      const push = lerp(1, 1.13, ease(0, .56, progress));
      a[4] = blend(full({ z: 2, zoom: push }), layouts.postcard, frame);
      light = frame;
      shade = 1 - frame;
      copyOut = ease(.48, .76, progress);
      next = ease(.82, 1, progress);
      break;
    }
    case 7:
      a[4] = layouts.postcard;
      light = 1;
      break;
  }

  return { a, shade, light, lines, film, copyOut, next };
}

function renderTile(tile, frame, stageOffset) {
  const { style } = tile.el;
  const visible = frame.o >= .001;
  if (tile.button) {
    const isCard = visible && frame.cap > 0;
    if (tile.button.inert === isCard) tile.button.inert = !isCard;
    const screenY = frame.y + stageOffset;
    const inView = frame.x < W && frame.x + frame.w > 0 && screenY < H && screenY + frame.h > 0;
    const tabIndex = isCard && inView ? 0 : -1;
    if (tile.button.tabIndex !== tabIndex) tile.button.tabIndex = tabIndex;
    const active = isReelSelecting() && tabIndex === 0 && cardIds.has(tile.photoSlot);
    if (active) tile.button.setAttribute('aria-pressed', String(tile.photoSlot === (testPhoto ?? explicitPhoto)));
    else tile.button.removeAttribute('aria-pressed');
  }
  if (!visible && style.visibility === 'hidden') return;
  style.opacity = frame.o.toFixed(4);
  style.visibility = visible ? 'visible' : 'hidden';
  if (!visible) return;

  style.zIndex = String(Math.round(frame.z));
  style.width = px(Math.max(1, frame.w));
  style.height = px(Math.max(1, frame.h));
  style.transform = `translate3d(${px(frame.x)},${px(frame.y)},0) rotate(${frame.r.toFixed(3)}deg)`;
  style.setProperty('--pad', px(frame.pad));
  style.setProperty('--foot', px(frame.foot));
  style.setProperty('--caption', frame.cap.toFixed(3));
  style.setProperty('--zoom', cameraZoom(frame.zoom).toFixed(4));
  style.clipPath = frame.clip > .05
    ? `inset(${frame.clip * .55}% ${frame.clip * .4}% ${frame.clip * .55}% ${frame.clip}%)`
    : 'none';
  style.boxShadow = frame.pad > 1 ? '0 12px 32px #102e2320' : 'none';
}

function paint() {
  raf = 0;
  if (!enhanced || !positions.length) return;

  const y = window.scrollY;
  const stop = positions.at(-1).end - H;
  const previousChapter = chapter;
  chapter = positions.findLastIndex(position => position && position.start <= y + .51);
  chapter = Math.max(0, chapter);
  const position = positions[chapter];
  const localProgress = clamp((y - position.start) / (position.end - position.start));
  updateReelSelection(localProgress, previousChapter);
  const frame = composition(chapter, localProgress);
  let current = frame.copyOut < .55 ? chapter : -1;
  const incoming = nextChapter(chapter);
  if (frame.next > .55) current = incoming;

  stage.style.backgroundColor = rgb(deep, paper, frame.light);
  scrim.style.opacity = frame.shade.toFixed(3);
  guides.style.opacity = frame.film.toFixed(3);

  if (chapter !== last) prepareChapterPhotos(chapter);
  const stageOffset = Math.min(0, stop - y);
  tiles.forEach((tile, i) => {
    const position = handoff?.photo === i && chapter <= 5 ? handoff.position : photoPosition(photos[i]);
    setPhotoPosition(tile, position);
    if (frame.a[i].o > 0) load(i);
    renderTile(tile, frame.a[i], stageOffset);
  });

  footerVisible = y > stop + 15;
  scenes.forEach((scene, i) => {
    const opacity = i === chapter ? 1 - frame.copyOut : i === incoming ? frame.next : 0;
    const active = i === current;
    scene.style.opacity = opacity.toFixed(3);
    scene.style.visibility = opacity < .001 ? 'hidden' : 'visible';
    scene.classList.toggle('active', active);
    if (scene.inert === active) {
      scene.inert = !active;
      scene.setAttribute('aria-hidden', String(!active));
    }
    if (opacity > 0) {
      const shift = i === chapter ? -14 * frame.copyOut : 16 * (1 - frame.next);
      copyBlocks[i].style.transform = `translateY(${shift}px)`;
    }
  });

  valueLines.forEach((line, i) => {
    const visibility = chapter === 4 || chapter === 5 ? frame.lines[i] : 1;
    line.style.opacity = visibility.toFixed(3);
    line.style.transform = `translateY(${(1 - visibility) * 19}px)`;
  });
  const light = frame.light > .58;
  const footerAtHeader = footerVisible && positions.at(-1).end - y <= header.offsetHeight;
  header.classList.toggle('light', light && !footerAtHeader);
  header.style.setProperty('--header-light', footerAtHeader ? 0 : frame.light.toFixed(3));
  rail.classList.toggle('light', light);
  index.classList.toggle('light', light);
  hud.style.visibility = footerVisible ? 'hidden' : 'visible';
  progress.style.transform = `scaleX(${clamp(y / Math.max(1, stop))})`;

  if (chapter !== last) {
    last = chapter;
    count.textContent = `${String(visibleChapters.indexOf(chapter) + 1).padStart(2, '0')} / ${String(visibleChapters.length).padStart(2, '0')}`;
    chapterName.textContent = names[chapter];
    dots.forEach((dot, i) => {
      if (i === chapter) dot.setAttribute('aria-current', 'location');
      else dot.removeAttribute('aria-current');
    });
  }
  if (focusChapter !== null && current === focusChapter && !footerVisible) {
    scenes[focusChapter].focus({ preventScroll: true });
    focusChapter = null;
  }
  updateStudioState();
}

function request() {
  if (!raf && enhanced) raf = requestAnimationFrame(paint);
}

function measure() {
  if (!enhanced) return;
  const priorRange = studio?.mode === 'timeline' ? studioRange() : null;
  const priorProgress = priorRange ? progressInRange(priorRange) : null;
  W = stage.clientWidth;
  H = stage.clientHeight;
  mobile = W <= 820;
  const strip = reel();
  const first = strip[gallerySlots[0]];
  const destination = strip[gallerySlots.at(-1)];
  const reelTravel = destination ? destination.x + destination.w / 2 - W / 2 : 0;
  layouts = { cards: cards(), reel: strip, reelTravel, split: split(), postcard: postcard() };
  if (first) {
    guides.style.setProperty('--reel-top', px(first.y - 10));
    guides.style.setProperty('--reel-bottom', px(first.y + first.h + 10));
  }
  const y = window.scrollY;
  positions = markers.map((marker, index) => {
    if (!visibleChapters.includes(index)) return null;
    const bounds = marker.getBoundingClientRect();
    return { start: bounds.top + y, end: bounds.bottom + y };
  });
  if (priorProgress !== null) seekStudio(priorProgress);
  request();
}

function navigate(hash, { focus = false, behavior = 'instant' } = {}) {
  const requested = hash.slice(1);
  const id = !gallery.length && ['memories', 'reel'].includes(requested) ? 'home-life' : requested;
  const target = document.getElementById(id);
  if (!target) return false;
  const scene = scenes.indexOf(target);
  focusChapter = null;
  if (enhanced && scene !== -1) {
    if (focus) focusChapter = scene;
    window.scrollTo({ top: positions[scene].start, behavior });
    request();
  } else {
    target.scrollIntoView({ block: 'start', behavior });
    if (focus) target.focus({ preventScroll: true });
  }
  return true;
}

function configure() {
  const enabled = !mq.matches && !shortViewport.matches && root.dataset.motion !== 'off' &&
    !(phoneViewport.matches && motion.mobileMotion === 'static');
  if (enabled === enhanced) return false;
  const active = enhanced ? (footerVisible ? '#contact' : '#' + scenes[chapter].id)
    : [...visibleChapters.map(index => scenes[index]), document.querySelector('#contact')].findLast(scene => scene.getBoundingClientRect().top <= 1);
  enhanced = enabled;
  root.classList.toggle('enhanced', enhanced);
  if (enhanced) {
    load(0, 'high');
    load(1, 'low');
    measure();
  } else {
    stopStudioPlayback();
    cancelAnimationFrame(raf);
    raf = 0;
    focusChapter = null;
    scenes.forEach((scene, i) => {
      scene.classList.remove('active');
      scene.style.removeProperty('opacity');
      scene.style.removeProperty('visibility');
      scene.inert = false;
      scene.removeAttribute('aria-hidden');
      copyBlocks[i].style.removeProperty('transform');
    });
    valueLines.forEach(line => line.removeAttribute('style'));
    stage.style.removeProperty('background-color');
    header.classList.remove('light');
    header.style.removeProperty('--header-light');
  }
  const destination = typeof active === 'string' ? active : active ? '#' + active.id : location.hash;
  if (destination) navigate(destination);
  updateStudioState();
  return true;
}

const reelMarker = markers[3];
const reelSpan = Number(reelMarker.style.getPropertyValue('--span'));
const staticGallery = [...document.querySelectorAll('[data-gallery-card]')];
let lastDevice;

function applyDeviceOptions() {
  const screen = device();
  if (screen === lastDevice) return;
  lastDevice = screen;
  const cap = screen === 'phone' ? motion.phoneCards : screen === 'tablet' ? motion.tabletCards : undefined;
  gallerySlots = allGallerySlots.slice(0, Number.isInteger(cap) ? clamp(cap, 1, 8) : allGallerySlots.length);
  const reelLength = clamp((gallerySlots.length - 1) / 3, .58, 1.85) * bounded(motion.reelScrollLength, .6, 2, 1);
  reelMarker.style.setProperty('--span', String(reelSpan * reelLength));
  if (handoff && !gallerySlots.includes(handoff.photo)) handoff = undefined;
  staticGallery.forEach(link => {
    const index = Number(link.dataset.galleryCard);
    link.closest('figure').hidden = index >= gallerySlots.length;
    link.querySelector('img').style.objectPosition = photoPosition(gallery[index]).pos;
  });
  if (cameraPhotos !== bundledCameraPhotos) {
    const destinations = [[0, 0], [1, 1], [5, 2], [4, 3], [6, 4], [7, 4]];
    destinations.forEach(([chapter, photoSlot]) => {
      const scene = scenes[chapter];
      const position = photoPosition(cameraPhotos[photoSlot]).pos;
      const positionOverride = position !== bundledCameraPhotos[photoSlot].pos ? position : '';
      const image = scene.querySelector('img');
      if (image) image.style.objectPosition = positionOverride;
      else if (positionOverride) scene.style.setProperty('--fallback-position', positionOverride);
      else scene.style.removeProperty('--fallback-position');
    });
  }
}

const studioScenes = visibleChapters.map(chapter => ({ id: scenes[chapter].id, label: names[chapter] }));
if (gallery.length) studioScenes.splice(4, 0, { id: 'reel-handoff', label: 'Reel → ' + names[4] });
const hasStudioScene = id => studioScenes.some(scene => scene.id === id);
const studio = root.dataset.studioPreview === 'true' && parent !== window &&
  new URLSearchParams(location.search).get('studio') === '1'
  ? { scene: hasStudioScene(location.hash.slice(1)) ? location.hash.slice(1) : scenes[0].id,
      mode: 'scroll', playback: null, frame: 0, lastReport: '', session: Date.now() + Math.random() }
  : null;

function studioRange() {
  if (!positions.length) return null;
  if (studio.scene === 'reel-handoff') {
    const reel = positions[3];
    const incoming = positions[4];
    return { start: lerp(reel.start, reel.end, expansionStart), end: lerp(incoming.start, incoming.end, .55) };
  }
  const chapter = scenes.findIndex(scene => scene.id === studio.scene);
  const range = positions[chapter];
  if (chapter === scenes.length - 1) return { start: range.start, end: Math.max(range.start + 1, range.end - H) };
  return range;
}

const progressInRange = (range) => clamp((scrollY - range.start) / Math.max(1, range.end - range.start));
const studioDuration = (range) => clamp((range.end - range.start) / 720, 1.5, 8);
const studioSpeed = value => [.5, 1, 2].includes(value) ? value : 1;

function seekStudio(progress) {
  const range = studioRange();
  if (!enhanced || !range) return;
  window.scrollTo({ top: lerp(range.start, range.end, progress), behavior: 'instant' });
  request();
}

function updateStudioState(force = false) {
  if (!studio) return;
  let range = enhanced ? studioRange() : null;
  if (range && studio.mode === 'scroll' && (scrollY < range.start - 1 || scrollY > range.end + 1)) {
    studio.scene = scenes[chapter].id;
    range = studioRange();
  }
  const testing = gallerySlots.includes(testPhoto) ? testPhoto : undefined;
  const active = [handoff?.photo, testing, explicitPhoto, candidatePhoto].find(id => gallerySlots.includes(id));
  const phases = range && studio.scene === 'reel-handoff' ? [0, .25, .5, .75, 1].map(sample => {
    if (sample === 0) return 'Selected card';
    if (sample === 1) return 'Next crop';
    const y = lerp(range.start, range.end, sample);
    if (y >= positions[4].start) return 'Incoming chapter';
    if (reelCut) return 'Hold reel';
    const start = lerp(positions[3].start, positions[3].end, transitionGeometry().start);
    return y < start ? 'Reposition' : 'Expand';
  }) : null;
  const state = {
    type: 'studio-motion-state', session: studio.session, scenes: studioScenes, scene: studio.scene,
    enabled: enhanced, mode: studio.mode, playing: !!studio.playback,
    distance: range ? Math.round(range.end - range.start) : 0,
    progress: range ? Math.round(progressInRange(range) * 1000) / 1000 : 0,
    cards: gallerySlots.map(id => ({ id: cardIds.get(id), label: photos[id].title })),
    testCard: cardIds.get(testing) ?? '',
    activeCard: cardIds.get(active) ?? '',
    phases,
  };
  const report = JSON.stringify(state);
  if (force || report !== studio.lastReport) {
    studio.lastReport = report;
    parent.postMessage(state, location.origin);
  }
}

function stopStudioPlayback() {
  if (!studio?.playback) return;
  cancelAnimationFrame(studio.frame);
  studio.playback = null;
  updateStudioState();
}

function playStudio(direction, speed) {
  const range = studioRange();
  if (!enhanced || !range || dialog.open) return;
  stopStudioPlayback();
  let progress = progressInRange(range);
  if (direction === -1 && progress <= .001) progress = 1;
  if (direction === 1 && progress >= .999) progress = 0;
  studio.mode = 'timeline';
  studio.playback = { speed };
  let previousTime = performance.now();
  function tick(now) {
    const duration = studioDuration(studioRange()) * 1000;
    progress = clamp(progress + direction * studio.playback.speed * Math.min(now - previousTime, 100) / duration);
    previousTime = now;
    seekStudio(progress);
    if (progress === (direction === 1 ? 1 : 0)) stopStudioPlayback();
    else studio.frame = requestAnimationFrame(tick);
  }
  seekStudio(progress);
  studio.frame = requestAnimationFrame(tick);
  updateStudioState();
}

if (studio) {
  const useNativeScroll = () => {
    stopStudioPlayback();
    studio.mode = 'scroll';
    updateStudioState();
  };
  window.addEventListener('wheel', useNativeScroll, { passive: true });
  window.addEventListener('touchmove', useNativeScroll, { passive: true });
  window.addEventListener('keydown', event => {
    if (!event.target.closest?.('button, a, input, select, textarea') &&
        ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) useNativeScroll();
  });
  window.addEventListener('message', event => {
    if (event.source !== parent || event.origin !== location.origin || event.data?.type !== 'studio-motion-command') return;
    const { action, scene, progress, direction, speed, id, mode } = event.data;
    switch (action) {
      case 'connect': updateStudioState(true); break;
      case 'select': {
        if (!hasStudioScene(scene)) break;
        stopStudioPlayback();
        studio.scene = scene;
        studio.mode = mode === 'scroll' || !enhanced ? 'scroll' : 'timeline';
        if (enhanced) seekStudio(bounded(progress, 0, 1, 0));
        else navigate('#' + (scene === 'reel-handoff' ? scenes[3].id : scene));
        updateStudioState();
        break;
      }
      case 'scrub':
      case 'reset':
        if (!enhanced) break;
        stopStudioPlayback();
        studio.mode = 'timeline';
        seekStudio(action === 'reset' ? 0 : bounded(progress, 0, 1, 0));
        break;
      case 'play':
        playStudio(direction === -1 ? -1 : 1, studioSpeed(speed));
        break;
      case 'speed': if (studio.playback) studio.playback.speed = studioSpeed(speed); break;
      case 'pause': stopStudioPlayback(); break;
      case 'scroll': useNativeScroll(); break;
      case 'card': {
        const match = gallerySlots.find(slot => cardIds.get(slot) === id);
        if (id !== '' && match === undefined) break;
        testPhoto = match;
        handoff = undefined;
        request();
        updateStudioState();
        break;
      }
    }
  });
}

document.querySelectorAll('[data-gallery-card], [data-postcard]').forEach(link => {
  if (link.hasAttribute('data-postcard')) link.setAttribute('aria-label', 'Open ' + photos[4].title);
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const photo = link.hasAttribute('data-postcard') ? photos[4] : gallery[Number(link.dataset.galleryCard)];
    if (photo) {
      event.preventDefault();
      openCard(photo, link);
    }
  });
});

document.addEventListener('pointerdown', event => {
  if (explore.open && !explore.contains(event.target)) explore.open = false;
});
explore.addEventListener('focusout', event => {
  if (event.relatedTarget && !explore.contains(event.relatedTarget)) explore.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && explore.open) {
    explore.open = false;
    explore.querySelector('summary').focus();
  }
});
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!document.getElementById(link.hash.slice(1))) return;
  const skip = link.classList.contains('skip');
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  explore.open = false;
  navigate(link.hash, { focus: true, behavior: enhanced && !skip ? 'smooth' : 'instant' });
});
window.addEventListener('hashchange', () => {
  if (location.hash) navigate(location.hash);
});
window.addEventListener('scroll', request, { passive: true });
window.addEventListener('resize', () => {
  applyDeviceOptions();
  if (!configure()) measure();
  if (!enhanced) updateStudioState();
}, { passive: true });
mq.addEventListener('change', configure);
shortViewport.addEventListener('change', configure);
root.classList.add('js');
root.classList.remove('motion-loading');
applyDeviceOptions();
configure();
if (location.hash) navigate(location.hash);
updateStudioState(true);
})();
