/* Script runner, dialogue, cutscenes, case board, friend files screen. */
/* ---------- runner ---------- */
let stack=[],typing=null,waitTap=null;
function run(ops){stack.push({ops,i:0});next()}
function next(){while(stack.length){const f=stack[stack.length-1];if(f.i>=f.ops.length){stack.pop();continue}if(stack.length===1&&f.ops===SC()&&inGame)checkpoint(f.i);const op=f.ops[f.i++];if(exec(op,f)==='wait')return}}
function clearBox(){if(typeof stage!=='undefined'&&stage.style.height)stage.style.height='';if(typeof flap==='function')flap(false);stopTyping();waitTap=null;box.innerHTML='';spotsEl.innerHTML=''}
function tap(fn){waitTap=fn}
function onTap(e){if(e.target.closest('button'))return;if(typing){typing.finish();return}if(waitTap){const f=waitTap;waitTap=null;f()}}
box.addEventListener('click',onTap);stage.addEventListener('click',onTap);cut.addEventListener('click',onTap);
document.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.target.closest('button')){e.preventDefault();onTap(e)}});
function stopTyping(){if(typing){clearTimeout(typing.t);typing=null}}
function typeInto(el,text,done){stopTyping();let i=0;const n=text.length;const me={t:0,finish(){clearTimeout(me.t);el.textContent=text;if(typing===me)typing=null;done&&done()}};typing=me;
  const step=()=>{if(typing!==me)return;i=Math.min(n,i+TXTSTEP[OPT.text]);el.textContent=text.slice(0,i);if(i%6===0)sfx.blip();if(i>=n){typing=null;done&&done()}else me.t=setTimeout(step,16)};step()}
function fitLine(d,text){const tx=d.querySelector('.txt');if(!tx)return;stage.style.height='';tx.textContent=text;const need=box.scrollHeight+12,have=box.clientHeight;if(need>have)stage.style.height=Math.max(170,stage.clientHeight-(need-have))+'px';tx.textContent=''}
function showLine(kind,who,text){clearBox();const d=document.createElement('div');d.className='line '+kind;
  if(kind==='say'){d.innerHTML=`<div class="por">${porT(who)}</div><div class="who">${NAMES[who]}</div><p class="txt"></p>`}else d.innerHTML='<p class="txt"></p>';
  box.appendChild(d);fitLine(d,text);typeInto(d.querySelector('.txt'),text,()=>{const m=document.createElement('i');m.className='more';d.appendChild(m);tap(next)});if(kind==='say')flap(true,who,Math.min(7000,Math.max(900,text.length*62)))}
function toast(kind,text){const t=document.createElement('div');t.className='toast '+kind;t.textContent=text;sw.appendChild(t);setTimeout(()=>t.remove(),2700)}
function fxEl(cls,html,ms){const e=document.createElement('div');e.className=cls;e.innerHTML=html;sw.appendChild(e);setTimeout(()=>e.remove(),ms);return e}
function addClue(c){if(!S.clues.includes(c)){S.clues.push(c);sfx.thunk();sfx.clue();fxEl('csplash',`<small>CLUE ADDED</small><b>${c}</b>`,2300)}}
function addBond(w){const before=linesOf(w);S.bonds[w]=(S.bonds[w]||0)+1;sfx.bond();const after=linesOf(w);
  if(after>before){const txt=(FILES[w]||[])[after-1];setTimeout(()=>{sfx.slam();fxEl('cardfx file',`<div class="k">FILE UPDATED</div><div class="n"><span>${NAMES[w]}, line ${after}</span></div>${txt?`<div class="ln">${txt}</div>`:''}`,3900)},350);firstTip('tipFile')}else toast('bond','BOND: '+NAMES[w]+' +1')}
/* the first time a file line or a stamp appears, a short how-to follows it */
const TIPS={tipFile:['FRIEND FILES',"You just uncovered a new line in a friend's file. Spending time with someone builds your bond, and stronger bonds uncover more lines. Tap FRIENDS at the top of the screen to read every file you've opened."],tipStamp:['LIBRARY CARDS',"You just earned a stamp. Choices that use a skill stamp its library card, and every five stamps raises that skill a level. Higher levels open choices you couldn't pick before. Tap ITEMS, then OPEN THE HANDBOOK, and turn to CARDS to see them."]};
function firstTip(k){if(S.flags[k])return;S.flags[k]=true;stack.push({ops:[{t:'howto',title:TIPS[k][0],x:TIPS[k][1]}],i:0})}
function opts(list,hint){clearBox();if(hint){const h=document.createElement('p');h.className='hint';h.textContent=hint;box.appendChild(h)}const w=document.createElement('div');w.className='opts';box.appendChild(w);const t0=Date.now();for(const o of list){const b=document.createElement('button');b.className='opt'+(o.cls?' '+o.cls:'');b.textContent=o.label;b.onclick=()=>{if(Date.now()-t0<350)return;sfx.pick();o.fn()};w.appendChild(b)}w.querySelector('button')?.focus({preventScroll:true})}

