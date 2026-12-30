const $ = id=>document.getElementById(id)
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
const fps=30, ctx=new AudioContext(), ink='#311e37', cream='#ffedcd'
let buffer, source, start, playing=false, duration=5, position=0
let frames=Array.from({length:150},(_,i)=>Math.abs(Math.sin(i*.32))*Math.max(0,Math.sin(i*.12)))
$('seek').max=duration
$('video').disabled=true
function oval(x,y,w,h,color){
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,Math.PI*2)
  c.fill()
}
function draw(t,m){
  const sky=c.createLinearGradient(0,0,0,720)
  sky.addColorStop(0,'#38316a')
  sky.addColorStop(1,'#ffb598')
  c.fillStyle=sky
  c.fillRect(0,0,1280,720)
  oval(1010,161,79,79,'#fff0c9')
  for(let i=0;i<48;i++){
    const r=2+Math.sin(i+t*2)
    oval((i*379)%1280,(i*73)%380,r,r,'#fff4dd')
  }
  for(let i=0;i<3;i++)for(let j=0;j<7;j++)
    oval(j*250,670+i*78+Math.cos(j*2+i)*70,320,228,['#815a89','#493e72','#27294e'][i])
  c.save()
  c.translate(640,381+Math.sin(t*3)*6-10*m)
  oval(0,346,180,210,'#ea6636')
  oval(0,340,104,161,cream)
  c.rotate(.05*Math.sin(t*2))
  for(const s of [-1,1]){
    c.save()
    c.scale(s,1)
    c.beginPath()
    c.moveTo(55,-150)
    c.quadraticCurveTo(233,-380,244,-265)
    c.quadraticCurveTo(259,-123,197,-26)
    c.fillStyle=ink
    c.fill()
    c.beginPath()
    c.moveTo(110,-139)
    c.lineTo(211,-239)
    c.lineTo(199,-60)
    c.fillStyle='#ff947e'
    c.fill()
    c.restore()
  }
  oval(0,0,250,210,'#ff823e')
  oval(0,104,194,110,cream)
  for(const s of [-1,1]){
    oval(s*125,68,124,91,cream)
    const blink=Math.max(.06,Math.min(1,Math.abs((t+.6)%2.9-1.45)*11))
    oval(s*105,-12,24,36*blink,ink)
    if(blink>.5)oval(s*105-6,-23,7,9,'white')
    oval(s*105,-76-9*m,24,6,ink)
    oval(s*166,51,32,14,'#ffb29c')
  }
  oval(0,37,35,22,ink)
  oval(-9,30,10,4,'#785668')
  oval(0,112,38-11*m,4+39*m,ink)
  if(m>.15)oval(0,112+23*m,18,11*m,'#ff8195')
  c.restore()
}
function opening(i){return Math.min(1,(frames[i]||0)*Number($('gain').value))}
function render(){
  draw(position,opening(Math.floor(position*fps)))
  $('seek').value=position
  $('clock').textContent=position.toFixed(1)+' / '+duration.toFixed(1)+' s'
}
function stop(){
  playing=false
  if(source){source.stop();source.disconnect();source=null}
  $('play').textContent='▶ Play'
}
function tick(){
  if(playing){
    position=Math.min(duration,ctx.currentTime-start)
    if(position>=duration)stop()
    render()
  }
  requestAnimationFrame(tick)
}
render()
tick()
function begin(destination){
  if(position>=duration)position=0
  start=ctx.currentTime-position
  if(buffer){
    source=ctx.createBufferSource()
    source.buffer=buffer
    source.connect(ctx.destination)
    if(destination)source.connect(destination)
    source.start(0,position)
  }
  playing=true
  $('play').textContent='Pause'
}
$('play').onclick=async()=>{
  await ctx.resume()
  if(playing)stop()
  else begin()
}
$('seek').oninput=()=>{stop();position=Number($('seek').value);render()}
$('gain').oninput=render
const supported=window.MediaRecorder && canvas.captureStream && MediaRecorder.isTypeSupported('video/webm')
function lock(busy){
  document.querySelectorAll('input,button').forEach(el=>el.disabled=busy)
  $('video').disabled=busy||!buffer||!supported
}
$('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  stop()
  lock(true)
  try{
    if(file.size>25000000)throw Error()
    const audio=await ctx.decodeAudioData(await file.arrayBuffer())
    if(audio.duration>60)throw Error()
    frames=analyze(audio,fps)
    buffer=audio
    duration=audio.duration
    $('seek').max=duration
    position=0
    render()
    $('status').textContent=file.name+(supported?' · Ready':' · WebM unavailable in this browser')
  }catch{
    $('status').textContent='Could not load. Try a WAV or MP3 up to 60 seconds and 25 MB. Previous clip retained.'
  }finally{lock(false);e.target.value=''}
}
function save(blob,name){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('json').onclick=()=>save(new Blob([JSON.stringify({
  fps,duration,opening:frames.map((_,i)=>+opening(i).toFixed(4))
})],{type:'application/json'}),'chatterfox.json')
$('video').onclick=async()=>{
  stop()
  lock(true)
  let stream
  try{
    await ctx.resume()
    const dest=ctx.createMediaStreamDestination()
    stream=canvas.captureStream(fps)
    stream.addTrack(dest.stream.getAudioTracks()[0])
    const recorder=new MediaRecorder(stream,{mimeType:'video/webm'})
    const chunks=[]
    recorder.ondataavailable=e=>chunks.push(e.data)
    position=0
    render()
    $('status').textContent='Recording in real time. Keep this tab visible.'
    await new Promise((resolve,reject)=>{
      recorder.onstop=resolve
      recorder.onerror=reject
      recorder.start()
      begin(dest)
      source.onended=()=>{if(recorder.state==='recording')recorder.stop()}
    })
    save(new Blob(chunks,{type:'video/webm'}),'chatterfox.webm')
    $('status').textContent='Export complete.'
  }catch{
    $('status').textContent='Export failed. Try a current desktop version of Chrome or Edge.'
  }finally{
    stop()
    stream?.getTracks().forEach(track=>track.stop())
    lock(false)
  }
}
