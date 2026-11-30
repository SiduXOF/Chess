/* fx-3d.js — animaciones 2D del tablero/jefe y animaciones 3D puntuales (canvas propio) */
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const tw=(d,f)=>new Promise(r=>{const t0=performance.now();(function s(n){const t=Math.min(1,(n-t0)/d);f(t);t<1?requestAnimationFrame(s):r()})(t0)});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const mk=(c,w,h,html='')=>{const e=document.createElement('div');e.className=c;e.style.width=w+'px';e.style.height=h+'px';e.innerHTML=html;$('ov').appendChild(e);return e};
const put=(e,x,y,r=0,sx=1,sy=sx)=>{e.style.transform=`translate3d(${x}px,${y}px,0) rotate(${r}deg) scale(${sx},${sy})`};
const xy=i=>{const r=i>>3,f=i&7;return flip?[(7-f)*sz,(7-r)*sz]:[f*sz,r*sz]};
const sqe=i=>$('board').querySelector(`[data-i="${i}"]`);
/* La Quimera se dibuja mucho más grande (×1.5); se desplaza lo justo para que sus alas no salgan del tablero */
const bossK=()=>BM&&S&&S.boss&&S.boss.type==='chimera'?1.5:1;
const bossSh=()=>{const k=bossK();if(k===1)return 0;const h=1.5*k,c=bx+1.5;return(Math.min(Math.max(c,h),8-h)-c)*sz};
/* desplazamiento vertical: evita que las alas/cabeza de la Quimera salgan por arriba del tablero */
const bossShY=()=>{const k=bossK();return k===1?0:Math.max(0,1.12*k-(by+1.5))*sz};
const pb=()=>{bossEl.style.transform=`translate3d(${bx*sz+jx+ox+bossSh()}px,${by*sz+jy+oy+fy+bossShY()}px,0) rotate(${orr}deg) scale(${bs*os*bossK()})`};
/* Cámara (zoom/sacudida suave del tablero completo) */
const cam={x:0,y:0,s:1,ox:50,oy:50};
const camA=()=>{const w=$('bwrap').style;w.transformOrigin=cam.ox+'% '+cam.oy+'%';w.transform=(cam.s===1&&!cam.x&&!cam.y)?'':`translate3d(${cam.x}px,${cam.y}px,0) scale(${cam.s})`};
const camOn=(cx,cy)=>{cam.ox=cx/(sz*8)*100;cam.oy=cy/(sz*8)*100};
const bossC=()=>camOn((bx+1.5)*sz,(by+1.5)*sz);
async function camTo(s,d){const s0=cam.s;await tw(d,t=>{cam.s=s0+(s-s0)*ease(t);camA()});cam.s=s;if(s===1)cam.x=cam.y=0;camA()}
const camBack=()=>cam.s!==1?camTo(1,240):0;
/* Respiro continuo del jefe (rAF) */
function startBreath(){(function breathe(t){
 if(BM&&S&&S.boss&&!$('game').hidden&&sz>0){
  const ph=S.boss.ph||1,idle=!(busy||over);
  const target=idle?1+[.04,.05,.065][ph-1]*Math.sin(t/[170,135,100][ph-1]):1;
  bs+=(target-bs)*.18;
  if(idle)orr+=(Math.sin(t/240)*(ph-1)*1.3-orr)*.1;
  pb()}
 requestAnimationFrame(breathe)})(0)}
function ring(i,col,dur=420){const[x,y]=xy(i),e=mk('fx',sz,sz);e.style.borderColor=col;return tw(dur,t=>{put(e,x,y,0,.4+t*1.2);e.style.opacity=1-t}).then(()=>e.remove())}
/* Volutas de luz que suben (o caen) sobre casillas */
const wisps=(L,col,dn)=>Promise.all(L.map(j=>{const[x,y]=xy(j),es=[0,1,2].map(k=>{const e=mk('pt',8,8);e.style.background=col;return[e,x+sz*(.2+.3*k)]});
 return tw(640,t=>{es.forEach(([e,px],k)=>{const u=Math.min(1,Math.max(0,t*1.3-k*.12));put(e,px,y+(dn?sz*u*.7-sz*.2:sz*(.8-u*.95)),0,1+u);e.style.opacity=Math.sin(u*Math.PI)})}).then(()=>es.forEach(([e])=>e.remove()))}));
function shake(i){const s=sqe(i)&&sqe(i).querySelector('span');if(!s)return;tw(320,t=>{s.style.transform=`translate3d(${Math.sin(t*50)*(1-t)*5}px,0,0)`}).then(()=>s.style.transform='')}
async function slide(a,b){const d=sqe(b),s=d&&d.querySelector('span');if(!s)return;const c=mk('sp',sz,sz,s.outerHTML);c.style.fontSize=getComputedStyle(d).fontSize;s.style.visibility='hidden';const[x0,y0]=xy(a),[x1,y1]=xy(b);await tw(240,t=>{t=ease(t);put(c,x0+(x1-x0)*t,y0+(y1-y0)*t)});s.style.visibility='';c.remove()}
async function slash(){const e=mk('sl',sz*2.6,9),cx=(bx+1.5)*sz-sz*1.3,cy=(by+1.5)*sz-4;await tw(240,t=>{put(e,cx,cy,-60+120*ease(t));e.style.opacity=1-t*.6});e.remove()}
async function strike(i,w){
 const d=sqe(i),s=d.querySelector('span'),c=mk('sp',sz,sz,s.outerHTML);c.style.fontSize=getComputedStyle(d).fontSize;s.style.visibility='hidden';
 const[x0,y0]=xy(i),tx=(bx+1.5)*sz-sz/2,ty=(by+1.5)*sz-sz/2;put(c,x0,y0);
 if(w==='ar'){const a=mk('ar',sz*.9,5),ang=Math.atan2(ty-y0,tx-x0)*180/Math.PI;await tw(320,t=>{t=ease(t);put(a,x0+(tx-x0)*t+sz*.05,y0+(ty-y0)*t+sz/2-2,ang)});a.remove()}
 else{const k=.7;await tw(200,t=>{t=ease(t);put(c,x0+(tx-x0)*k*t,y0+(ty-y0)*k*t)});if(w==='sw')await slash();await tw(200,t=>{t=1-ease(t);put(c,x0+(tx-x0)*k*t,y0+(ty-y0)*k*t)})}
 s.style.visibility='';c.remove()}
