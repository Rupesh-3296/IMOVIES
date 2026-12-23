// Only recognised YouTube video URLs may become iframe src values.
// HTTPS direct video files remain supported for administrator-added movies.
export function trailerPlayer(value){
 if(!value)return null;
 let url;
 try{url=new URL(value)}catch{return null}
 if(url.protocol!=='https:'||url.username||url.password)return null;
 const host=url.hostname.toLowerCase(),youtubeHosts=['youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'];
 let id='';
 if(host==='youtu.be'){id=url.pathname.split('/')[1]||''}
 else if(youtubeHosts.includes(host)){
  id=url.pathname==='/watch'?url.searchParams.get('v')||'':/^\/(embed|shorts|live)\//.test(url.pathname)?url.pathname.split('/')[2]||'':'';
 }
 if(/^[a-zA-Z0-9_-]{11}$/.test(id)){
  return {kind:'youtube',watchUrl:'https://www.youtube.com/watch?v='+id,embedUrl:'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0'};
 }
 if(/\.(mp4|webm|ogv|ogg|mov)$/i.test(url.pathname))return {kind:'video',watchUrl:url.href};
 // Other links are opened directly and never passed to an iframe.
 return {kind:'external',watchUrl:url.href};
}
export function trailerLabel(movie){return movie.trailerKind==='teaser'?'Watch teaser':'Watch trailer'}
