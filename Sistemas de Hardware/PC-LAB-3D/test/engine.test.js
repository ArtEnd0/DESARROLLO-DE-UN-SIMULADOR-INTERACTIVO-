import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,cables,systems} from '../src/catalog.js';
import {fresh,issues,mount,connect,remove,post,partition,bootCheck,score,machine} from '../src/engine.js';
import {command,nextStep,autoPartition} from '../src/install.js';
const id=(kind,match)=>catalog.find(x=>x.kind===kind&&x.model.includes(match)).id;
function rig(){
 const p=fresh();
 const config={board:id('board','B650'),cpu:id('cpu','5 7600'),ram1:id('ram','8 GB DDR5'),paste:id('paste','MX-4'),cooler:id('cooler','Wraith'),psu:id('psu','650 W'),disk1:id('disk','990 PRO'),monitor:id('monitor','24 IPS')};
 for(const [slot,part] of Object.entries(config))assert.equal(mount(p,slot,part),'',slot);
 return p;
}
test('el modo guiado evita incompatibilidades y el libre las registra',()=>{
 const p=rig(),cpu=id('cpu','i3-12100');
 assert.match(mount(p,'cpu',cpu),/socket/);
 p.mode='free';assert.equal(mount(p,'cpu',cpu),'');
 assert.equal(issues(p).find(x=>x.id==='socket').level,'critical');
});
test('los cables se validan, habilitan POST y se retiran con la pieza',()=>{
 const p=rig();
 assert.match(connect(p,'eps','ATX_PWR'),/no corresponde/);
 for(const k of ['atx','power','cpuFan','hdmi'])assert.equal(connect(p,k,cables.find(x=>x[0]===k)[3]),'');
 assert.equal(post(p).stage,'CPU');
 assert.equal(connect(p,'eps','CPU_PWR'),'');
 assert.equal(post(p).ok,true);
 p.open=false;assert.match(remove(p,'ram1'),/Abre/);p.open=true;
 assert.equal(remove(p,'psu'),'');assert.equal(p.wires.eps,undefined);
 assert.equal(post(p).stage,'Alimentación');
});
test('requiere fuente y admite dos fuentes de datos de máquina virtual',()=>{
 const p=rig();assert.deepEqual(machine(p),{ram:8,gb:256});
 p.vm.source='assembled';assert.deepEqual(machine(p),{ram:8,gb:1000});
 assert.match(bootCheck(p),/POST/);
});
test('valida GPT, EFI, capacidad, formato y límite de MBR',()=>{
 const p=fresh();
 assert.match(partition(p,{size:.3,fs:'EXT4',role:'EFI'}),/FAT32/);
 assert.match(partition(p,{size:500,fs:'NTFS',role:'Datos'}),/capacidad/);
 p.vm.scheme='MBR';
 for(let i=0;i<4;i++)assert.equal(partition(p,{size:5,fs:'NTFS',role:'Datos'}),'');
 assert.match(partition(p,{size:5,fs:'NTFS',role:'Datos'}),/cuatro/);
});
test('Windows 11 y Linux avanzan independientemente del ensamblaje y coexisten',()=>{
 const p=fresh(),ui={progress:100};
 for(const sid of ['w11','ubuntu']){
 p.setup={id:sid,step:0,inserted:true,scheme:'GPT',usbMode:'UEFI',options:{user:'Estudiante',terms:'yes'}};
 p.bios.boot='USB';
 if(sid==='w11'){p.bios.tpm=false;assert.match(bootCheck(p),/TPM/);p.bios.tpm=true;}
 for(let i=0;i<4;i++)assert.equal(nextStep(p,ui),'');
 assert.equal(partition(p,{size:80,fs:sid==='w11'?'NTFS':'EXT4',role:'Sistema'}),'');
 if(!p.vm.parts.some(x=>x.role==='EFI'))assert.equal(partition(p,{size:.3,fs:'FAT32',role:'EFI'}),'');
 p.setup.target=p.vm.parts.findLast(x=>x.size===80).id;
 for(let i=4;i<7;i++)assert.equal(nextStep(p,ui),'');
 assert.equal(p.bios.boot,'Disco');
 }
 assert.deepEqual(p.vm.installed.map(x=>x.system),['w11','ubuntu']);
 assert.equal(p.vm.parts.filter(x=>x.role==='EFI').length,1);
});
test('aplica particionado automático y protege el espacio ocupado',()=>{
 const p=fresh(),ui={};
 assert.equal(autoPartition(p,ui),'');
 assert.equal(p.vm.parts.length,2);
 assert.equal(p.setup.target,ui.partition);
 assert.ok(p.vm.parts.reduce((s,x)=>s+x.size,0)<=machine(p).gb);
});
test('el intérprete modifica el sistema de archivos virtual',()=>{
 const p=fresh();
 assert.match(command(p,'mkdir Taller'),/creada/);
 assert.match(command(p,'ls'),/Taller/);
 assert.equal(command(p,'cd Taller'),'/Taller');
 assert.equal(command(p,'pwd'),'/Taller');
 assert.match(command(p,'cd ..'),/^\/$/);
 assert.match(command(p,'ping 192.0.2.2'),/simulada/);
 assert.match(command(p,'format C:'),/no disponible/);
});
test('el catálogo tiene identificadores únicos y el resultado respeta la escala',()=>{
 assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length);
 assert.equal(systems.length,8);
 const p=rig();
 assert.ok(score(p).total>=0&&score(p).total<=100);
 assert.deepEqual(JSON.parse(JSON.stringify(p)).hardware,p.hardware);
});