/* Achievements, clue counts, and what the game remembers across playthroughs on this device.
   Loads last. It watches the story as it runs (exec, addClue, cutPic, caught, cutEnd) instead of changing the chapter scripts. */
const CH_CLUES={
 1:['Insurer suspects an insider','Only this shop','First stamp, three weeks ago','Lights on after closing','Abernathy wants the Greaves book','No forced lock','The gate works','Titles from the glass case','Overdue stamps from S.G. Library','Spare key in the register','Stamps in cheap books, thefts in expensive ones','Taped stack untouched','No new stamps on the stack','Photo of a stamp made with no one there'],
 2:['Pip started fading before we arrived',"Long Overdue price sticker in Pip's room"]};
const chClues=(ch=CUR)=>(CH_CLUES[ch]||[]).filter(c=>S.clues.includes(c));
const ACH=[
 {id:'shut',t:'Open and Shut',d:'Find all 14 clues in Chapter One.',img:'i_polaroid'},
 {id:'interview',t:'Full Interview',d:'Talk to all three: Ms. Dunmore, Wren, and Mr. Abernathy.',img:'i_pen'},
 {id:'packing',t:'Packing Expert',d:'Pack the flashlight, the granola bars, and the masking tape at least once each.',img:'i_Flashlight'},
 {id:'photo',t:'Evidence Gets a Photo',d:'Take a Polaroid of the wet stamp.',img:'i_Polaroid_Camera'},
 {id:'ink',t:'Purple Thumb',d:'Touch the wet ink.',img:'i_ink',hide:true},
 {id:'rankS',t:'Sharp as a Tack',d:'Get an S rank on any chapter.',img:'stamp'},
 {id:'model',t:'Model Transfer Student',d:'Finish Chapter Two with no suspicion.',img:'i_Schedule'},
 {id:'wisp',t:'Wisp Manners',d:'Greet Pip the proper way.',img:'p_pip'},
 {id:'runt',t:'Runt',d:'Get caught by Ottoline.',img:'p_ottoline',hide:true},
 {id:'cards',t:'Library Card Holder',d:'Earn a stamp in all five skills.',img:'i_book'},
 {id:'friends',t:'Making Friends',d:"Uncover at least one line in every friend's file.",img:'i_spider'},
 {id:'freetime',t:'Free Time Well Spent',d:'See all eight free-time pictures.',img:'ft_ch1_beck'}];
const ALL_FRIENDS=['sloane','beck','rafe','wren','dax','pip','ottoline'];
const FT_ALL=['ft_ch1_beck','ft_ch1_rafe','ft_ch1_sloane','ft_ch1_fountain','ft_ch2_beck','ft_ch2_rafe','ft_ch2_shop','ft_ch2_sloane'];
const MEM=Object.assign({clues:[],items:[],met:[],ft:[],skills:[],friends:[]},store.get('sg_mem',{}));
const GOT=store.get('sg_ach',{});
function remember(k,v){if(!MEM[k].includes(v)){MEM[k].push(v);store.set('sg_mem',MEM)}}
const hasAll=(k,list)=>list.every(x=>MEM[k].includes(x));
/* the pop-up: a dark banner slides down from the top, one at a time */
const achQ=[];let achBusy=false;
function unlock(id){if(GOT[id])return;const a=ACH.find(x=>x.id===id);if(!a)return;GOT[id]=Date.now();store.set('sg_ach',GOT);achQ.push(a);if(!achBusy)achNext()}
function achNext(){const a=achQ.shift();if(!a){achBusy=false;return}achBusy=true;
  const p=document.createElement('div');p.className='achpop';p.innerHTML=`<span class="ai"><img src="art/${a.img}.webp" alt=""></span><span class="at"><small>ACHIEVEMENT UNLOCKED</small><b>${a.t}</b></span>`;
  $('#app').appendChild(p);try{sfx.bond()}catch(e){}setTimeout(()=>p.classList.add('out'),3600);setTimeout(()=>{p.remove();achNext()},4100)}