let curCard=null;function showCard(cls,html){curCard=fxEl(cls,html,600000)}
function dropCard(){if(!curCard)return;const c=curCard;curCard=null;c.classList.add('gone');setTimeout(()=>c.remove(),260)}
function exec(op,frame){
  dropCard();
  if(op.t!=='s'&&panelEl.querySelector('.cutin.auto'))panelEl.innerHTML='';
  switch(op.t){
   case'n':{S.seenN=S.seenN||[];if(!S.seenN.length){S.seenN.push('tamsin');panelEl.innerHTML=`<div class="cutin left auto" data-w="tamsin">${porT('tamsin')}</div>`;sfx.slam();showCard('ncard',NAMES.tamsin+`<small>${TAG.tamsin}</small>`)}
    showLine('nar',null,op.x);return'wait'}
   case's':{S.seenN=S.seenN||[];const ac0=panelEl.querySelector('.cutin.auto');if(ac0&&ac0.dataset.w!==op.w)panelEl.innerHTML='';
    if(op.w!=='tamsin'&&!S.seenN.includes(op.w)){S.seenN.push(op.w);if(!panelEl.querySelector('.cutin')){panelEl.innerHTML=`<div class="cutin ${sideOf(op.w)} auto" data-w="${op.w}">${porT(op.w)}</div>`;sfx.slam()}
     const cs=panelEl.querySelector('.cutin');showCard('ncard'+(cs&&cs.classList.contains('right')?' r':''),(CARDN[op.w]||NAMES[op.w])+(TAG[op.w]?`<small>${TAG[op.w]}</small>`:''))}
    showLine('say',op.w,op.x);return'wait'}
   case'c':showLine('cap',null,op.x);return'wait';
   case'bg':panelEl.innerHTML='';drawBg(op.id);susUpdate();return;
   case'cal':{const c=$('#cal');if(c.textContent!==op.x){c.textContent=op.x;c.classList.remove('flip');void c.offsetWidth;c.classList.add('flip')}return}
   case'clue':addClue(op.x);return;
   case'bond':addBond(op.w);return;
   case'stamp':if(op.k){addStamp(op.k);return}return cutStamp();
   case'cutin2':{panelEl.innerHTML=`<div class="cutin left">${porT(op.l)}</div><div class="cutin right">${porT(op.r)}</div>`;sfx.slam();return}
   case'howto':{clearBox();const d=document.createElement('div');d.className='line howto';d.innerHTML=`<b>${op.title}</b><p class="txt">${op.x}</p>`;box.appendChild(d);setTimeout(()=>{const m=document.createElement('i');m.className='more';d.appendChild(m);tap(next)},400);return'wait'}
   case'set':S.flags[op.k]=op.v===undefined?true:op.v;drawBg();susUpdate();return;
   case'do':op.fn();return;
   case'if':if(op.c())stack.push({ops:op.ops,i:0});else if(op.el)stack.push({ops:op.el,i:0});return;
   case'say2':{clearBox();const d=document.createElement('div');d.className='line say two';d.innerHTML=[op.a,op.b].map(([w,x])=>`<div class="row"><div class="por">${porT(w)}</div><div class="who">${NAMES[w]}</div><p class="txt">${x}</p></div>`).join('');box.appendChild(d);sfx.slam();flap(true,[op.a[0],op.b[0]],1400);setTimeout(()=>{const m=document.createElement('i');m.className='more';d.appendChild(m);tap(next)},350);return'wait'}
   case'clearp':panelEl.innerHTML='';return;
   case'cutin':{panelEl.innerHTML=`<div class="cutin ${sideOf(op.w)}">${porT(op.w==='sloane'?'sloanec':op.w)}</div>`;sfx.slam();setTimeout(next,500);return'wait'}
   case'lazy':stack.push({ops:op.f(),i:0});return;
   case'aha':sfx.slam();return showCut(`<div class="slash" style="top:38%"></div><div class="aha">AHA!</div>`,{tapAfter:900});
   case'choice':opts(op.o.map(o=>({label:o.l,fn:()=>run(o.ops)})),op.hint);return'wait';
   case'ask':{op.asked=op.asked||new Set();const left=op.o.filter(o=>!op.asked.has(o.l));if(!left.length){op.asked=null;return}
     const list=op.o.map(o=>({label:o.l,cls:op.asked.has(o.l)?'done':'',fn:()=>{op.asked.add(o.l);frame.i--;run(o.ops)}}));
     if(op.doneLabel)list.push({label:op.doneLabel,cls:'go',fn:()=>{op.asked=null;next()}});
     opts(list,op.hint);return'wait'}
   case'explore':{clearBox();op.seen=op.seen||new Set();if(op.auto&&!op.spots.some(sp=>!sp.c||sp.c())){op.seen=null;return}
     for(const sp of op.spots){if(sp.c&&!sp.c())continue;const b=document.createElement('button');b.className='spot'+(op.seen.has(sp.id)?' seen':'')+(((sp.p?sp.p[0]:sp.x/4))<17?' sl':((sp.p?sp.p[0]:sp.x/4))>83?' sr':'');const px=sp.p?sp.p[0]:sp.x/4,py=sp.p?sp.p[1]:(sp.y-37.5)/2.25;b.style.left=px+'%';b.style.top=py+'%';b.innerHTML=`<i></i><b>${sp.l}</b>`;b.setAttribute('aria-label',sp.l);
       b.onclick=e=>{e.stopPropagation();sfx.pick();op.seen.add(sp.id);spotsEl.innerHTML='';frame.i--;run(sp.ops)};spotsEl.appendChild(b)}
     requestAnimationFrame(edgeLabels);
     const ex=op.exit&&(!op.exit.c||op.exit.c());
     const h=document.createElement('p');h.className='hint';h.textContent=op.hint||'Tap a sparkle to look closer.';box.appendChild(h);if(world.scrollWidth>stage.clientWidth+20){const pn=$('#pan');pn.hidden=false;clearTimeout(pn.t);pn.t=setTimeout(()=>pn.hidden=true,2600)}
     if(ex){const w=document.createElement('div');w.className='opts';const b=document.createElement('button');b.className='opt go';b.textContent=op.exit.l;b.onclick=()=>{sfx.pick();spotsEl.innerHTML='';op.seen=null;next()};w.appendChild(b);box.appendChild(w)}
     return'wait'}
   case'title':return cutTitle();
   case'calflip':return cutCal(op);
   case'book':return cutBook(op);
   case'inset':return showCut(`<div class="inset"><img src="art/bg_case.webp" alt="" style="display:block;width:100%"></div>`,{tapAfter:500});
   case'polaroid':return cutPolaroid(op.img);
   case'pic':return cutPic(op.img,capOf(frame));
   case'chtitle':return cutChTitle(op);
   case'sus':addSus(op.n||1);if(S.sus>=SUS_MAX)return caught();return;
   case'meter':S.flags.susOn=true;susUpdate();return;
   case'daystart':store.set('sg_save_day',{v:1,ch:CUR,i:frame.i,S:JSON.parse(JSON.stringify(S)),seen:{},bg:curBg,cal:$('#cal').textContent,t:Date.now()});return;
   case'monster':S.flags.monster=op.on!==false;panelEl.innerHTML='';return;
   case'got':S.flags[op.k]=true;toast('bond','GOT: '+op.x.toUpperCase());sfx.pick();return;
   case'lose':{const lost=op.items.filter(it=>S.flags[it.k]);lost.forEach((it,i)=>{delete S.flags[it.k];setTimeout(()=>{sfx.thunk();fxEl('cardfx lost',`<div class="k">LOST</div><div class="n"><span>${it.x}</span></div>`,2600)},i*700)});return}
   case'bell':sfx.slam();tone(98,2.4,'sine',.18);tone(196,1.8,'sine',.06,.05);return;
   case'qcross':return quickCross();
   case'itemflash':{const e=fxEl('itemfx',ICON(op.id),1600);sfx.pick();return}
   case'thunk':sw.classList.remove('shake');void sw.offsetWidth;sw.classList.add('shake');sfx.thunk();
     panelEl.innerHTML=`<div style="position:absolute;inset:auto 0 0 0;display:flex;justify-content:center;gap:2%">${['sloane','beck','rafe','tamsin'].map((w,i)=>`<div style="width:22%;background:#e0182d;clip-path:polygon(12% 0,100% 0,88% 100%,0 100%);animation:slideL .25s ${i*.06}s both">${por(w)}</div>`).join('')}</div>`;setTimeout(next,1300);return'wait';
   case'slot':return pickSlot(op);
   case'cross':return cutCross();
   case'refl':return cutRefl(capOf(frame));
   case'end':return cutEnd();
   case'amb':if(op.x==='stop')ambStop();else ambStart(op.x);return;
   case'ink':S.flags.ink=true;return;
  }
}
const N=x=>({t:'n',x}),Sy=(w,x)=>({t:'s',w,x}),C=x=>({t:'c',x}),CL=x=>({t:'clue',x}),BD=w=>({t:'bond',w}),IF=(c,ops,el)=>({t:'if',c,ops,el});

