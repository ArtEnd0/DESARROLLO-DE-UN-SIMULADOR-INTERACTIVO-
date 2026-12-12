import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {staticServer} from '../scripts/serve.mjs';
test('sirve la página, los módulos y la hoja de estilos mediante HTTP local',async t=>{
 const server=staticServer();
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url='http://127.0.0.1:'+server.address().port;
 const home=await fetch(url);
 assert.equal(home.status,200);
 assert.match(await home.text(),/PC LAB 3D/);
 for(const [file,mime] of [['app.js','text/javascript'],['style.css','text/css']]){
 const response=await fetch(url+'/src/'+file);
 assert.equal(response.status,200);
 assert.match(response.headers.get('content-type'),new RegExp(mime));
 await response.text();
 }
 assert.equal((await fetch(url+'/ausente.js')).status,404);
});