import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { build, output, root } from './build.mjs';

const dev=process.argv.includes('--watch');
if(dev)await build();
else {try{await stat(resolve(output,'index.html'));}catch{await build();}}
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon'};
const server=createServer(async(req,res)=>{
  const finish=(code,msg)=>{res.writeHead(code,{'Content-Type':'text/plain; charset=utf-8'});res.end(msg);};
  if(!['GET','HEAD'].includes(req.method))return finish(405,'Method not allowed');
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{return finish(400,'Invalid URL');}
  const relative=pathname==='/'||pathname==='/cinematic/'?'index.html':pathname.startsWith('/cinematic/')?pathname.slice(11):null;
  if(relative===null)return finish(404,'This standalone preview contains only the homepage. Migrate the old project to use its existing admin and public routes.');
  const file=resolve(output,relative);
  if(!file.startsWith(output+sep))return finish(403,'Forbidden');
  try{const data=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);}catch{return finish(404,'Not found');}
});
const host='127.0.0.1',port=Number(process.env.PORT||3000);
server.listen(port,host,()=>console.log(`Homepage running at http://${host}:${server.address().port}`));
if(dev){let timer,building=false,dirty=false;async function rebuild(){if(building){dirty=true;return;}building=true;try{await build();}catch(e){console.error('Build failed:',e.message);}finally{building=false;if(dirty){dirty=false;rebuild();}}}for(const folder of ['config','src','public'])watch(resolve(root,folder),{recursive:true},()=>{clearTimeout(timer);timer=setTimeout(rebuild,180);});}
