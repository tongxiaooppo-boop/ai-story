/* 一間會長大的工作室。只讀 S（狀態）；螢幕上的字由 ui.js 傳進來。
   S.lv：0–6，房間長到第幾章；S.shot：目前機位名稱；S.talk：主螢幕對話 */
import * as T from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const TAU=Math.PI*2,FONT='"Noto Sans TC","Microsoft JhengHei",sans-serif';

/* 一天的光：清晨、上午、正午、午後、黃昏、夜。[天頂, 地平線, 太陽色, 太陽強度, 太陽高, 太陽偏, 環境光, 室內燈, 夜] */
const DAY=[
['#4f93bd','#f3dcb8','#ffe0b5',4,.52,-.55,.8,0,0],
['#2f86c4','#b9dcea','#fff1dc',4.8,.95,-.35,.95,0,0],
['#4c93b5','#f2d9a2','#ffe0a6',4.8,.72,.1,.82,.1,0],
['#527f95','#f7b566','#ffc070',4.8,.42,.4,.58,.4,.12],
['#27455c','#d98a5c','#ffab74',1.5,.24,.6,.3,1,.6],
['#07131b','#1d3640','#a9cbe0',.55,.7,-.5,.12,1,1]].map(d=>[new T.Color(d[0]),new T.Color(d[1]),new T.Color(d[2]),...d.slice(3)]);

/* 機位：[方位, 仰角, 距離, 看點 x, y, z] */
const SHOT={wide:[-.2,.1,10.6,.35,1.72,-.6],hero:[-.3,.13,10.9,.45,1.7,-.5],
 c1:[-.16,.1,4.1,0,1.5,-1],c2:[.34,.16,4.6,-.35,1.62,-.8],c3:[-.34,.05,5.2,2.55,1.3,-2.2],
 c4:[.16,.2,4.3,.05,1.3,-.8],c5:[-.3,-.04,6.2,1.5,2.55,-1.6],c6:[-.62,.2,4.5,1.75,1.2,-.7]};

export function startScene({canvas,stage,S,still}){
const small=()=>innerWidth<=900;
const R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,300);
scene.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
let seed=23;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);
const uT={value:0},uNight={value:1};

/* ---------- 材質 ---------- */
const cv=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
const srgb=t=>(t.colorSpace=T.SRGBColorSpace,t);
const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.5,metalness:0,...o});
const wood=(w,h,base,n,rep)=>srgb(cv(w,h,(x)=>{const bh=h/n;for(let b=0;b<n;b++){const v=rr(-12,12);x.fillStyle=`rgb(${base.map(q=>q+v|0)})`;x.fillRect(0,b*bh,w,bh);for(let k=0;k<70;k++){x.strokeStyle=`rgba(${rnd()>.5?'20,10,4':'255,225,190'},${rr(.02,.09)})`;x.lineWidth=rr(.5,2.4);const y=b*bh+rnd()*bh;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+rr(-7,7),w*.7,y+rr(-7,7),w,y+rr(-3,3));x.stroke()}
 x.fillStyle='rgba(10,5,2,.6)';x.fillRect(0,b*bh,w,2);const j=rnd()*w;if(n>1)x.fillRect(j,b*bh,3,bh)}},rep));
const plaster=cv(512,512,(x,w)=>{x.fillStyle='#808080';x.fillRect(0,0,w,w);for(let k=0;k<2600;k++){const v=rr(90,165)|0;x.fillStyle=`rgba(${v},${v},${v},.16)`;x.beginPath();x.ellipse(rnd()*w,rnd()*w,rr(3,36),rr(2,9),rnd()*3,0,TAU);x.fill()}},[3,2]);
const scuff=cv(512,512,(x,w)=>{x.fillStyle='#8c8c8c';x.fillRect(0,0,w,w);for(let k=0;k<900;k++){const v=rr(60,200)|0;x.strokeStyle=`rgba(${v},${v},${v},.13)`;x.lineWidth=rr(.5,2);const a=rnd()*w,b=rnd()*w;x.beginPath();x.moveTo(a,b);x.lineTo(a+rr(-50,50),b+rr(-8,8));x.stroke()}},[1,1]);
const M={wall:std('#75857a',{bumpMap:plaster,bumpScale:1.6,roughness:.92}),dado:std('#34483f',{bumpMap:plaster,bumpScale:.8,roughness:.6}),
 floor:std('#ffffff',{map:wood(1024,1024,[104,76,52],9,[2.2,1.8]),roughness:.55,roughnessMap:scuff}),desk:std('#ffffff',{map:wood(1024,256,[112,66,38],3,[1,1]),roughness:.42}),
 ceil:std('#4c5650',{roughness:.9}),frame:std('#1d2624',{roughness:.45,metalness:.5}),black:std('#141716',{roughness:.38,metalness:.35}),rub:std('#101211',{roughness:.85}),
 enamel:std('#dcd8c8',{roughness:.34,metalness:.05,roughnessMap:scuff}),mint:std('#7fa596',{roughness:.36,metalness:.08,roughnessMap:scuff}),
 steel:std('#a7abaa',{roughness:.27,metalness:.95}),brass:std('#c79a4b',{roughness:.26,metalness:1}),copper:std('#b8683f',{roughness:.3,metalness:1}),
 leather:std('#5b3423',{roughness:.5}),paper:std('#efe9db',{roughness:.9}),leaf:std('#3f6b45',{roughness:.7,side:T.DoubleSide}),pot:std('#a65f43',{roughness:.85}),rug:std('#8c3f34',{roughness:1}),
 glass:new T.MeshPhysicalMaterial({color:'#cfe0dc',transparent:true,opacity:.1,roughness:.04,metalness:0,clearcoat:1,depthWrite:false}),
 lens:new T.MeshPhysicalMaterial({color:'#0b1420',roughness:.04,metalness:.5,clearcoat:1,iridescence:1,iridescenceIOR:1.9,iridescenceThicknessRange:[220,520],envMapIntensity:3})};
const glow=(c,k)=>new T.MeshStandardMaterial({color:'#000',emissive:c,emissiveIntensity:k,roughness:1});
const G={bulb:glow('#ffcf8a',0),amber:glow('#ffb43c',2.2),green:glow('#6fe39a',1.8),red:glow('#ff4a35',2.4),btn:glow('#ff9a1f',1),white:glow('#e8f3ff',1.2)};
const noShadow=new Set([...Object.values(G),M.glass]);

/* ---------- 零件箱：依材質合併 ---------- */
const O=new T.Vector3(1,1,1),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3();
const mx=(x=0,y=0,z=0,ry=0,s=1,rx=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(s,s,s));
class Kit{constructor(){this.m=new Map()}
 add(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){const g=geo.index?geo.toNonIndexed():geo.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);g.applyMatrix4(new T.Matrix4().compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),O));if(!this.m.has(mat))this.m.set(mat,[]);this.m.get(mat).push(g);return this}
 box(m,w,h,d,...p){return this.add(new T.BoxGeometry(w,h,d),m,...p)}
 rbox(m,w,h,d,r,...p){return this.add(new RoundedBoxGeometry(w,h,d,3,r),m,...p)}
 cyl(m,a,b,h,x,y,z,rx,ry,rz,n=28){return this.add(new T.CylinderGeometry(a,b,h,n),m,x,y,z,rx,ry,rz)}
 tor(m,r,t,x,y,z,rx,ry,rz){return this.add(new T.TorusGeometry(r,t,10,48),m,x,y,z,rx,ry,rz)}
 tube(m,pts,r=.012){return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),40,r,7),m)}
 put(parent,at=[mx()]){for(const [mat,l] of this.m){const g=mergeGeometries(l);let o;if(at.length==1){o=new T.Mesh(g,mat);o.applyMatrix4(at[0])}else{o=new T.InstancedMesh(g,mat,at.length);at.forEach((q,k)=>o.setMatrixAt(k,q));o.frustumCulled=false}o.castShadow=o.receiveShadow=!noShadow.has(mat);parent.add(o)}return parent}}

