/* Handbook, inventory, options, saves, splash, and main menu. */
window.__dbg={run:o=>run(o),DEDUCE:()=>DEDUCE,st(){return[curBg,S.item,JSON.stringify(S.bonds),document.getElementById("cal").textContent,document.querySelectorAll(".spot").length,OPT.text]},audio(){return{file:!!Mus.src,state:AC&&AC.state,music:Mus.name,t:AC&&AC.currentTime}},BG,por,S,drawBg,async renderTrack(name,secs){const real=AC;const off=new OfflineAudioContext(1,44100*secs,44100);AC=off;NB=null;const tr=TRACKS[name];const bus=off.createGain();bus.gain.value=.55;bus.connect(off.destination);const pump=off.createGain();pump.connect(bus);PUMP=pump;const sd=60/tr.bpm/(tr.div||4);let st=0;for(let t=0.05;t<secs-0.5;t+=sd,st++){const s=st%tr.spb,bar=Math.floor(st/tr.spb)%tr.bars,loop=Math.floor(st/(tr.spb*tr.bars));tr.fn(bus,t,s,bar,loop,sd,pump)}const buf=await off.startRendering();AC=real;NB=null;const d=buf.getChannelData(0);let pk=0,ss=0;for(const x of d){pk=Math.max(pk,Math.abs(x));ss+=x*x}const o={peak:pk,rms:Math.sqrt(ss/d.length)};if(window.__wav){const n=d.length,ab=new ArrayBuffer(44+n*2),v=new DataView(ab);const w=(o2,str)=>[...str].forEach((c,i)=>v.setUint8(o2+i,c.charCodeAt(0)));w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,44100,true);v.setUint32(28,88200,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]*1.4))*32767,true);let bin='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=32768)bin+=String.fromCharCode.apply(null,u.subarray(i,i+32768));o.wav=btoa(bin)}return o}};
function unlockAudio(){const a=ac();if(!a)return;if(a.state!=='running'){try{a.resume()}catch(e){}}if(!unlockAudio.done){try{const b=a.createBuffer(1,1,22050),src=a.createBufferSource();src.buffer=b;src.connect(a.destination);src.start(0);unlockAudio.done=true}catch(e){}}}
['click','touchend','keydown'].forEach(ev=>document.addEventListener(ev,unlockAudio,true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC&&AC.state!=='running')try{AC.resume()}catch(e){}});
const startTitle=()=>{unlockAudio();if(!Mus.name&&soundMode===2)musicPlay('title');const mh=$('#mh');if(mh)mh.hidden=true};
['click','touchend'].forEach(ev=>$('#start').addEventListener(ev,startTitle));
(function(){const sp=$('#splash');if(!sp)return;document.body.classList.add('splashing');let done=false;
  const go=e=>{if(done)return;done=true;if(e)e.stopPropagation();startTitle();sp.classList.add('out');document.body.classList.remove('splashing');setTimeout(()=>sp.remove(),500)};
  sp.addEventListener('click',go);sp.addEventListener('touchend',e=>{e.preventDefault();go(e)})})();
(function flick(){const st=$('#start'),m=$('#mir');if(!m)return;m.classList.add('b');let sg=false;
  const swap=()=>{if(!document.body.contains(m))return;m.classList.add('gl');st.classList.add('swg');
    setTimeout(()=>{sg=!sg;m.classList.toggle('b',!sg);st.classList.toggle('sg',sg)},150);
    setTimeout(()=>{m.classList.remove('gl');st.classList.remove('swg')},330);
    setTimeout(swap,sg?8500:3600)};
  setTimeout(swap,6000)})();
