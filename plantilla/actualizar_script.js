// Se ejecuta en el editor de Clientify, pantalla Características: await _rmi(). Lee los scripts de una rama de paso del repositorio tours (constante B), a la que hay que subir antes <RMI>.script.html, aviso.script.html y og.json. Añadir a H y E el id y la referencia de cada casa nueva.
(function(){
var B='https://raw.githubusercontent.com/rafamartininmobiliaria/tours/claude/project-thread-v5nz28/';
var H={191324:'33',191326:'43',191325:'35',191740:'11',191327:'36',191329:'04',191822:'03',192177:'01',192246:'45',191328:'37',192254:'77'};
var E={33:'EXP14053',43:'EXP14579',35:'EXP14081',11:'EXP17073',36:'EXP14096','04':'EXP14891','03':'EXP17178','01':'EXP15780',45:'EXP15768',37:'EXP14097',77:'EXP17331'};
function pv(e,v){var P=e.tagName=='TEXTAREA'?HTMLTextAreaElement:HTMLInputElement;Object.getOwnPropertyDescriptor(P.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}
function lab(t){var n=[...document.querySelectorAll('label,span,p,div')].filter(x=>x.children.length<3&&x.textContent.trim().toUpperCase().startsWith(t)).pop();while(n&&!n.querySelector('input[type=text],textarea'))n=n.parentElement;return n.querySelector('textarea,input[type=text]')}
window._rmi=async function(){
 var h=H[+location.pathname.split('/').pop()],ref=E[h];if(!h)throw Error('landing no prevista');
 var X=[...document.querySelectorAll('textarea')].find(x=>x.placeholder.startsWith('Escribe tus scripts personalizados'));
 var v=X.value,ps=v.split(/(?=<script>)/).filter(s=>s.trim());
 if(!ps[0].includes(ref))throw Error('el script puesto no es de '+ref);
 var otros=ps.slice(1).filter(s=>!s.includes('/*rmi-aviso*/'));
 if(otros.length!==1||!otros[0].includes('politica-de-privacidad'))throw Error('scripts inesperados '+ps.length);
 var g=async f=>{var r=await fetch(B+f+'?'+Date.now());if(!r.ok)throw Error(f+r.status);return r.text()};
 var s=(await g('RMI000'+h+'.script.html')).trim(),a=(await g('aviso.script.html')).trim(),og=JSON.parse(await g('og.json'))['RMI000'+h];
 if(!s.includes(ref))throw Error('script nuevo sin '+ref);
 var p=otros[0].trim();if(!p.includes(',nl:'))p=p.replace(/(ar:'[^']*')\}/,"$1,it:'Informativa sulla privacy (in spagnolo)',pt:'Política de privacidade (em espanhol)',nl:'Privacybeleid (in het Spaans)',zh:'隐私政策（西班牙语）'}");
 var n=[s,p,a].join('\n');pv(X,n);
 var d=lab('DESCRIPCIÓN DE REDES'),da=d.value;pv(d,og);
 var q=[...document.querySelectorAll('*')].filter(x=>!x.children.length&&/widget de redes sociales/i.test(x.textContent)).pop();while(q&&!q.querySelector('input[type=checkbox]'))q=q.parentElement;var c=[...q.querySelectorAll('input[type=checkbox]')].pop();if(c.checked)c.click();
 return [ref,'antes '+v.length,'ahora '+X.value.length+'/'+n.length,'privacidad nl '+p.includes(',nl:'),'avisos '+n.split('/*rmi-aviso*/').length,'widget '+c.checked,'desc: '+da+' -> '+d.value].join(' | ')};
})();
