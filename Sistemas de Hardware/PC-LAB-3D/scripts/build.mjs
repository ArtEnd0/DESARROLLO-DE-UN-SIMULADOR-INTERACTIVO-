import {cp,mkdir} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await Promise.all(['index.html','src'].map(path=>cp(path,'dist/'+path,{recursive:true})));