/* Chapter Two: Transfer Students. Approved script, word for word.
   CONTENTS (search for the dashed headings)
     meeting someone
     Pip's questions and the deduction
     the shop at night and the recap
     Card Questions
     clue counts
     the script */
/* ---------- meeting someone ---------- */
/* MEET(w, line): a narration line that brings a character on screen. Their name card shows with that line
   if the player hasn't heard them speak yet; otherwise only their picture is up (set by the cutin before it). */
const MEET=(w,line)=>Object.assign(line,{meet:w});
{
  const ex=exec;
  exec=function(op,frame){
    const r=ex(op,frame);
    if(op&&op.meet){
      S.seenN=S.seenN||[];
      if(!S.seenN.includes(op.meet)){
        S.seenN.push(op.meet);
        const cs=panelEl.querySelector('.cutin');
        showCard('ncard'+(cs&&cs.classList.contains('right')?' r':''),(CARDN[op.meet]||NAMES[op.meet])+(TAG[op.meet]?`<small>${TAG[op.meet]}</small>`:''));
      }
    }
    return r;
  };
}
/* ---------- Pip's questions and the deduction ---------- */
/* questions for Pip in his room; the last one only shows if Tamsin caught him talking to the jars (Read People) */
const PIPQ=lied=>[
 {l:'"When did your glow start going out?"',ops:[Sy('pip',"Last Thursday. I remember because it was library day, and I couldn't see the shelves on the way back."),CL("Pip's fading started on library day")]},
 {l:'"What happens on library day?"',ops:[Sy('pip',"Every first-year gets one book. Madame Ossaline stamps it, and she stamps you if you try to take two."),BD('pip')]},
 {l:'"Has anybody else been in your room?"',ops:[Sy('pip',"Just Ottoline, for room checks. She never looks under the bed, though. She says it's beneath her.")]},
 ...(lied?[{l:'"You said you were at dinner. Were you?"',ops:[N("Pip's glow went out and came back."),Sy('pip',"I was in the library. After hours. Don't tell Ottoline."),CL('Pip was in the library after hours'),{t:'stamp',k:'read'}]}]:[])];
/* the deduction at the end of the chapter, built like Chapter One's: two wrong answers a teammate rules out, then prove it with a clue */
const DEDUCE2=()=>[{t:'choice',o:[
  {l:'"We brought it in on our shoes."',ops:[{t:'do',fn:()=>S.dmiss2=1},Sy('beck',"It was under his bed before we ever got here."),{t:'lazy',f:DEDUCE2}]},
  {l:'"Ottoline put it there."',ops:[{t:'do',fn:()=>S.dmiss2=1},Sy('rafe',"She'd have written it down first."),{t:'lazy',f:DEDUCE2}]},
  {l:'"Pip brought it up here himself."',ops:[Sy('sloane',"Prove it."),{t:'lazy',f:PROVE2}]}]}];