/* Mini-cinemática de impacto: destello, chispas, zoom suave y número de daño */
async function hitFx(d,w){
 const cx=(bx+1.5)*sz,cy=(by+1.5)*sz,big=d>=45||!!w,N=big?14:7,kk=big?.05:.025;
 bossEl.classList.add('sh');bossC();
 const n=mk('dn',sz*2,sz,'−'+d),f=mk('flb',sz*5,sz*5),col=w==='ar'?'#ffd27a':w==='ha'?'#ffb020':'#fff';
 n.style.fontSize=(1.4+Math.min(d,150)/90)+'rem';
 const ps=Array.from({length:N},(_,k)=>{const e=mk('pt',7,7);e.style.background=col;return[e,k/N*6.283+Math.random()*.5,sz*(.9+Math.random()*1.5)]});
 await tw(big?560:420,t=>{const k=1-t,e1=ease(t);
  jx=Math.sin(t*40)*k*6;jy=Math.cos(t*33)*k*4;orr=-Math.sin(Math.min(1,t*2)*Math.PI)*(big?4:2);
  cam.s=1+kk*Math.sin(Math.min(1,t*1.6)*Math.PI);cam.x=Math.sin(t*45)*k*3;cam.y=Math.cos(t*38)*k*2.5;camA();
  put(f,cx-sz*2.5,cy-sz*2.5,0,.5+e1);f.style.opacity=Math.max(0,1-t*1.6)*.85;
  ps.forEach(([e,a,r])=>{put(e,cx+Math.cos(a)*r*e1-3,cy+Math.sin(a)*r*e1-3,0,1-t*.6);e.style.opacity=1-t});
  put(n,(bx+.5)*sz,by*sz-t*sz*.8);n.style.opacity=1-t*t;pb()});
 n.remove();f.remove();ps.forEach(([e])=>e.remove());jx=jy=0;orr=0;cam.s=1;cam.x=cam.y=0;camA();pb();bossEl.classList.remove('sh')}
const shieldFx=()=>Promise.all(S.b.map((p,i)=>p&&p.c==='w'?ring(i,'#5ab0ff',520):null).filter(Boolean));
async function hammerFx(){const cx=(bx+1.5)*sz,cy=(by+1.5)*sz,e=mk('fx',sz*3,sz*3),f=mk('flb',sz*6,sz*6);e.style.borderColor='#ffb020';e.style.borderWidth='7px';bossC();
 await tw(560,t=>{put(e,cx-sz*1.5,cy-sz*1.5,0,.3+t*2.4);e.style.opacity=1-t;put(f,cx-sz*3,cy-sz*3,0,.4+t);f.style.opacity=(1-t)*.8;
  cam.s=1+.045*Math.sin(Math.min(1,t*1.5)*Math.PI);camA();
  $('board').style.transform=`translate3d(${Math.sin(t*60)*(1-t)*4}px,${Math.cos(t*47)*(1-t)*4}px,0)`});
 $('board').style.transform='';cam.s=1;camA();e.remove();f.remove()}
async function moveBoss(nr,nc){const x0=bx,y0=by;await tw(560,t=>{t=ease(t);bx=x0+(nc-x0)*t;by=y0+(nr-y0)*t;pb()})}
/* Estiramiento/agarre: el jefe se proyecta hacia cada casilla, impacta y regresa */
async function reach(tg){
 const cx=(bx+1.5)*sz,cy=(by+1.5)*sz,d=tg.length>4?190:280;
 for(const i of tg){const[x,y]=xy(i),dx=(x+sz/2-cx)*.8,dy=(y+sz/2-cy)*.8,ag=Math.max(-8,Math.min(8,dx/sz*2)),a0=ox,b0=oy,c0=os,d0=orr;
  await tw(d,t=>{t=ease(t);ox=a0+(dx-a0)*t;oy=b0+(dy-b0)*t;os=c0+(1.14-c0)*t;orr=d0+(ag-d0)*t;pb()});
  shake(i);ring(i,'#e5322d',320);await wait(60)}
 const a0=ox,b0=oy,c0=os,d0=orr;
 await tw(420,t=>{t=ease(t);ox=a0*(1-t);oy=b0*(1-t);os=c0+(1-c0)*t;orr=d0*(1-t);pb()});
 ox=oy=orr=0;os=1;pb()}
async function atkAnim(tg,tk){
 if(tk==='hit')return reach(tg);
 const col=tk==='push'?'#f59e0b':'#e5322d',rows=[...new Set(tg.map(i=>i>>3))];
 const bs2=rows.map(r=>{const e=mk('wv',sz*8,sz);e.style.background=col+'99';e.style.transformOrigin='0 50%';return[e,r]});
 await tw(tk==='push'?600:700,t=>{bs2.forEach(([e,r])=>{put(e,0,(flip?7-r:r)*sz,0,ease(t),1);e.style.opacity=1-t*.4})});
 bs2.forEach(([e])=>e.remove());tg.forEach(shake);await Promise.all(tg.map(i=>ring(i,col,380)))}
