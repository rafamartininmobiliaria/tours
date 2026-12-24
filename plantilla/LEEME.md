# Plantilla de landing de casas (10 idiomas, 24/12/2026)
- Idiomas, en este orden: es, en, de, fr, ru, ar, it, pt (Portugal), nl, zh (simplificado). `ejemplo_textos.json` y `lugar` de `ejemplo_datos.json` tienen que llevarlos todos.
- Se abre SIEMPRE en inglés (Rafa, 24/12/2026): ni el idioma del navegador ni el último elegido. Solo lo cambian el desplegable o `?lang=xx` en el enlace. Para compradores españoles, `?lang=es`.
- Generar: `node generar_landing_v3.js <RMI> importar salidas/<RMI>.html` crea también `<RMI>.script.html`. `vista` en lugar de `importar`, para verla antes.
- «Scripts personalizados» lleva tres bloques, en este orden: script de la casa, script del enlace de privacidad (el que ya tenga la página) y `../aviso_cookies/aviso.script.html` una sola vez.
- Página YA publicada, si solo cambian textos o idiomas: no reimportar el HTML. Cambiar solo Características › Scripts personalizados y Publicar. `actualizar_script.js` lo hace: pone los tres bloques y la descripción de redes, y deja desmarcado el widget. El propio script añade al desplegable los idiomas que falten.
- `anterior_6_idiomas/`: la versión de antes.
- Las traducciones no las ha revisado ningún nativo.