/* the library tape (only with the masking tape packed) also proves Pip went to the library after hours */
const PROOF2=new Set(["Pip's fading started on library day",'Pip was in the library after hours','Library tape torn by morning']);
/* Sloane's proof pick shows 4 of this chapter's clues: the proving ones the player has, plus wrong ones, in Case Board order */
const PROOF2_WRONG=["Long Overdue price sticker in Pip's room",'Pip started fading before we arrived','A student woke up with a shadow','The school library stamps everything','Cold air at the attic stairs'];
const prove2Cards=()=>{const have=chClues(2),right=have.filter(c=>PROOF2.has(c)),wrong=[...PROOF2_WRONG,...have].filter((c,i,a)=>a.indexOf(c)===i&&have.includes(c)&&!PROOF2.has(c)).slice(0,Math.max(0,4-right.length)),pick=[...right,...wrong];return CH_CLUES[2].filter(c=>pick.includes(c))};
const PROVE2=()=>[{t:'choice',hint:'Pick a clue from the Case Board.',o:prove2Cards().map(c=>({l:c,ops:PROOF2.has(c)?[Sy('sloane',"He picked it up in the library and carried it up here. Whatever's happening to our books, Pip has seen it."),{t:'aha'},IF(()=>!S.dmiss2,[BD('sloane')]),Sy('beck',"So we go to the library."),Sy('sloane',"After hours. Like Pip.")]:[{t:'do',fn:()=>S.dmiss2=1},Sy('sloane',"That's true, but it doesn't prove anything."),{t:'lazy',f:PROVE2}]}))}];
/* "That's all for now" only shows once the first question has been asked, so every player leaves with a clue that proves the deduction */
const PIPASK=lied=>({t:'ask',hint:'Ask Pip.',o:PIPQ(lied),get doneLabel(){return this.asked&&this.asked.has('"When did your glow start going out?"')?"That's all for now":null}});
/* ---------- the shop at night and the recap ---------- */
/* the shop at night in Chapter Two: the closet light, the phones, and the atlas are set for each scene, whichever way the chapter started */
const SHOPF=f=>({t:'do',fn:()=>Object.assign(S.flags,f)});
/* the recap shown before the chapter title when Chapter Two is started from Chapter Select */
const RECAP2=[SHOPF({atlas:true,phones:true,doorLine:true,doorFull:true}),{t:'bg',id:'shopnight'},PAN(.69),{t:'cal',x:'MON ???'},
 N("Somebody had been stealing rare books from Long Overdue Books, and the cheap ones left behind kept turning up stamped with due dates from a library called S.G. Library."),
 N("Then I watched a purple stamp appear on the road atlas with nobody holding it, and after closing, the Finder led us to the closet door at the back of the shop."),
 N("We stepped through it and came out on the other side, at Saint Gruesome's Academy.")];
/* ---------- Card Questions ---------- */
/* Card Questions on Wednesday afternoon, built like Chapter One's (CQPICK and the wrong-card rules are shared) */
const QS2=[
 {w:'sloane',q:"Where have we seen a stamp like ours at Saint Gruesome's?",a:'The school library stamps everything',ops:[Sy('sloane',"Then that's where we start looking.")],rw:[BD('sloane')]},
 {w:'beck',q:"Did the fading start because we showed up?",a:'Pip started fading before we arrived',ops:[Sy('beck',"Good. I didn't want it to be our fault.")],rw:[BD('beck')]},
 {w:'rafe',q:"What else is wrong at that school, besides the fading?",a:'Cold air at the attic stairs',ops:[Sy('rafe',"Pip walked around it like he's done it a hundred times. Whatever it is, it's been there a while.")],rw:[BD('rafe')]}];
const cq2Cards=(i,x)=>{const mine=CH_CLUES[2].filter(c=>S.clues.includes(c)&&c!==x.a),k=mine.length?(i*2)%mine.length:0,wrong=[...mine.slice(k),...mine.slice(0,k)].slice(0,2);return CH_CLUES[2].filter(c=>c===x.a||wrong.includes(c))};
function CQ2(i){while(i<QS2.length&&!S.clues.includes(QS2[i].a))i++;if(i>=QS2.length)return[];const x=QS2[i];return[Sy(x.w,x.q),...CQ2PICK(i,cq2Cards(i,x),1)]}
function CQ2PICK(i,cards,tryN){const x=QS2[i];return[{t:'choice',hint:'Pick the card that answers it.',o:cards.map(c=>({l:c,ops:[{t:'lazy',f:()=>{
  if(c===x.a)return[...x.ops,...x.rw,{t:'lazy',f:()=>CQ2(i+1)}];
  if(tryN===1)return[Sy(x.w,CQ_WRONG),...CQ2PICK(i,cards.filter(y=>y!==c),2)];
  return[Sy(x.w,CQ_WRONG),...x.ops,{t:'lazy',f:()=>CQ2(i+1)}]}}]}))}]}
/* ---------- clue counts ---------- */
/* the library tape is Chapter Two's last clue, found only with the masking tape packed */
CH_CLUES[2].push('Library tape torn by morning');
/* Chapter Two's report and Case Board count what this playthrough could find: the library tape needs the masking tape,
   and Pip only admits the library visit to a player with Read People */