/* ---------- cutscenes ---------- */
function showCut(html,{tapAfter=0,onDone}={}){cut.hidden=false;cut.innerHTML=html;const fin=()=>{cut.hidden=true;cut.innerHTML='';onDone?onDone():next()};if(tapAfter>=0)setTimeout(()=>{const t=document.createElement('div');t.className='tapc';t.textContent='TAP TO CONTINUE';cut.appendChild(t);tap(fin)},tapAfter);return'wait'}
function slamText(t){let i=0;return t.split(' ').map(w=>`<span class="wd">${[...w].map(c=>`<span style="animation-delay:${(i++)*.04}s">${c}</span>`).join('')}</span>`).join(' ')}
function cutTitle(){cut.hidden=false;cut.innerHTML=`<div class="cutbg" style="background-image:url(art/bg_agency.webp)"></div><div class="slash" style="top:36%"></div><div class="slam" style="text-shadow:5px 5px 0 #000">${slamText('THE AFTER HOURS AGENCY')}</div>`;sfx.slam();
  setTimeout(()=>{sfx.slam();cut.innerHTML=`<div class="cutbg" style="background-image:url(art/bg_shop.webp)"></div><div class="folder"><div class="pol"><div style="background-image:url(art/bg_shop.webp)"></div></div><div class="ftitle">Long<br>Overdue</div><div class="fsub">LONG OVERDUE BOOKS<br>WESTHAVEN MALL, LOWER LEVEL</div><div class="aha">AHA!</div></div>`;
    setTimeout(()=>{const t=document.createElement('div');t.className='tapc';t.textContent='TAP TO CONTINUE';cut.appendChild(t);tap(()=>{cut.hidden=true;next()})},1300)},2200);return'wait'}
