const fs=require('fs');global.sampleRate=48000;let P;global.AudioWorkletProcessor=class{};global.registerProcessor=(n,c)=>{P=c};
eval(fs.readFileSync(process.argv[2],'utf8'));
function roda(x,sib,eco){const p=new P(),y=new Float32Array(x.length);for(let i=0;i+128<=x.length;i+=128){const o=[new Float32Array(128)];p.process([[x.subarray(i,i+128)]],[o],{sib:[sib],eco:[eco]});y.set(o[0],i)}return y}
const rms=(a,i0,i1)=>{let s=0;for(let i=i0;i<i1;i++)s+=a[i]*a[i];return 10*Math.log10(s/(i1-i0)+1e-12)};
const sr=48000,N=sr*2;
// eco: palavra (0-0.3s) + rabo que decai devagar
let x=new Float32Array(N),seed=1;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2147483648-1};
for(let i=0;i<N;i++){const t=i/sr;x[i]=t<0.3?0.5*Math.sin(2*Math.PI*220*t):0.5*Math.exp(-(t-0.3)*3)*0.25*rnd()}
let y=roda(x,0,1);const r={ecoPalavra:rms(y,2000,14000)-rms(x,2000,14000),ecoRabo:rms(y,sr*0.6,sr*1.2)-rms(x,sr*0.6,sr*1.2)};
// sib: voz 200 Hz constante + rajada de 7 kHz entre 0.8 e 1.1 s
x=new Float32Array(N);for(let i=0;i<N;i++){const t=i/sr;x[i]=0.3*Math.sin(2*Math.PI*200*t)+(t>0.8&&t<1.1?0.25*Math.sin(2*Math.PI*7000*t):0)+0.01*Math.sin(2*Math.PI*7000*t)}
y=roda(x,1,0);
const banda=(a,i0,i1,f)=>{let re=0,im=0;for(let i=i0;i<i1;i++){re+=a[i]*Math.cos(2*Math.PI*f*i/sr);im+=a[i]*Math.sin(2*Math.PI*f*i/sr)}return 20*Math.log10(2*Math.hypot(re,im)/(i1-i0)+1e-9)};
r.sibSss=banda(y,sr*0.9,sr*1.05,7000)-banda(x,sr*0.9,sr*1.05,7000);r.sibVoz=banda(y,sr*0.9,sr*1.05,200)-banda(x,sr*0.9,sr*1.05,200);r.sibForaAgudo=banda(y,sr*0.3,sr*0.6,7000)-banda(x,sr*0.3,sr*0.6,7000);
y=roda(x,0,0);let d=0;for(let i=0;i<N-128;i++)d=Math.max(d,Math.abs(y[i]-x[i]));r.neutro=d;console.log(JSON.stringify(r));
