// 把 src/ 打包成單一 index.html（three.js 內嵌，除了字型不依賴外部網站）
import {build} from 'esbuild';import {readFileSync,writeFileSync} from 'node:fs';
const r=await build({entryPoints:['src/ui.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2020',charset:'utf8'});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const out=readFileSync('src/page.html','utf8').replace('/*CSS*/',()=>readFileSync('src/style.css','utf8')).replace('/*JS*/',()=>js);
writeFileSync('index.html',out);console.log('index.html',(out.length/1024).toFixed(0)+' KB');
