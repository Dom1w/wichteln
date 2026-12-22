import * as T from './three.module.min.js';
const {sin,cos}=Math;

// Coordinates are in metres. Bake moonlight and local lantern light into
// the static geometry so a whole village needs only one opaque draw call.
function landscape(){
  let seed=7834;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pts=[],rgb=[],lights=[],shine=[],palette=new Map();
  const tau=Math.PI*2, sin=Math.sin,cos=Math.cos;
  const snow=0xd4e4ff, pine=0x183a40, timber=0x633723, bark=0x371e18, cream=0xffe6bc;
  const gold=-0xffcc67, white=-0xfff1b1;
  let origin=[0,0,0],c=1,s=0;
  function local(x,y,z,angle=0){origin=[x,y,z];c=cos(angle);s=sin(angle)}
  function at(x,y,z){return [origin[0]+x*c+z*s,origin[1]+y,origin[2]+z*c-x*s]}
  function lamp(x,y,z,r,p=1){
    const v=at(x,y,z);
    if(p)lights.push([...v,r,p]);
    shine.push([...v,r]);
  }
  function triangle(a,b,d,color){
    pts.push(...a,...b,...d);
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],i=d[0]-a[0],j=d[1]-a[1],k=d[2]-a[2];
    let x=v*k-w*j,y=w*i-u*k,z=u*j-v*i;
    const length=Math.hypot(x,y,z)||1;
    x/=length;y/=length;z/=length;
    if(!palette.has(color))palette.set(color,new T.Color(Math.abs(color)));
    const base=palette.get(color);
    const moon=.52*Math.max(0,-.55*x+.8*y+.23*z);
    const bounce=.153+.036*y+.031*z;
    for(const point of [a,b,d]){
      if(color<0){rgb.push(base.r,base.g,base.b);continue}
      let light=0;
      for(const [lx,ly,lz,r,p] of lights){
        const dx=lx-point[0],dy=ly-point[1],dz=lz-point[2];
        const q=(dx*dx+dy*dy+dz*dz)/(r*r);
        if(q<3.6)light+=p*Math.max(.1,(dx*x+dy*y+dz*z)/(r*Math.sqrt(q+.02))+.32)*Math.exp(-1.6*q);
      }
      rgb.push(base.r*(bounce*.35+moon*.27+light*1.53),base.g*(bounce*.75+moon*.4+light*.52),base.b*(bounce*1.55+moon*.71+light*.115));
    }
  }
  function quad(a,b,d,e,col){triangle(a,b,d,col);triangle(a,d,e,col)}
  function box(x,y,z,w,h,d,col,angle=0){
    const p=[];
    for(const k of [-1,1])for(const j of [-1,1])for(const i of [-1,1]){
      const a=i*w/2,b=j*h/2;
      p.push(at(x+a*cos(angle)-b*sin(angle),y+b*cos(angle)+a*sin(angle),z+k*d/2));
    }
    for(const [a,b,d,e] of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]])quad(p[a],p[b],p[d],p[e],col);
  }
  function lathe(x,y,z,profile,color,n=12){
    let prev;
    for(const [h,r] of profile){
      const ring=Array.from({length:n},(_,i)=>at(x+r*sin(tau*i/n),y+h,z+r*cos(tau*i/n)));
      if(prev)for(let i=0;i<n;i++){
        const j=(i+1)%n;
        quad(prev[i],prev[j],ring[j],ring[i],color);
      }
      prev=ring;
    }
  }
  function ball(x,y,z,r,h,col,n=9){
    lathe(x,y,z,[-1,-.72,0,.72,1].map(t=>[t*h,r*Math.sqrt(1-t*t)]),col,n);
  }
  const depth=(x,z)=>z>-8?0:Math.min(4,(-8-z)*.12)*(1+.37*cos(x*.5)+.46*sin(z*.49));
  // Light positions for snow, roof edges and figures.
  for(const light of [[3.5,1.05,9,2.1,2.6],[3.6,.47,9.75,.98,2.3],[2.65,2.02,8.85,1.3,1.4],[3.1,2,-1,3,.8],[5.7,2.1,-.7,3,.86],[7.3,2,5,3.8,.7],[-2,1.4,1,2,.8]])
    lights.push(light);
  const posts=[[-1.85,10.7],[.25,8.4],[1.55,5.3],[-1.4,3.1],[.2,.7],[1.5,-1.7],[6.4,10.4]];
  for(const [x,z] of posts)lamp(x,1.16,z,1.4,1.9);
  // Jagged ranges with irregular snow lines.
  for(let range=0;range<3;range++){
    const strips=[];
    for(let i=0;i<=150;i++){
      const x=-100+i*1.34;
      const peak=range===0?16+4*cos(x*.16)+2.5*sin(x*.32)+1.4*sin(x*.63):range===1?10+3.4*cos(x*.17+2)+1.8*sin(x*.67):5+2*cos(x*.19+2.6);
      const h=peak+rand()*1.8,z=-57+range*15+rand()*2;
      strips.push(Array.from({length:10},(_,k)=>[x+sin(k*.41+i*.13)*k*.5+rand()*.65,h-k*(h+4)/9,z+k*1.6+rand()*1.7]));
      if(!i)continue;
      for(let k=0;k<9;k++){
        const a=strips[i-1][k],b=strips[i][k],d=strips[i-1][k+1],e=strips[i][k+1];
        const col=()=>range===2?0x183556:k+rand()*3<(range?2:4.3)?(range?0x6883af:0x9db6df):0x2d4376;
        triangle(d,e,b,col());triangle(d,b,a,col());
      }
    }
  }
  // Split-rail fence rising beside the path.
  for(const [x,z,yaw] of [[-2.85,10,.37],[.85,6.1,-.38],[5.87,10.05,-.13]]){
    local(x,0,z,yaw);
    for(let i=0;i<5;i++){
      box(0,.37,-i*.86,.11,.86,.112,timber);
      box(0,.83,-i*.86,.125,.08,.134,snow);
    }
    for(const y of [.29,.65])box(0,y,-1.7,.09,.08,3.54,timber);
    box(0,.72,-1.7,.11,.08,3.54,snow);
  }
  local(0,0,0);
  const field=(i,j)=>{
    const x=i*.65,z=j*.65;
    let shade=-.06+.035*sin(i*.7)*cos(j*.73);
    const path=Math.abs(x-.48-1.42*sin(z*.62-2.34));
    if(z>0 && path<.86)shade-=.044;
    return [x,depth(x,z)+shade,z];
  };
  for(let i=-49;i<49;i++)for(let j=-49;j<27;j++){
    const path=Math.abs(i*.65-.48-1.42*sin(j*.65*.62-2.34));
    quad(field(i,j),field(i,j+1),field(i+1,j+1),field(i+1,j),j>0&&path<1.09?0xcadbf4:snow);
  }
  function roof(w,d,h,r){
    for(const m of [-1,1]){
      const a=Math.atan2(r,w/2),l=Math.hypot(w/2,r);
      box(m*w/4,h+r/2,0,l+.19,.18,d,bark,-m*a);
      box(m*w/4,h+r/2+.155,0,l+.13,.18,d+.04,snow,-m*a);
      box(m*w/4,h+r/2-.078,d/2,l+.22,.15,.13,timber,-m*a);
    }
  }
  function windowAt(x,y,z,w,h,arch=false){
    box(x,y,z,w+.14,h+.14,.12,bark);
    box(x,y,z+.08,w,h,.04,rand()>.42?white:gold);
    if(arch){
      ball(x,y+h/2,z,w*.51,w*.51,gold,10);
      box(x,y+h/2,z+w*.51,w,.055,.05,timber);
    }
    box(x,y,z+.12,.045,h,.05,timber);
    box(x,y,z+.125,w,.05,.05,timber);
    box(x,y-h/2-.07,z+.1,w+.21,.09,.19,snow);
    lamp(x,y,z+.2,w*2.6,0);
  }
  function house(x,z,a,w,h){
    const d=w*.86;
    local(x,depth(x,z)-.1,z,a);
    box(0,h/2,0,w,h,d,rand()>.5?0xd29368:0xc18455);
    box(0,h*.8,0,w+.08,h*.44,d+.06,0x743c26);
    triangle(at(-w/2,h,d/2),at(w/2,h,d/2),at(0,h+w*.32,d/2),timber);
    roof(w+.74,d+.68,h-.22,w*.32+.25);
    for(const m of [-1,1]){
      windowAt(m*w*.31,h*.32,d/2+.02,w*.16,h*.27);
      windowAt(m*w*.25,h*.8,d/2+.04,w*.15,h*.22);
      box(m*(w/2+.05),h*.36,0,.04,h*.29,.63,gold);
    }
    box(0,.63,d/2+.03,.66,1.46,.1,bark);
    box(0,h*.62,d/2+.22,w+.15,.14,.52,timber);
    box(0,h*.72,d/2+.45,w+.16,.065,.09,snow);
    for(let i=-6;i<=6;i++)box(w*i/12,h*.67,d/2+.45,.076,h*.115,.078,timber);
    for(const m of [-1,1])box(m*w*.47,h*.28,d/2,.12,h*.63,.15,timber);
    box(-w*.26,h+w*.22,0,.46,1.42,.51,0x844444);
    box(-w*.26,h+w*.22+.75,0,.55,.13,.61,snow);
  }
  for(let j=0;j<3;j++)for(let i=-5;i<=5;i++)house(i*5.7+rand()*2,-21+j*5.7+rand(),rand()-.5,3.5+rand(),2.45+rand());
  house(-5,-1.6,.28,4.7,3.3);house(-11,1,.5,4.3,3.2);house(11,-4,-.17,4.5,3.35);
  function spruce(x,z,h,decorated=false){
    local(x,depth(x,z)-.13,z,0);
    box(0,h*.21,0,h*.056,h*.42,h*.056,bark);
    const count=decorated?12:h>5?7:4;
    for(let k=0;k<count;k++){
      const f=k/count,y=h*(.12+f*.79),r=h*.251*(1-.83*f),dh=h*(.28-.12*f);
      const n=decorated?32:h>5?16:9;
      const top=at(0,y+dh,0);
      let prev,first;
      for(let i=0;i<=n;i++){
        const a=tau*i/n+k*.43,rad=r*(.83+.18*(i%2)+rand()*.12),drop=(i%2)*.052*h+rand()*.021*h;
        const v=(q,t)=>at(rad*q*cos(a),y+t-drop*q,rad*q*sin(a));
        const p=i===n?first:[v(1,0),v(.96,dh*.21),v(.63,dh*.5)];
        if(!i)first=p;
        if(prev){
          quad(p[0],prev[0],prev[1],p[1],pine);
          quad(p[1],prev[1],prev[2],p[2],decorated&&rand()>.56?pine:snow);
          triangle(p[2],prev[2],top,snow);
        }
        prev=p;
      }
      if(decorated)for(let i=0;i<18*(1-f)+3;i++){
        const a=rand()*tau;
        const pos=[r*.98*sin(a),y+rand()*.25,r*.98*cos(a)];
        ball(...pos,.038,.053,white,5);
        lamp(...pos,.31,0);
      }
    }
  }
  for(let i=0;i<100;i++)spruce(rand()*54-27,-25+rand()*17,1.8+rand()*4);
  for(const args of [[-8,5,8],[-4,3,4],[-12,8,7],[-6,10,6],[-1,-4,5.9],[.35,-4.7,4.1],[8.8,-1,7],[11,4,8],[6.9,5.2,8.15,true],[9,6.8,5]])spruce(...args);
  // Plastered nave and copper onion dome.
  local(4.5,0,-4,-.24);
  box(0,1.9,0,5.1,4.1,5.8,cream);
  triangle(at(-2.55,3.9,2.9),at(2.55,3.9,2.9),at(0,5.93,2.9),cream);
  roof(5.8,6.6,3.66,2.33);
  for(const x of [-2.4,-.22,2.38])box(x,1.94,2.93,.19,4.14,.2,0xdbb57d);
  for(const x of [.41,1.68])windowAt(x,2.16,2.98,.61,1.8,true);
  box(0,3.78,2.97,5.3,.16,.23,cream);
  local(2.63,0,-1.8,-.21);
  box(0,3.29,0,2.25,6.85,2.25,0xffedcd);
  for(const x of [-1.04,1.04])box(x,3.42,1.16,.13,6.84,.12,0xd7b378);
  for(const h of [.3,4.2,6.55,8.36])box(0,h,0,2.52,.17,2.52,h>6?snow:0xd9a965);
  box(0,7.46,0,2.05,1.85,2.05,cream);
  windowAt(0,7.28,1.08,.72,1.04,true);
  windowAt(0,3.07,1.14,.45,1.08,true);
  box(0,.78,1.16,1.1,1.76,.11,bark);
  ball(0,1.55,1.16,.55,.55,bark);
  for(let i=0;i<10;i++)box(-.48+i*.106,.79,1.24,.025,1.61,.04,timber);
  box(0,1.25,1.75,.045,1.08,.08,gold);
  box(0,1.55,1.75,.65,.045,.08,gold);
  ball(0,5.45,1.13,.79,.79,bark,24);
  // Clock face and hands.
  for(let j=0;j<24;j++){
    const onDial=i=>at(.69*cos(i*tau/24),5.45+.69*sin(i*tau/24),1.95);
    triangle(at(0,5.45,1.95),onDial(j),onDial(j+1),-0xffdd94);
    if(j%2===0)box(.56*cos(j*tau/24),5.45+.56*sin(j*tau/24),1.98,.126,.055,.028,bark,j*tau/24);
  }
  box(-.145,5.56,2,.42,.055,.03,bark,-.65);
  box(.1,5.68,2,.55,.049,.03,bark,1.15);
  lathe(0,8.4,0,[[0,1.61],[.3,.91],[.54,.82],[1,1.25],[1.54,1.21],[1.97,.94],[2.43,.41],[2.9,.18],[3.28,.08]],0x28505b,20);
  lathe(0,8.4,0,[[.13,1.65],[.42,.9],[.59,.82]],snow,20);
  lathe(0,8.4,0,[[1.65,1.21],[2.08,.94],[2.49,.41],[2.93,.21]],snow,20);
  ball(0,11.67,0,.175,.175,gold);
  box(0,12.25,0,.064,1.2,.064,gold);box(0,12.42,0,.68,.063,.063,gold);
  for(const [x,z] of posts){
    local(x,0,z,.21);
    box(0,.5,0,.095,1.14,.095,bark);
    box(0,1.16,0,.23,.39,.23,white);
    for(const a of [-.12,.12])box(a,1.16,.12,.028,.42,.028,timber);
    box(0,.96,0,.34,.06,.34,bark);
    lathe(0,1.36,0,[[0,.29],[.21,.06]],snow,4);
  }
  // Timber crib and carved figures.
  local(3.55,0,8.55,-.12);
  box(0,.05,0,4.1,.22,1.94,timber);
  for(let i=-7;i<=7;i++)box(i*.255,1.11,-.84,.247,2.04,.1,i%2?timber:0x754421);
  triangle(at(-1.94,2.04,-.84),at(1.94,2.04,-.84),at(0,3.14,-.84),timber);
  for(const m of [-1,1]){
    box(m*1.82,1.09,.74,.18,2.2,.18,timber);
    box(m*1.51,1.93,.77,.15,1.12,.14,timber,-m*.76);
  }
  roof(4.61,2.48,1.99,1.21);
  box(0,2.21,.81,4.1,.18,.2,timber);
  box(0,2.58,.81,.051,.77,.055,timber);
  ball(0,2.36,.91,.096,.14,white);
  lamp(0,2.36,.87,.96,0);
  const skin=0xe49454;
  function figure(x,y,h,col,veil){
    const z=.14;
    lathe(x,y,z,[[0,.34],[.24,.32],[h*.71,.208],[h*.8,.14]],col);
    ball(x,y+h*.89,z,.194,.23,skin);
    ball(x,y+h*.95,z-.075,.216,.21,veil);
    ball(x,y+h*.78,z-.15,.24,.31,veil);
    for(const i of [-1,1]){
      box(x+i*.167,y+h*.655,z+.17,.128,.34,.15,col,i*.71);
      ball(x+i*.062,y+h*.6,z+.24,.062,.1,skin);
      ball(x+i*.07,y+h*.888,z+.19,.018,.021,bark,5);
    }
  }
  figure(-.72,.15,1.22,0x235dcc,0xffeac4);
  figure(.75,.15,1.66,0xb85b26,0x55311e);
  ball(.75,1.47,.277,.145,.16,timber);
  box(1.07,1.08,.34,.054,1.94,.054,timber,-.11);
  for(const m of [-1,1])box(m*.27,.42,.72,.098,.69,.34,timber,m*.52);
  box(0,.61,.68,1.11,.22,.46,0x975121);
  ball(0,.77,.67,.55,.115,gold);
  ball(.03,.85,.67,.31,.12,-0xffebc2);
  ball(-.25,.913,.68,.118,.123,-0xffc48d);
  lamp(-.15,.91,.85,.74,0);
  for(const [x,z] of [[-1.42,.74],[1.46,.99]]){
    ball(x,.45,z,.328,.237,cream);ball(x-.15,.62,z+.17,.16,.168,0xa66541);
    for(const i of [-1,1]) box(x+i*.16,.23,z,.064,.23,.08,bark);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  return {geometry,shine};
}

