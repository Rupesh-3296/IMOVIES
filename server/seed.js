import {trailerVersion} from './trailers.js';
import {catalogVersion,indianFilms} from './films.js';
export const cities=['Hyderabad','Tirupati','Bengaluru','Chennai','Mumbai','Delhi','Kochi'];
const legacyTitles=["The Last Kingdom", "Beyond Orion", "Midnight File", "Until We Meet", "Crown of Ashes", "Redline", "The Emerald Trail", "Electric Soul", "Echoes of Tomorrow", "Fire and Honor", "Monsoon Letters", "City of Shadows", "The Forgotten Realm", "Empress of Dawn", "Summer Serenade"];
export function day(offset=0, now=new Date()){return new Date(now.getTime()+offset*86400000+19800000).toISOString().slice(0,10)}
function demoTheatres(){
 const locations=[['PVR INOX: Nexus Mall','Hyderabad','Kukatpally'],['AMB Cinemas','Hyderabad','Gachibowli'],['PVR: Sri Lakshmi','Tirupati','Renigunta Road'],['Cinepolis: Central Mall','Bengaluru','Bellandur'],['Sathyam Cinemas','Chennai','Royapettah'],['PVR ICON','Mumbai','Andheri West'],['INOX: Nehru Place','Delhi','Nehru Place'],['Prasads Multiplex','Hyderabad','Necklace Road'],['Shenoys Cinema','Kochi','MG Road'],['Sangeeta Cinema','Kochi','Ernakulam']];
 return locations.map((m,i)=>({id:'t'+(i+1),name:m[0],city:m[1],location:m[2],facility:'Demo venue · Simulated seating',screens:12}));
}
function demoShows(movies,theatres,now){
 const shows=[];
 // Simulated inventory for each listed city, not a real theatre schedule.
 for(let d=0;d<7;d++) for(const t of theatres) for(let mi=0;mi<movies.length;mi++){
  const movie=movies[mi];if(movie.archived||movie.upcoming||t.archived||mi+1>t.screens)continue;
  for(let n=0;n<2;n++){const hour=10+((mi*2+n*6)%12),date=day(d,now),time=String(hour).padStart(2,'0')+':'+(n?'45':'15');if(new Date(date+'T'+time+':00+05:30')<=now)continue;shows.push({id:`s-${t.id}-${movie.id}-${date}-${n}`,theatreId:t.id,movieId:movie.id,date,time,screen:String(mi+1),prices:{Silver:180,Gold:260,Platinum:360},capacity:80,demoAuto:true})}
 }
 return shows;
}
export function seed(now=new Date()){const movies=indianFilms(),theatres=demoTheatres();return {catalogVersion,trailerVersion,demoScheduleDay:day(0,now),movies,theatres,shows:demoShows(movies,theatres,now),users:[],bookings:[],reservations:[]}}
export function upgradeCatalog(body,now=new Date()){
 if(body.catalogVersion===catalogVersion)return false;
 const oldIds=new Set();
 // Preserve historical bookings, accounts and custom catalogue records.
 for(const m of body.movies){const i=Number(m.id?.match(/^m(\d+)$/)?.[1])-1;if(legacyTitles[i]===m.title){m.archived=true;oldIds.add(m.id)}}
 for(const s of body.shows)if(oldIds.has(s.movieId))s.archived=true;
 const movies=indianFilms().filter(m=>!body.movies.some(x=>x.id===m.id));
 body.movies.push(...movies);
 for(const t of demoTheatres())if(!body.theatres.some(x=>x.id===t.id))body.theatres.push(t);
 const demoIds=new Set(demoTheatres().map(t=>t.id));
 const newShows=demoShows(movies,body.theatres.filter(t=>demoIds.has(t.id)),now);
 const existing=new Set(body.shows.map(s=>s.id));body.shows.push(...newShows.filter(s=>!existing.has(s.id)));
 body.catalogVersion=catalogVersion;
 body.demoScheduleDay=day(0,now);
 return true;
}
// Extend the simulated timetable once per IST day, without recreating
// intentionally archived shows or changing custom/admin-edited schedules.
export function refreshDemoSchedule(body,now=new Date()){
 const today=day(0,now);if(body.demoScheduleDay===today)return false;
 const references=new Set([...body.bookings,...body.reservations].map(b=>b.showId));
 body.shows=body.shows.filter(s=>!s.demoAuto||s.archived||s.date>=today||references.has(s.id));
 const seeds=indianFilms(),movies=seeds.map(m=>body.movies.find(x=>x.id===m.id)||{...m,archived:true});
 const demoIds=new Set(demoTheatres().map(t=>t.id));
 const theatreList=body.theatres.filter(t=>demoIds.has(t.id));
 const existing=new Set(body.shows.map(s=>s.id)),slots=new Map();
 for(const s of body.shows)if(!s.archived&&s.date>=today){const key=s.theatreId+'|'+s.date+'|'+s.screen;const list=slots.get(key)||[];list.push(startAt(s));slots.set(key,list)}
 for(const s of demoShows(movies,theatreList,now)){if(existing.has(s.id))continue;const key=s.theatreId+'|'+s.date+'|'+s.screen,list=slots.get(key)||[];if(list.some(t=>Math.abs(t-startAt(s))<3*3600000))continue;body.shows.push(s);list.push(startAt(s));slots.set(key,list);existing.add(s.id)}
 body.demoScheduleDay=today;return true;
}
export const rows=['A','B','C','D','E','F','G','H'];
export function category(seat){return 'AB'.includes(seat[0])?'Silver':'CDE'.includes(seat[0])?'Gold':'Platinum'}
export const validSeat=s=>/^[A-H](10|[1-9])$/.test(s);
export function amounts(show,seats){const subtotal=seats.reduce((a,s)=>a+show.prices[category(s)],0),fee=seats.length*30,tax=Math.round(fee*.18);return {subtotal,fee,tax,total:subtotal+fee+tax}}
export function startAt(show){return new Date(show.date+'T'+show.time+':00+05:30').getTime()}
export function blockedSeats(show){let n=[...show.id].reduce((a,c)=>a+c.charCodeAt(0),0);return rows.flatMap((r,i)=>[r+(1+(n+i*3)%10),...(i%3===0?[r+(1+(n+i*3+5)%10)]:[])])}