function cutCal(op){sfx.slam();return showCut(`${op.bg?`<div class="cutbg" style="background-image:url(art/bg_${op.bg}.webp)"></div>`:''}<div class="slash" style="top:20%;opacity:.85"></div><div class="calbig"><div class="d">${op.d}</div>${op.b?`<div class="b">${op.b}</div>`:''}${op.s?`<div class="s">${op.s}</div>`:''}${op.cards?`<div class="cards">${op.cards.map(w=>`<div class="card"><div class="p">${por(w)}</div>${NAMES[w]}</div>`).join('')}</div>`:''}</div>`,{tapAfter:1100})}
function caseSvg(){const st=[[30,1],[75,1],[120,0],[30,1],[75,1],[120,2],[30,1],[75,1],[120,1]];let g=`<svg viewBox="0 0 150 150"><rect width="150" height="150" fill="#4a2c18"/><rect x="10" y="8" width="130" height="12" fill="#24150b"/><text x="75" y="17.5" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="8" fill="#e6c477" text-anchor="middle" textLength="100" lengthAdjust="spacingAndGlyphs">RARE &amp; COLLECTIBLE</text><rect x="10" y="24" width="130" height="118" fill="#e9dcc0"/>`;
  st.forEach(([x,k],i)=>{const r=Math.floor(i/3),yb=58+r*38;g+=`<rect x="10" y="${yb}" width="130" height="3" fill="#cfe4ea"/><path d="M${x-10} ${yb} L${x-4} ${yb-24} M${x+10} ${yb} L${x+4} ${yb-24} M${x-7} ${yb-8} H${x+7}" stroke="#8a5a32" stroke-width="2.2"/>`;
   if(k===0)g+=`<rect x="${x-12}" y="${yb-30}" width="24" height="28" fill="#2f4d7a" stroke="#1a2a44"/><rect x="${x-9}" y="${yb-25}" width="18" height="3" fill="#d9b54a"/>`;
   if(k===2)g+=`<rect x="${x-12}" y="${yb-30}" width="24" height="28" fill="#7a2230" stroke="#3a0f16"/><circle cx="${x}" cy="${yb-16}" r="5" fill="none" stroke="#d9b54a" stroke-width="1.2"/>`;
   g+=`<rect x="${x-9}" y="${yb-5}" width="18" height="5" fill="#fff" stroke="#999" stroke-width=".5"/><text x="${x}" y="${yb-1.3}" font-family="Barlow,Arial,sans-serif" font-size="3.6" fill="#333" text-anchor="middle">$${[300,450,600,380,520,0,900,1200,0][i]||''}</text>`});
  return g+`<rect x="10" y="24" width="130" height="118" fill="url(#gGlassI)"/><defs><linearGradient id="gGlassI" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".4" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient></defs><path d="M75 24 V142" stroke="#4a2c18" stroke-width="3"/><rect x="70" y="128" width="10" height="12" rx="1" fill="#d9b54a"/></svg>`}
function cutBook(op){return showCut(`<div class="book"><h4>${op.title}</h4><div class="by">${op.by}</div>${op.x}</div>`,{tapAfter:600})}
function cutStamp(){sfx.thunk();return showCut(`<div class="stampv">S.G. LIBRARY<br>DUE BACK<br>3 NOV 2126</div>`,{tapAfter:700})}
/* a full-screen picture for a choice's payoff; skipped quietly if the art isn't uploaded yet */
function capOf(f){const c=[];while(f.ops[f.i]&&f.ops[f.i].t==='n')c.push(f.ops[f.i++].x);return c.length?c:null}
/* a full-screen picture with the narration typed over it in a caption box */
function capCut(html,cap,delay){if(!cap)return showCut(html,{tapAfter:delay});cut.hidden=false;cut.innerHTML=html+'<div class="line nar piccap"><p class="txt"></p></div>';const d=cut.querySelector('.piccap'),fin=()=>{cut.hidden=true;cut.innerHTML='';next()};
  const show=k=>{d.querySelector('.more')?.remove();typeInto(d.querySelector('.txt'),cap[k],()=>{const m=document.createElement('i');m.className='more';d.appendChild(m);tap(k+1<cap.length?()=>show(k+1):fin)})};
  setTimeout(()=>{if(cut.hidden)return;d.classList.add('in');show(0)},delay);return'wait'}
