// node src/build.js  يبني index.html من القالب ومسارات الشعار
const fs=require('fs'),p=__dirname+'/',B=JSON.parse(fs.readFileSync(p+'brand.json'));
const g=(id,a)=>`<g id="${id}">${a.map(d=>`<path d="${d}"/>`).join('')}</g>`;
// كلمة «عود» مكبّرة حتى تنطبق دالها على دال الرمز
const k=2.99945,T=`translate(${(354.445-(36.511+400.7708)*k).toFixed(3)} ${(866.316-(70.271+228.826)*k).toFixed(3)}) scale(${k})`;
const defs=g('w-ar',B.ar)+g('w-lat',B.lat)+g('w-sym',B.symS)+g('l-oud',B.lat.slice(0,3))+g('l-eon',B.lat.slice(3))+`<g id="w-aw" transform="${T}"><path d="${B.ar[0]}"/></g><g id="w-damma" transform="${T}"><path d="${B.ar[7]}"/></g>`;
let h=fs.readFileSync(p+'index.src.html','utf8');
for(const[a,b]of Object.entries({DEFS:defs,DAL:B.dal,DALM:B.dalM,DOTT:B.dotT,DOTB:B.dotB,TAG:B.tag.map(([d,t])=>`<path d="${d}" transform="${t}"/>`).join('')}))h=h.replace(`{{${a}}}`,()=>b);
fs.writeFileSync(p+'../index.html',h);
fs.writeFileSync(p+'../favicon.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="330 801 206 206"><rect x="330" y="801" width="206" height="206" fill="#170F0D"/><g fill="#C7B39B">${[B.dal,B.dalM,B.dotT,B.dotB].map(d=>`<path d="${d}"/>`).join('')}</g></svg>`);