/* Mini-cinemática previa a ataques importantes: viñeta, zoom suave y pulso del jefe */
async function warnCine(T,K){
 if(!(K!=='hit'||T.length>=3))return;
 const pts=T.map(i=>xy(i)),mx=pts.reduce((a,p)=>a+p[0]+sz/2,0)/pts.length,my=pts.reduce((a,p)=>a+p[1]+sz/2,0)/pts.length;
 const col=K==='push'?'#f59e0b':'#e5322d',vg=mk('cv',sz*8,sz*8);
 vg.style.background=`radial-gradient(circle at ${mx/sz/8*100}% ${my/sz/8*100}%,#0000 25%,${col}66 100%)`;put(vg,0,0);vg.style.opacity=0;
 const rs=T.slice(0,10).map(i=>{const[x,y]=xy(i),e=mk('fx',sz,sz);e.style.borderColor=col;return[e,x,y]});
 camOn(mx,my);
 await Promise.all([camTo(1.045,260),tw(440,t=>{vg.style.opacity=Math.min(1,t*2);os=1+.16*Math.sin(t*Math.PI);orr=Math.sin(t*30)*(1-t)*2;pb();rs.forEach(([e,x,y])=>{put(e,x,y,0,1.5-t*1.1);e.style.opacity=.2+t*.8})})]);
 os=1;orr=0;pb();rs.forEach(([e])=>e.remove());vg.remove()}

/* ===== ANIMACIONES 3D PUNTUALES (proyección propia en <canvas> dentro de #ov) =====
   Se instala tras cargar bosses.js y app.js, envolviendo funciones existentes. */
function install3D(){
let cv=null,ctx=null,W=0,jobs=[],raf=0;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),F=()=>sz*7,
rgb=(c,k=1)=>`rgb(${Math.min(255,c[0]*k)|0},${Math.min(255,c[1]*k)|0},${Math.min(255,c[2]*k)|0})`,
bc=()=>[(bx+1.5)*sz,(by+1.5)*sz];
function ensure(){
 if(cv&&cv.parentNode)return;
 const d=Math.min(2,window.devicePixelRatio||1);W=sz*8;
 cv=document.createElement('canvas');cv.className='cv';cv.style.cssText='width:100%;height:100%;z-index:9';
 cv.width=cv.height=Math.round(W*d);ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0);$('ov').appendChild(cv)}
function loop(now){
 ctx.clearRect(0,0,W,W);
 jobs=jobs.filter(j=>{const t=cl((now-j.t0)/j.d);ctx.save();try{j.f(t)}catch(e){}ctx.restore();if(t>=1){j.r();return false}return true});
 if(jobs.length)raf=requestAnimationFrame(loop);else{raf=0;if(cv){cv.remove();cv=null}}}
const run=(d,f)=>{if(!(sz>0))return Promise.resolve();try{ensure()}catch(e){return Promise.resolve()}
 return new Promise(r=>{jobs.push({t0:performance.now(),d,f,r});if(!raf)raf=requestAnimationFrame(loop)})};
/* --- núcleo 3D: rotación x/y/z + perspectiva con distancia focal --- */
function R3(v,rx,ry,rz){let[x,y,z]=v,c,s,t;
 c=Math.cos(rx);s=Math.sin(rx);t=y*c-z*s;z=y*s+z*c;y=t;
 c=Math.cos(ry);s=Math.sin(ry);t=x*c+z*s;z=-x*s+z*c;x=t;
 c=Math.cos(rz);s=Math.sin(rz);t=x*c-y*s;y=x*s+y*c;x=t;return[x,y,z]}
const Pj=(v,o,r)=>{const q=R3(v,r[0],r[1],r[2]),f=F(),k=f/Math.max(f*.25,f+q[2]+o[2]);return[o[0]+q[0]*k,o[1]+q[1]*k,k,q[2]]};
const fp=(P,fill,stroke,a=1,lw=1.5)=>{ctx.globalAlpha=a;ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}};
const shape=(pts,o,r,fill,stroke,a=1,lw=1.5)=>fp(pts.map(v=>Pj(v,o,r)),fill,stroke,a,lw);
const rect=(o,r,w,h,c,a,edge)=>shape([[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0]],o,r,rgb(c),edge,a,2);
const BXF=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,3,7,4],[1,2,6,5]];
const box=(o,r,w,h,d,c,a=1,off=[0,0,0])=>{const x=w/2,y=h/2,z=d/2,
 V=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]].map(v=>Pj([v[0]+off[0],v[1]+off[1],v[2]+off[2]],o,r));
 BXF.map((f,i)=>[f,i,f.reduce((s,k)=>s+V[k][3],0)]).sort((p,q)=>q[2]-p[2]).forEach(([f,i])=>fp(f.map(k=>V[k]),rgb(c,.5+.1*i),'#0007',a,1))};
const octa=(o,r,rad,c,a=1)=>{const L=[];
 for(const a1 of[1,-1])for(const b1 of[1,-1])for(const c1 of[1,-1])L.push([[a1*rad,0,0],[0,b1*rad,0],[0,0,c1*rad]].map(v=>Pj(v,o,r)));
 L.map(q=>[q,(q[0][3]+q[1][3]+q[2][3])/3]).sort((p,q)=>q[1]-p[1]).forEach(([q,z])=>fp(q,rgb(c,cl(.8-z/(rad*2.5),.4,1.1)),'#0005',a,1))};
