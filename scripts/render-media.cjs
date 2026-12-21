/* Optional offline asset generation. Requires @napi-rs/canvas and ffmpeg. */
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const {createCanvas}=require(process.env.RITMO_CANVAS_MODULE||'@napi-rs/canvas');
global.window={devicePixelRatio:1};
require('../dist/exercise.js');
const {guides,renderFrame}=window.RitmoMotion;
const out=path.resolve(__dirname,'../dist/media');
fs.mkdirSync(out,{recursive:true});
const width=480,height=268,fps=12;
const c=createCanvas(width,height);c.getBoundingClientRect=()=>({width,height});
for(const [id,g] of Object.entries(guides)){
 const phases=id==='wrists'?[0,0.25]:[0,0.5];
 for(const [i,phase] of phases.entries()){
  renderFrame(c,id,phase);
  fs.writeFileSync(path.join(out,id+'-'+(i?'move':'start')+'.webp'),c.toBuffer('image/webp',65));
 }
 const count=Math.round(g.cycle*fps),frames=[];
 for(let i=0;i<count;i++){renderFrame(c,id,i/(count-1));frames.push(Buffer.from(c.getContext('2d').getImageData(0,0,width,height).data));}
 const target=path.join(out,id+'-demo.mp4');
 const run=spawnSync('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pixel_format','rgba','-video_size',width+'x'+height,'-framerate',String(fps),'-i','pipe:0','-c:v','libx264','-preset','fast','-crf','26','-pix_fmt','yuv420p','-movflags','+faststart','-an',target],{input:Buffer.concat(frames),maxBuffer:1024*1024});
 if(run.status!==0)throw Error(String(run.stderr||run.error));console.log(id,fs.statSync(target).size);
}
