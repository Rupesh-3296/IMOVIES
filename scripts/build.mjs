import {build} from 'vite';
import {build as bundle} from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';
await build();
const assets={};
async function walk(dir){for(const name of await fs.readdir(dir)){const file=path.join(dir,name);if((await fs.stat(file)).isDirectory())await walk(file);else assets['/'+path.relative('dist/client',file)]=[path.extname(file).slice(1),(await fs.readFile(file)).toString('base64')]}}
await walk('dist/client');
await fs.writeFile('server/generated-assets.js','export const assets='+JSON.stringify(assets)+';');
try{await bundle({entryPoints:['server/worker.js'],bundle:true,format:'esm',platform:'browser',target:'es2022',outfile:'dist/server/index.js',minify:true});}finally{await fs.rm('server/generated-assets.js',{force:true})}