// Software rasterization for browsers without WebGL. Use the same triangles
// and Three camera, updating geometry only on resize and deliberate motion.
function cpuRenderer(canvas,geometry){
  const ctx=canvas.getContext('2d');
  const pos=geometry.attributes.position.array,col=geometry.attributes.color.array;
  const linear=new Uint8ClampedArray(4096);
  for(let i=0;i<linear.length;i++)linear[i]=255*T.ColorManagement.workingToColorSpace(new T.Color(i/4095,0,0),T.SRGBColorSpace).r;
  return (camera,w,h)=>{
    const scale=Math.min(1.3,1360/w);
    canvas.width=w=Math.round(w*scale);canvas.height=h=Math.round(h*scale);
    const pixels=ctx.createImageData(w,h),data=pixels.data;
    const depth=new Float32Array(w*h);
    const mat=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const v=new T.Vector3(),p=new Float32Array(9);
    for(let i=0;i<pos.length;i+=9){
      for(let j=0;j<9;j+=3){
        v.fromArray(pos,i+j).applyMatrix4(mat);
        p[j]=(1+v.x)*w/2;p[j+1]=(1-v.y)*h/2;p[j+2]=1-v.z;
      }
      const [x,y,z,a,b,c,d,e,f]=p;
      if(Math.min(z,c,f)<0)continue;
      const left=Math.max(0,Math.floor(Math.min(x,a,d))),right=Math.min(w-1,Math.ceil(Math.max(x,a,d)));
      const top=Math.max(0,Math.floor(Math.min(y,b,e))),bottom=Math.min(h-1,Math.ceil(Math.max(y,b,e)));
      const det=(b-e)*(x-d)+(d-a)*(y-e);
      if(Math.abs(det)<.01||left>right||top>bottom)continue;
      for(let r=top;r<=bottom;r++)for(let q=left;q<=right;q++){
        const s=((b-e)*(q-d)+(d-a)*(r-e))/det;
        const t=((e-y)*(q-d)+(x-d)*(r-e))/det;
        const u=1-s-t;
        if(s<-.00001||t<-.00001||u<-.00001)continue;
        const index=q+r*w,dist=s*z+t*c+u*f;
        if(dist<=depth[index])continue;
        depth[index]=dist;
        for(let l=0;l<3;l++){
          const value=s*col[i+l]+t*col[i+l+3]+u*col[i+l+6];
          data[4*index+l]=linear[Math.min(4095,value*4095|0)];
        }
        data[4*index+3]=255;
      }
    }
    ctx.putImageData(pixels,0,0);
  };
}

