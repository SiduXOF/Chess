/* app.js — interfaz, flujo de partida, render y arranque */

/* ===== Menú ===== */
for(const c of'wb')$('m'+c).innerHTML=`<b>${c==='w'?'Blancas':'Negras'}</b>`+OPT.map(o=>`<label class="o"><input type="checkbox" id="${c}${o[0]}">${pcSVG(o[0],c,3)}<span><b>${o[1]}</b>${o[2]}</span></label>`).join('');
$('iS').innerHTML=pcSVG('D','b');$('iB').innerHTML=BOSS;
$('bts').innerHTML=[['king','Rey Colosal',BOSS],['chimera','Quimera alada',CHIM_ICON]].map(([k,n,ic],j)=>`<label class="bt"><input type="radio" name="bt" value="${k}"${j?'':' checked'}>${ic}<span>${n}</span></label>`).join('');
$('dfs').innerHTML=Object.entries(DIFF).map(([k,d])=>`<label class="df"><input type="radio" name="df" value="${k}"${k==='N'?' checked':''}>${d.n}</label>`).join('');

/* ===== Flujo ===== */
function common(){
 hist=[];log=[];sel=null;lm=[];over=false;pend=null;flip=false;busy=0;T0=Date.now();tfin=0;
 ox=oy=orr=0;os=bs=1;fy=0;jx=jy=0;chimLook=-1;chimFx=null;$('ai').hidden=true;$('bwrap').classList.remove('tns');$('bwrap').style.setProperty('--tn',0);cam.s=1;cam.x=cam.y=0;camA();
 $('menu').hidden=true;$('game').hidden=false;
 bossEl.hidden=!BM;bossEl.innerHTML=BM?bossMarkup(S.boss.type):'';bossEl.dataset.type=BM?S.boss.type:'';
 bossEl.style.opacity='';bossEl.dataset.dsp=0;$('bwrap').classList.remove('dsp');
 $('hp').hidden=!BM;$('dm').hidden=!BM;$('wp').hidden=!BM;$('ab').hidden=!BM;$('fl').hidden=BM;$('aul').hidden=BM;$('ov').innerHTML='';
 if(BM){bx=S.boss.c;by=S.boss.r}
 const entering=BM&&S.boss.type==='chimera';
 if(entering)bossEl.style.opacity=0;
 render();
 if(entering)chimEnter()}
function start(o){BM=false;S=init(o);common()}
function startBoss(k,type){BM=true;S=binit(k,type);mark(S);common()}
const pick=id=>{for(const x of['pS','pB'])$(x).hidden=x!==id;$('mS').classList.toggle('on',id==='pS');$('mB').classList.toggle('on',id==='pB')};
$('mN').onclick=()=>start({w:{},b:{}});
$('mS').onclick=()=>pick('pS');$('mB').onclick=()=>pick('pB');
$('go').onclick=()=>{const o={w:{},b:{}};for(const c of'wb')for(const x of OPT)o[c][x[0]]=$(c+x[0]).checked;start(o)};
$('gb').onclick=()=>startBoss(document.querySelector('input[name=df]:checked').value,document.querySelector('input[name=bt]:checked').value);
$('nw').onclick=()=>{$('game').hidden=true;$('menu').hidden=false;busy=0};
$('fl').onclick=()=>{flip=!flip;render()};
$('au').onchange=()=>{if($('au').checked)flip=S.turn==='b';render()};
$('ab').onclick=e=>{const b=e.target.closest('button');if(b)abuse(b.dataset.a)};
$('wp').onclick=e=>{const b=e.target.closest('button');if(b)wuse(b.dataset.w)};
$('dm').onclick=()=>doubleMove();
onresize=()=>{if(S&&!$('game').hidden&&!busy)render()};
setInterval(()=>{if(T0)$('tm').textContent='⏱ '+fmt((tfin||Date.now())-T0)},500);

function tap(i){
 if(over||pend||busy)return;
 const p=S.b[i];
 if(BM&&S.boss.ab){abTap(i);return}
 if(BM&&sel!=null&&isX(i)&&S.boss.arm==='ar'&&aligned(sel)){play({from:sel,to:i,shot:1});return}
 if(sel!=null){const m=moves.filter(m=>m.from===sel&&m.to===i);
  if(m.length){const atk=BM&&S.b[m[0].to]&&S.b[m[0].to].t==='X';if(m[0].pr&&!atk){pend=m[0];showPromo()}else play(m[0]);return}}
 sel=(p&&p.c===S.turn&&p.t!=='S'&&p.t!=='X')?i:null;render()}
function showPromo(){const c=S.turn;$('pro').hidden=false;
 $('pro').firstChild.innerHTML=['Q','R','B','N'].map(t=>`<button data-t="${t}"><span class="pc ${c}">${GL[t]}</span></button>`).join('');
 $('pro').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('pro').hidden=true;const m=pend;pend=null;play(m,b.dataset.t)})}
