import test from 'node:test';
import assert from 'node:assert/strict';
test('renderiza las diez rutas y procesa la navegación y el montaje',async()=>{
 let html='';
 const handlers={};
 const app={set innerHTML(value){html=value},addEventListener(type,listener){handlers[type]=listener}};
 const store=new Map();
 Object.assign(globalThis,{
 document:{querySelector:s=>s==='#app'?app:s==='main'?{}:null,documentElement:{dataset:{}}},
 localStorage:{getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)},
 window:{addEventListener(){}},location:{hash:''},history:{replaceState(){}}
 });
 await import('../src/app.js');
 assert.match(html,/Taller de ensamblaje/);
 function click(act,value){handlers.click({target:{closest:()=>({dataset:{act,value}})}})}
 click('mount');assert.match(html,/Instalado · TUF B650-PLUS/);
 assert.ok(JSON.parse(store.get('pc-lab-projects')).projects[0].hardware.board);
 for(const [route,header] of Object.entries({home:'Resumen del laboratorio',os:'Instalación de sistemas operativos',bios:'BIOS / UEFI',diagnosis:'Diagnóstico y mantenimiento',catalog:'Catálogo de componentes',projects:'Mis proyectos',evaluation:'Evaluaciones prácticas',desktop:'Escritorio virtual',settings:'Configuración'})){
 click('nav',route);assert.ok(html.includes('<h1>'+header+'</h1>'),route);
 }
 click('nav','os');
 for(const act of ['usb-format','usb-create','usb-insert','setup-next'])click(act);
 assert.match(html,/Idioma, región y teclado/);
});