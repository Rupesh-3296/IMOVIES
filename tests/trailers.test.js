import test from 'node:test';
import assert from 'node:assert/strict';
import {indianFilms} from '../server/films.js';
import {upgradeTrailers,trailerVersion} from '../server/trailers.js';
import {trailerPlayer,trailerLabel} from '../src/trailer.js';

test('all seeded Indian movies have verified unique video IDs and truthful trailer labels',()=>{
 const films=indianFilms();assert.equal(films.length,15);
 assert.equal(films.filter(f=>f.trailerKind==='trailer').length,14);
 assert.equal(films.filter(f=>f.trailerKind==='teaser').length,1);
 assert.equal(new Set(films.map(f=>f.trailer)).size,15);
 for(const movie of films){const p=trailerPlayer(movie.trailer);assert.equal(p.kind,'youtube');assert.match(p.embedUrl,/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}\?/)}
 assert.equal(trailerLabel(films.find(f=>f.title==='Pyaar')),'Watch teaser');
});
test('trailer migration fills old catalogue while preserving administrator videos',()=>{
 const movies=indianFilms().map(m=>({...m,trailer:''}));movies[1].trailer='https://example.org/movie.mp4';const body={movies,bookings:[{id:'original-ticket'}]};
 assert.equal(upgradeTrailers(body),true);assert.equal(body.trailerVersion,trailerVersion);assert.equal(body.movies[1].trailer,'https://example.org/movie.mp4');assert.ok(body.movies.every(m=>m.trailer));assert.equal(body.bookings[0].id,'original-ticket');assert.equal(upgradeTrailers(body),false);
});
test('only known YouTube hosts may create embeds and direct media is still supported',()=>{
 assert.equal(trailerPlayer('https://youtu.be/R3AzRsIqxb0').kind,'youtube');
 assert.equal(trailerPlayer('https://www.youtube.com/embed/R3AzRsIqxb0').kind,'youtube');
 assert.equal(trailerPlayer('https://youtube.com.evil.test/watch?v=R3AzRsIqxb0').kind,'external');
 assert.equal(trailerPlayer('https://example.org/movie.mp4').kind,'video');
 assert.equal(trailerPlayer('javascript:alert(1)'),null);
 assert.equal(trailerPlayer('http://youtube.com/watch?v=R3AzRsIqxb0'),null);
});
