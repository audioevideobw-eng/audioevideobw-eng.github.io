import math, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H,FPS,DUR=1080,1920,30,24.0
T='/home/claude/audioevideobw-eng.github.io/assets/tutoriais/'
F='/home/claude/audioevideobw-eng.github.io/assets/fontes/'
import os
AQUI=os.path.dirname(os.path.abspath(__file__))
MI=lambda s: ImageFont.truetype(AQUI+'/michroma.woff',s)
f800=lambda s: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf',s)
f500=lambda s: ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',s)
# paleta BW (versão positiva): Marfim, Noite, Âmbar Luz, Âmbar Escuro, Ciano Tech
MARF=(245,241,234); NOITE=(6,8,13); GRAF=(17,20,27); AMB=(201,120,15); AMBL=(255,181,71); CIA=(63,208,224); BR=NOITE
def ease(x): x=max(0,min(1,x)); return 1-(1-x)**3
# fundo: branco-acinzentado, grade fraca, bordas mais cinza (ref. do dono)
bg=Image.new('RGB',(W,H),(238,238,241)); d=ImageDraw.Draw(bg)
for x in range(0,W,54): d.line([(x,0),(x,H)],fill=(226,226,231),width=2)
for y in range(0,H,54): d.line([(0,y),(W,y)],fill=(226,226,231),width=2)
vin=Image.new('L',(W,H),0); ImageDraw.Draw(vin).ellipse([-260,260,W+260,H-260],fill=255); vin=vin.filter(ImageFilter.GaussianBlur(220))
bg=Image.composite(bg,Image.new('RGB',(W,H),(206,205,212)),vin)
def estrela(cx,cy,R,ang,cor):
    im=Image.new('RGBA',(W,H),(0,0,0,0)); dd=ImageDraw.Draw(im); pts=[]
    for k in range(8):
        a=ang+k*math.pi/4; r=R if k%2==0 else R*0.30
        pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    dd.polygon(pts,fill=cor); return im
# telefone
SW,SH=560,1100; PX,PY=(W-SW)//2,600
def tela(nome):
    im=Image.open(T+nome+'.webp').convert('RGB'); return im.resize((SW,int(im.height*SW/im.width)),Image.LANCZOS)
mask=Image.new('L',(SW,SH),0); ImageDraw.Draw(mask).rounded_rectangle([0,0,SW-1,SH-1],48,fill=255)
moldura=Image.new('RGBA',(SW+36,SH+36),(0,0,0,0)); ImageDraw.Draw(moldura).rounded_rectangle([0,0,SW+35,SH+35],64,fill=NOITE+(255,),outline=(60,64,74,255),width=3)
sombra=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(sombra).rounded_rectangle([PX-10,PY+30,PX+SW+46,PY+SH+70],70,fill=(60,40,10,110)); sombra=sombra.filter(ImageFilter.GaussianBlur(40))
# cenas: (inicio, fim, imagem, texto, r(toque em px css do 390), passo)
import sys, json
CFG=json.load(open(sys.argv[1])); FIM=CFG['fim']; DUR=CFG.get('dur',min(24.0,FIM+3.2)); PASSOS=CFG['passos']; dt=(FIM-3.0)/len(PASSOS)
C=[(3.0+i*dt,3.0+(i+1)*dt,p[0],p[1],p[2],i+1) for i,p in enumerate(PASSOS)]
IMG={c[2]:tela(c[2]) for c in C}
pdf=Image.open(CFG['resultado']).convert('RGB'); pdf=pdf.resize((CFG.get('larg',760),int(pdf.height*CFG.get('larg',760)/pdf.width)),Image.LANCZOS)
ANTES=Image.open(CFG['antes']).convert('RGB') if CFG.get('antes') else None
pm=Image.new('L',pdf.size,0); ImageDraw.Draw(pm).rounded_rectangle([0,0,pdf.width-1,pdf.height-1],26,fill=255)
def texto_c(d,y,s,fnt,cor,a=255):
    w=d.textlength(s,font=fnt); d.text(((W-w)/2,y),s,font=fnt,fill=cor+(a,),stroke_width=(1 if fnt.size<70 and 'ichroma' in str(fnt.path) else 0),stroke_fill=cor+(a,))
