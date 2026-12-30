const test = require('node:test')
const assert = require('node:assert/strict')
const analyze = require('./cues')
function clip(...channels){
  return {sampleRate:300, length:channels[0].length,numberOfChannels:channels.length,getChannelData:i=>channels[i]}
}
const quiet = Array(30).fill(0)
const loud = Array(30).fill(.25)
test('silence keeps the mouth closed',()=>assert.deepEqual(analyze(clip(quiet)),[0,0,0]))
test('opposite stereo channels retain energy',()=>{
  const values=analyze(clip(loud,loud.map(x=>-x)))
  assert.ok(values.every(x=>x>.8 && x<=1))
})
test('opens quickly and closes after speech',()=>{
  const v=analyze(clip([...quiet,...loud,...quiet,...quiet]))
  assert.ok(v[3]>.8 && v[6]<v[5] && v.at(-1)===0)
})
test('partial last frame retained',()=>assert.equal(analyze(clip([...quiet,.1])).length,4))