async function play(m,pr){
 if(BM)return bossPlay(m,pr);
 const p=S.b[m.from],n=apply(S,m,pr);
 log.push({c:S.turn,t:p.t,from:m.from,to:m.to,cap:n.cap?n.cap.t:null,pr:m.pr?(pr||'Q'):null,cs:m.castle,ev:n.ev,sc:n.sc||[]});
 hist.push(S);S=n;sel=null;lm=[m.from,m.to];
 if($('au').checked)flip=S.turn==='b';
 busy=1;render();if(!$('au').checked)await slide(m.from,m.to);busy=0}

function render(){
 let end=null,chk=false,k=-1;const e=S.turn==='w'?'b':'w',B=S.boss;
 sz=$('bwrap').clientWidth/8;
 if(BM){moves=S.bres?[]:bmoves();end=S.bres||null}
 else{moves=legal(S);k=kingAt(S,S.turn);chk=k>=0&&attacked(S,k,e);
  if(S.win)end=`🐌 ¡El caracol ${S.win==='w'?'blanco':'negro'} llega al rey! Jaque mate · ganan ${S.win==='w'?'blancas':'negras'}`;
  else if(!moves.length)end=chk?`Jaque mate · ganan ${e==='w'?'blancas':'negras'}`:'Tablas por ahogado'}
 over=!!end;if(over&&!tfin)tfin=Date.now();
 $('turn').className=S.turn;
 $('turn').textContent=end?'Fin de la partida':BM?(B.dm?`Doble movimiento ${B.done?2:1}/2`:'Tu turno'):`Turno: ${S.turn==='w'?'Blancas':'Negras'}${chk?' · ¡Jaque!':''}`;
 if(BM){
  $('info').textContent=`${BNAME[B.type||'king']} ${DIFF[B.k].n} · Fase ${B.ph} · ronda ${B.n+1}`+(B.tg.length?' · las miras rojas se activan tras tu jugada':'')+(B.cz.length?' · ⚠ maldición':'')+(B.sm.length?' · ⚠ invocación':'')+(B.guard?' · 🛡 jefe protegido (daño ÷2)':'')+(B.solo?' · 👑 Rey solo: el jefe lo caza':'')+(B.arm?` · Arma: ${B.arm==='sw'?'Espada':'Arco'}`:'')+(B.shield?' · 🛡 activo':'')+(B.ab==='pr'?' · Toca la pieza a proteger':B.ab==='st'?(B.sp==null?' · Toca la pieza a mover':' · Toca una casilla vecina vacía'):'');
  $('hpf').style.width=B.hp/B.max*100+'%';$('hpt').textContent=`${B.type==='chimera'?'🐉 Quimera':'👹 Jefe'} ${B.hp} / ${B.max} HP`;
  bx=B.c;by=B.r;bossEl.style.width=bossEl.style.height=sz*3+'px';pb();
  bossEl.classList.toggle('hit',sel!=null&&(moves.some(m=>m.from===sel&&S.b[m.to]&&S.b[m.to].t==='X')||(B.arm==='ar'&&aligned(sel))));
  $('dm').disabled=busy||over||B.cd>0||!!B.dm;$('dm').textContent=B.dm?'⚡ Activo':B.cd>0?`⚡ Doble mov. (${B.cd})`:'⚡ Doble movimiento';
  $('wp').innerHTML=WP.map(([w,l])=>`<button class="${B.arm===w?'':'g'}" data-w="${w}"${busy||over||B.wc[w]>0?' disabled':''}>${l}${B.wc[w]>0?` (${B.wc[w]})`:''}</button>`).join('');
  bossEl.dataset.ph=B.ph;$('hp').dataset.ph=B.ph;$('ab').innerHTML=AB.map(([a,l])=>`<button class="${B.ab===a?'':'g'}" data-a="${a}"${busy||over||B.ac[a]>0?' disabled':''}>${l}${B.ac[a]>0?` (${B.ac[a]})`:''}</button>`).join('')}
 else $('info').innerHTML=S.b.filter(p=>p&&p.t==='S').map(p=>`🐌 Caracol ${p.c==='w'?'blanco':'negro'}: ${p.n===1?'¡avanza tras su próxima jugada!':p.n+' jugadas para avanzar'}`).join('<br>');
 let h='';
 for(let rr=0;rr<8;rr++)for(let ff=0;ff<8;ff++){
  const i=flip?(7-rr)*8+(7-ff):rr*8+ff,p=S.b[i],mv=!(BM&&B.ab)&&sel!=null&&moves.find(m=>m.from===sel&&m.to===i);
  let cls='sq '+(((i>>3)+(i&7))%2?'dk':'lt');
  if(lm.includes(i))cls+=' lm';if(i===sel)cls+=' sel';
  if((chk&&i===k&&!S.win)||(S.win&&p&&p.t==='K'&&p.c!==S.win))cls+=' chk';
  if(mv)cls+=mv.cap?' cp':' mv';
  if(BM&&B.tg.includes(i))cls+=B.tk==='push'||B.tk==='gust'?' tp':' tg';
  if(BM){if(B.cz.includes(i))cls+=' tc';if(B.sm.includes(i))cls+=' ts';if(B.cur[i]>0)cls+=' cu';if(p&&p.g)cls+=' gd';if(p&&p.c==='w'&&B.tg.includes(i))cls+=' hz';if(p&&p.corrupt)cls+=' cx';if(B.ab==='st'&&B.sp!=null&&!p&&Math.max(Math.abs((i>>3)-(B.sp>>3)),Math.abs((i&7)-(B.sp&7)))===1&&!cu(S,i))cls+=' mv'}
  let c='';
  if(p&&p.t!=='X')c=`<span${'SCDZ'.includes(p.t)?'>'+pcSVG(p.t,p.c,p.n):` class="pc ${p.c}${p.corrupt?' cr':''}">${GL[p.t]}`}</span>`;
  if(ff===0)c+=`<em class="co rk">${flip?rr+1:8-rr}</em>`;
  if(rr===7)c+=`<em class="co fl">${'abcdefgh'[flip?7-ff:ff]}</em>`;
  h+=`<div class="${cls}" data-i="${i}">${c}</div>`}
 $('board').innerHTML=h;
 $('board').querySelectorAll('.sq').forEach(d=>d.onclick=()=>tap(+d.dataset.i));
 $('logb').innerHTML=log.map((x,i)=>x.t==='X'?`<div><span class="chip b"></span>👹 ${x.ev.join(' · ')}</div>`:`<div><span class="chip ${x.c}"></span>${BM?'':Math.floor(i/2)+1+'. '}${NAME[x.t]} ${sqn(x.from)}→${sqn(x.to)}${x.cap?' ✕ '+NAME[x.cap]:''}${x.cs?' (enroque)':''}${x.pr?' ='+NAME[x.pr]:''}${x.ev.length?' · '+x.ev.join(', '):''}</div>`).join('');
 if(end)showEnd(end);else $('end').hidden=true}
