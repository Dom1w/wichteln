import * as T from './three.module.min.js';

function star(){
  // Fold each pair of triangular faces along a radial ridge.
  const positions=[];
  for(let i=0;i<16;i++){
    const point=j=>{
      const a=j*Math.PI/8;
      const r=j%2?.28:(j%4?.68:1);
      return [r*Math.cos(a),r*Math.sin(a),0];
    };
    positions.push(0,0,.32,...point(i),...point(i+1),0,0,-.32,...point(i+1),...point(i));
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.computeVertexNormals();
  return new T.Mesh(geo,new T.MeshStandardMaterial({color:0xffcd6b,metalness:.45,roughness:.28,emissive:0x995011}));
}

export function winter(canvas,initialPause){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,1,3000);
  const gold=star(),light=new T.DirectionalLight(0xffefd4,4);
  light.position.set(-2,3,4);
  scene.add(gold,light,new T.AmbientLight(0xfff0cc,1.9));
  gold.visible=false;
  const count=260,positions=new T.BufferAttribute(new Float32Array(count*3),3);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',positions);
  const map=document.createElement('canvas');
  map.width=map.height=64;
  const ctx=map.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);
  g.addColorStop(0,'white');g.addColorStop(.34,'#ffffffe0');g.addColorStop(1,'#ffffff00');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  const texture=new T.CanvasTexture(map);
  const flakes=new T.Points(geo,new T.PointsMaterial({map:texture,size:8,transparent:true,opacity:.72,depthWrite:false}));
  flakes.frustumCulled=false;
  scene.add(flakes);
  const seeds=Array.from({length:count},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
  const dust=Array.from({length:46},()=>{
    const spark=new T.Sprite(new T.SpriteMaterial({map:texture,color:0xffcd60,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    scene.add(spark);spark.visible=false;
    return spark;
  });
  let w,h,focal,time=0,last=0,frame,paused,flight,gust;
  function fit(){
    w=innerWidth;h=innerHeight;focal=h/(2*Math.tan(26*Math.PI/180));
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));
    renderer.setSize(w,h,false);
    geo.setDrawRange(0,Math.min(count,Math.round(w*h/5300)+42));
  }
  fit();window.addEventListener('resize',fit);
  function trail(now){
    const {x,y,u,v,start}=flight;
    const t=Math.min((now-start)/1800,1);
    function point(s){
      const f=s*s*(3-2*s);
      const z=850-510*f;
      const dx=x+(u-x)*f+Math.sin(2*Math.PI*s)*Math.min(90,w*.12);
      const dy=y+(v-y)*f-60*Math.sin(Math.PI*s);
      return new T.Vector3((dx-w/2)*z/focal,(h/2-dy)*z/focal,-z);
    }
    gold.position.copy(point(t));
    gold.rotation.set(.38*Math.sin(t*7),Math.PI*2*t,.42*Math.sin(t*5));
    gold.scale.setScalar(Math.min(66,60*680/focal)*Math.min(1,t*5,(1-t)*7));
    dust.forEach((p,i)=>{
      const s=t-i*.006;
      p.visible=s>=0 && t<1;
      if(!p.visible)return;
      p.position.copy(point(s));
      p.position.x+=Math.sin(i*42)*i*.54;
      p.position.y+=Math.cos(i*25)*i*.27;
      p.scale.setScalar((9+i%9)*Math.min(1,(1-t)*8));
      p.material.opacity=1-i/46;
    });
    if(t>=1){gold.visible=false;flight=null}
  }
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(now-last<(flight?15:32))return;
    time+=Math.min(.08,(now-last)/1000);
    last=now;
    for(let i=0;i<geo.drawRange.count;i++){
      const [x,y,a,b]=seeds[i],z=290+a*1050;
      let dx=((x*(w+100)+time*7+Math.sin(time*.6+b*17)*20)%(w+100))-50-w/2;
      let dy=h/2+12-(y*(h+24)+time*(12+16*b)*600/z)%(h+24);
      if(gust){
        const [px,py]=gust(dx+w/2,h/2-dy,now,1-a);
        dx=px-w/2;dy=h/2-py;
      }
      positions.setXYZ(i,dx*z/focal,dy*z/focal,-z);
    }
    positions.needsUpdate=true;
    if(flight) trail(now);
    renderer.render(scene,camera);
  }
  function pause(value){
    paused=value;
    cancelAnimationFrame(frame);
    canvas.hidden=paused;
    if(!paused)frame=requestAnimationFrame(tick);
  }
  pause(initialPause);
  return {pause,wind(fn){gust=fn},fly(from,to){
    if(paused)return;
    flight={start:performance.now(),x:from.left+from.width/2,y:from.top+from.height/2,u:to.left+to.width/2,v:to.top+to.height*.45};
    gold.visible=true;
  }};
}