/* ---------- inventory & handbook ---------- */
const ICON=id=>`<img src="art/i_${id.replace(/ /g,'_')}.webp" alt="">`;
function invItems(){const it=[
  {id:'book',n:'The Handbook',d:'The agency handbook. The green cover is cracked, and Sloane drew a line through TRAINEE EDITION after she signed my oath.',open:true},
  {id:'pen',n:'Agency Pen',d:"A plain black pen with a strip of masking tape on the side. It says APPROVED AGENCY PEN in Sloane's handwriting."}];
  const PK={Flashlight:'It fits in the side pocket of my backpack.','Granola bars':'A whole box. Beck keeps looking at it.','Masking tape':'For marking evidence. Rafe liked the idea.'};
  if(S.item)it.push({id:S.item,n:S.item,d:PK[S.item],tag:'PACKED'});
  it.push(S.flags.phones?{id:'phone',n:'My Phone',d:"On Mr. Pryce's counter, next to the road atlas.",gone:true}:{id:'phone',n:'My Phone',d:"Rule six says it doesn't go through a floatation portal."});
  if(S.clues.some(c=>/^Photo of a stamp/.test(c)))it.push({id:'polaroid',n:'Polaroid',d:'The purple stamp on the road atlas, still shining wet when I took it.',tag:'EVIDENCE'});
  if(S.flags.gotCam||S.item)it.push({id:'Polaroid Camera',n:'Polaroid Camera',d:'In my backpack. Rule five says evidence gets a photo.'});
  if(S.flags.gotLens||S.item)it.push({id:'Magnifying Glass',n:'Magnifying Glass',d:'Older than all of us put together. The handle is taped where it cracked.'});
  if(S.flags.gotSpider||S.item)it.push({id:'spider',n:'Rubber Spider',d:"Purple and squishy, with one eye bigger than the other. Rafe says it's a tradition now."});
  if(S.flags.schedule)it.push({id:'Schedule',n:'Schedule',d:'Monster Manners, History of Haunting, Defense Against Humans, and LUNCH, underlined twice.'});
  if(S.clues.some(c=>/^Long Overdue price sticker/.test(c)))it.push({id:'polaroid_sticker',n:'Polaroid',d:'The torn price sticker from under Pip\'s bed.',tag:'EVIDENCE'});
  if(S.flags.ink)it.push({id:'ink',n:'Ink Stain',d:'My fingertip is still faintly purple.'});
  return it}
let invSel='book';
function showInv(){const it=invItems();if(!it.find(i=>i.id===invSel))invSel='book';const cur=it.find(i=>i.id===invSel);
  board.hidden=false;board.innerHTML=`<h2>Inventory</h2><div class="invgrid">${it.map(i=>`<button class="iv${i.id===invSel?' sel':''}${i.gone?' gone':''}" data-id="${i.id}">${i.tag?`<span class="tag">${i.tag}</span>`:''}<span class="ic">${ICON(i.id)}</span><b>${i.n}</b></button>`).join('')}</div>
  <div class="ivd"><h4>${cur.n}</h4><p>${cur.d}</p>${cur.open?'<button class="opt go" id="hbo" style="margin-top:10px">OPEN THE HANDBOOK</button>':''}</div><button class="opt go" id="cl" style="margin-top:16px;width:100%">CLOSE</button>`;
  board.querySelectorAll('.iv').forEach(b=>b.onclick=()=>{sfx.pick();invSel=b.dataset.id;showInv()});
  const o=$('#hbo');if(o)o.onclick=()=>{sfx.pick();openHandbook()};$('#cl').onclick=()=>{sfx.pick();board.hidden=true}}
