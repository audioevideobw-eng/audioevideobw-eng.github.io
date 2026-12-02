#!/usr/bin/env python3
"""AVCHD — takes de filmadora partidos em pedaços (02/12, dono: "se separam em vários pedaços e são unidos no Adobe de forma perfeita, faça igual").
Monta um take AVCHD de teste (H.264 + som PCM de Blu-ray em MPEG-TS de 192 bytes), corta em 3 pedaços como a câmera faz (no limite de um pacote) e confere:
1) playlist (.MPL feita aqui no formato da câmera): os pedaços com condição 6 viram UM take;
2) sem playlist: o relógio do vídeo acha a continuação (e não junta um take que não é continuação);
3) juntar: MP4 com TODOS os quadros, idênticos aos do original (md5 quadro a quadro), duração certa e som 440 Hz;
4) LER NO LUGAR: os 3 pedaços abrem como um take só, sem copiar — quadro exato em cada pulo (comparado com o ffmpeg), toca com som, som do trecho;
5) no editor: os 3 .MTS viram UM take lido no lugar, que vai para a linha do tempo e exporta com os quadros e o som certos;
6) a opção de juntar num MP4 continua valendo.
Usa o Google Chrome (H.264 + AAC). Uso (na raiz): python3 docs/testes/teste_avchd.py"""
import os, subprocess, struct, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8893"))
T = "/tmp/teste_avchd"; os.makedirs(T, exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=30000/1001:duration=6", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=6",
                "-c:v", "libx264", "-preset", "veryfast", "-bf", "2", "-g", "15", "-pix_fmt", "yuv420p", "-c:a", "pcm_bluray", "-ac", "2", "-f", "mpegts", "-mpegts_m2ts_mode", "1", f"{T}/inteiro.m2ts"], check=True)
d = open(f"{T}/inteiro.m2ts", "rb").read(); n = len(d) // 192; a, b_ = (n // 3) * 192, (2 * n // 3) * 192
for nome, parte in (("00001.MTS", d[:a]), ("00002.MTS", d[a:b_]), ("00003.MTS", d[b_:])): open(f"{T}/{nome}", "wb").write(parte)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=red:size=640x360:rate=30000/1001:duration=2", "-f", "lavfi", "-i", "sine=frequency=880:sample_rate=48000:duration=2",
                "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "pcm_bluray", "-ac", "2", "-f", "mpegts", "-mpegts_m2ts_mode", "1", f"{T}/00000.MTS"], check=True)
def mpl(itens):   # playlist no formato da câmera: cabeçalho de 58 bytes + lista (cada item: tamanho, clipe, "M2TS", condição, relógio de entrada e saída)
    corpo = b""
    for clip, cc, de, ate in itens: it = clip.encode() + b"M2TS" + bytes([0, cc, 0]) + struct.pack(">II", de, ate) + bytes(12); corpo += struct.pack(">H", len(it)) + it
    lista = struct.pack(">IHHH", len(corpo) + 6, 0, len(itens), 0) + corpo
    return b"MPLS0100" + struct.pack(">III", 58, 58 + len(lista), 0) + bytes(38) + lista