/* ---------- 光 ---------- */
const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:1,far:40});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
const hemi=new T.HemisphereLight(0xbfd3da,0x5a4636,.8);scene.add(hemi);
const front=new T.DirectionalLight(0xf1ead9,.5);front.position.set(-5,6,9);scene.add(front);
const lamp=new T.SpotLight(0xffc987,0,9,.85,.7,1.6);lamp.position.set(0,3.2,-.35);lamp.target.position.set(0,.8,-.75);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.0006;lamp.shadow.normalBias=.02;scene.add(lamp,lamp.target);
const lamp2=new T.SpotLight(0xffc07a,0,8,.95,.8,1.5);lamp2.position.set(2.7,3.0,-.9);lamp2.target.position.set(2.65,0,-1.2);scene.add(lamp2,lamp2.target);
const scrL=new T.PointLight(0xbfe0e6,0,3.6,1.6);scrL.position.set(0,1.6,-.4);scene.add(scrL);
const rackL=new T.PointLight(0x79e0b0,0,4,1.6);rackL.position.set(3.2,2.3,-.5);scene.add(rackL);

/* ---------- 窗外：天空與城市 ---------- */
const sky=new T.ShaderMaterial({depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},s:{value:new T.Color()},sp:{value:new T.Vector2()},n:uNight},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform vec3 a,b,s;uniform vec2 sp;uniform float n;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){float y=smoothstep(.28,.8,u.y);vec3 c=mix(b,a,y);float d=length((u-sp)*vec2(2.,1.));c+=s*(1.-n)*(.5*exp(-d*9.)+.16*exp(-d*3.));
 float cl=ns(u*vec2(9.,22.))*.6+ns(u*vec2(21.,48.))*.4;c=mix(c,mix(b,vec3(1.),.35),smoothstep(.52,.8,cl)*.45*(1.-n));
 c+=step(.9975,h(floor(u*vec2(500.,250.))))*n*smoothstep(.4,.7,u.y)*.6;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.35);gl_FragColor=vec4(max(c,0.)*mix(1.25,.82,n),1.);}`});
const skyM=new T.Mesh(new T.PlaneGeometry(150,75),sky);skyM.position.set(0,12,-62);scene.add(skyM);
const cityU={hz:sky.uniforms.b,n:uNight};
{const geo=new T.BoxGeometry(1,1,1);geo.translate(0,.5,0);const m=new T.ShaderMaterial({uniforms:cityU,vertexShader:`varying vec3 w,n2;varying float d,id;void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;n2=normal;id=instanceMatrix[3][0]*3.1+instanceMatrix[3][2];d=-p.z;gl_Position=projectionMatrix*modelViewMatrix*p;}`,
 fragmentShader:`varying vec3 w,n2;varying float d,id;uniform vec3 hz;uniform float n;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 void main(){float f=clamp((d-14.)/42.,0.,1.);float q=abs(n2.x)>.5?w.z:w.x;vec2 c=vec2(q*2.6,w.y*2.2),i=floor(c),r=fract(c);float win=step(.2,r.x)*step(r.x,.8)*step(.25,r.y)*step(r.y,.8)*step(abs(n2.y),.5);
 vec3 base=mix(vec3(.34,.38,.39),vec3(.55,.52,.47),h(vec2(floor(id*9.),1.)))*(abs(n2.x)>.5?.62:.85);vec3 day=mix(base,vec3(.13,.2,.25),win*.85);day=mix(day,hz*.95,f*.8);
 float on=step(.58,h(i+floor(id*7.)));vec3 wc=mix(vec3(1.,.68,.32),vec3(.8,.92,1.),step(.75,h(i*1.7)));vec3 ng=mix(vec3(.012,.026,.032),hz*.5,f*.8)+win*on*wc*(1.-f*.55)*.95;gl_FragColor=vec4(mix(day*1.1,ng,n),1.);}`});
const at=[];const b=(x,z,w,h,d)=>at.push(new T.Matrix4().compose(new T.Vector3(x,-9,z),new T.Quaternion(),new T.Vector3(w,h,d)));
for(let k=0;k<190;k++){const z=-rr(15,54);b(rr(-1,1)*(-z*.85),z,rr(1.6,4),rr(5,10)+(-z)*.06+(rnd()>.88?rr(2,6):0),rr(1.6,3.5))}
/* 遠處一座節節高的塔 */for(let k=0;k<8;k++)at.push(new T.Matrix4().compose(new T.Vector3(-4.2,-2+k*1.25,-40),new T.Quaternion(),new T.Vector3(2.5-(k%2)*.12-k*.1,1.18,2.5-k*.1)));b(-4.2,-40,3.2,7.2,3.2);at.push(new T.Matrix4().compose(new T.Vector3(-4.2,8,-40),new T.Quaternion(),new T.Vector3(.35,2.8,.35)));
const c=new T.InstancedMesh(geo,m,at.length);at.forEach((q,k)=>c.setMatrixAt(k,q));c.frustumCulled=false;scene.add(c)}

/* ---------- 房間 ---------- */
const X0=-6.6,X1=4.35,H=4.05,ZB=-3,ZF=4.5,WL=-2.75,WR=1.15,WB=1.02,WT=3.6;
{const k=new Kit(),w=X1-X0,d=ZF-ZB;
k.box(M.floor,w,.2,d,(X0+X1)/2,-.1,(ZB+ZF)/2).box(M.ceil,w+1,.2,d,(X0+X1)/2,H+.1,(ZB+ZF)/2);
const wall=(x0,x1,y0,y1,m=M.wall)=>k.box(m,x1-x0,y1-y0,.24,(x0+x1)/2,(y0+y1)/2,ZB-.12);
wall(X0,WL,1,H);wall(WR,X1+.3,1,H);wall(WL,WR,WT,H);wall(X0,X1+.3,0,1,M.dado);
k.box(M.wall,.24,H-1,d,X1+.12,(H+1)/2,(ZB+ZF)/2).box(M.dado,.24,1,d,X1+.12,.5,(ZB+ZF)/2).box(M.wall,.24,H,d,X0-.12,H/2,(ZB+ZF)/2);
k.box(M.frame,w,.05,.05,(X0+X1)/2,1.01,ZB+.02).box(M.frame,.05,.05,d,X1-.02,1.01,(ZB+ZF)/2).box(M.frame,w,.12,.03,(X0+X1)/2,.06,ZB+.015).box(M.frame,.03,.12,d,X1-.015,.06,(ZB+ZF)/2);
/* 窗 */
const ww=WR-WL,hh=WT-WB;for(let i=0;i<=5;i++)k.box(M.frame,i%5?.035:.08,hh,.09,WL+ww*i/5,(WB+WT)/2,ZB-.06);for(let i=0;i<=4;i++)k.box(M.frame,ww,i%4?.035:.08,.09,(WL+WR)/2,WB+hh*i/4,ZB-.06);
k.rbox(M.dado,ww+.3,.07,.34,.02,(WL+WR)/2,WB-.02,ZB+.08);
/* 樑、管線 */
for(const z of[-1.7,.5,2.7])k.box(M.frame,w,.2,.13,(X0+X1)/2,H-.1,z);
k.cyl(M.copper,.045,.045,w,(X0+X1)/2,H-.3,ZB+.16,0,0,Math.PI/2).cyl(M.steel,.07,.07,w,(X0+X1)/2,H-.17,ZB+.3,0,0,Math.PI/2);
for(let x=X0+.6;x<X1;x+=1.4)k.box(M.frame,.05,.3,.1,x,H-.18,ZB+.22);
k.cyl(M.copper,.03,.03,2.6,X1-.1,2.3,ZB+.14).cyl(M.steel,.045,.045,3,X1-.1,2.5,ZB+.3);
/* 暖氣片 */
for(let i=0;i<14;i++)k.rbox(M.enamel,.07,.6,.13,.03,-2.2+i*.1,.44,ZB+.16);k.cyl(M.steel,.02,.02,1.6,-1.5,.2,ZB+.16,0,0,Math.PI/2);
k.put(scene);
const gl=new T.Mesh(new T.PlaneGeometry(ww,hh),M.glass);gl.position.set((WL+WR)/2,(WB+WT)/2,ZB-.05);scene.add(gl);
const rug=new T.Mesh(new T.CylinderGeometry(1.75,1.75,.016,64),std('#fff',{roughness:1,map:srgb(cv(512,512,(x,q)=>{x.fillStyle='#7d3a30';x.fillRect(0,0,q,q);for(const [r,c] of[[250,'#c9a777'],[236,'#2f4a44'],[190,'#c9a777'],[182,'#7d3a30'],[90,'#2f4a44'],[78,'#a0523f']]){x.fillStyle=c;x.beginPath();x.arc(q/2,q/2,r,0,TAU);x.fill()}for(let k=0;k<5000;k++){x.fillStyle=`rgba(0,0,0,${rr(.02,.14)})`;x.fillRect(rnd()*q,rnd()*q,2,1)}}))}));rug.position.set(.1,.01,.65);rug.receiveShadow=true;scene.add(rug)}

/* 左側書架、盆栽、右牆小物 */
{const k=new Kit(),x=-4.1,z=ZB+.2;for(let i=0;i<5;i++)k.box(M.desk,1.7,.04,.34,x,.45+i*.6,z);for(const s of[-.86,.86])k.box(M.frame,.04,3,.34,x+s,1.5,z);
const cols=['#8c4a36','#2f5a56','#b99a5a','#40505e','#cbbf a5'.replace(' ',''),'#5d6b46'].map(c=>std(c,{roughness:.8}));
for(let i=0;i<5;i++)for(let a=-.8;a<.7;){const w=rr(.03,.075),h=rr(.26,.43);if(rnd()>.14)k.box(cols[rnd()*6|0],w,h,rr(.18,.25),x+a,.47+i*.6+h/2,z,0,0,rnd()>.92?.12:0);a+=w+.005;if(rnd()>.94)a+=.2}k.put(scene);
const plant=(x,y,z,s,n)=>{const g=new T.Group(),p=new Kit().cyl(M.pot,.17,.12,.26,0,.13,0).tor(M.pot,.17,.02,0,.25,0,Math.PI/2);const lf=new T.PlaneGeometry(.1,.55,2,6),a=lf.attributes.position;for(let i=0;i<a.count;i++){const t=a.getY(i)/.55+.5;a.setXYZ(i,a.getX(i)*Math.sin(Math.PI*Math.min(1,t*.92+.06))*1.4,t*.55,t*t*.26)}lf.computeVertexNormals();
 for(let i=0;i<n;i++){const l=lf.clone();l.applyMatrix4(mx(0,0,0,0,rr(.7,1.25),rr(-.1,.75)));p.add(l,M.leaf,0,.22,0,0,i*2.4,0)}p.put(g);g.position.set(x,y,z);g.scale.setScalar(s);scene.add(g)};
plant(-2.35,WB+.02,ZB+.1,.8,13);plant(.85,WB+.02,ZB+.1,.62,11);plant(-3.1,0,-1.9,1.7,18)}

/* 吊燈 */
for(const [x,z,y] of[[0,-.35,3.05],[2.7,-.9,3.02]]){new Kit().cyl(M.rub,.008,.008,H-y,0,(H-y)/2+.2,0).cyl(M.mint,.07,.34,.22,0,.12,0,0,0,0,40).cyl(M.brass,.05,.07,.09,0,.26,0).add(new T.SphereGeometry(.075,20,14),G.bulb,0,.03,0).put(scene,[mx(x,y,z)])}

/* 桌子 */
const DY=.8;
{const k=new Kit();k.rbox(M.desk,3.5,.07,1.15,.015,0,DY-.035,-.95);for(const s of[-1,1]){k.box(M.frame,.06,DY-.07,.06,s*1.66,(DY-.07)/2,-.45).box(M.frame,.06,DY-.07,.06,s*1.66,(DY-.07)/2,-1.45).box(M.frame,.05,.05,1,s*1.66,.12,-.95)}
k.box(M.frame,3.3,.05,.04,0,.62,-1.45);k.rbox(M.mint,.5,.5,.8,.02,1.28,.48,-.95);for(let i=0;i<3;i++)k.box(M.frame,.46,.004,.02,1.28,.4+i*.16,-.545).rbox(M.brass,.14,.018,.03,.006,1.28,.36+i*.16,-.53);k.put(scene)}

/* ---------- 主螢幕與鍵盤（第 1 章就在） ---------- */
const bezel=(k,w,h,d=.16)=>k.rbox(M.enamel,w+.12,h+.12,d,.045,0,0,-d/2).box(M.black,w+.03,h+.03,.012,0,0,.003).rbox(M.mint,w*.7,h*.7,.14,.04,0,0,-d-.04);
const SW=1.14,SH=.72,sc=document.createElement('canvas');sc.width=1140;sc.height=720;const sx=sc.getContext('2d'),sT=srgb(new T.CanvasTexture(sc));sT.anisotropy=8;
const sMat=new T.MeshBasicMaterial({map:sT});sMat.color.setScalar(.95);
{const g=new T.Group();g.position.set(0,DY+.62,-1.18);const k=bezel(new Kit(),SW,SH);k.cyl(M.steel,.045,.05,.3,0,-.5,-.12).rbox(M.enamel,.52,.03,.32,.012,0,-.605,-.06).cyl(G.green,.008,.008,.006,.52,-.385,.008,Math.PI/2);k.put(g);const p=new T.Mesh(new T.PlaneGeometry(SW,SH),sMat);p.position.z=.0105;g.add(p);scene.add(g);
/* 鍵盤、滑鼠、馬克杯、書、檯面紙張 */
const kb=new Kit().rbox(M.enamel,.78,.03,.27,.012,0,DY+.016,-.6);kb.put(scene);const at=[];for(let r=0;r<5;r++)for(let c=0;c<14;c++)at.push(mx(-.35+c*.054,DY+.036,-.7+r*.05));new Kit().rbox(M.paper,.045,.016,.041,.006,0,0,0).put(scene,at);
new Kit().rbox(M.enamel,.07,.035,.11,.016,.52,DY+.018,-.58).cyl(M.mint,.048,.044,.11,-.68,DY+.055,-.55).tor(M.mint,.032,.009,-.73,DY+.058,-.55).cyl(M.leather,.042,.042,.004,-.68,DY+.106,-.55).rbox(M.dado,.27,.035,.36,.006,-1.42,DY+.02,-1.2,0,.2).rbox(M.pot,.25,.03,.34,.006,-1.41,DY+.052,-1.2,0,-.05).put(scene)}

/* 椅子：人在時轉向桌子旁，離開後推進去 */
const chair=new T.Group();{const k=new Kit();for(let i=0;i<5;i++){const a=i/5*TAU;k.box(M.steel,.04,.035,.32,Math.sin(a)*.16,.08,Math.cos(a)*.16,0,a).cyl(M.rub,.035,.035,.03,Math.sin(a)*.31,.036,Math.cos(a)*.31,0,a,Math.PI/2)}
k.cyl(M.steel,.028,.028,.36,0,.27,0).rbox(M.leather,.5,.09,.48,.04,0,.49,0).box(M.steel,.05,.36,.02,0,.66,.26,.12).rbox(M.leather,.46,.42,.07,.035,0,.9,.27,.12);for(const s of[-1,1])k.box(M.steel,.02,.22,.03,s*.27,.6,.02).rbox(M.rub,.05,.025,.26,.01,s*.27,.72,.02);k.put(chair)}scene.add(chair);
/* 外套：掛在椅背，第 6 章拿走 */
const coat=new T.Group();new Kit().rbox(std('#b5893f',{roughness:.95}),.5,.5,.06,.03,0,.83,.33,.12).rbox(std('#a47a36',{roughness:.95}),.13,.46,.06,.028,-.23,.74,.36,.16,0,-.08).rbox(std('#a47a36',{roughness:.95}),.13,.46,.06,.028,.23,.74,.36,.16,0,.08).put(coat);chair.add(coat);

/* ---------- 會長出來的東西 ---------- */
const parts=[];const grow=(lv,from,delay=0)=>{const g=new T.Group();scene.add(g);parts.push({g,lv,from:new T.Vector3(...from),delay,p:0});return g};

/* 桌上的機票（第 2 章起） */
const ticket=grow(2,[0,.5,.3]);{const t=srgb(cv(512,256,(x,w,h)=>{x.fillStyle='#f4efe2';x.fillRect(0,0,w,h);x.fillStyle='#2f5a56';x.fillRect(0,0,w,52);x.fillStyle='#f4efe2';x.font='700 30px '+FONT;x.fillText('登機證',22,37);x.fillStyle='#1b2322';x.font='700 70px '+FONT;x.fillText('TPE',22,138);x.fillText('KIX',236,138);x.fillStyle='#b5482f';x.beginPath();x.moveTo(182,96);x.lineTo(216,114);x.lineTo(182,132);x.fill();x.fillStyle='#1b2322';x.font='500 28px '+FONT;x.fillText('5 月 3 日  10:20',22,196);for(let k=0;k<34;k++)x.fillRect(404+k*2.6,70,rnd()>.5?2:1,160);x.setLineDash([6,6]);x.strokeStyle='#888';x.beginPath();x.moveTo(388,52);x.lineTo(388,h);x.stroke()}));
const p=new T.Mesh(new T.BoxGeometry(.3,.003,.15),[M.paper,M.paper,std('#fff',{map:t,roughness:.8}),M.paper,M.paper,M.paper]);p.position.set(-.48,DY+.003,-.3);p.rotation.y=.2;p.scale.setScalar(1.35);p.castShadow=p.receiveShadow=true;ticket.add(p)}

/* 第 2 章：鏡頭、麥克風、喇叭、畫架 */
const camArm=grow(2,[0,1.6,0]),eye=new T.Group();
{const k=new Kit();k.cyl(M.frame,.09,.11,.05,-.92,DY+.025,-1.35).cyl(M.steel,.022,.022,1.15,-.92,DY+.6,-1.35).add(new T.SphereGeometry(.05,20,14),M.brass,-.92,DY+1.18,-1.35);const a=[-.92,DY+1.18,-1.35],b=[-.5,DY+1.42,-.85];for(const o of[-.025,.025])k.tube(M.mint,[[a[0],a[1]+o,a[2]],[(a[0]+b[0])/2,(a[1]+b[1])/2+o,(a[2]+b[2])/2],[b[0],b[1]+o,b[2]]],.012);k.tube(M.rub,[[a[0],a[1],a[2]],[-.75,DY+1.12,-1.1],[b[0],b[1]-.02,b[2]]],.008).add(new T.SphereGeometry(.045,20,14),M.brass,...b);k.put(camArm);
eye.position.set(b[0],b[1]-.1,b[2]);new Kit().rbox(M.enamel,.2,.2,.26,.035,0,0,-.04).rbox(M.mint,.14,.03,.2,.01,0,.11,-.04).cyl(M.black,.085,.092,.12,0,0,.14,Math.PI/2,0,0,48).tor(M.brass,.087,.008,0,0,.2).tor(M.steel,.066,.006,0,0,.196).cyl(M.rub,.075,.075,.01,0,0,.19,Math.PI/2).cyl(G.red,.011,.011,.01,.075,.075,.092,Math.PI/2).box(M.frame,.205,.015,.03,0,-.05,.02).put(eye);
const l=new T.Mesh(new T.SphereGeometry(.085,40,20,0,TAU,0,.85),M.lens);l.rotation.x=Math.PI/2;l.position.z=.14;eye.add(l);camArm.add(eye)}
const mic=grow(2,[-.8,1,0],.12);{const k=new Kit();k.cyl(M.frame,.08,.1,.04,.78,DY+.02,-1.32).tube(M.steel,[[.78,DY+.04,-1.32],[.8,DY+.5,-1.36],[.74,DY+.86,-1.2],[.6,DY+.86,-.85],[.46,DY+.6,-.62]],.011).cyl(M.black,.034,.03,.13,.45,DY+.52,-.6,.25).add(new T.SphereGeometry(.037,20,14),M.steel,.447,DY+.59,-.582).tor(M.brass,.036,.005,.45,DY+.57,-.586,Math.PI/2+.25);k.put(mic)}
const spk=grow(2,[0,-1,0],.2);for(const s of[-1,1]){new Kit().rbox(M.mint,.2,.34,.2,.025,0,.17,0).cyl(M.black,.072,.072,.02,0,.12,.1,Math.PI/2).cyl(M.copper,.03,.06,.02,0,.12,.108,Math.PI/2).tor(M.steel,.074,.006,0,.12,.11).cyl(M.black,.034,.034,.02,0,.26,.1,Math.PI/2).put(spk,[mx(s*1.02-(s>0?0:.2),DY,-1.28,-s*.25)])}
/* 畫架：一張會一列一列畫出來的圖 */
const easel=grow(2,[-1.4,0,.6],.25);const art=cv(384,288,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2f6f7a');g.addColorStop(.6,'#f0c27a');g.addColorStop(1,'#e58b5a');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff1cf';x.beginPath();x.arc(270,120,34,0,TAU);x.fill();for(const [y,a,c] of[[170,40,'#5d7f7c'],[205,32,'#335a58'],[240,22,'#173a3a']]){x.fillStyle=c;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=6)x.lineTo(i,y-Math.abs(Math.sin(i*.013+y))*a-Math.sin(i*.07+y)*4);x.lineTo(w,h);x.fill()}x.fillStyle='#f7f2e6';x.beginPath();x.moveTo(90,86);x.lineTo(168,66);x.lineTo(122,96);x.lineTo(118,112);x.lineTo(110,95);x.fill()});srgb(art);
const artU={t:{value:art},k:{value:0},l:{value:1}};{const k=new Kit();for(const s of[-1,1])k.box(M.desk,.035,1.6,.035,s*.28,.8,.05,-.08,0,-s*.1);k.box(M.desk,.035,1.5,.035,0,.75,-.3,.26).box(M.desk,.8,.04,.1,0,.72,.12).rbox(M.frame,.92,.7,.03,.01,0,1.1,.07,-.08);const g=k.put(new T.Group());
const p=new T.Mesh(new T.PlaneGeometry(.86,.64),new T.ShaderMaterial({uniforms:artU,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float k,l;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec3 c=texture2D(t,u).rgb;vec2 g=floor(u*vec2(43.,32.));float n=h(g),e=smoothstep(n*.55,n*.55+.4,k);vec3 b=texture2D(t,(g+.5)/vec2(43.,32.)).rgb;c=mix(mix(vec3(n)*.6+.1,b,smoothstep(0.,.6,e)),c,smoothstep(.6,1.,e));gl_FragColor=vec4(c*l,1.);
#include <colorspace_fragment>
}`}));p.position.set(0,1.1,.088);p.rotation.x=-.08;g.add(p);g.position.set(-1.95,0,-.15);g.rotation.y=.42;easel.add(g)}

