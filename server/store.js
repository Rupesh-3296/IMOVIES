import {upgradeTrailers} from './trailers.js';
import {seed,upgradeCatalog,refreshDemoSchedule} from './seed.js';
export class MemoryStore{
 constructor(initial){const body=initial?structuredClone(initial):seed();upgradeCatalog(body);upgradeTrailers(body);this.record={version:0,body}}
 async read(){if(refreshDemoSchedule(this.record.body))this.record.version++;return structuredClone(this.record)}
 async cas(v,body){if(v!==this.record.version)return false;this.record={version:v+1,body:structuredClone(body)};return true}
}
export class D1Store{
 constructor(db){this.db=db}
 async read(){for(let attempt=0;attempt<12;attempt++){let row=await this.db.prepare('SELECT version,body FROM app_state WHERE id=1').first();if(!row){await this.db.prepare('INSERT OR IGNORE INTO app_state (id,version,body) VALUES (1,0,?)').bind(JSON.stringify(seed())).run();continue}const body=JSON.parse(row.body);const catalogChanged=upgradeCatalog(body),scheduleChanged=refreshDemoSchedule(body),trailerChanged=upgradeTrailers(body);if(catalogChanged||scheduleChanged||trailerChanged){if(await this.cas(row.version,body))return {version:row.version+1,body};continue}return {version:row.version,body}}throw new Error('Catalogue initialization is busy. Try again.') }
 async cas(v,body){const r=await this.db.prepare('UPDATE app_state SET body=?,version=version+1 WHERE id=1 AND version=?').bind(JSON.stringify(body),v).run();return r.meta.changes===1}
}
export async function change(store,fn){for(let i=0;i<12;i++){const {version,body}=await store.read();const result=await fn(body);if(await store.cas(version,body))return result;}throw Object.assign(new Error('Busy. Please try again.'),{status:409})}
