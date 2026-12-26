// src/ から dist/index.html（1ファイル）を作る:  node build.mjs
import fs from 'fs';
const r=f=>fs.readFileSync(new URL('src/'+f,import.meta.url),'utf8');
const icon='data:image/png;base64,'+fs.readFileSync(new URL('src/icon.png',import.meta.url)).toString('base64');
const out=r('index.tpl.html').replaceAll('@@COAST@@',()=>r('coast.txt')).replaceAll('@@ICON@@',()=>icon).replace('@@CORE@@',()=>r('core.js'));
fs.mkdirSync(new URL('dist/',import.meta.url),{recursive:true});
fs.writeFileSync(new URL('dist/index.html',import.meta.url),out);
console.log('built',(out.length/1024).toFixed(0)+'KB');
