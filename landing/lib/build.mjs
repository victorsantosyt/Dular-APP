import {build} from 'esbuild';
import {cp,mkdir,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist');
for(const name of ['index.html','landing-premium.css','privacidade.html','testador.html','testador.css','landing.js','privacidade.css','robots.txt','sitemap.xml','dular-mark.png','dular-mark.webp','dular-login.png','og-dular.png','img'])await cp(name,'dist/'+name,{recursive:true});

await build({entryPoints:['testador.js'],bundle:true,platform:'browser',format:'iife',minify:true,define:{'process.env.NODE_ENV':'"production"'},outfile:'dist/testador.bundle.js'});
