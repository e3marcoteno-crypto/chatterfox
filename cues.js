// One normalized mouth opening per animation frame, across all channels.
function analyze(buffer, fps = 30) {
  const channels = Array.from({length:buffer.numberOfChannels}, (_,i)=>buffer.getChannelData(i))
  const step = buffer.sampleRate / fps
  const frames = []
  for(let f=0; f<Math.ceil(buffer.length/step); f++){
    const start = Math.floor(f*step), end = Math.min(buffer.length, Math.floor((f+1)*step))
    let energy = 0
    for(const channel of channels)
      for(let i=start;i<end;i++) energy += channel[i] ** 2
    frames.push(Math.sqrt(energy / (channels.length * Math.max(1,end-start))))
  }
  const sorted = [...frames].sort((a,b)=>a-b)
  const peak = Math.max(.035,sorted[Math.floor(.96*frames.length)] || 0)
  let previous = 0
  return frames.map(level=>{
    const target = Math.sqrt(Math.min(1,Math.max(0,(level-.008)/(peak-.008))))
    previous += (target-previous)*(target>previous ? .86 : .55)
    return previous < .03 ? 0 : previous
  })
}
if(typeof module !== 'undefined') module.exports = analyze
