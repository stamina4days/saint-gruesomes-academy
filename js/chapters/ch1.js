/* Chapter One: Long Overdue. Interviews, deduction, and the approved script, word for word.
   CONTENTS (search for the dashed headings)
     the mall regulars
     interviews
     Card Questions
     the deduction
     clue counts
     the script */
/* ---------- the mall regulars ---------- */
/* people Tamsin can talk to around the mall. Until their pictures are uploaded, their lines show without a portrait */
Object.assign(NAMES,{ashby:'MS. ASHBY',hollis:'HOLLIS',pike:'MRS. PIKE'});
Object.assign(TAG,{ashby:'OWNER, THE BOUTIQUE NEXT DOOR',hollis:'WORKS THE PRETZEL STAND',pike:'MALL WALKER'});
{const pt=porT,has0=w=>ASSET_PATHS.art['d_'+w]||ASSET_PATHS.art['p_'+w];porT=w=>['ashby','hollis','pike'].includes(w)&&!has0(w)?'':pt(w)}
/* ---------- interviews ---------- */
const has=k=>()=>S.item===k;
const sk=k=>((S.skills||{})[k]||0)>0;
const INTERVIEW={
 dunmore:()=>[{t:'bg',id:'food'},
  N("She had two pens stuck in her bun and a third in her hand, and she didn't look up when we sat down across from her."),
  Sy('dunmore',"If you're raising money for summer camp, I already gave to the last three of you."),
  Sy('tamsin',"We're looking into the thefts at Long Overdue Books."),
  Sy('dunmore',"So am I. That's seven claims in three weeks, which is a lot of bad luck for one small shop."),
  Sy('dunmore',"When there's no forced lock and no alarm, it's almost always somebody on the inside. Somebody with a key."),
  {t:'lie',w:'dunmore',x:"And whoever's leaving those stamps is marking which books to take next.",a:'Stamps in cheap books, thefts in expensive ones',not:['First stamp, three weeks ago','A stamped book left the shop'],
   ok:[Sy('dunmore',"Cookbooks and crossword books?"),N("She flipped back two pages in her notepad and frowned at whatever she'd written there."),Sy('dunmore',"Then I don't know what the stamps are for, and I don't like not knowing."),CL("The stamps aren't marking targets"),{t:'stamp',k:'read'}],
   no:[Sy('dunmore',"I've been doing this for twenty years. I know what I'm looking at.")]},
  {t:'ask',o:[{l:'"Do you think it\'s Wren?"',ops:[Sy('dunmore',"I'm not going to speculate with a bunch of children."),CL('Insurer suspects an insider')]},
    {l:'"Has anyone else\'s shop had thefts like this?"',ops:[Sy('dunmore',"Not in this mall. Not this year."),CL('Only this shop')]},
    ...(sk('read')?[{l:'"You said \'almost always.\' When isn\'t it?"',ops:[Sy('dunmore',"When a customer has very quick hands. But customers don't carry keys, and whoever's doing this has one."),{t:'stamp',k:'read'}]}]:[])],doneLabel:'Wrap up'}],
 wren:()=>[{t:'bg',id:'corner'},
  N('Wren was sixteen and had a college sweatshirt on, though not from a college anybody in Westhaven had gone to. She kept shelving while she talked, and she shelved faster when we said the word "stolen."'),
  Sy('wren',"I know how it looks. I'm the only other person who can open that register."),
  Sy('wren',"I need this job. I'm saving for school, and nobody else in this mall hires on Saturdays at the hours I need."),
  {t:'lie',w:'wren',x:"Nobody but me and Mr. Pryce ever goes near that case.",a:['Book-shaped cufflink under the case','Wren opens the case for Abernathy'],
   ok:[N("Wren stopped shelving with a book still in her hand."),IF(()=>S.lieCard==='Wren opens the case for Abernathy',[Sy('wren',"He told you?")],[Sy('wren',"That's Mr. Abernathy's.")]),Sy('wren',"He comes in Saturday mornings, before Mr. Pryce gets here, and I let him sit with the Greaves book. He never touches anything else. He just reads it."),CL('Wren opens the case for Abernathy'),{t:'stamp',k:'read'}],
   no:[Sy('wren',"I don't know what you want me to say.")]},
  Sy('wren',"I'm the one who found the first stamp, you know. Three weeks ago, in a cookbook. I thought somebody was playing a joke on me."),
  {t:'ask',o:[{l:'"Did anything else strange happen that morning?"',ops:[Sy('wren',"The heat was off in the whole store, but only for an hour."),CL('First stamp, three weeks ago')]},
    {l:'"What happens to you if the shop closes?"',ops:[Sy('wren',"I lose my job, and Westhaven loses the only bookstore it has.")]},
    ...(sk('book')?[{l:'"Which cookbook was it?"',ops:[Sy('wren',"Soups of the Lower Valley. Nobody's bought it in two years, and Mr. Pryce says some of those soups would outlive us both."),{t:'stamp',k:'book'}]}]:[])],doneLabel:'Wrap up'}],
 abernathy:()=>[{t:'bg',id:'fountain'},
  IF(()=>S.partner==='beck',[N("He wore a bow tie on a Monday, which Beck pointed out to me later, twice.")]),
  Sy('abernathy',"For five years I've offered Augustine a fair price for the Greaves book. Five years! He won't sell it to me."),
  {t:'lie',w:'abernathy',x:"I haven't set foot in that shop since spring. Augustine and I don't speak.",a:['Book-shaped cufflink under the case','Wren opens the case for Abernathy'],
   ok:[IF(()=>S.lieCard==='Wren opens the case for Abernathy',[Sy('abernathy',"She told you."),Sy('abernathy',"Please don't tell Augustine. She'd lose her job.")],
    [Sy('abernathy',"Where did you find that?"),N("He touched his empty shirt cuff."),Sy('abernathy',"Wren lets me in on Saturday mornings, before Augustine comes in. She opens the case so I can sit with the Greaves book for an hour. Please don't tell him. She'd lose her job."),CL('Wren opens the case for Abernathy')]),{t:'stamp',k:'read'}],
   no:[Sy('abernathy',"I don't see what that has to do with anything.")]},
  Sy('abernathy',"I walk this mall every evening for my knees. Last Tuesday his lights were still on at half past nine."),
  {t:'ask',o:[{l:'"Was anybody inside?"',ops:[Sy('abernathy',"The window glare was too bright to see, and I don't press my nose to glass."),CL('Lights on after closing')]},
    {l:'"Would you still buy the Greaves book?"',ops:[Sy('abernathy',"Tonight, if he'd let me."),CL('Abernathy wants the Greaves book')]},
    ...(sk('book')?[{l:'"Why that book, out of all of them?"',ops:[Sy('abernathy',"My wife read it to me the winter we were married, one ghost a night. Her copy fell apart years ago, and Augustine's is the only other one I've ever seen."),{t:'stamp',k:'book'}]}]:[])],doneLabel:'Wrap up'}]
};