open(f"{T}/00000.MPL", "wb").write(mpl([("00000", 1, 45000, 135000), ("00001", 5, 45000, 135000), ("00002", 6, 135000, 225000), ("00003", 6, 225000, 315000)]))
def md5s(f): return [l.split(",")[-1].strip() for l in subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-an", "-sn", "-f", "framemd5", "-"], capture_output=True, text=True).stdout.splitlines() if l and l[0] != "#"]
for x in ("bw-avchd.js",): open(f"{T}/i.html", "w").write("<html><body></body></html>")
JS = """async(nomes)=>{const fs=[];for(const n of nomes){const b=await (await fetch('/__t/'+n)).blob();fs.push(new File([b],n))}
 const m=new Uint8Array(await (await fetch('/__t/00000.MPL')).arrayBuffer());
 const pl=BWAvchd.grupos(BWAvchd.lerMpl(m)).map(g=>g.clips.join('+'));
 const g1=(await BWAvchd.agrupar(fs,[m])).map(g=>g.arquivos.map(f=>f.name).join('+')+'|'+g.pela);
 const g2=await BWAvchd.agrupar(fs);const junto=g2.find(g=>g.arquivos.length===3);
 const s=BWAvchd.saidaMemoria();const r=await BWAvchd.juntar(junto.arquivos,s);const bl=s.blob();
 const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='junto.mp4';document.body.appendChild(a);window.__a=a;
 return {pl,g1,g2:g2.map(g=>g.arquivos.map(f=>f.name).join('+')+'|'+g.pela+'|'+g.dur.toFixed(1)),r}}"""
rota0 = rota
def rota2(r):
    u = r.request.url
    if "/__t/" in u: return r.fulfill(path=f"{T}/" + u.split("/__t/")[1].split("?")[0], content_type="application/octet-stream")
    return rota0(r)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block", accept_downloads=True); ctx.route("**/*", rota2)
    pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(400)
    r = pg.evaluate(JS, ["00000.MTS", "00001.MTS", "00002.MTS", "00003.MTS"])
    ok(r["pl"] == ["00000", "00001+00002+00003"], f"1) playlist: condição 6 junta os pedaços no mesmo take {r['pl']}")
    ok(r["g1"] == ["00000.MTS|playlist", "00001.MTS+00002.MTS+00003.MTS|playlist"], f"…e agrupa os arquivos por ela {r['g1']}")
    ok([x.split("|")[0] for x in r["g2"]] == ["00000.MTS", "00001.MTS+00002.MTS+00003.MTS"] and r["g2"][1].endswith("|6.0"), f"2) sem playlist, o relógio do vídeo acha a continuação {r['g2']}")
    with pg.expect_download() as dl: pg.evaluate("__a.click()")
    dl.value.save_as(f"{T}/junto.mp4")
    ori, jun = md5s(f"{T}/inteiro.m2ts"), md5s(f"{T}/junto.mp4")
    ok(len(ori) == len(jun) == r["r"]["quadros"] and len(ori) >= 179, f"3) todos os quadros no MP4 ({len(jun)} de {len(ori)})")
    ok(ori == jun, "…idênticos aos do original, quadro a quadro (md5)")
    pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", f"{T}/junto.mp4"], capture_output=True, text=True).stdout)
    cod = [s["codec_name"] for s in pr["streams"]]; ok(cod[0] == "h264" and len(cod) == 2 and cod[1] in ("aac", "opus"), f"…vídeo H.264 sem recodificar + som {cod} ({r['r']['som']})")
    ok(abs(float(pr["format"]["duration"]) - 6.0) < 0.15, f"…duração {float(pr['format']['duration']):.2f} s (6 s)")
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{T}/junto.mp4", "-map", "0:a", "-ac", "1", "-ar", "48000", "-f", "s16le", "-"], capture_output=True).stdout
    am = struct.unpack("<%dh" % (len(pcm) // 2), pcm); meio = am[48000:96000]; zc = sum(1 for i in range(1, len(meio)) if meio[i - 1] < 0 <= meio[i]); pico = max(abs(x) for x in meio)
    ok(abs(zc - 440) <= 4 and pico > 2000 and abs(len(am) / 48000 - 6.0) < 0.15, f"…som de 440 Hz inteiro ({zc} cruzamentos/s, pico {pico}, {len(am)/48000:.2f} s)")
    # 4) LER NO LUGAR (sem copiar): quadro exato em qualquer ponto, tocar com som, som do trecho
    LUG = """async(a)=>{const [nomes,tempos]=a;const fs=[];for(const n of nomes){const b=await (await fetch('/__t/'+n)).blob();fs.push(new File([b],n))}
     const F=await BWAvchd.abrirNoLugar(fs);const v=document.createElement('video');v.muted=true;v.preload='auto';v.style.cssText='position:fixed;left:0;top:0;width:160px;z-index:99999';document.body.appendChild(v);
     await new Promise(ok=>{v.onloadedmetadata=ok;v.src=F.url;setTimeout(ok,8000)});
     const cv=document.createElement('canvas');cv.width=64;cv.height=36;const cx=cv.getContext('2d',{willReadFrequently:true});
     const ir=t=>new Promise(ok=>{let f=false;v.onseeked=()=>{if(f)return;f=true;v.requestVideoFrameCallback(()=>ok(true));setTimeout(()=>ok(true),250)};v.currentTime=t;setTimeout(()=>{if(!f){f=true;ok(false)}},6000)});
     const res=[];for(const t of tempos){const o=await ir(t);cx.drawImage(v,0,0,64,36);res.push({t,ok:o,px:Array.from(cx.getImageData(0,0,64,36).data).filter((_,i)=>i%4!==3)})}
     await ir(1);v.muted=false;v.volume=0.01;try{await v.play()}catch(e){};await new Promise(k=>setTimeout(k,2000));const andou=v.currentTime-1;v.pause();
     const s=await F.lerSom(2,3);let cruz=0,pico=0;if(s)for(let i=1;i<s.L.length;i++){if(s.L[i-1]<0&&s.L[i]>=0)cruz++;pico=Math.max(pico,Math.abs(s.L[i]))}
     const C=BWAvchd._vivos().find(c=>c.el===v);const r={dur:F.dur,durV:v.duration,w:F.w,h:F.h,som:!!F.som,res,andou,erro:C&&C.erro,src:v.src,audio:v.webkitAudioDecodedByteCount,cruz,pico,n:s?s.L.length:0,lidos:0};
     v.removeAttribute('src');v.load();await new Promise(k=>setTimeout(k,500));r.soltou=BWAvchd._vivos().length===0;v.remove();BWAvchd.soltar(F);return r}"""
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{T}/inteiro.m2ts", "-an", "-vf", "scale=64:36", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
    fr = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 64 * 36 * 3).astype(np.int32)
    tempos = [0, 0.5, 1.99, 2.02, 4.0, 5.9, 3.01, 0.2]
    L = pg.evaluate(LUG, [["00001.MTS", "00002.MTS", "00003.MTS"], tempos])
    achou = [(x["t"], int(np.abs(fr - np.array(x["px"], dtype=np.int32)).mean(axis=1).argmin()), int(x["t"] * 30000 / 1001 + 1e-6)) for x in L["res"]]
    ok(abs(L["dur"] - 6.0) < 0.1 and abs(L["durV"] - L["dur"]) < 0.01 and L["w"] == 640 and L["h"] == 360, f"4) no lugar: o take de 3 pedaços abre como um só ({L['dur']:.2f} s, {L['w']}×{L['h']})")
    ok(all(x["ok"] for x in L["res"]) and all(k == e for _, k, e in achou), f"…o quadro mostrado é o EXATO em cada pulo, inclusive nas emendas dos pedaços {achou}")
    ok(L["andou"] > 1.5 and L["audio"] > 0 and not L["erro"], f"…toca ({L['andou']:.2f} s em 2 s) com som ({L['audio']} bytes decodificados) {L['erro'] or ''}")
    ok(L["n"] == 48000 and abs(L["cruz"] - 440) <= 3 and L["pico"] > 0.05, f"…o som do trecho 2–3 s sai exato: 440 Hz ({L['cruz']} cruzamentos, pico {L['pico']:.2f})")
    ok(L["src"].startswith("bwavchd:") and L["soltou"], "…o <video> guarda o endereço do take e solta tudo ao ser fechado")
    # 5) no editor: os 3 .MTS viram UM take, direto, sem cópia; vai para a linha do tempo e exporta
    pg.evaluate("__video.P().fmt='16:9'")
    pg.set_input_files("#veArq", [f"{T}/00001.MTS", f"{T}/00002.MTS", f"{T}/00003.MTS"])
    pg.wait_for_function("Object.keys(__video.MID).length >= 1", timeout=40000); pg.wait_for_timeout(1500)
    m = pg.evaluate("Object.values(__video.MID).map(m=>({n:m.nome,t:m.tipo,r:!!m.ruim,d:m.dur,av:!!m.avchd,capa:(m.capa||'').length,ped:m.pedacos,id:m.id}))")
    ok(len(m) == 1 and m[0]["t"] == "video" and not m[0]["r"] and abs(m[0]["d"] - 6.0) < 0.2 and m[0]["av"] and m[0]["ped"] == 3 and "3 pedaços" in m[0]["n"] and m[0]["capa"] > 500, f"5) no editor os 3 .MTS viram UM take lido no lugar, com miniatura {[(x['n'], x['ped'], x['capa']) for x in m]}")
    ok(pg.evaluate("__veAvchd.pend().length") == 0 and not pg.locator("#veAvchd").count(), "…sem botão de juntar (não precisa mais)")
    pg.evaluate(f"__video.addClip(__video.MID['{m[0]['id']}'])"); pg.wait_for_timeout(1200); tot = pg.evaluate("__video.total()")
    pg.evaluate("__video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
    pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000)
    import base64, re
    b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
    arq = f"{T}/saida.mp4"; open(arq, "wb").write(base64.b64decode(b64)); rr = pg.evaluate("window.__veRender||null"); print("   render:", rr)
    raw2 = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-an", "-vf", "scale=64:36", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
    f2 = np.frombuffer(raw2, dtype=np.uint8).reshape(-1, 64 * 36 * 3).astype(np.int32)
    casa = [(k, int(np.abs(fr - f2[k]).mean(axis=1).argmin())) for k in range(0, len(f2), 7)]; ruim = [(k, o) for k, o in casa if abs(o - k * (30000 / 1001) / 30) > 1.01]
    ok(abs(tot - 6.0) < 0.2 and abs(len(f2) - round(tot * 30)) <= 1, f"…exporta o take inteiro ({len(f2)} quadros para {tot:.2f} s)")
    ok(not ruim, f"…cada quadro do arquivo é o quadro certo do take, sem repetir nem pular (fora do lugar: {ruim[:6]})")
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-map", "0:a", "-ac", "1", "-ar", "48000", "-f", "s16le", "-"], capture_output=True).stdout
    am = struct.unpack("<%dh" % (len(pcm) // 2), pcm); meio = am[96000:144000]; zc = sum(1 for i in range(1, len(meio)) if meio[i - 1] < 0 <= meio[i]); pico = max([abs(x) for x in meio] or [0])
    ok(abs(zc - 440) <= 4 and pico > 1500, f"…com o som do take (440 Hz: {zc} cruzamentos/s, pico {pico})")
    # 6) quem prefere o arquivo único continua podendo juntar
    pg.evaluate("localStorage.setItem('ui_ve_avchd','juntar'); Object.keys(__video.MID).forEach(k=>delete __video.MID[k])")
    pg.set_input_files("#veArq", [f"{T}/00001.MTS", f"{T}/00002.MTS", f"{T}/00003.MTS"])
    pg.wait_for_function("Object.values(__video.MID).some(m=>/3partes/.test(m.nome))", timeout=40000); pg.wait_for_timeout(1500)
    m2 = pg.evaluate("Object.values(__video.MID).map(m=>({n:m.nome,r:!!m.ruim,d:m.dur,av:!!m.avchd}))")
    ok(len(m2) == 1 and not m2[0]["av"] and not m2[0]["r"] and abs(m2[0]["d"] - 6.0) < 0.2, f"6) com a opção de juntar, os pedaços viram um MP4 só, como antes {m2}")
    ok(not er, f"sem erro de JS {er[:2]}")
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
raise SystemExit(1 if falhas else 0)