/* 第 3 章：齒輪櫃 */
const cab=grow(3,[2.6,0,0]);const CX=2.62,CZ=-2.46;const wheels=[];let wheelM,cams=[];
{const k=new Kit(),w=1.5,h=2.15,d=.62;k.rbox(M.mint,w+.14,.42,d+.08,.03,CX,.21,CZ).rbox(M.mint,w+.14,.14,d+.08,.03,CX,h+.42,CZ);for(const a of[-1,1])for(const b of[-1,1])k.cyl(M.brass,.028,.028,h,CX+a*(w/2),.42+h/2,CZ+b*d/2);k.box(M.dado,w,h,.03,CX,.42+h/2,CZ-d/2);
for(const y of[.46,1.5,2.5])k.box(M.brass,w,.03,d,CX,y,CZ);for(let i=0;i<3;i++)k.rbox(M.enamel,.36,.2,.02,.01,CX-.46+i*.46,.24,CZ+d/2+.045).cyl(G.amber,.013,.013,.012,CX-.58+i*.46,.29,CZ+d/2+.058,Math.PI/2);k.cyl(M.brass,.05,.05,.05,CX-.6,h+.52,CZ).cyl(M.brass,.05,.05,.05,CX+.6,h+.52,CZ);
for(let c=0;c<6;c++)k.cyl(M.steel,.016,.016,h,CX-.6+c*.24,.42+h/2,CZ+.08);k.put(cab);
const num=srgb(cv(1024,96,(x,w,h)=>{x.fillStyle='#d9b06a';x.fillRect(0,0,w,h);x.fillStyle='#2a1c0c';x.font='700 66px '+FONT;x.textAlign='center';for(let i=0;i<10;i++){x.fillText(i,(i+.5)*w/10,70);x.fillRect(i*w/10-2,0,4,h)}}));
const wg=new T.CylinderGeometry(.102,.102,.085,40,1),wm=[std('#fff',{map:num,metalness:.65,roughness:.36}),M.brass,M.brass];wheelM=new T.InstancedMesh(wg,wm,6*14);wheelM.castShadow=true;wheelM.frustumCulled=false;
for(let c=0;c<6;c++)for(let r=0;r<14;r++){const up=r>=7;wheels.push({x:CX-.6+c*.24,y:(up?1.6:.58)+(r%7)*.128,z:CZ+.08,a:rnd()*TAU,v:rr(2,9)*(rnd()>.5?1:-1),s:(rnd()*10|0)/10*TAU,t:rr(0,.5)})}cab.add(wheelM);
/* 側面大齒輪 */
const gear=(r,n,t)=>{const s=new T.Shape();for(let i=0;i<n*4;i++){const a=i/(n*4)*TAU,q=i%4<2?r:r*.87;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}for(let i=0;i<5;i++){const a=i/5*TAU,h=new T.Path();h.absarc(Math.cos(a)*r*.52,Math.sin(a)*r*.52,r*.17,0,TAU,true);s.holes.push(h)}return new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1})};
for(const [r,n,x,y,v] of[[.27,28,-.42,2.92,1],[.19,20,.015,2.97,-1.4],[.31,32,.5,2.95,.87]]){const m=new T.Mesh(gear(r,n,.04),r>.28?M.copper:M.brass);m.position.set(CX+x,y,CZ);m.castShadow=true;cab.add(m);cams.push([m,v])}
new Kit().box(M.frame,1.5,.05,.08,CX,2.72,CZ-.06).put(cab);
const gl=new T.Mesh(new T.PlaneGeometry(w,h),M.glass);gl.position.set(CX,.42+h/2,CZ+d/2);cab.add(gl)}
const gearL=new T.PointLight(0xffc07a,0,2.6,1.6);gearL.position.set(2.3,3.3,-1.75);scene.add(gearL);
const cabL=new T.PointLight(0xffb860,0,2.2,1.6);cabL.position.set(CX,1.6,CZ+.7);scene.add(cabL);

