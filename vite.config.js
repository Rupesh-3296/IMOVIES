import 'dotenv/config';
import {randomBytes} from 'node:crypto';
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import {createApi} from './server/api.js';
import {MemoryStore} from './server/store.js';
const api=createApi(new MemoryStore(),{JWT_SECRET:process.env.JWT_SECRET||randomBytes(48).toString('hex'),DEMO_ADMIN_EMAIL:process.env.DEMO_ADMIN_EMAIL||'admin@imovies.demo',DEMO_ADMIN_PASSWORD:process.env.DEMO_ADMIN_PASSWORD});
export default defineConfig({plugins:[react(),tailwind(),{name:'local-demo-api',configureServer(server){server.middlewares.use('/api',async(req,res)=>{let raw='';for await(const chunk of req)raw+=chunk;const request=new Request('http://localhost/api'+req.url,{method:req.method,headers:{authorization:req.headers.authorization||'','content-type':'application/json'},...(!['GET','HEAD'].includes(req.method)?{body:raw||'{}'}:{})});const r=await api(request);res.statusCode=r.status;for(const [k,v] of r.headers)res.setHeader(k,v);res.end(await r.text())})}}],build:{outDir:'dist/client',emptyOutDir:true,rollupOptions:{output:{manualChunks(id){if(id.includes('node_modules')){if(/recharts|d3-|victory|decimal.js|lodash/.test(id))return 'analytics';if(/framer-motion|motion-dom|motion-utils/.test(id))return 'motion';if(/react-dom|scheduler|node_modules\/react\//.test(id))return 'react';}}}}}});