/* ---------- Card Questions ---------- */
/* Card Questions (Scene 5): each friend asks a question, and the player picks the index card that answers it.
   A question only comes up if the player found its card. Three cards to start; a wrong card is taken away for one more try.
   Right: the friend's line and a bond (the first right answer also stamps Book Smarts). Two misses: the line plays with no reward. */
const QS=[
 {w:'rafe',q:"Could somebody have picked the lock on that case?",a:'No forced lock',ops:[Sy('rafe',"Then whoever opened it had a key, or didn't need one.")],rw:[BD('rafe')]},
 {w:'sloane',q:"Nobody forced the lock on that case. So how did they open it?",a:'Spare key in the register',not:['Wren opens the case for Abernathy'],ops:[Sy('sloane',"Whoever opened the case had a key, and there are only two of them.")],rw:[BD('sloane')]},
 {w:'beck',q:"How do we know nobody just walked out the front door with them?",a:'The gate works',ops:[IF(()=>S.clues.includes('Someone taped something to the speaker'),[Sy('beck',"The gate works fine. So if a book went out that door, somebody made sure nobody heard it.")],[Sy('beck',"Seven books are gone, and not one of them went past that gate.")])],rw:[BD('beck')]},
 {w:'rafe',q:"Which books got stamped, and which ones got stolen?",a:'Stamps in cheap books, thefts in expensive ones',not:['Titles from the glass case',"The stamps aren't marking targets"],ops:[Sy('rafe',"Whatever's doing the stamping doesn't seem to care what a book is worth.")],rw:[BD('rafe')]},
 {w:'beck',q:()=>S.clues.includes('Security found the shop dark')?"Mr. Pruitt says the shop was dark every time he checked. So what's been going on in here after everybody goes home?":"What's been going on in here after everybody goes home?",a:'Lights on after closing',not:['Overdue stamps from S.G. Library','Security found the shop dark','Frost inside the shop window'],ops:[N("Sloane looked at the window, then at the dark mall on the other side of it, and she didn't say anything, but she moved a little closer to the rest of us.")],rw:[BD('beck'),{t:'stamp',k:'nerve'}]}];
/* not: cards that come close enough to answering that a player could fairly pick them, so they're never offered as the wrong ones */
const CQ_WRONG="That's true, but it doesn't answer my question.";
const cqHas=()=>QS.some(x=>S.clues.includes(x.a));
const cqCards=(i,x)=>{const mine=CH_CLUES[1].filter(c=>S.clues.includes(c)&&c!==x.a&&!(x.not||[]).includes(c)),k=mine.length?(i*2)%mine.length:0,wrong=[...mine.slice(k),...mine.slice(0,k)].slice(0,2);return CH_CLUES[1].filter(c=>c===x.a||wrong.includes(c))};
function CQ(i){while(i<QS.length&&!S.clues.includes(QS[i].a))i++;if(i>=QS.length)return[];const x=QS[i];return[Sy(x.w,typeof x.q==='function'?x.q():x.q),...CQPICK(i,cqCards(i,x),1)]}
function CQPICK(i,cards,tryN){const x=QS[i];return[{t:'choice',hint:'Pick the card that answers it.',o:cards.map(c=>({l:c,ops:[{t:'lazy',f:()=>{
  if(c===x.a){const first=!S.cqRight;S.cqRight=(S.cqRight||0)+1;return[...x.ops,...x.rw,...(first?[{t:'stamp',k:'book'}]:[]),{t:'lazy',f:()=>CQ(i+1)}]}
  if(tryN===1)return[Sy(x.w,CQ_WRONG),...CQPICK(i,cards.filter(y=>y!==c),2)];
  return[Sy(x.w,CQ_WRONG),...x.ops,{t:'lazy',f:()=>CQ(i+1)}]}}]}))}]}
/* a bond can go down (BDN). If dropping it would hide a line already uncovered in that friend's file, the next bond earned
   with them pays it back instead, so a line never disappears once it's been read */
const BDN=w=>({t:'do',fn:()=>{const b=S.bonds[w]||0;S.debt=S.debt||{};if(b%2===1)S.bonds[w]=b-1;else S.debt[w]=(S.debt[w]||0)+1;toast('bond','BOND: '+NAMES[w]+' -1')}});
{const ab=addBond;addBond=function(w){if(S.debt&&S.debt[w]>0){S.debt[w]--;return}return ab(w)}}
{const cb=chBonds;chBonds=function(){return cb()-Object.values(S.debt||{}).reduce((n,v)=>n+v,0)}}
/* ---------- the deduction ---------- */
const PROOF=/^(Overdue stamps from S\.G\. Library|Photo of a stamp made with no one there)$/;
const RANKBEAT=w=>{S.rb=S.rb||{};if(S.bonds[w]<2||S.rb[w])return[];S.rb[w]=1;return({
  sloane:[N("Sloane walked next to me instead of ahead of me the whole way back."),Sy('sloane',"You didn't interrupt once in there."),Sy('sloane',"Beck still hasn't learned that.")],
  beck:[N("Beck had his notebook open before we'd even sat back down, and he tilted it so I could see."),Sy('beck',"I got everything she said. You can borrow it.")],
  rafe:[]})[w]};
const DEDUCE=()=>[{t:'choice',o:[
  {l:'Out the front door, past the security pillars.',ops:[{t:'do',fn:()=>S.dmiss=1},IF(()=>S.clues.includes('Someone taped something to the speaker'),[Sy('beck',"Somebody would have to tape those speakers every single night, and that still doesn't explain the stamps.")],[Sy('beck',"The pillars work. I walked through them three times.")]),{t:'lazy',f:DEDUCE}]},
  {l:"Somebody's using the spare key.",ops:[{t:'do',fn:()=>S.dmiss=1},Sy('rafe',"A key opens the case. It doesn't stamp the books."),{t:'lazy',f:DEDUCE}]},
  {l:"Somewhere that isn't here.",ops:[Sy('sloane',"Prove it."),{t:'lazy',f:PROVE}]}]}];
/* Sloane's proof pick shows 4 cards: the proving clue(s) the player has, plus wrong ones, in Case Board order.
   The wrong ones come only from this list, so a card that hints at the other world (the rain, the ink at the door) is never called wrong */
