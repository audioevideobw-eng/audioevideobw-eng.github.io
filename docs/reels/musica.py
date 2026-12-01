import base64, sys
TRI=sys.argv[1] if len(sys.argv)>1 else 'corporativa'; SAI=sys.argv[2] if len(sys.argv)>2 else 'musica.wav'
DURS=sys.argv[3] if len(sys.argv)>3 else '24.5'
from playwright.sync_api import sync_playwright
js=open('/home/claude/audioevideobw-eng.github.io/assets/bw-trilhas.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.set_content('<html></html>'); pg.add_script_tag(content=js)
    s=pg.evaluate("""async()=>{const buf=await BWTrilhas.gerar('"""+TRI+"""',"""+DURS+""");const n=buf.length,ch=2,sr=buf.sampleRate;
    const dv=new DataView(new ArrayBuffer(44+n*ch*2));const w=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
    w(0,'RIFF');dv.setUint32(4,36+n*ch*2,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,ch,true);
    dv.setUint32(24,sr,true);dv.setUint32(28,sr*ch*2,true);dv.setUint16(32,ch*2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n*ch*2,true);
    const a=buf.getChannelData(0),c=buf.getChannelData(1);let o=44;for(let i=0;i<n;i++){for(const x of [a[i],c[i]]){dv.setInt16(o,Math.max(-1,Math.min(1,x))*32767,true);o+=2}}
    let bin='';const u=new Uint8Array(dv.buffer);for(let i=0;i<u.length;i+=32768)bin+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(bin)}""")
    open(SAI,'wb').write(base64.b64decode(s)); b.close()
