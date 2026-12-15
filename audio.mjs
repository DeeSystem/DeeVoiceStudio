export function wav(samples, rate) {
  const b = new Uint8Array(44 + samples.length * 2), v = new DataView(b.buffer);
  for (const [o,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']]) b.set(new TextEncoder().encode(s),o);
  for (const [o,x] of [[4,b.length-8],[16,16],[24,rate],[28,rate*2],[40,b.length-44]]) v.setUint32(o,x,true);
  for (const [o,x] of [[20,1],[22,1],[32,2],[34,16]]) v.setUint16(o,x,true);
  for(let i=0;i<samples.length;i++){const f=Math.max(-1,Math.min(1,samples[i]||0));v.setInt16(44+i*2,f<0?f*32768:f*32767,true);}
  return b;
}
export function quality(s) {
  let peaks=0, sum=0;
  for(const x of s){if(Math.abs(x)>=.99)peaks++;sum+=x*x;}
  return {clipped:s.length>0&&peaks/s.length>.001,quiet:s.length===0||Math.sqrt(sum/s.length)<.008};
}
function crc32(s){let c=-1;for(const x of s){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^(-(c&1)&0xedb88320);}return (c^-1)>>>0;}
export function zip(files){
  const enc=new TextEncoder(), out=[], cd=[]; let offset=0, size=0;
  for(const [name,data] of files){
    const n=enc.encode(name), c=crc32(data), l=new Uint8Array(30+n.length), h=new Uint8Array(46+n.length);
    const lv=new DataView(l.buffer), hv=new DataView(h.buffer);
    for(const [i,x] of [[0,0x04034b50],[14,c],[18,data.length],[22,data.length]])lv.setUint32(i,x,true);
    for(const [i,x] of [[0,0x02014b50],[16,c],[20,data.length],[24,data.length],[42,offset]])hv.setUint32(i,x,true);
    lv.setUint16(4,20,true);lv.setUint16(12,33,true);lv.setUint16(26,n.length,true);
    hv.setUint16(4,20,true);hv.setUint16(6,20,true);hv.setUint16(14,33,true);hv.setUint16(28,n.length,true);
    l.set(n,30);h.set(n,46);out.push(l,data);cd.push(h);offset+=l.length+data.length;size+=h.length;
  }
  const end=new Uint8Array(22), v=new DataView(end.buffer);
  v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);
  v.setUint32(12,size,true);v.setUint32(16,offset,true);
  return new Blob([...out,...cd,end],{type:'application/zip'});
}