const PROOF_WRONG=['Spare key in the register','No forced lock','Insurer suspects an insider','Titles from the glass case','The gate works','Lights on after closing','Only this shop',
 'Security found the shop dark','Abernathy wants the Greaves book','Sticky speaker on the gate','No new stamps on the stack','First stamp, three weeks ago'];
const proveCards=()=>{const right=S.clues.filter(c=>PROOF.test(c)),wrong=PROOF_WRONG.filter((c,i,a)=>a.indexOf(c)===i&&S.clues.includes(c)&&!PROOF.test(c)).slice(0,Math.max(0,4-right.length)),pick=[...right,...wrong];return CH_CLUES[1].filter(c=>pick.includes(c))};
const PROVE=()=>[{t:'choice',hint:'Pick a clue from the Case Board.',o:proveCards().map(c=>({l:c,ops:PROOF.test(c)?[Sy('sloane',"There's no S.G. Library in Westhaven, and there won't be one in a hundred years either. Whatever's leaving those stamps isn't from here."),{t:'aha'},IF(()=>!S.dmiss,[BD('sloane')])]:[{t:'do',fn:()=>S.dmiss=1},Sy('sloane',"That's true, but it doesn't prove anything."),{t:'lazy',f:PROVE}]}))}];
/* ---------- clue counts ---------- */
/* Mr. Pruitt's word that the shop was dark when he checked sits beside Mr. Abernathy's lights on after closing */
CH_CLUES[1].splice(CH_CLUES[1].indexOf('Lights on after closing')+1,0,'Security found the shop dark');
/* Mrs. Pike's frosted window sits right after Wren's first stamp, the same morning */
CH_CLUES[1].splice(CH_CLUES[1].indexOf('First stamp, three weeks ago')+1,0,'Frost inside the shop window');
/* the paperback on the lower level bench sits just ahead of the shop's own stamp clue */
CH_CLUES[1].splice(CH_CLUES[1].indexOf('Overdue stamps from S.G. Library'),0,'A stamped book left the shop');
/* the lens finds: the cufflink sits with the shop's case clues, Abernathy's answer after his own clues, the ink with the night's clues */
CH_CLUES[1].splice(CH_CLUES[1].indexOf('Titles from the glass case')+1,0,'Book-shaped cufflink under the case');
CH_CLUES[1].splice(CH_CLUES[1].indexOf('Abernathy wants the Greaves book')+1,0,'Wren opens the case for Abernathy');
CH_CLUES[1].splice(CH_CLUES[1].indexOf('No new stamps on the stack')+1,0,'Purple ink at the closet door','The stamps smell like rain');
/* Ms. Dunmore's answer when she's caught sits right after the clue that catches her */
CH_CLUES[1].splice(CH_CLUES[1].indexOf('Stamps in cheap books, thefts in expensive ones')+1,0,"The stamps aren't marking targets");
/* the pillars' third look: the sticky speaker, and what the masking tape shows about it */
CH_CLUES[1].splice(CH_CLUES[1].indexOf('The gate works')+1,0,'Sticky speaker on the gate','Someone taped something to the speaker');
/* rank cutoffs (clues found plus bonds earned): a thorough run scores about 30 to 33, a careful one about 23, a quick one about 12 */
RANKS[1]=[29,23,15];
/* the case report counts clues against what this playthrough could find. Only real choices take a clue out of reach:
   the interview you didn't pick, the packed items you didn't take, and the Polaroid if you touched the ink instead.
   Anything else you missed (a sparkle, a LOOK CLOSER find, a lie you didn't catch) still counts against you */
const CH1_SHUT={dunmore:['Insurer suspects an insider','Only this shop',"The stamps aren't marking targets"],wren:['First stamp, three weeks ago'],abernathy:['Lights on after closing','Abernathy wants the Greaves book']};
function ch1Possible(){
 const out=new Set();
 if((S.met||[]).length>=2)Object.keys(CH1_SHUT).filter(w=>!S.met.includes(w)).forEach(w=>CH1_SHUT[w].forEach(c=>out.add(c)));
 if(S.item){if(S.item!=='Flashlight')out.add('No forced lock');if(S.item!=='Masking tape'){out.add('Taped stack untouched');out.add('Someone taped something to the speaker')}}
 if(S.flags&&S.flags.ink)out.add('Photo of a stamp made with no one there');
 /* before both interviews are done, one interview's clues are already out of reach (at least one clue) */
 const n=CH_CLUES[1].filter(c=>!out.has(c)||S.clues.includes(c)).length;
 return (S.met||[]).length>=2?n:n-1;
}
/* CH_POSSIBLE[n] counts the clues in chapter n this playthrough could find; the Case Board and the case report count against it.
   Chapter Two adds its own in ch2.js. */
const CH_POSSIBLE={1:ch1Possible};
{const bb=$('#bb'),open=bb.onclick;bb.onclick=()=>{open();const f=CH_POSSIBLE[CUR],c=f&&board.querySelector('.ccount');if(c)c.textContent=c.textContent.replace(/OF \d+/,'OF '+f())}}
{const base=report;report=function(){const h=base(),f=CH_POSSIBLE[CUR];return f?h.replace(/(<span>Clues found<\/span><b>)(\d+) of \d+/,(m,a,n)=>`${a}${n} of ${f()}`):h}}
/* ---------- the script ---------- */
/* the shop can't be left until the case is understood: the stamps, the gate test, and how the case opens (no forced lock, or the spare key) */
const SHOP_KEY=()=>S.clues.includes('Spare key in the register')||S.clues.includes('No forced lock');
const SHOP_DONE=()=>!!S.flags.stamps&&S.clues.includes('The gate works')&&SHOP_KEY();
/* the security pillars: the first look tests the gate, the third finds the sticky speaker (the masking tape tests it), and the rest get Sloane's warning */
const MUFFLED=()=>{for(let i=0;i<5;i++){tone(1480,.13,'sine',.014,i*.28);tone(1110,.13,'sine',.014,i*.28+.14)}};
const PILLARS=()=>{const n=S.flags.pillarN;
 if(n===1)return[N("Beck walked between the pillars twice, and they stayed quiet."),{t:'do',fn:()=>{sfx.alarm();buzz([200,80,200,80,200])}},N("The third time he had a paperback in his hand, and they shrieked so loud that Rafe covered his ears."),Sy('beck',"It works."),Sy('pryce',"A man from the alarm company tested it Thursday. Now stop playing with it and put that book back."),CL('The gate works')];
 if(n!==3)return[Sy('beck',"One more time. I want to see if it beeps at a library card."),Sy('sloane',"Beck. Stop upsetting the client.")];
 return[N("Beck didn't walk through this time. He leaned in close to the left pillar and poked the little speaker grille near the top."),Sy('beck',"Gross. It's sticky."),CL('Sticky speaker on the gate'),
  {t:'choice',o:[
   {l:'Check it with the masking tape',need:'Masking tape',ops:[N("I pressed a strip of masking tape over the sticky speaker, and Beck walked through the pillars with the paperback again."),{t:'do',fn:MUFFLED},N("The alarm still went off, only a little quieter, so whatever somebody had stuck to that speaker had to be a lot thicker than tape."),N("If somebody covered both speakers with something like that, the gate could go off without anybody hearing it, and a book could walk right out the front door."),CL('Someone taped something to the speaker')]},
   {l:'I wonder what it means.',ops:[N("I wondered what it meant, and I wrote it down so I wouldn't forget.")]}]}]};