function cutPic(img,cap){const i=new Image();i.onload=()=>{sfx.pick();capCut(`<div class="cutbg" style="background-image:url(art/${img}.webp);filter:none;inset:0"></div>`,cap,cap?500:900)};i.onerror=()=>{if(cap)stack[stack.length-1].i-=cap.length;next()};i.src=`art/${img}.webp`;return'wait'}
function cutPolaroid(img){sfx.pick();return showCut(`<div class="polar2"><img src="art/${img||'polaroid'}.webp" alt=""></div>`,{tapAfter:2600})}
function cutChTitle(op){cut.hidden=false;cut.innerHTML=`<div class="cutbg" style="background-image:url(art/${op.bg||'bg_hall'}.webp)"></div><div class="slash" style="top:36%"></div><div style="position:relative;z-index:2"><div class="slam" style="text-shadow:5px 5px 0 #000">${slamText(op.n)}</div><div class="slam" style="color:#000;font-size:clamp(26px,calc(var(--vw,1vw)*8),48px)">${slamText(op.title)}</div></div>`;sfx.slam();
  setTimeout(()=>{const t=document.createElement('div');t.className='tapc';t.textContent='TAP TO CONTINUE';cut.appendChild(t);tap(()=>{cut.hidden=true;cut.innerHTML='';next()})},1600);return'wait'}
function quickCross(){musicStop();clearBox();panelEl.innerHTML='';cut.hidden=false;sfx.thunk();hum(true);
  cut.innerHTML=`<div class="cutbg" style="background-image:url(art/x_dooro.webp);animation:qcz 1.5s ease-in both"></div><div class="xw2 go" style="position:absolute;inset:0;animation-delay:1.1s"></div>`;
  setTimeout(()=>{hum(false);S.flags.monster=true;cut.hidden=true;cut.innerHTML='';next()},1800);return'wait'}
/* suspicion meter: a bar on the stage, shown only at Saint Gruesome's once it has been introduced */
const susEl=document.createElement('div');susEl.id='sus';susEl.hidden=true;sw.appendChild(susEl);
function susUpdate(){const on=!!(S.flags&&S.flags.susOn)&&SGBG.has(curBg);susEl.hidden=!on;if(!on)return;const n=Math.min(SUS_MAX,S.sus||0);susEl.innerHTML=`<b>SUSPICION</b><span>${Array.from({length:SUS_MAX},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`}
function addSus(n){S.sus=Math.min(SUS_MAX,(S.sus||0)+n);sw.classList.remove('shake');void sw.offsetWidth;sw.classList.add('shake');sfx.thunk();toast('sus','SUSPICION +'+n);susUpdate();susEl.classList.remove('hit');void susEl.offsetWidth;susEl.classList.add('hit')}
function caught(){ambStop();musicStop();sfx.slam();clearBox();cut.hidden=false;
  cut.innerHTML=`<div class="cutbg" style="background-image:url(art/bg_hall.webp)"></div><div class="slash" style="top:30%"></div><div style="position:relative;z-index:2;text-align:center;width:100%;padding:0 18px"><div class="slam" style="text-shadow:5px 5px 0 #000">${slamText('CAUGHT')}</div><div style="height:22px"></div><div class="opts" style="max-width:320px;margin:0 auto"><button class="opt go" id="cgD">RESTART THE DAY</button><button class="opt" id="cgL">LOAD GAME</button><button class="opt" id="cgM">MAIN MENU</button><button class="opt" id="cgQ">QUIT</button></div></div>`;
  const day=store.get('sg_save_day',null);const go=f=>()=>{sfx.pick();cut.hidden=true;cut.innerHTML='';f()};
  $('#cgD').onclick=go(()=>{if(day)startGame(day);else location.reload()});$('#cgL').onclick=()=>{sfx.pick();loadMenu(caught)};$('#cgM').onclick=go(()=>{mainMenu()});$('#cgQ').onclick=()=>{location.reload()};return'wait'}
function pickSlot(op){spotsEl.innerHTML='';clearBox();$('#cal').textContent=op.cal;const left=['dunmore','wren','abernathy'].filter(w=>!S.met.includes(w));
  const el=document.createElement('div');el.className='pick';el.innerHTML=`<h2>${op.cal}</h2><p class="hint" style="margin:0">Who do you talk to?</p><div class="cards">${left.map(w=>`<div class="card"><button data-w="${w}" aria-label="${NAMES[w]}"><div class="p">${por(w)}</div>${NAMES[w]}</button></div>`).join('')}</div>`;
  $('#app').appendChild(el);
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{sfx.pick();const sus=b.dataset.w;el.innerHTML=`<h2>Who comes along?</h2><div class="cards">${['sloane','beck','rafe'].map(w=>`<div class="card"><button data-w="${w}"><div class="p">${por(w)}</div>${NAMES[w]}</button></div>`).join('')}</div>`;
    el.querySelectorAll('button').forEach(p=>p.onclick=()=>{sfx.pick();el.remove();S.met.push(sus);S.partner=p.dataset.w;run([BD(p.dataset.w),...INTERVIEW[sus](),{t:'lazy',f:()=>RANKBEAT(p.dataset.w)}])})});
  return'wait'}