function showEnd(end){
 const st={w:{m:0,cap:[],act:{}},b:{m:0,cap:[],act:{}}};
 log.forEach(x=>{const a=st[x.c];a.m++;a.act[x.t]=(a.act[x.t]||0)+1;if(x.cap)a.cap.push(x.cap);x.sc.forEach(q=>a.cap.push(q.t))});
 const g=t=>t==='S'||t==='C'||t==='D'||t==='Z'?'':GL[t];
 const row=c=>`<tr><td>${c==='w'?'Blancas':'Negras'}</td><td>${st[c].m}</td><td>${st[c].cap.map(t=>g(t)||NAME[t]+' ').join('')||'—'}</td><td>${Object.entries(st[c].act).filter(([t])=>t!=='X').map(([t,n])=>NAME[t]+' '+n).join(', ')}</td></tr>`;
 $('end').hidden=false;
 $('end').innerHTML=`<b>${end}</b><p class="m">⏱ Duración: ${fmt(tfin-T0)}</p><table><tr><th></th><th>Jugadas</th><th>Capturas</th><th>Actividad</th></tr>${row('w')}${BM?'':row('b')}</table><p class="m" id="ana">${BM?`<b>Resumen del combate</b><br>Daño al jefe: ${S.boss.dealt} / ${S.boss.max} · Rondas: ${S.boss.n} · ${BNAME[S.boss.type||'king']} ${DIFF[S.boss.k].n}`:'Analizando la partida…'}</p>`;
 if(BM)return;
 const L=log.length;setTimeout(()=>{if(over&&log.length===L)analyze()},60)}
function analyze(){
 const out=[];
 try{hist.forEach((s,i)=>{const x=log[i],L=legal(s);if(L.length<2)return;
  let best=-1e9,bm=null,pv=null;
  for(const m of L){const played=m.from===x.from&&m.to===x.to,v=ev1(s,m,x.c,m.pr?(played?x.pr:'Q'):undefined);
   if(v>best){best=v;bm=m}if(played)pv=v}
  if(pv!==null&&best-pv>=1)out.push({i,loss:best-pv,bm,s})});
 out.sort((a,b)=>b.loss-a.loss);
 const top=out.slice(0,5),cnt=c=>out.filter(o=>log[o.i].c===c).length;
 $('ana').innerHTML=`<b>Análisis</b> (material, centro, desarrollo, seguridad del rey, peligro del caracol y movilidad de dragón/camello/cebra)<br>Imprecisiones o errores: Blancas ${cnt('w')} · Negras ${cnt('b')}`+(top.length?'<br>Puntos clave:<br>'+top.map(o=>{const x=log[o.i];return `• Jugada ${Math.floor(o.i/2)+1} (${x.c==='w'?'blancas':'negras'}): ${NAME[x.t]} ${sqn(x.from)}→${sqn(x.to)} ${o.loss>=4?'fue un error grave':o.loss>=2?'fue un error':'fue imprecisa'} (≈ −${o.loss.toFixed(1)}). Mejor: ${NAME[o.s.b[o.bm.from].t]} ${sqn(o.bm.from)}→${sqn(o.bm.to)}`}).join('<br>'):'<br>No se detectan errores claros.')}
 catch(err){$('ana').textContent='No se pudo completar el análisis, pero la partida y las estadísticas siguen disponibles.'}}

/* ===== Arranque: envolturas Boss 2.0, animaciones 3D y bucles continuos ===== */
installBoss2();
install3D();
startBreath();
startChimLoop();