const CROSS_SVG=`<svg viewBox="0 30 320 270" font-family="'Patrick Hand','Comic Relief',cursive" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round">
<path d="M160 14V286" stroke-width="1.5"/>
<path d="M34 196V64h74v132"/><path d="M212 196V64h74v132"/>
<g stroke="#e0a400"><path d="M52 100l-10-8M71 86V74M90 100l10-8M50 128H38M92 128h12M54 154l-10 8M88 154l10 8"/></g>
<g transform="rotate(38 71 130)"><circle cx="71" cy="104" r="7"/><path d="M71 111v24M71 118l-10 7M71 118l10 7M71 135l-8 13M71 135l8 13"/></g>
<path d="M90 176 Q120 286 160 282 Q200 286 230 176" stroke-dasharray="5 6"/>
<g stroke-width="1.6"><g transform="translate(112 244) rotate(60) scale(.55)"><circle cx="0" cy="-20" r="7"/><path d="M0-13v22M0-6l-9 6M0-6l9 6M0 9l-7 12M0 9l7 12"/></g>
<g transform="translate(160 262) rotate(180) scale(.55)"><circle cx="0" cy="-20" r="7"/><path d="M0-13v22M0-6l-9 6M0-6l9 6M0 9l-7 12M0 9l7 12"/></g>
<g transform="translate(208 244) rotate(300) scale(.55)"><circle cx="0" cy="-20" r="7"/><path d="M0-13v22M0-6l-9 6M0-6l9 6M0 9l-7 12M0 9l7 12"/></g></g>
<path d="M206 196h86" stroke-width="3"/><circle cx="249" cy="148" r="7"/><path d="M249 155v22M249 162l-10 8M249 162l10 8M249 177l-7 17M249 177l7 17"/>
<path d="M238 130l-4-8M249 128v-9M260 130l4-8"/>
<text x="160" y="232" text-anchor="middle" font-size="24" fill="#222" stroke="#f4efe1" stroke-width="7" style="paint-order:stroke">FLOATATION PORTAL</text></svg>`;
const FINDER_SVG=`<svg viewBox="0 0 320 300" font-family="'Patrick Hand','Comic Relief',cursive" stroke-linecap="round">
<rect x="150" y="34" width="22" height="40" rx="4" fill="none" stroke="#222" stroke-width="2"/>
<circle cx="160" cy="160" r="86" fill="none" stroke="#222" stroke-width="2.4"/><circle cx="160" cy="160" r="70" fill="#e9e6df" stroke="#222" stroke-width="1.6"/>
<g stroke="#bbb" stroke-width="1.4" fill="none"><path d="M110 130q20-14 36-6M180 196q22 2 32-14M120 186q10 10 22 8"/></g>
<path d="M160 160L196 112" stroke="#111" stroke-width="4"/><circle cx="160" cy="160" r="5" fill="#111"/>
<g fill="none" stroke="#222" stroke-width="1.8"><path d="M244 92Q226 100 200 114"/><path d="M196 114l10-2M196 114l2-9"/>
<path d="M60 58Q110 50 148 52"/><path d="M148 52l-9-4M148 52l-8 5"/>
<path d="M58 252Q92 240 116 214"/><path d="M116 214l-9 2M116 214l-1 9"/></g>
<g fill="#222" font-size="22"><text x="236" y="84">NEEDLE</text><text x="14" y="62">CLIP</text><text x="16" y="270">GLASS</text></g></svg>`;
const HB=[
 {tab:'RULES',pages:[
  `<h3>RULES</h3><p>1. Don't accept a case where there isn't a floatation portal.</p><p>2. Don't tell anyone about floatation portals. Adults won't believe you, and kids might try to find them without us.</p><p>3. Never reveal the culprit to the town at night.</p><p>4. Over there, nobody goes anywhere alone.</p><p>5. Take Polaroid photos of evidence.</p><p>6. No phones in floatation portals.</p><p class="pen">Nobody knows why. It's only ever been phones. Hopefully.</p><p>7. If you bring back something from a floatation portal, tell the agency immediately.</p>`,
  `<p>8. Trainees buy the snacks.</p><p>9. Nobody gets left on the other side unless everybody votes yes. EVERYONE votes.</p><p>10. The fourth chair stays where it is. So does his sweater.</p><p>11. Hotdogs are banned!</p><p>12. We meet Fridays for pizza. Team building. It's required.</p><p>13. No eating before using a floatation portal if you get motion sick.</p><p class="tmn">14. The new person gets a spider. It's a tradition.</p>`]},
 {tab:'HOW TO CROSS',pages:[`<h3>HOW TO CROSS A FLOATATION PORTAL</h3><div class="dg cr" style="margin-top:9cqw"><img src="art/hb_cross.webp" alt=""><b>FLOATATION<br>PORTAL</b></div>`]},
 {tab:'THE FINDER',pages:[`<h3>THE FLOAT FINDER</h3><div class="dg"><img src="art/hb_finder.webp" alt=""><b style="left:85%;top:9.6%">CLIP</b><b style="left:83%;top:50.5%">NEEDLE</b><b style="left:83%;top:79.5%">GLASS</b></div>`]},
 {tab:'CARDS',pages:[()=>`<h3>MY LIBRARY CARDS</h3>${SKILLS.map(([k,name,desc])=>{const st=skillOf(k);return`<div class="lcard"><div class="lh"><b>${name}</b><span>LEVEL ${st.lvl}</span></div><div class="ls">${[0,1,2,3,4].map(i=>`<i>${i<st.inLvl?'<b>AHA!</b>':''}</i>`).join('')}</div><div class="ld">${desc}</div></div>`}).join('')}`]},
 {tab:'OATH',pages:[()=>`<div class="oath"><h3>TRAINEE OATH</h3><p>I promise to keep everything in this handbook a secret, to follow every rule even when I don't understand it, and to come back through the door with everyone I went through it with.</p><div class="sigs"><div class="sig"><span class="s-t"><i>Tamsin</i></span><em>TRAINEE</em></div><div class="sig"><span class="s-b">Beck</span><em>WITNESS</em></div><div class="sig"><span class="s-s">Sloane</span><em>WITNESS</em></div></div></div>`]},
 {tab:'CASE NOTES',pages:[()=>`<h3>CASE NOTES</h3>${S.clues.length?S.clues.map(c=>`<p class="tmn">${c}</p>`).join(''):''}`]}];