['ov_atlas','ov_phones','ch1_card','ch2_card','menu_bg','hb_cover','paper_top','paper_tile','x_s1','x_s2','x_s4','x_b4','x_r4','x_t5','x_b1','x_b2','x_r1','x_r2','x_hand','x_needle','x_doorc','x_dooro','x_t1','x_t2','x_t3','x_t4','x_shoes'].forEach(n=>{const i=new Image();i.src='art/'+n+'.webp'});
let HUM=null;function hum(m){const a=ac();if(!a||!soundOn)return;if(m===true){const g=a.createGain();g.gain.setValueAtTime(.0001,a.currentTime);g.gain.linearRampToValueAtTime(.03,a.currentTime+1);g.connect(a.destination);const os=[60,120,180].map((f,k)=>{const o=a.createOscillator();o.frequency.value=f;const og=a.createGain();og.gain.value=[1,.35,.12][k];o.connect(og).connect(g);o.start();return o});HUM={g,os};return}
  if(!HUM)return;if(m==='swell'){HUM.g.gain.linearRampToValueAtTime(.07,a.currentTime+2.2);return}const h=HUM;HUM=null;h.g.gain.cancelScheduledValues(a.currentTime);h.g.gain.setValueAtTime(h.g.gain.value,a.currentTime);h.g.gain.linearRampToValueAtTime(.0001,a.currentTime+.08);setTimeout(()=>h.os.forEach(o=>{try{o.stop()}catch(e){}}),200)}
function cutCross(){musicStop();clearBox();spotsEl.innerHTML='';panelEl.innerHTML='';cut.hidden=false;
  cut.innerHTML=`<div class="xs"><div class="xm" id="xm"></div>
<div class="xl" id="xdc" style="background-image:url(art/x_doorc.webp)"></div>
<svg class="xtr" id="xtr" viewBox="0 0 941 1672" preserveAspectRatio="xMidYMid slice"><rect x="96" y="44" width="750" height="1584" stroke="#2f8fff" stroke-width="22" style="filter:blur(8px)"/><rect x="96" y="44" width="750" height="1584" stroke="#bfefff" stroke-width="5"/></svg>
<div class="xl" id="xdo" style="background-image:url(art/x_dooro.webp);transform-origin:70% 50%;transition:opacity .25s,transform 1.4s cubic-bezier(.5,0,.75,0)"></div>
<div class="xh" id="xh"><img src="art/x_hand.webp" alt=""><i class="nd"></i></div>
${[['s',30,19,33,0],['b',73,27,29,.25],['r',28,80,30,.45]].map(([k,x,y,h,d])=>`<div class="xo" style="left:${x}%;top:${y}%;--h:calc(var(--vh,1vh)*${h});--dl:${d}s"><img class="f1" src="art/x_${k}1.webp" alt=""><img class="f2" src="art/x_${k}2.webp" alt=""></div>`).join('')}
<img class="xc" id="xt1" src="art/x_t1.webp" alt=""><img class="xc" id="xt2" src="art/x_t2.webp" alt=""><img class="xc" id="xt4" src="art/x_t4.webp" alt="">
<div class="xw2" id="xw2"></div><div class="xsh" id="xsh"></div><div class="xfin" id="xfin"></div><div class="xland" id="xland"><img class="xg" src="art/x_s4.webp" alt="" style="left:27%;bottom:calc(var(--vh,1vh)*33.5);height:calc(var(--vh,1vh)*25);--dl:0.35s;z-index:1"><img class="xg" src="art/x_r4.webp" alt="" style="left:73%;bottom:calc(var(--vh,1vh)*33.5);height:calc(var(--vh,1vh)*25);--dl:0.5s;z-index:1"><img class="xg" src="art/x_t5.webp" alt="" style="left:29%;bottom:calc(var(--vh,1vh)*3);height:calc(var(--vh,1vh)*29);--dl:0s;z-index:2"><img class="xg" src="art/x_b4.webp" alt="" style="left:72%;bottom:calc(var(--vh,1vh)*3);height:calc(var(--vh,1vh)*29);--dl:0.2s;z-index:2"></div>
<img class="xc" id="xt3c" src="art/x_t5.webp" alt="" style="height:70%">
<div class="xf" id="xf"></div><div class="xskip">TAP TO SKIP</div></div>`;
  const timers=[];let done=false;const $x=id=>cut.querySelector('#'+id),T=(ms,f)=>timers.push(setTimeout(()=>{if(!done)f()},ms)),add=(id,...c)=>{const e=$x(id);if(e)e.classList.add(...c)},rm=(id,...c)=>{const e=$x(id);if(e)e.classList.remove(...c)};
  const tick=n=>{for(let i=0;i<n;i++)tone(2400,.02,'square',.02,i*.09+Math.random()*.03)};
  /* the Finder */
  T(80,()=>{add('xh','on');add('xm','on');sfx.slam()});
  T(500,()=>tick(14));
  T(2500,()=>add('xh','off'));
  /* the door and the blue line */
  T(2700,()=>add('xdc','on'));
  T(3200,()=>{add('xtr','on');tone(880,1.2,'sine',.03);tone(1320,1.2,'sine',.015,.2)});
  T(4600,()=>{add('xdo','on');hum(true)});
  T(5200,()=>{rm('xdc','on');$x('xtr').style.opacity=0});
  /* stepping through */
  T(5500,()=>{$x('xdo').style.transform='scale(3.2)';hum('swell');rm('xm','on');add('xm','fast');add('xt1','t1in');cut.querySelectorAll('.xo').forEach(e=>e.classList.add('go'))});
  T(6800,()=>{rm('xdo','on');add('xt1','out')});
  T(6900,()=>{add('xt2','t2spin');cut.querySelectorAll('.xo').forEach(e=>e.classList.add('spin'))});
  /* the door swings shut */
  T(8300,()=>{hum(false);sfx.thunk();rm('xm','fast');add('xt2','dim');cut.querySelectorAll('.xo').forEach(e=>e.classList.add('dim'))});
  T(9700,()=>{add('xm','far')});
  T(10300,()=>{rm('xt2','dim','t2spin');add('xt2','t2fin');cut.querySelectorAll('.xo').forEach(e=>e.classList.remove('dim'));cut.querySelectorAll('.xo').forEach(e=>e.classList.add('fin'))});
  /* the crossing changes her clothes */
  T(11300,()=>{add('xw2','go');sfx.slam();cut.querySelectorAll('.xo').forEach(e=>e.classList.add('gone'))});
  T(11530,()=>{const e=$x('xt2');if(e)e.style.transition='opacity .1s';add('xt2','out');add('xt3c','pose')});
  T(12450,()=>{add('xt3c','out')});
  /* stone under her shoes */
  T(12600,()=>{add('xsh','on')});
  T(12950,()=>{sfx.thunk();add('xsh','shake')});
  T(14000,()=>{add('xfin','on');organ()});
  T(14600,()=>add('xland','on'));
  T(17200,()=>add('xf','on'));
  const end=()=>{if(done)return;done=true;timers.forEach(clearTimeout);cut.hidden=true;cut.innerHTML='';next()};
  T(18100,end);
  const skip=()=>{if(done)return;hum(false);end()};
  setTimeout(()=>{const x=cut.querySelector('.xs');if(x&&!done)x.addEventListener('click',skip)},700);
  return'wait'}
