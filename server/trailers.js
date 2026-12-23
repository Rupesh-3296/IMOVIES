// Verified official promotional YouTube videos, 23 Dec 2026.
// Kuruppinte Kuzhimaadam's trailer is linked in District's movie metadata.
// Pyaar has an official teaser, not a verified full trailer.
export const trailerVersion='official-trailers-2026-12-23';
const videos={
 'vrushakarma': ['R3AzRsIqxb0','Sri Venkateswara Cine Chitra'],
 'alias-rukmini': ['cRLn0QiWoxY','Unanimous Productions'],
 'idupu-kayitham': ['3D5ZGFE7LQM','Official trailer'],
 'eetha': ['nCa4BGy3MJ8','Maddock Films'],
 'love-bite': ['k1tnE89PaxA','Think Music India'],
 'mr-bhaarath': ['FYC3FA3v11E','Think Music India'],
 'thevar': ['s8jRjbMhKjA','Saregama Malayalam'],
 'mayan': ['Y488C2KfdmQ','Universal Music South'],
 'kuruppinte-kuzhimaadam': ['93kGCJ3arQE','Official trailer linked by District'],
 'pyaar': ['6pOLbqY19ZA','Anand Audio','teaser'],
 'hubballi-hunters': ['XynScQKkdi4','Rishab Shetty Films'],
 'ramayana': ['1zip1rNaNYs','Official Ramayana trailer'],
 'king': ['ICA0FzFn1eE','Red Chillies Entertainment'],
 'athimanoharam': ['OE0tIlx6smE','Sony Music Malayalam'],
 'irandu-vaanam': ['elf-RA_WuOM','Saregama Tamil']
};
export function trailerFor(slug){
 const video=videos[slug];
 return video?{trailer:'https://www.youtube.com/watch?v='+video[0],trailerSource:video[1],trailerKind:video[2]||'trailer'}:{trailer:''};
}
export function upgradeTrailers(body){
 if(body.trailerVersion===trailerVersion)return false;
 for(const movie of body.movies){
  if(movie.catalogDate&&movie.id.startsWith('film-')&&!movie.trailer){
   const trailer=trailerFor(movie.id.slice(5));if(trailer.trailer)Object.assign(movie,trailer);
  }
 }
 body.trailerVersion=trailerVersion;return true;
}
