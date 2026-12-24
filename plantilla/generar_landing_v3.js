/* v3 (23/12/2026, La Envía y Abrucena): plano, propuesta de precio o visita, botones flotantes, fotos por número de Inmovilla con aviso de IA,
   vista previa para compartir (og:) y agente en masculino. datos.json: fotos [[n|archivo, rótulo, "ia"?]], foto_pref, planos [[archivo.svg|.jpg, "pb"|"p1"|"p2"|"ps"|"" (sin rótulo)]],
   casa:true (casa, no piso), video_h:true (vídeo horizontal), og_image, agente.m:true (masculino).
   Landing de propiedad en 10 idiomas: seis desde el 23/12/2026 y, desde el 24/12, también italiano, portugués, neerlandés y chino (Rafa).
   Reglas de Rafa (23/12, 14:43): el texto lleva el tono y el enfoque del anuncio de portales; colores de la guía del agente;
   voz de lectura según agente.voz (voz_lectura del MAESTRO: aleatoria, hombre o mujer); siempre con el vídeo de marca.
   Vídeo: video_archivo + video_portada (solo «vista», junto a la página) y video = enlace de YouTube CON marca (público).
   node generar_landing.js <RMI> <modo> <salida.html>
   modo «vista»: fotos junto a la página y recorrido como enlace (vista previa en claude.ai).
   modo «conector»: fotos públicas, sin iframes (landing_create_html de Clientify no los admite).
   modo «importar»: fotos públicas y recorrido/vídeo incrustados («Importar HTML» del editor de Clientify).
   Textos: <RMI>/textos.json, un texto por idioma con el formato de Donna · Estudio:
   titular, subtítulo, bloques «título + salto de línea + texto» y cierre, separados por una línea en blanco. */
const fs=require('fs'),path=require('path');
const [,,rmi,modo='vista',sal]=process.argv,D=path.join(__dirname,rmi);
const lee=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const d=lee(path.join(D,'datos.json')),textos=lee(path.join(D,'textos.json')),UI=lee(path.join(__dirname,'ui.json'));
/* datos.json › ui: rótulos propios de una propiedad (p. ej. un solar no es «la vivienda») */
for(const l in d.ui||{})Object.assign(UI[l],d.ui[l]);
const L=['es','en','de','fr','ru','ar','it','pt','nl','zh'],LOC={es:'es-ES',en:'en-GB',de:'de-DE',fr:'fr-FR',ru:'ru-RU',ar:'en-US',it:'it-IT',pt:'pt-PT',nl:'nl-NL',zh:'zh-CN'};
const e=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=(n,l,o={})=>new Intl.NumberFormat(LOC[l],{useGrouping:'always',...o}).format(n);
const eur=(n,l)=>l==='en'?'€'+num(n,l):l==='nl'?'€ '+num(n,l):l==='zh'?num(n,l)+' 欧元':num(n,l)+' €';
/* El teléfono no se parte entre líneas y en árabe se lee de izquierda a derecha */
const telf=(x,l)=>x.replace(/\(\+34\) ?\d{3} \d{3} \d{3}/g,m=>(l==='ar'?'\u2066':'')+m.replace(/ /g,'\u00a0')+(l==='ar'?'\u2069':''));
function parte(t,l){t=telf(t,l);const P=t.trim().split(/\n\s*\n/);if(P.length<4)throw Error(l+': el texto no tiene titular, subtítulo, bloques y cierre');
 return {ti:P[0].trim(),sub:P[1].trim(),bl:P.slice(2).map(b=>{const i=b.indexOf('\n');if(i<0)throw Error(l+': bloque sin título: '+b.slice(0,40));return [b.slice(0,i).trim(),b.slice(i+1).trim()]})}}
const lujo=d.estilo==='lujo'?require('./estilo_lujo.js'):null; /* datos.json › estilo:"lujo" cambia letra y colores solo en esa casa */
const a=d.agente,c=lujo?lujo.color:a.color,wa=l=>`https://wa.me/34${a.tel}?text=${encodeURIComponent(msg(l))}`;
const msg=l=>UI[l].txtmsg.replace('{ref}',d.ref).replace('{lugar}',d.lugar[l]);
const rasgo=([k,v,x],l)=>{const u=UI[l],m=n=>num(n,l)+(l==='ru'||l==='ar'?(l==='ar'?' م²':' м²'):' m²');
 return [u[k],({m2:m,util:m,terraza:m,parcela:m,piscina:()=>u.privada,garaje:()=>u.incl,comunidad:n=>eur(n,l)}[k]||String)(v)]};
const T={};let nb;
for(const l of L){if(!textos[l])throw Error('Falta el texto en '+l);const p=parte(textos[l],l);nb??=p.bl.length;if(p.bl.length!==nb)throw Error(l+': '+p.bl.length+' bloques y en español hay '+nb);
 T[l]={prop:UI[l].txtprop.replace('{ref}',d.ref).replace('{lugar}',d.lugar[l]),u:{...UI[l],...(d.casa?{tour:UI[l].tourc}:{}),...(a.m?{cargo:UI[l].cargo_m}:{}),preciohint:UI[l].preciohint.replace('{precio}',eur(d.precio,l)),gdpr:UI[l].gdpr.replace('{resp}',l==='es'?a.responsable:(a.responsable||'').replace(' y ',{en:' and ',de:' und ',fr:' et ',ru:' и ',ar:' و ',it:' e ',pt:' e ',nl:' en ',zh:' 与 '}[l]))},...p,lugar:d.lugar[l],precio:eur(d.precio,l),ras:d.rasgos.filter(r=>r[0]!=='consumo'&&r[0]!=='emisiones').map(r=>rasgo(r,l)),fot:d.fotos.slice(1).map(f=>UI[l][f[1]==='terraza'?'fterraza':f[1]]+(f[2]==='ia'?' · '+UI[l].ia:'')),msg:msg(l),enl:wa(l),ag:(a.nl||{})[l]||a.n}}