function cutRefl(cap){sfx.slam();return capCut(`<div class="refl">${por('gorgon')}<div class="rain"></div></div>`,cap,cap?1400:2200)}
function report(){const b=S.bonds.sloane+S.bonds.beck+S.bonds.rafe+(S.bonds.pip||0),c=S.clues.length,sc=c+b,g=sc>=15?'S':sc>=12?'A':sc>=9?'B':'C';
  const head=`<h3>CASE REPORT</h3><div class="rgrade"><i>${g}</i><span>RANK<br>${({S:'SHARP AS A TACK',A:'TOP AGENT',B:'SOLID WORK',C:'STILL A ROOKIE'})[g]}</span></div>`;
  if(CUR===2)return head+`<div class="rrow"><span>Clues found</span><b>${c}</b></div><div class="rrow"><span>Bonds earned</span><b>${b}</b></div><div class="rrow"><span>Suspicion</span><b>${S.sus||0} of ${SUS_MAX}</b></div><div class="rrow"><span>Packed</span><b>${S.item||'Nothing'}</b></div>`;
  const choice=S.clues.some(x=>/^Photo of a stamp/.test(x))?'Took the Polaroid':S.flags.ink?'Touched the ink':'Watched';
  return head+`<div class="rrow"><span>Clues found</span><b>${c}</b></div><div class="rrow"><span>Bonds earned</span><b>${b}</b></div><div class="rrow"><span>Packed</span><b>${S.item||'Nothing'}</b></div><div class="rrow"><span>The wet stamp</span><b>${choice}</b></div><div class="rrow"><span>Interviewed</span><b>${S.met.map(w=>NAMES[w]).join(', ')||'Nobody'}</b></div>`}
const CHEND={1:{done:'CHAPTER ONE',next:"SAINT GRUESOME'S ACADEMY",hero:'p_gorgon',bg:'bg_hall'},2:{done:'CHAPTER TWO',next:'CHAPTER THREE',hero:'p_gorgon',bg:'bg_piproom'}};
function cutEnd(){ambStop();sfx.slam();const E=CHEND[CUR]||CHEND[1];
  if(CUR===1)store.set('sg_ch1_end',{S:JSON.parse(JSON.stringify(S)),t:Date.now()});
  if(CUR===2)store.set('sg_ch2_end',{S:JSON.parse(JSON.stringify(S)),t:Date.now()});
  const nextIn=!!CHAPTERS[CUR+1],nextReady=nextIn&&(CUR+1!==2||ch2Open());
  cut.hidden=false;cut.innerHTML=`<div class="cutbg" style="background-image:url(art/${E.bg}.webp)"></div><div class="slash" style="top:34%"></div><div style="position:relative;z-index:2"><div class="slam" style="text-shadow:5px 5px 0 #000">${slamText(E.done)}</div><div class="slam" style="color:#000">${slamText('COMPLETE')}</div></div>`;
  setTimeout(()=>{cut.innerHTML=`<div class="cutbg" style="background-image:url(art/${E.bg}.webp)"></div><img class="endhero" src="art/${E.hero}.webp" alt=""><div style="position:relative;z-index:2;text-align:left;padding:20px 18px;align-self:flex-start;width:100%"><div class="kick">NEXT</div><div class="slam" style="text-align:left;padding:0;margin-top:8px;text-shadow:5px 5px 0 var(--red),9px 9px 0 #000">${slamText(E.next)}</div>
    <div class="board" style="position:static;background:rgba(10,9,14,.82);max-width:300px;margin:18px 0 0;text-align:left;padding:12px 14px;box-shadow:6px 6px 0 var(--red)">
    ${report()}<h3>STAMPS EARNED</h3>${stampsHtml()}<h3>LINES UNCOVERED</h3>${meters()}
    ${nextReady?'<button class="opt go" id="nextch" style="margin-top:14px;width:100%">CONTINUE</button>':`<div class="nextch" style="margin-top:14px"${nextIn?'':' aria-disabled="true"'}><button class="opt" id="nextch"${nextIn?'':' disabled'}>CONTINUE</button><span class="soon">${nextIn?'LOCKED':'COMING SOON'}</span></div>`}
    <button class="opt" id="replay" style="margin-top:10px;width:100%">REPLAY CHAPTER</button><button class="opt" id="esave" style="margin-top:10px;width:100%">SAVE GAME</button><button class="opt" id="eload" style="margin-top:10px;width:100%">LOAD GAME</button><button class="opt" id="emenu" style="margin-top:10px;width:100%">MAIN MENU</button></div></div>`;cut.style.overflowY='auto';
    const snap=JSON.parse(JSON.stringify(S)),goNext=()=>beginChapter(CUR+1,snap);
    if(nextReady)$('#nextch').onclick=()=>{sfx.pick();goNext()};else if(nextIn)$('#nextch').onclick=()=>{sfx.pick();pwMenu(()=>{closeMenu();goNext()},closeMenu)};
    $('#replay').onclick=()=>{sfx.pick();beginChapter(CUR,CUR===1?FRESH():ch2Snap())};
    $('#esave').onclick=()=>{sfx.pick();saveMenu(closeMenu)};$('#eload').onclick=()=>{sfx.pick();loadMenu(closeMenu)};$('#emenu').onclick=()=>{sfx.pick();mainMenu()}},2600);return'wait'}
