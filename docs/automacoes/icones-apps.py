# BW CENTRAL (29/11/2026): gera os ícones de cada app (192/512/180 PNG, .ico do Windows) e o manifesto próprio (ícone separado no celular/
# navegador) a partir do MESMO desenho da Central (BWApps.icone em assets/bw-apps.js). App novo = linha em APPS + rodar este script
# + copiar /tmp/apps_lista.json e icons/apps/*/icone.ico para o pacote do PC (app/apps/lista.json e app/apps/ID.ico).
import json, os, re, io, shutil
from playwright.sync_api import sync_playwright
from PIL import Image
R='/home/claude/audioevideobw-eng.github.io'
js=open(R+'/assets/bw-apps.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':600,'height':600})
    pg.set_content('<html><body style="margin:0;background:transparent"></body></html>')
    pg.add_script_tag(content=js)
    apps=pg.evaluate("BWApps.APPS.map(a=>({id:a.id,nome:a.nome,sub:a.sub,cor:a.cor,abrir:a.abrir,svg:BWApps.icone(a,512)}))")
    for a in apps:
        d=R+'/icons/apps/'+a['id']; os.makedirs(d,exist_ok=True)
        pg.set_content('<html><body style="margin:0;background:transparent">'+a['svg']+'</body></html>')
        png=pg.locator('svg').screenshot(omit_background=True)
        im=Image.open(io.BytesIO(png)).convert('RGBA').resize((512,512),Image.LANCZOS)
        im.save(d+'/512.png'); im.resize((192,192),Image.LANCZOS).save(d+'/192.png'); im.resize((180,180),Image.LANCZOS).save(d+'/180.png')
        im.save(d+'/icone.ico',sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
    b.close()
# combo BW APP = ícone da marca
d=R+'/icons/apps/app'; os.makedirs(d,exist_ok=True)
im=Image.open(R+'/icons/app-512.png').convert('RGBA').resize((512,512))
from PIL import ImageDraw
mk=Image.new('L',(512,512),0);ImageDraw.Draw(mk).rounded_rectangle((8,8,504,504),radius=128,fill=255)
im.putalpha(mk)
im.save(d+'/512.png'); im.resize((192,192),Image.LANCZOS).save(d+'/192.png'); im.resize((180,180),Image.LANCZOS).save(d+'/180.png')
im.save(d+'/icone.ico',sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
apps.append({'id':'app','nome':'BW APP','sub':'O combo com todas as ferramentas','cor':'#E8B54A','abrir':'index.html'})
for a in apps:
    nome=a['nome']; curto=nome if len(nome)<=12 else nome.replace('BW ','')
    m={"id":"./?bwapp="+a['id'],"name":nome+" — Brightway","short_name":curto,"description":a['sub'],
       "start_url":"../../../bwapp.html?a="+a['id']+"&abrir=1","scope":"../../../","display":"standalone",
       "background_color":"#06080D","theme_color":"#06080D","lang":"pt-BR",
       "icons":[{"src":"192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"512.png","sizes":"512x512","type":"image/png","purpose":"any"}]}
    json.dump(m,open(R+'/icons/apps/'+a['id']+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
json.dump([{k:a[k] for k in ('id','nome','sub','abrir')} for a in apps],open('/tmp/apps_lista.json','w'),ensure_ascii=False,indent=1)
print(len(apps),'apps')
