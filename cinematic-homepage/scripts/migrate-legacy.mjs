import { cp, mkdir, mkdtemp, readFile, writeFile, rename, rm, stat, lstat } from 'node:fs/promises';
import { dirname, join, resolve, basename, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, root } from './build.mjs';

const exists=async p=>{try{await stat(p);return true;}catch{return false;}};
const configs=['next.config.mjs','next.config.js','next.config.ts'];
const ignore=new Set(['.git','node_modules','.next','.turbo','.vercel','dist','out','coverage','.cache','.DS_Store','postgres-data','pgdata','.pnpm-store','.local']);
const nested=(parent,child)=>child===parent||child.startsWith(parent+sep);
const envFile=name=>name==='.env'||name.startsWith('.env.');
const envSample=name=>/^\.env(?:\.[a-zA-Z0-9_-]+)*\.(example|sample|template)$/.test(name);
const credentialFile=name=>/\.(pem|key|p12|pfx|sqlite|sqlite3|db)$/i.test(name)||['.npmrc','.netrc','.yarnrc.yml'].includes(name);

export async function migrate({source,target}) {
  if(!source||!target)throw Error('Provide --source and --target. The target must be a new directory.');
  source=resolve(source);target=resolve(target);
  if(nested(source,target)||nested(target,source)||nested(root,target)||nested(target,root))throw Error('Source, new target, and this starter must be separate directories.');
  if(await exists(target))throw Error(`Refusing to overwrite existing target: ${target}`);
  const pkg=JSON.parse(await readFile(join(source,'package.json'),'utf8'));
  if(!pkg.dependencies?.next&&!pkg.devDependencies?.next)throw Error('This importer supports the previous Next.js project only. Inspect the legacy project before choosing another integration.');
  const present=[];for(const c of configs)if(await exists(join(source,c)))present.push(c);
  if(present.length>1)throw Error('More than one Next.js config found; choose the active config manually.');
  const existing=present[0];
  if(await exists(join(source,'public','cinematic'))||await exists(join(source,'cinematic-homepage'))||await exists(join(source,'cinematic-config.cjs')))throw Error('A cinematic integration already exists in the source; refusing to replace it.');
  if(existing&&await exists(join(source,existing.replace('next.config','next.config.legacy'))))throw Error('Legacy config backup already exists. Review it manually.');
  await mkdir(dirname(target),{recursive:true});
  const staging=await mkdtemp(join(dirname(target),'.aashrayalaya-import-'));
  const skipped=[];
  try{
    const project=join(staging,'project');
    await cp(source,project,{recursive:true,filter:async path=>{
      if(path===source)return true;
      const name=basename(path);const info=await lstat(path);
      const skip=ignore.has(name)||(envFile(name)&&!envSample(name))||credentialFile(name)||info.isSymbolicLink();
      if(skip)skipped.push(relative(source,path));return !skip;
    }});
    // Retain all editable homepage sources next to the existing application's code.
    const cinematic=join(project,'cinematic-homepage');await mkdir(cinematic);
    for(const d of ['src','config','public','scripts','tests','docs'])await cp(join(root,d),join(cinematic,d),{recursive:true});
    for(const file of ['package.json','README.md','.gitignore'])await cp(join(root,file),join(cinematic,file));
    const built=await build();await mkdir(join(project,'public'),{recursive:true});await cp(built,join(project,'public','cinematic'),{recursive:true});
    await cp(join(root,'scripts','cinematic-next.cjs'),join(project,'cinematic-config.cjs'));
    if(existing){
      const backup=existing.replace('next.config','next.config.legacy');await rename(join(project,existing),join(project,backup));
      const esm=existing.endsWith('.mjs')||existing.endsWith('.ts')||pkg.type==='module';
      const importPath=existing.endsWith('.ts')?backup.replace(/\.ts$/,''):backup;
      const wrapper=esm?`import original from './${importPath}';\nimport withCinematic from './cinematic-config.cjs';\nexport default withCinematic(original);\n`:`const original = require('./${backup}');\nconst withCinematic = require('./cinematic-config.cjs');\nmodule.exports = withCinematic(original);\n`;
      await writeFile(join(project,existing),wrapper);
    }else await writeFile(join(project,'next.config.mjs'),"import withCinematic from './cinematic-config.cjs';\nexport default withCinematic({});\n");
    await writeFile(join(project,'CINEMATIC-MIGRATION.md'),`# New local Aashrayalaya project\n\nCopied the source tree into a separate directory. The existing package manifest and lockfile, admin code, CMS definitions, database adapter, auth, APIs, public routes, and media files are retained if they existed in the source. No dependency install, database migration, deployment, or source edit was performed.\n\nThe new homepage is a static, same-origin document, served through a Next.js beforeFiles rewrite at /; direct preview at /cinematic/index.html. The existing Next config is retained as ${existing?existing.replace('next.config','next.config.legacy'):'none (no config found)'}.\n\n## Before running\n\n1. Review any legacy middleware, redirects, CSP, i18n, output mode, and rewrite rules. They may intercept the root or block remote images.\n2. Restore only required local environment variables privately, from the existing project's configuration. Do not copy production DB credentials into a new development environment. Use a separate development database (or an authorized sanitized clone). No database content was imported.\n3. Install dependencies using the original lockfile and package manager. Run the original development script.\n4. Verify /, /cinematic/index.html, /admin (or your configured admin route), API/auth, all public routes and permissions. The root page alone is replaced; existing pages remain in source. Legacy Next build and admin behavior have not been tested in the container.\n5. The cinematic content is file-backed for now; use cinematic-homepage/config/site.json and photos.json. Existing CMS data and collections are untouched. Map published settings/media into these files or a future CMS adapter. Do not enable donation links until legal/payment readiness is confirmed.\n\n## Update the cinematic page\n\nEdit cinematic-homepage/src or config and add assets under cinematic-homepage/public/assets. Then from the new project root:\n\n\`\`\`bash\nnode cinematic-homepage/scripts/sync-legacy.mjs\n\`\`\`\n\n## Excluded from copy\n\nDependencies, caches, VCS history, symlinks, obvious secrets and database files were excluded. Review skipped paths; the list is not a substitute for secret scanning.\n\n${skipped.map(s=>'- '+s.replace(/\n/g,' ')).join('\n')}\n`);
    if(await exists(target))throw Error('Target appeared during migration; refusing to overwrite.');
    await rename(project,target);
    console.log(`Created separate project: ${target}\nOriginal directory untouched. Review CINEMATIC-MIGRATION.md before running.\nInstall dependencies with the legacy project's package manager. Restore local environment settings privately and verify the admin.\nHomepage: / | Direct preview: /cinematic/index.html`);
    return target;
  }finally{await rm(staging,{recursive:true,force:true});}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2);const get=name=>{const i=args.indexOf(name);return i>=0?args[i+1]:undefined;};
  if(args.includes('--help')){console.log('npm run migrate:legacy -- --source /path/to/old-site --target /path/to/new-site');}
  else try{await migrate({source:get('--source'),target:get('--target')});}catch(e){console.error(e.message);process.exitCode=1;}
}
