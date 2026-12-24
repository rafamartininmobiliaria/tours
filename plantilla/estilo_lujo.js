/* Estilo «lujo» (Rafa, 24/12/2026, solo para La Envía): letra Cormorant Garamond + Jost y colores entre los de Rafa y los de Svetlana, más cerca de los de ella.
   Se activa con datos.json › "estilo":"lujo". Los colores están aquí y sustituyen a los de agente.color. No es el estilo de las demás casas. */
const a=require('./estilos_base.js').a;
module.exports={color:{oscuro:'#0b1836',claro:'#f7f1e8',cierre:'#f0e7da',accion:'#14336f',acento:'#cda349',suave:'#e4d9c6'},
fuentes:a.fuentes.replace('&family=Golos+Text:wght@400;500',''),
css:a.css+`
.rl{background:var(--c)}.rl[lang=zh]{--ti:'Cormorant Garamond','Songti SC','Noto Serif SC','Noto Serif CJK SC',SimSun,serif}
.rl .top{background:var(--o);color:var(--c);border-bottom:1px solid var(--g)}.rl .top .oro,.rl .top select,.rl .top .bd{color:var(--c)}.rl .top .oro{border-color:var(--g)}.rl .top .bd{border-color:#f7f1e866}.rl select option{color:#111;background:#fff}
.rl .hero{background:var(--o);color:var(--c)}.rl .hero .pr{color:var(--g)}.rl .hero .sub{color:#f7f1e8d9}.rl .hero .iah{background:#0b1836cc;font-weight:500}.rl .hero img{object-position:50% 62%}
.rl .hero .bt.oro,.rl .fl .oro,.rl .ag .oro{background:var(--g);color:var(--o)}.rl .hero .fila{gap:10px}.rl .hero .bt:not(.oro){border:1px solid #f7f1e866;padding:13px 22px;margin:0;text-decoration:none}
.rl :focus-visible{outline-color:var(--g)}
.rl .rf,.rl .pl{background:var(--c)}.rl .rf{padding-top:28px}.rl .ras{padding-bottom:44px}.rl .ras>div{border-top-color:var(--g)}
.rl .fo,.rl .fin{background:var(--c2)}.rl .fin{border-top:1px solid var(--g)}.rl .fh .fila button{border-color:var(--g)}
.rl .ee h2{font-size:26px;border-top:1px solid var(--g);padding-top:18px}.rl .ret{border:2px solid var(--g)}
.rl .pls img{mix-blend-mode:multiply}.rl .vds figcaption,.rl .car figcaption{font-size:16px}
@media(min-width:901px){.rl .fl{display:block;border:1px solid var(--s);border-top:2px solid var(--g)}.rl .fl.tap{display:none}.rl .fl .bt{min-height:44px;padding:9px 12px}}
@media(max-width:900px){.rl .hero .bt.oro{flex:1 1 100%!important}.rl .hero .bt:not(.oro){flex:1 1 auto!important;margin-inline:0}.rl .fl .az{display:inline-flex}.rl .fl .bt{padding:8px 6px;font-size:14px}.rl .ras{padding-bottom:28px}}`};
