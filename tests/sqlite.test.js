import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {SQLiteStore} from '../server/sqlite.js';
import {createApi} from '../server/api.js';
test('temporary SQLite retains accounts across reopening, supports seeded movies and rejects stale writes',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'imovies-test-'));
  const filename=join(dir,'state.sqlite');
  let store=new SQLiteStore(filename);
  const config={JWT_SECRET:randomBytes(48).toString('hex')};
  try{
    const first=await store.read();assert.equal(first.body.movies.length,15);
    let api=createApi(store,config);
    const email='sqlite@example.test',password=randomBytes(18).toString('hex');
    const request=()=>new Request('http://test/api/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'SQLite Test',email,password})});
    const reg=await api(request());assert.equal(reg.status,201);
    const {token}=await reg.json();
    assert.equal(await store.cas(first.version,first.body),false);
    store.close();store=new SQLiteStore(filename);api=createApi(store,config);
    const me=await api(new Request('http://test/api/me',{headers:{authorization:'Bearer '+token}}));
    assert.equal(me.status,200);assert.equal((await me.json()).user.email,email);
  }finally{store.close();rmSync(dir,{recursive:true,force:true})}
});
