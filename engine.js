/* engine.js — reglas del ajedrez, piezas especiales, SVG de piezas y evaluación */
const $=id=>document.getElementById(id);
const NAME={P:'Peón',N:'Caballo',B:'Alfil',R:'Torre',Q:'Reina',K:'Rey',C:'Camello',D:'Dragón',Z:'Cebra',S:'Caracol',X:'Jefe'};
const GL={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟\uFE0E',X:''};
const V={P:1,N:3,B:3,R:5,Q:9,C:3.5,Z:3.5,D:12,K:0,S:0};
const O=[[1,0],[-1,0],[0,1],[0,-1]],G=[[1,1],[1,-1],[-1,1],[-1,-1]];
const lp=(a,b)=>{const o=[];for(const x of[a,-a])for(const y of[b,-b])o.push([x,y],[y,x]);return o};
const NL=lp(1,2),CL=lp(1,3),ZL=lp(2,3);
const sqn=i=>'abcdefgh'[i&7]+(8-(i>>3));
const fmt=ms=>{const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const OPT=[['S','Caracol inmortal','Sustituye al peón de a. Avanza solo hacia el rey.'],['C','Camello','Sustituye al caballo de g. Salta en 3×1.'],['D','Dragón','Sustituye a la reina. Torre + caballo.'],['Z','Cebra','Sustituye al caballo de b. Salta en 3×2.']];

/* Estado global compartido por todos los archivos */
let S,hist,log,sel,lm,over,pend,flip,moves,BM=false,T0=0,tfin=0,busy=0,sz=40,bx=0,by=0,jx=0,jy=0,fy=0,ox=0,oy=0,os=1,orr=0,bs=1;
const bossEl=$('boss');

function pcSVG(t,c,n){
 const f=c==='w'?'#f8f4ea':'#3b3c44',s=c==='w'?'#1d1d22':'#0c0c0f',a=c==='w'?'#1d1d22':'#ece8dc';
 const P={
 C:`<path d="M7 36 L9 24 Q10 18 15 21 Q18 13 22 21 Q26 15 29 22 L31 14 Q32 9 37 10 L40 14 L35 17 L35 36 L31 36 L30 29 L14 29 L13 36Z"/><circle cx="36" cy="13" r="1.3" fill="${a}" stroke="none"/>`,
 D:`<path d="M14 27 L1 11 L5 23 L1 27 L8 31 L4 36 L14 34Z M31 27 L44 11 L40 23 L44 27 L37 31 L41 36 L31 34Z"/><path d="M16 17 L8 3 L20 12Z M29 17 L37 3 L25 12Z"/><path d="M22.5 12 Q31 13 31 24 L28 38 L22.5 41 L17 38 L14 24 Q14 13 22.5 12Z"/><path d="M22.5 12 V6" fill="none"/><path d="M16 23 L21 25.5 L16.5 27Z M29 23 L24 25.5 L28.5 27Z" fill="#e5322d" stroke="none"/><circle cx="20.3" cy="34" r=".9" fill="${s}" stroke="none"/><circle cx="24.7" cy="34" r=".9" fill="${s}" stroke="none"/><path d="M19 39.5 L20 37 L21 39.5 M24 39.5 L25 37 L26 39.5" fill="${a}" stroke-width="1"/>`,
 Z:`<path d="M12 41 L14 24 Q12 12 21 8 L21 2 L26 7 Q34 8 40 17 Q43 22 41 26 Q38 28 35 26 L31 28 Q29 34 32 41Z"/><path d="M14 23 L8 21 L12 17 L6 14 L12 11 L9 6 L17 8 L21 2 L19 10Z" fill="${s}"/><path d="M15 33 L28 28 M14 26 L30 21 M17 17 L33 15 M26 10 L36 19 M31 38 L21 34" stroke="${a}" fill="none" stroke-width="2.2"/><circle cx="30" cy="14" r="1.5" fill="${a}" stroke="none"/><ellipse cx="40" cy="23" rx="1" ry="1.4" fill="${s}"/>`,
 S:`<path d="M5 37 Q3 31 10 31 L37 31 Q43 32 40 37Z"/><path d="M9 31 Q5 23 7 15 M13 31 Q12 22 14 15" fill="none"/><circle cx="7" cy="14.5" r="1.6" fill="${s}"/><circle cx="14" cy="14.5" r="1.6" fill="${s}"/><circle cx="26" cy="21" r="11.5"/><circle cx="26" cy="21" r="8.2" fill="none" stroke-opacity=".35"/><text x="26" y="25.6" text-anchor="middle" font-size="13" font-weight="800" fill="${a}" stroke="none" font-family="system-ui,sans-serif">${n??''}</text>`};
 return `<svg viewBox="0 0 45 45" class="ps"><g fill="${f}" stroke="${s}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${P[t]}</g></svg>`}

const cl=s=>({b:s.b.map(p=>p&&{...p}),turn:s.turn,ep:s.ep,cs:{...s.cs}});
function init(o){
 const b=Array(64).fill(null),back='RNBQKBNR';
 for(let f=0;f<8;f++){b[f]={t:back[f],c:'b'};b[56+f]={t:back[f],c:'w'};b[8+f]={t:'P',c:'b'};b[48+f]={t:'P',c:'w'}}
 for(const c of'wb'){const x=o[c],r=c==='w'?7:0,pr=c==='w'?6:1;
  if(x.C)b[r*8+6].t='C';if(x.Z)b[r*8+1].t='Z';if(x.D)b[r*8+3].t='D';if(x.S)b[pr*8]={t:'S',c,n:3}}
 return{b,turn:'w',ep:null,cs:{wK:1,wQ:1,bK:1,bQ:1}}}
function gen(s,i){
 const p=s.b[i],o=[],r=i>>3,f=i&7;
 const add=(rr,ff)=>{if(rr<0||rr>7||ff<0||ff>7)return 0;const j=rr*8+ff,q=s.b[j];if(cu(s,j))return 0;if(!q){o.push({from:i,to:j});return 1}if(q.c!==p.c&&q.t!=='S')o.push({from:i,to:j,cap:1});return 0};
 const leap=L=>L.forEach(([a,b])=>add(r+a,f+b));
 const slide=D=>D.forEach(([a,b])=>{for(let k=1;add(r+a*k,f+b*k);k++);});
 switch(p.t){
  case'N':leap(NL);break;case'C':leap(CL);break;case'Z':leap(ZL);break;
  case'B':slide(G);break;case'R':slide(O);break;case'Q':slide(O);slide(G);break;
  case'D':slide(O);leap(NL);break;
  case'K':[...O,...G].forEach(([a,b])=>add(r+a,f+b));break;
  case'P':{const d=p.c==='w'?-1:1,st=p.c==='w'?6:1,nr=r+d;
   if(nr>=0&&nr<8){
    if(!s.b[nr*8+f]&&!cu(s,nr*8+f)){o.push({from:i,to:nr*8+f});if(r===st&&!s.b[(nr+d)*8+f]&&!cu(s,(nr+d)*8+f))o.push({from:i,to:(nr+d)*8+f,dbl:1})}
    for(const df of[-1,1]){const ff=f+df;if(ff<0||ff>7)continue;const j=nr*8+ff,q=s.b[j];
     if(q&&q.c!==p.c&&q.t!=='S'&&!cu(s,j))o.push({from:i,to:j,cap:1});else if(!q&&j===s.ep&&!cu(s,j))o.push({from:i,to:j,cap:1,epc:1})}}}}
 if(p.t==='P'&&s.boss&&p.c==='w')for(const[a,b]of[[-1,0],[-1,-1],[-1,1],[0,-1],[0,1]]){const rr=r+a,ff=f+b,j=rr*8+ff;if(rr<0||ff<0||ff>7||s.b[j]||cu(s,j)||o.some(m=>m.to===j))continue;o.push({from:i,to:j})}
 if(p.t==='P')o.forEach(m=>{if(m.to>>3===0||m.to>>3===7)m.pr=1});
 return o}
function attacked(s,sq,by){
 for(let i=0;i<64;i++){const p=s.b[i];if(!p||p.c!==by||p.t==='S')continue;
  if(p.t==='P'){const d=by==='w'?-1:1;if((i>>3)+d===sq>>3&&Math.abs((i&7)-(sq&7))===1)return true}
  else if(gen(s,i).some(m=>m.to===sq))return true}
 return false}
function snail(n,c){
 for(let i=0;i<64;i++){const p=n.b[i];if(!p||p.t!=='S'||p.c!==c)continue;
  if(--p.n>0)return;p.n=3;
  const kk=n.b.findIndex(q=>q&&q.t==='K'&&q.c!==c);if(kk<0)return;
  const r=i>>3,f=i&7,dr=Math.sign((kk>>3)-r),df=Math.sign((kk&7)-f);
  for(const[a,b]of[[dr,df],[dr,0],[0,df]]){if(!a&&!b)continue;const j=(r+a)*8+f+b,q=n.b[j];
   if(q&&(q.t==='S'||(q.t==='K'&&q.c===c)))continue;
   if(q&&q.t==='K'){n.win=c;n.ev.push('🐌 toca al rey');return}
   if(q){n.ev.push(`🐌 se come ${NAME[q.t]} en ${sqn(j)}`);n.sc=(n.sc||[]).concat([{t:q.t}])}
   else n.ev.push(`🐌 avanza a ${sqn(j)}`);
   n.b[j]=p;n.b[i]=null;
   if(Math.max(Math.abs((kk>>3)-(j>>3)),Math.abs((kk&7)-(j&7)))<=1){n.win=c;n.ev.push('🐌 llega al rey')}
   return}
  return}}
function apply(s,m,pr,noS){
 const n=cl(s),p=n.b[m.from],c=p.c;let cap=n.b[m.to];
 if(m.epc){const k=(m.from>>3)*8+(m.to&7);cap=n.b[k];n.b[k]=null}
 n.b[m.to]=p;n.b[m.from]=null;n.ep=m.dbl?(m.from+m.to)/2:null;
 if(m.pr)p.t=pr||'Q';
 if(m.castle){const r=m.to>>3,k=m.to>m.from;n.b[r*8+(k?5:3)]=n.b[r*8+(k?7:0)];n.b[r*8+(k?7:0)]=null}
 if(p.t==='K'){n.cs[c+'K']=0;n.cs[c+'Q']=0}
 for(const q of[m.from,m.to]){if(q===63)n.cs.wK=0;if(q===56)n.cs.wQ=0;if(q===7)n.cs.bK=0;if(q===0)n.cs.bQ=0}
 n.cap=cap;n.ev=[];n.win=null;
 if(!noS)snail(n,c);
 n.turn=c==='w'?'b':'w';return n}
const kingAt=(s,c)=>s.b.findIndex(p=>p&&p.t==='K'&&p.c===c);
function legal(s){
 const c=s.turn,e=c==='w'?'b':'w',L=[];
 for(let i=0;i<64;i++){const p=s.b[i];if(!p||p.c!==c||p.t==='S')continue;
  const ms=gen(s,i);
  if(p.t==='K'&&i===(c==='w'?60:4)&&!attacked(s,i,e)){
   if(s.cs[c+'K']&&!s.b[i+1]&&!s.b[i+2]&&s.b[i+3]&&s.b[i+3].t==='R'&&!attacked(s,i+1,e)&&!attacked(s,i+2,e))ms.push({from:i,to:i+2,castle:1});
   if(s.cs[c+'Q']&&!s.b[i-1]&&!s.b[i-2]&&!s.b[i-3]&&s.b[i-4]&&s.b[i-4].t==='R'&&!attacked(s,i-1,e)&&!attacked(s,i-2,e))ms.push({from:i,to:i-2,castle:1})}
  for(const m of ms){if(m.cap&&s.b[m.to]&&s.b[m.to].t==='K')continue;
   const n=apply(s,m,'Q',1);if(!attacked(n,kingAt(n,c),e))L.push(m)}}
 return L}

/* ===== Motor de análisis post-partida ===== */
function evalS(n,c){
 let sc=0;
 for(let i=0;i<64;i++){const p=n.b[i];if(!p)continue;
  const g=p.c===c?1:-1,r=i>>3,f=i&7,bk=p.c==='w'?7:0,t=p.t;let v=V[t];
  const cen=3.5-Math.max(Math.abs(r-3.5),Math.abs(f-3.5));
  if(t!=='K'&&t!=='R'&&t!=='S')v+=.08*cen;
  if('NBCZ'.includes(t)&&r===bk)v-=.25;
  if(t==='K'){const d=p.c==='w'?-1:1;let sh=0;
   for(let a=-1;a<2;a++){const q=n.b[(r+d)*8+f+a];if(q&&q.c===p.c&&q.t==='P'&&f+a>=0&&f+a<8)sh++}
   v+=.15*sh;if(r===bk&&(f>=6||f<=2))v+=.3;else if(r===bk&&!n.cs[p.c+'K']&&!n.cs[p.c+'Q'])v-=.2}
  if('DCZ'.includes(t))v+=.03*gen(n,i).length;
  if(t==='S'){const kk=n.b.findIndex(q=>q&&q.t==='K'&&q.c!==p.c);
   if(kk>=0){const d=Math.max(Math.abs((kk>>3)-r),Math.abs((kk&7)-f));v=8/(1+(p.n+3*Math.max(d-2,0))/2)}}
  sc+=g*v}
 return sc}
function ev1(s,m,c,pr){
 const n=apply(s,m,pr);if(n.win)return n.win===c?99:-99;
 const e=c==='w'?'b':'w';let g=0;
 for(let i=0;i<64;i++){const p=n.b[i];if(!p||p.c!==e||p.t==='S')continue;
  for(const q of gen(n,i)){if(!q.cap)continue;const t=n.b[q.to];if(!t||t.c!==c)continue;
   const rc=attacked(apply(n,q,'Q',1),q.to,c);if(p.t==='K'&&rc)continue;
   const gn=V[t.t]-(rc?V[p.t]:0);if(gn>g)g=gn}}
 return evalS(n,c)-g}
