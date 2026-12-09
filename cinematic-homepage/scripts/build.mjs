import { readFile, writeFile, mkdir, cp, rm, access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { escapeHTML as escape, galleryFigures, galleryJSON } from './gallery.mjs';
import { collageFrames, reelFrames, selectReelFrame } from './photo-layout.mjs';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const output = join(root, 'dist', 'cinematic');
const chapterIds = ['home','mission','memories','reel','home-life','values','roots','participate'];
const photoKeys = ['hills','portrait','hands','room','village'];
const text = (s, field) => {if(typeof s !== 'string') throw Error(`Expected text: ${field}`);return s;};
const fileExists = async p => {try{await access(p);return true;}catch{return false;}};
const localAsset = s => {
  if(typeof s !== 'string' || !/^assets\/[a-zA-Z0-9][a-zA-Z0-9_.-]*(\/[a-zA-Z0-9][a-zA-Z0-9_.-]*)*$/.test(s)) throw Error(`Invalid public asset path: ${s}`);
  return `/cinematic/${s}`;
};
const webUrl = s => {const u=new URL(s);if(u.protocol!=='https:')throw Error('Image credits must use HTTPS');return u.href;};
const route = s => {if(typeof s !== 'string'||!/^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(s))throw Error('Enabled features need a local route, e.g. /volunteer');return s;};
const rgb = hex => hex.slice(1).match(/../g).map(x=>parseInt(x,16));
export const photoRemote = (p,w=2000) => p.illustrative && p.id ? `https://images.pexels.com/photos/${p.id}/pexels-photo-${p.id}.jpeg?auto=compress&cs=tinysrgb&w=${w}` : null;
function apply(template, values) {
  return template.replace(/%%([A-Za-z0-9_]+)%%/g,(_,key)=>{
    if(!Object.hasOwn(values,key)) throw Error(`Missing template value: ${key}`);
    return values[key];
  });
}
export function validate(site, photos) {
  const {organization,seo,theme,features,homepage}=site;
  for(const k of ['name','wordmark','subtitle','location','mission','language'])text(organization[k],`organization.${k}`);
  if(organization.language!=='en')throw Error('Launch language is English');
  if(organization.logo!==null)localAsset(organization.logo);
  text(seo.title,'seo.title');text(seo.description,'seo.description');
  for(const k of ['forest','deep','gold','paper','white']) if(!/^#[a-f\d]{6}$/i.test(theme[k]))throw Error(`Invalid theme color ${k}`);
  for(const k of ['admissions','visits','volunteering','donations','contact']){
    if(typeof features[k]?.enabled!=='boolean')throw Error(`Missing feature flag: ${k}`);
    if(features[k].enabled)route(features[k].route);
  }
  if(homepage.chapters.map(c=>c.id).join(',')!==chapterIds.join(','))throw Error('Keep the eight chapter IDs and order; motion depends on them.');
  for(const c of homepage.chapters){
    for(const k of ['name','eyebrow','body'])text(c[k],`${c.id}.${k}`);
    if(!Number.isFinite(c.scrollScreens)||c.scrollScreens<0.5||c.scrollScreens>5)throw Error(`Invalid scroll duration: ${c.id}`);
    if(!Array.isArray(c.heading)||!c.heading.length)throw Error(`Missing heading: ${c.id}`);
    for(const part of c.heading)if(!part.break)text(part.text,`${c.id}.heading`);
    if(c.id==='values' && (c.heading.length!==3||!c.heading.every(p=>p.valueLine)))throw Error('Values must have three animated value lines.');
  }
  for(const k of ['footerNote','featureNote','copyright'])text(homepage[k],`homepage.${k}`);
  if(photos.map(p=>p.key).join(',')!==photoKeys.join(','))throw Error('Keep the five photo keys and order; transitions reuse them.');
  for(const p of photos){localAsset(p.local);text(p.title,'photo.title');text(p.alt,'photo.alt');text(p.description,'photo.description');text(p.pos,'photo.pos');text(p.origin,'photo.origin');if(typeof p.illustrative!=='boolean')throw Error('Photo provenance flag required');if(p.illustrative){if(!Number.isSafeInteger(p.id)||p.id<1)throw Error('Illustrative Pexels ID required');webUrl(p.creditUrl);text(p.credit,'photo.credit');}}
}
const heading = parts => parts.map(p=>p.break?'<br>':p.valueLine?`<span class="value-line">${escape(p.text)}</span>`:p.emphasis?`<em>${escape(p.text)}</em>`:escape(p.text)).join('');
const storyLink = (label,href,slot='')=>`<a class="story-link"${slot?` data-action="${slot}"`:''} href="${escape(href)}">${escape(label)}</a>`;
const siteMapLink = '<a data-site-link href="/sitemap">All pages</a>';
export async function render(site,photos,{assetDir=join(root,'public'),informationLinks=false}={}){
  validate(site,photos);
  const {organization:o,seo,theme,features:f,homepage:h}=site;
  const v={TITLE:escape(seo.title),DESCRIPTION:escape(seo.description),THEME_COLOR:theme.forest,LOCATION:escape(o.location),FOOTER_NOTE:escape(h.footerNote),COPYRIGHT:escape(h.copyright),FEATURE_NOTE:escape(h.featureNote),CHAPTER_NAMES:JSON.stringify(h.chapters.map(c=>c.name)),DEEP_RGB:JSON.stringify(rgb(theme.deep)),PAPER_RGB:JSON.stringify(rgb(theme.paper))};
  const brandName=`<span class="wordmark">${escape(o.wordmark)} <small>${escape(o.subtitle)}</small></span>`;
  if(o.logo && !await fileExists(join(assetDir,o.logo)))throw Error(`Configured logo file missing: ${o.logo}`);
  v.BRAND_NAME = escape([o.wordmark, o.subtitle].filter(Boolean).join(" "));
  v.BRAND=(o.logo?`<span class="brand-logo"><img src="${localAsset(o.logo)}" width="336" height="309" alt=""></span>`:'<span class="brand-mark" aria-hidden="true">A</span>')+brandName;
  for(const [key,value] of Object.entries(theme))v[`COLOR_${key}`]=value;
  h.chapters.forEach((c,i)=>{v[`CH${i}_EYEBROW`]=escape(c.eyebrow);v[`CH${i}_HEADING`]=heading(c.heading);v[`CH${i}_BODY`]=escape(c.body);v[`SPAN_${i}`]=String(c.scrollScreens);});
  const fallback=f.contact.enabled?route(f.contact.route):'#contact';
  v.ACTIONS=storyLink('Explore volunteering',f.volunteering.enabled?route(f.volunteering.route):fallback,'volunteering');
  if(!f.admissions.enabled&&!f.visits.enabled)v.ACTIONS+=storyLink('Admission & visits',fallback,'admissions');
  else {if(f.admissions.enabled)v.ACTIONS+=storyLink('Admission',route(f.admissions.route));if(f.visits.enabled)v.ACTIONS+=storyLink('Book a visit',route(f.visits.route));}
  if(f.donations.enabled)v.ACTIONS+=storyLink('Support our mission',route(f.donations.route));
  if(informationLinks) v.ACTIONS=Object.entries(h.informationActions).map(([key,{label,href}])=>storyLink(label,route(href),key)).join('');
  v.DIRECTORY = informationLinks ? `<ul class="explore-links" role="list">${Object.values(h.informationActions)
    .map(({label,href})=>`<li><a data-site-link href="${route(href)}">${escape(label)}</a></li>`).join('')}</ul>` :
    '<ul class="explore-links" role="list"><li><a href="#home">Home</a></li><li><a href="#mission">Our purpose</a></li></ul>';
  v.FOOTER_LINKS = informationLinks
    ? '<a data-site-link href="/contact">Contact</a>' + siteMapLink
    : '<a href="#mission">Our purpose</a>';
  const credits=[];const clientPhotos=[];
  for(const p of photos){
    const local=localAsset(p.local),remote=photoRemote(p),exists=await fileExists(join(assetDir,p.local));
    if(!exists&&!p.illustrative)throw Error(`Approved photo missing: ${p.local}`);
    const src=exists?local:(remote||local);
    v[`BG_${p.key}`]=`url('${escape(src)}')`;
    v[`IMAGE_${p.key}`]=escape(src);
    clientPhotos.push({id:p.key,title:p.title,pos:p.pos,origin:p.origin,src,alt:p.alt,description:p.description,
      caption:p.illustrative?'Illustrative photograph':undefined});
    if(p.illustrative)credits.push(`<a href="${escape(webUrl(p.creditUrl))}">${escape(p.credit)}</a>`);
  }
  v.PHOTOS=JSON.stringify(clientPhotos);
  v.COLLAGE_FRAMES=collageFrames.toString();
  v.REEL_FRAMES=reelFrames.toString();
  v.SELECT_REEL_FRAME=selectReelFrame.toString();
  v.STATIC_GALLERY=galleryFigures(clientPhotos.slice(1));
  v.GALLERY_JSON=galleryJSON(clientPhotos.slice(1));
  v.PHOTO_CREDITS=credits.length?`<details><summary>Illustrative photo credits</summary><p>${credits.join('<br>')}</p></details>`:'';
  const tpl=async(name)=>readFile(join(root,'src',name),'utf8');
  return {html:apply(await tpl('homepage.template.html'),v),css:apply(await tpl('styles.template.css'),v),js:apply(await tpl('motion.template.js'),v)};
}
export async function build(options){
  const site=JSON.parse(await readFile(join(root,'config/site.json'),'utf8'));
  const photos=JSON.parse(await readFile(join(root,'config/photos.json'),'utf8'));
  const result=await render(site,photos,options);
  await rm(output,{recursive:true,force:true});await mkdir(output,{recursive:true});
  await cp(join(root,'public/assets'),join(output,'assets'),{recursive:true});
  await Promise.all([writeFile(join(output,'index.html'),result.html),writeFile(join(output,'styles.css'),result.css),writeFile(join(output,'motion.js'),result.js)]);
  console.log('Built dist/cinematic');return output;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await build();