const SCRIPT=[
 /* Scene 1 */
 {t:'title'},{t:'bg',id:'agency'},{t:'cal',x:'MON 3:40 PM'},
 N("The phone on the agency table only rang when somebody needed us, so when it buzzed on Monday afternoon, Beck set his bag of chips down and Rafe stopped drawing in his notebook."),
 {t:'cutin',w:'sloane',side:'left'},
 Sy('sloane',"After Hours Agency."),Sy('sloane',"How many books?"),Sy('sloane',"And the alarm never went off?"),
 Sy('sloane',"We'll come by at quarter after four for a consultation. Don't touch anything in that case."),{t:'clearp'},
 N("She hung up and wrote in her notebook for a while, and none of us interrupted her, because we'd all learned that lesson the hard way."),
 Sy('beck',"Please tell me it's not another hotdog stand."),
 Sy('sloane',"It's a bookstore. Downstairs, by the escalators. Long Overdue Books."),
 Sy('rafe',"The one with the green reading chair in the window?"),
 Sy('sloane',"Somebody's taking his rare books right out of a locked glass case, and the security gate hasn't beeped once."),
 Sy('beck',"So he should call mall security."),Sy('sloane',"He did. They didn't find anything."),
 {t:'choice',o:[
  {l:'"Do you think it\'s our kind of case?"',ops:[Sy('sloane',"Maybe. That's why it's a consultation and not a case yet."),BD('sloane')]},
  {l:'"Since when do we take regular thefts?"',ops:[Sy('beck',"Since whenever they pay."),Sy('sloane',"We don't. Rule one."),BD('beck')]},
  {l:'Say nothing and reach for my backpack.',ops:[N("Rafe slid my backpack across the table to me without being asked."),BD('rafe')]}]},
 {t:'cutin',w:'sloane',side:'right'},Sy('sloane',"Pack up. We leave in ten."),{t:'clearp'},
 /* Scene 2 */
 {t:'cal',x:'MON 3:45 PM'},{t:'explore',hint:'Tap a sparkle to look closer. Pack your backpack to leave.',spots:[
  {id:'chair',l:'My chair',p:[80.7,49.9],ops:[N("I sat down in the fourth chair, and it held perfectly still under me."),{t:'set',k:'r_chair'}]},
  {id:'drawer',l:'Table drawer',p:[49.6,73.3],ops:[N("Eli's sweater was folded inside, where Beck had put it. My purple rubber spider was sitting on top of it, so I put the spider in my pocket and left the drawer closed."),IF(()=>!S.flags.gotSpider,[{t:'set',k:'gotSpider'},C('Got the Rubber Spider.')])]},
  {id:'book',l:'Handbook',p:[41.3,59.5],ops:[N("Rule one was still the first thing anybody saw when they opened it. I'd written a new rule at the bottom of the second page, and Beck still hadn't argued with a word of it."),{t:'set',k:'r_book'}]},
  {id:'snack',l:'Snack shelf',p:[76.0,23.4],ops:[Sy('beck',"Whose turn is it?"),Sy('rafe',"Mine. I bought them Friday."),Sy('beck',"Then why is the shelf empty?"),Sy('rafe',"Because it's Monday, Beck."),{t:'set',k:'r_snack'}]},
  {id:'finder',l:'The Finder',p:[67.3,31.9],c:()=>!S.flags.finderTaken,ops:[N("Sloane never let anybody else carry the Finder."),N("I reached for it anyway, but Sloane lifted it off the hook first."),{t:'set',k:'finderTaken'},Sy('sloane',"I'll take that."),N("She turned it over on her palm, ran her thumb across the small blue star stamped underneath, and clipped it to her belt.")]},
  {id:'cam',l:'Polaroid camera',p:[70.9,57.9],c:()=>!S.flags.gotCam,ops:[N("Rule five said evidence got a photo, because photos were the only thing that came back with us. I put the camera in my backpack."),{t:'set',k:'gotCam'},C('Got the Polaroid Camera.')]},
  {id:'lens',l:'Magnifying glass',p:[51.9,59.6],c:()=>!S.flags.gotLens,ops:[N("The magnifying glass was older than all of us put together, and somebody had wrapped tape around the handle where it had cracked. I tucked it into my hoodie pocket."),{t:'set',k:'gotLens'},C('Got the Magnifying Glass.')]},
  {id:'files',l:'Filing cabinet',p:[27,30],ops:[N("The top drawer of the filing cabinet held every case we'd ever closed. The hotdog stand's folder had UNPAID written across it in Sloane's handwriting, and the Quarter Moon's said PAID IN FULL.")]},
  {id:'cork',l:'Cork board',p:[52,22],ops:[N("The cork board was still covered with materials from an earlier case: the map of the village, a Polaroid of the bell tower, and red string running between them that nobody had taken down yet.")]},
  {id:'pack',l:'Backpack',p:[87.6,79.7],c:()=>!S.item&&['r_chair','gotSpider','r_book','r_snack','finderTaken','gotCam','gotLens'].every(k=>S.flags[k]),ops:[{t:'choice',hint:'My backpack only had room for one more thing.',o:[
    {l:'Flashlight',ops:[{t:'do',fn:()=>S.item='Flashlight'},C('Packed the flashlight.')]},
    {l:'A box of granola bars',ops:[{t:'do',fn:()=>S.item='Granola bars'},Sy('beck',"Finally, somebody who plans ahead."),BD('beck')]},
    {l:'A roll of masking tape',ops:[{t:'do',fn:()=>S.item='Masking tape'},Sy('rafe',"For marking evidence?"),N('I nodded, and Rafe looked pleased.'),BD('rafe')]}]}]}
 ],exit:{l:'Head to the mall',c:()=>!!S.item}},
 Sy('sloane',"Mr. Pryce isn't expecting us until quarter after four. We'll stop at the food court first."),
 Sy('beck',"I vote pretzels!"),
 N("Sloane held the door open and waited until the three of us were through it."),
 IF(()=>ART.dax,[{t:'bg',id:'comics'},{t:'clearp'},
  N("Dax Johnson was behind the register at Second Printing Comics, sliding new issues into plastic sleeves, and he didn't look up until Beck said hi."),
  Sy('dax',"Augustine called twice this morning. Be nice to him. He's had a rough few weeks."),
  Sy('dax',"And somebody left three comics on the floor by the boxes."),
  {t:'cutin2',l:'beck',r:'rafe'},{t:'say2',a:['beck',"That was Rafe."],b:['rafe',"That was Beck."]},{t:'clearp'},{t:'set',k:'metDax'}]),
 {t:'calflip',bg:'food',d:'MON',b:'FREE TIME',s:'3:50 PM'},{t:'bg',id:'food'},{t:'clearp'},{t:'cal',x:'MON 3:50 PM'},
 N("The food court was almost empty for a Monday afternoon, and Sloane set a timer on her phone for ten after four."),
 {t:'howto',title:'FREE TIME',x:"Pick one thing to do. Some choices stamp a library card, and some uncover a line in a friend's file. There's never time for everything."},
 {t:'choice',o:[
  {l:'Split a pretzel with Beck',ops:[{t:'pic',img:'ft_ch1_beck'},N("Beck tore the pretzel in half and gave me the half with more salt, which he said was the most generous thing he'd do all week."),
   Sy('beck',"She's been quiet since the phone rang. She gets like that when a case might be a big one."),
   {t:'choice',o:[{l:'"Why does that matter?"',ops:[Sy('beck',"Big cases pay big. You'd have to ask her what she needs it for.")]},
    {l:'Let it go',ops:[N("I let it go, and Beck let me have the last bite.")]}]},BD('beck')]},
  {l:'Sit with Rafe while he sketches',ops:[{t:'pic',img:'ft_ch1_rafe'},N("Rafe drew the four of us as superheroes while I watched over his shoulder. Sloane stood in front in a long cape, Beck had a pretzel for a shield, Rafe had a giant pencil, and I was at the end of the row."),
   Sy('tamsin',"I get a costume?"),Sy('rafe',"Everybody on the team gets a costume."),
   N("He drew a purple spider on the front of my hoodie, like the one in my pocket, and then he gave me a cape too."),BD('rafe')]},
  {l:'Go over the case with Sloane',ops:[{t:'pic',img:'ft_ch1_sloane'},N("Sloane went over everything Mr. Pryce had told her on the phone, twice, and asked me what I'd ask him first."),
   {t:'choice',o:[{l:'"Who else has a key?"',ops:[Sy('sloane',"Good. Keys first, then people.")]},
    {l:'"When did it start?"',ops:[Sy('sloane',"Good. Whatever happened first usually explains the rest.")]},
    {l:'"Why did he call us?"',ops:[Sy('sloane',"Because nobody else believed him. Remember that when he's talking.")]}]},BD('sloane')]},
  {l:'People-watch by the fountain',ops:[{t:'pic',img:'ft_ch1_fountain'},N("A man by the fountain checked his watch every time somebody stepped off the escalator, and by ten after I was sure whoever he was waiting for was late."),{t:'stamp',k:'read'}]}]},
 SEQ([N("At ten after four, Sloane stood up, and we followed her down the escalator to the lower level."),
  {t:'bg',id:'lowerlevel'},{t:'clearp'},{t:'cal',x:'MON 4:10 PM'},
  N("We still had five minutes, so Sloane let us look around the lower level as long as one of us could see the shop's door at all times."),
  {t:'explore',hint:'Tap a sparkle to look around.',spots:[
   {id:'desk',l:'Security desk',p:[82,70],ops:[{t:'cutin',w:'pruitt'},N("Mr. Pruitt sat at the security desk by the escalator with a coffee and a crossword, and he lifted his pen at us without looking up from either."),Sy('pruitt',"If you're here about Augustine's books, I already checked his shop twice last week after closing. Doors locked, lights off, and nobody inside."),Sy('sloane',"Thanks, Mr. Pruitt."),Sy('pruitt',"Don't thank me. Just don't make me walk you kids out of here at midnight again."),{t:'clearp'},CL('Security found the shop dark')]},
   {id:'window',l:'The shop window',p:[13,60],ops:[N("The green reading chair sat in Long Overdue's front window, and a card propped on the cushion said RESERVED FOR READERS in the kind of neat, even handwriting teachers use on chalkboards.")]},
   {id:'directory',l:'Mall directory',p:[95,50],ops:[N("On the mall directory by the escalator, somebody had stuck a gold star next to the Quarter Moon upstairs and written OPEN LATE in marker beside it."),Sy('beck',"Mr. Odell did that himself. He's been putting stars on everything since we fixed his arcade."),Sy('rafe',"We didn't fix it."),Sy('beck',"We totally fixed it.")]},
   {id:'bench',l:'Benches',p:[76,53],ops:[N("A woman on the bench under the trees was reading a paperback with a LONG OVERDUE BOOKS price sticker on the back. When she turned the page, I saw purple ink on the inside cover, stamped in neat square letters: S.G. LIBRARY."),CL('A stamped book left the shop')]},
   {id:'boutique',l:'Boutique window',p:[43,42],ops:[N("The boutique next door had a CLOSING SALE sign taped across its window, with EVERYTHING MUST GO written underneath in marker."),N("Sloane read it for a while, then looked over at Long Overdue's window."),Sy('tamsin',"Do you think that one has a portal too?"),Sy('sloane',"I already checked. Twice."),Sy('sloane',"Not every business in trouble has a portal. But every portal comes from a business that's in trouble.")]},
   {id:'ashby',l:'Boutique door',p:[46,50],ops:[N("Ms. Ashby was folding sweaters into a box marked DONATE, and she didn't stop when we came in."),Sy('ashby',"Twelve years. Then the rent went up, and everybody started buying online."),Sy('tamsin',"Do you know the people at the bookstore?"),Sy('ashby',"Augustine, and the girl who works for him, Wren. She eats lunch on my back step every day. Last week she was crying out there, and she wouldn't tell me why.")]},
   {id:'pike',l:'Mall walker',p:[62,72],ops:[N("Mrs. Pike walked the lower level twice a day, morning and afternoon, and she checked her pedometer twice while we talked."),Sy('tamsin',"Have you ever noticed anything strange at the bookstore?"),Sy('pike',"Three weeks ago, early one morning, the inside of that bookstore's window was frosted over. It wasn't even cold out."),CL('Frost inside the shop window')]}
  ],exit:{l:'Go to the shop'}},{t:'set',k:'leftLower'}]),
 /* Scene 3 */
 {t:'bg',id:'shop'},{t:'cal',x:'MON 4:15 PM'},
 N("A tall man in a brown cardigan was waiting for us behind the counter, with his reading glasses hanging from a cord around his neck. He looked at Sloane, then at the rest of us, and then back at Sloane, as if he were checking whether he'd counted right."),
 Sy('pryce',"Dax said you'd be young. He didn't say you'd be this young."),
 Sy('sloane',"We're the After Hours Agency. Our ages are irrelevant."),
 Sy('beck',"It's the results that matter."),
 Sy('pryce',"Augustine Pryce. Come and look at this."),
 N("He led us behind the counter to the glass case. Seven of the little wooden stands inside were empty, and each one still had its price card tucked in front of it."),
 Sy('pryce',"Seven books in three weeks. I lock this case every night, and there are only two keys. One's on my ring, and the spare lives in the register drawer."),
 Sy('rafe',"And the gate by the door?"),
 Sy('pryce',"Every book in this store has a tag in its spine. If one leaves without being paid for, that gate shrieks loud enough to bring security running. It hasn't made a sound."),
 {t:'howto',title:'LOOK CLOSER',x:"Some things don't sparkle. Tap the magnifying glass to look closer, and tap anything that shows up under it."},
 {t:'explore',spots:[
  {id:'case',l:'Glass case',p:[78.6,28],ops:[{t:'inset'},N("The cheapest empty stand had a card that said three hundred dollars, and I stopped reading the cards after that.")]},
  {id:'lock',l:'Case lock',p:[73.6,44.5],need:'Flashlight',ops:[{t:'lazy',f:()=>S.item==='Flashlight'?[N("I shone the flashlight into the keyhole. There were no scratches anywhere around it, so whoever opened it had used a key."),CL('No forced lock')]:[C('You lack the required item.')]}]},
  {id:'pillars',l:'Security pillars',p:[41,55],ops:[{t:'do',fn:()=>S.flags.pillarN=(S.flags.pillarN||0)+1},{t:'lazy',f:PILLARS}]},
  {id:'rare',l:'Ask to see the books',p:[79.5,38],c:()=>!S.flags.sawBooks,ops:[Sy('tamsin',"Can we see the books you have left?"),Sy('pryce',"Look with your eyes, not your fingers."),N("He unlocked the case with the key on his ring and stood beside it while we read."),{t:'ask',hint:'Two rare books are still in the case.',o:[
    {l:'Ghosts I Have Known and Mostly Liked',ops:[{t:'book',title:'Ghosts I Have Known and Mostly Liked',by:'HESTER GREAVES, 1932',x:'"Most ghosts are not frightening. They are simply late, and they know it, and the knowing makes them restless."'}]},
    {l:"The Lamplighter's Almanac",ops:[{t:'book',title:"The Lamplighter's Almanac",by:'1911',x:'"On the longest night of the year, light every lamp on your street, even the broken ones. Somebody may still be walking home."'}]}],doneLabel:'Close the case'},N("I wrote both titles in my notebook, and Rafe copied the titles off the seven empty price cards."),{t:'set',k:'sawBooks'},CL('Titles from the glass case'),{t:'stamp',k:'book'}]},
  {id:'stack',l:'Register stack',p:[78,50.5],c:()=>!S.flags.stamps,ops:[
    Sy('pryce',"And then there's this."),
    N("He took a paperback from the stack by the register and opened it to the inside cover. Somebody had stamped it in purple ink, with a library's due date in neat square letters: S.G. LIBRARY. DUE BACK 3 NOV 2126."),{t:'stamp'},
    Sy('rafe',"That's a hundred years from now."),
    Sy('pryce',"I find a new one every morning, always in a different book. I don't own a stamp like that, and neither does Wren."),
    Sy('pryce',"Everybody in this mall knows what it means when strange things start happening in a shop after hours. Most of us would rather not think about it."),
    N("Sloane didn't say anything, but she touched the Finder on her belt, and I saw Beck notice her do it."),CL('Overdue stamps from S.G. Library'),
    {t:'set',k:'stamps'},
    {t:'ask',hint:'Ask Mr. Pryce.',o:[
     {l:'"Who else could get into the register?"',ops:[Sy('pryce',"Just Wren. She works afternoons and Saturdays."),CL('Spare key in the register')]},
     {l:'"Are the stamps only in the expensive books?"',ops:[Sy('pryce',"No, they're in anything. Cookbooks. A dog-training guide. Last week it was a crossword collection."),N('Rafe wrote something down.'),CL('Stamps in cheap books, thefts in expensive ones'),{t:'stamp',k:'book'}]},
     {l:'"Why did you open a bookstore?"',ops:[Sy('pryce',"I taught eighth grade English for twenty-five years. I always said I'd open a bookstore when I retired. Nobody told me how much rent costs on a dream.")]}],doneLabel:"That's all for now"}]},
  {id:'tape',l:'Tape the stamped books',p:[78,50.5],c:()=>S.flags.stamps&&S.item==='Masking tape'&&!S.flags.taped,ops:[{t:'set',k:'taped'},N('I taped the inside cover of every stamped book on the stack, and Rafe counted them out loud: nine.')]},
  {id:'askkey',l:'Ask Mr. Pryce',p:[84,58],c:()=>S.flags.stamps&&!SHOP_KEY(),ops:[{t:'ask',hint:'Ask Mr. Pryce.',o:[
    {l:'"Who else could get into the register?"',ops:[Sy('pryce',"Just Wren. She works afternoons and Saturdays."),CL('Spare key in the register')]}],doneLabel:"That's all for now"}]},
  {id:'cuff',l:'Under the case',p:[73.5,50],lens:true,ops:[N("Under the glass, something small and gold glinted in the gap beneath the case. It was a cufflink shaped like a tiny open book."),CL('Book-shaped cufflink under the case')]}
 ],exit:{l:'Talk to Mr. Pryce',c:SHOP_DONE}},{t:'set',k:'leftShop'},
 {t:'cutin',w:'sloane',side:'left'},
 Sy('sloane',"Once we take your case, consider it solved. You're just waiting for a result and an invoice."),
 Sy('sloane',"I'll decide after tonight if we're taking the case or not."),
 Sy('pryce',"What happens tonight?"),
 Sy('sloane',"We need to do a little digging to see whether it's our kind of case or not. We'll need to stay after you close."),{t:'clearp'},
 N("Mr. Pryce looked at her for a long moment. Then he took the key for the front gate off his ring and set it on the counter in front of her."),
 Sy('pryce',"I close at nine. Lock up whenever you leave, and don't let Beck near the dog-training guide."),
 Sy('beck',"What? Why me?"),
 /* back at the agency: what the case board says so far, and what the evening is for */
 {t:'bg',id:'agency'},{t:'clearp'},{t:'cal',x:'MON 4:40 PM'},
 N("Back at the agency, Sloane sat down at the head of the table and opened her notebook to a clean page, so the three of us sat down too."),
 Sy('sloane',"We know the case opens with a key, and we know the gate works. What we don't know is what happens in that shop after it closes."),
 Sy('sloane',"So this evening we talk to the people who know that shop best."),
 {t:'howto',title:'CASE BOARD',x:"Every clue you find goes on the Case Board. Tap BOARD at the top of the screen any time to look them over."},
 /* Scene 4 */
 {t:'calflip',bg:'food',d:'MON',b:'EVENING',s:'5:00 PM  /  7:00 PM',cards:['dunmore','wren','abernathy']},
 Sy('sloane',"We split into pairs and meet back at the shop at nine. Pick who you're talking to."),
 {t:'slot',cal:'MON 5:00 PM'},{t:'slot',cal:'MON 7:00 PM'},
 SEQ([{t:'calflip',bg:'food',d:'MON',b:'FREE TIME',s:'8:00 PM'},{t:'bg',id:'food'},{t:'clearp'},{t:'cal',x:'MON 8:00 PM'},
  N("The second interview ended a little before eight, which left almost an hour, and Sloane said we could spend it however we liked as long as we were back at the shop by nine."),
  Sy('sloane',"I have invoices to send at the agency. Don't make me come looking for you."),
  /* Hollis at the pretzel stand, only once Tamsin has met Mr. Abernathy and has a reason to ask about him */
  IF(()=>(S.met||[]).includes('abernathy'),[{t:'explore',hint:'Tap a sparkle, or spend the hour.',spots:[
   {id:'hollis',l:'Pretzel stand',p:[50,45],ops:[N("Hollis was working the pretzel stand alone, and he had a pretzel bagged for Beck before Beck got to the counter."),Sy('tamsin',"Have you ever seen an old man in a bow tie around here?"),Sy('hollis',"Every Saturday, before the stores open. He says he's walking for his knees, but he goes straight downstairs.")]}
  ],exit:{l:'Spend the hour'}}]),
  {t:'choice',o:[
   {l:'Late games at the Quarter Moon',ops:[{t:'bg',id:'arcade'},{t:'clearp'},
     N("The Quarter Moon's orange sign was the brightest thing on the second level, and every machine inside was lit and running at once, with a line at the prize counter that reached halfway to the door."),
     Sy('odell',"The After Hours Agency! Put your money away. Tonight it's on me."),{t:'stamp',k:'nerve'},
     {t:'explore',hint:'Tap a sparkle to look around the arcade.',spots:[
      {id:'rally',l:'Hearse Rally',p:[59,48],ops:[N("Hearse Rally had a line four kids deep, and Beck got into it as if he'd been waiting all week, which he probably had.")]},
      {id:'claw',l:'Claw machine',p:[15,55],c:()=>!S.flags.spider2,ops:[{t:'claw'},
       IF(()=>S.flags.clawWin,[{t:'pic',img:'ft_ch1_arcade'},N("Mr. Odell had the whole arcade on free play, so I pressed START and held my breath through the whole grab, and the claw came up holding a purple rubber spider exactly like the one in my pocket."),{t:'stamp',k:'nerve'}],
        [N("After my third miss, Beck took a turn and pulled the spider out on his first grab."),Sy('beck',"Here. It still counts.")]),
       Sy('rafe',"Now you have two."),Sy('beck',"That means we're set next time we bring someone on."),{t:'set',k:'spider2'},C('Got another Rubber Spider.')]},
      {id:'nightbell',l:'Nightbell',p:[34,50],ops:[N("Nightbell stood by the door, plugged in and lit up, and the pale face in the castle window was only paint now."),Sy('odell',"Best earner in the place since you kids were here. I still don't want to know what you did to it.")]}
     ],exit:{l:'Head back to the shop'}}]},
   {l:'Hide-and-seek in the parking deck',ops:[{t:'pic',img:'ft_ch1_deck'},{t:'choice',o:[
     {l:'Behind a minivan',ops:[N("Beck counted to fifty against a concrete pillar on the top level of the parking deck, and I hid behind a minivan until he'd walked right past me...twice."),{t:'stamp',k:'sneak'}]},
     {l:'In the stairwell',ops:[N("I hid in the stairwell, and Beck found me in about four seconds, because I let the door bang shut behind me."),N("He made me count next, and I let him win."),BD('beck')]}]}]},
   {l:'Run home to eat with Mom',ops:[{t:'pic',img:'ft_ch1_mom'},N("Mom was eating standing up at the kitchen counter with her car keys already in her hand, because her shift started at nine, and she still asked me three questions about the bookstore before she left."),N("When I told her the owner kept his best books locked in a glass case and still lost seven of them, she said anybody who loved books that much must be having an awful month."),
     N("At the door she turned around and asked if I was being careful."),
     {t:'choice',o:[{l:'"Always."',ops:[N("She gave me a look that meant she knew better, and kissed the top of my head anyway.")]},
      {l:'"Mostly."',ops:[N("She laughed, which I didn't expect, and said mostly was the most honest answer she'd gotten all week.")]}]},{t:'stamp',k:'read'}]}]},
  {t:'cal',x:'MON 9:00 PM'}]),{t:'calflip',bg:'shopnight',d:'9:00',b:'CLOSING TIME',s:'The mall goes dark.',dark:true},
 /* Scene 5 */
 {t:'bg',id:'shopnight'},{t:'cal',x:'MON 9:05 PM'},
 N("Mr. Pryce walked off toward the escalators, and Sloane locked the front gate behind him. The shop got so quiet that I could hear the fountain upstairs."),
 N("We sat on the floor between Mystery and Travel, where nobody walking past the window could see us. Sloane held the Finder in her open palm, and the black needle drifted a little to the left and back, the way it always moved when a portal was close but not yet open."),
 SEQ([IF(has('Granola bars'),[Sy('beck',"I've eaten four."),Sy('sloane',"Then if we go anywhere tonight, you're walking in the back.")]),
  IF(cqHas,[N("Rafe laid our clues out on the carpet as index cards, one clue to a card, and then everybody took a turn asking me a question the cards could answer."),
   {t:'howto',title:'CARD QUESTIONS',x:"A friend asks a question about the case. Pick the card that answers it. A right answer raises your bond with that friend. A wrong card is taken away, and you get one more try."},{t:'lazy',f:()=>CQ(0)}])]),
 {t:'explore',hint:'Tap a sparkle, or keep waiting.',spots:[
  {id:'case',l:'Glass case',p:[78.6,28],ops:[{t:'inset'},N("Nothing new was missing. All of tonight's empty stands were the same seven from this afternoon."),N("I tried the little glass door anyway. It was locked, and so was the register drawer with the spare key in it.")]},
  {id:'stack',l:'Register stack',p:[78,50.5],ops:[IF(()=>S.flags.taped,[N("Nine stamped books, the same as this afternoon. Every taped cover is still taped, so nobody has swapped the stack."),CL('Taped stack untouched')],[N("Nine stamped books, the same as this afternoon.")]),CL('No new stamps on the stack')]},
  {id:'door',l:'Staff closet door',p:[68.6,42.5],ops:[N("The STAFF ONLY door at the back opened onto a supply closet with a mop, a bucket, and two boxes of receipt paper, and there was nothing strange about any of it.")]},
  {id:'ink',l:'Bottom of the door',p:[66.5,54],lens:true,ops:[N("Down at the bottom of the closet door, where the paint met the carpet, there was a smudge of purple ink no bigger than a thumbprint."),CL('Purple ink at the closet door')]},
  {id:'rain',l:'Register stack',p:[80,48],lens:true,ops:[N("Under the glass, the purple ink on the top book still had a faint shine, and it smelled like rain, even though it hadn't rained in Westhaven all week."),CL('The stamps smell like rain')]}
 ],exit:{l:'Keep waiting'}},
 /* the stakeout: keeping watch in pairs, with whoever Tamsin picks */
 {t:'cal',x:'MON 9:55 PM'},
 N("Nothing happened for a long time, so we kept watch in pairs, and I got to pick who I sat with."),
 {t:'choice',o:[
  {l:'Sit with Sloane',ops:[N("Sloane sat with her back to the register and the Finder in her open hand, watching the needle instead of the door."),Sy('tamsin',"Do you ever get scared before a crossing?"),Sy('sloane',"Every time. I never know what we're going to turn into whenever we go through a portal."),N("She didn't look up from the needle, and I didn't ask anything else, but she moved over so I could see it too."),BD('sloane')]},
  {l:'Sit with Beck',ops:[N("Beck was texting his mom with both thumbs, fast, the way he did when he wanted it over with."),Sy('beck',"I told her I'm sleeping over at Rafe's. I used Sloane's last time, so I can't use it again."),N("He said it like it didn't bother him, but he read the text twice with his thumb hovering over SEND."),BD('beck')]},
  {l:'Sit with Rafe',ops:[N("Rafe was drawing by the lamp on the counter, and he tilted his sketchbook toward me without saying anything. It was the four of us on the floor, the way we were right then."),Sy('tamsin',"Why draw us?"),Sy('rafe',"I like having proof we were all here."),N("He went back to drawing, and I watched him add more details while we waited."),BD('rafe')]}]},
 {t:'cal',x:'MON 10:12 PM'},SEQ([{t:'set',k:'atlas'},{t:'do',fn:()=>clearBox()},PAN(.7)]),{t:'thunk'},{t:'clearp'},
 N("A road atlas lay open on the counter where no one had left it. There was a fresh purple stamp on the inside cover, still shining wet, and nobody was holding the stamp."),
 Sy('rafe',"It's still wet."),
 {t:'choice',o:[
  {l:'Take a Polaroid of the stamp.',ops:[{t:'polaroid'},N('The photo slid out of the camera and slowly developed.'),CL('Photo of a stamp made with no one there'),Sy('sloane',"Good. Keep that."),BD('sloane')]},
  {l:'Touch the ink.',ops:[Sy('rafe',"Don't!"),{t:'ink'},N("It was too late. The ink smudged onto my fingertip."),N('Rafe handed me a tissue from his jacket pocket.'),BD('rafe'),BDN('sloane')]}]},
 Sy('sloane',"Okay. Where are the books going?"),{t:'lazy',f:DEDUCE},
 N("Then the Finder's needle swung all the way around and pointed at the back of the shop, and it held there and didn't move again."),
 SEQ([{t:'set',k:'doorLine'},PAN(.69)]),
 SEQ([N("Under the staff closet door, a line of light had come on, the only light in the whole room."),
  N("The shop got cold all at once, and Beck pulled his hands up into his sleeves.")]),
 Sy('sloane',"Looks like we have a case."),
 N("She took out her notebook and wrote in it, and then she held out her hand, palm up, to each of us in turn."),
 Sy('beck',"Phones. I know, I know."),{t:'set',k:'phones'},
 N("We stacked our phones on Mr. Pryce's counter, next to the road atlas. Beck put his down last and patted it once, like he was saying goodbye to a dog."),
 Sy('sloane',"We go through together, and we come back together."),
 {t:'set',k:'doorFull'},
 N("She held the Finder up to the line of light under the door, and the light ran up and around the whole door frame."),
 /* Scene 6 */
 {t:'cross'},{t:'bg',id:'hall'},{t:'stamp',k:'nerve'},{t:'cal',x:'???'},
 {t:'set',k:'opened'},
 {t:'bg',id:'hall'},
 N("The door opened onto a long stone hallway lit by lamps in iron cages. The lockers along one wall had deep scratches in them, the kind a key couldn't make, and the portraits on the other wall were of pale, unsmiling women in old-fashioned dresses."),
 N("A tall stained-glass window at the end of the hall glowed purple through the rain, and when I walked toward it, a girl in the glass walked toward me."),
 {t:'pic',img:'ch1_mirror'},
 N("She was wearing a black school blazer I'd never seen before, with a crest on the pocket from a school I'd never been to, and she moved when I moved, so I knew she was me, even though nothing else about her looked anything like the girl who'd walked into Long Overdue Books that afternoon."),
 N("Down the hall, Beck was throwing up into a trash can, because he'd forgotten rule thirteen again, the same way he forgot it on most of our crossings."),
 {t:'end'}
];
CHAPTERS[1]=SCRIPT;
