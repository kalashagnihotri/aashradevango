import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir, mkdtemp, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { render, root } from '../scripts/build.mjs';
import { migrate } from '../scripts/migrate-legacy.mjs';
import { applyGallery } from '../scripts/gallery.mjs';
import { reelFrames, selectReelFrame } from '../scripts/photo-layout.mjs';
const require=createRequire(import.meta.url),withCinematic=require('../scripts/cinematic-next.cjs');
const configs=async()=>Promise.all(['site','photos'].map(n=>readFile(join(root,'config',n+'.json'),'utf8').then(JSON.parse)));

test('approved eight-chapter page compiles and default links stay disabled',async()=>{
  const [site,photos]=await configs(),{html,css,js}=await render(site,photos);
  assert.equal((html.match(/<section class="scene/g)||[]).length,8);
  assert.equal((html.match(/class="marker"/g)||[]).length,8);
  assert.match(html,/Everyone deserves<br>a place to <em>belong\.<\/em>/);
  assert.match(html,/href="#contact">Explore volunteering/);
  assert.doesNotMatch(html,/href="\/donate"/);
  assert.match(css,/--forest:#194C38/);
  assert.match(js,/function reel\(/);
  assert.match(js,/function composition\(/);
  assert.doesNotMatch(html+css+js,/%%[A-Za-z0-9_]+%%/);
  new Function(js); // syntax check only
});
test('editable copy escapes HTML and route switches require safe local paths',async()=>{
  const [site,photos]=await configs();
  site.homepage.chapters[0].body='<script>alert(1)</script>';
  site.features.volunteering={enabled:true,route:'/volunteer'};
  const {html}=await render(site,photos);
  assert.match(html,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html,/href="\/volunteer">Explore volunteering/);
  site.features.donations={enabled:true,route:'javascript:alert(1)'};
  await assert.rejects(render(site,photos),/local route/);
});
test('integrated closing chapter links to information and the footer links to the site map',async()=>{
  const [site,photos]=await configs();
  const {html}=await render(site,photos,{informationLinks:true});
  for(const {href,label} of Object.values(site.homepage.informationActions)) {
    assert.ok(html.includes('href="'+href+'">'+label));
  }
  assert.match(html,/href="\/contact">Contact/);
  assert.match(html,/href="\/sitemap">All pages/);
  assert.match(html,/<details class="explore">\s*<summary>Explore<\/summary>/);
  assert.match(html,/class="story-link" data-action="purpose"/);
  assert.doesNotMatch(html,/class="(?:cta|nav-cta|menu)\b/);
  assert.doesNotMatch(html,/href="\/donate"/);
});
test('rejects missing or reordered animation slots and invalid theme',async()=>{
  const [site,photos]=await configs();
  await assert.rejects(render(site,photos.slice(1)),/five photo keys/);
  site.theme.forest='red';
  await assert.rejects(render(site,photos),/Invalid theme color/);
});
test('Next config composition keeps existing settings and legacy rewrites',async()=>{
  const legacy={reactStrictMode:true,images:{unoptimized:true},async rewrites(){return [{source:'/old',destination:'/new'}]}};
  const config=await withCinematic(legacy)('dev',{});
  assert.deepEqual(config.images,legacy.images);
  assert.equal(config.reactStrictMode,true);
  assert.deepEqual(await config.rewrites(),{beforeFiles:[{source:'/',destination:'/cinematic/index.html',missing:[{type:'query',key:'preview',value:'1'}]}],afterFiles:[{source:'/old',destination:'/new'}],fallback:[]});
  const other=await withCinematic(async()=>({rewrites:async()=>({beforeFiles:[{source:'/a',destination:'/b'}],afterFiles:[],fallback:[{source:'/legacy',destination:'/new'}]})}))();
  assert.equal((await other.rewrites()).beforeFiles.length,2);
  await assert.rejects(withCinematic({basePath:'/x'})(),/basePath/);
  await assert.rejects(withCinematic({output:'export'})(),/requires a Next.js server/);
  const conflict=await withCinematic({rewrites:async()=>({beforeFiles:[{source:'/',destination:'/old'}]})})();
  await assert.rejects(conflict.rewrites(),/root beforeFiles rewrite/);
});
test('migration copies original admin and config, excludes secrets, and refuses overwrite',async()=>{
  const folder=await mkdtemp(join(tmpdir(),'aashrayalaya-test-'));
  const source=join(folder,'old'),target=join(folder,'new');
  try{
    await mkdir(join(source,'src/app/admin'),{recursive:true});
    await mkdir(join(source,'node_modules'),{recursive:true});
    await writeFile(join(source,'package.json'),JSON.stringify({name:'legacy-test',type:'module',dependencies:{next:'15.0.0'}}));
    const original='export default { reactStrictMode: true };\n';
    await writeFile(join(source,'next.config.mjs'),original);
    await writeFile(join(source,'src/app/admin/page.tsx'),'// original admin');
    await writeFile(join(source,'.env'),'FAKE_TEST_SECRET=secret');
    await writeFile(join(source,'.env.example'),'KEY=');
    await writeFile(join(source,'node_modules/test'),'skip');
    await migrate({source,target});
    assert.equal(await readFile(join(source,'next.config.mjs'),'utf8'),original);
    assert.equal(await readFile(join(target,'next.config.legacy.mjs'),'utf8'),original);
    assert.equal(await readFile(join(target,'src/app/admin/page.tsx'),'utf8'),'// original admin');
    assert.equal(await readFile(join(target,'.env.example'),'utf8'),'KEY=');
    await assert.rejects(stat(join(target,'.env')),e=>e.code==='ENOENT');
    await assert.rejects(stat(join(target,'node_modules')),e=>e.code==='ENOENT');
    assert.match(await readFile(join(target,'public/cinematic/index.html'),'utf8'),/Aashrayalaya/);
    const {default:configFn}=await import(join(target,'next.config.mjs'));
    const config=await configFn('dev',{});assert.equal(config.reactStrictMode,true);
    assert.equal((await config.rewrites()).beforeFiles[0].destination,'/cinematic/index.html');
    await assert.rejects(migrate({source,target}),/Refusing to overwrite/);
  }finally{await rm(folder,{recursive:true,force:true});}
});

test('gallery overrides keep the original markup with safe, matching motion data', async () => {
  const [site, photos] = await configs();
  const { html } = await render(site, photos);
  const cards = [{title:'$& <A card>',description:'</script><script>alert(1)</script>', src:'/cinematic/assets/room.webp'}];
  const custom = applyGallery(html, cards);
  assert.match(custom, /data-gallery-size="1"/);
  assert.equal((custom.match(/data-gallery-card="0"/g) ?? []).length, 2);
  assert.match(custom, /\$&amp; &lt;A card&gt;/);
  assert.doesNotMatch(custom, /<script>alert/);
  const [, json] = custom.match(/<script id="cinematic-gallery" type="application\/json">([^<]+)<\/script>/);
  assert.deepEqual(JSON.parse(json), cards);
  const empty = applyGallery(html, []);
  assert.match(empty, /data-gallery-size="0"/);
  assert.doesNotMatch(empty, /data-gallery-card=|href="#memories"/);
});

test('reel selection favors the visible pointer target, then the focused or centered card', () => {
  const width = 1440;
  const frames = reelFrames(width, 900, 4);
  const last = frames.at(-1);
  const travel = last.x + last.w / 2 - width / 2;
  const pointer = { x: 180, y: last.y + last.h / 2 };
  assert.equal(selectReelFrame(frames, width, travel, pointer, 3), 2);
  assert.equal(selectReelFrame(frames, width, travel, null, 2), 2);
  assert.equal(selectReelFrame(frames, width, travel, {x: 300, y: 0}, 0), 3);
  assert.equal(selectReelFrame([], width, 0, null), -1);
});
