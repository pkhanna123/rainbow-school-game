import {build} from 'esbuild'; import fs from 'fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2022',loader:{'.json':'json'}});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const F=(s,w)=>`@font-face{font-family:"Baloo 2";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/baloo-2/files/baloo-2-${s}-${w}-normal.woff2`,'base64')}) format("woff2");unicode-range:${s=='latin'?'U+0000-04FF,U+2000-206F,U+20A0-20CF':'U+0900-097F'}}`;
const fonts=['latin','devanagari'].flatMap(s=>[600,800].map(w=>F(s,w))).join('\n');
const h=fs.readFileSync('src/index.html','utf8').replace('/*CSS*/',()=>fonts+fs.readFileSync('src/style.css','utf8')).replace('/*JS*/',()=>js);
fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('docs/index.html',h);fs.writeFileSync('Rainbow School Game.html',h);console.log('built',(h.length/1e6).toFixed(2)+' MB');
