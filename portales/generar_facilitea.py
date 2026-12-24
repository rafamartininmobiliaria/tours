#!/usr/bin/env python3
"""Genera facilitea.xml (Kyero v3 + extras de Facilitea).
Uso: python3 -I generar_facilitea.py HOJA.json AJUSTES.json ANTERIOR.xml|- SALIDA.xml ESTADO.json
HOJA.json = respuesta de Google Sheets {"values":[[cabeceras],[fila]...]}.
Solo salen los campos escritos abajo: nunca propietarios, documentos, telefonos privados, honorarios ni notas."""
import sys, json, re, html, datetime, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
import xml.etree.ElementTree as ET

hoja, ajustes, anterior, salida, estado = sys.argv[1:6]
FORZAR = '--forzar' in sys.argv
v = json.load(open(hoja, encoding='utf8'))['values']
P = [dict(zip(v[0], r)) for r in v[1:]]
AJ = json.load(open(ajustes, encoding='utf8'))
HOY = datetime.date.today()
AHORA = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

def num(s):
    m = re.search(r'\d[\d.,]*', str(s or ''))
    if not m: return None
    t = m.group(0).rstrip('.,')
    if re.fullmatch(r'\d{1,3}(\.\d{3})+(,\d+)?', t): t = t.replace('.', '').replace(',', '.')
    elif ',' in t: t = t.replace('.', '').replace(',', '.')
    try: return float(t)
    except ValueError: return None

def tipo(t):
    t = t.lower()
    if re.search(r'suelo|solar|terreno|local|nave|garaje|trastero|oficina|rústica|rustica', t): return None
    if re.search(r'ático|atico', t): return 'Penthouse'
    if re.search(r'dúplex|duplex|tríplex', t): return 'Dúplex'
    if re.search(r'chalet|unifamiliar|villa', t): return 'Villa'
    if re.search(r'cortijo|finca', t): return 'Country house'
    if re.search(r'casa|adosad|paread', t): return 'Town house'
    if re.search(r'piso|apartamento|estudio', t): return 'Apartment'
    return None

def limpia(s):
    s = html.unescape(re.sub(r'<[^>]+>', '', s or ''))
    s = ''.join(c for c in s if (ord(c) >= 32 or c == '\n') and ord(c) < 0x2600 and c not in '\ufe0f\u200d')
    s = re.sub(r'\*\*|__|^#+ ', '', s, flags=re.M)
    s = re.sub(r'[ \t]+', ' ', s)
    return re.sub(r'\n\s*\n+', '\n\n', s).strip()

TEL = re.compile(r'(?<!\d)[6-9]\d{2}(?:[ .-]?\d{3}[ .-]?\d{3}|[ .-]?\d{2}[ .-]?\d{2}[ .-]?\d{2})(?!\d)')

def ajeno(s):
    return any(re.sub(r'\D', '', m) != '644106124' for m in TEL.findall(s))

def solo_mi_telefono(s):
    """Si el texto lleva el telefono de otro agente, quita esa frase y su firma. El contacto va en contact_number."""
    if not ajeno(s): return s
    ls = []
    for l in s.split('\n'):
        f = [x for x in re.split(r'(?<=[.!?]) +', l) if not ajeno(x) and not re.match(r'(Soy|I am|Ich bin|Je suis) [^.]{2,40}\.$', x)]
        ls.append(' '.join(f))
    return '\n'.join(ls)

def foto(u):
    """Direccion actual de la foto (Inmovilla la cambia al editarla) o None si ya no existe."""
    for n in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40) as r:
                return r.geturl() if r.headers.get('Content-Type', '').startswith('image/') else None
        except urllib.error.HTTPError as e:
            if e.code in (404, 410): return None
            if n == 2: raise
        except OSError:
            if n == 2: raise

def web(idw):
    u = f'https://www.rafamartininmobiliaria.es/propiedades/{idw}&vendor=inmovilla'
    h = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40).read().decode('utf8', 'ignore')
    f = sorted(set(re.findall(rf'fotos\d+\.apinmo\.com/8930/{idw}/\d+-\d+\.jpg', h)), key=lambda x: int(re.search(r'-(\d+)\.jpg', x)[1]))
    la, lo = re.search(r'"lat\\?": ?"?(-?[\d.]+)', h), re.search(r'"lng\\?": ?"?(-?[\d.]+)', h)
    ref = re.search(r'Ref\.?\s*(?:<[^>]+>\s*)*(EXP\d+)', h)
    with ThreadPoolExecutor(6) as ex: f = [x for x in ex.map(foto, ['https://' + x for x in f]) if x]
    return u, f[:50], la and la[1], lo and lo[1], ref and ref[1]