const foto=(f,i)=>modo==='vista'&&typeof f!=='number'?'fotos/'+f:`https://fotos15.apinmo.com/8930/${d.id_inmovilla}/${d.foto_pref||1}-${typeof f==='number'?f:i+1}.jpg`;
const es=T.es,tel='+34 '+a.tel.replace(/(\d{3})(?=\d)/g,'$1 '),t=(k,v)=>`<span data-t="${k}">${e(v??es.u[k])}</span>`;
const marco=(u,k)=>modo==='importar'?`<div class="mk"><iframe src="${e(u)}" data-tt="${k}" title="${e(es.u[k])}" loading="lazy" allow="fullscreen; gyroscope; accelerometer" allowfullscreen></iframe></div>`:'';
const yt=u=>'https://www.youtube-nocookie.com/embed/'+(String(u).match(/(?:shorts\/|v=|youtu\.be\/|embed\/)([\w-]{11})/)||[])[1];
const vid=modo==='vista'?(d.video_archivo?`<video class="vv" controls playsinline preload="none" poster="${e(d.video_portada)}" src="${e(d.video_archivo)}" data-al="video" aria-label="${e(es.u.video)}"></video>`:'')
 :!d.video?'':/\.mp4$/i.test(d.video)&&modo!=='conector'?`<video class="vv" controls playsinline preload="none" poster="${e(d.video.replace(/\.mp4$/i,'.jpg'))}" src="${e(d.video)}" data-al="video" aria-label="${e(es.u.video)}"></video>`:modo==='importar'?`<div class="vv${d.video_h?" vh":""}"><iframe src="${e(yt(d.video))}" data-tt="video" title="${e(es.u.video)}" loading="lazy" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`:`<a class="bt az" href="${e(d.video)}" target="_blank" rel="noopener">${t('videob')}</a>`;
