import test from 'node:test';
import {randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import worker from '../dist/server/index.js';
const sql=new DatabaseSync(':memory:');sql.exec(fs.readFileSync('drizzle/0000_initial.sql','utf8'));
const DB={prepare(query){let bindings=[];return{bind(...args){bindings=args;return this},async first(){return sql.prepare(query).get(...bindings)},async run(){return {meta:{changes:Number(sql.prepare(query).run(...bindings).changes)}}}}}};
const env={DB,JWT_SECRET:randomBytes(48).toString('hex'),DEMO_ADMIN_PASSWORD:randomBytes(24).toString('hex')};
async function request(path,method='GET',body,token){return worker.fetch(new Request('https://imovies.test'+path,{method,headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})}),env)}
test('production worker serves frontend routes and bundled images, seeds D1 SQL, and persists auth across requests',async()=>{
const home=await request('/');assert.equal(home.status,200);const html=await home.text();assert.ok(html.includes('IMovies'));
const js=html.match(/src="([^"]+\.js)"/)[1];assert.equal((await request(js)).status,200);assert.equal((await request('/hero.webp')).headers.get('content-type'),'image/webp');assert.equal((await request('/seats/sample')).status,200);
const c=await request('/api/catalog');assert.equal(c.status,200);const catalogue=await c.json();assert.equal(catalogue.movies.length,15);assert.equal(catalogue.movies.filter(m=>!m.upcoming).length,12);
for(const movie of catalogue.movies){for(const path of [movie.poster,movie.backdrop]){const img=await request(path);assert.equal(img.status,200,path);assert.equal(img.headers.get('content-type'),'image/webp',path);const bytes=new Uint8Array(await img.arrayBuffer());assert.ok(bytes.length>5000,path);assert.equal(Buffer.from(bytes.slice(0,4)).toString(),'RIFF',path)}}
const reg=await request('/api/auth/register','POST',{name:'Worker QA',email:'worker@qa.test',password:'Worker123!'});assert.equal(reg.status,201);const {token}=await reg.json();const me=await request('/api/me','GET',undefined,token);assert.equal((await me.json()).user.name,'Worker QA');
const row=sql.prepare('SELECT version,body FROM app_state WHERE id=1').get();assert.ok(row.version>0);assert.equal(JSON.parse(row.body).users.length,1);
});