function ch2Possible(){
 const out=new Set();
 if(S.item!=='Masking tape')out.add('Library tape torn by morning');
 if(!(((S.skills||{}).read||0)>0))out.add('Pip was in the library after hours');
 return CH_CLUES[2].filter(c=>!out.has(c)||S.clues.includes(c)).length;
}
CH_POSSIBLE[2]=ch2Possible;
/* ---------- the script ---------- */
const SCRIPT2=[
 /* Scene 1: the hallway */
 {t:'monster'},{t:'chtitle',n:'CHAPTER TWO',title:'Transfer Students'},{t:'bg',id:'hall'},{t:'cal',x:'MON ???'},{t:'daystart'},
 N("Behind me, Beck was turning in a slow circle in the middle of the hall, trying to get a look at the golden tail poking out from under his blazer, and every time he turned, it swung out of sight again."),
 Sy('beck',"Tamsin. I have a tail."),
 Sy('rafe',"You have two sets of ears, too. And one is kind of adorable."),
 N("Beck slapped both hands on top of his head and found them there, tall and pointed and covered in the same sandy fur as his hair."),
 N("Rafe touched the two short horns curling out of his own hair, very carefully, the way you'd press on a bruise to see if it still hurt."),
 N("A pair of black wings had grown out of the back of Sloane's blazer, and the tips hung almost to her knees."),
 N("Dark feathers had grown along the back of Sloane's neck and out from under her sleeves, but she didn't reach for them. She was watching the Finder in her palm, and its needle pointed back the way we'd come."),
 Sy('sloane',"We stay together, we don't talk to anybody we don't have to, and we're back through that door by eleven."),
 {t:'choice',o:[
  {l:'"What if somebody asks who we are?"',ops:[Sy('sloane',"Then I'll answer. You just nod and agree."),BD('sloane')]},
  {l:'"Can I see the tail?"',ops:[Sy('beck',"No. Maybe. Give me a minute, I almost got it."),BD('beck')]},
  {l:'Look at my own hands.',ops:[N("My hands had turned a pale, mossy green, and when I lifted one toward my hair, something in my hair lifted its head to meet it."),Sy('rafe',"I think they like you."),BD('rafe')]}]},
 N("Footsteps came down the hall toward us, slow and even, and a tall woman in a high-collared black dress stepped out of the lamplight with a ledger tucked under one arm."),
 Sy('gloam',"There you are. The coach from Bogwillow was due at sundown."),
 N("She ran one long finger down a page of the ledger and tapped the bottom of it four times, once for each of us."),
 Sy('gloam',"Four transfer students and not one of you thought to send a bat ahead to say you'd be late."),
 Sy('sloane',"The roads were bad."),
 Sy('gloam',"The roads are always bad. That's why we ask for the bat."),
 Sy('gloam',"I'm Headmistress Gloam. Classes run from dusk until dawn, and Saint Gruesome's Academy expects you at every one of them."),
 {t:'choice',o:[
  {l:'"We\'re very glad to be here, Headmistress."',ops:[Sy('gloam',"Good manners. Bogwillow has improved."),{t:'stamp',k:'manners'}]},
  {l:'Let Sloane do the talking.',ops:[N("Sloane nodded for all four of us, and the headmistress seemed to find that perfectly normal.")]},
  {l:'"What happens if we miss one?"',ops:[Sy('gloam',"Nobody has, in one hundred years. I'd hate for you to be the first."),{t:'stamp',k:'nerve'}]}]},
 Sy('gloam',"Miss Murk will take you to the east dorm and give you your schedules."),
 /* Scene 2: the prefect */
 N("The headmistress walked off without waiting for an answer, and each lamp along the wall dimmed as she passed it and brightened again behind her."),
 N("A girl a few years older than us came around the corner a minute later with a clipboard against her chest, leaving small wet footprints on the stone. Her hair hung in dark green ropes, and the air around her smelled like a pond in August."),
 Sy('ottoline',"Bogwillow sent four? My list says three."),{t:'set',k:'metOtto'},
 Sy('sloane',"Your list is wrong."),
 N("Ottoline looked at Sloane for a long moment, then wrote something on her clipboard."),
 Sy('ottoline',"Names."),
 Sy('sloane',"Sloane. That's Beck, Rafe, and Tamsin."),
 N("Ottoline's eyes stopped on me, then on my hair, and stayed there."),
 Sy('ottoline',"We haven't had a gorgon since I was a first-year. She turned the whole debate team to stone at the spring social."),
 Sy('beck',"On purpose?"),
 Sy('ottoline',"Nobody ever found out."),
 {t:'howto',title:'SUSPICION',x:"Ottoline doesn't trust the new transfers. Slip up at Saint Gruesome's and the suspicion meter fills. If it ever fills all the way, you're caught."},{t:'meter'},
 Sy('ottoline',"So what do they teach first-years at Bogwillow?"),
 {t:'choice',o:[
  {l:'"The usual."',ops:[Sy('ottoline',"There's no usual at Bogwillow. That's the whole point of Bogwillow."),{t:'sus'}]},
  {l:'"How to answer questions from prefects."',ops:[Sy('ottoline',"Funny."),N("She wrote something else down, but she didn't ask again."),{t:'stamp',k:'nerve'}]},
  {l:'"We spent most of the year on manners."',ops:[Sy('ottoline',"It shows. Bogwillow usually sends us biters."),{t:'stamp',k:'manners'}]}]},
 {t:'bg',id:'dorm'},
 N("She walked us to the end of a long corridor, to a door with EAST DORM, FIRST YEARS painted across it in flaking gold, handed each of us a folded schedule, and told us classes started at dusk tomorrow night."),
 {t:'got',k:'schedule',x:'Schedule'},
 Sy('ottoline',"Don't be late, runts."),
 N("Then she left, and her wet footprints dried off the stone one at a time."),
 {t:'explore',auto:true,hint:'Tap a sparkle to look around the dorm.',spots:[
  {id:'beds',l:'Four beds',p:[22,68],c:()=>!S.flags.dBeds,ops:[N("They were already made up with black sheets and a folded towel on every pillow, which meant somebody really had been expecting us."),{t:'set',k:'dBeds'}]},
  {id:'sched',l:'Chest',p:[37,80],c:()=>!S.flags.dSched,ops:[N("The only thing on the chest at the end of my bed was a copy of my class schedule: Monster Manners, History of Haunting, Defense Against Humans, and then just the word LUNCH, underlined twice."),{t:'set',k:'dSched'}]},
  {id:'win',l:'The window',p:[56,40],c:()=>!S.flags.dWin,ops:[N("The rain had stopped, and the grounds ran down to a black lake with the moon in it. While I watched, something big turned over under the water and sent slow rings out to the edges."),{t:'set',k:'dWin'}]}
 ],exit:{l:'',c:()=>false}},
 N("We sat on the ends of our beds to wait for the halls to go quiet, and none of us wanted to be the first to fall asleep at a monster school."),
 {t:'bell'},{t:'bg',id:'dorm_dawn'},
 N("Somewhere below us a bell rang, slow and deep, and the window behind me had started to turn gray. Sloane was already holding the door open, and we ran the whole way back to the closet."),
 {t:'monster',on:false},{t:'cal',x:'MON 10:58 PM'},SEQ([SHOPF({doorLine:false,doorFull:false,atlas:true,phones:true}),{t:'bg',id:'shopnight'},PAN(.72)]),
 N("We came back through the closet door into Long Overdue Books wearing our own clothes again, and Beck checked behind himself twice anyway. Our phones were still stacked on the counter next to the road atlas."),
 N("A whole night had gone by at Saint Gruesome's, but when I picked my phone up off the counter, it said we'd been gone less than an hour."),
 N("I reached into my pocket for the schedule, and it was gone."),
 {t:'lose',items:[{k:'schedule',x:'Schedule'}]},
 /* Scene 3: Tuesday afternoon */
 SEQ([SHOPF({atlas:false,phones:false}),{t:'calflip',bg:'agency',d:'TUE',b:'FREE TIME',s:'3:40 PM'}]),{t:'bg',id:'agency'},{t:'clearp'},{t:'cal',x:'TUE 3:40 PM'},{t:'daystart'},
 N("Rafe kept pinning drawings to the cork board that had nothing to do with the case, and Sloane had already made him take them down twice."),
 Sy('sloane',"We go back tonight after Mr. Pryce closes. Until then, do whatever you want, as long as it isn't hotdog-related."),
 {t:'choice',o:[
  {l:'Help Beck sort his case notes',ops:[{t:'pic',img:'ft_ch2_beck'},N("Beck had written down every word Ottoline said last night, including the ones she'd mumbled, and he wanted my help deciding which ones were insults."),Sy('beck',"'Runts.' It's the way she says it."),BD('beck')]},
  {l:'Go with Rafe to Second Printing Comics',ops:[{t:'bg',id:'comics'},{t:'pic',img:'ft_ch2_rafe'},N("Rafe spent the whole hour flipping through a box of old monster comics in the back, and every few pages he held one up next to my face to compare."),Sy('rafe',"Your snake things are cooler."),Sy('dax',"Put those back in order when you're done."),BD('rafe')]},
  {l:'Walk with Sloane to pay the rent',ops:[{t:'bg',id:'comics'},{t:'pic',img:'ft_ch2_sloane'},N("Sloane counted twenty dollars in ones and fives onto Dax's counter, and Dax didn't count it again after her."),Sy('dax',"Same time next month."),Sy('sloane',"Same time next month."),BD('sloane')]},
  {l:'Help out at Long Overdue Books',ops:[{t:'bg',id:'shop'},{t:'pic',img:'ft_ch2_shop'},N("Mr. Pryce let me shelve a box of used paperbacks while he went over the receipts at the register, and he only had to correct me twice."),Sy('pryce',"Alphabetical by author, Tamsin. Not by how much you like the cover."),{t:'stamp',k:'book'}]}]},
 /* Scene 4: Tuesday night */
 SEQ([SHOPF({doorLine:true,doorFull:false}),{t:'bg',id:'shopnight'},PAN(.69)]),{t:'clearp'},{t:'cal',x:'TUE 10:10 PM'},
 N("Mr. Pryce closed at nine, and we waited on the floor between Mystery and Travel until a little after ten, when the Finder's needle swung around and the line of blue light came on under the closet door."),
 {t:'qcross'},{t:'calflip',bg:'class',d:'TUE',b:'PORTAL NIGHT',s:'DUSK'},{t:'bg',id:'classroom'},{t:'clearp'},{t:'cal',x:'TUE · DUSK'},
 N("Monster Manners was taught by Professor Linen, a very old mummy who spoke so quietly that the whole class leaned forward to hear him. By the end of the first ten minutes, I'd learned that you never shake hands with a werewolf during a full moon, and you always let a ghost go through a door first, especially when the door is closed."),
 N("The boy at the desk next to mine gave off a soft blue-white glow, about as bright as a night-light, and every so often it flickered out and came back a second later."),
 Sy('pip',"You're the Bogwillow four! I'm Pip. Nobody asked me to show you around, so I'm volunteering."),{t:'set',k:'metPip'},
 Sy('linen',"Turn to the student beside you and greet them properly."),
 N("Pip turned in his chair to face me."),
 {t:'choice',o:[
  {l:'Bow.',ops:[Sy('pip',"That's for vampires, but I'll take it."),{t:'sus'}]},
  {l:'Hold out an open hand and wait.',ops:[N("Pip drifted up out of his chair and hovered over my palm for a second, and it felt like holding my hand over a warm mug."),Sy('pip',"You know wisp manners!"),{t:'stamp',k:'manners'}]},
  {l:'Hiss politely.',ops:[N("Three students in the next row turned around to stare at me."),{t:'sus'}]}]},
 {t:'explore',hint:'Tap a sparkle to look around the classroom.',spots:[
  {id:'board',l:'Chalkboard',p:[55,30],ops:[N("Professor Linen had written the day's lesson on the board in letters so faded that I had to squint to read them.")]},
  {id:'cup',l:'Teacup',p:[52,51],ops:[N("Every time Professor Linen passed the teacup on his desk, he dipped the loose end of one bandage into it and tucked it back in.")]}
 ],exit:{l:'Head out to the hall'}},
 {t:'bg',id:'hall'},{t:'clearp'},{t:'cutin2',l:'pip',r:'ottoline'},
 N("Ottoline was waiting outside the classroom door with her clipboard."),
 Sy('ottoline',"Your beds weren't slept in last night."),
 Sy('pip',"Bogwillow kids always sleep on the roof their first night. Everybody knows that."),
 Sy('ottoline',"Nobody knows that."),
 Sy('pip',"Well, now you do."),
 N("Ottoline wrote something down and walked away, and Pip's glow came back a little brighter than before."),{t:'clearp'},
 {t:'explore',hint:'Tap a sparkle to look around with Pip.',spots:[
  {id:'lib',l:'Library doors',p:[47,60],ops:[N("From behind the library doors came a slow, steady thunk, a pause, and another thunk."),{t:'cutin',w:'pip'},Sy('pip',"That's Madame Ossaline. She stamps everything that lands on her desk. She stamped me once."),N("Sloane's hand went to the Finder on her belt."),CL('The school library stamps everything'),{t:'set',k:'tLib'},{t:'clearp'}]},
  {id:'caf',l:'Cafeteria',p:[61,47],ops:[N("Two older girls at the end of a long table had their heads together, and the taller one was saying that her roommate had woken up with a shadow, a real one, that followed her around all day."),CL('A student woke up with a shadow'),IF(()=>!S.flags.tCaf,[{t:'set',k:'tCaf'},{t:'stamp',k:'read'}])]},
  {id:'trophy',l:'Trophy case',p:[14,50],ops:[N("The cups were for things like Loudest Howl, Best Lurking, and Most Improved Haunting. Somebody had polished all of them except one.")]},
  {id:'attic',l:'Attic stairs',p:[86,70],ops:[N("The air at the bottom of the attic stairs was so cold that my breath came out in a cloud. Pip steered around it without looking, the way you'd step around a crack in the sidewalk."),CL('Cold air at the attic stairs'),{t:'set',k:'tStairs'}]},
  {id:'portraits',l:'Portraits',p:[90,30],ops:[N("The portraits along the hall were of past headmistresses, and every one of them had Headmistress Gloam's eyes.")]},
  {id:'lockers',l:'Lockers',p:[32,45],ops:[N("Deep claw marks ran across the locker doors in sets of three and four, and Pip said the werewolf seniors made them on purpose, for luck.")]}
 ],exit:{l:'Keep walking',c:()=>S.flags.tLib&&S.flags.tStairs}},
 {t:'cutin',w:'pip'},N("We were halfway down the east stairs when Pip's glow went out completely, and for a few seconds the only light on the landing came from the lamps below us."),
 Sy('pip',"Sorry. It's been doing that."),
 Sy('beck',"Doing what?"),
 Sy('pip',"Going out. It started last week. It usually comes back."),
 CL('Pip started fading before we arrived'),
 Sy('pip',"Everybody's saying something's making monsters fade. Bart says it's a curse, but Bart says a lot of things."),N("Beck tucked his hair behind one of his human ears, and Pip's glow dipped."),Sy('pip',"Sorry. With all that hair, I didn't realize one of you was afflicted."),
 {t:'choice',o:[
  {l:'"Does it hurt?"',ops:[Sy('pip',"No. It's just embarrassing. Wisps are supposed to be the ones who light the way."),BD('pip')]},
  {l:'"Who\'s Bart?"',ops:[Sy('pip',"Second floor. Vampire. You'll hear him before you see him."),BD('pip')]},
  {l:'"Maybe you need more sleep."',ops:[Sy('pip',"Wisps don't sleep. We just sort of dim.")]}]},
 {t:'clearp'},{t:'bell'},
 N("The dawn bell rang while we were still on the stairs, and Sloane didn't have to say anything."),
 IF(()=>S.item==='Masking tape',[N("The library doors were the last thing we passed on the way to the closet, so I pressed a strip of masking tape across the gap between them, down low where nobody would look."),{t:'set',k:'libTaped'}]),
 {t:'monster',on:false},SEQ([SHOPF({doorLine:false,doorFull:false}),{t:'bg',id:'shopnight'}]),{t:'clearp'},{t:'cal',x:'TUE 10:58 PM'},
 /* Scene 5: Wednesday */
 {t:'calflip',bg:'agency',d:'WED',s:'3:45 PM'},{t:'bg',id:'agency'},{t:'clearp'},{t:'cal',x:'WED 3:45 PM'},{t:'daystart'},
 {t:'pic',img:'pip_sketch'},N("Rafe had drawn Pip from memory on the back of a pizza menu, and he'd shaded the glow so lightly that I had to tilt the menu toward the window to see it."),N("The longer I looked at it, the more Pip looked a little like Beck."),
 Sy('beck',"So we're investigating a monster school now."),
 Sy('sloane',"We're investigating a bookstore. The monster school is just where the clues are."),
 IF(()=>QS2.some(x=>S.clues.includes(x.a)),[{t:'howto',title:'CARD QUESTIONS',x:"A friend asks a question about the case. Pick the card that answers it. A right answer raises your bond with that friend. A wrong card is taken away, and you get one more try."},{t:'lazy',f:()=>CQ2(0)}]),
 {t:'bg',id:'shop'},{t:'clearp'},{t:'cal',x:'WED 4:00 PM'},{t:'cutin',w:'wren'},
 IF(()=>(S.met||[]).includes('wren'),[MEET('wren',N("Wren was behind the register with a pencil between her teeth, pricing a box of used paperbacks, and she took the pencil out to say hi."))],[MEET('wren',N("Mr. Pryce was out, so the girl at the register had to be Wren, the one who worked afternoons and Saturdays.")),{t:'do',fn:()=>{S.met=S.met||[];S.met.push('wren')}}]),
 {t:'ask',hint:'Ask Wren.',o:[
  {l:'"How\'s Mr. Pryce holding up?"',ops:[Sy('wren',"He keeps saying he's fine. He goes over the receipts three times a night, like the numbers might change if he looks at them long enough.")]},
  {l:'"What would you do if the shop closed?"',ops:[Sy('wren',"Find out who bought it and ask them to keep me. It's the only bookstore in Westhaven."),BD('wren')]},
  {l:'"Have you found any more stamps?"',ops:[Sy('wren',"One this morning, in a book about knots. Mr. Pryce made me put it on the stack with the others.")]}],doneLabel:'Wrap up'},
 {t:'bg',id:'comics'},{t:'clearp'},{t:'cal',x:'WED 4:30 PM'},{t:'cutin',w:'dax'},
 MEET('dax',N("Dax was taping a HALF OFF sign to the inside of his window.")),
 Sy('dax',"I've been in this mall twenty years. Every shop that's ever had a light under a door either got better or got gone."),{t:'set',k:'metDax'},
 N("Every grown-up in the mall had seen a line of blue light under a door at least once, but without a Finder, none of them could ever open one. When a shop with a light like that didn't have us, sooner or later it closed for good."),
 /* Wednesday evening: free time, then the stakeout at closing (the mini-game is in js/systems/stakeout.js) */
 {t:'calflip',bg:'food',d:'WED',b:'FREE TIME',s:'6:00 PM'},{t:'bg',id:'food'},{t:'clearp'},{t:'cal',x:'WED 6:00 PM'},
 {t:'choice',o:[
  {l:'Eat dinner with Beck at the food court',ops:[{t:'pic',img:'ft_ch2_eve_beck'},N("Beck ordered two corn dogs and a slushie, then spent the whole meal explaining why corn dogs didn't count as hotdogs."),BD('beck')]},
  {l:'Watch the sun go down with Rafe',ops:[{t:'pic',img:'ft_ch2_eve_rafe'},N("Rafe sat on the wall at the top of the parking deck and sketched the sun going down behind the water tower, and he let me shade in the sky."),BD('rafe')]},
  {l:'Help Sloane with the agency money',ops:[{t:'bg',id:'agency'},{t:'pic',img:'ft_ch2_eve_sloane'},N("Sloane spread the agency's money across the table in neat piles and counted it twice, and when she got the same number both times, she wrote it down and didn't say what it was."),BD('sloane')]},
  {l:"Dig through Dax's half-off bin",ops:[{t:'bg',id:'comics'},{t:'pic',img:'ft_ch2_eve_dax'},N("Everything in the window was half off, so I dug through the bargain bin until I found a beat-up book about famous unsolved mysteries for a dollar."),{t:'stamp',k:'book'}]}]},
 {t:'calflip',bg:'lowerlevel',d:'9:00',b:'CLOSING TIME',s:'The mall goes dark.',dark:true},{t:'bg',id:'lowerlevel'},{t:'dim'},{t:'clearp'},{t:'cal',x:'WED 9:00 PM'},
 N("By nine the mall was closing, and Mr. Pruitt had started walking the lower level with his flashlight, checking every shop door on his way past Long Overdue."),
 Sy('sloane',"If he sees us, he walks us out, and we lose a whole night."),
 {t:'do',fn:()=>{S.flags.duckMiss=false}},
 {t:'howto',title:'HIDING',x:"When Mr. Pruitt's flashlight swings your way, tap DUCK before the light reaches you. Duck too early and you'll pop back up right as it passes."},
 {t:'duck',at:'Behind the escalator',x:60,y:62,ms:2800},
 {t:'duck',at:'Behind the benches',x:82,y:55,ms:2400},
 {t:'duck',at:'Behind the mall directory',x:95,y:50,ms:2050},
 IF(()=>!S.flags.duckMiss,[{t:'stamp',k:'sneak'}]),
 SEQ([SHOPF({doorLine:true,doorFull:false}),{t:'bg',id:'shopnight'},PAN(.69)]),{t:'clearp'},{t:'cal',x:'WED 10:10 PM'},
 N("When his footsteps faded toward the escalators, Sloane unlocked the shop's gate, and we sat in the dark until a little after ten, when the blue line came back under the closet door."),
 {t:'qcross'},
 IF(()=>S.flags.libTaped,[{t:'bg',id:'hall'},{t:'clearp'},{t:'cal',x:'WED · DUSK'},N("The strip of tape across the library doors had torn clean down the middle."),Sy('rafe',"Somebody went in there while the whole school was asleep."),CL('Library tape torn by morning')]),
 {t:'calflip',bg:'piproom',d:'WED',b:'PORTAL NIGHT',s:'AFTER CLASS'},{t:'bg',id:'piproom'},{t:'clearp'},{t:'cal',x:'WED · NIGHT'},
 N("After History of Haunting, Pip asked if we wanted to see his room, and he asked it so fast that it came out as one word."),
 N("His room was at the top of the north tower, and every shelf in it was lined with jars, each one holding a single small light that drifted slowly around the glass. Pip's glow was dimmer than it had been the night before."),
 {t:'explore',hint:'Tap a sparkle to look around Pip\'s room.',spots:[
  {id:'jars',l:'The jars',p:[38,22],ops:[N("Every light in the jars was brighter than Pip.")]},
  {id:'desk',l:'The desk',p:[78,72],ops:[N("His homework had a little lantern doodled in the corner of every page, and in the newest ones, he'd stopped coloring the flame in.")]},
  {id:'scrap',l:'Under the bed',p:[41,84],c:()=>!S.flags.scrap,ops:[N("Something small and white was stuck to the floorboards under Pip's bed, a scrap of paper no bigger than my thumbnail, with printing on it too tiny to read."),
    {t:'itemflash',id:'Magnifying Glass'},
    {t:'choice',o:[{l:'Use the magnifying glass',ops:[
     N("Under the glass, the printing turned into the torn corner of a price sticker, with the end of a barcode on one side, VERDUE BO across the top, and SEE OWNER FOR PRICE printed underneath."),
     CL('Long Overdue price sticker in Pip\'s room'),
     {t:'cutin',w:'pip'},Sy('pip',"That? It was just there one night when I got back from dinner. I don't know what it is."),
     IF(()=>((S.skills||{}).read||0)>0,[N("He said it to the jars instead of to me.")]),
     IF(()=>((S.skills||{}).read||0)>0,[PIPASK(true)],[PIPASK(false)]),
     {t:'set',k:'scrap'},{t:'clearp'}]}]}]}
 ],exit:{l:'Look at the photo',c:()=>!!S.flags.scrap}},
 {t:'polaroid',img:'polaroid_sticker'},
 N("Sloane held the Polaroid up to the lamp while it developed, and the four of us leaned in until our heads were touching. Something from Long Overdue Books had made it all the way to the top of the north tower, and it had gotten here before we did."),
 Sy('sloane',"So how did a sticker from Long Overdue get under Pip's bed?"),{t:'lazy',f:DEDUCE2},
 {t:'end'}
];
CHAPTERS[2]=SCRIPT2;