const ring3=(o,r,rad,col,lw,a)=>{ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();
 for(let i=0;i<=36;i++){const q=Pj([Math.cos(i/36*6.2832)*rad,Math.sin(i/36*6.2832)*rad,0],o,r);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke()};
const spray=(ox,oy,w,n,Rr,c,s,seed=0)=>{for(let k=0;k<n;k++){const a=k/n*6.2832+seed,d=Rr*(1-(1-w)*(1-w));
 octa([ox+Math.cos(a)*d,oy+Math.sin(a)*d*.7+w*w*sz*.8,Math.sin(k*2.7+seed)*.5*d],[w*7+k,w*5,k],s*(1-w*.8),c,1-w)}};
const dot=(q,rad,col,a)=>{ctx.globalAlpha=a;ctx.fillStyle=col;ctx.beginPath();ctx.arc(q[0],q[1],Math.max(.5,rad),0,6.3);ctx.fill()};
/* --- 1. armas del jugador --- */
function blade3(){const[cx,cy]=bc(),pts=[[-.9,0],[-.75,-.1],[.8,-.06],[1.1,0],[.8,.06],[-.75,.1]].map(([a,b])=>[a*sz*1.3,b*sz*2.2,0]);
 return run(440,t=>{for(let k=5;k>=0;k--){const e=ease(cl(t*1.15-k*.04)),a=(k?.12:.95)*Math.sin(Math.PI*cl(t*1.05)),rot=[.85,Math.sin(e*Math.PI)*.9,-1.15+2.3*e];
  ctx.globalCompositeOperation=k?'lighter':'source-over';shape(pts,[cx,cy,0],rot,k?rgb([140,190,255]):rgb([228,240,255]),'#fff',a,2)}
  ctx.globalCompositeOperation='source-over';
  if(t>.5){const w=(t-.5)*2;ring3([cx,cy,0],[1.1,0,0],sz*(.2+1.4*w),'#cfe6ff',4*(1-w)+1,1-w)}})}
function arrow3(i){const[x0,y0]=xy(i),[X,Y]=bc(),sx=x0+sz/2,sy=y0+sz/2,ang=Math.atan2(Y-sy,X-sx);
 return run(580,t=>{
  for(let k=7;k>=0;k--){const v=ease(cl(t/.55-k*.03)),px=sx+(X-sx)*v,py=sy+(Y-sy)*v,pz=-sz*2.4*Math.sin(Math.PI*v);
   if(k){if(t<.7){ctx.globalCompositeOperation='lighter';dot(Pj([0,0,0],[px,py,pz],[0,0,0]),sz*.09*(1-k/9),'#ffd27a',.5*(1-k/8));ctx.globalCompositeOperation='source-over'}}
   else if(t<.58){const o=[px,py,pz],r=[v*9,0,ang];box(o,r,sz,sz*.07,sz*.07,[150,100,50]);shape([[sz*.5,-sz*.13,0],[sz*.5,sz*.13,0],[sz*.78,0,0]],o,r,'#eee','#333',1,1)}}
  if(t>.55){const w=(t-.55)/.45;ring3([X,Y,0],[1.2,0,0],sz*(.2+1.1*w),'#ffd27a',4*(1-w)+1,1-w);spray(X,Y,w,9,sz*1.6,[255,210,120],sz*.1)}})}
function hammer3(){const[cx,cy]=bc();
 return run(700,t=>{const f=cl(t/.42),e=f*f;
  if(t<.62){const a=t<.5?1:1-(t-.5)/.12,o=[cx,cy-sz*3.4*(1-e)-sz*.2,-F()*.5*(1-e)],r=[-.35*(1-e)-.15,.45*(1-e)+.2,.5*(1-e)];
   box(o,r,sz*1.7,sz*.95,sz*.95,[170,175,190],a);box(o,r,sz*.24,sz*2.1,sz*.24,[130,85,45],a,[0,-sz*1.5,0])}
  if(t>=.42){const u=(t-.42)/.58;for(let i=0;i<3;i++){const uu=cl(u-i*.12);ring3([cx,cy,0],[1.15,0,0],sz*(.3+3.4*uu),'#ffb020',6*(1-uu)+1,1-uu)}
   spray(cx,cy,u,10,sz*2.4,[255,190,60],sz*.12)}})}
/* --- 2. ataques del jefe --- */
function lines3(tg,tk){const c=tk==='col'?[255,243,160]:[255,122,58];
 return run(820,t=>{ctx.globalCompositeOperation='lighter';
  tg.forEach(i=>{const[x,y]=xy(i),d=Math.max(Math.abs((i>>3)-(by+1)),Math.abs((i&7)-(bx+1))),u=cl(t*1.7-d*.1);if(u<=0||u>=1)return;
   const a=Math.sin(u*Math.PI),o=[x+sz/2,y+sz/2,-sz*(1-u)*1.8];
   if(tk==='col'){const h=sz*1.5*a;box([o[0],o[1]-h*.35,o[2]],[.5,u*4,0],sz*.28,h,sz*.28,c,a*.9)}
   else rect(o,[(1-u)*1.1,u*6,.8],sz*.95,sz*.14,c,a,'#fff')})})}
function rows3(tg,tk){const rows=[...new Set(tg.map(i=>i>>3))],c=tk==='push'?[245,158,11]:[229,50,45];
 return run(tk==='push'?640:720,t=>{ctx.globalCompositeOperation='lighter';
  rows.forEach(r=>{const y=xy(r*8)[1]+sz/2,u=ease(cl(t*1.5));rect([sz*4,y,-sz*(1-u)*2.5],[(1-u)*1.25,0,0],sz*8,sz*.7,c,Math.sin(Math.PI*t)*.85,'#fff')})})}
function meteors3(tg){const n=tg.length,st=Math.min(.09,.55/n),P=tg.map(i=>{const[x,y]=xy(i);return[x+sz/2,y+sz/2]});
 return run(1100,t=>{P.forEach(([x,y],k)=>{const v=t*1.9-k*st,u=cl(v);
  if(u>0&&u<1){const e=u*u;
   ctx.globalCompositeOperation='lighter';
   for(let j=5;j>0;j--){const uj=cl(u-j*.05);dot(Pj([0,0,0],[x-sz*2*(1-uj),y-sz*6*(1-uj*uj),sz*7*(1-uj)],[0,0,0]),sz*.16*(1-j/7),'#ff8a1a',.35*(1-j/6))}
   ctx.globalCompositeOperation='source-over';
   octa([x-sz*2*(1-u),y-sz*6*(1-e),sz*7*(1-u)],[u*9+k,u*7,k],sz*.26,[255,120,40])}
  else if(v>=1){const w=cl((v-1)/.4);ring3([x,y,0],[1.2,0,0],sz*(.15+1.0*w),'#ff6a00',4*(1-w)+1,1-w);spray(x,y,w,6,sz*.9,[255,150,40],sz*.1,k)}})})}
function fin3(T){const[cx,cy]=bc(),P=T.slice(0,14).map(i=>{const[x,y]=xy(i);return[x+sz/2,y+sz/2]});
 return run(760,t=>{ctx.globalCompositeOperation='lighter';const a=Math.sin(Math.PI*t);
  for(let i=0;i<3;i++)ring3([cx,cy,0],[t*7+i*1.05,t*5+i,t*3],sz*(.6+2.2*t),'#ff4b3a',6*a+1,a);
  P.forEach(([x,y],k)=>{const e=ease(cl(t*1.5-k*.02));ctx.globalAlpha=a;ctx.strokeStyle='#ff4b3a';ctx.lineWidth=2+5*e;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+(x-cx)*e,cy+(y-cy)*e);ctx.stroke();
   if(e>.95)ring3([x,y,0],[1.2,t*3,0],sz*(.2+.5*t),'#ffd27a',3,a)})})}
