// Local test server: serves the game, tools/test.js, and saves pictures posted to /shot/<name>
import http from 'http';import fs from 'fs';
const f=p=>new URL(p,import.meta.url);
http.createServer((q,r)=>{const m=q.url.match(/^\/shot\/([a-z0-9-]+)$/);if(q.method=='POST'&&m){const b=[];q.on('data',d=>b.push(d)).on('end',()=>{fs.writeFileSync(f(`../docs/${m[1]}.jpg`),Buffer.concat(b));r.end('ok')});return}
 const t=/\/(test2|test|faces).js/.exec(q.url);r.setHeader('Content-Type',(t?'text/javascript':'text/html')+'; charset=utf-8');r.setHeader('Cache-Control','no-store');r.end(fs.readFileSync(f(t?'./'+t[1]+'.js':'../docs/index.html')))}).listen(+process.argv[2]||8124,'127.0.0.1');
