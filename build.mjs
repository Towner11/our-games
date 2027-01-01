// Packs every game into one installable, offline website in ./docs
// A game with `save` shows the name kept in that save, if the family picked one.
// Add a game: save its page in games/, add a line to GAMES, put its picture in assets/, run `node build.mjs`.
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),p=(...a)=>path.join(here,...a),b64=f=>fs.readFileSync(p('assets',f)).toString('base64');
const GAMES=[{id:'sky-roller',name:'Colour Roll Parade',save:'skyrollername'},{id:'willow-stable',name:'Willow Stable'}];
const FONTS={'Baloo+2':['Baloo 2','baloo2.woff2'],'Grandstander':['Grandstander','grandstander.woff2']};
const LIBS={'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js':'three-r128.min.js'};
const face=k=>`<style>@font-face{font-family:"${FONTS[k][0]}";font-weight:600 800;src:url(data:font/woff2;base64,${b64(FONTS[k][1])}) format("woff2")}</style>`;
const head=(t,up)=>`<meta name="robots" content="noindex,nofollow"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="${t}"><link rel="apple-touch-icon" href="${up}icon-180.png"><link rel="manifest" href="${up}manifest.json">`;
const out={};
for(const g of GAMES){
  let h=fs.readFileSync(p('games',g.id+'.html'),'utf8');
  h=h.replace(/<link[^>]+fonts\.googleapis\.com\/css2\?family=([^:&"]+)[^>]*>/g,(m,k)=>{if(!FONTS[k])throw Error(`${g.id}: add font ${k} to assets/ and FONTS`);return face(k)});
  h=h.replace(/<script src="(https?:[^"]+)"><\/script>/g,(m,u)=>{if(!LIBS[u])throw Error(`${g.id}: add library ${u} to assets/ and LIBS`);return '<script>'+fs.readFileSync(p('assets',LIBS[u]),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>'});
  const bar='<div class="bar">';if(!h.includes(bar))throw Error(`${g.id}: no top bar for the Games button`);
  h=h.replace(bar,()=>bar+`<button class="quiet" onclick="location.href='../'">Games</button>`).replace('</head>',()=>head('Our Games','../')+'</head>');
  const bad=h.match(/(?:src|href)="https?:[^"]+"|url\(["']?https?:[^)]+\)|@import[^;]+|fetch\(["'`]https?:[^)]+/);if(bad)throw Error(`${g.id} still needs the internet: ${bad[0].slice(0,120)}`);
  out[`${g.id}/index.html`]=h;out[`${g.id}.jpg`]=fs.readFileSync(p('assets',g.id+'.jpg'));
  const v=p('voices',g.id+'.voice.js');if(h.includes("voice.js")&&fs.existsSync(v))out[`${g.id}/voice.js`]=fs.readFileSync(v); // recorded voice, kept beside the page
}
for(const s of [180,512])out[`icon-${s}.png`]=fs.readFileSync(p('assets',`icon-${s}.png`));
out['manifest.json']=JSON.stringify({name:'Our Games',short_name:'Our Games',id:'./',start_url:'./',scope:'./',display:'standalone',background_color:'#a673de',theme_color:'#a673de',icons:[180,512].map(s=>({src:`icon-${s}.png`,sizes:`${s}x${s}`,type:'image/png'}))});
const urls=['./',...[...GAMES.map(g=>g.id+'/'),...Object.keys(out).filter(f=>!f.endsWith('.html'))].sort()];
out['licenses.txt']=fs.readFileSync(p('assets','licenses.txt')); // must ship with any shared copy; not needed offline
out['index.html']=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Our Games</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${head('Our Games','')}${face('Baloo+2')}<style>
*{box-sizing:border-box}html,body{min-height:100%;margin:0}body{min-height:100vh;min-height:100dvh;background:#a673de;color:#3b2260;font:600 20px/1.3 "Baloo 2",ui-rounded,system-ui,sans-serif;display:flex;flex-direction:column;gap:24px;padding:max(24px,env(safe-area-inset-top)) 24px max(20px,env(safe-area-inset-bottom));-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
h1{font-size:clamp(44px,9vw,84px);line-height:1;font-weight:800;color:#fff;text-align:center;margin:0;text-shadow:0 5px 0 #7a3fb5}
main{flex:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:24px;align-content:center;max-width:1000px;width:100%;margin:0 auto}
main a{display:block;background:#fff;border-radius:28px;overflow:hidden;color:inherit;text-decoration:none;text-align:center;font-size:32px;font-weight:800;box-shadow:0 7px 0 #7a3fb5;padding-bottom:8px}main a:active{transform:translateY(5px);box-shadow:0 2px 0 #7a3fb5}main a:focus-visible{outline:5px solid #3b2260}
main img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;margin-bottom:8px}#sky{position:fixed;inset:0;width:100%;height:100%;z-index:-1}#st{align-self:center;margin:0;padding:8px 20px;border-radius:16px;background:#fff}#st.ok{background:#d5f5cf}#st.busy{background:#fff0c2}[hidden]{display:none!important}#up{align-self:center;min-height:76px;padding:12px 40px;border:0;border-radius:26px;background:#ffc928;color:#3b2260;font:800 30px/1.2 "Baloo 2",ui-rounded,system-ui,sans-serif;box-shadow:0 7px 0 #c98a00;touch-action:manipulation}#up:active{transform:translateY(5px);box-shadow:0 2px 0 #c98a00}#up:focus-visible{outline:5px solid #3b2260}
</style></head><body><svg id="sky" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#7f55d6"/><stop offset=".6" stop-color="#f29bd0"/><stop offset="1" stop-color="#ffe3f1"/></linearGradient></defs><path fill="url(#g)" d="M0 0h1200v900H0z"/><g fill="none" stroke-width="30" opacity=".85">${['#ff5a78','#ff9a3d','#ffd94a','#5bcb7a','#4bb2f0','#a06be8'].map((c,i)=>`<circle cx="600" cy="860" r="${740-i*30}" stroke="${c}"/>`).join('')}</g><g fill="#fff" opacity=".9"><path d="M70 250a40 40 0 0 1 20-76 60 60 0 0 1 112-16 46 46 0 0 1 48 92z"/><path d="M960 190a34 34 0 0 1 14-64 52 52 0 0 1 98-12 40 40 0 0 1 38 76z"/></g><path fill="#8fdc9a" d="M0 790q300-110 640-20t560-40v170H0z"/><path fill="#62c47a" d="M0 850q340-80 700-10t500-30v90H0z"/></svg><h1>Our Games</h1><main>${GAMES.map(g=>`<a href="${g.id}/"><img src="${g.id}.jpg" alt=""><span${g.save?` data-save="${g.save}"`:''}>${g.name}</span></a>`).join('')}</main><button id="up" hidden>New version ready! Tap here</button><p id="st" role="status">Saving games… stay on Wi-Fi</p><script>
document.querySelectorAll('[data-save]').forEach(e=>{try{const n=JSON.parse(localStorage.getItem(e.dataset.save));if(typeof n==='string'&&n.trim())e.textContent=n.trim().slice(0,24)}catch{}});
(async()=>{const st=document.getElementById('st'),up=document.getElementById('up'),sw=navigator.serviceWorker,need=${JSON.stringify(urls)};
const say=(t,c='')=>{st.textContent=t;st.className=c},ready=()=>say('Ready for the plane ✓','ok');
// A new version downloads while the saved one keeps working. Say so, then offer one big button that loads it.
let had=!!sw?.controller,fresh=false;up.onclick=()=>{up.disabled=true;location.reload()};
const watch=w=>{if(!w||!had||fresh)return;say('Getting the new version… stay on Wi-Fi','busy');w.addEventListener('statechange',()=>{if(w.state==='redundant'&&!fresh)ready()})};
try{sw.addEventListener('controllerchange',()=>{if(had){fresh=true;st.hidden=true;up.hidden=false;up.focus({preventScroll:true})}had=true});
const reg=await sw.register('sw.js',{updateViaCache:'none'}).catch(e=>{if(!sw.controller)throw e;return sw.getRegistration()});await sw.ready;try{await navigator.storage.persist()}catch{}
const got=await Promise.all(need.map(u=>caches.match(new URL(u,location.href).href)));if(!got.every(Boolean))throw 0;ready();
reg.addEventListener('updatefound',()=>watch(reg.installing));watch(reg.installing);
const check=()=>{if(!document.hidden&&!fresh)reg.update().catch(()=>{})};document.addEventListener('visibilitychange',check);addEventListener('online',check);check()}catch{if(!fresh)say('Not saved yet. Connect to Wi-Fi and open again')}})()
</script></body></html>`;
const ver=createHash('sha256');for(const k of Object.keys(out).sort())ver.update(k).update(out[k]);
// Everything is saved in one go: if any file fails, the old complete copy stays in use.
out['sw.js']=`const C='our-games-${ver.digest('hex').slice(0,12)}',F=${JSON.stringify(urls)};
self.addEventListener('install',e=>e.waitUntil((async()=>{const got=await Promise.all(F.map(async u=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw Error(u);return[u,new Response(await r.blob(),{headers:{'Content-Type':r.headers.get('Content-Type')||''}})]}));const c=await caches.open(C);await Promise.all(got.map(([u,r])=>c.put(u,r)));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('our-games-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith((async()=>{const u=new URL(e.request.url);u.search=u.hash='';u.pathname=u.pathname.replace(/index\\.html$/,'');const c=await caches.open(C);return await c.match(u.href)||(e.request.mode==='navigate'&&await c.match(u.href+'/'))||fetch(e.request)})())});`;
fs.rmSync(p('docs'),{recursive:true,force:true});for(const[f,d]of Object.entries(out)){fs.mkdirSync(path.dirname(p('docs',f)),{recursive:true});fs.writeFileSync(p('docs',f),d)}
console.log('built',Object.keys(out).length,'files');
