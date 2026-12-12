import {kindOf,slots} from './engine.js';
const anchors={board:[0,.2,-.45],cpu:[-.46,.68,-.30],paste:[-.46,.68,-.17],cooler:[-.46,.68,.03],ram1:[.18,.64,-.27],ram2:[.30,.64,-.27],ram3:[.42,.64,-.27],ram4:[.54,.64,-.27],gpu:[-.04,-.18,-.12],psu:[.52,-.86,-.10],disk1:[.48,.10,-.25],disk2:[.47,-.51,-.11],fan:[-.92,.72,-.04],monitor:[2.05,.43,-.12],keyboard:[1.9,-1.05,.53],mouse:[2.63,-1.02,.54],speakers:[2.9,-.71,-.12],nic:[-.15,-.46,-.20],case:[0,0,.57]};
const palette={case:'#273445',board:'#164b4c',cpu:'#98aabe',paste:'#d6e1e9',cooler:'#516c80',ram:'#23609c',psu:'#323d50',disk:'#334f75',gpu:'#354354',fan:'#246271',monitor:'#233849',keyboard:'#273347',mouse:'#334457',speakers:'#383d49',nic:'#146156'};
export function drawScene(canvas,p,ui,select,drop,power){
 const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 let hits=[], drag, active=true, frame, last=0, fps=0, animation=ui.snap;
 const view=ui.view;
 function render(time){
 if(!active)return;
 if(!ui.thumbnail&&time-last<1000/(ui.quality==='Baja'?30:60)){frame=requestAnimationFrame(render);return}
 fps=Math.round(1000/(time-last));last=time;
 const ratio=Math.min(devicePixelRatio,{Baja:1,Media:1.25,Alta:1.75,Ultra:2}[ui.quality]||1);
 const width=Math.round(canvas.clientWidth*ratio),height=Math.round(canvas.clientHeight*ratio);
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
 if(!width||!height){frame=requestAnimationFrame(render);return}
 const cx=width*.49+view.panX*ratio,cy=height*.47+view.panY*ratio,scale=Math.min(width*.29,height*.32)*view.zoom;
 const ca=Math.cos(view.yaw),sa=Math.sin(view.yaw),cb=Math.cos(view.pitch),sb=Math.sin(view.pitch);
 function project([x,y,z]){
 const a=ca*x+sa*z,b=ca*z-sa*x,d=sb*y+cb*b,k=scale*5.4/(5.4-d);
 return [cx+a*k,cy-(cb*y-sb*b)*k,d];
 }
 const faces=[];
 function box(x,y,z,w,h,d,color,alpha=1,spin=0){
 const verts=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,c])=>{
 const X=a*w/2,Y=b*h/2;return project([x+X*Math.cos(spin)-Y*Math.sin(spin),y+X*Math.sin(spin)+Y*Math.cos(spin),z+c*d/2]);
 });
 for(const [indexes,shade] of [[[0,3,2,1],.75],[[4,5,6,7],1],[[0,4,7,3],.7],[[1,2,6,5],.87],[[3,7,6,2],1.17],[[0,1,5,4],.55]]){
 const f=indexes.map(i=>verts[i]);if((f[1][0]-f[0][0])*(f[2][1]-f[0][1])-(f[1][1]-f[0][1])*(f[2][0]-f[0][0])>=0)continue;
 faces.push({f,depth:f.reduce((s,v)=>s+v[2],0)/4,color,shade,alpha});
 }
 }
 const lit=p.post&&(p.post.stage!=='Alimentación');
 function fan(x,y,z,r){
 box(x,y,z,r*2,r*2,.055,'#1b2836');box(x,y,z+.047,r*.43,r*.43,.09,lit?'#51e7fc':'#798d9e');
 for(let i=0;i<(ui.quality==='Baja'?5:9);i++){const a=i*Math.PI*2/(ui.quality==='Baja'?5:9)+(lit?time/100:0);box(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,z+.05,r*.67,r*.20,.06,lit?'#29a7c4':'#536c80',1,a+.55)}
 }
 function model(kind,[x,y,z],a=0){
 const c=palette[kind];
 if(kind==='case'){
 box(x,y-1,z,2.18,.11,1.13,'#46596d');box(x,y+1,z,2.18,.075,1.13,'#40536a');
 for(const a of [-1.05,1.05])for(const b of [-.54,.54])box(x+a,y,z+b,.065,2.04,.065,'#60788b');
 box(x,y,z-.56,2.14,2.05,.055,'#2b3d50');
 }else if(kind==='board'){
 box(x,y,z,1.43,1.86,.065,c);
 for(let i=0;i<8;i++){box(x-.53+i*.15,y+.71,z+.045,.018,.25,.014,'#418d84');box(x-.52+i*.14,y-.73,z+.047,.07,.075,.026,'#73848e')}
 box(x-.46,y+.48,z+.055,.35,.35,.055,'#788c95');
 for(let i=0;i<4;i++)box(x+.18+i*.12,y+.38,z+.053,.048,.60,.045,'#101925');
 for(let i=0;i<3;i++)box(x-.16,y-.38-i*.14,z+.06,.84,.038,.045,'#a5b4bc');
 for(let i=0;i<3;i++)box(x-.72,y+.62-i*.17,z+.11,.14,.115,.21,'#97aeba');
 box(x+.36,y-.49,z+.095,.33,.28,.14,'#30405b');
 }else if(kind==='gpu'){
 box(x,y,z,.98,.20,.42,c,1,a);box(x,y-.085,z,.88,.036,.44,'#167265',1,a);
 for(let i=0;i<3;i++)fan(x-.31+i*.31,y,z+.22,.092);
 box(x-.48,y,z,.058,.35,.44,'#96a5ac',1,a);
 }else if(kind==='cooler'){
 box(x,y-.08,z,.38,.31,.30,c,1,a);
 for(let i=0;i<9;i++)box(x,y-.15+i*.045,z+.03,.43,.025,.42,'#718999',1,a);
 fan(x,y+.01,z+.27,.21);
 }else if(kind==='ram'){
 box(x,y,z,.078,.61,.135,c,1,a);
 for(let i=0;i<6;i++)box(x,y-.23+i*.09,z+.075,.052,.057,.02,'#14283b',1,a);
 box(x+.049,y,z,.018,.56,.034,'#d5a35f',1,a);
 }else if(kind==='psu'){
 box(x,y,z,.76,.36,.61,c,1,a);fan(x,y,z+.32,.145);
 for(let i=0;i<4;i++)box(x-.28+i*.18,y-.13,z+.33,.07,.043,.045,'#0d1621');
 }else if(kind==='cpu'||kind==='paste'){
 box(x,y,z,kind==='cpu'?.29:.19,kind==='cpu'?.29:.15,.04,c,1,a);
 if(kind==='cpu'){box(x,y,z+.026,.23,.23,.026,'#ced9dd',1,a);for(let i=0;i<8;i++)box(x-.10+i*.028,y-.132,z+.024,.013,.017,.013,'#d8a15f')}
 }else if(kind==='fan')fan(x,y,z,.25);
 else if(kind==='monitor'){
 box(x,y,z,.98,.64,.08,c);box(x,y,z+.045,.90,.55,.019,p.post?.ok?'#11637d':'#101c2a');box(x,y-.46,z,.08,.32,.06,c);box(x,y-.61,z,.45,.04,.26,c);
 }else if(kind==='keyboard'){
 box(x,y,z,.82,.05,.29,c);
 for(let i=0;i<36;i++)box(x-.35+(i%12)*.062,y+.03,z-.08+Math.floor(i/12)*.074,.049,.019,.052,'#5c7388');
 }else {
 const dims={disk:[.32,.18,.22],mouse:[.15,.10,.22],speakers:[.18,.36,.17],nic:[.38,.10,.22]}[kind]||[.2,.2,.2];
 box(x,y,z,...dims,c,1,a);box(x,y,z+dims[2]*.53,dims[0]*.62,dims[1]*.52,.017,'#65849b',1,a);
 }
 }
 const bg=ctx.createRadialGradient(width*.55,height*.46,0,width*.55,height*.46,width*.74);bg.addColorStop(0,'#20354d');bg.addColorStop(1,'#09111d');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
 ctx.lineWidth=ratio;ctx.strokeStyle='#263c51';
 if(!ui.thumbnail)for(let i=-8;i<=8;i++){for(const [a,b] of [[[i*.35,-1.22,-3],[i*.35,-1.22,3]],[[-3,-1.22,i*.35],[3,-1.22,i*.35]]]){const u=project(a),v=project(b);ctx.beginPath();ctx.moveTo(...u.slice(0,2));ctx.lineTo(...v.slice(0,2));ctx.stroke()}}
 hits=[];
 const isolated=ui.isolate&&ui.slot;
 if(!isolated){
 if(ui.shadows)box(0,-1.21,0,3.8,.024,2.5,'#101722',.75);
 if(p.hardware.case){
 box(0,-1.08,0,2.18,.11,1.13,'#46596d');box(0,1.13,0,2.18,.075,1.13,'#40536a');
 box(0,0,-.56,2.14,2.13,.055,'#2b3d50',ui.glass?.23:1);
 for(const x of [-1.05,1.05])for(const z of [-.54,.54])box(x,0,z,.065,2.18,.065,'#60788b');
 if(!p.open)box(0,0,.57,2.12,2.16,.04,'#82b5c4',ui.glass?.22:.91);
 box(.81,1.11,.60,.13,.12,.10,lit?'#4cf8ee':'#5e9cae');hits.push({slot:'power',point:project([.81,1.11,.66]),r:20});
 }
 box(-1.65,-1.12,.53,.08,.08,.49,'#6d7d87');box(-1.65,-1.12,.80,.12,.12,.22,'#4081b2');box(-1.92,-1.13,.44,.28,.08,.37,'#324e65');
 }
 const nudges={gpu:[.0,-.10,.69],cpu:[-.19,.25,.52],cooler:[-.39,.40,.83],board:[-.63,.08,-.10],ram:[.52,.42,.51],psu:[.51,-.15,.51],disk:[.70,-.16,.17]};
 for(const [slot,xyz] of Object.entries(anchors)){
 if((isolated&&slot!==ui.slot)||slot==='case'&&!isolated)continue;
 const kind=kindOf(slot),[x,y,z]=isolated?[0,.13,0]:xyz;
 let pos=ui.explode&&!isolated?xyz.map((v,i)=>v+(nudges[kind]?.[i]||0)):[x,y,z];
 if(animation?.slot===slot&&p.hardware[slot]){
 const t=Math.max(0,1-(time-animation.time)/430);pos=[pos[0],pos[1]+t*t*.38,pos[2]+t*t*.68];
 if(!t)animation=null;
 }
 if(p.hardware[slot]||isolated)model(kind,pos,slot===ui.slot?ui.rotate:0);
 if(p.hardware[slot]||kind===kindOf(ui.slot))hits.push({slot,point:project(pos),r:slot==='board'?48:20});
 }
 faces.sort((a,b)=>a.depth-b.depth);
 for(const {f,color,shade,alpha} of faces){
 const hex=parseInt(color.slice(1),16),rgb=[hex>>16,(hex>>8)&255,hex&255].map(v=>Math.min(255,Math.round(v*shade)));
 ctx.fillStyle='rgba('+rgb.join(',')+','+alpha+')';ctx.beginPath();f.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
 }
 if(!isolated){
 const destinations={atx:'board',eps:'cpu',pcie:'gpu',sata:'disk1',sataPower:'disk1',cpuFan:'cooler',sysFan:'fan',power:'case',reset:'case',hddLed:'case',powerLed:'case',usb:'case',audio:'case',hdmi:'monitor',dp:'monitor',lan:'nic'};
 for(const [i,id] of Object.keys(p.wires).entries()){
 const src=project(i%2?anchors.board:anchors.psu),dst=project(anchors[destinations[id]]||anchors.board),joint=project([.68+(i%4)*.10,-.43,.40]);
 ctx.strokeStyle=['#208fab','#9575da','#456b9a'][i%3];ctx.lineWidth=2.5*ratio;ctx.beginPath();ctx.moveTo(src[0],src[1]);ctx.bezierCurveTo(joint[0],joint[1]+i*ratio,joint[0],joint[1]-i*ratio,dst[0],dst[1]);ctx.stroke();
 }
 }
 const selected=hits.find(x=>x.slot===ui.slot);
 if(selected&&p.mode!=='exam'&&!ui.thumbnail){const [x,y]=selected.point;ctx.strokeStyle='#64eaff';ctx.lineWidth=1.5*ratio;ctx.setLineDash([4*ratio,4*ratio]);ctx.beginPath();ctx.ellipse(x,y,16*ratio,11*ratio,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#d5f6ff';ctx.font=12*ratio+'px system-ui';ctx.fillText(slots[ui.slot],x+20*ratio,y-12*ratio)}
 if(ui.fps){ctx.font=13*ratio+'px monospace';ctx.fillStyle='#71e4f3';ctx.fillText(fps+' FPS',12*ratio,22*ratio);}
 if(!ui.thumbnail)frame=requestAnimationFrame(render);
 }
 if(ui.thumbnail){render(1000);return ()=>{};}
 const at=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height,ratio=canvas.width/r.width;return hits.filter(h=>Math.hypot(x-h.point[0],y-h.point[1])<h.r*ratio).sort((a,b)=>Math.hypot(x-a.point[0],y-a.point[1])-Math.hypot(x-b.point[0],y-b.point[1]))[0]?.slot};
 canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,dx:0,dy:0,pan:ui.pan||e.shiftKey||e.button===2};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.dx+=Math.abs(dx);drag.dy+=Math.abs(dy);if(drag.pan){view.panX+=dx;view.panY+=dy}else{view.yaw+=dx*.009;view.pitch=Math.max(-1.45,Math.min(1.45,view.pitch+dy*.009))}};
 canvas.onpointerup=e=>{if(drag&&drag.dx+drag.dy<7){const slot=at(e);if(slot==='power')power();else if(slot)select(slot)}drag=null};
 canvas.onpointercancel=()=>{drag=null};
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onwheel=e=>{e.preventDefault();view.zoom=Math.min(2.7,Math.max(.5,view.zoom*Math.exp(-e.deltaY*.001)))};
 canvas.ondragover=e=>e.preventDefault();
 canvas.ondrop=e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');const slot=at(e);if(slot&&slot!=='power'&&kindOf(slot)===kindOf(ui.slot))drop(id,slot)};
 frame=requestAnimationFrame(render);
 return ()=>{active=false;cancelAnimationFrame(frame)};
}