import {catalog,parts,cables,systems} from './catalog.js';
export const slots={case:'Gabinete',board:'Placa madre',cpu:'Socket de CPU',paste:'Superficie de CPU',cooler:'Disipador',ram1:'DIMM A2',ram2:'DIMM B2',ram3:'DIMM A1',ram4:'DIMM B1',psu:'Bahía de fuente',disk1:'Unidad 1',disk2:'Unidad 2',gpu:'PCIe x16',fan:'Ventilador de chasis',monitor:'Monitor',keyboard:'Teclado',mouse:'Ratón',speakers:'Parlantes',nic:'PCIe x1'};
export const kindOf=slot=>slot.replace(/\d+$/,'');
export const defaults=()=>({boot:'USB',mode:'UEFI',secure:true,tpm:true,sata:'AHCI',virtual:false,profile:false,revision:2});
export const fresh=(name='Estación de práctica')=>({id:crypto.randomUUID(),name,hardware:{case:catalog[0].id},wires:{},bios:defaults(),open:true,mode:'guided',prices:{},currency:'USD',activity:[],errors:0,started:Date.now(),diagnosed:[],vm:{source:'preset',ram:8,gb:256,scheme:'GPT',parts:[],installed:[],fs:{'/':['Documentos'], '/Documentos':[]},cwd:'/'},setup:{id:'w11',step:0,usbMode:'UEFI',scheme:'GPT',options:{}},post:null});
export const components=p=>Object.entries(p.hardware).flatMap(([slot,id])=>parts[id]?[{...parts[id],slot}]:[]);
export const watts=p=>components(p).reduce((sum,x)=>sum+x.watts,0);
export const recommended=p=>Math.ceil(watts(p)*1.25/50)*50;
export function issues(p){
 const get=s=>parts[p.hardware[s]]?.spec;
 const b=get('board'),c=get('cpu'),g=get('gpu'),ps=get('psu'),box=get('case'),cool=get('cooler');
 const ram=components(p).filter(x=>x.kind==='ram'), disks=components(p).filter(x=>x.kind==='disk');
 const list=[];
 const add=(condition,id,detail,fix,level='critical')=>{if(condition)list.push({id,detail,fix,level})};
 add(b&&c&&b.socket!==c.socket,'socket','El socket de CPU y placa no coincide.','Selecciona una CPU '+b?.socket+'.');
 add(b&&c&&Math.max(b.bios,c.bios)>p.bios.revision,'bios','La revisión de BIOS es insuficiente.','Actualiza la BIOS desde el módulo de firmware.');
 add(b&&ram.some(x=>x.spec.ddr!==b.ddr),'ddr','La generación DDR no coincide.','Utiliza módulos DDR'+b?.ddr+'.');
 add(b&&(ram.length>b.slots||ram.some(x=>Number(x.slot.slice(-1))>b.slots)||ram.reduce((s,x)=>s+x.spec.gb,0)>b.cap),'ram','Se superaron las ranuras o la capacidad máxima.','Usa menos módulos o una placa con mayor capacidad.');
 add(b&&ram.some(x=>x.spec.mhz>b.mhz),'mhz','La frecuencia nominal supera el perfil admitido.','Desactiva XMP/EXPO para usar una frecuencia segura.','warning');
 add(b&&box&&!box.formats.includes(b.format),'format','La placa no cabe en el gabinete.','Usa un gabinete compatible con '+b?.format+'.');
 add(g&&box&&g.length>box.gpu,'gpu','La tarjeta gráfica excede la longitud disponible.','Utiliza una tarjeta más corta.');
 add(cool&&box&&cool.height>box.height,'height','El disipador supera la altura del gabinete.','Selecciona un disipador de menor altura.');
 add(cool&&c&&!cool.sockets.includes(c.socket),'mount','El disipador no admite el socket.','Cambia el sistema de refrigeración.');
 add(cool&&c&&cool.tdp<parts[p.hardware.cpu].watts,'thermal','El disipador podría ser insuficiente bajo carga.','Instala un disipador de mayor capacidad.','warning');
 add(ps&&watts(p)>ps.capacity,'watts','El consumo supera la capacidad de la fuente.','Instala una fuente de mayor potencia.');
 add(ps&&watts(p)<=ps.capacity&&recommended(p)>ps.capacity,'reserve','La fuente tiene poco margen de potencia.','Considera una fuente de '+recommended(p)+' W.','recommendation');
 add(ps&&g&&g.pins>ps.pins,'pins','Faltan conectores PCIe en la fuente.','Elige una fuente con suficientes conectores.');
 add(b&&p.hardware.nic&&g&&b.pcie<2,'pcie','No hay ranura adicional para la tarjeta de red.','Retira la tarjeta de red o cambia la placa.');
 add(b&&disks.some(x=>x.spec.bus==='M.2'&&!b.m2.includes(x.spec.protocol)),'m2','El protocolo M.2 no está admitido.','Utiliza una unidad compatible.');
 add(b&&disks.filter(x=>x.spec.bus==='SATA').length>b.sata,'sata','No hay suficientes puertos SATA.','Retira una unidad SATA.');
 return list;
}
export function mount(p,slot,id){
 if(!slots[slot]||parts[id]?.kind!==kindOf(slot)||(!p.open&&!['case','monitor','keyboard','mouse','speakers'].includes(slot)))return 'Abre el gabinete y elige un anclaje para esa pieza.';
 if(p.mode==='guided'&&({cpu:!p.hardware.board,paste:!p.hardware.cpu,cooler:!p.hardware.cpu||!p.hardware.paste,ram:!p.hardware.board,gpu:!p.hardware.board,nic:!p.hardware.board}[kindOf(slot)]))return 'Instala primero el componente de soporte: placa, procesador o pasta térmica según el anclaje.';
 const candidate={...p,hardware:{...p.hardware,[slot]:id}};
 const existing=new Set(issues(p).map(x=>x.id));
 const invalid=issues(candidate).find(x=>x.level==='critical'&&!existing.has(x.id));
 if(p.mode==='guided'&&invalid)return invalid.detail+' '+invalid.fix;
 if(p.hardware[slot]!==id)disconnect(p,slot);
 p.hardware=candidate.hardware;p.post=null;return '';
}
function disconnect(p,slot){
 for(const [id,,, ,a,b] of cables)if([a,b].includes(kindOf(slot)))delete p.wires[id];
}
export function remove(p,slot){
 if(!p.open&&!['case','monitor','keyboard','mouse','speakers'].includes(slot))return 'Abre el gabinete para retirar la pieza.';
 disconnect(p,slot);delete p.hardware[slot];p.post=null;return '';
}
export function connect(p,id,port){
 const cable=cables.find(x=>x[0]===id);
 if(!cable||port!==cable[3])return 'El conector no corresponde a ese puerto.';
 const available=components(p).map(x=>x.kind);
 if(!cable.slice(4).every(x=>available.includes(x)))return 'Instala los componentes de ambos extremos.';
 if(['sata','sataPower'].includes(id)&&!components(p).some(x=>x.kind==='disk'&&x.spec.bus==='SATA'))return 'Instala una unidad SATA.';
 p.wires[id]=true;p.post=null;return '';
}
export function post(p){
 const fail=(stage,reason,beeps)=>({ok:false,stage,reason,beeps});
 if(!p.hardware.psu||!p.wires.power||!p.wires.atx)return fail('Alimentación','Comprueba la fuente, ATX y POWER SW.',0);
 if(!p.hardware.cpu||!p.wires.eps)return fail('CPU','Procesador ausente o cable EPS sin conectar.',0);
 const critical=issues(p).find(x=>x.level==='critical');
 if(critical)return fail('Compatibilidad',critical.detail,3);
 if(!components(p).some(x=>x.kind==='ram'))return fail('Memoria','No se detectó RAM.',3);
 if(!p.hardware.paste||!p.hardware.cooler||!p.wires.cpuFan)return fail('Refrigeración','Comprueba la pasta térmica, el disipador y CPU FAN.',2);
 const cpu=parts[p.hardware.cpu];
 if(!p.hardware.monitor||!(p.wires.hdmi||p.wires.dp)||(!cpu.spec.video&&!p.hardware.gpu)||parts[p.hardware.gpu]?.spec.pins&&!p.wires.pcie)return fail('Vídeo','Comprueba la tarjeta gráfica, su alimentación y la conexión del monitor.',1);
 return {ok:true,stage:'POST completo',reason:!p.hardware.disk1&&!p.hardware.disk2?'Sin unidades de arranque detectadas.':'Firmware listo.',beeps:1};
}
export function machine(p){
 if(p.vm.source!=='assembled')return {ram:p.vm.ram,gb:p.vm.gb};
 const entries=components(p);
 return {ram:entries.filter(x=>x.kind==='ram').reduce((s,x)=>s+x.spec.gb,0),gb:entries.filter(x=>x.kind==='disk'&&(x.spec.bus==='M.2'||p.wires.sata&&p.wires.sataPower)).reduce((s,x)=>s+x.spec.gb,0)};
}
export function bootCheck(p){
 const os=systems.find(x=>x.id===p.setup.id), {ram,gb}=machine(p);
 if(p.vm.source==='assembled'&&!post(p).ok)return 'La computadora ensamblada debe superar el POST.';
 if(ram<os.ram||gb<os.gb)return 'Este sistema requiere '+os.ram+' GB de RAM y '+os.gb+' GB de disco.';
 if(p.bios.boot!=='USB'||!p.setup.inserted)return 'Inserta el USB y selecciona USB como primera opción de arranque.';
 if(p.bios.mode!==p.setup.usbMode)return 'El modo de firmware no coincide con el USB.';
 if((p.setup.usbMode==='UEFI')!==(p.setup.scheme==='GPT'))return 'Usa GPT para UEFI o MBR para Legacy en este simulador.';
 if(os.id==='w11'&&!(p.bios.mode==='UEFI'&&p.bios.tpm&&p.bios.secure))return 'Windows 11 requiere UEFI, TPM 2.0 y Secure Boot en esta práctica.';
 if(os.id==='w7'&&p.bios.secure)return 'Desactiva Secure Boot para esta práctica con Windows 7.';
 return '';
}
export function partition(p,{id,size,fs,role,format=false}){
 const vm=p.vm, old=vm.parts.find(x=>x.id===id);
 if(!Number.isFinite(size)||size<=0||vm.parts.filter(x=>x.id!==id).reduce((s,x)=>s+x.size,0)+size>machine(p).gb)return 'La capacidad supera el espacio disponible o es inválida.';
 if(vm.scheme==='MBR'&&!old&&vm.parts.length>=4)return 'MBR admite hasta cuatro particiones primarias.';
 if(role==='EFI'&&(vm.scheme!=='GPT'||fs!=='FAT32'||size<0.1))return 'EFI requiere GPT, FAT32 y al menos 100 MB.';
 if(old?.used&&!format&&(old.used>size||old.fs!==fs||old.role!==role))return 'Mantén el formato, el rol y el espacio utilizado por el sistema instalado.';
 if(role==='Swap'&&fs!=='Swap'||fs==='Swap'&&role!=='Swap')return 'Usa el sistema de archivos Swap únicamente con el rol Swap.';
 if(format&&old)vm.installed=vm.installed.filter(x=>x.partition!==id);
 const next={id:old?.id||crypto.randomUUID(),size,fs,role,used:format?0:old?.used||0};
 vm.parts=old?vm.parts.map(x=>x.id===id?next:x):[...vm.parts,next];return '';
}
export function targetCheck(p,id){
 const os=systems.find(x=>x.id===p.setup.id),part=p.vm.parts.find(x=>x.id===id);
 if(!part||part.size<os.gb||part.role==='EFI'||part.used)return 'Selecciona una partición libre con espacio suficiente.';
 if(part.fs!==(os.family==='windows'?'NTFS':'EXT4'))return 'El sistema de archivos de destino no corresponde al instalador.';
 if((p.bios.mode==='UEFI')!==(p.vm.scheme==='GPT'))return 'El esquema del disco de destino debe coincidir con el modo de firmware.';
 if(p.bios.mode==='UEFI'&&!p.vm.parts.some(x=>x.role==='EFI'&&x.fs==='FAT32'))return 'Crea una partición EFI FAT32 para el arranque UEFI.';
 return '';
}
export function install(p,id,user){
 const error=targetCheck(p,id);if(error)return error;
 if(!user.trim())return 'Introduce un nombre de usuario.';
 const os=systems.find(x=>x.id===p.setup.id);
 p.vm.parts.find(x=>x.id===id).used=os.gb;
 p.vm.installed.push({system:os.id,partition:id,user});p.bios.boot='Disco';return '';
}
export function score(p){
 const minutes=Math.floor((Date.now()-p.started)/60000);
 const entries=[['Piezas instaladas',Math.min(20,Object.keys(p.hardware).length*2)],['Compatibilidad',Math.max(0,15-5*issues(p).filter(x=>x.level==='critical').length)*(p.hardware.cpu&&p.hardware.board?1:0)],['Cableado',Math.min(15,Object.keys(p.wires).length*2)],['POST',post(p).ok?15:0],['Firmware',p.activity.some(x=>x.text==='Firmware guardado')?10:0],['Instalación',p.vm.installed.length?15:0],['Diagnóstico',Math.min(5,p.diagnosed.length)],['Tiempo',Math.max(0,5-Math.floor(minutes/15))]];
 return {entries,minutes,total:Math.max(0,entries.reduce((s,x)=>s+x[1],0)-Math.min(20,p.errors*2))};
}