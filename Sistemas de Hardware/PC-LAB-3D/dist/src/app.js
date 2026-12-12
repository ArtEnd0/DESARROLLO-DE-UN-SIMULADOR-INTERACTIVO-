import {catalog,parts,kinds,cables} from './catalog.js';
import {slots,kindOf,fresh,defaults,components,mount,remove,connect,issues,watts,recommended,post,machine,partition,score} from './engine.js';
import {drawScene} from './scene.js';
import {esc,btn,card,field,input,installer,nextStep,autoPartition,desktop,command} from './install.js';
const app=document.querySelector('#app');
const modules={home:['Resumen','Vista general'],assembly:['Ensamblaje 3D','Mesa de trabajo'],os:['Instalación de SO','Instalador virtual'],bios:['BIOS / UEFI','Firmware'],diagnosis:['Diagnóstico','Prácticas de reparación'],catalog:['Componentes','Catálogo de hardware'],projects:['Mis proyectos','Archivo de proyectos'],evaluation:['Evaluaciones','Informe de desempeño'],desktop:['Escritorio virtual','Estación instalada'],settings:['Configuración','Preferencias']};
const icons=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','m12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10','M3 4h18v13H3z M8 21h8 M12 17v4','M6 6h12v12H6z M9 9h6v6H9z M2 9h4 M2 15h4 M18 9h4 M18 15h4 M9 2v4 M15 2v4 M9 18v4 M15 18v4','M2 12h5l3-7 4 14 3-7h5','M4 6h16v14H4z M3 3h18v3H3z M9 11h6','M3 7h7l2 2h9v11H3z','M5 3h14v18H5z M8 9l2 2 4-4 M8 16h8','M3 4h18v15H3z M7 9l3 3-3 3 M13 15h4','M4 6h16 M4 12h16 M4 18h16 M8 3v6 M16 9v6 M10 15v6'];
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="'+icons[Object.keys(modules).indexOf(n)]+'"/></svg>';
const cases=[
['Sin alimentación','Los ventiladores no responden al pulsar el botón.','Conectar POWER SW'],
['Sin imagen','El monitor está conectado a la placa y la CPU carece de vídeo integrado.','Conectar el monitor a la GPU'],
['RAM mal instalada','El indicador DRAM queda encendido tras añadir un DIMM.','Reinsertar la RAM en DIMM A2'],
['CPU incompatible','La CPU usa AM5 y la placa LGA1700.','Igualar los sockets de CPU y placa'],
['Fuente insuficiente','La estación se apaga con una carga de 510 W y una fuente de 450 W.','Instalar una fuente de mayor potencia'],
['Sobrecalentamiento','La temperatura sube rápidamente y CPU FAN marca 0 RPM.','Conectar CPU FAN y revisar el disipador'],
['Disco ausente','Una unidad SATA está alimentada, pero el firmware no la detecta.','Conectar el cable de datos SATA'],
['Error de arranque','El disco GPT se intenta iniciar en Legacy.','Cambiar el firmware a UEFI'],
['SO no encontrado','El disco aparece sin sistema instalado.','Arrancar desde el medio de instalación'],
['Prioridad incorrecta','El firmware vuelve al instalador en cada reinicio.','Poner el disco primero en el orden de arranque'],
['Controlador faltante','El escritorio marca el adaptador de red sin controlador.','Instalar el controlador virtual del adaptador'],
['Particionado','El disco GPT carece de partición EFI.','Crear una partición EFI FAT32'],
['Configuración de BIOS','Windows 11 informa que TPM está desactivado.','Activar TPM en el firmware']
];
const initialView=()=>({yaw:-.49,pitch:.27,zoom:1,panX:0,panY:0});
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}}
const db=read('pc-lab-projects',{projects:[fresh()]});
let p=db.projects.find(x=>x.id===db.active)||db.projects[0],biosDraft={...p.bios};
const prefs={theme:'dark',quality:'Media',shadows:true,fps:false,...read('pc-lab-preferences',{})};
const ui={route:'assembly',slot:'board',selected:catalog.find(x=>x.kind==='board').id,search:'',category:'',tab:'parts',view:initialView(),wire:'atx',port:'',notice:'',partition:'',diskDraft:{size:64,fs:'NTFS',role:'Sistema'},caseIndex:0,solution:'',progress:0,terminal:[],osIndex:0,rotate:0,...prefs};
let cleanup,copyTimer,noticeTimer,thumbObserver;
function persist(){try{db.active=p.id;localStorage.setItem('pc-lab-projects',JSON.stringify(db));localStorage.setItem('pc-lab-preferences',JSON.stringify(prefs));}catch{ui.notice='El navegador no pudo guardar el progreso.'}}
function log(text){p.activity.unshift({text,date:new Date().toISOString()});p.activity=p.activity.slice(0,80);persist()}
function flash(text,error=false){ui.notice=text;ui.error=error;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{ui.notice='';document.querySelector('.toast')?.remove()},4500)}
function done(error,success){if(error){p.errors++;flash(error,true);persist()}else{log(success);flash(success)}}
function go(route){if(!modules[route])return;if(route==='bios'&&ui.route!=='bios')biosDraft={...p.bios};ui.route=route;ui.menu=false;history.replaceState(null,'','#'+route)}
function pick(slot){ui.slot=slot;ui.selected=p.hardware[slot]||catalog.find(x=>x.kind===kindOf(slot))?.id||'';ui.rotate=0}
function fit(id,slot){const error=mount(p,slot,id);done(error,'Instalado · '+(parts[id]?.model||'pieza'));if(!error){pick(slot);ui.snap={slot,time:performance.now()};ui.isolate=false;}}
function boot(){
 p.post=post(p);done(p.post.ok?'':p.post.reason,p.post.stage);
 if(p.post.beeps)try{const a=new AudioContext();for(let i=0;i<p.post.beeps;i++){const n=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.19;n.frequency.value=p.post.ok?800:430;g.gain.value=.055;n.connect(g).connect(a.destination);n.start(t);n.stop(t+.1)}setTimeout(()=>a.close(),800)}catch{}
}
const title=(name,description,extra='')=>'<div class="heading"><div><h1>'+name+'</h1><p>'+description+'</p></div>'+extra+'</div>';
const statuses=()=>issues(p).length?'<ul class="issues">'+issues(p).map(x=>'<li class="'+x.level+'"><b>'+({critical:'Error',warning:'Advertencia',recommendation:'Recomendación'}[x.level])+'</b> '+esc(x.detail)+'<small>'+esc(x.fix)+'</small></li>').join('')+'</ul>':'<p>Sin conflictos detectados entre las piezas instaladas.</p>';
const price=x=>p.prices[p.currency]?.[x.id]??(x.price*(p.currency==='Bs'?6.96:1));
const money=n=>new Intl.NumberFormat('es-BO',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)+' '+p.currency;
const groups=()=>Object.values(Object.groupBy(components(p),x=>x.id));
const total=()=>components(p).reduce((s,x)=>s+price(x),0);
function quote(){
 return '<div class="split"><strong>'+components(p).length+' piezas instaladas</strong>'+field('Moneda','currency',['USD','Bs'],p.currency)+'</div><div class="table-wrap"><table><thead><tr><th>Componente y modelo</th><th>Cant.</th><th>Precio unitario</th><th>Subtotal</th></tr></thead><tbody>'+groups().map(group=>{const x=group[0];return '<tr><td>'+esc(kinds[x.kind]+' · '+x.maker+' '+x.model)+'</td><td>'+group.length+'</td><td><input aria-label="Precio de '+esc(x.model)+'" data-field="price.'+x.id+'" type="number" min="0" step="0.01" value="'+price(x).toFixed(2)+'"></td><td>'+money(group.length*price(x))+'</td></tr>'}).join('')+'</tbody></table></div><div class="split"><strong>'+money(total())+'</strong><span>'+watts(p)+' W estimados · fuente sugerida '+recommended(p)+' W</span></div><div class="actions">'+btn('Exportar CSV','csv')+btn('Imprimir / guardar PDF','print','budget')+'</div>';
}
const searchMatch=x=>(x.maker+' '+x.model).toLowerCase().includes(ui.search.toLowerCase());
function assembly(){
 const selected=parts[ui.selected],installed=parts[p.hardware[ui.slot]];
 const list=catalog.filter(x=>x.kind===kindOf(ui.slot)&&searchMatch(x));
 const steps={case:'Retira la tapa lateral.',board:'Alinea la placa con los separadores.',cpu:'Alinea la marca de orientación de CPU y socket.',paste:'Aplica pasta térmica en la CPU.',cooler:'Monta el disipador y conéctalo a CPU FAN.',ram1:'Inserta un módulo en DIMM A2. Utiliza B2 para doble canal.',psu:'Instala la fuente en su bahía.',disk1:'Instala el almacenamiento y conecta ambos cables si es SATA.',monitor:'Conecta un monitor a la salida activa.'};
 const step=Object.keys(steps).find(x=>!p.hardware[x]);
 return title('Taller de ensamblaje','Instala componentes, conecta el cableado y ejecuta la verificación POST.',btn('Encender equipo','power','','primary'))+
 '<div class="metrics"><div><span>COMPONENTES</span><strong>'+components(p).length+'</strong></div><div><span>CONEXIONES</span><strong>'+Object.keys(p.wires).length+' <small>/ '+cables.length+'</small></strong></div><div><span>CONSUMO</span><strong>'+watts(p)+' <small>W</small></strong></div><div><span>ESTADO DEL EQUIPO</span><strong class="status">'+(p.post?.ok?'POST aprobado':p.post?'POST detenido':'En preparación')+'</strong></div></div>'+
 '<div class="lab-grid"><section class="viewer"><div class="viewer-head"><div><i></i><b>Estación 3D</b></div>'+btn(p.open?'Cerrar tapa':'Retirar tapa','lid')+'</div><canvas id="scene" aria-label="Vista tridimensional del equipo"></canvas><div class="viewer-controls">'+btn('−','camera','out')+btn('+','camera','in')+btn('Desplazar','camera','pan',ui.pan?'selected':'')+btn('Centrar','camera','reset')+btn('Explosionada','toggle','explode',ui.explode?'selected':'')+btn('Transparencia','toggle','glass',ui.glass?'selected':'')+btn('Aislar','toggle','isolate',ui.isolate?'selected':'')+'</div><div class="viewer-foot"><span>Arrastra para girar · rueda para zoom</span><span>MODELO PROCEDURAL</span></div></section>'+
 '<aside class="card side-panel"><div class="tabs">'+btn('Piezas','tab','parts',ui.tab==='parts'?'selected':'')+btn('Cableado','tab','wires',ui.tab==='wires'?'selected':'')+'</div>'+
 (ui.tab==='parts'?'<h2>Instalar componente</h2>'+field('Anclaje','slot',Object.entries(slots),ui.slot)+input('Buscar en la categoría','search',ui.search,'placeholder="Marca o modelo"')+field('Pieza','selected',list.map(x=>[x.id,x.maker+' '+x.model]),selected?.id)+'<div class="part-tile" '+(selected?'draggable="true" data-part="'+selected.id+'"':'')+'>'+icon('bios')+'<div><strong>'+esc(selected?.model||'Sin coincidencias')+'</strong><small>'+esc(selected?selected.maker+' · '+selected.watts+' W':'')+'</small></div></div><div class="actions">'+btn('Instalar','mount','','primary')+btn('Girar pieza','rotate')+(installed?btn('Retirar','remove','','danger'):'')+'</div><small>'+esc(installed?'Instalado · '+installed.model:'Anclaje libre')+'</small>':
 '<h2>Conectar cable</h2>'+field('Primer extremo','wire',cables.map(x=>[x[0],x[1]+' · '+x[2]]),ui.wire)+field('Puerto de destino','port',[['','Seleccionar puerto'],...cables.map(x=>x[3])],ui.port)+'<div class="actions">'+btn('Conectar','connect','','primary')+btn('Desconectar','disconnect')+'</div><p>'+cables.filter(x=>p.wires[x[0]]).map(x=>x[1]).join(' · ')+'</p>')+
 '<hr>'+field('Modo de aprendizaje','mode',[['guided','Guiado'],['free','Libre'],['exam','Evaluación']],p.mode)+'</aside></div>'+
 (p.mode==='guided'?card('Siguiente paso','<p>'+esc(step?steps[step]:'Revisa las conexiones y ejecuta el POST.')+'</p>'+(step?btn('Seleccionar anclaje','guide',step):btn('Abrir cableado','tab','wires'))):'')+
 (p.post?card(p.post.stage,'<p>'+esc(p.post.reason)+' · '+p.post.beeps+' señales sonoras.</p>'+(p.post.ok?btn('Abrir BIOS','nav','bios','primary'):'')):'')+
 '<div class="workspace">'+card('Presupuesto',quote())+card('Compatibilidad',p.mode==='exam'?'<p>Consulta el informe de evaluación.</p>':statuses())+'</div>';
}

