import fs from 'fs';
const r=f=>fs.readFileSync('src/'+f,'utf8');
let tpl=r('index.tpl.html');
const js=['data.js','map.js','engine.js','ui.js'].map(r).join('\n');
tpl=tpl.replace('/*__CSS__*/',()=>r('style.css')).replace('/*__JS__*/',()=>js);
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',tpl);
console.log('built',(tpl.length/1024).toFixed(0)+'KB');