function beginChapter(n,snap){stopTyping();clearBox();dropCard();stack=[];cut.hidden=true;cut.innerHTML='';cut.style.overflowY='';board.hidden=true;panelEl.innerHTML='';spotsEl.innerHTML='';
  Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,snap);S.bonds=S.bonds||{};S.flags=S.flags||{};if(S.sus==null)S.sus=0;
  CUR=n;SC().forEach(o=>{if(o.t==='explore')o.seen=null});inGame=true;curBg='';drawBg('black');run(SC())}

/* ---------- case board ---------- */
function meters(){return fileFriends().map(w=>{const n=linesOf(w);return`<div class="lines"><span>${NAMES[w]}</span>${Array.from({length:FILE_LEN},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`}).join('')}
function stampsHtml(){const got=SKILLS.filter(x=>(S.skills||{})[x[0]]);return got.length?`<div class="stamps">${got.map(x=>`<div><span>${x[1]}</span><b>+${S.skills[x[0]]}</b></div>`).join('')}</div>`:'<p class="empty">None yet.</p>'}
let ffSel='sloane';
function openFriends(w){if(w)ffSel=w;const fr=fileFriends();if(!fr.includes(ffSel))ffSel=fr[0];board.hidden=false;const n=linesOf(ffSel),L=FILES[ffSel]||[];
  board.innerHTML=`<h2>Friend files</h2><div class="ftabs">${fr.map(x=>`<button class="${x===ffSel?'on':''}" data-w="${x}">${NAMES[x]}</button>`).join('')}<button disabled>? ? ?</button></div>
  <div class="ffile"><div class="tab">FILE: ${NAMES[ffSel]}</div><div class="body"><div style="display:flex;gap:14px;align-items:flex-start"><div class="pol"><img class="pi" src="art/d_${ffSel}.webp" alt=""></div><div style="font:13px 'Courier Prime',monospace;padding-top:4px"><div><b>NAME:</b> ${NAMES[ffSel].charAt(0)+NAMES[ffSel].slice(1).toLowerCase()}</div><div style="margin-top:8px;font:800 15px 'Barlow Condensed',sans-serif;letter-spacing:.1em;color:#b0263a">${n} OF ${FILE_LEN} LINES UNCOVERED</div></div></div>
  <div style="border-top:2px solid #b0263a;margin:12px 0 2px"></div>${Array.from({length:FILE_LEN},(_,i)=>`<div class="row">${i<n&&L[i]?`<span>${L[i]}</span>`:`<i style="width:${[88,72,94,64,81,76,90,68][i]}%"></i>`}</div>`).join('')}</div></div>
  <button class="opt go" id="cl" style="margin-top:18px;width:100%">CLOSE</button>`;
  board.querySelectorAll('.ftabs button[data-w]').forEach(b=>b.onclick=()=>{sfx.pick();openFriends(b.dataset.w)});board.querySelector('#cl').onclick=()=>{sfx.pick();board.hidden=true}}
$('#fb').onclick=()=>{sfx.pick();openFriends()};
$('#bb').onclick=()=>{board.hidden=false;board.innerHTML=`<h2>Case board</h2><h3>CLUES</h3>${S.clues.length?S.clues.map(c=>`<div class="clue">${c}</div>`).join(''):'<p class="empty">Nothing yet.</p>'}<h3>LINES UNCOVERED</h3>${meters()}<button class="opt go" id="cl" style="margin-top:18px;width:100%">CLOSE</button>`;
  board.querySelectorAll('.clue').forEach((el,i)=>{if(i<S.clues.length)el.textContent=S.clues[i]});$('#cl').onclick=()=>{board.hidden=true};$('#cl').focus()};