/* --- 3. fases, desesperación, derrota --- */
function core3(c,m=1){const[cx,cy]=bc(),col='rgb('+c.join()+')';
 return run(1100,t=>{const a=Math.sin(Math.PI*t);ctx.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++)ring3([cx,cy,0],[t*5+i*1.05,t*4+i*.8,t*3],sz*(.7+1.5*t)*m,col,5*a+1,a*.9);
  octa([cx,cy,0],[t*8,t*6,0],sz*.5*m*(1-t*.5),c,a);
  for(let k=0;k<12;k++){const g=k/12*6.2832+t*6,q=Pj([Math.cos(g)*sz*1.5*m*(1+t),Math.sin(g*1.3)*sz*.8*m,Math.sin(g)*sz*1.5*m],[cx,cy,0],[t*3,t*2,0]);dot(q,sz*.07*q[2]*m,col,a)}})}
function death3(){const[cx,cy]=bc(),N=46,TB=.6,
 Sd=Array.from({length:N},(_,k)=>{const a=Math.random()*6.2832,b=Math.acos(2*Math.random()-1);return{d:[Math.sin(b)*Math.cos(a),Math.sin(b)*Math.sin(a),Math.cos(b)],r:2.5+Math.random()*3,s:.14+Math.random()*.2,c:k%3?[255,176,32]:[255,255,255],k}});
 return run(2600,t=>{const im=t<TB?ease(t/TB):1,w=t<TB?0:(t-TB)/(1-TB);ctx.globalCompositeOperation='lighter';
  if(t<TB){for(let i=0;i<3;i++)ring3([cx,cy,0],[t*9+i,t*6,i*1.1],sz*(4.2*(1-im)+.6),'#ff3a2a',3+6*im,.3+.7*im);octa([cx,cy,0],[t*12,t*9,0],sz*(.3+.9*im),[255,60,40])}
  Sd.forEach(o=>{const Rr=t<TB?o.r*sz*(1-im)+sz*.3*im:sz*(.3+o.r*2.2*(1-(1-w)*(1-w)));
   octa([cx+o.d[0]*Rr,cy+o.d[1]*Rr*.85+w*w*sz*1.2,o.d[2]*Rr],[t*6+o.k,t*5,o.k],sz*o.s*(t<TB?.6+.4*im:1-w*.9),o.c,t<TB?.3+.7*im:1-w*w)});
  if(t>=TB-.04&&w<.5){const f=1-w*2,g=ctx.createRadialGradient(cx,cy,0,cx,cy,sz*4);g.addColorStop(0,`rgba(255,255,255,${f})`);g.addColorStop(1,'rgba(255,140,30,0)');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,sz*4,0,6.3);ctx.fill()}
  if(t>=TB)for(let i=0;i<3;i++){const uu=cl(w*1.3-i*.15);ring3([cx,cy,0],[1.1+i*.3,i*.5,0],sz*(.5+7*uu),'#ffb020',8*(1-uu)+1,1-uu)}})}
/* --- 4. QUIMERA: animaciones 3D propias (alas, cola-aguijón, cabeza/ojo, plumas) --- */
const CCOL={wing:[192,75,255],stab:[255,59,107],spin:[255,42,26],gust:[125,227,255],beam:[255,42,26]},
cpos=(a,b)=>{const k=bossK();return[(bx+1.5)*sz+bossSh()+jx+ox+a*sz*k,(by+1.5)*sz+jy+oy+fy+bossShY()+b*sz*k]},
cellc=i=>{const[x,y]=xy(i);return[x+sz/2,y+sz/2]},
pr3=(x,y,z,o)=>{const f=F(),k=f/Math.max(f*.25,f+z);return[o[0]+(x-o[0])*k,o[1]+(y-o[1])*k,k]},
ln=(a,b,col,lw,al)=>{ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()};
/* Zarpazo de alas: abanicos de plumas-cuchilla que se alzan y barren en diagonal, en perspectiva */
function chWing3(tg){const c=CCOL.wing,L=sz*3.1,bl=(len,w)=>[[0,-w],[len*.5,-w*1.7-len*.07],[len,0],[len*.5,w*.7],[0,w]],fe=[[1,.18],[.86,-.2],[.7,-.52]];
 return run(780,t=>{ctx.globalCompositeOperation='lighter';
  for(const s of[1,-1]){const O=cpos(s*.1,-.3);
   for(let k=4;k>=0;k--){const u=ease(cl(t*1.45-k*.05)),a=Math.sin(Math.PI*cl(t*1.1))*(k?.2:.9),rz=s*(-1.2+2*u);
    fe.forEach(([l0,ex])=>shape(bl(L*l0,sz*.2).map(([x,y])=>[x*s,y,0]),[O[0],O[1],0],[.55,s*.35,rz+s*ex],rgb(k?c:[255,225,255],k?.6:1),'#fff',a,k?1:2))}}
  /* arcos de barrido (medias lunas) que acompañan a cada ala */
  for(const s of[1,-1]){const O=cpos(s*.1,-.3);for(let k=0;k<3;k++){const u=ease(cl(t*1.45-k*.07)),a=Math.sin(Math.PI*cl(t*1.1))*(.9-k*.25),c0=s>0?-1.2+2*u:Math.PI+1.2-2*u;arc3([O[0],O[1],0],[.55,0,0],L*(.8+k*.12),c0-s*.9,c0,'#fff',2.6-k*.7,a)}}
  if(t>.5){const w=(t-.5)*2;tg.forEach((i,j)=>{const[x,y]=cellc(i),u=cl(w*1.4-j*.02);ring3([x,y,0],[1.2,0,0],sz*(.1+.45*u),rgb(c),3*(1-u)+1,1-u)})}})}