if(!vid)console.log('AVISO: esta página sale sin vídeo de marca (falta «video» con el enlace de YouTube con marca)');
/* Gastos: las casas de Rafa llevan a su página con contacto (la referencia rellena el mensaje); las de otros agentes, a la general */
const ugas=a.tel==='644106124'?'https://info.rafamartininmobiliaria.es/gastos-e-impuestos?ref='+encodeURIComponent(d.ref):'https://tepuedeinteresar.com/rmi-gastos-impuestos';
const gastos=`<a class="lk" href="${ugas}" target="_blank" rel="noopener">${t('gastos')}</a>`;
/* Dos vídeos (Rafa, 24/12/2026): si la casa tiene PROPIEDAD…CON_MARCA y PROPIEDAD_FOTOS…CON_MARCA, van los dos. datos.json › video2 = enlace de YouTube o .mp4 público (portada: mismo nombre en .jpg) */
const v2=!d.video2||modo==='conector'?'':/\.mp4$/i.test(d.video2)?`<video class="vv" controls playsinline preload="none" poster="${e(d.video2.replace(/\.mp4$/i,'.jpg'))}" src="${e(d.video2)}" data-al="enfotos" aria-label="${e(es.u.enfotos)}"></video>`:`<div class="vv"><iframe src="${e(yt(d.video2))}" data-tt="enfotos" title="${e(es.u.enfotos)}" loading="lazy" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
const fig2=v2?`<figure>${v2}<figcaption data-t="enfotos">${e(es.u.enfotos)}</figcaption></figure>`:'';
const vids=vid&&v2?`<div class="vds"><figure>${vid}<figcaption data-t="envideo">${e(es.u.envideo)}</figcaption></figure>${fig2}</div>`:vid;
/* Etiqueta energética (Rafa, 24/12/2026): dibujo de la etiqueta y solo la letra, sin números. Sin certificado vigente no sale. */
const EE=[['#00a651','A'],['#50b848','B'],['#bfd730','C'],['#fff200','D'],['#fdb913','E'],['#f37021','F'],['#ed1c24','G']];
const letra=k=>{const r=d.rasgos.find(r=>r[0]===k);if(!r)return '';if(!/^[A-G]$/.test(r[1]))throw Error(k+': la letra «'+r[1]+'» no es de la A a la G');return r[1]};
const escala=k=>{const L=letra(k);return L?`<div class="es"><p data-t="${k}">${e(es.u[k])}</p><div class="eb" dir="ltr">${EE.map(([c,x],i)=>`<div aria-hidden="true"><i style="background:${c};width:${34+i*9}%">${x}</i>${x===L?`<b>${x}</b>`:''}</div>`).join('')}</div><span class="oc">${L}</span></div>`:''};
const etiq=letra('consumo')||letra('emisiones')?`<div class="w ee"><h2 data-t="etiq">${e(es.u.etiq)}</h2><div class="ef">${escala('consumo')}${escala('emisiones')}</div></div>`:'';
const cssx=`.rl .ee{padding-bottom:40px}.rl .ee h2{font-size:19px;margin-bottom:14px;border-top:1px solid var(--g);padding-top:14px}.rl .ef{display:flex;flex-wrap:wrap;gap:24px 64px}.rl .es{width:210px;max-width:100%;position:relative}.rl .es p{font-size:14px;color:#4c4d60;margin-bottom:6px}
.rl .eb>div{display:flex;align-items:center;justify-content:space-between;height:19px;margin-bottom:2px}.rl .eb i{font:700 12px/19px Montserrat,Arial,sans-serif;color:#0c0f24;padding-left:7px;height:19px;box-sizing:border-box;clip-path:polygon(0 0,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,0 100%)}
.rl .eb b{position:relative;font:700 20px/30px Montserrat,Arial,sans-serif;height:30px;width:46px;flex:none;box-sizing:border-box;padding-left:12px;text-align:center;color:#fff;background:#0c0f24;clip-path:polygon(12px 0,100% 0,100% 100%,12px 100%,0 50%)}.rl .oc{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.rl .vds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.rl .vds figcaption{padding-top:8px;font-size:15px}.rl .vds .vv{object-fit:cover}.rl .me .dos.dv{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:48px}
@media(max-width:900px){.rl .me .dos.dv{grid-template-columns:minmax(0,1fr);gap:44px}}
@media(max-width:560px){.rl .vds{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:14px}.rl .vds figure{flex:0 0 78%;scroll-snap-align:start}.rl .es{width:calc(50% - 10px);min-width:145px}.rl .ef{gap:20px}}`;
const medios=(vid||d.tour)?`<section class="me"><div class="w${vid&&d.tour?' dos'+(d.video_h?' hh':'')+(vids!==vid?' dv':''):''}">${vid?`<div><h2 data-t="${vids!==vid?'videos':'video'}">${e(es.u[vids!==vid?'videos':'video'])}</h2>${vids}</div>`:''}${d.tour?`<div><h2 data-t="tour">${e(es.u.tour)}</h2>${modo==='importar'?marco(d.tour,'tour'):`<a class="tf" href="${e(d.tour)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${foto(d.fotos[1][0],1)}" alt="" loading="lazy" width="1264" height="841"></a>`}<div class="fila"><a class="bt az" href="${e(d.tour)}" target="_blank" rel="noopener">${t('tourb')}</a></div><p>${gastos}</p></div>`:''}</div></section>`:'';
/* Voz grabada: <RMI>/audio/<idioma>.json {txt: texto leído, t: segundo en que empieza cada trozo} y <idioma>.mp3. Se usa siempre que la haya, porque muchos aparatos no traen
   voz en árabe. Pública: datos.json › audio_base (carpeta https donde está el mp3). Si el texto ha cambiado desde la grabación, no se usa. */
const AUD={};for(const l of L){const f=path.join(D,'audio',l+'.json');if(!fs.existsSync(f))continue;const g=lee(f);
 if(g.txt.trim()!==textos[l].trim()){console.log('AVISO: la voz grabada en '+l+' es de un texto anterior y no se usa: hay que grabarla otra vez');continue}
 if(modo!=='vista'&&!d.audio_base){console.log('AVISO: hay voz grabada en '+l+', pero falta «audio_base» en datos.json y no se usa');continue}
 AUD[l]={s:(modo==='vista'?'audio/':d.audio_base.replace(/\/?$/,'/'))+l+'.mp3',t:g.t}}
const hayIa=d.fotos.some(f=>f[2]==='ia');
const planos=(d.planos||[]).length?`<section class="pl"><div class="w"><h2 data-t="plano">${e(es.u.plano)}</h2><div class="pls">${d.planos.map(p=>`<figure><img src="data:image/${/\.jpe?g$/i.test(p[0])?"jpeg":"svg+xml"};base64,${fs.readFileSync(path.join(D,p[0])).toString('base64')}" alt="" loading="lazy">${p[1]?`<figcaption data-t="${p[1]}">${e(es.u[p[1]])}</figcaption>`:""}</figure>`).join('')}</div><p class="no" data-t="planoav">${e(es.u.planoav)}</p></div></section>`:'';
const logo=fs.readFileSync(path.join(__dirname,'../../agentes/marca/agencias/exp/EXP_LOGO_BLANCO.svg'),'utf8').replace(/<\?xml[^>]*>\s*/,'').replace(/<defs>[\s\S]*?<\/defs>/,'').replace(/ id="[^"]*"/g,'').replace(/ xmlns:c2pa="[^"]*"/,'').replace(/<metadata>[\s\S]*?<\/metadata>/g,'').replace(/ class="[^"]*"/g,'').replace('<svg','<svg class="lg" fill="currentColor" role="img" aria-label="eXp"');
/* Foto del agente (Rafa, 23/12): retratos/<teléfono>.jpg, 400x400, va dentro de la página, a la izquierda del nombre y de los botones de contacto */
const fr=path.join(__dirname,'retratos',a.tel+'.jpg');if(!fs.existsSync(fr))console.log('AVISO: falta la foto del agente en retratos/'+a.tel+'.jpg y la página sale sin ella');
const retrato=fs.existsSync(fr)?`<img class="ret" src="data:image/jpeg;base64,${fs.readFileSync(fr).toString('base64')}" alt="${e(a.n)}" width="160" height="160">`:'';
const css=`.rl,.rl *{box-sizing:border-box}
.rl{--o:${c.oscuro};--c:${c.claro};--c2:${c.cierre};--a:${c.accion};--g:${c.acento};--s:${c.suave};margin:0;background:var(--c);color:var(--o);font:400 17px/1.65 Montserrat,Arial,sans-serif;overflow-x:clip}
.rl[lang=ar]{font-family:Cairo,Montserrat,Arial,sans-serif;font-size:18px}
.rl h1,.rl h2,.rl p,.rl dl,.rl dd,.rl figure{margin:0}.rl h1,.rl h2{font-weight:700;line-height:1.15;text-wrap:balance}
.rl[lang=ar] h1,.rl[lang=ar] h2{line-height:1.4}
.rl img{display:block;max-width:100%}.rl a{color:inherit}.rl [hidden]{display:none!important}
.rl .w{max-width:1180px;margin:0 auto;padding:0 20px}
.rl .top{position:sticky;top:0;z-index:20;background:var(--c);color:var(--o);border-bottom:3px solid var(--g)}
.rl .top .w{display:flex;align-items:center;gap:10px;min-height:64px}.rl .lg{height:38px;width:auto;margin-inline-end:auto;flex:none}
.rl button,.rl select,.rl .bt{font-family:inherit;font-size:16px;line-height:1.2;font-weight:600;min-height:44px;padding:10px 16px;border:1px solid transparent;border-radius:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:9px;text-decoration:none}
.rl select{background:#fff;color:var(--o);border-color:var(--o);padding:8px 10px;max-width:150px}
.rl .oro{background:var(--g);color:var(--o)}.rl .bd{background:transparent;color:var(--o);border-color:var(--o)}.rl .az{background:var(--a);color:#fff}
.rl :focus-visible{outline:3px solid var(--a);outline-offset:2px}
.rl svg.i{width:20px;height:20px;flex:none;fill:currentColor}
.rl .av{background:var(--c2);padding:10px 20px;text-align:center;font-size:15px}
.rl .hero{background:var(--c)}.rl .hero .g{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);max-width:1500px;margin:0 auto}
.rl .hero .tx{padding:56px 48px;display:flex;flex-direction:column;justify-content:center;gap:18px}
.rl .hero img{width:100%;height:100%;min-height:480px;max-height:680px;object-fit:cover}
.rl h1{font-size:clamp(30px,3.6vw,48px)}.rl .hero .sub{font-size:18px;}
.rl .pr{width:fit-content;padding-bottom:6px;margin-bottom:8px;border-bottom:4px solid var(--g);font-size:34px;font-weight:700;line-height:1.1}.rl .lk{font-size:15px;text-underline-offset:4px}
.rl .fila{display:flex;flex-wrap:wrap;gap:10px}
.rl .rf{background:var(--c2)}.rl .ras{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:22px 24px;padding-top:40px;padding-bottom:40px}
.rl .ras>div{border-top:1px solid var(--g);padding-top:10px}.rl dt{font-size:14px;color:#4c4d60}.rl dd{font-weight:700;font-size:19px;line-height:1.35}
.rl .bls{display:grid;grid-template-columns:repeat(${nb===5?2:3},minmax(0,1fr));gap:40px;padding-top:56px;padding-bottom:64px}
.rl .bls h2{font-size:25px;margin-bottom:12px}
.rl .ley{background:linear-gradient(var(--g),var(--g)) no-repeat 0 0/100% 4px;padding-top:12px}
.rl .fo{background:var(--s);padding:56px 0}.rl .fo h2,.rl .me h2{font-size:32px}
.rl .fh{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:20px}
.rl .fh .fila{flex:none;flex-wrap:nowrap}.rl .fh .fila button{flex:none;background:var(--o);color:#fff;width:48px;padding:0;font-size:24px}.rl[dir=rtl] .fh button{transform:scaleX(-1)}
.rl .car{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:thin}
.rl .car figure{flex:0 0 min(78%,720px);scroll-snap-align:start}.rl .car img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover}.rl .car figcaption{padding:8px 0;font-size:15px}
.rl .me{padding:56px 0}.rl .me h2{margin-bottom:18px}.rl .me .dos{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:64px;align-items:start}.rl .me p{margin-top:14px}
.rl .vv{display:block;width:100%;max-width:340px;aspect-ratio:9/16;background:var(--o)}.rl .vv iframe{width:100%;height:100%;border:0;display:block}.rl .tf{display:block;margin-bottom:16px}.rl .tf img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover}
.rl .mk{aspect-ratio:16/9;background:var(--o);margin-bottom:12px}.rl .mk iframe{width:100%;height:100%;border:0;display:block}
.rl .vh{max-width:none;aspect-ratio:16/9}.rl .me .dos.hh{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:40px}
.rl .no{font-size:14px;margin-top:14px;color:#4c4d60}.rl .pl{padding:56px 0;background:var(--c)}.rl .fl.tap{display:none}.rl .pl h2{font-size:32px;margin-bottom:20px}.rl .pls{display:grid;grid-template-columns:repeat(${Math.min((d.planos||[]).length||1,3)},minmax(0,1fr));gap:28px;align-items:end}.rl .pls img{width:100%;height:auto;max-height:${(d.planos||[]).length===1?680:460}px;object-fit:contain}.rl .pls figcaption{padding-top:10px;font-weight:600;text-align:center}
.rl .qu{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px}.rl form .qu label{display:flex;align-items:center;gap:9px;padding:11px 12px;border:1px solid #8b8a92;cursor:pointer}.rl form .qu input{width:18px;height:18px;min-height:0;margin:0;flex:none;accent-color:var(--a)}.rl form .qu label:has(:checked){border-color:var(--a);background:var(--c2)}.rl form small{font-weight:400;font-size:14px;color:#4c4d60}
.rl .fl{position:fixed;z-index:30;inset-inline-end:20px;bottom:20px;width:min(330px,calc(100vw - 24px));background:#fff;border:1px solid var(--s);border-top:3px solid var(--g);box-shadow:0 8px 28px #0003;padding:14px 16px}.rl .fl p{font-size:15px;margin:0 28px 10px 0}.rl[dir=rtl] .fl p{margin:0 0 10px 28px}.rl .fl .fila{gap:8px}.rl .fl .bt{padding:9px 12px;font-size:15px;flex:1 1 auto}.rl .fl .ce{position:absolute;top:2px;inset-inline-end:2px;min-height:40px;width:40px;padding:0;background:none;color:var(--o);font-size:22px;font-weight:400}
.rl .fin{background:var(--c2);border-top:3px solid var(--g)}.rl .fin .w{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px;padding-top:64px;padding-bottom:64px}
.rl .fin h2{font-size:34px;margin-bottom:14px}.rl .fin .ley{background-position:0 0}.rl .ret{grid-area:f;border-radius:50%;width:160px;height:160px;object-fit:cover;background:#fff;border:3px solid var(--g)}
.rl .ag{display:grid;grid-template:'n' auto 'b' auto/minmax(0,1fr);gap:14px 18px;margin-top:28px}.rl .ag:has(.ret){grid-template:'f n' 1fr 'f b' 1fr/auto minmax(0,1fr)}.rl .agn{grid-area:n;align-self:end}.rl .ag .fila{grid-area:b;align-self:start}.rl .ag b{display:block;font-size:19px}
.rl form{background:#fff;color:var(--o);padding:28px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-content:start}
.rl form label{font-size:15px;font-weight:600;display:grid;gap:5px}.rl form .an{grid-column:1/-1}
.rl form input,.rl form textarea{font-family:inherit;font-size:16px;line-height:1.4;font-weight:400;width:100%;min-height:46px;padding:10px 12px;border:1px solid #8b8a92;border-radius:2px;background:#fff;color:var(--o)}
.rl form .gd{grid-template-columns:22px minmax(0,1fr);font-weight:400;font-size:14px;line-height:1.5;gap:10px}.rl form .gd input{width:22px;height:22px;min-height:0;margin:0;accent-color:var(--a)}
.rl form button{grid-column:1/-1;min-height:52px}
.rl .pie{background:var(--o);color:#ffffffb8;font-size:14px;border-top:1px solid #ffffff2e}.rl .pie .w{padding-top:18px;padding-bottom:22px}
@media(max-width:900px){.rl .hero .g,.rl .bls,.rl .fin .w{grid-template-columns:minmax(0,1fr)}.rl .hero .ft{order:-1}.rl .hero img{min-height:0;height:auto;aspect-ratio:3/2}.rl .hero .tx{padding:28px 20px 36px}.rl .ras{grid-template-columns:repeat(2,minmax(0,1fr))}.rl .bls{gap:32px;padding-top:40px;padding-bottom:48px}.rl .me .dos{grid-template-columns:minmax(0,1fr);gap:44px}.rl .vv{margin:0 auto}.rl .fin .w{gap:32px;padding-top:44px;padding-bottom:44px}}
@media(max-width:900px){.rl .pls,.rl .me .dos.hh{grid-template-columns:minmax(0,1fr)}.rl .fl{inset:auto 0 0 0;width:100%;padding:8px 10px calc(8px + env(safe-area-inset-bottom));border-width:2px 0 0}.rl .fl p,.rl .fl .ce{display:none}.rl .fl .fila{flex-wrap:nowrap}.rl .fl .bt{padding:8px 6px;font-size:14px;text-align:center}.rl .pie .w{padding-bottom:84px}}
@media(max-width:560px){.rl .ag:has(.ret){grid-template:'f n' auto 'b b' auto/auto minmax(0,1fr);gap:18px 16px}.rl .ret{width:116px;height:116px}.rl .agn{align-self:center}}
@media(max-width:480px){.rl .qu{grid-template-columns:1fr}.rl .top .w{padding:0 12px;gap:8px}.rl .lg{height:30px}.rl .top button{padding:10px 12px}.rl .top select{max-width:118px}.rl form{grid-template-columns:minmax(0,1fr);padding:20px}.rl .fila .bt,.rl .fila button{flex:1 1 auto}.rl .car figure{flex-basis:88%}}`;
const io='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.500 3A4.500 4.500 0 0 0 14 8v8a4.500 4.500 0 0 0 2.500-4zM14 3.200v2.100a7 7 0 0 1 0 13.400v2.100a9 9 0 0 0 0-17.600z"/></svg>';
const js=`(function(){
var T=${JSON.stringify(T).replace(/</g,'\\u003c')};
var R=document.querySelector('.rl');if(!R||R.__v3)return;R.__v3=1;
var L=${JSON.stringify(L)},act='en';
var BCP={es:'es-ES',en:'en-GB',de:'de-DE',fr:'fr-FR',ru:'ru-RU',ar:'ar-SA',it:'it-IT',pt:'pt-PT',nl:'nl-NL',zh:'zh-CN'};
var M2={es:'metros cuadrados',en:'square metres',de:'Quadratmeter',fr:'mètres carrés',ru:'квадратных метров',ar:'متر مربع',it:'metri quadrati',pt:'metros quadrados',nl:'vierkante meter',zh:'平方米'};
var EUR={es:'euros',en:'euros',de:'Euro',fr:'euros',ru:'евро',ar:'يورو',it:'euro',pt:'euros',nl:'euro',zh:'欧元'};
/* Una página ya publicada gana idiomas cambiando solo este script: aquí se añaden al desplegable los que falten */
L.forEach(function(l){var s=R.querySelector('select');if(s.querySelector('option[value='+l+']'))return;var o=document.createElement('option');o.value=o.lang=l;o.textContent=T[l].u.nom;s.appendChild(o)});
function q(s){return R.querySelector(s)}
/* En una página publicada antes del 24/12/2026 este script pone la etiqueta energética y el segundo vídeo, sin volver a importar el diseño */
(function(){var EQ=${JSON.stringify(etiq).replace(/</g,'\\u003c')},F2=${JSON.stringify(fig2).replace(/</g,'\\u003c')},CX=${JSON.stringify(cssx).replace(/</g,'\\u003c')},c=[].slice.call(R.querySelectorAll('[data-r]')),n=T.es.ras.length,V1=${JSON.stringify(modo==='importar'?vid:'').replace(/</g,'\\u003c')},K1=${JSON.stringify(/\.mp4$/i.test(d.video||'')?d.video:yt(d.video||''))},a1=q('.me .vv');
 /* Si el primer vídeo de la página no es el de datos.json (p. ej. se borró de YouTube), se cambia */
 if(V1&&a1){var m1=a1.querySelector('iframe')||a1;if(m1.getAttribute('src')!==K1){a1.insertAdjacentHTML('afterend',V1);a1.remove()}}
 c.slice(n).forEach(function(x){x.remove()});
 var pe=EQ&&!q('.ee')&&q('.rf'),v=F2&&!q('.vds')&&q('.me .vv');
 if(pe||v){var s=document.createElement('style');s.textContent=CX;R.appendChild(s)}
 if(pe)pe.insertAdjacentHTML('beforeend',EQ);
 if(v){var p=v.parentElement,d=document.createElement('div');d.className='vds';d.innerHTML='<figure><figcaption data-t="envideo"></figcaption></figure>'.replace(/</g,'<')+F2;p.insertBefore(d,v);d.firstChild.insertBefore(v,d.firstChild.firstChild);
  var h=p.querySelector('h2');if(h)h.setAttribute('data-t','videos');p.parentElement.classList.add('dv')}})();function qa(s){return [].slice.call(R.querySelectorAll(s))}
/* Idioma (Rafa, 24/12/2026): siempre se abre en inglés, diga lo que diga el navegador. Solo lo cambian el selector o un enlace con ?lang= (p. ej. ?lang=es) */
function elige(){var m=/[?&]lang=([a-z]{2})/i.exec(location.search);return m&&T[m[1].toLowerCase()]?m[1].toLowerCase():'en'}
function pon(l){para();act=l;var t=T[l],u=t.u;R.lang=l;R.dir=l==='ar'?'rtl':'ltr';R.style.fontFamily=l==='zh'?'Montserrat,"PingFang SC","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",sans-serif':'';document.documentElement.lang=l;document.title=t.ti;
 qa('[data-t]').forEach(function(x){var k=x.getAttribute('data-t');x.textContent=t[k]!==undefined?t[k]:u[k]});
 qa('[data-tt]').forEach(function(x){x.title=u[x.getAttribute('data-tt')]});
 qa('[data-al]').forEach(function(x){x.setAttribute('aria-label',u[x.getAttribute('data-al')])});
 qa('[data-r]').forEach(function(x,i){x.querySelector('dt').textContent=t.ras[i][0];x.querySelector('dd').textContent=t.ras[i][1]});
 qa('[data-b]').forEach(function(x,i){x.querySelector('h2').textContent=t.bl[i][0];x.querySelector('p').textContent=t.bl[i][1]});
 qa('[data-f]').forEach(function(x,i){x.querySelector('img').alt=t.fot[i];x.querySelector('figcaption').textContent=t.fot[i]});
 qa('[data-wa]').forEach(function(x){x.href=t.enl});texto();
 q('select').value=l;avisa('');pinta();cabe()}
/* El titular se achica si una palabra larga (alemán, ruso) no cabe en su columna */
function cabe(){var h=q('h1');h.style.fontSize='';if(h.scrollWidth>h.clientWidth)h.style.fontSize=Math.floor(parseFloat(getComputedStyle(h).fontSize)*h.clientWidth/h.scrollWidth*10)/10+'px'}
/* Visita o propuesta: el importe va dentro del mensaje, que es el campo que guarda Clientify */
function texto(){var t=T[act],f=q('form'),pr=!!q('[data-q=propon]').checked,c=q('[data-imp]'),v=c.value.trim(),n=pr?t.prop+(v?v+(/€|eur/i.test(v)?'':' €'):''):t.msg,m=q('textarea[name=message]'),prev=m.getAttribute('data-auto');
 if(!m.value||m.value===prev||prev===null)m.value=n;else if(pr&&v&&prev&&m.value.indexOf(prev)===0)m.value=n+m.value.slice(prev.length);m.setAttribute('data-auto',n);
 q('[data-caja]').hidden=!pr;c.required=pr;var b=f.querySelector('button[type=submit] span')||f.querySelector('button[type=submit]');b.textContent=pr?t.u.enviarp:t.u.enviar}
function quiere(p){var x=q(p?'[data-q=propon]':'[data-q=qvisita]');qa('[data-q]').forEach(function(y){y.checked=y===x});texto();q('#visita form').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}
var AU=${JSON.stringify(AUD)},au=null;
/* Voz: la grabada (AU) si la hay; si no, la del propio navegador, sin descargas. La pausa guarda el trozo y sigue desde él, porque en Android la pausa nativa corta la lectura. */
var S=window.speechSynthesis,st='',tr=[],pos=0,vez=0,voz=null,utt=null;
function avisa(x){var a=q('.av');a.textContent=x;a.hidden=!x}
function pinta(){var u=T[act].u;qa('[data-oir]').forEach(function(b){b.hidden=!S&&!AU[act];b.querySelector('span').textContent=st==='lee'?u.pausa:st==='pausa'?u.seguir:u.oir});qa('[data-parar]').forEach(function(b){b.hidden=!st});
 qa('.ley').forEach(function(x){x.classList.remove('ley')});if(st&&tr[pos]&&tr[pos].e)tr[pos].e.classList.add('ley')}
function dice(x,l){return x.replace(/[\\u2066\\u2069]/g,'').replace(/€\\s?([\\d.,]*\\d)/g,'$1 '+EUR[l]).replace(/€/g,EUR[l]).replace(/(m|м|م)²/g,M2[l]).replace(/(\\d)[\\u00a0\\u202f ](?=\\d{3}\\s*(евро|euros))/g,'$1').replace(/;/g,'.')}
function trozos(){var t=T[act],o=[],mete=function(x,el){dice(x,act).replace(/([.!?؟])\\s+/g,'$1\\n').replace(/([。！？])/g,'$1\\n').split('\\n').forEach(function(f){f=f.trim();while(f.length>200){var c=f.lastIndexOf(' ',200);if(c<1)c=Math.max(f.lastIndexOf('，',199),f.lastIndexOf('、',199))+1||200;o.push({t:f.slice(0,c),e:el});f=f.slice(c).trim()}if(/[^\\s.,;:!?]/.test(f))o.push({t:f,e:el})})};
 mete(t.ti,q('h1'));mete(t.sub,q('.sub'));qa('[data-b]').forEach(function(x,i){mete(t.bl[i][0],x);mete(t.bl[i][1],x)});return o}
/* Qué voz: el navegador no dice si es de hombre o de mujer, así que se deduce del nombre. Si no hay del tipo pedido, lee con la que haya (más grave si se pidió de hombre). */
var VOZ=${JSON.stringify(a.voz||'aleatoria')},tono=1;
var HOM=/\\b(pablo|[aá]lvaro|ra[uú]l|jorge|juan|diego|carlos|dar[ií]o|el[ií]as|sa[uú]l|teo|arnau|gonzalo|enrique|david|mark|george|ryan|guy|daniel|alex|fred|thomas|james|william|christopher|eric|roger|steffan|andrew|brian|arthur|oliver|aaron|gordon|liam|connor|stefan|conrad|killian|florian|markus|martin|yannick|viktor|jonas|paul|henri|claude|guillaume|r[eé]my|nicolas|antoine|jean|jacques|pavel|dmitry|yuri|maxim|naayf|hamed|shakir|maged|majed|tarik|fahed|hamdan|taim|bassel|moaz|rami|laith|eddy|reed|rocko|cosimo|giuseppe|benigno|calimero|cataldo|gianni|lisandro|rinaldo|duarte|crist[oó]v[aã]o|joaquim|maarten|frank|xander|ruben|kangkang|yunxi|yunyang|yunjian|yunxia|male|hombre)\\b/i;
var MUJ=/\\b(helena|laura|elvira|sabina|luc[ií]a|m[oó]nica|paulina|marisol|abril|ximena|hazel|susan|zira|sonia|libby|maisie|jenny|aria|ava|emma|michelle|samantha|kate|serena|martha|karen|moira|hedda|katja|anna|petra|amala|seraphina|louisa|hortense|julie|denise|eloise|vivienne|am[eé]lie|audrey|aur[eé]lie|marie|irina|svetlana|dariya|milena|katya|hoda|salma|zariyah|laila|mariam|fatima|layla|sandy|shelley|flo|elsa|isabella|alice|federica|fabiola|fiamma|fernanda|raquel|joana|catarina|in[eê]s|francisca|colette|fenna|ellen|claire|xiaoxiao|xiaoyi|xiaohan|huihui|yaoyao|tingting|ting-ting|meijia|female|mujer)\\b/i;
function sexo(v){var n=v.name.replace(/multilingual/i,'');return MUJ.test(n)?'mujer':HOM.test(n)?'hombre':/^google/i.test(n)?'mujer':''}
function busca(){var V=S.getVoices(),l=act,C=V.filter(function(v){return v.lang.toLowerCase().split(/[-_]/)[0]===l});
 /* chino: mandarín y no cantonés; portugués: el de Portugal si lo hay */
 if(l==='zh'||l==='pt'){var X0=C.filter(function(v){return v.lang.replace('_','-')===BCP[l]});if(X0.length)C=X0}
 function buenas(X){var B=X.filter(function(v){return /natural|google|premium|enhanced/i.test(v.name)});if(!B.length)B=X.filter(function(v){return v.lang.replace('_','-')===BCP[l]});return B.length?B:X}
 if(VOZ==='aleatoria'){var B=buenas(C);return {hay:V.length,p:1,v:B[Math.floor(Math.random()*B.length)]||null}}
 var P=C.filter(function(v){return sexo(v)===VOZ}),D=C.filter(function(v){return !sexo(v)}),v=buenas(P)[0]||buenas(D)[0]||buenas(C)[0]||null;
 return {hay:V.length,p:VOZ==='hombre'&&!P.length?.75:1,v:v}}
function lee(){var n=++vez;if(pos>=tr.length){para();return}st='lee';pinta();var u=utt=new SpeechSynthesisUtterance(tr[pos].t);u.lang=voz?voz.lang:BCP[act];if(voz)u.voice=voz;u.pitch=tono;
 u.onend=function(){if(n!==vez)return;pos++;lee()};u.onerror=function(){if(n!==vez)return;para();avisa(T[act].u.errvoz)};S.speak(u)}
function suena(){var n=++vez,G=AU[act];st='lee';if(!au){au=new Audio(G.s);tr=trozos();pos=0}pinta();
 function cae(){if(n!==vez)return;delete AU[act];para();if(S)oye();else avisa(T[act].u.errvoz)}
 au.onended=function(){if(n===vez)para()};au.onerror=cae;
 au.ontimeupdate=function(){if(n!==vez)return;var i=G.t.length-1;while(i>0&&G.t[i]>au.currentTime)i--;if(i!==pos){pos=i;pinta()}};
 var z=au.play();if(z&&z.catch)z.catch(cae)}
function para(){vez++;st='';pos=0;if(au){au.pause();au=null}if(S)S.cancel();if(R.lang)pinta()}
function oye(){avisa('');if(st==='lee'){vez++;st='pausa';if(au)au.pause();else S.cancel();pinta();return}if(st==='pausa'){if(au)suena();else lee();return}
 if(AU[act]){if(S)S.cancel();suena();return}
 var b=busca();if(b.hay&&!b.v){avisa(T[act].u.sinvoz);return}voz=b.v;tono=b.p;tr=trozos();pos=0;S.cancel();lee()}
if(S)S.getVoices();
R.addEventListener('click',function(ev){var z=ev.target.closest('[data-quiere]');if(z){ev.preventDefault();quiere(z.getAttribute('data-quiere')==='precio');return}var b=ev.target.closest('button');if(!b)return;if(b.hasAttribute('data-cierra')){q('.fl').hidden=true;return}if(b.hasAttribute('data-oir'))oye();else if(b.hasAttribute('data-parar'))para();
 else if(b.hasAttribute('data-ir')){var c=q('.car'),f=c.querySelector('figure');c.scrollBy({left:(R.dir==='rtl'?-1:1)*(+b.getAttribute('data-ir'))*(f.offsetWidth+14),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
q('select').addEventListener('change',function(){pon(this.value)});
/* Los botones flotantes se quitan al llegar al formulario, que tapaban el mensaje */
if('IntersectionObserver' in window)new IntersectionObserver(function(v){q('.fl').classList.toggle('tap',v[v.length-1].isIntersecting)}).observe(q('#visita form'));
qa('[data-q]').forEach(function(x){x.addEventListener('change',function(){qa('[data-q]').forEach(function(y){y.checked=y===x});texto()})});q('[data-imp]').addEventListener('input',texto);
addEventListener('pagehide',function(){if(au)au.pause();if(S)S.cancel()});
pon(elige());addEventListener('resize',cabe);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(cabe);
})();`;
const cam=(n,k,ty,req,ac,an='')=>`<label${an}>${t(k)}<input name="${n}" type="${ty}" autocomplete="${ac}"${req?' required':''}></label>`;
const oir=(cl)=>`<button type="button" class="${cl}" data-oir>${io}<span>${e(es.u.oir)}</span></button><button type="button" class="bd" data-parar hidden>${t('parar')}</button>`;
const html=`<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(es.ti)}</title>
${modo==='vista'?'<meta name="claude:search" content="Vista previa de una landing de vivienda en diez idiomas, con selector de idioma, botón para escuchar el texto, fotos, datos de la casa y formulario de visita. Página de anuncio inmobiliario, multilingüe.">':''}
<meta name="description" content="${e(es.sub)}"><meta property="og:type" content="website"><meta property="og:title" content="${e(d.og_titulo||es.ti)}"><meta property="og:description" content="${e(d.og_desc||es.sub)}">${d.og_image?`<meta property="og:image" content="${e(d.og_image)}">`:''}
<link rel="stylesheet" href="${lujo?lujo.fuentes:'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&family=Montserrat:wght@400;600;700&display=swap'}">
<style>body{margin:0}
${css}
${cssx}${d.portada&&d.portada.ia?`.rl .hero .ft{position:relative}.rl .hero .iah{position:absolute;inset-inline-start:14px;bottom:14px;background:#080a14cc;color:#fff;font-size:14px;font-weight:600;line-height:1.3;padding:6px 11px}.rl .iah::first-letter{text-transform:uppercase}`:''}${lujo?lujo.css:''}</style></head><body><div class="rl" lang="es" dir="ltr">
<div class="top"><div class="w">${logo}<select data-al="idioma" aria-label="${e(es.u.idioma)}">${L.map(l=>`<option value="${l}" lang="${l}">${UI[l].nom}</option>`).join('')}</select>${oir('oro')}</div></div>
<div class="av" role="status" hidden></div>
<section class="hero"><div class="g"><div class="tx"><h1 data-t="ti">${e(es.ti)}</h1><p class="sub" data-t="sub">${e(es.sub)}</p><div><p class="pr" data-t="precio">${e(es.precio)}</p>${gastos}</div><div class="fila"><a class="bt oro" href="#visita" data-quiere="visita">${t('visita')}</a><a class="bt az" href="#visita" data-quiere="precio">${t('propon')}</a><a class="bt bd" data-wa href="${e(es.enl)}" target="_blank" rel="noopener">${t('wa')}</a></div></div><div class="ft">${d.portada?`<img src="${e(d.portada.src)}" alt="" width="${d.portada.w}" height="${d.portada.h}">${d.portada.ia?`<span class="iah" data-t="ia">${e(es.u.ia)}</span>`:''}`:`<img src="${foto(d.fotos[0][0],0)}" alt="" width="1264" height="841">`}</div></div></section>
<div class="rf"><dl class="w ras">${es.ras.map(r=>`<div data-r><dt>${e(r[0])}</dt><dd>${e(r[1])}</dd></div>`).join('')}</dl>${etiq}</div>
<section class="w bls">${es.bl.slice(0,-1).map(b=>`<div data-b><h2>${e(b[0])}</h2><p>${e(b[1])}</p></div>`).join('')}</section>
<section class="fo"><div class="w"><div class="fh"><h2 data-t="fotos">${e(es.u.fotos)}</h2><div class="fila"><button type="button" data-ir="-1" data-al="ant" aria-label="${e(es.u.ant)}">‹</button><button type="button" data-ir="1" data-al="sig" aria-label="${e(es.u.sig)}">›</button></div></div><div class="car" tabindex="0">${d.fotos.slice(1).map((f,i)=>`<figure data-f><img src="${foto(f[0],i+1)}" alt="${e(es.fot[i])}" width="1264" height="841"${i>1?' loading="lazy"':''}><figcaption>${e(es.fot[i])}</figcaption></figure>`).join('')}</div>${hayIa?`<p class="no" data-t="iaav">${e(es.u.iaav)}</p>`:''}</div></section>
${medios}
${planos}
<section class="fin" id="visita"><div class="w"><div><div data-b><h2>${e(es.bl.at(-1)[0])}</h2><p>${e(es.bl.at(-1)[1])}</p></div><div class="ag">${retrato}<div class="agn"><b data-t="ag">${e(es.ag)}</b><span data-t="cargo">${e(es.u.cargo)}</span></div><div class="fila"><a class="bt oro" data-wa href="${e(es.enl)}" target="_blank" rel="noopener">${t('wa')}</a><a class="bt bd" href="tel:+34${a.tel}">${t('llamar')} <bdi dir="ltr">${tel}</bdi></a></div></div></div>
<form><div class="qu"><label><input type="radio" data-q="qvisita" checked>${t('qvisita')}</label><label><input type="radio" data-q="propon">${t('qpropon')}</label></div><label class="an" data-caja hidden>${t('tuprecio')}<input type="text" inputmode="numeric" autocomplete="off" data-imp><small data-t="preciohint">${e(es.u.preciohint)}</small></label>${cam('first_name','nombre','text',1,'given-name')}${cam('last_name','apellidos','text',1,'family-name')}${cam('email','email','email',1,'email')}${cam('phone','tel','tel',0,'tel')}<label class="an">${t('mensaje')}<textarea name="message" rows="5">${e(es.msg)}</textarea></label><label class="an gd"><input type="checkbox" name="gdpr_acceptance" value="1" required>${t('gdpr',es.u.gdpr)}</label><button type="submit" class="az">${t('enviar')}</button></form></div></section>
<div class="fl"><button type="button" class="ce" data-cierra data-al="cerrar" aria-label="${e(es.u.cerrar)}">×</button><p data-t="hola">${e(es.u.hola)}</p><div class="fila"><a class="bt oro" data-wa href="${e(es.enl)}" target="_blank" rel="noopener">${t('wa')}</a><a class="bt az" href="#visita" data-quiere="precio">${t('propon')}</a><a class="bt bd" href="#visita" data-quiere="visita">${t('visita')}</a></div></div>
<div class="pie"><div class="w">${t('refe')} <bdi>${e(d.ref)}</bdi> · ${t('lugar',es.lugar)}</div></div>
<script>${js}</script>${modo==='vista'?`<script>document.querySelector('.rl form').addEventListener('submit',function(ev){ev.preventDefault();this.querySelector('button').textContent='Vista previa: aquí no se envía'})</script>`:''}</div></body></html>`;
fs.writeFileSync(sal,html);
// Clientify borra el <script> del cuerpo al importar: este archivo se pega en Características › Scripts personalizados
if(modo==='importar')fs.writeFileSync(sal.replace(/\.html$/,'')+'.script.html','<script>'+js.replace(/^\(function\(\)\{/,'(function(){function va(){').replace(/\}\)\(\);\s*$/,'}\nif(document.readyState==="loading")document.addEventListener("DOMContentLoaded",va);else va()})();')+'</script>');console.log(modo,html.length,'bytes ·',L.map(l=>l+' '+textos[l].length).join(' · '));
