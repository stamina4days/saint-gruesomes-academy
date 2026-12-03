/* Saint Gruesome's: chapter list, new characters, friend files, the suspicion meter's settings, and monster portraits. Loads after ch1.js. */
const CHAPTERS={1:SCRIPT};let CUR=1;const SC=()=>CHAPTERS[CUR];
const SUS_MAX=10;if(S.sus==null)S.sus=0;
Object.assign(FILES,{
 pip:["Volunteered to show us around before anybody asked him to.","His glow keeps going out, and he always makes the joke about it first."],
 ottoline:["Hall prefect. Writes everything down, and so far most of it is probably about us."]});
Object.assign(TAG,{gloam:"HEADMISTRESS<br>RUNS SAINT GRUESOME'S ACADEMY",ottoline:'HALL PREFECT',pip:'FIRST-YEAR',linen:'MONSTER MANNERS'});
Object.assign(NAMES,{gloam:'HEADMISTRESS GLOAM',ottoline:'OTTOLINE',pip:'PIP',linen:'PROFESSOR LINEN'});
/* the big intro card can use a fuller name than the dialogue label */
const CARDN={ottoline:'OTTOLINE MURK',pip:'PIP ASHGROVE'};
const SGBG=new Set(['hall','door','dorm','dorm_dawn','classroom','piproom']);
['gloam','ottoline','pip','linen'].forEach(w=>{TALK.add(w);['','_m','_e'].forEach(x=>{const i=new Image();i.src=`art/d_${w}${x}.webp`})});
Object.assign(IMG,{dorm:'dorm',dorm_dawn:'dorm_dawn',classroom:'class',piproom:'piproom'});
Object.assign(MUSMAP,{dorm:'school',dorm_dawn:'school',classroom:'school',piproom:'school'});
/* at Saint Gruesome's the team talks with their monster portraits */
const MON={sloane:['m_sloane','m_sloane_mout','m_sloane_eyes'],sloanec:['m_sloane','m_sloane_mout','m_sloane_eyes'],beck:['m_beck','m_beck_mout','m_beck_eyes'],rafe:['m_rafe','m_rafe_mout','m_rafe_eyes'],tamsin:['m_tamsin','m_tamsin_mout','m_tamsin_eyes']};
function porT(who){if(!TALK.has(who))return por(who);const m=S.flags&&S.flags.monster&&MON[who];const f=m||[`d_${who}`,`d_${who}_m`,`d_${who}_e`];return`<span class="tp" data-w="${who.replace(/c$/,'')}"><img class="pi" src="art/${f[0]}.webp" alt="" draggable="false"><img class="pi tm_" src="art/${f[1]}.webp" alt="" draggable="false"><img class="pi te_" src="art/${f[2]}.webp" alt="" draggable="false"></span>`}
function fileFriends(){const f=['sloane','beck','rafe'];if((S.met||[]).includes('wren'))f.push('wren');if((S.flags||{}).metDax)f.push('dax');if((S.flags||{}).metPip)f.push('pip');if((S.flags||{}).metOtto)f.push('ottoline');return f}
function linesOf(w){const F=S.flags||{},B=S.bonds||{};if(w==='pip')return F.metPip?Math.min(FILE_LEN,1+Math.floor((B.pip||0)/2)):0;if(w==='ottoline')return F.metOtto?(skillOf('manners').lvl>=3?Math.min(FILE_LEN,1+Math.floor((B.ottoline||0)/2)):1):0;if(w==='wren')return (S.met||[]).includes('wren')?1+Math.floor(((S.bonds||{}).wren||0)/2):0;if(w==='dax')return (S.flags||{}).metDax?1+Math.floor(((S.bonds||{}).dax||0)/2):0;return Math.min(FILE_LEN,1+Math.floor(((S.bonds||{})[w]||0)/2))}
/* free-time payoff pictures for Chapter One's food court (art/ft_ch1_*.webp; skipped until uploaded) */
{const FT1={'Split a pretzel with Beck':'ft_ch1_beck','Sit with Rafe while he sketches':'ft_ch1_rafe','Go over the case with Sloane':'ft_ch1_sloane','People-watch by the fountain':'ft_ch1_fountain'};SCRIPT.forEach(o=>{if(o.t==='choice')o.o.forEach(c=>{if(FT1[c.l])c.ops.unshift({t:'pic',img:FT1[c.l]})})})}
/* talking frames can animate more than one speaker at once (two people talking over each other) */
flap=function(on,who,ms){clearTimeout(flapT);clearTimeout(flapEnd);document.querySelectorAll('.tp').forEach(t=>t.classList.remove('talk'));if(!on)return;
  const sel='.line .tp'+(who?[].concat(who).map(w=>`,.cutin .tp[data-w="${w}"]`).join(''):''),set=v=>document.querySelectorAll(sel).forEach(t=>t.classList.toggle('talk',v));let o=false;
  const step=()=>{o=!o;set(o);flapT=setTimeout(step,o?90+Math.random()*60:70+Math.random()*90)};step();
  flapEnd=setTimeout(()=>{clearTimeout(flapT);set(false)},ms||1500)};