def sub(p, tag, txt=None):
    e = ET.SubElement(p, tag)
    if txt is not None: e.text = str(txt)
    return e

def firma(q):
    return '|'.join((e.tag + '=' + re.sub(r'\s+', ' ', e.text or '').strip()) for e in q.iter() if e.tag != 'date')

prev = {}
if anterior != '-':
    for q in ET.parse(anterior).getroot().findall('property'):
        prev[q.findtext('id')] = (q.findtext('date'), firma(q))

root = ET.Element('root')
sub(sub(root, 'kyero'), 'feed_version', '3')
dentro, fuera = [], []
for p in P:
    if p.get('resultado', '').strip() != 'Activa' or p.get('publicabilidad', '').strip() != 'Publicable': continue
    if 'venta' not in (p.get('tipo_operacion') or 'venta').lower(): continue
    rid = p.get('codigo_rmi') or p['id_donna']; a = AJ.get(rid, {})
    g = {k: str(p.get(k) or '').strip() for k in p}
    # Norma de Rafa (24/12/2026): cee_consumo y cee_emisiones, solo el numero; cee_calif_*, solo la letra.
    # Si aun asi vienen juntos («G · 211,64 kWh/m² año»), se separan aqui.
    for n in ('consumo', 'emisiones'):
        campos = (g.get('cee_calif_' + n, ''), g.get('cee_' + n, ''))
        ls = [m[1] for m in (re.match(r'([A-G])(?![A-Za-zÀ-ÿ])', c) for c in campos) if m]
        ns = [m[1] for m in (re.match(r'(?:[A-G](?![A-Za-zÀ-ÿ])[^\dA-Za-z]*)?(\d[\d.,]*)', c) for c in reversed(campos)) if m]
        g[f'cee_{n}_letra'], g[f'cee_{n}_valor'] = ls[0] if ls else '', ns[0] if ns else ''
    for k, x in a.items():
        if isinstance(x, dict) and g.get(k, '') == x['si_hoja']: g[k] = x['valor']
    mot = []
    if a.get('no_subir'): mot.append(a['no_subir'])
    t = tipo(g.get('tipo_inmueble', ''))
    if not t: mot.append('tipo de inmueble no admitido por Facilitea (solo viviendas)')
    else:
        m = re.search(r'(\d\d)/(\d\d)/(\d{4})', g.get('cee_caducidad', ''))
        cad = m and datetime.date(int(m[3]), int(m[2]), int(m[1]))
        if cad and cad < HOY: mot.append(f'certificado energético caducado el {m[0]}')
        elif not any(g[k] for k in ('cee_consumo_letra', 'cee_consumo_valor')): mot.append('falta el certificado energético')
        else:
            if not cad: mot.append('certificado energético sin fecha de caducidad en Donna')
            if not all(g[f'cee_{k}_{s}'] for k in ('consumo', 'emisiones') for s in ('letra', 'valor')): mot.append('faltan letras o valores del certificado energético')
        for k, n in (('precio_venta', 'precio'), ('dormitorios_total', 'número de dormitorios'), ('banos', 'número de baños'), ('sup_construida', 'metros construidos'), ('cp', 'código postal'), ('ciudad', 'municipio'), ('descripcion_es', 'descripción')):
            if (num(g.get(k)) if k not in ('ciudad', 'descripcion_es') else g.get(k)) in (None, '', 0): mot.append('falta ' + n)
    idw = re.search(r'/propiedades/(\d+)', g.get('web_inmovilla', '')); idw = idw[1] if idw else a.get('web_id')
    if not mot and not idw: mot.append('faltan las fotos: no está enlazada a la web')
    if not mot:
        try: u, fotos, la, lo, ref = web(idw)
        except Exception as e: sys.exit(f'PARADO: no se pudo leer la web de {rid}: {e}. No publicar.')
        if ref and g.get('numero_inmovilla') and ref != g['numero_inmovilla']: mot.append(f'la ficha web es de otra referencia ({ref})')
        if not fotos: mot.append('faltan las fotos')
        if not la or not lo or min(len(la.split('.')[-1]), len(lo.split('.')[-1])) < 5: mot.append('faltan las coordenadas con 5 decimales')
    if mot: fuera.append({'rmi': rid, 'exp': g.get('numero_inmovilla', ''), 'id_donna': p['id_donna'], 'ciudad': g.get('ciudad', ''), 'motivos': mot}); continue
    q = ET.Element('property')
    sub(q, 'id', rid); d = sub(q, 'date', ''); sub(q, 'ref', g.get('numero_inmovilla') or rid)
    sub(q, 'price', int(num(g['precio_venta']))); sub(q, 'currency', 'EUR'); sub(q, 'price_freq', 'sale'); sub(q, 'new_build', 0)
    sub(q, 'type', t); sub(q, 'town', g['ciudad'].title().replace(' De ', ' de ').replace(' Del ', ' del ')); sub(q, 'province', 'Almería'); sub(q, 'country', 'Spain')
    if g.get('zona'): sub(q, 'location_detail', g['zona'])
    sub(q, 'postal_code', f"{int(num(g['cp'])):05d}")
    l = sub(q, 'location'); sub(l, 'latitude', la[:12]); sub(l, 'longitude', lo[:12])
    sub(q, 'beds', int(num(g['dormitorios_total']))); sub(q, 'baths', int(num(g['banos'])))
    sub(q, 'pool', 1 if g.get('piscina', '').lower().startswith('s') else 0)
    s = sub(q, 'surface_area'); sub(s, 'built', round(num(g['sup_construida'])))
    sub(s, 'plot', 0 if t in ('Apartment', 'Penthouse', 'Dúplex') else round(num(g.get('sup_parcela')) or 0))
    e = sub(q, 'energy_rating')
    for k, n in (('consumo', 'consumption'), ('emisiones', 'emissions')):
        sub(e, n, g[f'cee_{k}_letra']); sub(e, n + '_value', f"{num(g[f'cee_{k}_valor']):g}")
    sub(e, 'efficiency_grade', g['cee_consumo_letra'])
    sub(q, 'contact_number', '+34644106124')
    sub(sub(q, 'url'), 'es', u)
    vid = g.get('video_sin_marca') or g.get('video_youtube')
    if vid: sub(q, 'video_url', vid)
    if g.get('tour_virtual', '').startswith('https://tours.'): sub(q, 'virtual_tour_url', g['tour_virtual'])
    de = sub(q, 'desc')
    for i in ('es', 'en', 'de', 'fr'):
        ti, tx = limpia(g.get('titulo_' + i)), solo_mi_telefono(limpia(g.get('descripcion_' + i)))
        if tx: sub(de, i, tx if not ti or tx.startswith(ti[:25]) else ti + '\n\n' + tx)
    fe = [n for k, n in (('ascensor', 'Ascensor'), ('garaje', 'Garaje'), ('terraza', 'Terraza'), ('balcon', 'Balcón'), ('trastero', 'Trastero'), ('jardin', 'Jardín')) if g.get(k, '').lower().startswith('s')]
    if fe:
        f = sub(q, 'features')
        for n in fe: sub(f, 'feature', n)
    im = sub(q, 'images')
    for n, x in enumerate(fotos, 1): i = ET.SubElement(im, 'image', id=str(n)); sub(i, 'url', x)
    ant = prev.get(rid); igual = bool(ant and ant[1] == firma(q)); d.text = ant[0] if igual else AHORA
    root.append(q); dentro.append({'rmi': rid, 'exp': g.get('numero_inmovilla', ''), 'precio': int(num(g['precio_venta'])), 'fotos': len(fotos), 'cambiada': not igual})

