import {wav,quality,zip} from './audio.mjs';
const $=id=>document.getElementById(id), maxTakes=10, maxMs=300000, takes=[];
let state='idle', session, serial=0;
const say=s=>$('status').textContent=s;
function sync(){
  $('record').disabled=state!=='idle'||!$('consent').checked||takes.length>=maxTakes;
  $('stop').disabled=state!=='recording';$('export').disabled=!takes.length;
  $('prompt').disabled=state!=='idle';$('consent').disabled=state!=='idle';
  $('empty').hidden=!!takes.length;
}
$('consent').onchange=sync;
function timer(ms){let n=Math.floor(ms/1000);$('clock').textContent=[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');}
$('record').onclick=async()=>{
  if(state!=='idle'||!$('consent').checked||takes.length>=maxTakes)return;
  if(!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder||!globalThis.AudioContext){say('Recording is unavailable. Use a current browser over HTTPS.');return;}
  state='requesting';sync();timer(0);say('Waiting for microphone permission.');
  let stream, ctx;
  try {
    stream=await navigator.mediaDevices.getUserMedia({video:false,audio:{channelCount:{ideal:1},echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    ctx=new AudioContext();await ctx.resume();
    const recorder=new MediaRecorder(stream), chunks=[], transcript=$('prompt').value.trim();
    const start=performance.now();
    const stopTracks=()=>stream.getTracks().forEach(t=>t.stop());
    let failed=false;
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    recorder.onerror=()=>{failed=true;stop();};
    recorder.onstop=async()=>{
      state='processing';sync();clearInterval(session?.timer);stopTracks();
      try{
        if(failed||!chunks.length)throw Error('Empty take');
        const decoded=await ctx.decodeAudioData(await new Blob(chunks,{type:recorder.mimeType}).arrayBuffer());
        const mono=new Float32Array(decoded.length);
        for(let ch=0;ch<decoded.numberOfChannels;ch++){const channel=decoded.getChannelData(ch);for(let i=0;i<mono.length;i++)mono[i]+=channel[i]/decoded.numberOfChannels;}
        if(decoded.duration<.35)throw Error('Too short');
        const data=wav(mono,decoded.sampleRate), q=quality(mono), url=URL.createObjectURL(new Blob([data],{type:'audio/wav'}));
        takes.push({name:'take-'+String(++serial).padStart(3,'0')+'.wav',transcript,data,q,url,rate:decoded.sampleRate,seconds:decoded.duration});
        render();say('Take saved locally. Listen back before exporting.');
      }catch{say('Could not decode this take, or it was too short. Try recording again.');}
      finally{await ctx.close().catch(()=>{});session=null;state='idle';sync();}
    };
    recorder.start(1000);session={recorder,stream,timer:setInterval(()=>{const ms=performance.now()-start;timer(Math.min(ms,maxMs));if(ms>=maxMs)stop();},200)};
    state='recording';sync();say('Recording. Speak naturally and leave short pauses.');
  }catch{stream?.getTracks().forEach(t=>t.stop());if(ctx)await ctx.close().catch(()=>{});session=null;state='idle';sync();say('Could not start recording. Check microphone permission and try again.');}
};
function stop(){if(session?.recorder.state==='recording'){state='processing';sync();session.recorder.stop();session.stream.getTracks().forEach(t=>t.stop());}}
$('stop').onclick=stop;
function render(){
  $('takes').replaceChildren();
  for(const t of takes){
    const box=document.createElement('article');box.className='take';
    const title=document.createElement('strong');title.textContent=t.name+' / '+t.seconds.toFixed(1)+' s';
    const audio=document.createElement('audio');audio.src=t.url;audio.controls=true;audio.preload='metadata';
    const p=document.createElement('p');p.className='muted';p.textContent=t.q.clipped?'Possible clipping. Try moving farther from the mic.':t.q.quiet?'Low level. Try speaking a little closer to the mic.':'No low-level or clipping warning. Listen back to check for noise.';
    const del=document.createElement('button');del.textContent='Delete '+t.name;del.onclick=()=>{URL.revokeObjectURL(t.url);takes.splice(takes.indexOf(t),1);render();sync();};
    box.append(title,audio,p,del);$('takes').append(box);
  }
}
$('export').onclick=()=>{
  if(!takes.length)return;
  const manifest={schema_version:1,format:'PCM signed 16-bit mono WAV',takes:takes.map(({name,transcript,rate,seconds,q})=>({file:'audio/'+name,transcript,sample_rate_hz:rate,duration_seconds:seconds,quality:q}))};
  const blob=zip([...takes.map(t=>['audio/'+t.name,t.data]),['manifest.json',new TextEncoder().encode(JSON.stringify(manifest,null,2))]]);
  const url=URL.createObjectURL(blob), a=document.createElement('a');a.href=url;a.download='deevoice-dataset.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
};
addEventListener('pagehide',()=>{session?.stream.getTracks().forEach(t=>t.stop());for(const t of takes)URL.revokeObjectURL(t.url);});
sync();