/* 第 4 章：兩支機械手臂（兩段式反向運動） */
const L1=.5,L2=.46,arms=[];const armG=grow(4,[0,1.9,0]);
for(const s of[-1,1]){const root=new T.Group();root.position.set(s*1.02,DY,-.72);armG.add(root);new Kit().cyl(M.frame,.14,.16,.05,0,.025,0,0,0,0,40).cyl(M.enamel,.1,.125,.13,0,.11,0,0,0,0,40).tor(G.amber,.108,.005,0,.17,0,Math.PI/2).put(root);
const yaw=new T.Group();yaw.position.y=.18;root.add(yaw);new Kit().cyl(M.enamel,.095,.1,.07,0,.03,0).rbox(M.enamel,.05,.17,.14,.02,-.075,.11,0).rbox(M.enamel,.05,.17,.14,.02,.075,.11,0).cyl(M.brass,.045,.045,.22,0,.13,0,0,0,Math.PI/2).put(yaw);
const a=new T.Group();a.position.y=.13;yaw.add(a);new Kit().rbox(M.mint,.09,L1,.11,.035,0,L1/2,0).cyl(M.enamel,.07,.07,.1,0,0,0,0,0,Math.PI/2).cyl(M.steel,.014,.014,L1*.7,.03,L1*.5,.075).cyl(M.brass,.02,.02,L1*.35,.03,L1*.3,.075).tube(M.rub,[[-.055,.05,-.05],[-.09,L1*.5,-.1],[-.055,L1,-.04]],.011).put(a);
const b=new T.Group();b.position.y=L1;a.add(b);new Kit().cyl(M.brass,.05,.05,.15,0,0,0,0,0,Math.PI/2).cyl(M.enamel,.064,.064,.12,0,0,0,0,0,Math.PI/2).rbox(M.mint,.07,L2*.88,.08,.028,0,L2/2,0).tor(M.brass,.043,.006,0,L2*.84,0,Math.PI/2).tube(M.rub,[[.05,.02,-.03],[.075,L2*.5,-.08],[.03,L2*.95,-.03]],.009).put(b);
const c=new T.Group();c.position.y=L2;b.add(c);new Kit().cyl(M.enamel,.042,.042,.085,0,0,0,0,0,Math.PI/2).cyl(M.steel,.026,.03,.08,0,.05,0).rbox(M.frame,.13,.03,.05,.01,0,.1,0).cyl(G.white,.033,.033,.006,0,.083,0).put(c);
const f=[-1,1].map(q=>{const g=new T.Group();g.position.y=.11;new Kit().rbox(M.steel,.016,.09,.03,.006,0,.045,0).rbox(M.rub,.014,.035,.034,.004,-q*.006,.085,0).put(g);c.add(g);return g});arms.push({s,yaw,a,b,c,f,t:new T.Vector3(s*.4,DY+.2,-.6),root})}
/* 操作面板：手臂按的地方 */
const pad=grow(4,[0,-.8,0],.15);const keys=[];{new Kit().rbox(M.frame,.56,.05,.22,.015,.02,DY+.026,-.27,.0).put(pad);for(let i=0;i<10;i++){const m=glow(i%5==2?'#ffb43c':'#9fd9c8',.4),o=new T.Mesh(new RoundedBoxGeometry(.07,.026,.07,2,.008),m);o.position.set(-.2+(i%5)*.11,DY+.062,-.315+(i/5|0)*.09);pad.add(o);keys.push(o)}}

