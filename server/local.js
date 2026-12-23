import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import {rateLimit} from 'express-rate-limit';
import {createApi} from './api.js';
import {MemoryStore} from './store.js';
import {connectMongo} from './mongo.js';
import {SQLiteStore} from './sqlite.js';
import {randomBytes} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const production = process.env.NODE_ENV === 'production';
const demo = process.env.DEMO_MEMORY === '1';
const temporary = !process.env.MONGODB_URI && process.env.TEMPORARY_SQLITE === '1';
if (production && demo) throw new Error('In-memory mode is not permitted in production. Configure MONGODB_URI.');
const config = {
  ...process.env,
  JWT_SECRET: process.env.JWT_SECRET || (demo ? randomBytes(48).toString('hex') : undefined),
  DEMO_ADMIN_EMAIL: (process.env.DEMO_ADMIN_EMAIL || 'admin@imovies.demo').trim().toLowerCase(),
  DEMO_ADMIN_PASSWORD: process.env.DEMO_ADMIN_PASSWORD
};
if (!config.JWT_SECRET) throw new Error('JWT_SECRET is required.');
if (production) {
  if (config.JWT_SECRET.length < 32 || /replace-with|local-demo|change-this/i.test(config.JWT_SECRET))
    throw new Error('Production JWT_SECRET must be a unique random string of at least 32 characters.');
  const pwd = config.DEMO_ADMIN_PASSWORD || '';
  if (pwd.length < 12 || Buffer.byteLength(pwd) > 72 || !/[a-z]/i.test(pwd) || !/[0-9]/.test(pwd) || /replace-with|change-this/i.test(pwd))
    throw new Error('Configure a unique admin password with 12–72 bytes, including a letter and a digit.');
}
const store = demo ? new MemoryStore() : temporary ? new SQLiteStore(process.env.SQLITE_PATH || join(tmpdir(),'imovies-demo','state.sqlite')) : await connectMongo(process.env.MONGODB_URI);
await store.read();
const app = express();
if (process.env.RENDER === 'true') app.set('trust proxy', 1);
app.use(helmet({contentSecurityPolicy:false}));
if (process.env.CLIENT_ORIGIN) app.use(cors({origin:process.env.CLIENT_ORIGIN}));
app.use(express.json({limit:'64kb'}));
app.use('/api/auth',rateLimit({windowMs:60000,limit:30,standardHeaders:true,legacyHeaders:false}));
const api = createApi(store,config);
app.use('/api',async (req,res)=>{
  if(req.path === '/health' && req.method === 'GET'){
    // Read the database so readiness reflects the persistent store.
    try { await store.read(); } catch { return res.status(503).json({ok:false,message:'Database unavailable'}); }
  }
  const request = new Request('http://localhost'+req.originalUrl,{
    method:req.method,headers:{authorization:req.get('authorization')||'','content-type':'application/json'},
    ...(!['GET','HEAD'].includes(req.method)?{body:JSON.stringify(req.body||{})}:{})
  });
  const response = await api(request);
  res.status(response.status).set(Object.fromEntries(response.headers)).send(await response.text());
});
app.use(express.static('dist/client'));
app.get(/.*/,(req,res)=>{
  if (req.path.includes('.')) return res.status(404).send('Not found');
  res.sendFile('dist/client/index.html',{root:process.cwd()});
});
app.use((error,_req,res,_next)=>{
  if(error.status===400 || error.status===413) return res.status(error.status).json({message:error.status===413?'Request too large':'Invalid request body'});
  console.error('Server request failed:',error.message);
  res.status(500).json({message:'Something went wrong. Please retry.'});
});
const port=Number(process.env.PORT||8787);
app.listen(port,'0.0.0.0',()=>console.log('IMovies API ready on port '+port+(demo?' (memory demo)':temporary?' (temporary SQLite demo)':' (MongoDB)')));
