(()=>{
'use strict';
// All camera movement is a transform of a real photograph. There is no 3D scene,
// canvas, scroll hijacking, timer-driven animation, or framework dependency.
const root=document.documentElement,stage=document.querySelector('#stage'),header=document.querySelector('#header'),rail=document.querySelector('.rail'),index=document.querySelector('.chapter-index'),progress=document.querySelector('.progress i'),hud=document.querySelector('.hud'),scrim=document.querySelector('.scrim'),guides=document.querySelector('.reel-guides'),menu=document.querySelector('.menu'),nav=document.querySelector('.nav'),mq=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=[...document.querySelectorAll('.scene')],markers=[...document.querySelectorAll('.marker')],names=["A place to belong","A lifetime of stories","The little things","A life in frames","The home we envision","Our promise","Rooted in kindness","The next chapter"];
const photos=[{"title":"The hills","pos":"center","origin":"68% 55%","src":"/cinematic/assets/hills.webp"},{"title":"A familiar smile","pos":"65% 43%","origin":"65% 43%","src":"/cinematic/assets/portrait.webp"},{"title":"A hand to hold","pos":"50% 50%","origin":"50% 50%","src":"/cinematic/assets/hands.webp"},{"title":"A place to rest","pos":"center","origin":"60% 52%","src":"/cinematic/assets/room.webp"},{"title":"A sense of belonging","pos":"center","origin":"55% 55%","src":"/cinematic/assets/village.webp"}];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>{const q=clamp((v-a)/(b-a));return q*q*(3-2*q)},px=v=>`${Math.round(v*100)/100}px`;
const shortViewport = matchMedia('(max-height: 520px), (max-width: 359px)');
const copyBlocks = scenes.map(scene => scene.querySelector('.copy'));
const valueLines = [...scenes[5].querySelectorAll('.value-line')];
const count = document.querySelector('#count');
const chapterName = document.querySelector('#chapter-name');
const photoLayer = document.querySelector('#photos');
const lowMotion = root.dataset.motion === 'low';
const cameraZoom = scale => 1 + (scale - 1) * (lowMotion ? .45 : 1);

const tiles = photos.map((photo, i) => {
  const el = document.createElement('div');
  el.className = 'tile';
  el.style.setProperty('--pos', photo.pos);
  el.style.setProperty('--origin', photo.origin);
  el.innerHTML = `<div class="photo-window"><img alt="" decoding="async"><span class="image-missing"><span></span></span></div><div class="tile-caption"><span></span><b>${String(i).padStart(2, '0')}</b></div>`;
  el.querySelector('.image-missing span').textContent = photo.title + ' — Photograph unavailable';
  el.querySelector('.tile-caption span').textContent = photo.title;
  photoLayer.append(el);
  return { el, img: el.querySelector('img'), loaded: false };
});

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
let photoPreloadScheduled = false;

function preloadPhotos() {
  if (photoPreloadScheduled) return;
  photoPreloadScheduled = true;
  load(0, 'high');
  load(1);
  tiles[0].img.decode().catch(() => {}).then(() => {
    if (enhanced) {
      for (let i = 2; i < tiles.length; i++) load(i, 'low');
    } else {
      photoPreloadScheduled = false;
    }
  });
}
const dots = scenes.map((scene, i) => {
  const link = document.createElement('a');
  link.href = '#' + scene.id;
  link.setAttribute('aria-label', names[i]);
  rail.append(link);
  return link;
});
const state=(x=0,y=0,w=W,h=H,extra={})=>({x,y,w,h,o:1,r:0,z:1,pad:0,foot:0,cap:0,zoom:1,clip:0,...extra});
const full=(extra={})=>state(0,0,W,H,extra);
const hidden=()=>state(0,0,1,1,{o:0});
function blend(a,b,t){const out={};for(const k in a)out[k]=lerp(a[k],b[k],t);return out}
function blank(){return photos.map(()=>hidden())}
function cards(){const out=blank();if(mobile){const gap=12,w=Math.min((W-2*25-gap)/2,205),top=H*(H<690?.36:.34),h=Math.min(H*.25,w*1.15),x=(W-w*2-gap)/2;[1,2,3,4].forEach((id,n)=>{out[id]=state(x+(n%2)*(w+gap),top+Math.floor(n/2)*(h+12)+(n%2?9:0),w,h,{r:[-3,3,-2,3][n],pad:6,foot:25,cap:1,z:2+n,zoom:1.02})})}else{const compact=H<660,w=Math.min(W*.214,H*.34,340),h=Math.min(H*(compact?.39:.46),w*1.26),cx=[.165,.385,.615,.825],cy=compact?[.65,.72,.64,.70]:[.59,.67,.58,.65];[1,2,3,4].forEach((id,n)=>{out[id]=state(W*cx[n]-w/2,H*cy[n]-h/2,w,h,{r:[-7,5,-5,6][n],pad:10,foot:37,cap:1,z:2+n,zoom:1.02})})}return out}
function reel(){const out=blank(),w=mobile?W*.73:Math.min(W*.36,560),h=mobile?H*.41:H*(H<660?.39:.45),gap=mobile?14:24,y=H*(mobile?.38:H<660?.40:.35),start=mobile?25:W*.065;[1,2,3,4].forEach((id,n)=>{out[id]=state(start+n*(w+gap),y,w,h,{pad:mobile?6:9,foot:mobile?28:36,cap:1,z:2+n,zoom:1})});return out}
function split(){if(mobile){return state(25,H*.13,W-50,H*.31,{z:2})}return state(W*.53,H*.14,W*.405,H*.73,{z:2})}
function postcard(){if(mobile)return state(25,H*.115,W-50,H*(H<690?.29:.36),{pad:7,foot:25,cap:1,z:2});return state(W*.55,H*.14,W*.385,H*.73,{pad:12,foot:40,cap:1,z:2})}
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
      a[1] = blend(full({ z: 2, zoom: push }), layouts.cards[1], gather);
      light = gather;
      shade = 1 - gather;
      copyOut = ease(.47, .76, progress);
      next = ease(.82, 1, progress);
      break;
    }
    case 2: {
      const { cards, reel } = layouts;
      const align = ease(.70, 1, progress);
      a[1] = blend(cards[1], reel[1], align);
      for (let id = 2; id <= 4; id++) {
        const start = .07 + (id - 2) * .17;
        const reveal = ease(start, start + .18, progress);
        const side = id % 2 ? 1 : -1;
        const card = cards[id];
        const entry = { ...card, x: card.x + 35 * side, y: card.y + H * .055, r: card.r + 7 * side, o: 0 };
        a[id] = blend(blend(entry, card, reveal), reel[id], align);
      }
      light = 1 - align;
      film = align;
      copyOut = ease(.72, .91, progress);
      next = ease(.88, 1, progress);
      break;
    }
    case 3: {
      const travel = layouts.reelTravel * ease(0, .76, progress);
      const expand = ease(.73, 1, progress);
      a = layouts.reel.map((frame, id) => {
        const x = frame.x - travel;
        if (id === 3) return blend({ ...frame, x, z: 9 }, full({ z: 9 }), expand);
        const side = x + frame.w / 2 < W / 2 ? -1 : 1;
        return { ...frame, x: x + side * W * .25 * expand, o: frame.o * (1 - expand) };
      });
      shade = expand;
      film = 1 - expand;
      copyOut = ease(.68, .87, progress);
      next = ease(.88, 1, progress);
      break;
    }
    case 4: {
      const split = ease(.55, 1, progress);
      const push = lerp(1, 1.12, ease(0, .55, progress));
      a[3] = blend(full({ zoom: push, z: 2 }), layouts.split, split);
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
      a[3] = { ...layouts.split, o: dissolve === 1 ? 0 : 1, z: 2 };
      a[2] = { ...layouts.split, o: dissolve, z: 3, clip: lerp(14, 0, dissolve) };
      a[4] = blend({ ...layouts.split, o: 0, z: 5, clip: 12 }, full({ z: 5 }), expand);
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

function renderTile(tile, frame) {
  const { style } = tile.el;
  const visible = frame.o >= .001;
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
  chapter = positions.findLastIndex(position => position.start <= y + .51);
  chapter = Math.max(0, chapter);
  const position = positions[chapter];
  const localProgress = clamp((y - position.start) / (position.end - position.start));
  const frame = composition(chapter, localProgress);
  let current = frame.copyOut < .55 ? chapter : -1;
  if (frame.next > .55) current = chapter + 1;

  stage.style.backgroundColor = rgb(deep, paper, frame.light);
  scrim.style.opacity = frame.shade.toFixed(3);
  guides.style.opacity = frame.film.toFixed(3);

  if (chapter !== 0) photos.forEach((_, i) => load(i));
  tiles.forEach((tile, i) => renderTile(tile, frame.a[i]));

  footerVisible = y > stop + 15;
  scenes.forEach((scene, i) => {
    const opacity = i === chapter ? 1 - frame.copyOut : i === chapter + 1 ? frame.next : 0;
    const active = i === current && !footerVisible;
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
  header.classList.toggle('light', light && !footerVisible);
  header.style.setProperty('--header-light', footerVisible ? 0 : frame.light.toFixed(3));
  rail.classList.toggle('light', light);
  index.classList.toggle('light', light);
  hud.style.visibility = footerVisible ? 'hidden' : 'visible';
  progress.style.transform = `scaleX(${clamp(y / Math.max(1, stop))})`;

  if (chapter !== last) {
    last = chapter;
    count.textContent = `${String(chapter + 1).padStart(2, '0')} / ${String(scenes.length).padStart(2, '0')}`;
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
}

function request() {
  if (!raf && enhanced) raf = requestAnimationFrame(paint);
}

function measure() {
  if (!enhanced) return;
  W = stage.clientWidth;
  H = stage.clientHeight;
  mobile = W <= 820;
  const strip = reel();
  const first = strip[1];
  const room = strip[3];
  layouts = { cards: cards(), reel: strip, reelTravel: room.x + room.w / 2 - W / 2, split: split(), postcard: postcard() };
  guides.style.setProperty('--reel-top', px(first.y - 10));
  guides.style.setProperty('--reel-bottom', px(first.y + first.h + 10));
  const y = window.scrollY;
  positions = markers.map(marker => {
    const bounds = marker.getBoundingClientRect();
    return { start: bounds.top + y, end: bounds.bottom + y };
  });
  request();
}

function navigate(hash, { focus = false, behavior = 'instant' } = {}) {
  const id = hash.slice(1);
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
  const enabled = !mq.matches && !shortViewport.matches && root.dataset.motion !== 'off';
  if (enabled === enhanced) return;
  const active = enhanced ? (footerVisible ? '#contact' : '#' + scenes[chapter].id)
    : [...scenes, document.querySelector('#contact')].findLast(scene => scene.getBoundingClientRect().top <= 1);
  enhanced = enabled;
  root.classList.toggle('enhanced', enhanced);
  if (enhanced) {
    preloadPhotos();
    measure();
  } else {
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
}

function closeMenu() {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
  menu.textContent = 'Menu';
}

menu.addEventListener('click', () => {
  if (nav.classList.contains('open')) closeMenu();
  else {
    nav.classList.add('open');
    menu.setAttribute('aria-expanded', 'true');
    menu.textContent = 'Close';
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!document.getElementById(link.hash.slice(1))) return;
  const skip = link.classList.contains('skip');
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  closeMenu();
  navigate(link.hash, { focus: true, behavior: enhanced && !skip ? 'smooth' : 'instant' });
});
window.addEventListener('hashchange', () => {
  if (location.hash) navigate(location.hash);
});
window.addEventListener('scroll', request, { passive: true });
window.addEventListener('resize', measure, { passive: true });
mq.addEventListener('change', configure);
shortViewport.addEventListener('change', configure);
root.classList.add('js');
configure();
if (location.hash) navigate(location.hash);
})();