const hbk=document.createElement('div');hbk.className='hbk';hbk.hidden=true;
let hbT=0,hbP=0;
function openHandbook(){hbk.hidden=false;hbk.innerHTML=`<div class="top"><span class="mk" style="display:inline-block;background:#000;color:#fff;font:800 13px/1 'Barlow Condensed',sans-serif;letter-spacing:.16em;padding:6px 10px;transform:rotate(-3deg);box-shadow:4px 4px 0 var(--red)">INVENTORY</span><button class="x">CLOSE</button></div>
  <div class="hcov"><div class="t">THE AFTER<br>HOURS<br>AGENCY<br>HANDBOOK</div><div class="te"><span>TRAINEE EDITION</span></div></div><button class="hopen">OPEN</button>`;
  hbk.querySelector('.x').onclick=()=>{sfx.pick();hbk.hidden=true};hbk.querySelector('.hopen').onclick=()=>{sfx.thunk();hbT=0;hbP=0;hbPage()}}
function hbPage(){const T=HB[hbT],pg=T.pages[hbP];const html=typeof pg==='function'?pg():pg;
  const flat=[];HB.forEach((t,ti)=>t.pages.forEach((_,pi)=>flat.push([ti,pi])));const k=flat.findIndex(([a,b])=>a===hbT&&b===hbP);
  hbk.innerHTML=`<div class="top"><span style="display:inline-block;background:#000;color:#fff;font:800 13px/1 'Barlow Condensed',sans-serif;letter-spacing:.16em;padding:6px 10px;transform:rotate(-3deg);box-shadow:4px 4px 0 var(--red)">THE HANDBOOK</span><button class="x">CLOSE</button></div>
  <div class="htabs">${HB.map((t,i)=>`<button class="${i===hbT?'on':''}" data-t="${i}">${t.tab}</button>`).join('')}</div>
  <div class="hpw"><div class="hpg">${html}</div></div>
  <div class="hnav"><button id="hpv" ${k<=0?'disabled':''}>‹ PREV</button><span>${k+1} / ${flat.length}</span><button id="hnx" ${k>=flat.length-1?'disabled':''}>NEXT ›</button></div>`;
  hbk.querySelector('.x').onclick=()=>{sfx.pick();hbk.hidden=true};
  hbk.querySelectorAll('.htabs button').forEach(b=>b.onclick=()=>{sfx.pick();hbT=+b.dataset.t;hbP=0;hbPage()});
  const go=d=>{const n=flat[k+d];if(!n)return;sfx.pick();[hbT,hbP]=n;hbPage()};$('#hpv').onclick=()=>go(-1);$('#hnx').onclick=()=>go(1);
  const on=hbk.querySelector('.htabs .on');on&&on.scrollIntoView({inline:'nearest',block:'nearest'})}