const draftSpeed=(board,draft)=>!board?Infinity:draft.profile?board.spec.mhz:({3:1333,4:2666,5:4800}[board.spec.ddr]);
function firmware(){
 const hw=machine(p),ram=components(p).filter(part=>part.kind==='ram'),board=parts[p.hardware.board],mhz=ram.length?Math.min(...ram.map(part=>part.spec.mhz),draftSpeed(board,biosDraft)):3200;
 const channel=ram.length===0?(p.vm.source==='assembled'?'Sin memoria':'Doble canal virtual'):p.hardware.ram1&&p.hardware.ram2||p.hardware.ram3&&p.hardware.ram4?'Doble canal':'Canal simple';
 const x=(label,key,list)=>field(label,'bios.'+key,list,biosDraft[key]),toggle=(label,key)=>x(label,key,[[true,'Activado'],[false,'Desactivado']]);
 return title('BIOS / UEFI','Ajusta el firmware virtual y guarda los cambios.')+'<div class="workspace">'+card('Configuración del firmware','<div class="form-grid">'+x('Primera prioridad / Boot Menu','boot',['USB','Disco','Red'])+x('Modo de arranque','mode',['UEFI','Legacy'])+toggle('Secure Boot','secure')+toggle('TPM 2.0','tpm')+x('Controladora SATA','sata',['AHCI','IDE','RAID'])+toggle('Intel VT-x / AMD-V','virtual')+toggle('Perfil XMP / EXPO','profile')+x('Revisión de BIOS','revision',[1,2,3,4])+'</div><div class="actions">'+btn('Guardar y reiniciar','bios-save','','primary')+btn('Restaurar predeterminados','bios-reset')+'</div>')+
 card('Información del sistema','<dl><dt>Procesador</dt><dd>'+esc(parts[p.hardware.cpu]?.model||'CPU virtual x64')+'</dd><dt>Memoria</dt><dd>'+hw.ram+' GB · '+mhz+' MHz · '+channel+'</dd><dt>Almacenamiento</dt><dd>'+hw.gb+' GB</dd><dt>Temperatura simulada</dt><dd>'+(issues(p).some(x=>x.id==='thermal')?78:p.post?.ok?46:37)+' °C</dd><dt>Modo de arranque</dt><dd>'+esc(p.bios.mode)+'</dd></dl>')+'</div>';
}
const specNames={formats:'Formatos',gpu:'Longitud máx. GPU (mm)',height:'Altura (mm)',socket:'Socket',chip:'Chipset',format:'Formato',ddr:'Generación DDR',cap:'Capacidad máxima (GB)',mhz:'Frecuencia (MHz)',slots:'Ranuras',sata:'Puertos SATA',m2:'Protocolos M.2',pcie:'Ranuras PCIe',bios:'Revisión de BIOS',video:'Vídeo integrado',gb:'Capacidad (GB)',vram:'Memoria gráfica (GB)',pins:'Conectores PCIe',capacity:'Potencia (W)',rating:'Certificación',modular:'Modular',bus:'Interfaz',protocol:'Protocolo',sockets:'Sockets',tdp:'Capacidad térmica (W)',length:'Longitud (mm)'};
function library(){
 const list=catalog.filter(x=>(!ui.category||x.kind===ui.category)&&searchMatch(x));
 return title('Catálogo de componentes','Consulta especificaciones y selecciona piezas para el taller.')+
 '<div class="card catalog-filters">'+input('Buscar componente','search',ui.search,'placeholder="Marca o modelo"')+field('Categoría','category',[['','Todas'],...Object.entries(kinds)],ui.category)+'</div><div class="catalog-grid">'+list.map(x=>'<section class="card product"><div class="product-art"><canvas data-thumb="'+x.kind+'" aria-label="Ilustración procedural de '+kinds[x.kind]+'"></canvas></div><div class="section-label">'+esc(kinds[x.kind]+' · '+x.maker)+'</div><h2>'+esc(x.model)+'</h2><p>'+x.watts+' W · '+money(price(x))+'</p><details><summary>Especificaciones</summary><dl>'+Object.entries(x.spec).map(([k,v])=>'<dt>'+esc(specNames[k]||k)+'</dt><dd>'+esc(typeof v==='boolean'?(v?'Sí':'No'):v)+'</dd>').join('')+'</dl></details>'+btn('Llevar a la mesa','choose',x.id)+'</section>').join('')+'</div>'+(list.length?'':'<p>Sin coincidencias.</p>');
}
function diagnostic(){
 const [name,symptom,solution]=cases[ui.caseIndex];
 const answers=[solution,...[1,4,7].map(i=>cases[(ui.caseIndex+i)%cases.length][2])].sort();
 return title('Diagnóstico y mantenimiento','Selecciona y aplica una corrección para cada escenario virtual.')+'<div class="workspace">'+card(name,'<p>'+esc(symptom)+'</p>'+(ui.hint&&p.mode!=='exam'?'<p>Revisa el subsistema señalado por el síntoma antes de cambiar otros componentes.</p>':'')+field('Acción correctiva','solution',[['','Seleccionar'],...answers],ui.solution)+'<div class="actions">'+btn('Aplicar corrección','repair','','primary')+(p.mode==='exam'?'':btn('Mostrar pista','toggle','hint'))+'</div>')+card('Escenarios',field('Práctica','caseIndex',cases.map((c,i)=>[i,c[0]]),ui.caseIndex)+'<p>'+p.diagnosed.length+' de '+cases.length+' resueltos</p>')+'</div>';
}
function projects(){
 return title('Mis proyectos','Continúa una práctica o exporta su configuración.',btn('Nuevo proyecto','new','','primary'))+
 '<div class="workspace">'+card('Proyectos guardados',db.projects.map(x=>'<div class="project-row"><div><strong>'+esc(x.name)+'</strong><small>'+Object.keys(x.hardware).length+' piezas · '+x.vm.installed.length+' sistemas'+(x.id===p.id?' · activo':'')+'</small></div><div class="actions">'+btn('Abrir','project-open',x.id)+btn('Duplicar','project-copy',x.id)+btn('Eliminar','project-delete',x.id,'danger')+'</div></div>').join('')+'<div class="actions">'+btn('Importar JSON','import')+btn('Exportar JSON','export')+'</div><input id="project-file" type="file" accept=".json,application/json" hidden>')+
 card('Proyecto activo',input('Nombre','project.name',p.name)+'<div class="actions">'+btn('Reiniciar práctica','project-reset','','danger')+btn('Informe técnico','print','report')+btn('Exportar especificaciones','specs')+'</div>')+'</div>'+
 card('Historial de actividades',p.activity.length?'<ul class="history">'+p.activity.map(x=>'<li><span>'+esc(x.text)+'</span><time>'+esc(new Date(x.date).toLocaleString('es-BO'))+'</time></li>').join('')+'</ul>':'<p>Aún no hay actividades.</p>');
}
function evaluation(){
 const result=score(p);
 return title('Evaluaciones prácticas','Revisa el resultado de la práctica activa.',btn('Exportar informe','print','report','primary'))+'<div class="workspace">'+card('Calificación','<div class="score">'+result.total+' <span>/ 100</span></div><p>'+p.errors+' errores · '+result.minutes+' minutos</p>'+btn('Activar modo evaluación','exam'))+card('Desglose','<dl>'+result.entries.map(([x,v])=>'<dt>'+x+'</dt><dd>'+v+' puntos</dd>').join('')+'</dl>')+'</div>';
}
function settings(){
 return title('Configuración','Personaliza la interfaz y el rendimiento de la estación.')+card('Preferencias','<div class="form-grid">'+field('Tema','pref.theme',[['dark','Oscuro'],['light','Claro']],ui.theme)+field('Calidad gráfica','pref.quality',['Baja','Media','Alta','Ultra'],ui.quality)+field('Sombras','pref.shadows',[[true,'Sí'],[false,'No']],ui.shadows)+field('Indicador FPS','pref.fps',[[true,'Sí'],[false,'No']],ui.fps)+'</div><div class="actions">'+btn('Alternar pantalla completa','fullscreen')+'</div>');
}
function home(){
 return title('Resumen del laboratorio','Continúa tu práctica o abre un módulo independiente.')+
 '<div class="catalog-grid">'+Object.entries(modules).filter(([key])=>key!=='home').map(([key,[name,detail]])=>'<section class="card module">'+icon(key)+'<h2>'+name+'</h2><p>'+detail+'</p>'+btn('Abrir módulo','nav',key)+'</section>').join('')+'</div>';
}
const pages={home,assembly,os:()=>title('Instalación de sistemas operativos','Prepara un USB virtual, particiona el disco y realiza la instalación.')+installer(p,ui),bios:firmware,diagnosis:diagnostic,catalog:library,projects,evaluation,desktop:()=>title('Escritorio virtual','Practica con aplicaciones y comandos educativos.')+desktop(p,ui),settings};
function render(){
 cleanup?.();thumbObserver?.disconnect();document.documentElement.dataset.theme=ui.theme;
 const scroll=document.querySelector('main')?.scrollTop||0;
 app.innerHTML='<div class="shell"><aside class="sidebar"><div class="brand"><div class="brand-icon">'+icon('bios')+'</div><div>PC LAB <em>3D</em><small>LABORATORIO VIRTUAL</small></div></div><div class="nav-label">ESPACIO DE TRABAJO</div><nav>'+Object.entries(modules).map(([id,[name]])=>'<button aria-label="'+name+'" class="'+(ui.route===id?'active':'')+'" data-act="nav" data-value="'+id+'">'+icon(id)+'<span>'+name+'</span></button>').join('')+'</nav><div class="side-footer"><i></i> Simulación educativa</div></aside><div class="surface"><header><span>Laboratorio <b> / </b> '+modules[ui.route][1]+'</span><div class="header-tools"><span class="project-status"><i></i>'+esc(p.name)+'</span>'+btn('Pantalla completa','fullscreen')+'</div></header><main>'+pages[ui.route]()+'</main></div></div>'+
 (ui.notice?'<div class="toast '+(ui.error?'error':'')+'" role="status">'+esc(ui.notice)+'</div>':'');
 document.querySelector('main').scrollTop=scroll;
 if(ui.route==='catalog'&&typeof IntersectionObserver!=='undefined'){
 thumbObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const thumb=entry.target,kind=thumb.dataset.thumb,slot=Object.keys(slots).find(key=>kindOf(key)===kind);drawScene(thumb,p,{thumbnail:true,isolate:true,slot,rotate:kind==='ram'?Math.PI/3:0,view:{...initialView(),zoom:kind==='case'?1.05:kind==='board'?1.15:kind==='ram'?3:2.4},quality:'Baja'},()=>{},()=>{},()=>{});thumbObserver.unobserve(thumb)}});
 app.querySelectorAll('[data-thumb]').forEach(thumb=>thumbObserver.observe(thumb));
 }
 const canvas=document.querySelector('#scene');if(canvas)cleanup=drawScene(canvas,p,ui,slot=>{pick(slot);render()},(id,slot)=>{fit(id,slot);render()},()=>{boot();render()});
}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function printReport(kind){
 const w=window.open('','_blank');if(!w){flash('El navegador bloqueó la ventana de impresión.',true);return;}
 const result=score(p);
 const report=kind==='budget'?quote():quote()+statuses()+'<h2>Evaluación · '+result.total+' / 100</h2><dl>'+result.entries.map(([x,v])=>'<dt>'+x+'</dt><dd>'+v+'</dd>').join('')+'</dl><p>Firmware '+esc(p.bios.mode)+' · '+p.vm.installed.length+' sistemas instalados</p>';
 const wrapper=document.createElement('div');wrapper.innerHTML=report;wrapper.querySelectorAll('button,select').forEach(el=>el.remove());wrapper.querySelectorAll('input').forEach(el=>el.replaceWith(document.createTextNode(el.value)));
 w.document.write('<!doctype html><html lang="es"><meta charset="utf-8"><title>PC LAB 3D</title><style>body{font:16px system-ui;margin:40px}td,th{padding:8px;border-bottom:1px solid #aaa}table{width:100%;border-collapse:collapse}small{display:block}</style><h1>PC LAB 3D · '+esc(p.name)+'</h1>'+wrapper.innerHTML+'</html>');w.document.close();w.print();
}
function activate(project){clearInterval(copyTimer);p=project;ui.progress=p.setup.copied?100:0;ui.partition='';ui.desktopApp='';ui.terminal=[];ui.osIndex=0;ui.live=false;ui.off=false;biosDraft={...p.bios};persist()}
function resetSetup(){
 clearInterval(copyTimer);p.setup={...fresh().setup,id:p.setup.id,scheme:p.bios.mode==='UEFI'?'GPT':'MBR',usbMode:p.bios.mode};p.bios.boot='USB';ui.progress=0;ui.live=false;
}

