import test from 'node:test';
import assert from 'node:assert/strict';
import {seed,upgradeCatalog} from '../server/seed.js';
import {indianFilms,catalogVersion} from '../server/films.js';
test('Indian cinema catalogue has clean metadata, real poster paths and 12 current films',()=>{
 const d=seed(new Date('2026-12-23T04:00:00Z'));
 assert.equal(d.catalogVersion,catalogVersion);
 assert.equal(d.movies.length,15);
 assert.equal(d.movies.filter(m=>!m.upcoming).length,12);
 assert.equal(d.movies.filter(m=>m.upcoming).length,3);
 for(const m of d.movies){assert.ok(m.poster.endsWith('-poster.webp'));assert.ok(m.backdrop.endsWith('-banner.webp'));assert.ok(m.source.startsWith('https://www.district.in/'));assert.ok(m.languages.includes(m.language));assert.equal(m.upcoming,m.rating===0)}
 assert.ok(d.shows.every(s=>!d.movies.find(m=>m.id===s.movieId).upcoming));
 assert.equal(new Set(d.shows.map(s=>s.id)).size,d.shows.length);
 for(const l of ['Telugu','Hindi','Tamil','Malayalam','Kannada'])assert.ok(d.movies.some(m=>m.language===l&&!m.upcoming));
});
test('migration archives legacy fictional catalogue without deleting user data or custom records',()=>{
 const old={movies:[{id:'m1',title:'The Last Kingdom'},{id:'m2',title:'Custom edit'},{id:'custom',title:'Admin Film'}],theatres:[{id:'t1',name:'Existing venue',screens:12}],shows:[{id:'old-show',movieId:'m1'},{id:'custom-show',movieId:'custom'}],users:[{id:'u1'}],bookings:[{id:'IM-TEST',movieId:'m1',showId:'old-show',status:'confirmed'}],reservations:[{id:'r1'}]};
 assert.equal(upgradeCatalog(old),true);assert.equal(old.movies.find(m=>m.id==='m1').archived,true);assert.equal(old.shows.find(s=>s.id==='old-show').archived,true);assert.equal(old.movies.find(m=>m.id==='m2').archived,undefined);assert.equal(old.movies.find(m=>m.id==='custom').archived,undefined);assert.equal(old.bookings[0].id,'IM-TEST');assert.equal(old.users[0].id,'u1');assert.equal(old.reservations[0].id,'r1');assert.equal(old.movies.filter(m=>m.id.startsWith('film-')).length,indianFilms().length);assert.equal(upgradeCatalog(old),false);assert.equal(old.movies.filter(m=>m.id.startsWith('film-')).length,15);
});

test('rolling demo schedule adds future dates while preserving bookings and archived/custom records',async()=>{
 const {refreshDemoSchedule}=await import('../server/seed.js');
 const first=new Date('2026-12-23T04:00:00Z'),later=new Date('2026-12-31T04:00:00Z'),d=seed(first);
 const booked=d.shows.find(s=>s.date==='2026-12-23'),archived=d.shows.find(s=>s.id!==booked.id);archived.archived=true;
 d.bookings.push({id:'B1',showId:booked.id});d.shows.push({id:'custom',movieId:d.movies[0].id,theatreId:'t1',date:'2026-12-31',screen:'1',time:'10:30',demoAuto:false});
 assert.equal(refreshDemoSchedule(d,later),true);assert.ok(d.shows.some(s=>s.date==='2027-01-06'));assert.ok(d.shows.some(s=>s.id===booked.id));assert.ok(d.shows.some(s=>s.id===archived.id&&s.archived));assert.ok(d.shows.some(s=>s.id==='custom'));assert.ok(!d.shows.some(s=>s.id.startsWith('s-t1-film-vrushakarma-2026-12-31-0')));assert.ok(d.shows.every(s=>!s.demoAuto||s.archived||s.id===booked.id||s.date>='2026-12-31'));assert.equal(refreshDemoSchedule(d,later),false);
});
