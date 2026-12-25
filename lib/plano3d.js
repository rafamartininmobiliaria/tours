// Botón «Plano 3D» de los tours. Solo aparece si en plano-3d/ver.json esta casa tiene "ver": true.
// Se carga con <script src="../lib/plano3d.js"></script> después de crear el visor (variable global v).
(async () => {
  const casa = location.pathname.split('/').filter(Boolean).filter(p => !/\.html$/.test(p)).pop();
  let d;
  try { d = (await (await fetch('../plano-3d/ver.json', {cache:'no-cache'})).json())[casa]; } catch { return; }
  if (!d || d.ver !== true || !/^[\w-]+$/.test(d.plano)) return;
  const css = document.createElement('style');
  css.textContent = `#b3{position:fixed;top:12px;right:12px;z-index:6;background:#ffc400;color:#0c0f24;border:0;border-radius:999px;min-height:44px;padding:0 18px;font:600 15px system-ui,Arial,sans-serif;cursor:pointer}
#c3{position:fixed;inset:0;z-index:20;background:#f1f2f4;display:flex;flex-direction:column}#c3[hidden]{display:none}#c3 iframe{flex:1;border:0;width:100%}
#c3 div{display:flex;gap:8px 16px;align-items:center;padding:8px 12px;background:#003087;color:#fff;font:15px/1.3 system-ui,Arial,sans-serif}
#c3 button{background:#fff;color:#0c0f24;border:0;border-radius:8px;min-height:44px;padding:0 14px;font:600 15px system-ui,Arial,sans-serif;cursor:pointer;white-space:nowrap}
@media(max-width:600px){#t{top:64px!important;left:12px!important}}`;
  document.head.append(css);
  const b = document.createElement('button'), c = document.createElement('div');
  b.id = 'b3'; b.textContent = 'Plano 3D';
  c.id = 'c3'; c.hidden = true;
  c.innerHTML = '<div><button id="x3">Volver al tour</button><span>Gira el plano y toca una estancia para entrar en ella</span></div>';
  document.body.append(b, c);
  let f;
  b.onclick = () => {
    if (!f) { f = document.createElement('iframe'); f.title = 'Plano 3D'; f.src = `../plano-3d/${d.plano}/?tour&modo=real`; c.append(f); }
    c.hidden = false;
  };
  c.querySelector('#x3').onclick = () => { c.hidden = true; };
  addEventListener('message', e => {
    if (e.origin !== location.origin || !f || e.source !== f.contentWindow || !/^\d{1,3}$/.test(e.data?.escena)) return;
    c.hidden = true; v.loadScene(e.data.escena);
  });
})();
