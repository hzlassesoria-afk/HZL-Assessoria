// Fotografa as telas do visual e acusa texto cortado. Uso: node fotografar.js [ids]
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1320,height:900},deviceScaleFactor:1.5});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file://'+__dirname+'/visual.html');await p.evaluate(()=>{document.body.className='todas';document.querySelectorAll('.s').forEach(x=>x.style.cssText='');return document.fonts.ready;});await p.waitForTimeout(500);fs.mkdirSync(__dirname+'/visual',{recursive:true});
const esb=Object.fromEntries(JSON.parse(fs.readFileSync(__dirname+'/telas.json')).map(t=>[t.id,t.b.map(x=>x.l+'>'+x.to).sort().join('|')]));
const r=await p.$$eval('.s',e=>e.map(s=>({id:s.id.slice(1),b:[...s.querySelectorAll('[data-to]')].map(x=>x.textContent+'>'+x.dataset.to).sort().join('|'),
corte:[...s.querySelectorAll('.bd,.bd *')].filter(x=>!x.closest('svg')&&(x.scrollHeight>x.clientHeight+3||x.scrollWidth>x.clientWidth+3)&&getComputedStyle(x).display!=='inline').map(x=>x.className+':'+x.textContent.slice(0,24)).slice(0,5)})));
for(const t of r){await(await p.$('#s'+t.id)).screenshot({path:__dirname+'/visual/'+t.id+'.jpg',type:'jpeg',quality:86});if(t.corte.length||t.b!==esb[t.id])console.log(t.id,t.corte,t.b===esb[t.id]?'':'BOTOES '+t.b+' != '+esb[t.id]);}
console.log(r.length,'telas; erros:',er,'fonte Figtree:',await p.evaluate(()=>[...document.fonts].filter(f=>f.status==='loaded').length));await b.close();})();