function apply(act,v){
 switch(act){
 case 'nav':go(v);break;
 case 'fullscreen':Promise.resolve(document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.()).catch(()=>{flash('Pantalla completa no disponible.',true);render()});break;
 case 'tab':ui.tab=v;break;
 case 'toggle':ui[v]=!ui[v];break;
 case 'lid':p.open=!p.open;log(p.open?'Tapa retirada':'Gabinete cerrado');break;
 case 'guide':pick(v);ui.tab='parts';break;
 case 'choose':pick(Object.keys(slots).find(s=>kindOf(s)===parts[v].kind&&!p.hardware[s])||Object.keys(slots).find(s=>kindOf(s)===parts[v].kind));ui.selected=v;ui.search='';ui.tab='parts';ui.isolate=true;go('assembly');break;
 case 'camera':if(v==='reset')ui.view=initialView();else if(v==='pan')ui.pan=!ui.pan;else ui.view.zoom=Math.max(.5,Math.min(2.7,ui.view.zoom*(v==='in'?1.16:.86)));break;
 case 'rotate':ui.rotate+=Math.PI/4;ui.isolate=true;break;
 case 'mount':fit(ui.selected,ui.slot);break;
 case 'remove':done(remove(p,ui.slot),'Pieza retirada');break;
 case 'connect':done(connect(p,ui.wire,ui.port),'Cable conectado');break;
 case 'disconnect':delete p.wires[ui.wire];p.post=null;log('Cable desconectado');break;
 case 'power':boot();break;
 case 'bios-reset':biosDraft=defaults();break;
 case 'bios-save':p.bios={...biosDraft};p.post=null;done('','Firmware guardado');break;
 case 'usb-format':p.setup.formatted=true;p.setup.media=false;p.setup.inserted=false;log('USB virtual formateado');break;
 case 'usb-create':if(!p.setup.formatted)done('Formatea el USB virtual primero.','');else{p.setup.media=true;log('Medio de arranque creado')}break;
 case 'usb-insert':if(!p.setup.media)done('Crea el medio de arranque primero.','');else{p.setup.inserted=true;log('USB virtual insertado')}break;
 case 'setup-next':{const error=nextStep(p,ui);done(error,p.setup.step===7?'Sistema instalado':'Avance en el instalador');if(!error&&p.setup.step===7){ui.live=false;ui.off=false;ui.osIndex=p.vm.installed.length-1;}break;}
 case 'setup-back':p.setup.step--;break;
 case 'setup-reset':resetSetup();log('Nueva instalación preparada');break;
 case 'live':ui.live=true;ui.off=false;go('desktop');break;
 case 'copy':ui.progress=1;clearInterval(copyTimer);copyTimer=setInterval(()=>{ui.progress=Math.min(100,ui.progress+11);if(ui.progress===100){clearInterval(copyTimer);p.setup.copied=true;persist()}if(ui.route==='os')render()},230);break;
 case 'partition-select':{ui.partition=v;const x=p.vm.parts.find(y=>y.id===v);if(x)ui.diskDraft={size:x.size,fs:x.fs,role:x.role};break;}
 case 'partition-save':case 'partition-format':done(partition(p,{...ui.diskDraft,id:ui.partition,format:act==='partition-format'}),act==='partition-format'?'Partición formateada':'Particionado guardado');break;
 case 'partition-delete':if(confirm('¿Eliminar esta partición virtual y su contenido?')){p.vm.parts=p.vm.parts.filter(x=>x.id!==ui.partition);p.vm.installed=p.vm.installed.filter(x=>x.partition!==ui.partition);ui.partition='';log('Partición eliminada')}break;
 case 'partition-auto':done(autoPartition(p,ui),'Particionado automático aplicado');break;
 case 'desktop-menu':ui.menu=!ui.menu;break;
 case 'desktop-app':ui.desktopApp=v;ui.menu=false;break;
 case 'desktop-power':ui.off=!ui.off;ui.menu=false;break;
 case 'desktop-reboot':
 ui.desktopApp='';ui.menu=false;ui.off=false;ui.live=false;
 if(p.bios.boot==='USB'&&p.setup.inserted&&p.setup.step<7){go('os');flash('Arranque desde USB virtual');}
 else if(p.bios.boot!=='Disco'){go('bios');flash('Selecciona un dispositivo de arranque válido.',true);}
 else flash('Estación reiniciada');
 break;
 case 'desktop-cd':command(p,'cd '+v);break;
 case 'pkg':ui.packageStatus=command(p,'sudo apt update');break;
 case 'repair':if(ui.solution!==cases[ui.caseIndex][2])done('La acción no resuelve el síntoma.','');else{if(!p.diagnosed.includes(ui.caseIndex))p.diagnosed.push(ui.caseIndex);done('','Escenario resuelto')}break;
 case 'exam':p.mode='exam';p.started=Date.now();p.errors=0;go('assembly');log('Evaluación iniciada');break;
 case 'new':{const x=fresh('Proyecto '+(db.projects.length+1));db.projects.push(x);activate(x);log('Proyecto creado');break;}
 case 'project-open':activate(db.projects.find(x=>x.id===v));flash('Proyecto abierto');break;
 case 'project-copy':{const x=structuredClone(db.projects.find(x=>x.id===v));x.id=crypto.randomUUID();x.name+=' (copia)';db.projects.push(x);activate(x);log('Proyecto duplicado');break;}
 case 'project-delete':if(confirm('¿Eliminar este proyecto local?')){db.projects=db.projects.filter(x=>x.id!==v);if(!db.projects.length)db.projects.push(fresh());if(p.id===v)activate(db.projects[0]);}break;
 case 'project-reset':if(confirm('¿Reiniciar los componentes, conexiones y discos virtuales de este proyecto?')){const x={...fresh(p.name),id:p.id};db.projects=db.projects.map(y=>y.id===p.id?x:y);activate(x);log('Práctica reiniciada')}break;
 case 'import':document.querySelector('#project-file')?.click();return false;
 case 'export':download('pc-lab-proyecto.json',JSON.stringify({version:1,project:p},null,2),'application/json');break;
 case 'specs':download('pc-lab-especificaciones.json',JSON.stringify({nombre:p.name,componentes:components(p),watts:watts(p),conexiones:p.wires,firmware:p.bios,sistemas:p.vm.installed},null,2),'application/json');break;
 case 'csv':{const rows=[['Categoría','Fabricante','Modelo','Cantidad','Precio '+p.currency,'Subtotal','Vatios'],...groups().map(g=>[kinds[g[0].kind],g[0].maker,g[0].model,g.length,price(g[0]).toFixed(2),(g.length*price(g[0])).toFixed(2),g.length*g[0].watts]),['Total','','','', '',total().toFixed(2),watts(p)]];download('pc-lab-presupuesto.csv','\uFEFF'+rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8');break;}
 case 'print':printReport(v);break;
 }
 persist();return true;
}
app.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&apply(b.dataset.act,b.dataset.value||'')!==false)render()});
app.addEventListener('dragstart',e=>{const item=e.target.closest('[data-part]');if(item)e.dataTransfer.setData('text/plain',item.dataset.part)});
app.addEventListener('submit',e=>{
 e.preventDefault();const data=new FormData(e.target);
 if(e.target.id==='console'){const line=String(data.get('command'));ui.terminal.push('> '+line,command(p,line));ui.terminal=ui.terminal.slice(-70);}
 if(e.target.id==='new-folder')flash(command(p,'mkdir '+data.get('folder')));
 persist();render();document.querySelector('#console input')?.focus();
});
function projectFrom(raw){
 const x=raw?.version===1?raw.project:null;
 if(!x||typeof x.name!=='string'||!x.hardware||!x.wires||!x.bios||!x.setup?.options||!Array.isArray(x.vm?.parts)||!Array.isArray(x.vm?.installed)||!x.vm.fs||!Object.hasOwn(x.vm.fs,x.vm.cwd)||!Array.isArray(x.activity)||!Array.isArray(x.diagnosed)||!Number.isInteger(x.setup.step)||x.setup.step<0||x.setup.step>7||!['w7','w10','w11','ubuntu','mint','debian','fedora','server'].includes(x.setup.id))throw Error();
 if(!Object.entries(x.hardware).every(([s,id])=>Object.hasOwn(slots,s)&&parts[id]?.kind===kindOf(s))||!x.vm.parts.every(y=>typeof y.id==='string'&&Number.isFinite(y.size)&&y.size>0)||!Object.values(x.vm.fs).every(Array.isArray))throw Error();
 return {...fresh(x.name.slice(0,100)||'Proyecto importado'),...x,id:crypto.randomUUID()};
}
app.addEventListener('change',async e=>{
 const el=e.target,key=el.dataset.field,v=el.value;
 if(el.id==='project-file'&&el.files[0]){
 try{const x=projectFrom(JSON.parse(await el.files[0].text()));db.projects.push(x);activate(x);log('Proyecto importado')}catch{flash('El archivo no contiene un proyecto válido de PC LAB 3D.',true)}
 render();return;
 }
 if(!key)return;
 if(key==='slot'){ui.search='';pick(v);}
 else if(['search','category','selected','wire','port','solution'].includes(key))ui[key]=v;
 else if(key==='caseIndex'){ui.caseIndex=Number(v);ui.solution='';ui.hint=false;}
 else if(key==='ui.osIndex'){ui.osIndex=Number(v);ui.desktopApp='';}
 else if(['mode','currency'].includes(key))p[key]=v;
 else if(key==='project.name')p.name=v.trim().slice(0,100)||'Proyecto sin título';
 else if(key.startsWith('pref.')){const k=key.slice(5);ui[k]=prefs[k]=['fps','shadows'].includes(k)?v==='true':v;}
 else if(key.startsWith('price.')){if(Number.isFinite(Number(v))&&Number(v)>=0){p.prices[p.currency]??={};p.prices[p.currency][key.slice(6)]=Number(v)}}
 else if(key.startsWith('bios.')){const k=key.slice(5);biosDraft[k]=typeof biosDraft[k]==='boolean'?v==='true':k==='revision'?Number(v):v;}
 else if(key.startsWith('partition.')){const k=key.slice(10);ui.diskDraft[k]=k==='size'?Number(v):v;if(k==='role'&&v==='EFI')ui.diskDraft.fs='FAT32';if(k==='role'&&v==='Swap')ui.diskDraft.fs='Swap';}
 else if(key.startsWith('setup.opt.')){p.setup.options[key.slice(10)]=v;if(key==='setup.opt.usb'){p.setup.formatted=false;p.setup.media=false;p.setup.inserted=false;}}
 else if(key.startsWith('setup.')){p.setup[key.slice(6)]=v;if(['setup.id','setup.scheme','setup.usbMode'].includes(key)){p.setup.media=false;p.setup.inserted=false;}}
 else if(key.startsWith('vm.')){
 const k=key.slice(3),used=p.vm.parts.reduce((sum,x)=>sum+x.size,0);
 if(k==='scheme'&&p.vm.parts.length&&v!==p.vm.scheme)flash('Elimina las particiones antes de cambiar el esquema.',true);
 else if(k==='gb'&&Number(v)<used)flash('La capacidad es inferior al tamaño de las particiones.',true);
 else if(k==='source'){const old=p.vm.source;p.vm.source=v;if(machine(p).gb<used){p.vm.source=old;flash('El disco seleccionado no admite las particiones existentes.',true)}}
 else p.vm[k]=k==='gb'?Math.max(8,Math.min(8192,Number(v)||8)):k==='ram'?Math.max(1,Math.min(256,Number(v)||1)):v;
 }
 persist();
 if(key==='search'&&ui.route==='assembly'&&(!parts[ui.selected]||!searchMatch(parts[ui.selected])))ui.selected=catalog.find(x=>x.kind===kindOf(ui.slot)&&searchMatch(x))?.id||'';
 if(el.tagName==='INPUT'&&['text','number'].includes(el.type)&&key!=='search'&&!key.startsWith('price.'))return;
 if(el.tagName==='INPUT'){setTimeout(render,140);return;}
 render();
});
window.addEventListener('keydown',e=>{if(ui.route==='bios'&&e.key==='F10'){e.preventDefault();apply('bios-save','');render()}});
if(modules[location.hash.slice(1)])go(location.hash.slice(1));
ui.progress=p.setup.copied?100:0;
render();persist();
