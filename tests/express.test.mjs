import test from 'node:test';
import {randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import net from 'node:net';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';

async function freePort(){
  const server = net.createServer();
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  const port = server.address().port;
  await new Promise(resolve=>server.close(resolve));
  return port;
}
test('production Express with temporary SQLite serves the built site and routes, validates auth and exposes the catalogue',async(t)=>{
  const port = await freePort();
  const dir=mkdtempSync(join(tmpdir(),'imovies-express-'));
  const proc = spawn(process.execPath,['server/local.js'],{
    env:{...process.env,PORT:String(port),NODE_ENV:'production',DEMO_MEMORY:'0',MONGODB_URI:'',TEMPORARY_SQLITE:'1',SQLITE_PATH:join(dir,'state.sqlite'),JWT_SECRET:randomBytes(48).toString('hex'),DEMO_ADMIN_EMAIL:'admin@imovies.demo',DEMO_ADMIN_PASSWORD:'A1'+randomBytes(24).toString('hex')},
    stdio:['ignore','pipe','pipe']
  });
  t.after(async()=>{proc.kill();await new Promise(resolve=>{if(proc.exitCode!==null)resolve();else proc.once('close',resolve)});rmSync(dir,{recursive:true,force:true})});
  const url = 'http://127.0.0.1:'+port;
  let ready = false;
  for(let i=0;i<80;i++){
    if(proc.exitCode!==null)break;
    try { ready=(await fetch(url+'/api/health')).ok; } catch {}
    if(ready)break;
    await wait(100);
  }
  assert.ok(ready,'Express server is ready');
  const home = await fetch(url+'/');
  assert.equal(home.status,200);
  const html=await home.text();
  assert.match(html,/IMovies/);
  const js=html.match(/src="([^"]+\.js)"/)[1];
  assert.equal((await fetch(url+js)).status,200);
  assert.equal((await fetch(url+'/seats/sample')).status,200);
  assert.equal((await fetch(url+'/films/vrushakarma-poster.webp')).headers.get('content-type'),'image/webp');
  const catalog=await (await fetch(url+'/api/catalog')).json();
  assert.equal(catalog.movies.length,15);
  assert.ok(catalog.movies.every(m=>m.trailer));
  const reg=await fetch(url+'/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'Express QA',email:'express@qa.test',password:'Express123!'})});
  assert.equal(reg.status,201);
  const {token}=await reg.json();
  const who=await fetch(url+'/api/me',{headers:{authorization:'Bearer '+token}});
  assert.equal((await who.json()).user.name,'Express QA');
  assert.equal((await fetch(url+'/api/admin/data',{headers:{authorization:'Bearer '+token}})).status,403);
  assert.equal((await fetch(url+'/missing-file.png')).status,404);
});
test('production refuses in-memory mode rather than using local demo admin credentials',async()=>{
  const proc=spawn(process.execPath,['server/local.js'],{env:{...process.env,NODE_ENV:'production',DEMO_MEMORY:'1'},stdio:['ignore','ignore','pipe']});
  let stderr='';proc.stderr.on('data',b=>stderr+=b);
  const code=await new Promise(resolve=>proc.on('close',resolve));
  assert.notEqual(code,0);
  assert.match(stderr,/In-memory mode is not permitted in production/);
});
