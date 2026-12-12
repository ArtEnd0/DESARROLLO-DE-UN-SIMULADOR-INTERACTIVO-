import test from 'node:test';
import assert from 'node:assert/strict';
import {drawScene} from '../src/scene.js';
import {fresh} from '../src/engine.js';
import {catalog} from '../src/catalog.js';
test('proyecta el gabinete y responde a giro, paneo y zoom',()=>{
 const scheduled=new Map();let frames=0,faces=0;
 Object.assign(globalThis,{
 devicePixelRatio:1,requestAnimationFrame(fn){scheduled.set(++frames,fn);return frames},
 cancelAnimationFrame(id){scheduled.delete(id)}
 });
 const ctx={createRadialGradient:()=>({addColorStop(){}}),fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fill(){faces++},closePath(){},setLineDash(){},ellipse(){},fillText(){},bezierCurveTo(){}};
 const canvas={clientWidth:640,clientHeight:420,width:640,height:420,getContext:()=>ctx,setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:640,height:420})};
 const ui={view:{yaw:-.49,pitch:.27,zoom:1,panX:0,panY:0},slot:'board',quality:'Media',shadows:true};
 const stop=drawScene(canvas,fresh(),ui,()=>{},()=>{},()=>{});
 const frame=scheduled.get(1);scheduled.delete(1);frame(50);
 assert.ok(faces>10);
 canvas.onpointerdown({clientX:10,clientY:10,pointerId:1});
 canvas.onpointermove({clientX:40,clientY:20});
 assert.ok(ui.view.yaw>-.49);
 canvas.onpointerup({});
 ui.pan=true;
 canvas.onpointerdown({clientX:10,clientY:10,pointerId:1});
 canvas.onpointermove({clientX:50,clientY:20});
 assert.equal(ui.view.panX,40);
 canvas.onwheel({deltaY:-100,preventDefault(){}});
 assert.ok(ui.view.zoom>1);
 stop();assert.equal(scheduled.size,0);
 const before=faces;
 drawScene(canvas,fresh(),{...ui,thumbnail:true,isolate:true,slot:'board'},()=>{},()=>{},()=>{});
 assert.ok(faces>before);
 assert.ok(catalog.length>40);
});