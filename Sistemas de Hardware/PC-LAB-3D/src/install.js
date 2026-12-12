import {systems} from './catalog.js';
import {bootCheck,machine,partition,targetCheck,install} from './engine.js';
const format=n=>n>=1000?n/1000+' TB':n<1?Math.round(n*1024)+' MB':n+' GB';
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const btn=(label,act,value='',cls='')=>'<button class="'+cls+'" data-act="'+act+'" data-value="'+esc(value)+'">'+label+'</button>';
export const options=(values,selected)=>values.map(x=>{const [value,label]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(value)+'" '+(String(value)===String(selected)?'selected':'')+'>'+esc(label)+'</option>'}).join('');
export const field=(label,name,values,value)=>'<label>'+label+'<select data-field="'+name+'">'+options(values,value)+'</select></label>';
export const input=(label,name,value,extra='')=>'<label>'+label+'<input data-field="'+name+'" value="'+esc(value)+'" '+extra+'></label>';
export const card=(title,content)=>'<section class="card"><h2>'+title+'</h2>'+content+'</section>';
const bootSources=[['preset','Estación preconfigurada'],['assembled','Equipo ensamblado'],['custom','Estación personalizada']];
const windows=['Arranque desde el USB','Idioma, región y teclado','Edición y clave de producto','Términos y tipo de instalación','Disco y particiones','Copia y características','Usuario y privacidad','Escritorio'];
const linux=['Arranque desde el USB','Sesión Live e idioma','Teclado y red','Tipo de instalación','Disco y particiones','Paquetes y GRUB','Usuario y zona horaria','Escritorio'];
export function diskPanel(p,ui,installer=false){
 const gb=machine(p).gb,free=gb-p.vm.parts.reduce((s,x)=>s+x.size,0),sel=p.vm.parts.find(x=>x.id===ui.partition);
 return '<div class="disk-meta"><strong>Disco virtual 0</strong><span>'+format(gb)+' · '+p.vm.scheme+'</span></div><div class="disk-map">'+p.vm.parts.map(x=>'<button title="'+x.role+'" class="'+(ui.partition===x.id?'selected':'')+'" style="flex-grow:'+x.size+'" data-act="partition-select" data-value="'+x.id+'">'+x.fs+' '+format(x.size)+'</button>').join('')+(free>0?'<button style="flex-grow:'+free+'" data-act="partition-select">Libre '+format(free)+'</button>':'')+'</div>'+field('Esquema del disco','vm.scheme',['GPT','MBR'],p.vm.scheme)+
 '<div class="form-grid">'+input('Tamaño en GB','partition.size',ui.diskDraft.size,'type="number" min="0.1" step="0.1"')+field('Sistema de archivos','partition.fs',['NTFS','FAT32','exFAT','EXT4','Swap'],ui.diskDraft.fs)+field('Uso','partition.role',['Sistema','EFI','Raíz','Home','Swap','Datos'],ui.diskDraft.role)+'</div><div class="actions">'+btn(sel?'Cambiar tamaño':'Crear partición','partition-save')+(sel?btn('Formatear','partition-format')+btn('Eliminar','partition-delete','','danger'):'')+(installer?btn('Particionado automático','partition-auto'):'')+'</div>';
}
export function installer(p,ui){
 const s=p.setup,o=s.options,os=systems.find(x=>x.id===s.id),win=os.family==='windows',steps=win?windows:linux,step=s.step;
 const f=(label,name,values,def)=>field(label,'setup.opt.'+name,values,o[name]??def);
 const t=(label,name,def='')=>input(label,'setup.opt.'+name,o[name]??def);
 const hw=machine(p);
 const panels=[
 ()=>field('Computadora virtual','vm.source',bootSources,p.vm.source)+(p.vm.source==='custom'?'<div class="form-grid">'+input('Memoria RAM (GB)','vm.ram',p.vm.ram,'type="number" min="1" max="256"')+input('Disco (GB)','vm.gb',p.vm.gb,'type="number" min="8" max="8192"')+'</div>':'')+
 '<p>'+hw.ram+' GB RAM · '+hw.gb+' GB de disco</p>'+field('Imagen ISO educativa','setup.id',systems.map(x=>[x.id,x.name]),s.id)+'<p>'+esc(os.note)+'</p>'+
 field('Memoria USB virtual','setup.opt.usb',['USB 16 GB','USB 32 GB','USB 64 GB'],o.usb||'USB 16 GB')+
 '<div class="form-grid">'+field('Esquema del USB','setup.scheme',['GPT','MBR'],s.scheme)+field('Firmware del USB','setup.usbMode',['UEFI','Legacy'],s.usbMode)+'</div>'+
 '<p>Medio virtual · '+(s.inserted?'insertado':s.media?'preparado':s.formatted?'formateado':'pendiente')+'</p><div class="actions">'+btn('Formatear USB','usb-format')+btn('Crear medio','usb-create')+btn('Insertar USB','usb-insert')+btn('Abrir BIOS','nav','bios')+'</div>',
 ()=>'<div class="form-grid">'+f('Idioma','language',['Español','Inglés'],'Español')+(win?f('Región','region',['Bolivia','España','México','Estados Unidos'],'Bolivia')+f('Teclado','keymap',['Latinoamericano','Español','US'],'Latinoamericano'):f('Inicio','live',['Probar en modo Live','Instalar'],'Probar en modo Live'))+'</div>'+(!win&&o.live!=='Instalar'?btn('Abrir sesión Live','live'):''),
 ()=>'<div class="form-grid">'+(win?f('Edición','edition',os.id==='server'?['Standard','Datacenter']:['Pro','Home','Education'],'Pro')+f('Activación','activation',['Omitir clave','Usar clave virtual'],'Omitir clave')+(o.activation==='Usar clave virtual'?t('Clave ficticia (XXXXX-XXXXX-XXXXX-XXXXX-XXXXX)','key'):''):f('Teclado','keymap',['Latinoamericano','Español','US'],'Latinoamericano')+f('Red','network',['Ethernet','Wi-Fi','Sin conexión'],'Ethernet'))+'</div>',
 ()=>win?f('Términos de la práctica','terms',[['','Seleccionar'],['yes','Acepto']],'')+f('Tipo de instalación','type',['Personalizada','Actualización simulada'],'Personalizada'):f('Paquetes','type',['Normal','Mínima'],'Normal')+f('Método de particionado','method',['Automático','Manual'],'Automático'),
 ()=>diskPanel(p,ui,true)+field('Partición de destino','setup.target',[['','Seleccionar'],...p.vm.parts.map(x=>[x.id,x.role+' · '+x.fs+' · '+format(x.size)])],s.target),
 ()=>'<progress max="100" value="'+(ui.progress||0)+'"></progress><p>'+(!ui.progress?'Listo para copiar':ui.progress<100?'Copiando sistema y configurando '+(win?'características':'GRUB')+'…':'Listo para reiniciar')+'</p>'+(!ui.progress?btn('Iniciar copia','copy','','primary'):''),
 ()=>'<div class="form-grid">'+t('Nombre de usuario','user')+t('Nombre del equipo','hostname','PC-LAB')+(win?f('Diagnóstico','privacy',['Solo obligatorio','Opcional'],'Solo obligatorio'):f('Zona horaria','timezone',['America/La_Paz','Europe/Madrid','UTC'],'America/La_Paz'))+'</div>',
 ()=>'<p>Configuración guardada en el disco virtual.</p>'+btn('Abrir escritorio','nav','desktop','','')+btn('Nueva instalación','setup-reset')
 ];
 return '<div class="workspace"><section class="card installer"><div class="section-label">'+esc(os.name)+' · INSTALADOR EDUCATIVO</div><h2>'+steps[step]+'</h2>'+panels[step]()+ (step<7?'<div class="wizard-nav">'+(step>0&&step<5?btn('Anterior','setup-back'):'<span></span>')+btn(step===0?'Reiniciar desde USB':step===5?'Reiniciar':'Continuar','setup-next','','primary')+'</div>':'')+'</section><aside class="card"><h2>Proceso de instalación</h2><ol class="wizard">'+steps.map((x,i)=>'<li class="'+(i===step?'current':i<step?'done':'')+'">'+esc(x)+'</li>').join('')+'</ol></aside></div>';
}
export function nextStep(p,ui){
 const s=p.setup,o=s.options;
 const os=systems.find(x=>x.id===s.id);
 const errors={0:()=>bootCheck(p),2:()=>o.activation==='Usar clave virtual'&&!/^[A-Z0-9]{5}(?:-[A-Z0-9]{5}){4}$/i.test(o.key||'')?'Escribe una clave con formato válido.':'',3:()=>os.family==='windows'&&o.terms!=='yes'?'Acepta los términos para avanzar.':o.type==='Actualización simulada'&&!p.vm.installed.some(x=>systems.find(y=>y.id===x.system)?.family==='windows')?'Para practicar una actualización, instala primero una edición de Windows.':'',4:()=>targetCheck(p,s.target),5:()=>ui.progress!==100?'Completa la copia antes de reiniciar.':'',6:()=>install(p,s.target,o.user||'')};
 const error=errors[s.step]?.();if(error)return error;
 s.step=Math.min(7,s.step+1);return '';
}
export function autoPartition(p,ui){
 const os=systems.find(x=>x.id===p.setup.id),free=machine(p).gb-p.vm.parts.reduce((s,x)=>s+x.size,0);
 const needs=p.bios.mode==='UEFI'&&!p.vm.parts.some(x=>x.role==='EFI');
 if(free<os.gb+(needs?.3:0))return 'No hay espacio suficiente para el particionado automático.';
 const before=structuredClone(p.vm.parts);
 if(needs){const error=partition(p,{size:.3,fs:'FAT32',role:'EFI'});if(error)return error;}
 const error=partition(p,{size:Math.floor((free-(needs?.3:0))*10)/10,fs:os.family==='windows'?'NTFS':'EXT4',role:os.family==='windows'?'Sistema':'Raíz'});
 if(error){p.vm.parts=before;return error;}
 p.setup.target=p.vm.parts.at(-1).id;ui.partition=p.setup.target;return '';
}
export function command(p,line){
 const [cmd,...args]=line.trim().split(/\s+/),arg=args.join(' '),vm=p.vm,dir=vm.cwd;
 const path=arg.startsWith('/')?arg:dir.replace(/\/$/,'')+'/'+arg;
 switch(cmd.toLowerCase()){
 case 'help':return 'ipconfig · ping · dir · cd · systeminfo · diskpart · ls · pwd · mkdir · uname · sudo apt update · df -h · free -m';
 case 'pwd':return dir;
 case 'ls':case 'dir':return vm.fs[dir].join('  ')||'(directorio vacío)';
 case 'cd':{const dest=arg==='..'?dir.slice(0,dir.lastIndexOf('/'))||'/':path;if(!Object.hasOwn(vm.fs,dest))return 'Ruta no encontrada.';vm.cwd=dest;return dest;}
 case 'mkdir':if(!/^[\p{L}\d _.-]+$/u.test(arg)||['.','..','__proto__','constructor'].includes(arg))return 'Nombre de carpeta inválido.';if(Object.hasOwn(vm.fs,path))return 'La carpeta ya existe.';vm.fs[path]=[];vm.fs[dir].push(arg);return 'Carpeta creada.';
 case 'ping':return arg?'Respuesta simulada de '+arg+' · tiempo=2 ms':'Uso: ping destino';
 case 'ipconfig':return 'Ethernet virtual · IPv4 192.0.2.10 · máscara 255.255.255.0';
 case 'systeminfo':case 'uname':return 'PC LAB virtual · x64 · '+machine(p).ram+' GB RAM';
 case 'free':return 'RAM total: '+machine(p).ram*1024+' MB';
 case 'df':case 'diskpart':return vm.parts.map(x=>x.role+' '+format(x.size)+' '+x.fs+' · '+format(x.used)+' ocupados').join('\n')||'Disco sin particiones.';
 case 'sudo':return arg==='apt update'?'Índice virtual de paquetes actualizado.':'Comando educativo disponible: sudo apt update';
 default:return 'Comando no disponible. Escribe help.';
 }
}
export function desktop(p,ui){
 const entry=p.vm.installed[ui.osIndex]||p.vm.installed[0],os=systems.find(x=>x.id===entry?.system),win=os?.family==='windows';
 if(!os&&!ui.live)return card('Escritorio virtual','<p>Instala un sistema operativo para iniciar el escritorio.</p>'+btn('Abrir instalador','nav','os','primary'));
 const apps=win?['Explorador','Administrador de tareas','Dispositivos','Administración de discos','Configuración','CMD','PowerShell']:['Archivos','Monitor del sistema','Configuración','Paquetes','Administración de discos','Terminal'];
 const active=ui.desktopApp,terminal=['Terminal','CMD','PowerShell'].includes(active);
 let content='';
 if(terminal)content='<pre>'+esc(ui.terminal.join('\n'))+'</pre><form id="console"><label>Comando educativo<input name="command" autocomplete="off" placeholder="help" required></label><button>Ejecutar</button></form>';
 else if(active==='Administración de discos')content=diskPanel(p,ui);
 else if(['Archivos','Explorador'].includes(active))content='<p>'+esc(p.vm.cwd)+'</p>'+btn('Carpeta superior','desktop-cd','..')+'<ul>'+p.vm.fs[p.vm.cwd].map(x=>'<li>'+btn(esc(x),'desktop-cd',x)+'</li>').join('')+'</ul><form id="new-folder"><label>Nueva carpeta<input name="folder" required></label><button>Crear</button></form>';
 else if(active==='Paquetes')content=btn('Actualizar índice de paquetes','pkg')+'<p>'+esc(ui.packageStatus||'Repositorio virtual')+'</p>';
 else if(active==='Dispositivos')content='<ul><li>Controlador gráfico virtual</li><li>Interfaz Ethernet virtual</li><li>Controlador '+esc(p.bios.sata)+'</li></ul>';
 else if(active)content='<p>Estación x64 · '+machine(p).ram+' GB RAM · '+machine(p).gb+' GB de disco · '+esc(entry?.user||'Invitado')+'</p><p>Firmware '+p.bios.mode+' · TPM '+(p.bios.tpm?'activo':'inactivo')+'</p>';
 return '<section class="desktop '+(win?'win':'linux')+'"><div class="desktop-top"><strong>'+esc(ui.live?'Sesión Live de Linux':os.name)+'</strong><span>Entorno educativo</span></div>'+
 (ui.off?'<div class="desktop-window"><h2>Estación apagada</h2>'+btn('Encender','desktop-power')+'</div>':active?'<div class="desktop-window"><div class="split"><h2>'+esc(active)+'</h2>'+btn('Cerrar','desktop-app')+'</div>'+content+'</div>':'')+
 (!ui.off?'<div class="taskbar">'+btn(win?'Inicio':'Aplicaciones','desktop-menu','','primary')+(p.vm.installed.length>1?field('Arranque dual','ui.osIndex',p.vm.installed.map((x,i)=>[i,systems.find(s=>s.id===x.system).name]),ui.osIndex):'')+btn('Reiniciar','desktop-reboot')+btn('Apagar','desktop-power')+'</div>':'')+
 (!ui.off&&ui.menu?'<div class="start-menu">'+apps.map(x=>btn(x,'desktop-app',x)).join('')+'</div>':'')+'</section>';
}