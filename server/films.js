import {trailerFor} from './trailers.js';
// Manually verified Indian cinema catalogue, 23 December 2026.
// Movie details and audience scores: BookMyShow. Official film artwork: District movie pages.
// No live booking integration, IMDb API, or external runtime image request.
export const catalogVersion='indian-cinema-2026-12-23';
export const catalogDate='2026-12-23';
const data=[
['vrushakarma','Vrushakarma','Adventure · Fantasy · Thriller','Telugu','2h 50m',8.7,'A mysterious force draws an ordinary man into a mythical world where ancient secrets and supernatural dangers collide.','UA 16+','2026-12-04','Naga Chaitanya Akkineni, Meenakshi Chaudhary, Sparsh Shrivastava','Karthik Varma Dandu','MV210428',['Tamil','Hindi','Kannada','Malayalam']],
['alias-rukmini','Alias Rukmini','Comedy · Drama · Romance','Telugu','2h 20m',8.4,'A writer keeping his identity secret finds that an unusual arrangement changes his life in unexpected ways.','UA 16+','2026-12-04','Nithiin, Aafiya Sayed, Saikumar Pudipeddi','Muralikanth Devasoth','MV229981'],
['idupu-kayitham','Idupu Kayitham','Comedy · Drama · Family · Romance','Telugu','2h 41m',9.3,'After an arranged marriage, a couple gradually grows closer until family disagreements and a divorce document put their future in doubt.','UA 16+','2026-12-11','Priyadarshi Pulikonda, Naga Durga Gutha, Abhinav Gomatam','Vamsi Reddy Dhondapati','MV239237'],
['eetha','Eetha','Drama · Musical','Hindi','2h 52m',9.3,'Across several decades, a dancer navigates the struggles and triumphs of becoming a celebrated Lavani performer.','UA 16+','2026-12-04','Shraddha Kapoor, Randeep Hooda, Mohammed Zeeshan Ayyub','Laxman Utekar','MV224797'],
['love-bite','Love Bite','Comedy · Fantasy · Horror','Tamil','2h 23m',9.1,'A sudden zombie outbreak turns life in a village into a chaotic fight for survival, with plenty of comic complications.','UA 16+','2026-12-18','Santhanam, Aparna Das, Anandaraj','Selvin Raj Xavier','MV222683'],
['mr-bhaarath','Mr Bhaarath','Action · Comedy · Romance','Tamil','2h 13m',9.1,'An innocent young man becomes entangled in family marriage traditions and an unexpected love story.','U','2026-12-11','Bhaarath Balraj, Samyuktha Viswanathan, Bala Saravanan','','MV229748',['Telugu']],
['thevar','Thevar','Drama · Family · Fantasy','Malayalam','2h 4m',4.8,'Three young people encounter a mysterious statue and find themselves facing events beyond ordinary explanation.','UA 13+','2026-12-11','Dhyan Sreenivasan, Shaheen Siddique, Roshan Rajan','Nijeesh Sahadevan','MV242396'],
['mayan','Mayan – Beyond The Shadows','Action · Fantasy · Thriller','Malayalam','2h 18m',8.8,'A police officer investigating a disturbing mystery finds that darkness may conceal more than a conventional crime.','UA 16+','2026-12-03','Jayasurya, Nyla Usha, Aiswarya Raj','Jithin Jose','MV237240'],
['kuruppinte-kuzhimaadam','Kuruppinte Kuzhimaadam','Drama','Malayalam','1h 17m',9.8,'An older man battles to protect a piece of family land from being taken away, confronting questions of belonging and legacy.','U','2026-12-18','Nasser Latif, Sudhi Koppa, Jayashankar Karimuttam','Bibin Paul Samuel','MV243488'],
['pyaar','Pyaar','Drama · Family · Romance','Kannada','2h 30m',9.8,'A father and daughter share a close bond that is challenged when love and unexpected hardships change their lives.','UA 16+','2026-12-18','V. Ravichandran, Rishvin Nagaraja, Rashika Shetty','Supreeth Shankar','MV241408'],
['hubballi-hunters','Hubballi Hunters','Comedy · Supernatural','Kannada','2h 28m',9.3,'A quirky group of hunters confronts ghostly encounters and comic misadventures.','UA 16+','2026-12-11','Pramod Shetty, Chetan Marambeed, Naman Arora','Samarth Kadkol','MV241026'],
['ramayana','Ramayana','Action · Adventure · Drama','Hindi','3h 15m',9.1,'An epic retelling of the story of Rama, Sita and Ravana, exploring duty, devotion and the struggle between good and evil.','U','2026-11-05','Ranbir Kapoor, Yash, Sai Pallavi','Nitesh Tiwari','MV176276',['Telugu','Tamil','Kannada','Malayalam']],
['king','King','Action · Thriller','Hindi','3h 17m',0,'A high-stakes action thriller featuring a formidable cast and dangerous confrontations.','UA 16+','2026-12-24','Shah Rukh Khan, Suhana Khan, Abhishek Bachchan, Deepika Padukone','Siddharth Anand','MV208857',['Telugu','Tamil']],
['athimanoharam','Athimanoharam','Crime · Drama · Thriller','Malayalam','2h 59m',0,'A crisis in a police officer’s career unfolds through the lives of those closest to him.','UA 16+','2026-12-24','Mohanlal, Meera Jasmine, Manoj K. Jayan','Tharun Moorthy','MV228541'],
['irandu-vaanam','Irandu Vaanam','Romance · Drama · Fantasy','Tamil','2h 38m',0,'Two separate journeys cross paths in Kodaikanal, opening up unexpected possibilities for love and connection.','UA 13+','2026-12-25','Vishnu Vishal, Mamitha Baiju','Ram Kumar','MV212263',['Telugu']]
];
const sourcePages={
  "vrushakarma": "https://www.district.in/movies/vrushakarma-movie-tickets-MV210428",
  "alias-rukmini": "https://www.district.in/movies/alias-rukmini-movie-tickets-in-vijayawada-MV229981",
  "idupu-kayitham": "https://www.district.in/movies/idupu-kayitham-movie-tickets-in-anantapur-MV239237",
  "eetha": "https://www.district.in/movies/eetha-movie-movie-tickets-MV224797",
  "love-bite": "https://www.district.in/movies/love-bite-movie-tickets-MV222683",
  "mr-bhaarath": "https://www.district.in/movies/mr-bhaarath-movie-tickets-in-delhi-ncr22-MV229748",
  "thevar": "https://www.district.in/movies/thevar-movie-tickets-in-koothattukulam-MV242396",
  "mayan": "https://www.district.in/movies/mayan-beyond-the-shadows-movie-tickets-in-hyderabad-MV237240",
  "kuruppinte-kuzhimaadam": "https://www.district.in/movies/kuruppinte-kuzhimaadam-movie-tickets-in-gurazala-MV243488",
  "pyaar": "https://www.district.in/movies/pyaar-movie-tickets-in-karanja-lad-MV241408",
  "hubballi-hunters": "https://www.district.in/movies/hubballi-hunters-movie-tickets-in-gajendragarh-MV241026",
  "ramayana": "https://www.district.in/movies/ramayana-movie-tickets-MV176276",
  "king": "https://www.district.in/movies/king-movie-tickets-MV208857",
  "athimanoharam": "https://www.district.in/movies/athimanoharam-movie-tickets-in-aranthangi-MV228541",
  "irandu-vaanam": "https://www.district.in/movies/irandu-vaanam-movie-tickets-in-vele-MV212263"
};
export function indianFilms(){return data.map(([slug,title,genre,language,duration,rating,description,cert,release,cast,director,code,dubs=[]])=>({
 id:'film-'+slug,title,genre,language,languages:[language,...dubs],duration,rating,description,cert,release,cast,director,
 upcoming:release>catalogDate,art:0,poster:'/films/'+slug+'-poster.webp',
 backdrop:'/films/'+slug+'-banner.webp',...trailerFor(slug),source:sourcePages[slug],
 catalogDate,ratingSource:'BookMyShow'
}))}