/* Estocada de cola: la cola se enrosca hacia la cámara, restalla contra el objetivo y clava el aguijón */
function chStab3(tg){const c=CCOL.stab,B=S.boss,dB=j=>Math.hypot((j>>3)-(B.r+1),(j&7)-(B.c+1)),
 T0=(B.ct!=null&&tg.includes(B.ct))?B.ct:tg.reduce((a,i)=>dB(i)>dB(a)?i:a,tg[0]),T=cellc(T0),sd=T[0]<cpos(0,0)[0]?-1:1;
 return run(1000,t=>{const base=cpos(0,.42),tip0=cpos(0,1.05),tipC=cpos(-sd*1.25,-.55),a=cl(t/.4),b=cl((t-.4)/.2);let tip,tz;
  if(t<.4){const e=ease(a);tip=[tip0[0]+(tipC[0]-tip0[0])*e,tip0[1]+(tipC[1]-tip0[1])*e];tz=-sz*1.8*e}
  else{const e=b*b*b;tip=[tipC[0]+(T[0]-tipC[0])*e,tipC[1]+(T[1]-tipC[1])*e];tz=-sz*1.8*(1-e)}
  const fade=t>.62?1-cl((t-.62)/.38):1,up=t<.4?1:1-b,cx=[(base[0]+tip[0])/2+(t<.4?sd*sz*.6:0),Math.min(base[1],tip[1])-sz*.9*up,tz*.5-sz*.8*up],P=[],N=14;
  for(let j=0;j<=N;j++){const v=j/N,q=1-v;P.push(pr3(q*q*base[0]+2*q*v*cx[0]+v*v*tip[0],q*q*base[1]+2*q*v*cx[1]+v*v*tip[1],2*q*v*cx[2]+v*v*tz,base))}
  ctx.globalCompositeOperation='source-over';
  for(let j=0;j<N;j++){const v=j/N,k=(P[j][2]+P[j+1][2])/2;ln(P[j],P[j+1],'rgb(70,24,96)',sz*(.26-.15*v)*k,fade);ln(P[j],P[j+1],rgb(c,.9),sz*(.07-.04*v)*k,fade*.9)}
  const q0=P[N-1],q1=P[N],ang=Math.atan2(q1[1]-q0[1],q1[0]-q0[0]),k=q1[2];
  ctx.save();ctx.translate(q1[0],q1[1]);ctx.rotate(ang);ctx.globalAlpha=fade;ctx.fillStyle=rgb([255,236,240]);ctx.strokeStyle=rgb(c);ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-sz*.1*k,-sz*.16*k);ctx.lineTo(sz*.5*k,0);ctx.lineTo(-sz*.1*k,sz*.16*k);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.globalCompositeOperation='lighter';
  if(t>.4&&t<.64)ln(tipC,tip,rgb(c),3,.6*(1-b));
  if(t>=.58){const w=(t-.58)/.42;ring3([T[0],T[1],0],[1.2,0,0],sz*(.2+1.3*w),rgb(c),5*(1-w)+1,1-w);spray(T[0],T[1],w,8,sz*1.2,c,sz*.1);
   tg.forEach(i=>{const[x,y]=cellc(i);ring3([x,y,0],[1.2,0,0],sz*(.1+.4*w),'#ffd0dc',2,(1-w)*.8)})}})}
/* Descarga giratoria: haces finos que salen del ojo girando con la cabeza + anillos en perspectiva + columnas sobre las casillas */
function chSpin3(tg){const c=CCOL.spin,rc=rgb(c);
 return run(900,t=>{ctx.globalCompositeOperation='lighter';const E=cpos(0,-.68),C=cpos(0,0),a=Math.sin(Math.PI*cl(t*1.08));
  for(let i=0;i<6;i++){const g=i/6*6.2832+t*9,len=sz*(1.2+3.6*ease(cl(t*1.4)));
   ln(E,[E[0]+Math.cos(g)*len,E[1]+Math.sin(g)*len*.8],rc,2.2,a*.9);ln(E,[E[0]+Math.cos(g)*len*.7,E[1]+Math.sin(g)*len*.56],'#ffd2c8',1,a)}
  for(let i=0;i<3;i++){const u=cl(t*1.3-i*.14);ring3([C[0],C[1]+sz*.5,0],[1.05,0,t*2+i],sz*(.8+3.4*u),rc,3*(1-u)+1,(1-u)*a)}
  if(t>.4){const w=cl((t-.4)/.5);tg.forEach((i,j)=>{const[x,y]=cellc(i),u=cl(w*1.5-j*.015),h=sz*1.6*Math.sin(u*Math.PI);
   ln([x,y],[x,y-h],rc,2,.9);ln([x,y],[x,y-h*.8],'#fff',1,.9);dot([x,y-h],sz*.06,'#fff',.9*Math.sin(u*Math.PI));ring3([x,y,0],[1.2,0,0],sz*(.12+.34*u),rc,2,1-u)})}})}
