const fs = require("node:fs");
const { chromium } = require("playwright");
process.chdir(__dirname + "/..");
const bundle = require("esbuild").buildSync({
  stdin: {
    contents: `
 import * as T from 'three'
 import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 import {image,createRig} from './model/rig'
 window.exportGuard=async function(){
 await image.decode()
 const {scene,bones,pose,skin}=createRig()
 const tracks=[],times=[],keys=bones.map(()=>({p:[],q:[]}))
 // Smooth the wrap at the last 1.5 seconds by blending two copies of the pose.
 for(let j=0;j<=240;j++){
   const t=j/24
   pose(t,0,0);times.push(t)
   const sample=bones.map(b=>[b.position.clone(),b.quaternion.clone()])
   if(t>8.5){
    pose(t-10,0,0)
    const f=T.MathUtils.smoothstep(t,8.5,10)
    bones.forEach((b,k)=>{sample[k][0].lerp(b.position,f);sample[k][1].slerp(b.quaternion,f)})
   }
   sample.forEach(([p,q],i)=>{keys[i].p.push(...p.toArray());keys[i].q.push(...q.toArray())})
 }
 bones.forEach((b,i)=>{
 tracks.push(new T.VectorKeyframeTrack(b.name+'.position',times,keys[i].p))
 tracks.push(new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,keys[i].q))
 })
 const clip=new T.AnimationClip('Guard · idle',10,tracks)
 const holder=new T.Group();holder.name='Yanran - front view'
 holder.add(...scene.children.slice())
 holder.scale.setScalar(.001)
 holder.position.set(-1.18,0,0)
 scene.add(holder)
 const glb=await new GLTFExporter().parseAsync(scene,{binary:true,animations:[clip]})
 const loaded=await new GLTFLoader().parseAsync(glb,'')
 let checked
 loaded.scene.traverse(n=>{if(n.isSkinnedMesh)checked=n})
 if(!checked||checked.skeleton.bones.length!==8||loaded.animations[0]?.duration!==10)throw Error('GLB check failed')
 const reader=new FileReader()
 const data=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob([glb]))})
 return {data,count:skin.geometry.index.count/3}
 }`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  loader: { ".png": "dataurl" },
});
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage();
    await p.addScriptTag({ content: bundle.outputFiles[0].text });
    const { data, count } = await p.evaluate(() => window.exportGuard());
    fs.writeFileSync("model/Yanran.glb", Buffer.from(data, "base64"));
    console.log("Reimported GLB: 8 joints, 10 s, triangles:", count);
  } finally {
    await b.close();
  }
})();
