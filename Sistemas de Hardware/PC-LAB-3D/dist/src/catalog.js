export const kinds={case:'Gabinete',board:'Placa madre',cpu:'Procesador',paste:'Pasta térmica',cooler:'Refrigeración',ram:'Memoria RAM',psu:'Fuente',disk:'Almacenamiento',gpu:'Gráficos',fan:'Ventilador',monitor:'Monitor',keyboard:'Teclado',mouse:'Ratón',speakers:'Parlantes',nic:'Tarjeta de red'};
const rows=[
['case','NZXT','H5 Flow',90,0,{formats:['ATX','mATX','ITX'],gpu:365,height:165}],
['case','Fractal','Pop Mini Air',80,0,{formats:['mATX','ITX'],gpu:365,height:170}],
['case','Cooler Master','NR200',99,0,{formats:['ITX'],gpu:330,height:155}],
['board','ASUS','TUF B650-PLUS',210,40,{socket:'AM5',chip:'B650',format:'ATX',ddr:5,cap:128,mhz:5600,slots:4,sata:4,m2:['NVMe'],pcie:2,bios:2}],
['board','MSI','PRO B760M-A DDR4',139,35,{socket:'LGA1700',chip:'B760',format:'mATX',ddr:4,cap:128,mhz:4800,slots:4,sata:4,m2:['NVMe'],pcie:2,bios:2}],
['board','Gigabyte','A620I AX',150,35,{socket:'AM5',chip:'A620',format:'ITX',ddr:5,cap:96,mhz:5200,slots:2,sata:2,m2:['NVMe'],pcie:1,bios:1}],
['board','ASUS','PRIME B550M-A',110,34,{socket:'AM4',chip:'B550',format:'mATX',ddr:4,cap:128,mhz:3200,slots:4,sata:4,m2:['NVMe','SATA'],pcie:2,bios:1}],
['board','ASRock','H97M Pro4',60,30,{socket:'LGA1150',chip:'H97',format:'mATX',ddr:3,cap:32,mhz:1600,slots:4,sata:6,m2:['SATA','NVMe'],pcie:2,bios:1}],
...[
['i3-12100','LGA1700',58,1],['i5-13400','LGA1700',65,1],['i7-14700','LGA1700',219,3],['i9-14900K','LGA1700',253,3],['i5-4590','LGA1150',84,1]
].map(([model,socket,w,bios],i)=>['cpu','Intel','Core '+model,85+i*65,w,{socket,bios,video:true}]),
...[
['3 8300G','AM5',65,3,true],['5 5600','AM4',65,1,false],['5 7600','AM5',65,1,true],['7 7700X','AM5',105,1,true],['9 9900X','AM5',120,3,true]
].map(([model,socket,w,bios,video],i)=>['cpu','AMD','Ryzen '+model,115+i*73,w,{socket,bios,video}]),
...[3,4,5].flatMap(ddr=>[4,8,16,32,64].filter(gb=>ddr===3?gb<=8:ddr===4?gb<=32:gb>=8).map(gb=>['ram','Kingston',gb+' GB DDR'+ddr,gb*3,5,{ddr,gb,mhz:{3:1600,4:3200,5:5600}[ddr]}])),
['gpu','NVIDIA','GeForce GTX 1650',140,75,{length:170,vram:4,pins:0}],
['gpu','NVIDIA','GeForce RTX 4070',495,200,{length:300,vram:12,pins:1}],
['gpu','AMD','Radeon RX 7900 XTX',850,355,{length:344,vram:24,pins:3}],
['disk','Seagate','HDD BarraCuda 1 TB',48,8,{bus:'SATA',gb:1000}],
['disk','Crucial','SSD MX500 500 GB',49,4,{bus:'SATA',gb:500}],
['disk','Kingston','SSD M.2 SATA 480 GB',45,4,{bus:'M.2',protocol:'SATA',gb:480}],
['disk','Samsung','SSD 990 PRO 1 TB',105,7,{bus:'M.2',protocol:'NVMe',gb:1000}],
...[300,450,650,850,1200].map((capacity,i)=>['psu','Corsair','Fuente '+capacity+' W',37+i*39,0,{capacity,pins:[0,1,2,3,4][i],rating:['Bronze','Bronze','Silver','Gold','Platinum'][i],modular:i>=2}]),
['cooler','AMD','Wraith Stealth',21,3,{height:54,sockets:['AM4','AM5'],tdp:65}],
['cooler','Noctua','NH-U12S',70,4,{height:158,sockets:['AM5','AM4','LGA1700','LGA1150'],tdp:160}],
['cooler','Arctic','Liquid Freezer 240',98,12,{height:65,sockets:['AM5','AM4','LGA1700'],tdp:260}],
['paste','Arctic','MX-4',6,0,{}],['fan','Arctic','P12 PWM',9,3,{}],['monitor','LG','24 IPS',109,0,{}],['keyboard','Logitech','K120',14,0,{}],['mouse','Logitech','M90',9,0,{}],['speakers','Creative','Pebble',24,0,{}],['nic','TP-Link','TG-3468',16,3,{}]
];
export const catalog=rows.map(([kind,maker,model,price,watts,spec])=>({id:kind+'-'+model.toLowerCase().replace(/[^a-z0-9]+/g,'-'),kind,maker,model,price,watts,spec}));
export const parts=Object.fromEntries(catalog.map(p=>[p.id,p]));
export const cables=[
['atx','ATX 24 pines','Fuente','ATX_PWR','psu','board'],['eps','EPS CPU','Fuente','CPU_PWR','psu','board'],['pcie','PCIe GPU','Fuente','GPU_PWR','psu','gpu'],['sata','SATA datos','SATA_MB','SATA_DISCO','board','disk'],['sataPower','SATA alimentación','Fuente','SATA_PWR','psu','disk'],['cpuFan','CPU FAN','Disipador','CPU_FAN','cooler','board'],['sysFan','SYS FAN','Ventilador','SYS_FAN','fan','board'],
...['POWER SW','RESET SW','HDD LED','POWER LED','USB frontal','HD AUDIO'].map((label,i)=>[['power','reset','hddLed','powerLed','usb','audio'][i],label,'Gabinete',['PWR_SW','RESET_SW','HDD_LED','PWR_LED','USB_F','AAFP'][i],'case','board']),
['hdmi','HDMI','Salida de video','HDMI IN','board','monitor'],['dp','DisplayPort','Salida de video','DP IN','board','monitor'],['lan','Ethernet','Red','RJ45','case','board']];
export const systems=[
['w7','Windows 7','windows',2,32,'Práctica con sistema heredado'],['w10','Windows 10','windows',2,32,'Práctica con edición 22H2'],['w11','Windows 11','windows',4,64,'UEFI · Secure Boot · TPM 2.0'],['ubuntu','Ubuntu','linux',4,25,''],['mint','Linux Mint','linux',2,20,''],['debian','Debian','linux',2,15,''],['fedora','Fedora','linux',4,40,''],['server','Windows Server','windows',2,32,'Edición educativa genérica']
].map(([id,name,family,ram,gb,note])=>({id,name,family,ram,gb,note}));