/* checks that run after every step of the story */
function achScan(op){if(!inGame)return;
  S.clues.forEach(c=>remember('clues',c));
  if(S.item)remember('items',S.item);
  (S.met||[]).forEach(w=>remember('met',w));
  Object.keys(S.skills||{}).forEach(k=>{if(S.skills[k]>0)remember('skills',k)});
  fileFriends().forEach(w=>{if(linesOf(w)>0)remember('friends',w)});
  if(hasAll('clues',CH_CLUES[1]))unlock('shut');
  if(hasAll('met',['dunmore','wren','abernathy']))unlock('interview');
  if(hasAll('items',['Flashlight','Granola bars','Masking tape']))unlock('packing');
  if(S.clues.includes('Photo of a stamp made with no one there'))unlock('photo');
  if(S.flags.ink)unlock('ink');
  if(hasAll('skills',SKILLS.map(x=>x[0])))unlock('cards');
  if(hasAll('friends',ALL_FRIENDS))unlock('friends');
  if(hasAll('ft',FT_ALL))unlock('freetime');
  if(op&&op.t==='stamp'&&op.k==='manners'&&CUR===2&&curBg==='classroom')unlock('wisp')}
{const ex=exec;exec=function(op,frame){const r=ex(op,frame);try{achScan(op)}catch(e){}return r}}
{const cp=cutPic;cutPic=function(img,cap){if(FT_ALL.includes(img)){const i=new Image();i.onload=()=>{remember('ft',img);if(hasAll('ft',FT_ALL))unlock('freetime')};i.src=`art/${img}.webp`}return cp(img,cap)}}
{const cg=caught;caught=function(){unlock('runt');return cg()}}
/* rank, as the end-of-chapter report scores it */
function rankOf(){const b=S.bonds.sloane+S.bonds.beck+S.bonds.rafe+(S.bonds.pip||0),sc=S.clues.length+b;return sc>=15?'S':sc>=12?'A':sc>=9?'B':'C'}
{const ce=cutEnd;cutEnd=function(){if(rankOf()==='S')unlock('rankS');if(CUR===2&&!(S.sus>0))unlock('model');return ce()}}
/* the end-of-chapter report counts this chapter's clues out of its total (this replaces report() from engine.js) */
report=function(){const b=S.bonds.sloane+S.bonds.beck+S.bonds.rafe+(S.bonds.pip||0),g=rankOf(),found=`${chClues().length} of ${(CH_CLUES[CUR]||[]).length}`;
  const head=`<h3>CASE REPORT</h3><div class="rgrade"><i>${g}</i><span>RANK<br>${({S:'SHARP AS A TACK',A:'TOP AGENT',B:'SOLID WORK',C:'STILL A ROOKIE'})[g]}</span></div>`;
  if(CUR===2)return head+`<div class="rrow"><span>Clues found</span><b>${found}</b></div><div class="rrow"><span>Bonds earned</span><b>${b}</b></div><div class="rrow"><span>Suspicion</span><b>${S.sus||0} of ${SUS_MAX}</b></div><div class="rrow"><span>Packed</span><b>${S.item||'Nothing'}</b></div>`;
  const choice=S.clues.some(x=>/^Photo of a stamp/.test(x))?'Took the Polaroid':S.flags.ink?'Touched the ink':'Watched';
  return head+`<div class="rrow"><span>Clues found</span><b>${found}</b></div><div class="rrow"><span>Bonds earned</span><b>${b}</b></div><div class="rrow"><span>Packed</span><b>${S.item||'Nothing'}</b></div><div class="rrow"><span>The wet stamp</span><b>${choice}</b></div><div class="rrow"><span>Interviewed</span><b>${S.met.map(w=>NAMES[w]).join(', ')||'Nobody'}</b></div>`};
/* the case board shows this chapter's count at the top of the clue list */
$('#bb').onclick=()=>{sfx.pick();board.hidden=false;const tot=(CH_CLUES[CUR]||[]).length;board.innerHTML=`<h2>Case board</h2><h3>CLUES <span class="ccount">${chClues().length} OF ${tot} FOUND</span></h3>${S.clues.length?S.clues.map(c=>`<div class="clue"></div>`).join(''):'<p class="empty">Nothing yet.</p>'}<h3>LINES UNCOVERED</h3>${meters()}<button class="opt go" id="cl" style="margin-top:18px;width:100%">CLOSE</button>`;
  board.querySelectorAll('.clue').forEach((el,i)=>{el.textContent=S.clues[i]});$('#cl').onclick=()=>{board.hidden=true};$('#cl').focus()};
/* the Achievements page */
function achMenu(back){const n=ACH.filter(a=>GOT[a.id]).length;menuEl.hidden=false;
  menuEl.innerHTML=`<div class="mk">${n} OF ${ACH.length} UNLOCKED</div><h2>Achievements</h2><div class="achs">${ACH.map(a=>{const g=!!GOT[a.id],sec=a.hide&&!g;return`<div class="ach${g?' on':''}"><span class="ai">${sec?'<i>?</i>':`<img src="art/${a.img}.webp" alt="">`}</span><span class="at"><b>${sec?'???':a.t}</b><small>${sec?'Keep playing to find this one.':a.d}</small></span>${g?'<em>UNLOCKED</em>':''}</div>`}).join('')}</div><button class="mback">BACK</button>`;
  menuEl.querySelector('.mback').onclick=()=>{sfx.pick();back()}}
{const show=showMenu;showMenu=function(kick,title,items,back){if(title==='Main Menu'||title==='Paused'){items=items.slice();const k=items.findIndex(x=>x&&x.l==='Options');items.splice(k<0?items.length:k,0,{l:'Achievements',s:`${ACH.filter(a=>GOT[a.id]).length} of ${ACH.length}`,fn:()=>achMenu(title==='Main Menu'?mainMenu:pauseMenu)})}return show(kick,title,items,back)}}
