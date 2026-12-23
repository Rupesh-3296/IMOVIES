// Pure helpers shared by the UI and its tests.
export const movieLanguages=m=>m.languages?.length?m.languages:[m.language];
export function matchesMovie(movie,query){
 const normal=s=>(s||'').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const haystack=normal([movie.title,movie.genre,...movieLanguages(movie),movie.cast,movie.director].join(' '));
 return normal(query).split(' ').every(word=>haystack.includes(word));
}
export function searchFilms(movies,query,limit=5){
 if(!query.trim())return [];
 const q=query.trim().toLowerCase();
 return movies.filter(m=>!m.archived&&matchesMovie(m,q)).sort((a,b)=>Number(b.title.toLowerCase().startsWith(q))-Number(a.title.toLowerCase().startsWith(q))||Number(a.upcoming)-Number(b.upcoming)||(b.rating||0)-(a.rating||0)).slice(0,limit);
}
export function recommendFilms(movies,saved,limit=6){
 const collection=movies.filter(m=>saved.includes(m.id)),langs=new Set(collection.flatMap(movieLanguages)),genres=new Set(collection.flatMap(m=>m.genre.split('·').map(x=>x.trim())));
 const score=m=>movieLanguages(m).filter(l=>langs.has(l)).length*3+m.genre.split('·').map(x=>x.trim()).filter(g=>genres.has(g)).length*2+(m.rating||0)/10;
 return movies.filter(m=>!m.upcoming&&!m.archived&&!saved.includes(m.id)).sort((a,b)=>score(b)-score(a)).slice(0,limit);
}
export function toggleSaved(ids,id){return ids.includes(id)?ids.filter(x=>x!==id):[id,...ids]}
export function bestSeats(unavailable,count,preference='Any'){
 if(!Number.isInteger(count)||count<1||count>8)return [];
 const taken=new Set(unavailable),groups={Silver:'AB',Gold:'CDE',Platinum:'FGH'},seats=[];
 for(const row of 'ABCDEFGH'){
  const tier=Object.keys(groups).find(k=>groups[k].includes(row));
  if(preference!=='Any'&&tier!==preference)continue;
  // Prefer adjacent blocks without crossing the centre aisle. For larger parties,
  // two neighbouring blocks across the aisle are a fallback.
  for(let start=1;start<=11-count;start++){
   const end=start+count-1,block=Array.from({length:count},(_,i)=>row+(start+i));if(block.some(s=>taken.has(s)))continue;
   const centered=Math.abs((start+end)/2-5.5),rowPenalty=Math.abs('ABCDEFGH'.indexOf(row)-4)*0.9,crosses=start<=5&&end>=6;
   seats.push({block,score:centered+rowPenalty+(crosses?10:0)});
  }
 }
 return seats.sort((a,b)=>a.score-b.score)[0]?.block||[];
}
export function availableDates(shows,movieId,theatres,city,dates){
 const ids=new Set(theatres.filter(t=>t.city===city&&!t.archived).map(t=>t.id));
 return dates.filter(d=>shows.some(s=>s.movieId===movieId&&ids.has(s.theatreId)&&s.date===d&&s.available>0));
}