/* Vendaval de plumas: plumas girando en 3D salen de las alas hacia cada fila empujada */
function chGust3(tg){const c=CCOL.gust,rows=[...new Set(tg.map(i=>i>>3))],O=cpos(0,.3),fe=[[-.34,0],[0,-.09],[.34,0],[0,.09]].map(([a,b])=>[a*sz,b*sz*1.6,0]);
 return run(820,t=>{const a=Math.sin(Math.PI*t);ctx.globalCompositeOperation='lighter';
  rows.forEach(r=>{const y=xy(r*8)[1]+sz/2;for(let k=0;k<3;k++)ln([0,y+(k-1)*sz*.2],[sz*8*ease(cl(t*1.5-k*.05)),y+(k-1)*sz*.2],rgb(c),1.5,a*.55)});
  ctx.globalCompositeOperation='source-over';
  rows.forEach((r,ri)=>{for(let f=0;f<8;f++){const k=ri*8+f,u=ease(cl(t*1.5-f*.04)),[x1,y1]=cellc(r*8+f),x=O[0]+(x1-O[0])*u,y=O[1]+(y1-O[1])*u,z=-sz*2.2*Math.sin(Math.PI*u);
   shape(fe,[x,y,z],[u*9+k,u*7,k*.7],rgb([235,250,255]),rgb(c),(1-Math.abs(u-.5)*.4)*(t<.85?1:1-(t-.85)/.15),1.5)}});
  ctx.globalCompositeOperation='lighter';
  if(t>.55){const w=(t-.55)/.45;tg.forEach(i=>{const[x,y]=cellc(i);ring3([x,y,0],[1.2,0,0],sz*(.1+.45*w),'#bff3ff',3*(1-w)+1,1-w)})}})}
/* Carga previa de cada ataque propio: anillos orbitales y chispas que convergen en la Quimera */
function chCharge3(K){const rc=rgb(CCOL[K]);
 return run(520,t=>{ctx.globalCompositeOperation='lighter';const C=cpos(0,0),a=Math.sin(Math.PI*t);
  for(let i=0;i<2;i++)ring3([C[0],C[1],0],[1+i*.4,t*4+i,t*3],sz*(2.4-1.6*t+i*.5),rc,3,a*.8);
  for(let k=0;k<10;k++){const g=k/10*6.2832+t*5,r=sz*(2.6-2*t);dot([C[0]+Math.cos(g)*r,C[1]+Math.sin(g)*r*.7],sz*.06,rc,a)}})}
