import { cp, stat, readFile, mkdir, rm } from 'node:fs/promises';
import { resolve, basename, dirname, join } from 'node:path';
import { build, root } from './build.mjs';
if(basename(root)!=='cinematic-homepage')throw Error('Run this only in the imported legacy project.');
const parent=dirname(root),pkg=JSON.parse(await readFile(join(parent,'package.json'),'utf8'));
if(!pkg.dependencies?.next&&!pkg.devDependencies?.next)throw Error('Parent is not the imported Next.js project.');
await stat(join(parent,'CINEMATIC-MIGRATION.md'));
const built=await build({informationLinks:true}),target=resolve(parent,'public','cinematic');
// Owns only the generated public/cinematic directory in the migrated project.
await rm(target,{recursive:true,force:true});await mkdir(target,{recursive:true});await cp(built,target,{recursive:true});
console.log(`Synced ${target}`);