def quadro(t):
    im=bg.copy().convert('RGBA'); ov=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
    if t<3.0 or t>=FIM:
        # gancho / final: o resultado
        u=t if t<3 else t-FIM
        if t<3 and ANTES is not None and u<1.4:
            e=ease(u/0.5); A=ANTES.resize((620,int(ANTES.height*620/ANTES.width)),Image.LANCZOS).rotate(-7,expand=True,fillcolor=(238,238,241))
            al=int(255*e*(1-ease((u-1.0)/0.4)))
            im.paste(A,((W-A.width)//2,640),Image.new('L',A.size,al))
            a=int(255*ease(u/0.4)); h=CFG['gancho']
            texto_c(d,250,h[0],MI(58),NOITE,a); texto_c(d,340,h[1],MI(58),AMB,a); texto_c(d,460,h[2],f500(40),GRAF,a)
            return Image.alpha_composite(im,ov).convert('RGB')
        if t<3 and ANTES is not None: u=(u-1.4)*1.6
        e=ease(u/0.6); sc=0.86+0.14*e
        p=pdf.resize((int(pdf.width*sc),int(pdf.height*sc)),Image.LANCZOS); m=pm.resize(p.size)
        x=(W-p.width)//2; y=int(600+(1-e)*120)
        sh=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle([x,y+24,x+p.width,y+p.height+40],30,fill=(60,40,10,int(120*e))); im=Image.alpha_composite(im,sh.filter(ImageFilter.GaussianBlur(26)))
        pa=Image.new('L',p.size,0); pa.paste(m.point(lambda v:int(v*e)))
        im.paste(p,(x,y),pa)
        a=int(255*ease(u/0.4))
        if t<3:
            h=CFG['gancho']; a=255 if ANTES is not None else a
            texto_c(d,250,h[0],MI(58),NOITE,a); texto_c(d,340,h[1],MI(58),AMB,a)
            texto_c(d,460,h[2],f500(40),GRAF,a)
            if u>1.2 or (ANTES is not None and t>2.2):
                b=ease((u-1.2)/0.4) if ANTES is None else ease((t-2.2)/0.4); txt=h[3]; fn=f800(44); w=d.textlength(txt,font=fn)
                bx=(W-w)/2-34; by=1640; d.rounded_rectangle([bx,by,bx+w+68,by+92],46,fill=NOITE+(int(255*b),)); d.text((bx+34,by+20),txt,font=fn,fill=AMBL+(int(255*b),))
        else:
            h=CFG['final']; texto_c(d,250,h[0],MI(58),NOITE,a); texto_c(d,340,h[1],MI(58),AMB,a)
            texto_c(d,460,h[2],f500(38),GRAF,a)
            texto_c(d,1640,'BRIGHTWAY',MI(56),NOITE,a); texto_c(d,1730,'link na bio',f500(40),AMB,a)
        return Image.alpha_composite(im,ov).convert('RGB')
    c=[c for c in C if c[0]<=t<c[1]][0]; u=t-c[0]
    im=Image.alpha_composite(im,sombra)
    im.paste(moldura,(PX-18,PY-18),moldura)
    s=IMG[c[2]]; z=1+0.035*min(1,u/3.5); ss=s.resize((int(SW*z),int(s.height*z)),Image.LANCZOS)
    cy=int(((c[4][1]+c[4][3]/2) if c[4] else 0)*2*SW/780*z); off=max(0,min(ss.height-SH,cy-SH//2)); crop=ss.crop((int((ss.width-SW)/2),off,int((ss.width-SW)/2)+SW,off+SH))
    # troca suave entre telas
    a=ease(u/0.25)
    if c[5]>1 and a<1:
        pv=[x for x in C if x[5]==c[5]-1][0]; ps=IMG[pv[2]]; pcy=int(((pv[4][1]+pv[4][3]/2) if pv[4] else 0)*2*SW/780); po=max(0,min(ps.height-SH,pcy-SH//2))
        crop=Image.blend(ps.crop((0,po,SW,po+SH)).resize(crop.size),crop,a)
    im.paste(crop,(PX,PY),mask)
    # toque
    if c[4] and 1.1<u<2.4:
        k=(u-1.1)/1.3; r=c[4]; sx=SW/390*z
        cx=PX+(r[0]+r[2]/2)*sx-(ss.width-SW)/2; cyy=PY+(r[1]+r[3]/2)*sx-off
        R=26+60*k; d.ellipse([cx-R,cyy-R,cx+R,cyy+R],outline=CIA+(int(255*(1-k)),),width=7)
        d.ellipse([cx-22,cyy-22,cx+22,cyy+22],fill=(255,255,255,int(170*(1-k))))
    # passo + texto
    e=ease(u/0.45); yy=int(250+(1-e)*40); al=int(255*e)
    n=str(c[5]); fn=f800(54); d.ellipse([W/2-46,yy-120,W/2+46,yy-28],fill=NOITE+(al,)); w=d.textlength(n,font=fn); d.text((W/2-w/2,yy-108),n,font=fn,fill=AMBL+(al,))
    fs=72 if len(c[3])<22 else 62; texto_c(d,yy,c[3],f800(fs),BR,al)
    # barra de progresso
    d.rounded_rectangle([140,120,940,128],4,fill=(6,8,13,40)); d.rounded_rectangle([140,120,140+800*(t-3)/(FIM-3),128],4,fill=AMB+(255,))
    return Image.alpha_composite(im,ov).convert('RGB')
TRI=CFG.get('trilha','corporativa'); MUS='/tmp/reel/musica-%s.wav'%TRI
if __name__=='__main__':
    os.makedirs('/tmp/reel',exist_ok=True)
    if not os.path.exists(MUS) and len(sys.argv)<=2:
        subprocess.run(['python3',AQUI+'/musica.py',TRI,MUS],check=True)
    if len(sys.argv)>2:
        for t in [0.6,1.8,2.7]+[c[0]+1.6 for c in C]+[FIM+1.5]: quadro(t).save(f'/tmp/reel/q{t:.1f}.jpg',quality=85)
        print('quadros em /tmp/reel/q*.jpg')
    else:
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',MUS,
          '-af','afade=t=out:st=%.1f:d=1.2'%(DUR-1.2)+'','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',CFG['saida']],stdin=subprocess.PIPE)
        for i in range(int(DUR*FPS)): p.stdin.write(quadro(i/FPS).tobytes())
        p.stdin.close(); p.wait()