quitadas = sorted(set(prev) - {x['rmi'] for x in dentro})
if not dentro: sys.exit('PARADO: saldría vacío. No publicar.')
if len(quitadas) * 2 > len(prev) and not FORZAR: sys.exit(f'PARADO: se quitarían más de la mitad ({quitadas}). No publicar.')
textos = ' '.join(t for x in root.iter('desc') for t in x.itertext())
if re.search(r'\b[\dXYZ]\d{7}[A-Z]\b', textos): sys.exit('PARADO: posible documento de identidad en un texto. No publicar.')
if ajeno(textos): sys.exit('PARADO: hay un teléfono distinto del 644 106 124 en un texto. No publicar.')
cambio = bool(quitadas) or any(x['cambiada'] for x in dentro)
ET.indent(root, ' ')
txt = ET.tostring(root, encoding='unicode')
txt = re.sub(r'(<(?:es|en|de|fr)>)(.*?)(</(?:es|en|de|fr)>)', lambda m: m[1] + m[2].replace('\n', '&#13;') + m[3], txt, flags=re.S)
open(salida, 'w', encoding='utf8').write('<?xml version="1.0" encoding="UTF-8"?>\n' + txt + '\n')
r = {'hay_cambios': cambio, 'dentro': dentro, 'quitadas': quitadas, 'fuera': fuera}
json.dump(r, open(estado, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(json.dumps(r, ensure_ascii=False, indent=1))