/* ---------- options, saves, menus ---------- */
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const OPT=Object.assign({sound:2,music:2,text:1,size:1},store.get('sg_opts',{}));
const TSIZE=[.88,1,1.18];function applyTextSize(){document.documentElement.style.setProperty('--ts',TSIZE[OPT.size]||1)}applyTextSize();
const MUSVOLS=[.35,.65,1],TXTSTEP=[1,2,4,999];
function applySound(){soundMode=OPT.sound;soundOn=soundMode>0;if(!soundOn)ambStop();if(soundMode<2){const w=Mus.want;musicStop();Mus.want=w}else if(Mus.want)musicPlay(Mus.want)}
function applyMusicVol(){const v=MUSVOLS[OPT.music];try{if(Mus.bus&&AC)Mus.bus.gain.setTargetAtTime((Mus.src?.8:.55)*v,AC.currentTime,.1);if(Mus.audio)Mus.audio.volume=.6*v}catch(e){}}
soundMode=OPT.sound;soundOn=soundMode>0;
const LOCS={agency:'The Agency',shop:'Long Overdue Books',shopnight:'Long Overdue Books, after closing',food:'Westhaven Mall',corner:'Westhaven Mall',fountain:'Westhaven Mall',door:'The other side',hall:"Saint Gruesome's Academy",dorm:"Saint Gruesome's, east dorm",dorm_dawn:"Saint Gruesome's, east dorm",classroom:"Saint Gruesome's Academy",piproom:"Saint Gruesome's, north tower",comics:'Second Printing Comics',black:'Westhaven Mall'};
let CP=null,inGame=false;
function checkpoint(i){if(i===0)return;const seen={};SC().forEach((o,k)=>{if(o.seen&&o.seen.size)seen[k]=[...o.seen]});
  CP={v:1,ch:CUR,i,S:JSON.parse(JSON.stringify(S)),seen,bg:curBg,cal:$('#cal').textContent,t:Date.now()};store.set('sg_save_auto',CP)}
function loadCP(cp){Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,JSON.parse(JSON.stringify(cp.S)));if(S.sus==null)S.sus=0;CUR=cp.ch||1;
  SC().forEach((o,k)=>{if(o.t==='explore')o.seen=cp.seen&&cp.seen[k]?new Set(cp.seen[k]):null});
  stopTyping();clearBox();dropCard();spotsEl.innerHTML='';panelEl.innerHTML='';cut.hidden=true;cut.innerHTML='';cut.style.overflowY='';board.hidden=true;document.querySelectorAll('.pick').forEach(e=>e.remove());
  stack=[];curBg='';drawBg(cp.bg||'black');susUpdate();$('#cal').textContent=cp.cal||'';inGame=true;CP=cp;stack.push({ops:SC(),i:cp.i});next()}
function slotInfo(cp){if(!cp)return'Empty';const d=new Date(cp.t);return `${cp.cal} · ${LOCS[cp.bg]||''}<br>${d.toLocaleDateString(undefined,{month:'short',day:'numeric'})} ${d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}`}
function flash(t){const f=document.createElement('div');f.className='msaved';f.textContent=t;$('#app').appendChild(f);sfx.thunk();setTimeout(()=>f.remove(),1100)}
const menuEl=document.createElement('div');menuEl.className='menu';menuEl.hidden=true;
function showMenu(kick,title,items,back){menuEl.hidden=false;menuEl.innerHTML=`<div class="mk">${kick}</div><h2>${title}</h2><div class="mlist"></div>${back?'<button class="mback">BACK</button>':''}`;
  const L=menuEl.querySelector('.mlist');items.forEach(it=>{if(it.note){const p=document.createElement('p');p.className='mnote';p.innerHTML=it.note;L.appendChild(p);return}
    const b=document.createElement('button');b.className='mb'+(it.cls?' '+it.cls:'');b.innerHTML=`<span>${it.l}</span>${it.val!=null?`<span class="val">${it.val}</span>`:it.s?`<small>${it.s}</small>`:''}`;
    if(!it.off)b.onclick=()=>{sfx.pick();it.fn()};else b.setAttribute('aria-disabled','true');L.appendChild(b)});
  if(back)menuEl.querySelector('.mback').onclick=()=>{sfx.pick();back()};const f=menuEl.querySelector('.mb:not(.off)');f&&f.focus({preventScroll:true})}
function closeMenu(){menuEl.hidden=true;menuEl.innerHTML=''}
function mainMenu(){const auto=store.get('sg_save_auto',null);
  showMenu('THE AFTER HOURS AGENCY','Main Menu',[
    auto?{l:'Continue',s:auto.cal,cls:'red',fn:()=>{closeMenu();startGame(auto)}}:null,
    {l:'New Game',cls:auto?'':'red',fn:newGameMenu},
    {l:'Chapter Select',fn:chapterMenu},
    {l:'Load Game',fn:()=>loadMenu(mainMenu)},
    {l:'Options',fn:()=>optionsMenu(mainMenu)}].filter(Boolean),closeMenu)}
