/* Tres propuestas de estilo para la landing v3 (Rafa, 23/12/2026: «más elegantes, no sé si por la letra»).
   Cada una es una capa de CSS sobre la plantilla: los colores siguen saliendo de datos.json › agente.color, así que valen para cualquier agente. */
const base=`
.rl{--ti:Georgia,serif;--tx:Arial,sans-serif;--ln:color-mix(in srgb,var(--o) 16%,transparent);background:#fff;font-family:var(--tx);font-weight:400}
.rl[lang=ar]{font-family:var(--txa)}.rl button,.rl select,.rl .bt,.rl form input,.rl form textarea{font-family:inherit}
.rl h1,.rl h2,.rl .pr,.rl dd{font-family:var(--ti);font-weight:var(--pe)}.rl[lang=ar] :is(h1,h2,.pr,dd){font-family:var(--tia);letter-spacing:0;line-height:1.5}
.rl .top{background:#fff;border-bottom:1px solid var(--ln)}.rl .top .oro{background:none;color:var(--o);border-color:transparent}
.rl .lg{height:32px}.rl select{border-color:transparent;background:transparent;font-weight:400}.rl .top button{font-weight:400}
.rl .bt,.rl form button{font-weight:500;padding:13px 26px;min-height:50px}
.rl .hero .bt{border:0}.rl .hero .bt.oro,.rl .fl .oro,.rl .ag .oro{background:var(--a);color:#fff}
.rl .hero .bt:not(.oro){background:none;color:inherit;padding:13px 4px;margin-inline-start:18px;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:7px}
.rl .pr{border:0;padding:0;margin:0 0 4px}
.rl .rf{background:#fff}.rl .ras{grid-template-columns:repeat(4,minmax(0,1fr));gap:0 32px;padding-top:24px;padding-bottom:72px}
.rl .ras>div{border-top:1px solid var(--ln);padding:18px 0 22px;display:flex;flex-direction:column-reverse;justify-content:flex-end;gap:2px}.rl .ras>div:last-child{grid-column:span 2}
.rl dt{font-size:15px}.rl dd{font-size:34px;line-height:1.15}.rl .ras>div:nth-last-child(-n+2) dd{font-size:22px;line-height:1.5}
.rl .bls{gap:64px 88px;padding-top:88px;padding-bottom:96px}.rl .bls h2{font-size:32px;margin-bottom:14px}.rl .bls p{max-width:62ch}
.rl .fo,.rl .me,.rl .pl{padding:88px 0}.rl .fo{background:var(--c)}.rl .fo h2,.rl .me h2,.rl .pl h2,.rl .fin h2{font-size:42px}.rl .pl{background:#fff}
.rl .fh .fila button{background:none;color:var(--o);border:1px solid var(--ln);border-radius:50%;font-weight:400}
.rl .fin{background:var(--c);border:0}.rl .fin .w{padding-top:96px;padding-bottom:96px}.rl .ret{border:0}.rl .ag b{font-weight:500}
.rl form{padding:36px}.rl form label{font-weight:500}.rl form input,.rl form textarea{border:1px solid color-mix(in srgb,var(--o) 45%,#fff);border-radius:0}
.rl .ley{background:linear-gradient(var(--g),var(--g)) no-repeat 0 0/64px 2px}
@media(min-width:901px){.rl .fl{display:none}}
@media(max-width:900px){.rl .ras{grid-template-columns:repeat(2,minmax(0,1fr));padding-bottom:40px}.rl dd{font-size:30px}.rl .ras>div:nth-last-child(-n+2) dd{font-size:19px}.rl .ras>div:nth-last-child(2){grid-column:span 2}
.rl .bls{gap:44px;padding-top:56px;padding-bottom:60px}.rl .bls h2{font-size:28px}.rl .fo,.rl .me,.rl .pl{padding:56px 0}.rl .fo h2,.rl .me h2,.rl .pl h2,.rl .fin h2{font-size:34px}.rl .fin .w{padding-top:56px;padding-bottom:56px}
.rl .fl{border:0;border-top:1px solid var(--ln);box-shadow:none}.rl .fl .az{display:none}.rl .fl .bt{min-height:48px;font-size:15px}.rl .hero .bt{flex:0 1 auto!important}.rl .hero .bt.oro{flex:1 1 100%!important}.rl .hero .bt:not(.oro){margin-inline:0 22px}}
@media(max-width:480px){.rl form{padding:22px}}`;
const F=q=>`https://fonts.googleapis.com/css2?${q}&display=swap`;
module.exports={
 a:{nombre:'Editorial',fuentes:F('family=Cormorant+Garamond:wght@500;600&family=Jost:wght@400;500&family=Golos+Text:wght@400;500&family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400;500'),
  css:base+`
.rl{--ti:'Cormorant Garamond',Georgia,serif;--tx:Jost,Arial,sans-serif;--tia:Amiri,serif;--txa:'Noto Naskh Arabic',Arial,sans-serif;--pe:500}
.rl dd,.rl .pr,.rl h1,.rl h2{font-variant-numeric:lining-nums}.rl dd,.rl .pr,.rl h2{font-weight:600}
.rl .hero{background:#fff}.rl .hero .g{display:block;max-width:none}.rl .hero .g{display:flex;flex-direction:column-reverse}.rl .hero img{height:min(66vh,700px);min-height:380px;max-height:none;object-position:50% 58%}
.rl .hero .tx{width:100%;max-width:1180px;margin:0 auto;padding:48px 20px 56px;display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:14px 72px;align-items:start}
.rl .hero h1{font-size:clamp(40px,5vw,66px);line-height:1.02;letter-spacing:-.01em;grid-row:1/span 2}.rl .hero .sub{font-size:20px;line-height:1.5;grid-column:1}.rl .hero .tx>div:not(.fila){grid-column:2;grid-row:1}.rl .hero .fila{grid-column:2;grid-row:2/span 2}
.rl .pr{font-size:44px;line-height:1}
@media(max-width:900px){.rl .hero .ft{order:0}.rl .hero img{height:auto;min-height:0;aspect-ratio:5/4}.rl .hero .tx{display:flex;align-items:stretch;padding:30px 20px 40px;gap:16px}.rl .hero .sub{font-size:18px}.rl .pr{font-size:40px}}`},
 b:{nombre:'Contemporánea',fuentes:F('family=Jost:wght@300;400;500&family=Alexandria:wght@300;400;500'),
  css:base+`
.rl{--ti:Jost,Arial,sans-serif;--tx:Jost,Arial,sans-serif;--tia:Alexandria,Arial,sans-serif;--txa:Alexandria,Arial,sans-serif;--pe:300}
.rl[lang=ar]{font-size:16px;font-weight:300}
.rl .hero{background:var(--o)}.rl .hero .g{display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);max-width:none}.rl .hero .g>*{grid-area:1/1}
.rl .hero img{height:min(86vh,860px);min-height:560px;max-height:none;object-position:50% 60%}
.rl .hero .tx{z-index:1;color:#fff;justify-content:flex-end;gap:12px;padding:200px max(20px,calc((100vw - 1140px)/2)) 52px;background:linear-gradient(transparent 12%,color-mix(in srgb,var(--o) 58%,transparent) 55%,color-mix(in srgb,var(--o) 90%,transparent))}
.rl .hero h1{font-size:clamp(36px,5vw,68px);line-height:1.06;max-width:17ch;letter-spacing:-.015em}.rl .hero .sub{font-size:20px}.rl .pr{font-size:38px}
.rl .hero .bt.oro{background:#fff;color:var(--o)}
@media(max-width:900px){.rl .hero .ft{order:0}.rl .hero img{height:440px;aspect-ratio:auto;min-height:0;object-position:58% 100%}.rl .hero .tx{padding:330px 20px 30px;background:linear-gradient(transparent 190px,color-mix(in srgb,var(--o) 72%,transparent) 340px,var(--o) 440px)}.rl .hero .sub{font-size:18px}.rl .pr{font-size:34px}}`},
 c:{nombre:'Clásica',fuentes:F('family=Prata&family=Manrope:wght@400;500;600&family=El+Messiri:wght@400;500&family=Noto+Naskh+Arabic:wght@400;500'),
  css:base+`
.rl{--ti:Prata,Georgia,serif;--tx:Manrope,Arial,sans-serif;--tia:'El Messiri',serif;--txa:'Noto Naskh Arabic',Arial,sans-serif;--pe:400;font-size:16px}
.rl .top{background:var(--o);color:#fff;border-color:#ffffff24}.rl .top .oro,.rl .top select,.rl .top .bd{color:#fff}.rl .top .bd{border-color:#fff6}.rl select option{color:#111}
.rl .hero{background:var(--o);color:#fff}.rl .hero .g{grid-template-columns:minmax(0,5fr) minmax(0,8fr);max-width:none}
.rl .hero .tx{padding:64px 56px 64px max(20px,calc((100vw - 1180px)/2 + 20px));gap:22px}.rl[dir=rtl] .hero .tx{padding:64px max(20px,calc((100vw - 1180px)/2 + 20px)) 64px 56px}
.rl .hero img{height:min(78vh,760px);max-height:none;object-position:56% 60%}
.rl .hero h1{font-size:clamp(32px,3.5vw,50px);line-height:1.18}.rl .hero .sub{color:#ffffffc9}.rl .pr{font-size:32px}.rl .pr::before{content:'';display:block;width:56px;height:2px;background:var(--g);margin-bottom:22px}
.rl .hero .bt.oro{background:#fff;color:var(--o);width:100%}.rl .hero .bt:not(.oro){margin-inline:0 22px}
.rl dd{font-size:28px}.rl .bls h2{font-size:26px}.rl .fo h2,.rl .me h2,.rl .pl h2,.rl .fin h2{font-size:34px}.rl .rf{padding-top:28px}
.rl .fin{background:var(--o);color:#fff}.rl .fin .bd{color:#fff;border-color:#fff8}.rl .ag .oro{background:#fff;color:var(--o)}
@media(max-width:900px){.rl .hero .g{grid-template-columns:minmax(0,1fr)}.rl .hero .tx,.rl[dir=rtl] .hero .tx{padding:32px 20px 40px;gap:18px}.rl .hero img{height:auto;aspect-ratio:5/4}.rl dd{font-size:25px}.rl .bls h2{font-size:23px}.rl .fo h2,.rl .me h2,.rl .pl h2,.rl .fin h2{font-size:28px}}`}};