/* arco 3D (media luna) y rayas radiales de impacto */
const arc3=(o,r,rad,a0,a1,col,lw,a)=>{ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.lineCap='round';ctx.beginPath();
 for(let i=0;i<=24;i++){const g=a0+(a1-a0)*i/24,q=Pj([Math.cos(g)*rad,Math.sin(g)*rad,0],o,r);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke()},
streaks=(x,y,t,n,len,col,seed=0)=>{for(let k=0;k<n;k++){const g=k/n*6.2832+seed+Math.sin(k*3.1)*.2,e=ease(cl(t*1.4)),r0=len*(.18+.55*e),r1=len*(.3+.7*e);
 ln([x+Math.cos(g)*r0,y+Math.sin(g)*r0],[x+Math.cos(g)*r1,y+Math.sin(g)*r1],col,1.5+2.2*(1-t),Math.max(0,1-t*1.15))}};
/* Impacto de arma/martillo más marcado: rayas radiales, anillos inclinados y media luna de choque */
function hit3(d,w){const[cx,cy]=bc(),big=d>=45||!!w,c=w==='ar'?[255,210,120]:w==='ha'?[255,176,32]:w==='sw'?[190,225,255]:[255,255,255],cs=rgb(c);
 return run(big?620:440,t=>{ctx.globalCompositeOperation='lighter';streaks(cx,cy,t,big?16:9,sz*(big?3.2:2.2),cs);
  for(let i=0;i<(big?3:2);i++){const u=cl(t*1.3-i*.12);ring3([cx,cy,0],[1.1+i*.25,i*.4,t*2],sz*(.3+(big?3:2)*u),cs,4*(1-u)+1,(1-u)*.9)}
  if(big)arc3([cx,cy,0],[.9,0,0],sz*(1+2*t),-1.2+t*2,1.2+t*2,cs,3,1-t)})}
/* Mirada del Abismo: láseres finos del ojo hacia cada trayectoria, con anillos en perspectiva a lo largo del haz */
function chBeam3(tg){const rc=rgb(CCOL.beam),E=cpos(0,-.68),Bz=new Map();
 tg.forEach(i=>{const p=cellc(i),g=Math.round(Math.atan2(p[1]-E[1],p[0]-E[0])*12),d=Math.hypot(p[0]-E[0],p[1]-E[1]),q=Bz.get(g);if(!q||d>q.d)Bz.set(g,{p,d})});
 const L=[...Bz.values()].sort((a,b)=>b.d-a.d).slice(0,9);
 return run(900,t=>{ctx.globalCompositeOperation='lighter';const E2=cpos(0,-.68),g=ease(cl(t*2.2)),a=t<.7?1:1-(t-.7)/.3,pu=.85+.15*Math.sin(t*50);
  L.forEach(({p},k)=>{const x=E2[0]+(p[0]-E2[0])*g,y=E2[1]+(p[1]-E2[1])*g;ln(E2,[x,y],rc,3.2,.55*a*pu);ln(E2,[x,y],'#ffe2dc',1.2,a*pu);
   for(let j=1;j<=4;j++){const v=cl(g*j/4-.02);if(v>0)ring3([E2[0]+(p[0]-E2[0])*v,E2[1]+(p[1]-E2[1])*v,0],[1.05,0,t*3+k],sz*(.12+.1*j)*(1-t*.3),rc,1.5,.7*a)}
   if(g>=1){const w=cl((t-.45)/.55);ring3([p[0],p[1],0],[1.2,0,0],sz*(.12+.5*w),rc,3*(1-w)+1,1-w)}});
  if(t>.4){const w=cl((t-.4)/.6);tg.forEach(i=>{const[x,y]=cellc(i);ring3([x,y,0],[1.2,0,0],sz*(.08+.3*w),'#ffd0c8',1.5,(1-w)*.8)})}
  dot(E2,sz*.12,'#fff',a*.9)})}
/* Cambio de fase / Desesperación de la Quimera: anillos orbitales, plumas-cuchilla en espiral y rayos del ojo */
function chShift3(np){const c=np>2?[255,42,26]:np===2?[255,176,32]:[155,107,255],cs=rgb(c),fe=[[0,-.1],[.5,-.22],[1,0],[.5,.12]].map(([a,b])=>[a*sz*1.4,b*sz*1.4,0]);
 return run(1300,t=>{const C=cpos(0,0),E=cpos(0,-.68),a=Math.sin(Math.PI*t),u=ease(cl(t*1.3));ctx.globalCompositeOperation='lighter';
  for(let i=0;i<4;i++){const v=cl(t*1.25-i*.1);ring3([C[0],C[1],0],[1+i*.12,t*3+i,i*.9],sz*(1+3.4*v),cs,3*(1-v)+1,(1-v)*.9)}
  ctx.globalCompositeOperation='source-over';
  for(let k=0;k<10;k++){const g=k/10*6.2832+t*2,r=sz*(.6+2.6*u);shape(fe,[C[0]+Math.cos(g)*r,C[1]+Math.sin(g)*r*.75,-sz*u],[.6,u*4+k,g+u*3],rgb(c,.9),'#fff',a*.8,1.5)}
  ctx.globalCompositeOperation='lighter';
  for(let k=0;k<6;k++){const g=k/6*6.2832-t*3,len=sz*4*u;ln(E,[E[0]+Math.cos(g)*len,E[1]+Math.sin(g)*len*.9],cs,2,a*.9)}})}
/* Derrota de la Quimera: los haces colapsan en el ojo y las plumas-cuchilla estallan hacia fuera */
function chDeath3(){const fe=[[0,-.1],[.5,-.22],[1,0],[.5,.12]].map(([a,b])=>[a*sz*1.6,b*sz*1.6,0]),N=28,
 Sd=Array.from({length:N},(_,k)=>({g:k/N*6.2832+Math.random()*.4,r:2+Math.random()*3.4,z:Math.random()*2-1,k}));
 return run(2400,t=>{const C=cpos(0,0),E=cpos(0,-.68),w=cl((t-.3)/.7),u=ease(w);ctx.globalCompositeOperation='lighter';
  if(t<.45){const q=ease(cl(t/.45));for(let k=0;k<8;k++){const g=k/8*6.2832+t*8,len=sz*(4.2*(1-q)+.1);ln(E,[E[0]+Math.cos(g)*len,E[1]+Math.sin(g)*len],'#ff2a1a',2,.9)}dot(E,sz*(.1+.5*q*(1-t)),'#fff',.9)}
  ctx.globalCompositeOperation='source-over';
  if(t>.3)Sd.forEach(o=>{const r=sz*(.4+o.r*u);shape(fe,[C[0]+Math.cos(o.g)*r,C[1]+Math.sin(o.g)*r*.8+w*w*sz*1.3,o.z*sz*u*2],[.5+o.k,u*6+o.k,o.g+u*5],rgb([60,40,90],1+o.k%3*.3),'#b07aff',1-w,1.2)});
  ctx.globalCompositeOperation='lighter';
  if(t>.3)for(let i=0;i<3;i++){const v=cl(w*1.3-i*.14);ring3([C[0],C[1],0],[1+i*.15,i*.6,0],sz*(.6+6*v),'#b07aff',5*(1-v)+1,1-v)}})}
const CHK=['wing','stab','spin','gust','beam'];
/* --- enganches (envuelven las funciones existentes) --- */
const _st=strike;strike=async function(i,w){
 try{if(w==='sw')wait(150).then(blade3);if(w==='ar')arrow3(i)}catch(e){}
 return _st(i,w)};
const _hf=hammerFx;hammerFx=function(){return Promise.all([_hf(),hammer3()])};
const _hx3=hitFx;hitFx=function(d,w){let p=null;try{p=hit3(d,w)}catch(e){}return Promise.all([p,_hx3(d,w)])};
const _aa3=atkAnim;atkAnim=async function(tg,tk){let p=null;
 try{if(tk==='wing')p=chWing3(tg);else if(tk==='stab')p=chStab3(tg);else if(tk==='spin')p=chSpin3(tg);else if(tk==='gust')p=chGust3(tg);else if(tk==='beam')p=chBeam3(tg);else if(tk==='col'||tk==='diag')p=lines3(tg,tk);else if(tk==='meteor')p=meteors3(tg);else if(tk==='sweep'||tk==='push')p=rows3(tg,tk)}catch(e){}
 await Promise.all([p,_aa3(tg,tk)])};
const _wc3=warnCine;warnCine=async function(T,K){let p=null;const B=S&&S.boss;
 try{if(B&&B.fin)p=fin3(T);else if(CHK.includes(K))p=chCharge3(K)}catch(e){}
 await Promise.all([p,_wc3(T,K)])};
const _pf3=phaseFx;phaseFx=async function(){const B=S&&S.boss;let p=null,q=null;
 try{if(B&&B.hp>0){const d=!B.dsp&&B.hp<=B.max*.15,np=phs(B)>B.ph;
  if(d)p=core3([255,42,26],1.5);else if(np)p=core3(phs(B)===2?[255,176,32]:[255,42,26],1.15);if((d||np)&&B.type==='chimera')q=chShift3(d?3:phs(B))}}catch(e){}
 await Promise.all([p,q,_pf3()])};
const _dy3=dying;dying=async function(){const B=S&&S.boss;let q=null;try{if(B&&B.type==='chimera')q=chDeath3()}catch(e){}await Promise.all([_dy3(),death3(),q])};
}