function newGameMenu(){const auto=store.get('sg_save_auto',null);if(!auto){closeMenu();startGame(null);return}
  showMenu('CASE FILES','New Game',[{note:'Start the case over from the beginning? Your save slots are kept, but the autosave will be replaced once you play.'},
    {l:'Start New Game',cls:'red',fn:()=>{closeMenu();startGame(null)}}],mainMenu)}
/* Chapter One counts as finished if it was recorded, or if any save sits at its end screen (saves from before chapter tracking) */
function ch1Done(){const e=store.get('sg_ch1_end',null);if(e)return e;const endI=SCRIPT.findIndex(o=>o.t==='end');for(const k of ['auto',...SLOTS]){const cp=store.get('sg_save_'+k,null);if(cp&&(cp.ch||1)===1&&endI>=0&&cp.i>=endI){const r={S:cp.S,t:cp.t};store.set('sg_ch1_end',r);return r}}return null}
/* Chapter Two stays locked until someone enters the secret password */
const CH2_PASS='gruesome';const ch2Open=()=>!!store.get('sg_ch2_open',null);
const FRESH=()=>({bonds:{sloane:0,beck:0,rafe:0},clues:[],item:null,flags:{},met:[],partner:null,skills:{book:0,read:0,sneak:0,nerve:0,manners:0}});
/* Chapter Two starts from the end of Chapter One, or from a plain start if this browser never finished it */
function ch2Snap(){const e=ch1Done();if(e)return e.S;const s=FRESH();Object.assign(s.flags,{gotLens:true,gotCam:true,gotSpider:true,metDax:true});s.item='Flashlight';return s}
function pwMenu(onOk,back){menuEl.hidden=false;menuEl.innerHTML=`<div class="mk">CHAPTER 02</div><h2>Locked</h2><div class="mlist"><p class="mnote">Enter the secret password to unlock Chapter Two.</p><input class="pwin" id="pwin" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Password" aria-label="Password"><p class="mnote pwbad" id="pwbad" hidden>That's not the password.</p><button class="mb red" id="pwgo"><span>Unlock</span></button></div><button class="mback">BACK</button>`;
  const inp=$('#pwin'),bad=$('#pwbad'),go=()=>{if(inp.value.trim().toLowerCase()===CH2_PASS){store.set('sg_ch2_open',1);flash('UNLOCKED');onOk()}else{sfx.thunk();bad.hidden=false;inp.classList.remove('shk');void inp.offsetWidth;inp.classList.add('shk');inp.select()}};
  $('#pwgo').onclick=()=>{sfx.pick();go()};inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')go()});menuEl.querySelector('.mback').onclick=()=>{sfx.pick();back()};inp.focus()}
function chapterMenu(){const open=ch2Open();menuEl.hidden=false;menuEl.innerHTML=`<div class="mk">CASE FILES</div><h2>Chapter Select</h2><div class="chs"><button class="chc" id="ch1" style="background-image:url(art/ch1_card.webp)"><span class="chsh"></span><span class="num">01</span><span class="play">PLAY</span><span class="tt"><b>Long Overdue</b><span>WESTHAVEN MALL · LOWER LEVEL</span></span></button>${open?`<button class="chc" id="ch2" style="background-image:url(art/ch2_card.webp)"><span class="chsh"></span><span class="num">02</span><span class="play">PLAY</span><span class="tt"><b>Transfer Students</b><span>SAINT GRUESOME'S ACADEMY</span></span></button>`:`<div style="position:relative"><button class="chc lock" id="ch2" style="background-image:url(art/ch2_card.webp);cursor:pointer" aria-label="Chapter Two, locked"><span class="chsh"></span><span class="num">02</span><span class="tt"><b>???</b><span>LOCATION UNKNOWN</span></span></button><span class="soon">LOCKED</span></div>`}<div class="chrow"><b>03</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>04</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>05</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>06</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>07</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>08</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>09</b><span>???</span><em>COMING SOON</em></div><div class="chrow"><b>10</b><span>???</span><em>COMING SOON</em></div></div><button class="mback">BACK</button>`;
  menuEl.querySelector('#ch1').onclick=()=>{sfx.pick();closeMenu();startGame(null)};menuEl.querySelector('#ch2').onclick=()=>{sfx.pick();if(open){closeMenu();startChapter(2,ch2Snap())}else pwMenu(chapterMenu,chapterMenu)};menuEl.querySelector('.mback').onclick=()=>{sfx.pick();mainMenu()};menuEl.querySelector('#ch1').focus({preventScroll:true})}
const SLOTS=[1,2,3,4,5];
function loadMenu(back){const items=['auto',...SLOTS].map(n=>{const cp=store.get('sg_save_'+n,null);return{l:n==='auto'?'Autosave':'Slot '+n,s:slotInfo(cp),cls:cp?'':'off',off:!cp,fn:()=>{closeMenu();startGame(cp)}}});
  showMenu('CASE FILES','Load Game',items,back)}
function saveMenu(back=pauseMenu){if(!CP){showMenu('CASE FILES','Save Game',[{note:'There\'s nothing to save yet. Play a little further first.'}],back);return}
  const items=SLOTS.map(n=>{const cp=store.get('sg_save_'+n,null);return{l:'Slot '+n,s:slotInfo(cp),fn:()=>{const ok=store.set('sg_save_'+n,Object.assign({},CP,{t:Date.now()}));if(ok){flash('SAVED');saveMenu(back)}else showMenu('CASE FILES','Save Game',[{note:'This browser won\'t let the game save right now.'}],back)}}});
  showMenu('CASE FILES','Save Game',[{note:'Saves keep your place from the start of the current moment, along with your clues, bonds, and items.'},...items],back)}
function optionsMenu(back){const save=()=>store.set('sg_opts',OPT);
  showMenu('SETTINGS','Options',[
    {l:'Sound',val:['OFF','EFFECTS','ALL'][OPT.sound],fn:()=>{OPT.sound=(OPT.sound+2)%3;save();applySound();optionsMenu(back)}},
    {l:'Music volume',val:['LOW','MEDIUM','HIGH'][OPT.music],fn:()=>{OPT.music=(OPT.music+1)%3;save();applyMusicVol();optionsMenu(back)}},
    {l:'Text speed',val:['SLOW','NORMAL','FAST','INSTANT'][OPT.text],fn:()=>{OPT.text=(OPT.text+1)%4;save();optionsMenu(back)}},
    {l:'Text size',val:['SMALL','NORMAL','LARGE'][OPT.size],fn:()=>{OPT.size=(OPT.size+1)%3;save();applyTextSize();optionsMenu(back)}},
    {l:'Auto-detect screen',val:sgDisplay.get().auto===false?'OFF':'ON',fn:()=>{const o=sgDisplay.get();if(o.auto===false){o.auto=true}else{o.auto=false;o.mode=sgDisplay.mode()}sgDisplay.set(o);optionsMenu(back)}},
    {l:'Screen size',val:sgDisplay.mode().toUpperCase()+(sgDisplay.get().auto===false?'':' (AUTO)'),fn:()=>{const L=['phone','tablet','desktop'],o=sgDisplay.get();o.mode=L[(L.indexOf(sgDisplay.mode())+1)%3];o.auto=false;sgDisplay.set(o);optionsMenu(back)}}],back)}
function pauseMenu(){showMenu(($('#cal').textContent||'PAUSED'),'Paused',[
  {l:'Resume',cls:'red',fn:closeMenu},
  {l:'Save Game',fn:saveMenu},
  {l:'Load Game',fn:()=>loadMenu(pauseMenu)},
  {l:'Options',fn:()=>optionsMenu(pauseMenu)},
  {l:'Title Screen',fn:()=>{location.reload()}}],closeMenu)}
function startChapter(n,snap){ac();if(AC&&AC.state==='suspended')AC.resume();const st=$('#start');if(st)st.remove();beginChapter(n,JSON.parse(JSON.stringify(snap)))}
function startGame(cp){ac();if(AC&&AC.state==='suspended')AC.resume();const st=$('#start');if(st)st.remove();
  if(cp)loadCP(cp);else beginChapter(1,FRESH())}
$('#app').appendChild(menuEl);$('#app').appendChild(hbk);$('#iv').onclick=()=>{sfx.pick();showInv()};
$('#go').onclick=e=>{e.stopPropagation();sfx.pick();mainMenu()};