/* 第 5 章：鐘與工作卡軌道 */
const clock=grow(5,[0,1.6,0]);let hA,mA,sA;{const g=new T.Group();g.position.set(1.95,3.15,ZB+.12);const f=srgb(cv(512,512,(x,w)=>{x.fillStyle='#f1ebdb';x.beginPath();x.arc(256,256,256,0,TAU);x.fill();x.fillStyle='#1c2624';for(let i=0;i<60;i++){x.save();x.translate(256,256);x.rotate(i/60*TAU);x.fillRect(i%5?-2:-6,-242,i%5?4:12,i%5?14:38);x.restore()}x.font='700 46px '+FONT;x.textAlign='center';x.textBaseline='middle';for(let i=1;i<=12;i++)x.fillText(i,256+Math.sin(i/12*TAU)*176,260-Math.cos(i/12*TAU)*176)}));
new Kit().tor(M.brass,.47,.035,0,0,.04).cyl(M.frame,.48,.48,.05,0,0,0,Math.PI/2,0,0,64).cyl(M.brass,.028,.028,.05,0,0,.07,Math.PI/2).put(g);const d=new T.Mesh(new T.CircleGeometry(.455,64),std('#fff',{map:f,roughness:.6}));d.position.z=.03;d.receiveShadow=true;g.add(d);
const hand=(l,w,m,z)=>{const h=new T.Group();new Kit().box(m,w,l,.008,0,l*.4,z).put(h);g.add(h);return h};hA=hand(.28,.026,M.frame,.045);mA=hand(.4,.018,M.frame,.054);sA=hand(.42,.007,std('#c2452d'),.063);clock.add(g)}
const rail=grow(5,[0,1.2,0],.15);const path=new T.CatmullRomCurve3([[1.95,2.98,-2.1],[3.2,2.98,-1.6],[2.6,2.98,-.55],[1,2.98,-1.1],[-.5,2.98,-1.15],[-1.2,2.98,-1.6],[0,2.98,-2.2]].map(p=>new T.Vector3(...p)),true);const cards=[];
{const k=new Kit();for(const o of[-.03,.03]){const c=new T.CatmullRomCurve3(path.getPoints(90).slice(0,-1).map((p,i)=>{const t=path.getTangentAt(0);return p.clone().add(new T.Vector3(0,o,0))}),true);k.add(new T.TubeGeometry(c,180,.011,7,true),M.brass)}for(let i=0;i<9;i++){const p=path.getPointAt(i/9);k.cyl(M.frame,.009,.009,H-p.y,p.x,(H+p.y)/2,p.z)}k.put(rail);
const face=n=>srgb(cv(192,256,(x,w,h)=>{x.fillStyle='#f3ecda';x.fillRect(0,0,w,h);x.fillStyle=['#b5482f','#2f5a56','#c79a4b'][n%3];x.fillRect(0,0,w,64);x.fillStyle='#f3ecda';x.font='700 42px '+FONT;x.textAlign='center';x.fillText(['08:00','09:00','12:00','18:00','22:00'][n%5],w/2,47);x.fillStyle='#1c262499';for(let i=0;i<4;i++)x.fillRect(26,96+i*32,[140,110,130,70][(i+n)%4],10)}));
for(let i=0;i<8;i++){const g=new T.Group();new Kit().cyl(M.steel,.02,.02,.05,0,0,0,Math.PI/2).cyl(M.steel,.005,.005,.16,0,-.09,0).box(M.brass,.09,.022,.02,0,-.17,0).put(g);const m=std('#fff',{map:face(i),roughness:.85}),c=new T.Mesh(new T.BoxGeometry(.22,.29,.006),[M.paper,M.paper,M.paper,M.paper,m,m]);c.position.y=-.32;c.castShadow=true;g.add(c);rail.add(g);cards.push(g)}}