export function buildVillage(host,paused){
  const {geometry,shine}=landscape();
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.1,160);
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  scene.add(mesh);
  const surface=()=>{const el=document.createElement('canvas');host.append(el);return el};
  const sky=surface(),canvas=surface(),halo=surface();
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  const gpu=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):null;
  const software=gpu?null:cpuRenderer(canvas,geometry);
  const lights=shine.map(([x,y,z,r])=>[new T.Vector3(x,y,z),r]);
  const v=new T.Vector3();
  const ctx=halo.getContext('2d');
  const sprite=document.createElement('canvas');
  sprite.width=sprite.height=96;
  const brush=sprite.getContext('2d');
  const glow=brush.createRadialGradient(48,48,0,48,48,48);
  for(const [a,b] of [[0,'#ffb12199'],[.16,'#ff97215a'],[.5,'#ff831519'],[1,'#ff730000']])glow.addColorStop(a,b);
  brush.fillStyle=glow;brush.fillRect(0,0,96,96);
  function paintSky(){
    const bg=sky.getContext('2d');
    const g=bg.createLinearGradient(0,0,0,h*.57);
    g.addColorStop(0,'#020a22');g.addColorStop(.52,'#133977');g.addColorStop(1,'#778ccc');
    bg.fillStyle=g;bg.fillRect(0,0,w,h);
    for(let i=0;i<640;i++){
      const x=Math.abs(sin(i*1471.32)*3843%1)*w,y=Math.abs(cos(i*88.77)*23%1)*h*.49;
      bg.fillStyle='rgba(235,246,255,'+(.45+.4*sin(i*8))+')';
      bg.beginPath();bg.arc(x,y,i%13?.61:1.13,0,Math.PI*2);bg.fill();
    }
  }
  let w,h,dx=0,dy=0,tx=0,ty=0,zoom=0,arrive=0,frame,last=0;
  let active=false,still=paused;
  function render(){
    camera.position.set(dx*2.7,4.74+dy*.75,23.1-zoom*3.3);
    camera.lookAt(-.6+zoom*2.26,4.45-zoom*1.55,3);
    camera.updateMatrixWorld();
    if(gpu)gpu.render(scene,camera);else software(camera,w,h);
    ctx.clearRect(0,0,w,h);
    for(const [point,size] of lights){
      v.copy(point).project(camera);
      const x=(1+v.x)*w/2,y=(1-v.y)*h/2;
      if(x<0||x>w||y<0||y>h)continue;
      const r=h*size/point.distanceTo(camera)*1.23;
      ctx.drawImage(sprite,x-r,y-r,2*r,2*r);
    }
    const sx=w*.485,sy=h*.135;
    ctx.drawImage(sprite,sx-h*.115,sy-h*.115,h*.23,h*.23);
    ctx.save();ctx.translate(sx,sy);ctx.fillStyle='#ffefb3';ctx.shadowColor='#ffbb40';ctx.shadowBlur=10;
    ctx.beginPath();
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,r=h*(i%2?.006:i===4?.082:i%4?.029:.051);
      ctx.lineTo(cos(a)*r,sin(a)*r);
    }
    ctx.fill();ctx.restore();
    // Expose the projected stable light for touch feedback.
    v.set(3.55,2.4,9.3).project(camera);
    host.parentElement.style.setProperty('--lamp-x',(v.x+1)*50+'%');
    host.parentElement.style.setProperty('--lamp-y',(1-v.y)*50+'%');
  }
  function resize(){
    w=host.clientWidth;h=host.clientHeight;
    if(!w||!h)return;
    for(const layer of [sky,halo]){layer.width=w;layer.height=h}
    gpu?.setPixelRatio(Math.min(1.5,devicePixelRatio));gpu?.setSize(w,h,false);
    camera.aspect=w/h;
    camera.fov=Math.max(44,2*Math.atan(.51/camera.aspect)*180/Math.PI);
    camera.updateProjectionMatrix();paintSky();render();
  }
  function tick(now){
    if(!active||still)return;
    frame=requestAnimationFrame(tick);
    if(now-last<(gpu?42:135))return;
    last=now;
    const f=arrive?Math.min(1,(now-arrive)/3100):1;
    const target=f<1?sin(Math.PI*f)**2:0;
    const x=tx+(gpu?.09*sin(now*.00032):0);
    if(Math.abs(x-dx)+Math.abs(ty-dy)+Math.abs(zoom-target)<.0025)return;
    const k=gpu?.12:.49;
    dx+=(x-dx)*k;dy+=(ty-dy)*k;zoom=target;
    render();
  }
  new ResizeObserver(()=>{if(active)resize()}).observe(host);
  function mode(current,stop){
    cancelAnimationFrame(frame);active=current;still=stop;
    if(!active)return;
    if(still){dx=dy=tx=ty=zoom=arrive=0}
    resize();if(!still)frame=requestAnimationFrame(tick);
  }
  return {mode,move(x,y){tx=x;ty=y},fly(){if(!still)arrive=performance.now()}};
}
