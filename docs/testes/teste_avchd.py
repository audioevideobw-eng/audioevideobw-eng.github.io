#!/usr/bin/env python3
"""AVCHD — takes de filmadora partidos em pedaços (02/12, dono: "se separam em vários pedaços e são unidos no Adobe de forma perfeita, faça igual").
Monta um take AVCHD de teste (H.264 + som PCM de Blu-ray em MPEG-TS de 192 bytes), corta em 3 pedaços como a câmera faz (no limite de um pacote) e confere:
1) playlist (.MPL feita aqui no formato da câmera): os pedaços com condição 6 viram UM take;
2) sem playlist: o relógio do vídeo acha a continuação (e não junta um take que não é continuação);
3) juntar: MP4 com TODOS os quadros, idênticos aos do original (md5 quadro a quadro), duração certa e som 440 Hz;
4) no editor: escolher os 3 .MTS no ＋ IMPORTAR põe UM take na biblioteca, que abre.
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
    # 4) no editor
    pg.set_input_files("#veArq", [f"{T}/00001.MTS", f"{T}/00002.MTS", f"{T}/00003.MTS"])
    pg.wait_for_function("Object.keys(__video.MID).length >= 1", timeout=40000); pg.wait_for_timeout(2500)
    m = pg.evaluate("Object.values(__video.MID).map(m=>({n:m.nome,t:m.tipo,r:!!m.ruim,d:m.dur}))")
    ok(len(m) == 1 and m[0]["t"] == "video" and not m[0]["r"] and abs(m[0]["d"] - 6.0) < 0.2 and "3partes" in m[0]["n"], f"4) os 3 .MTS viram UM take na biblioteca, que abre {m}")
    ok(pg.evaluate("__veAvchd.pend().length") == 0 and not pg.locator("#veAvchd").count(), "…sem botão pendente (take pequeno entra sozinho)")
    ok(not er, f"sem erro de JS {er[:2]}")
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
raise SystemExit(1 if falhas else 0)
