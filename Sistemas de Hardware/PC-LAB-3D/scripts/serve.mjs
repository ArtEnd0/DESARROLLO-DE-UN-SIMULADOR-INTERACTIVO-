import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
export function staticServer(directory='.'){
 const root=resolve(directory);
 return createServer(async(req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!file.startsWith(root+sep)||!types[extname(file)]) throw Error();
    res.setHeader('Content-Type',types[extname(file)]+'; charset=utf-8');
    res.end(await readFile(file));
  }catch{res.writeHead(404).end('Recurso no encontrado')}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 staticServer(process.argv[2]).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'));
}