/* 第 6 章：自己的電腦、副螢幕、同意鈕 */
const rack=grow(6,[2.4,0,0]);const ledU={uT,k:{value:0}};
{const at=[0,1,2].map(i=>mx(X1-.5,0,-1.25+i*.82,-Math.PI/2));const k=new Kit().rbox(M.black,.78,2.15,.8,.02,0,1.09,0).box(M.steel,.02,2.05,.02,-.36,1.08,.405).box(M.steel,.02,2.05,.02,.36,1.08,.405);for(let u=0;u<15;u++)k.box(M.frame,.68,.115,.02,0,.17+u*.132,.402).box(M.steel,.02,.06,.03,-.31,.17+u*.132,.415).box(M.steel,.02,.06,.03,.31,.17+u*.132,.415);k.put(rack,at);
const led=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:ledU,vertexShader:'varying vec2 u;varying float i;void main(){u=uv;i=instanceMatrix[3][2];gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;varying float i;uniform float uT,k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec2 c=vec2(u.x*26.,u.y*15.),g=floor(c),f=fract(c);float r=h(g+floor(i*7.));float on=step(.5,r)*step(g.x,17.);float b=step(.35,h(g+floor(uT*(2.+r*7.))));float s=smoothstep(.34,.2,abs(f.x-.5))*smoothstep(.2,.1,abs(f.y-.5));vec3 col=r>.93?vec3(1.,.62,.18):r>.8?vec3(.75,.92,1.):vec3(.3,.95,.6);
gl_FragColor=vec4(col*1.9*k,s*on*(.25+.75*b));}`});const p=new T.PlaneGeometry(.6,1.98);const m=new T.InstancedMesh(p,led,3);at.forEach((q,i)=>m.setMatrixAt(i,q.clone().multiply(mx(0,1.094,.418))));m.frustumCulled=false;rack.add(m);
const c=new Kit();for(let i=0;i<6;i++)c.tube([M.rub,M.copper,M.mint][i%3],[[X1-.4,2.15,-1.5+i*.4],[X1-.45,2.7+i*.04,-1.5+i*.35],[X1-.35,3.3,-1.6+i*.2],[X1-.3,H-.15,-2+i*.05]],.018);c.box(M.frame,.4,.03,4,X1-.3,H-.28,-1).put(rack)}
const side=[-1,1].map((s,i)=>{const g=grow(6,[s*.7,.9,-.4],.1+i*.1),h=new T.Group();h.position.set(s*1.06,DY+.92,-1.2);h.rotation.y=-s*.5;const c=document.createElement('canvas');c.width=480;c.height=560;const t=srgb(new T.CanvasTexture(c));const k=bezel(new Kit(),.52,.61,.08);k.put(h);const p=new T.Mesh(new T.PlaneGeometry(.52,.61),new T.MeshBasicMaterial({map:t}));p.position.z=.011;h.add(p);g.add(h);new Kit().tube(M.steel,[[s*1.06,DY+.9,-1.36],[s*1,DY+.6,-1.5],[s*.98,DY,-1.45]],.02).put(g);return{x:c.getContext('2d'),t,s}});
const ok=grow(6,[0,.8,.4],.3);let cap;{new Kit().rbox(M.frame,.32,.1,.32,.02,1.5,DY+.05,-.62).cyl(M.brass,.112,.118,.022,1.5,DY+.108,-.62,0,0,0,48).put(ok);cap=new T.Mesh(new T.CylinderGeometry(.085,.09,.05,48),G.btn);cap.position.set(1.5,DY+.138,-.62);ok.add(cap)}
const okL=new T.PointLight(0xffb43c,0,1.6,1.6);okL.position.set(1.5,DY+.42,-.55);scene.add(okL);

/* ---------- 光束與浮塵 ---------- */
const beamU={c:{value:new T.Color()},k:{value:0}};{const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:beamU,vertexShader:'attribute float e;varying float a;void main(){a=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float a;uniform vec3 c;uniform float k;void main(){gl_FragColor=vec4(c,a*a*k);}'});
beamU.mesh=new T.Mesh(new T.BufferGeometry(),m);beamU.mesh.frustumCulled=false;scene.add(beamU.mesh);beamU.mesh.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(5*6*3),3));const e=[];for(let i=0;i<5;i++)e.push(1,1,0,1,0,0);beamU.mesh.geometry.setAttribute('e',new T.Float32BufferAttribute(e,1))}
const beam=d=>{const a=beamU.mesh.geometry.attributes.position,w=(WR-WL)/5,L=3.6;for(let i=0;i<5;i++){const x0=WL+i*w+.06,x1=x0+w-.12,A=[x0,WB+.1,ZB],B=[x1,WT-.1,ZB],f=p=>[p[0]-d.x*L,p[1]-d.y*L,p[2]-d.z*L];[A,B,f(B),A,f(B),f(A)].forEach((p,k)=>a.setXYZ(i*6+k,...p))}a.needsUpdate=true};
const dust=new T.Points(new T.BufferGeometry(),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT,uPx:{value:1},c:beamU.c,k:{value:1}},vertexShader:'uniform float uT,uPx;varying float a;void main(){vec3 p=position;float s=fract(p.x*7.3+p.z*3.1);p+=vec3(sin(uT*.13+s*40.)*.4,sin(uT*.1+s*70.)*.3,cos(uT*.12+s*55.)*.3);a=.35+.65*sin(uT*.6+s*90.)*.5+.3;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=uPx*(1.+s*1.6)*6./-v.z;gl_Position=projectionMatrix*v;}',fragmentShader:'uniform vec3 c;uniform float k;varying float a;void main(){gl_FragColor=vec4(c,a*k*smoothstep(.5,.1,length(gl_PointCoord-.5)));}'}));{const p=[];for(let i=0;i<320;i++)p.push(rr(-3,3.6),rr(.4,3.6),rr(-2.8,1.6));dust.geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));dust.frustumCulled=false;scene.add(dust)}
/* 杯子的熱氣：人在的時候才有 */
const steam=new T.Mesh(new T.PlaneGeometry(.12,.32),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT,k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float uT,k;void main(){float x=u.x-.5+sin(u.y*9.-uT*1.6)*.13*u.y;float a=smoothstep(.16,.0,abs(x))*smoothstep(0.,.15,u.y)*smoothstep(1.,.3,u.y);gl_FragColor=vec4(vec3(.95),a*.3*k);}'}));steam.position.set(-.68,DY+.27,-.55);scene.add(steam);

/* ---------- 螢幕內容 ---------- */
const wrap=(x,s,w)=>{const o=[''];for(const c of s){if(x.measureText(o.at(-1)+c).width>w&&!'，。、？」'.includes(c))o.push('');o[o.length-1]+=c}return o};
let talkKey='',talkT=0,talkN=-1;
const COL={me:['#2f5a56','#f5f1e6'],ai:['#ffffff','#050a09'],think:['#f0cf85','#2c1e05'],act:['#a9cfc0','#04140f']};
const drawTalk=n=>{const x=sx,w=sc.width,h=sc.height;x.fillStyle='#c3cdc5';x.fillRect(0,0,w,h);x.fillStyle='#9fada4';x.fillRect(0,0,w,54);x.fillStyle='#17211f';x.font='700 28px '+FONT;x.textBaseline='middle';x.fillText(S.year||'',28,28);let y=84,left=n;
 for(const [who,t] of S.talk||[]){if(left<=0)break;const s=t.slice(0,left);left-=t.length+(who=='me'?7:14);const sm=who=='act'||who=='think';x.font=`700 ${sm?42:50}px ${FONT}`;const l=wrap(x,s,w*.78),lh=sm?56:66,bw=Math.max(...l.map(q=>x.measureText(q).width))+52,bh=l.length*lh+30,bx=who=='me'?w-bw-34:34;x.fillStyle=COL[who][0];x.beginPath();x.roundRect(bx,y,bw,bh,18);x.fill();x.fillStyle=COL[who][1];l.forEach((q,i)=>x.fillText(q,bx+26,y+16+lh*(i+.5)));y+=bh+22}
 x.fillStyle='#fff';x.strokeStyle='#b9b6a7';x.lineWidth=2;x.beginPath();x.roundRect(34,h-80,w-68,54,14);x.fill();x.stroke();if(Math.floor(uT.value*1.6)%2){x.fillStyle='#17211f';x.fillRect(56,h-67,3,28)}sT.needsUpdate=true};
let sideT=-1;const drawSide=()=>{const n=Math.floor(uT.value*1.4);if(n==sideT)return;sideT=n;for(const {x,t,s} of side){x.fillStyle='#10201d';x.fillRect(0,0,480,560);if(s<0){for(let i=0;i<13;i++){const k=n+i,q=Math.abs(Math.sin(k*12.9))*1e3%1;x.fillStyle=i==12?'#ffb43c':'#7fc7ae';x.fillRect(28,24+i*41,18,18);x.fillStyle=i==12?'#f3ecda':'#5f8f80';x.fillRect(64,28+i*41,120+q*250,11)}}else{x.strokeStyle='#2c4b44';x.lineWidth=2;for(let i=0;i<6;i++){x.beginPath();x.moveTo(24,60+i*70);x.lineTo(456,60+i*70);x.stroke()}x.strokeStyle='#ffb43c';x.lineWidth=6;x.beginPath();for(let i=0;i<=24;i++){const k=n+i,y=230+Math.sin(k*.5)*70+Math.sin(k*1.3)*36;x[i?'lineTo':'moveTo'](24+i*18,y)}x.stroke();for(let i=0;i<12;i++){const q=Math.abs(Math.sin((n+i)*3.7));x.fillStyle='#4f8a79';x.fillRect(26+i*36,540-q*110,24,q*110)}}t.needsUpdate=true}};

/* ---------- 後製與尺寸 ---------- */
const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),comp=new EffectComposer(R,rt);comp.addPass(new RenderPass(scene,cam));comp.addPass(new UnrealBloomPass(new T.Vector2(4,4),.22,.5,1));comp.addPass(new OutputPass());
let W=1,HH=1,px=Math.min(devicePixelRatio||1,small()?1.6:1.75);
const size=()=>{const b=stage.getBoundingClientRect();W=Math.max(2,b.width);HH=Math.max(2,b.height);R.setPixelRatio(px);R.setSize(W,HH,false);comp.setPixelRatio(px);comp.setSize(W,HH);cam.aspect=W/HH;dust.material.uniforms.uPx.value=HH*px/420};
new ResizeObserver(size).observe(stage);size();let vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(stage);
let drag=null,off=0;stage.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))drag=e.clientX});addEventListener('pointermove',e=>{if(drag==null)return;off=Math.max(-.55,Math.min(.4,off-(e.clientX-drag)*.003));drag=e.clientX});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>drag=null);
const mats=new Set();scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.isMeshStandardMaterial&&mats.add(m))});for(const m of mats)m.userData.e=m.envMapIntensity;

/* ---------- 每格 ---------- */
const ease=p=>1-Math.pow(1-p,3),lerp=(a,b,t)=>a+(b-a)*t,cur=[...SHOT.hero];cur[2]+=2.5;let dayP=5,think=0,prev=performance.now(),slow=0,frames=0,first=true;
const cA=new T.Color(),v0=new T.Vector3(),sd=new T.Vector3(),mm=new T.Matrix4(),lk=new T.Object3D();let chairP=1;
const frame=now=>{requestAnimationFrame(frame);const raw=(now-prev)/1000,dt=Math.max(0,Math.min(.05,raw));prev=now;if(!vis||document.hidden)return;
 if(++frames>60&&raw<.5){slow=raw>.034?slow+1:Math.max(0,slow-1);if(slow>45&&px>.8){px=Math.max(.8,px*.78);slow=0;size()}}
 if(!still)uT.value+=dt;const t=uT.value,jump=still||first,k=jump?1:1-Math.exp(-dt*2.6);first=false;
 /* 時段 */
 const lv=S.lv;dayP=jump?lv-1:dayP+(lv-1-dayP)*k;const di=Math.max(0,Math.min(4,Math.floor(dayP))),df=Math.min(1,Math.max(0,dayP-di)),A=DAY[di],B=DAY[di+1],D=i=>lerp(A[i],B[i],df);
 sky.uniforms.a.value.lerpColors(A[0],B[0],df);sky.uniforms.b.value.lerpColors(A[1],B[1],df);cA.lerpColors(A[2],B[2],df);sky.uniforms.s.value.copy(cA);uNight.value=D(8);
 sd.set(D(5),D(4),-1).normalize();sun.position.copy(sd).multiplyScalar(18).add(v0.set(0,1.5,-1));sun.target.position.set(0,1.5,-1);sun.color.copy(cA);sun.intensity=D(3);sky.uniforms.sp.value.set(.5+D(5)*.38,.36+D(4)*.3);
 beamU.c.value.copy(cA);beamU.k.value=.055*D(3)/4*(1-D(8)*.7);beam(sd);dust.material.uniforms.k.value=.16+.1*(1-D(8));
 const amb=D(6),lmp=D(7);hemi.intensity=amb*1.5;hemi.color.copy(sky.uniforms.a.value).lerp(cA,.35);front.intensity=amb*1.1;for(const m of mats)m.envMapIntensity=m.userData.e*(.1+amb*.62);
 lamp.intensity=26*lmp;lamp2.intensity=15*lmp;G.bulb.emissiveIntensity=.15+3.2*lmp;scrL.intensity=.5+1.5*lmp;sMat.color.setScalar(lerp(1,.78,D(8)));artU.l.value=lerp(.95,.5,D(8));
 /* 長出來 */
 for(const q of parts){const to=lv>=q.lv?1:0;q.w=(q.w==null||q.to!=to)?(q.to=to,to?q.delay:0):q.w-dt;if(jump)q.p=to;else if(q.w<=0)q.p=Math.max(0,Math.min(1,q.p+(to?dt/1.25:-dt/.7)));const e=ease(q.p);q.g.visible=q.p>.001;q.g.position.copy(q.from).multiplyScalar(1-e);q.e=e}
 const P=n=>parts.find(q=>q.g==n).e;
 /* 椅子與外套 */
 const away=lv>=6?1:0;chairP=jump?away:chairP+(away-chairP)*k;chair.position.set(lerp(-.95,-.05,chairP),0,lerp(.75,.12,chairP));chair.rotation.y=lerp(.75,.04,chairP);coat.visible=chairP<.5;steam.material.uniforms.k.value=1-chairP;steam.lookAt(cam.position.x,steam.position.y,cam.position.z);
 /* 螢幕打字 */
 if(S.key!=talkKey){talkKey=S.key;talkT=0;talkN=-1;think=lv>=3?1:0}talkT+=dt;const total=(S.talk||[]).reduce((a,q)=>a+q[1].length+14,0);let n=still?9999:Math.floor(talkT*15);if(lv==3&&!still){const m=S.talk[0][1].length+7+S.talk[1][1].length;n=talkT<m/15?n:talkT<m/15+2.2?m:n-33}n=Math.min(n,total);const nk=n+(Math.floor(t*1.6)%2)*1e5;if(nk!=talkN){talkN=nk;drawTalk(n)}if(talkT>total/15+9&&!still){talkT=0}
 if(S.talk!=S._t){S._t=S.talk}
 /* 鏡頭眼 */
 {lk.position.copy(eye.position);const u=(Math.sin(t*.45)+1)/2,e=u*u*(3-2*u);v0.set(lerp(-.48,.1,e),lerp(DY,DY+.75,e),lerp(-.3,1.8,e));lk.lookAt(v0);eye.quaternion.slerp(lk.quaternion,still?1:.06);artU.k.value=still?1:Math.min(1,(t%11)/6.5)}
 /* 數字輪：提問後先轉，再停 */
 if(P(cab)>0){const run=lv==3?(n>=S.talk[0][1].length&&talkT<(S.talk[0][1].length+7+S.talk[1][1].length)/15+2.2?1:0):(Math.sin(t*.5)>.1?.7:0);think=lerp(think,run,1-Math.exp(-dt*3));wheels.forEach((q,i)=>{const on=think>q.t?1:0;if(on)q.a+=q.v*dt*think;else{const s=Math.round(q.a/(TAU/10))*(TAU/10);q.a+=(s-q.a)*Math.min(1,dt*9)}mm.makeRotationY(q.a).setPosition(q.x,q.y,q.z);wheelM.setMatrixAt(i,mm)});wheelM.instanceMatrix.needsUpdate=true;cams.forEach(([m,v])=>m.rotation.z+=v*dt*(.15+think*1.6));G.amber.emissiveIntensity=1.4+think*1.6}cabL.intensity=P(cab)*(.4+think*1.1)*(.5+lmp);gearL.intensity=P(cab)*2.2*lmp;
 /* 手臂 */
 if(P(armG)>0)arms.forEach((q,j)=>{const u=t*1.15+j*.85,step=Math.floor(u),f=u-step,key=keys[(step*7+j*3)%5+(step%2)*5],nx=keys[((step+1)*7+j*3)%5+((step+1)%2)*5],mine=o=>Math.max(-.24,Math.min(.28,(o.position.x-.02)*.5+q.s*.14)),e=Math.min(1,f/.6),m=e*e*(3-2*e);
  const tx=lerp(mine(key),mine(nx),m),tz=lerp(key.position.z,nx.position.z,m),press=f<.6?Math.sin(e*Math.PI)*.15+.03:.03-Math.sin((f-.6)/.4*Math.PI)*.028;q.t.set(tx,DY+.27+press,tz);
  const dx=q.t.x-q.root.position.x,dz=q.t.z-q.root.position.z,dy=q.t.y-DY-.31,r=Math.hypot(dx,dz),d=Math.min(L1+L2-.01,Math.hypot(r,dy));q.yaw.rotation.y=Math.atan2(dx,dz);const a1=Math.acos((L1*L1+d*d-L2*L2)/(2*L1*d)),a2=Math.acos((L1*L1+L2*L2-d*d)/(2*L1*L2)),base=Math.atan2(r,dy);q.a.rotation.x=base-a1;q.b.rotation.x=Math.PI-a2;q.c.rotation.x=Math.PI-q.a.rotation.x-q.b.rotation.x;const o=.022+.014*Math.sin(u*2);q.f[0].position.x=-o;q.f[1].position.x=o;
  if(f>.7&&f<.9){let bk=null,bd=9;for(const c of keys){const w=Math.hypot(c.position.x-q.t.x,c.position.z-q.t.z);if(w<bd){bd=w;bk=c}}bk.hit=1}});for(const c of keys){c.hit=Math.max(0,(c.hit||0)-dt*2.2);c.material.emissiveIntensity=.35+c.hit*2.4;c.position.y=DY+.062-c.hit*.01}
 /* 鐘與卡片 */
 if(P(clock)>0){const h=8+t*.02;sA.rotation.z=-Math.floor(t)/60*TAU-ease(Math.min(1,(t%1)*6))/60*TAU;mA.rotation.z=-(h%1)*TAU;hA.rotation.z=-h/12*TAU;cards.forEach((c,i)=>{const st=Math.floor(t/2.4),f=Math.min(1,(t/2.4-st)/.55),e=f*f*(3-2*f),q=((st+e)/16+i/8)%1;path.getPointAt(q,c.position);const g=path.getTangentAt(q);c.rotation.y=Math.atan2(-g.z,g.x);c.rotation.z=Math.sin(f*Math.PI*3)*(1-f)*.22})}
 /* 機櫃、同意鈕 */
 const rk=P(rack);ledU.k.value=rk;rackL.intensity=rk*.9;if(rk>0)drawSide();const pulse=.5+.5*Math.sin(t*2.4);G.btn.emissiveIntensity=.45+pulse*1.1;okL.intensity=P(ok)*(.3+pulse*1.3);
 /* 鏡頭 */
 if(drag==null)off*=.985;const sm=small(),asp=W/HH,w=SHOT[S.shot]||SHOT.wide,d=w[2]*(sm?Math.max(.8,(S.shot=='wide'||S.shot=='hero'?.98:1.02)/asp):Math.max(1,1.5/asp));[w[0]+(still?0:Math.sin(t*.15)*.035),w[1],d,w[3]+(sm&&(S.shot=='wide'||S.shot=='hero')?-.1:0),w[4],w[5]].forEach((v,j)=>cur[j]+=(v-cur[j])*k);
 const az=cur[0]+off,el=cur[1];cam.position.set(cur[3]+Math.sin(az)*Math.cos(el)*cur[2],Math.max(.25,cur[4]+Math.sin(el)*cur[2]),cur[5]+Math.cos(az)*Math.cos(el)*cur[2]);cam.lookAt(cur[3],cur[4],cur[5]);
 if(sm)cam.clearViewOffset();else cam.setViewOffset(W,HH,-W*.2,0,W,HH);cam.updateProjectionMatrix();comp.render(dt)};
requestAnimationFrame(frame)}
